# xq-rows

多行选择控件：一条数据字段装下整张表 —— 页面上是「只读小表格 + 弹窗编辑」，改的只有隐藏域里那份 JSON。

工程同时是 **Vite 8 + xq 插件**的 HTML 原型站（由 `xq-template` 生成），用来开发和演示这个控件；
`npm run build` 打组件库产物到 `dist/`，`npm run html` 打演示站产物到 `html/`。

## 快速开始

```bash
npm install
npm run dev      # 开发服务器，编辑 src/ 下的 HTML（页面位于 src/pages/...）
npm run build    # 构建组件库到 dist/（mjs + cjs + d.ts + 浏览器 IIFE + css）
npm run html     # 构建演示站到 html/
```

## 命令一览

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | 构建组件库到 `dist/`（unbuild → esbuild → uglifyjs → xq-banner） |
| `npm run html` | 构建全部 HTML 页面到 `html/` |
| `npm run banner` | 给 `html/` 产物加版权信息头（xq-banner） |
| `npm run convert` / `min-js` | `build` 的分步，可单独跑 |
| `npm run preview` | 预览构建产物 |
| `npm run typecheck` | `tsc --noEmit` |

## 目录结构

```
src/index.html                 # 首页
src/pages/rows/index.html      # xq-rows 控件演示页（部门负责人 + 项目成员两个实例）
src/pages/about/index.html     # 关于页
src/pages/contact/index.html   # 联系页（新增页面加子目录即可）
src/pages/components/          # Bootstrap 5 组件陈列（新页面优先模仿这里的写法）
src/partials/header.html       # 公共头部
src/partials/footer.html       # 公共底部
src/ts/xq-rows.ts              # 控件本体（无样式依赖，只 import xq-confirm）
src/ts/index.ts                # 库入口（导出 bindRows + 挂 window.xqRows 给 script 标签用法）
src/ts/rows-demo.ts            # 演示页专用：把隐藏域 JSON 和提交内容显示出来
src/ts/main.ts                 # 演示站入口（import bootstrap / bootstrap-icons 的 CSS、xq-util、bindRows、样式）
src/scss/style.scss            # 站点样式（Bootstrap 变量扩展、主题色；组件自身不产出 CSS）
dist/                          # npm run build 的库产物（index.mjs/cjs/d.ts + js/，已 gitignore，发布时由 CI 重建）
html/                          # npm run html 的演示站产物
public/bootstrap/              # 构建期由 bootstrap-classic 插件拷入的 vendor JS（已 gitignore）
build.config.ts                # unbuild 配置（entries: src/ts/index，emitCJS + 声明文件）
vite.config.mjs                # xq 插件接线 + Bootstrap JS 注入 + file:// 兼容处理
tsconfig.json                  # TypeScript 配置（src 下为 TS 入口）
```

> 页面内用 `<xq-include file="/partials/header.html">` 复用公共片段：
> 路径以 `/` 开头时相对源码根 `src/`，即 `src/partials/header.html`。

## 新增页面

1. 在 `src/pages/` 下新建子目录与 `index.html`；
2. 在 `vite.config.mjs` 的 `rollupOptions.input` 增加一条入口：
   ```js
   order: resolve(__dirname, 'src/pages/order/index.html'),
   ```
   `vite-plugin-xq-multi-input` 会自动纳入构建；
3. 用 `<xq-include file="/partials/header.html"></xq-include>` 复用公共片段。

## xq-rows 多行选择控件

一条数据字段装下整张表：页面上是「只读小表格 + 弹窗」，用户改的只有隐藏域里那份 JSON。
表单提交时服务端只收到一个字段（如 `leader='[{...}]'`），不会出现 `leader[0][uid]` 这类散字段。

