# 闲月通讯 · 使用说明

这是一个纯静态网站：**你只需要碰 `content/` 文件夹**，其余都是框架代码。

- 文章源文件：`content/articles/*.md`（普通文本，Markdown 格式）
- 站点配置：`site.config.json`（站名、简介、页脚标语）
- 页面正文：`content/pages/about.md`
- 运行 `node build.mjs` 会生成 `dist/`，`dist/` 就是网站

上线后不需要自己跑命令，下面三步都是一次性的。

---

## 三步上线（一次性，约 30 分钟）

### 第一步：把文件放到 GitHub

1. 打开 github.com，注册并登录。
2. 右上角 `+` → **New repository**，名称填 `xianyue-journal`，选 **Public**，不要勾选任何初始化选项，点 **Create repository**。
3. 在新仓库页面点 **uploading an existing file**（或 Add file → Upload files）。
4. 把本文件夹里**除 `dist` 以外**的所有文件和文件夹拖进上传区：
   - `assets/`、`content/`、`lib/`
   - `build.mjs`、`package.json`、`README.md`、`site.config.json`
   - `.pages.yml`、`.gitignore`（这两个以点开头的文件，Windows 资源管理器里要先在「查看」勾选「隐藏的项目」才能看到）
5. 页面底部点 **Commit changes**。
6. 回到仓库首页，确认根目录能看到 `.pages.yml`。如果看不到，点 **Add file → Create new file**，文件名填 `.pages.yml`，把本文件夹里 `.pages.yml` 的内容整段粘贴进去，再 Commit。

### 第二步：Cloudflare Pages 自动上线

1. 打开 dash.cloudflare.com，注册并登录（免费）。
2. 左侧菜单 **Workers & Pages → Create → Pages → Connect to Git**，授权 GitHub，选中 `xianyue-journal`。
3. 构建设置：
   - Production branch：`main`
   - Build command：`node build.mjs`
   - Build output directory：`dist`
4. 点 **Save and Deploy**，等 1—2 分钟，得到网址 `https://xianyue-journal.pages.dev`。

### 第三步：打开写稿后台（Pages CMS）

1. 打开 app.pagescms.org，点 **Sign in with GitHub**，授权它访问 `xianyue-journal`。
2. 进入后左侧会出现：**文章**、**关于本站**、**站点设置**。
3. 试写一篇：填标题、网址代号、日期、栏目、摘要，正文像写 Word 一样写，点保存（Commit）。约 1 分钟后网站自动更新。

---

## 每次更新的流程（5 分钟）

1. 打开 app.pagescms.org → **文章** → **Add an entry**。
2. 填写：
   - **标题**：随便写，发布后还能改
   - **网址代号**：英文或拼音，用短横线连接，例如 `canteen-robot`；发布后尽量不要改
   - **日期**、**栏目**、**摘要**（一句话）
   - **正文**：像写文档一样写，支持小标题、加粗、引用、列表
3. 保存，等 1 分钟，打开网站刷新确认。
4. 不想发布就先勾「存为草稿」，勾了不会出现在网站上。

---

## 常见问题

- **网站打不开或很慢**：国内访问 `*.pages.dev` 时好时坏。先让同学用手机流量实测；如果确实慢，再考虑绑域名或换国内托管（文件不用改）。
- **改站名 / 标语 / 声明**：后台「站点设置」里改，保存后自动更新。
- **标题里打了英文双引号**：生成时会自动变成中文弯引号“”，不用管。
- **插入图片**：在正文里插图片会自动存到 `assets/uploads/`，路径自动处理。图片尽量少用、小用。
- **本地预览**：装了 Node.js 的话，在本文件夹运行 `node build.mjs`，再双击 `dist/index.html`。
- **不要动的东西**：`build.mjs`、`lib/`、`assets/styles.css`、`.pages.yml`，除非要改版式或字段。

---

## 目录结构

```
闲月通讯-网站/
├─ content/               ← 你写的所有东西
│  ├─ articles/           ← 文章（每篇一个 .md 文件）
│  └─ pages/about.md      ← 关于本站
├─ site.config.json       ← 站名、简介、页脚标语
├─ assets/                ← 样式、图标、上传的图片
├─ lib/markdown.mjs       ← 把 Markdown 转成网页的小工具
├─ build.mjs              ← 生成网站的脚本
├─ .pages.yml             ← 后台（Pages CMS）的字段配置
├─ dist/                  ← 生成出来的网站（不用手动改）
└─ README.md              ← 本文件
```
