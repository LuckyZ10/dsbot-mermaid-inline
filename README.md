# Mermaid Inline · DS Bot 聊天内可视化插件

把 DS Bot 聊天气泡里的 ```` ```mermaid ```` 代码块直接渲染成交互图（类似 ChatGPT 网页端的 Mermaid 体验），并针对**线条交叉**做可读性优化。完全离线内嵌 `mermaid@13.0.0` ESM 引擎，零外网 CDN 请求。

- 开源协议：本插件代码采用 [MIT License](./LICENSE)；内嵌的 Mermaid 亦采用 MIT 协议（版权归属见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)）。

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

## 安装

DS Bot 规定插件目录由用户控制、本地 ESM 插件必须经用户点击 **Approve**（按内容哈希校验）。因此复制文件和点击批准这两步需要**用户本人**操作。

### 方式 A：git clone + 界面复制（公开仓库推荐）
1. 克隆本仓库：
   ```bash
   git clone https://github.com/LuckyZ10/dsbot-mermaid-inline.git
   ```
2. 在 DS Bot 按 **`Ctrl + K`** 搜索 **`Window plugins`** 进入插件设置页（或从侧边栏 Settings 中打开 Plugins）。
3. 在 **Window plugins** 一栏点 **`Open folder`** 打开 `ui-plugins` 目录，把刚克隆下来的整个仓库文件夹 **`mermaid-inline`**（即 `dsbot-mermaid-inline` 这个外层文件夹，内含 `manifest.json`、`index.js`、`vendor/`；若文件夹名是 `dsbot-mermaid-inline` 可直接复制，只要其根目录下直接有 `manifest.json` 和 `index.js` 即可，也可重命名为 `mermaid-inline`）复制进去。
4. 回到 **Settings → Plugins**，点 **`Reload`**，找到 **「Mermaid 可视化（彩色走线）」**，点 **`Approve`**。点完立即生效，无需重启 DS Bot。

> 目录结构要求：插件清单必须在 `ui-plugins/<任意目录名>/manifest.json` 这一层（即 `ui-plugins/mermaid-inline/manifest.json`），不要再多套一层子目录。

### 方式 B：一键脚本复制（本地已下载插件文件夹时）
在文件资源管理器里双击本目录的 `install.cmd`（会自动复制到 `%DSH_HOME%\ui-plugins\mermaid-inline`，未设 `DSH_HOME` 时用 `%USERPROFILE%\.ds-bot\ui-plugins\mermaid-inline`；也可命令行传参 `install.cmd "<你的 ui-plugins 目录>"`），然后回到 **Settings → Plugins → Reload → Approve**。

> 若后续修改了 `index.js` 等插件文件，文件哈希变化需要重新点一次 Reload + Approve（DS Bot 官方安全机制）。

## 本地预览与自测

用任意本地静态服务器把本目录跑起来（例如 `python -m http.server`），浏览器打开 `preview.html`。页面会自动运行 7 项断言并在表格里显示 PASS / FAIL，同时展示 3 张示例图（产线架构、密集交叉流、时序图）供交互体验。
