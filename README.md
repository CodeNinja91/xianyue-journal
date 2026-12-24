# 闲月通讯 · 使用说明

- **网站**：https://xianyue-journal.netlify.app
- **仓库**：https://github.com/CodeNinja91/xianyue-journal
- **写稿后台**：https://app.pagescms.org （用 GitHub 登录，点 `xianyue-journal`）

以上都已配置好，以后你只需要做一件事：在后台写稿。

---

## 日常更新（约 5 分钟）

1. 打开 https://app.pagescms.org ，点 `xianyue-journal`。
2. 左侧点 **文章** → **创建条目**（或点已有文章修改）。
3. 填写：
   - **标题**
   - **网址代号**：拼音或英文，用短横线连接，如 `canteen-robot`；发布后尽量别改
   - **日期**、**栏目**
   - **摘要**：一句话，显示在首页列表
   - **正文**
4. 点 **创建条目** / **Save**，等 1 分钟左右，网站自动更新。
5. 勾选「存为草稿」则不会发布到网站。

小提示：

- 正文有两种模式：**编辑器**（所见即所得）和 **来源**（直接写 Markdown）。想更稳就用「来源」，写法：`## 小标题`、`- 列表项`、`> 引用`、`**加粗**`、`![图片](/uploads/xx.png)`。
- 标题、正文里的英文双引号不用改，生成时会自动变成中文引号“”。
- 删除文章：条目页右上「条目操作（…）」→ 删除。
- 改站名、简介、页脚标语：后台 **站点设置**；关于页面：后台 **关于本站**。

---

## 上传图片

已验证可用。图片统一存在 `assets/uploads/`。

1. 后台左侧点 **媒体**，选图片上传（几秒后仓库里会多一个 `assets/uploads/文件名.png`）。
2. 在文章正文里引用它：
   - 「来源」模式写：`![图片说明](/uploads/文件名.png)`
   - 「编辑器」模式用正文工具栏的插图按钮选这张图（或直接粘贴／拖动图片）。
3. 发布后站点上图片地址会自动变成 `assets/uploads/文件名.png`，无需改路径。

建议：图片压到几百 KB 以内；文件名用英文/数字，避免中文和空格。

---

## 工作原理

```
你在 Pages CMS 保存
   → Pages CMS 向 GitHub 仓库提交
   → Netlify 自动运行 node build.mjs
   → 生成 dist/ 并发布
   → 约 1 分钟网站更新
```

- `netlify.toml` 里写着构建命令 `node build.mjs` 和输出目录 `dist`。
- 仓库里另有一条 GitHub Pages 的自动部署（`.github/workflows/deploy.yml`），但 `*.github.io` 在当前网络打不开，只作备份；将来买了域名可以直接指过去。

---

## 文件结构

```
闲月通讯-网站/
├─ content/
│  ├─ articles/          ← 文章（每篇一个 .md，由后台生成）
│  └─ pages/about.md     ← 关于本站
├─ site.config.json      ← 站名、简介、页脚标语
├─ assets/               ← 样式、图标、上传的图片（uploads/）
├─ lib/markdown.mjs      ← Markdown 转网页的小工具
├─ build.mjs             ← 生成网站的脚本
├─ netlify.toml          ← Netlify 构建配置
├─ .pages.yml            ← 后台字段配置
├─ .github/workflows/    ← GitHub Pages 备用部署
├─ dist/                 ← 本地生成的网站（不用手动改）
└─ README.md
```

---

## 常见问题

- **网站打不开或慢**：目前用 Netlify 的 `*.netlify.app` 域名。如果以后想更正式或更快，可以买个域名（约 10—30 元/年）绑到 Netlify 或 GitHub Pages。
- **后台打不开**：`app.pagescms.org` 是国外服务，偶尔慢，等几秒刷新即可。
- **改了没生效**：等 1—2 分钟；如果还没有，去 Netlify 项目页看最近的 deploy 是否成功。
- **页面 404**：检查网址代号有没有拼错，或文章是否被勾成了草稿。
- **不要动的文件**：`build.mjs`、`lib/markdown.mjs`、`assets/styles.css`、`netlify.toml`、`.pages.yml`。