组件源码在 [src/ts/xq-rows.ts](file:///F:/docker/code/npm/xq-rows/src/ts/xq-rows.ts)，从
`xq-admin-page` 逐行移植、逻辑未改；标记格式与后台 `/admin/dept/edit` 的「负责人」块一致
（列宽、类名、字段顺序、`data-rows` 文案）。控件本身只需要 Bootstrap 已有类，不额外需要 CSS。

### 用法

在 `src/ts/main.ts` 里调用一次 `bindRows()` 即可（已在入口接好）：

```ts
import { bindRows } from './xq-rows'
bindRows()
```

它只做两件事：挂一个 document 级点击委托 + 渲染页面上已有的 `.xq-rows` 容器。
同一页多个实例互不干扰；页面上没有容器时只是白挂一个监听，不产生任何渲染。

### 产物与引入

`npm run build` 产出（版本号与版权头由 `xq-banner` 写入每个文件首部）：

| 产物 | 用途 |
| --- | --- |
| `dist/index.mjs` + `dist/index.d.ts` | 打包器 / TS 工程 `import { bindRows } from 'xq-rows'`；`xq-confirm` 保持 external，和宿主共用同一份 |
| `dist/index.cjs` | `require('xq-rows')` |
| `dist/js/xq-rows.js` / `.min.js` | classic `<script>` 直接引入（已内联 `xq-util` + `xq-confirm`），挂全局 `window.xqRows`；宿主需自行准备 `window.bootstrap` |

本包**不自带任何 CSS**：排版与隐藏全部复用 Bootstrap 已有类（原型靠标记里的 `d-none`），所以没有样式文件要引。

`package.json` 的 `exports` 只暴露 `.`（types/import/require），
`dist/` 的深层路径不可直接引用；`files: ["dist"]`，`src/`、`html/` 不进包。

无打包器的页面：

```html
<script src="/vendor/bootstrap.bundle.min.js"></script>
<script src="/vendor/xq-rows.min.js"></script>
<script>xqRows()</script>
```

### 标记契约

| 标记 | 作用 |
| --- | --- |
| `.xq-rows` | 容器（脚本挂载点） |
| `table.table.table-bordered.table-sm.align-middle` | 只读展示表格，排版全交 Bootstrap |
| `thead th[field]` | 列顺序与数据键：`field` 即隐藏域 JSON 里的键；单元格标题取自这里 |
| `.xq-rows-body` | 由脚本按隐藏域渲染，服务端只出空 `<tbody>`；每行末尾自动追加「操作」列 |
| `.xq-rows-add` | 新增按钮，须在容器内 |
| `.xq-rows-proto.d-none` | 弹窗字段原型；`d-none` **必带**（本包无自有样式，漏写就会把原型表单泼在页面上），克隆进弹窗时剥掉 `disabled`，避免原型自身参与提交 |
| `[data-key]` | 原型内每个字段的键；`select` 的 `option` 同时充当「值 → 文案」字典 |
| `input[type=hidden]` | 唯一数据载体，`value` 是行数组 JSON，`data-rows` 是文案 JSON |

`data-rows` 支持的键：`add` / `edit` / `rowEdit` / `del` / `none`，缺省用中文默认值
（`添加` / `编辑` / `编辑` / `删除` / `暂无数据`）。表头的「操作」列由标记写死，脚本不读 `op`。

### 数据与交互规则

- 每行写入 `{键: 值, 键_text: 文案}`；下拉的文案取选中 `option` 的文本，文本框的文案等于自身。
- 展示时优先用 `option` 字典，历史值不在候选里则回落到 `*_text`，再回落到原值。
- 弹窗里首列（`thead` 第一个 `th[field]`）留空点确认不新增。
- 新增时若首列与已有某行同值，**覆盖该行**而不是追加；编辑则在原位置替换。
- 行内容为空数组时隐藏域写回 `""`，不写 `"[]"`。
- 所有写入 `tbody` 的文本经过 `& < > "` 转义。

### 演示页

```bash
npm run dev      # 访问 /pages/rows/index.html
```

> 本组件走 `type="module"` 脚本，`file://` 下会被浏览器按 CORS 拦掉不执行，预览必须起 dev server。

演示页含两个实例：「部门负责人」（下拉列 + 预置 2 行数据）与「项目成员」（文本框列 + 自定义文案 + 空数据态），
下方 `#rows-json` 面板实时显示隐藏域内容和「点提交后服务端会收到的字段」。

## 发布

推送 `v*` tag 即由 GitHub Actions 发布到 npm（`.github/workflows/npm-publish.yml`，OIDC Trusted Publishing，仓库里不存 token）：

```bash
npm version 0.2.0 --no-git-tag-version   # 只改 package.json / package-lock.json，不打本地 tag
git add -A && git commit -m "chore: release 0.2.0"
git tag v0.2.0
git push origin main && git push origin v0.2.0    # 推 tag 即触发 CI：npm install → npm run build → npm publish
```

- **`dist/` 不入库**（已 gitignore）：CI 在发布前重新 `npm run build`，npm 上的包与 tag 内容一一对应；本地要拿产物就跑 `npm run build`。
- 首次在 npm 上发这个包，需要在 npmjs.com 的包设置里把 `xqkeji/xq-rows` + `npm-publish.yml` 加为 **Trusted Publisher**，否则 CI 的 `npm publish` 会 401（包本身还不存在时是 404）。
- 发布后核对（registry 有几秒到几分钟的传播延迟，404 先等一等再判失败）：
  `npm view xq-rows versions`、`npm view xq-rows dist-tags.latest`，再 `npm pack xq-rows@<版本>` 解开确认只含 `dist/**` + README / LICENSE / package.json。

### 同步到 Composer 资源包

同一条 workflow 在 `npm publish` 之后会把 `dist/js/xq-rows.js`、`xq-rows.min.js` 覆盖到
[`xqkeji/xq-res-rows`](https://github.com/xqkeji/xq-res-rows) 的 `src/js/` 并推到它的 `main`，
这样 Composer 包（供 PHP 站点引的 `/asset/xq-rows/js/…`）不必再手工同步、也不会和 npm 产物漂移。

- 前置：在**本仓库**的 Actions secrets 里建 `RES_SYNC_PAT` —— 一个只授 `xqkeji/xq-res-rows` 仓库 `Contents: Read and write` 的 fine-grained PAT。
  workflow 自带的 `GITHUB_TOKEN` 只对本仓库有效，推不动目标仓库。**没有这个 secret 就别推 tag**，同步步骤会失败。
- **只推 commit、不打 tag**：res 侧的版本发布由人工 `git tag` 触发（Packagist 只认 tag 出新版；仓库上已挂 Packagist 的 push webhook，同步 commit 只会推动 `dev-main`）。
- 产物与上一版一致时 `git diff --quiet` 直接跳过，不会留下空提交。
- 顺序是 `npm publish` 在前：npm 没发成功就不该改别人的仓库；反过来若同步步骤红掉，npm 已发但 res 落后，这条 run 变红就是提示。
