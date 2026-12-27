#!/usr/bin/env node
/**
 * Chinese Scenery Wallpaper Rotator for Antigravity
 *
 * Zero-dependency Node.js (18+) utility that:
 * 1. Runs as a SessionStart hook (--hook) to shuffle-rotate wallpapers without repeats.
 * 2. Provides CLI actions (--now, --pick, --list, --chat-opacity, --surface, --fetch-online)
 *    driven by the bundled Skill or user terminal.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = process.env.PLUGIN_ROOT
  ? path.resolve(process.env.PLUGIN_ROOT)
  : path.resolve(__dirname, "..");

const THEME_PATH = path.join(PLUGIN_ROOT, "themes", "chinese-scenery-dark.json");
const GALLERY_DIR = path.join(PLUGIN_ROOT, "assets", "gallery");
const STATE_DIR = process.env.PLUGIN_DATA ? path.resolve(process.env.PLUGIN_DATA) : PLUGIN_ROOT;
const STATE_PATH = path.join(STATE_DIR, ".wallpaper-state.json");

const ALLOWED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MiB Antigravity theme limit

const SCENE_TITLES = {
  "guilin-li-river.jpg": "桂林漓江 · 晨雾渔舟 (Guilin Li River Mist)",
  "huangshan-cloud-sea.jpg": "黄山云海 · 日出松涛 (Mount Huangshan Cloud Sea)",
  "jiangnan-water-town.jpg": "江南古镇 · 雨后夜灯 (Jiangnan Water Town Dusk)",
  "forbidden-city-snow.jpg": "故宫初雪 · 红墙飞檐 (Forbidden City Winter Snow)",
  "zhangjiajie-mist.jpg": "张家界 · 云雾奇峰 (Zhangjiajie Misty Pillars)",
  "jiuzhaigou-autumn.jpg": "九寨沟 · 彩林碧潭 (Jiuzhaigou Autumn Lake)",
  "yuanyang-terraces.jpg": "元阳梯田 · 破晓朝霞 (Yuanyang Rice Terraces Dawn)",
  "west-lake-moonlight.jpg": "杭州西湖 · 烟月亭柳 (West Lake Twilight Moonlight)",
};

const WIKIMEDIA_QUERIES = [
  "Guilin Li River landscape",
  "Huangshan mountains clouds",
  "Jiuzhaigou lake autumn",
  "Zhangjiajie sandstone pillars",
  "West Lake Hangzhou pagoda",
  "Forbidden City Beijing snow",
  "Yuanyang rice terraces Yunnan",
  "Wuzhen water town canal",
  "Yangshuo karst mountains",
  "Great Wall Jinshanling sunrise",
  "Lijiang Jade Dragon Snow Mountain",
  "Suzhou classical garden pond",
];

function labelFor(filename) {
  return SCENE_TITLES[filename] || filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
}

function listGalleryImages() {
  if (!fs.existsSync(GALLERY_DIR)) return [];
  const entries = fs.readdirSync(GALLERY_DIR, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) continue;
    const full = path.join(GALLERY_DIR, entry.name);
    try {
      const stat = fs.statSync(full);
      if (stat.size > 0 && stat.size <= MAX_IMAGE_BYTES) {
        files.push(entry.name);
      }
    } catch {
      // Skip unreadable files
    }
  }
  return files.sort();
}

function loadState() {
  try {
    const raw = fs.readFileSync(STATE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return {
      queue: Array.isArray(parsed.queue) ? parsed.queue : [],
      lastSelected: typeof parsed.lastSelected === "string" ? parsed.lastSelected : "",
      chatOpacity: typeof parsed.chatOpacity === "number" ? parsed.chatOpacity : 0.18,
      homeOpacity: typeof parsed.homeOpacity === "number" ? parsed.homeOpacity : 0.95,
      surface: parsed.surface === "home" ? "home" : "both",
    };
  } catch {
    return {
      queue: [],
      lastSelected: "",
      chatOpacity: 0.18,
      homeOpacity: 0.95,
      surface: "both",
    };
  }
}

function saveState(state) {
  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  const tmp = `${STATE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2) + "\n", "utf8");
  fs.renameSync(tmp, STATE_PATH);
}

function shuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function loadTheme() {
  const raw = fs.readFileSync(THEME_PATH, "utf8");
  return JSON.parse(raw);
}

function saveTheme(theme) {
  const tmp = `${THEME_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(theme, null, 2) + "\n", "utf8");
  fs.renameSync(tmp, THEME_PATH);
}

function applyWallpaper(filename, state) {
  const theme = loadTheme();
  const relSrc = `assets/gallery/${filename}`;
  theme.wallpapers = theme.wallpapers || {};
  theme.wallpapers.home = {
    src: relSrc,
    rendering: "auto",
    opacity: state.homeOpacity,
  };
  if (state.surface === "both") {
    theme.wallpapers.chat = {
      src: relSrc,
      rendering: "auto",
      opacity: state.chatOpacity,
    };
  } else {
    delete theme.wallpapers.chat;
  }
  saveTheme(theme);
}

function pickNextRandom(state, images) {
  if (images.length === 0) return null;
  const available = new Set(images);
  let queue = state.queue.filter((name) => available.has(name));

  if (queue.length === 0) {
    queue = shuffle(images);
    if (queue.length > 1 && queue[0] === state.lastSelected) {
      const swapIdx = crypto.randomInt(1, queue.length);
      [queue[0], queue[swapIdx]] = [queue[swapIdx], queue[0]];
    }
  }

  const chosen = queue.shift();
  state.queue = queue;
  state.lastSelected = chosen;
  return chosen;
}

function consumeStdin() {
  return new Promise((resolve) => {
    if (process.stdin.isTTY) {
      resolve("");
      return;
    }
    let data = "";
    const timer = setTimeout(() => resolve(data), 150);
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => {
      data += chunk;
    });
    process.stdin.on("end", () => {
      clearTimeout(timer);
      resolve(data);
    });
    process.stdin.on("error", () => {
      clearTimeout(timer);
      resolve(data);
    });
    process.stdin.resume();
  });
}

async function fetchOnlinePhotos(count) {
  const targetCount = Math.max(1, Math.min(10, Number(count) || 3));
  const queries = shuffle(WIKIMEDIA_QUERIES);
  const downloaded = [];
  const ua = "AntigravityChineseSceneryTheme/1.0 (https://github.com/wang1430382890-ship-it/chinese-scenery-theme)";

  fs.mkdirSync(GALLERY_DIR, { recursive: true });

  for (const query of queries) {
    if (downloaded.length >= targetCount) break;
    const apiUrl =
      "https://commons.wikimedia.org/w/api.php?" +
      new URLSearchParams({
        action: "query",
        generator: "search",
        gsrsearch: `${query} filetype:bitmap`,
        gsrnamespace: "6",
        gsrlimit: "12",
        prop: "imageinfo",
        iiprop: "url|size|mime",
        iiurlwidth: "1920",
        format: "json",
      }).toString();

    try {
      const resp = await fetch(apiUrl, {
        headers: { "User-Agent": ua },
        signal: AbortSignal.timeout(12000),
      });
      if (!resp.ok) continue;
      const json = await resp.json();
      const pages = Object.values(json?.query?.pages || {});
      const candidates = shuffle(pages).filter((p) => {
        const info = p?.imageinfo?.[0];
        if (!info) return false;
        const okMime = info.mime === "image/jpeg" || info.mime === "image/webp";
        const width = info.thumbwidth || info.width || 0;
        const height = info.thumbheight || info.height || 0;
        return okMime && width >= 1200 && height >= 650 && width > height * 1.25;
      });

      for (const page of candidates) {
        if (downloaded.length >= targetCount) break;
        const info = page.imageinfo[0];
        const imgUrl = info.thumburl || info.url;
        if (!imgUrl) continue;

        const imgResp = await fetch(imgUrl, {
          headers: { "User-Agent": ua },
          signal: AbortSignal.timeout(15000),
        });
        if (!imgResp.ok) continue;
        const buf = Buffer.from(await imgResp.arrayBuffer());
        if (buf.length < 30 * 1024 || buf.length > MAX_IMAGE_BYTES) continue;

        const hash = crypto.createHash("sha1").update(imgUrl).digest("hex").slice(0, 10);
        const ext = info.mime === "image/webp" ? ".webp" : ".jpg";
        const slug = query
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 24);
        const filename = `online-${slug}-${hash}${ext}`;
        const dest = path.join(GALLERY_DIR, filename);
        fs.writeFileSync(dest, buf);
        downloaded.push({ filename, title: page.title || query, bytes: buf.length });
        break;
      }
    } catch {
      // Try next scenic query
    }
  }

  return downloaded;
}

async function main() {
  const args = process.argv.slice(2);
  const isHook = args.includes("--hook");

  if (isHook) {
    try {
      await consumeStdin();
      const images = listGalleryImages();
      const state = loadState();
      const chosen = pickNextRandom(state, images);
      if (chosen) {
        applyWallpaper(chosen, state);
        saveState(state);
      }
    } catch {
      // Never block SessionStart
    }
    process.stdout.write("{}\n");
    return;
  }

  const state = loadState();
  const images = listGalleryImages();

  if (args.includes("--list")) {
    const theme = loadTheme();
    const currentSrc = theme?.wallpapers?.home?.src || "";
    const currentFile = path.basename(currentSrc);
    console.log(
      JSON.stringify(
        {
          active: currentFile,
          surface: state.surface,
          chatOpacity: state.chatOpacity,
          homeOpacity: state.homeOpacity,
          remainingInCycle: state.queue.length,
          gallery: images.map((file) => ({
            file,
            title: labelFor(file),
            active: file === currentFile,
          })),
        },
        null,
        2
      )
    );
    return;
  }

  const opacityIdx = args.indexOf("--chat-opacity");
  if (opacityIdx !== -1 && args[opacityIdx + 1]) {
    const val = Number(args[opacityIdx + 1]);
    if (Number.isNaN(val) || val <= 0 || val > 1) {
      console.error("Invalid --chat-opacity. Use a number between 0.05 and 1.0.");
      process.exit(1);
    }
    state.chatOpacity = Number(val.toFixed(2));
    const active = state.lastSelected && images.includes(state.lastSelected)
      ? state.lastSelected
      : images[0];
    if (active) applyWallpaper(active, state);
    saveState(state);
    console.log(JSON.stringify({ ok: true, chatOpacity: state.chatOpacity, active }));
    return;
  }

  const surfaceIdx = args.indexOf("--surface");
  if (surfaceIdx !== -1 && args[surfaceIdx + 1]) {
    const mode = args[surfaceIdx + 1].toLowerCase();
    if (mode !== "both" && mode !== "home") {
      console.error("Invalid --surface. Use 'both' or 'home'.");
      process.exit(1);
    }
    state.surface = mode;
    const active = state.lastSelected && images.includes(state.lastSelected)
      ? state.lastSelected
      : images[0];
    if (active) applyWallpaper(active, state);
    saveState(state);
    console.log(JSON.stringify({ ok: true, surface: state.surface, active }));
    return;
  }

  const pickIdx = args.indexOf("--pick");
  if (pickIdx !== -1 && args[pickIdx + 1]) {
    const target = args[pickIdx + 1];
    const match = images.find(
      (f) => f === target || f.toLowerCase().includes(target.toLowerCase())
    );
    if (!match) {
      console.error(`No matching image for "${target}". Available: ${images.join(", ")}`);
      process.exit(1);
    }
    state.lastSelected = match;
    state.queue = state.queue.filter((f) => f !== match);
    applyWallpaper(match, state);
    saveState(state);
    console.log(JSON.stringify({ ok: true, selected: match, title: labelFor(match) }));
    return;
  }

  const fetchIdx = args.indexOf("--fetch-online");
  if (fetchIdx !== -1) {
    const count = args[fetchIdx + 1] && !args[fetchIdx + 1].startsWith("--")
      ? Number(args[fetchIdx + 1])
      : 3;
    const downloaded = await fetchOnlinePhotos(count);
    if (downloaded.length === 0) {
      console.error("Could not fetch online photos (network may be unavailable or Wikimedia blocked).");
      process.exit(1);
    }
    const chosen = downloaded[0].filename;
    state.lastSelected = chosen;
    state.queue = shuffle(listGalleryImages().filter((f) => f !== chosen));
    applyWallpaper(chosen, state);
    saveState(state);
    console.log(JSON.stringify({ ok: true, downloaded, active: chosen }, null, 2));
    return;
  }

  // Default / --now: rotate to next random wallpaper
  const chosen = pickNextRandom(state, images);
  if (!chosen) {
    console.error(`No valid images found in ${GALLERY_DIR}`);
    process.exit(1);
  }
  applyWallpaper(chosen, state);
  saveState(state);
  console.log(
    JSON.stringify(
      {
        ok: true,
        selected: chosen,
        title: labelFor(chosen),
        remainingInCycle: state.queue.length,
        totalImages: images.length,
      },
      null,
      2
    )
  );
}

main();
