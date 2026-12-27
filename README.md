# 中式美景随机壁纸 · Chinese Scenery Theme & Skill for Antigravity

> 一套专为 **Antigravity** 打造的 **深色墨韵 · 大气实景摄影风** 中式美景主题插件 + Skill。
> 每次开启新对话自动随机切换一张不重样的中华山河实景壁纸，支持一键换图、透明度调节与在线拉取真实风景照。

---

## ✨ 特性亮点 (Features)

- **墨韵夜色深色主题 (`中式美景 · 墨韵夜色`)**：精心校准的 WCAG AA 对比度配色（深墨底 `#0d1115` + 宣纸柔白字 `#e7e2d8` + 暖金点缀 `#d4a65a` + 青瓷代码色 `#8cc7b8`），护眼耐看。
- **首页 + 对话页双背景**：首页完整呈现大气光影山河，对话页默认 `0.18` 柔和低透明度，氛围感十足且完全不挡字。
- **内置 8 幅中式实景摄影壁纸**：
  1. 桂林漓江 · 晨雾渔舟 (`guilin-li-river.jpg`)
  2. 黄山云海 · 日出松涛 (`huangshan-cloud-sea.jpg`)
  3. 江南古镇 · 雨后夜灯 (`jiangnan-water-town.jpg`)
  4. 故宫初雪 · 红墙飞檐 (`forbidden-city-snow.jpg`)
  5. 张家界 · 云雾奇峰 (`zhangjiajie-mist.jpg`)
  6. 九寨沟 · 彩林碧潭 (`jiuzhaigou-autumn.jpg`)
  7. 元阳梯田 · 破晓朝霞 (`yuanyang-terraces.jpg`)
  8. 杭州西湖 · 烟月亭柳 (`west-lake-moonlight.jpg`)
- **每次打开不重样（洗牌轮换钩子）**：通过 `SessionStart` 生命周期 Hook 自动触发 Fisher-Yates 洗牌队列，一整轮看完前绝不重复，离线秒切不卡顿。
- **内置 Skill，支持随时对话控制 & 联网拉取随机真图**：
  - 「随机换一张新的中式美景壁纸」
  - 「把对话页背景透明度调到 0.12 / 只在首页显示」
  - 「从网上随机拉取 3 张新的中式实景摄影照片加入图库」（通过 Wikimedia Commons 免费免 Key 拉取开源实景摄影）
  - 也可直接往 `assets/gallery/` 里拖入你自己的 `.jpg/.png/.webp`（≤ 4 MiB），自动加入随机轮换池！

---

## 📦 安装方式 (Installation)

### 方式一：命令行一键安装（发布到 GitHub 后）

```bash
agy plugin install https://github.com/wang1430382890-ship-it/chinese-scenery-theme
```

### 方式二：手动克隆到全局插件目录

**Windows (PowerShell):**

```powershell
git clone https://github.com/wang1430382890-ship-it/chinese-scenery-theme.git "$env:USERPROFILE\.gemini\config\plugins\chinese-scenery-theme"
```

**macOS / Linux:**

```bash
git clone https://github.com/wang1430382890-ship-it/chinese-scenery-theme.git ~/.gemini/config/plugins/chinese-scenery-theme
```

### 启用主题

1. 在 Antigravity 中打开 **Customizations / Plugins**，找到 **中式美景随机壁纸 (Chinese Scenery)**。
2. 在 **Themes** 卡片下点击 **Apply** 应用 **中式美景 · 墨韵夜色**。
3. 新建对话即可看到效果；之后每次开启新对话，背景都会自动随机切换为下一幅中式美景！
4. 如需恢复默认主题，可随时在 **Settings > Appearance > Preset** 中切回 `Default`。

---

## 🛠️ 命令速查 (CLI / Skill Commands)

在插件目录下直接运行（需 Node.js 18+，零第三方依赖）：

```bash
# 立即随机换下一张（不重样）
node scripts/rotate_wallpaper.mjs --now

# 查看图库列表与当前壁纸
node scripts/rotate_wallpaper.mjs --list

# 指定切换某张风景（支持关键字模糊匹配）
node scripts/rotate_wallpaper.mjs --pick huangshan

# 调整对话页背景透明度（推荐 0.10 ~ 0.28）
node scripts/rotate_wallpaper.mjs --chat-opacity 0.15

# 切换为仅首页显示 / 首页+对话页双显示
node scripts/rotate_wallpaper.mjs --surface home
node scripts/rotate_wallpaper.mjs --surface both

# 联网从 Wikimedia Commons 随机拉取 3 张真实中式风景摄影加入图库
node scripts/rotate_wallpaper.mjs --fetch-online 3
```

---

## 📁 目录结构 (Project Structure)

```text
chinese-scenery-theme/
├── plugin.json                        # Antigravity 插件清单
├── hooks.json                         # SessionStart 自动随机轮换钩子
├── themes/
│   └── chinese-scenery-dark.json      # 墨韵夜色深色主题与壁纸配置
├── skills/
│   └── chinese-scenery-bg/
│       └── SKILL.md                   # 内置 Skill 指令
├── scripts/
│   └── rotate_wallpaper.mjs           # 零依赖跨平台随机轮换 + 联网拉图脚本
├── assets/
│   ├── logo.svg                       # 中式印章山水矢量图标
│   └── gallery/                       # 实景摄影壁纸图库（可自由增减）
├── LICENSE
└── README.md
```

---

## 📄 License

MIT License
