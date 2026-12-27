---
name: chinese-scenery-bg
description: >-
  Manage and randomly rotate atmospheric dark-mode Chinese scenic landscape
  photography wallpapers in Antigravity. Use when the user asks to switch to a
  new Chinese landscape background, adjust chat wallpaper opacity, toggle
  Home-only vs Home+Chat wallpaper, list available scenes, or fetch fresh
  random real-world Chinese scenery photos from Wikimedia Commons into the
  wallpaper gallery.
---

# Chinese Scenery Random Wallpaper Skill

This skill works together with the `chinese-scenery-theme` plugin to keep your
Antigravity Home and Chat backgrounds fresh with atmospheric dark-mode Chinese
scenic photography.

- **Automatic rotation:** The plugin's `SessionStart` hook runs
  [rotate_wallpaper.mjs](../../scripts/rotate_wallpaper.mjs) on every new
  conversation, using a Fisher-Yates shuffle bag so wallpapers never repeat
  until the full gallery has been viewed.
- **First-time activation:** Remind the user to open
  [中式美景随机壁纸](customization://chinese-scenery-theme) and click **Apply**
  on the **中式美景 · 墨韵夜色** theme card once. After that, updates refresh
  automatically.

## Common Actions

Run commands from the plugin root directory (or with `PLUGIN_ROOT` set to the
installed plugin path, typically `~/.gemini/config/plugins/chinese-scenery-theme`):

### 1. Switch to a random wallpaper right now

```bash
node scripts/rotate_wallpaper.mjs --now
```

Report the chosen scene's `title` and how many unseen photos remain in the
current shuffle cycle.

### 2. List all scenes in the gallery

```bash
node scripts/rotate_wallpaper.mjs --list
```

### 3. Pick a specific scenic view

```bash
node scripts/rotate_wallpaper.mjs --pick huangshan
```

Matches exact filenames or substrings (e.g., `guilin`, `huangshan`, `jiangnan`,
`forbidden`, `zhangjiajie`, `jiuzhaigou`, `yuanyang`, `west-lake`).

### 4. Tune Chat background opacity or surface mode

- Make chat wallpaper subtler or richer (recommended range `0.10`–`0.28`):

```bash
node scripts/rotate_wallpaper.mjs --chat-opacity 0.14
```

- Switch between Home + Chat (`both`) and Home-only (`home`):

```bash
node scripts/rotate_wallpaper.mjs --surface both
node scripts/rotate_wallpaper.mjs --surface home
```

### 5. Fetch fresh random real-world Chinese scenery photos online

Requires network access (run outside a network-restricted sandbox if needed):

```bash
node scripts/rotate_wallpaper.mjs --fetch-online 3
```

Downloads open-licensed widescreen photographs of iconic Chinese landscapes
(Guilin, Huangshan, Jiuzhaigou, Zhangjiajie, West Lake, Forbidden City,
Yuanyang, Wuzhen, Great Wall, Suzhou Gardens, etc.) from Wikimedia Commons into
`assets/gallery/` (each validated `<= 4 MiB`), switches immediately to a new
photo, and adds the rest to the non-repeating random shuffle pool.

### 6. Add custom local photos

Any `.jpg`, `.jpeg`, `.png`, or `.webp` image (`<= 4 MiB`) copied into
`assets/gallery/` is automatically discovered on the next rotation.

## Verification

After any modification, verify that `themes/chinese-scenery-dark.json` points to
an existing file inside `assets/gallery/` under 4 MiB, and remind the user they
can revert to `Default` anytime in **Settings > Appearance > Preset**.
