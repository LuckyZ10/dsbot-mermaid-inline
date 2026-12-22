# Mermaid Inline · DS Bot 聊天内可视化插件

把 DS Bot 聊天气泡里的 ```` ```mermaid ```` 代码块直接渲染成交互图（类似 ChatGPT 网页端的 Mermaid 体验），并针对**线条交叉**做可读性优化。完全离线内嵌 `mermaid@13.0.0` ESM 引擎，零外网 CDN 请求。

## 功能

| 功能 | 说明 |
| --- | --- |
| 聊天内嵌渲染 | 挂接官方插槽 `conversation.chat.markdown.fence`（`key: 'mermaid'`），直接在聊天气泡内出图 |
| 图表 / 源码切换 | 顶部一键切回宿主原生代码块（语法高亮、复制按钮保留） |
| 彩色走线（默认开） | 每条连线自动分配 12 色高区分度色板，**箭头与线同色**；工具栏可一键关回默认配色 |
| 交叉线追踪 | 鼠标悬停某条线（16px 隐形加宽热区）：该线加粗置顶、首尾节点同色高亮、其余线淡至 16%，底栏显示「源节点 → 目标节点」；单击连线固定高亮，再点取消 |
| 走线样式切换 | 折线（清晰，默认）/ 平滑曲线 / 正交阶梯 三种曲线可选 |
| 缩放与平移 | 自动适应宽度；拖拽平移；`Ctrl + 滚轮` 缩放（普通滚轮照常滚动聊天） |
| 全屏与导出 | 全屏画布查看（Esc 关闭）；导出当前**已上色**的 SVG |
| 安全与容错 | `securityLevel: 'strict'` 防 XSS；流式输出中先显示源码，结束后渲染；语法错误自动回退到原代码块并显示错误原因；宿主 `FenceLayerBoundary` 二次兜底 |

## 安装（二选一）

DS Bot 规定插件目录由用户控制、本地 ESM 插件必须经用户点击 Approve（按内容哈希校验）。因此以下两步需要**用户本人**操作：

### 方式 A：纯界面操作（推荐，最稳）
1. 打开 **Settings → Plugins → Window plugins**，点 **Open folder**（会打开 `ui-plugins` 目录）。
2. 把本插件整个文件夹 `mermaid-inline`（含 `manifest.json`、`index.js`、`vendor/`）复制进去。
3. 回到 Settings → Plugins 点 **Reload**，在列表中找到 **Mermaid 可视化（彩色走线）**，点 **Approve**。

### 方式 B：一键脚本复制 + 界面批准
1. 在文件资源管理器里双击 `install.cmd`（会自动复制到 `%DSH_HOME%\ui-plugins\mermaid-inline`，未设 `DSH_HOME` 时用 `%USERPROFILE%\.ds-bot\ui-plugins\mermaid-inline`；也可命令行传参 `install.cmd "<你的 ui-plugins 目录>"`）。
2. 回到 DS Bot 的 **Settings → Plugins**，点 **Reload** → **Approve**。

> 若后续修改了 `index.js` 等插件文件，文件哈希变化需要重新点一次 Reload + Approve（DS Bot 官方安全机制，不可由 Bot 代改同意文件）。

## 本地预览与自测

用任意本地静态服务器把本目录跑起来（例如 `npx serve .` 或 `python -m http.server`），浏览器打开 `preview.html`。页面会自动运行 7 项断言并在表格里显示 PASS / FAIL，同时展示 3 张示例图（产线架构、密集交叉流、时序图）供交互体验。
