# XHS Template

Turn any Markdown article into a series of Xiaohongshu (RED, 小红书) image posts.

5 built-in visual themes. Pick one during setup, or create your own.

![5 themes preview](docs/themes-preview.png)

[中文文档](#中文文档)

---

## What it does

Input: a `.md` article
Output: a folder of `1080×1440` PNG images, ready to upload to Xiaohongshu

The auto-paginator measures every block in real CSS and splits the article into pages so that:
- Paragraphs never break across pages
- Headings never sit alone at the bottom of a page
- Images at the page bottom auto-bleed for visual impact

## Themes

Each theme defines fonts, colors, sizes, and decorative styles. Same article, different theme = completely different look.

| Theme | Style | Best for | Preview |
|---|---|---|---|
| `scroll-classic` | Rice paper + Kaiti/Songti + gold lines | Long-form essays, Chinese literature feel | [view](docs/preview-scroll-classic.png) |
| `minimal-white` | Pure white + sans-serif + thin lines | Tech, business, product reviews | [view](docs/preview-minimal-white.png) |
| `dark-code` | Dark gray + monospace title + green accent | Engineering, AI, coding tutorials | [view](docs/preview-dark-code.png) |
| `candy-cute` | Pink + rounded + purple accent | Lifestyle, beauty, soft topics | [view](docs/preview-candy-cute.png) |
| `retro-magazine` | Beige + serif + red accent | Vintage editorial, cultural commentary | [view](docs/preview-retro-magazine.png) |

## Quick start

```bash
# 1. Install
npm install

# 2. Place your avatar (square, jpg/png) in this directory
#    Default filename: avatar.png

# 3. First-time setup (interactive)
node setup.js

# 4. Try the example article
npm run example

# 5. Or use your own article
node md_to_json.js articles/your-article.md content.json
node generate.js content.json ./output
```

## Markdown format

```markdown
# Article title (only one per article)

Opening paragraph.

Another paragraph.

![alt text](cover.jpg)

## Section heading

More paragraphs...

## Another section

...

## Sources (auto-filtered, not shown in images)

References go here.
```

Rules:
- Only `#` and `##` are rendered as headings (deeper levels become paragraphs)
- `**bold**` markers are stripped
- List markers (`-`, `*`, `1.`) are stripped, content kept
- Sections titled "信息源/引用/Sources/References" are auto-filtered
- Place images in the same folder as the markdown file

## Customization

### Swap themes

Edit `config.json`:
```json
{
  "theme": "dark-code"
}
```
Or rerun `node setup.js`.

### Create your own theme

Copy any file in `themes/` to `themes/my-theme.json` and edit. Keys explained:

```json
{
  "name": "my-theme",
  "displayName": "Display name (shown in setup)",
  "description": "One-line description",
  "colors": {
    "background": "#hex",
    "textPrimary": "#hex",
    "textSecondary": "#hex",
    "accent": "#hex",
    "muted": "#hex"
  },
  "fonts": {
    "title": "CSS font-family stack",
    "heading": "CSS font-family stack",
    "body": "CSS font-family stack"
  },
  "sizes": {
    "title": 48,
    "heading": 38,
    "body": 22,
    "meta": 18,
    "lineHeight": 1.75,
    "paragraphGap": 36
  },
  "decoration": {
    "titleUnderline": "thick-gold-line",
    "headingUnderline": "thin-gold-line",
    "imageStyle": "rounded-shadow"
  }
}
```

Available decoration values:
- `titleUnderline` / `headingUnderline`: `thick-gold-line`, `thin-gold-line`, `thin-black-line`, `thick-accent-line`, `thin-accent-line`, `left-bar`, `wavy-pink-line`, `dot-pattern`, `double-line`, `none`
- `imageStyle`: `rounded-shadow`, `extra-rounded-shadow`, `no-radius`, `border-frame`

## Architecture

```
Markdown article
      |
      v  (md_to_json.js)
JSON blocks: [{type: title|heading|p|image, ...}]
      |
      v  (generate.js + Puppeteer)
Headless Chrome loads template.html
      |
      v  (template.html applies theme + paginates)
N PNG images screenshotted from .page divs
```

## Files

```
.
├── setup.js              Interactive first-run setup
├── md_to_json.js         Markdown -> JSON
├── generate.js           JSON -> PNG images (via Puppeteer)
├── template.html         Layout template + auto-paginator
├── themes/               5 built-in themes (JSON)
│   ├── scroll-classic.json
│   ├── minimal-white.json
│   ├── dark-code.json
│   ├── candy-cute.json
│   └── retro-magazine.json
├── articles/
│   └── example.md        Sample article
├── config.json           (gitignored) Your avatar/name/theme choice
└── output/               (gitignored) Generated images
```

## Requirements

- Node.js 18+
- ~300MB free space (Puppeteer downloads its own Chromium)

## License

MIT

---

## 中文文档

把任意 Markdown 文章一键转成小红书图文（1080×1440 PNG），自带 5 套视觉主题。

### 5 套预设主题

| 主题 | 视觉风格 | 适合什么账号 |
|---|---|---|
| `scroll-classic` | 宣纸色 + 楷体宋体 + 金色装饰线 | 深度长文、中式书卷风 |
| `minimal-white` | 纯白 + 无衬线 + 极简细线 | 科技、商业、产品测评 |
| `dark-code` | 深灰 + 等宽字体 + 青绿点缀 | 工程、AI、编程教程 |
| `candy-cute` | 粉色 + 圆润 + 紫色点缀 | 生活方式、美妆、软话题 |
| `retro-magazine` | 米黄 + 衬线 + 红色装饰 | 复古杂志、文艺评论 |

### 三步上手

```bash
# 1. 装依赖
npm install

# 2. 把你的头像（jpg/png 方图）放到当前目录，默认叫 avatar.png

# 3. 首次配置（交互式问你几个问题）
node setup.js

# 4. 跑示例文章试试看
npm run example

# 5. 跑自己的文章
node md_to_json.js articles/你的文章.md content.json
node generate.js content.json ./output
```

### Markdown 写法

只用两级标题。一级 `#` 是文章大标题（一篇一个），二级 `##` 是章节分隔。

图片用标准 Markdown 语法 `![描述](图片路径.jpg)`。如果图片正好出现在某页底部，会自动贴底铺满。

文末写「## 信息源注释」「## Sources」这种章节会被自动过滤掉，不出现在图文里——你可以放心写引用记录，发布版保持干净。

### 切换主题

编辑 `config.json` 里的 `theme` 字段，或者重新跑一遍 `node setup.js`。

### 做自己的主题

复制 `themes/` 下任何一个文件改一改，主要改 5 个东西：背景色、字体、字号、装饰线类型、图片样式。具体可选值见上面英文文档。

### 工作原理

```
Markdown 文章
     |
     v  (md_to_json.js)
JSON 块数组：每段标记成 title/heading/p/image
     |
     v  (generate.js + Puppeteer)
启动 headless Chrome 加载 template.html
     |
     v  (template.html 应用主题 + 自动分页)
按 .page 元素逐个截图保存为 PNG
```

自动分页器用真实 CSS 测量每个块的高度，保证段落不被截断、标题不孤悬、图片优雅贴底。

### 协议

MIT
