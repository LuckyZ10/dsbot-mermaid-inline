# dsbot-mermaid-inline · DS Bot Mermaid 正式平台插件

把 DS Bot 聊天里的 ```` ```mermaid ```` 代码块直接渲染成漂亮的交互图：**彩色分色走线、交叉线追踪（悬停高亮 / 点击锁定）、折线/曲线/阶梯三种走线切换、缩放平移、全屏查看、导出带颜色的 SVG**。画图引擎 `mermaid@13.0.0` 完整内嵌在本地包里，**完全离线、不访问外网**。

**v1.0.1 新增：流式实时渲染** —— 模型边写边画，图随消息流实时长出来（不用等整段写完再闪成图）；语法还没写完时保留上一帧、不闪代码块。

![效果预览](docs/preview.png)

本包是正式的 DS Bot Bundle 插件（含 `package.json` + `cordis.patch.yml` + `client.mjs`），不再是需要手工往隐藏目录拷文件的草稿界面插件：在任何安装了 DS Bot 的电脑上，都可以通过安装包或目录一键安装。

## 一、在别的电脑 / 同事的 DS Bot 上安装（三步）

### 方式 A：用现成安装包（推荐，零命令）
1. 下载本仓库 **Releases** 页的 `dsbot-mermaid-inline-1.0.1.tgz`（或仓库 `release/` 目录下的同名文件；也可以下载整个仓库压缩包解压后，直接使用根目录这个含 `package.json` 的文件夹）。
2. 在 DS Bot 按 `Ctrl + K` 搜索 `Plugins`（或点侧边栏 **Settings → Plugins**），找到 **Plugins / Bundles** 的「添加插件 / Add plugin」入口，选择刚下载的 `.tgz` 安装包（或选择解压后含 `package.json` 的那个目录）。
3. 按界面提示点确认/允许（DS Bot 的安全确认机制）；若提示需要重启生效就重启一次 DS Bot。

### 方式 B：从代码仓库安装
- 内网仓库（公司内网可直接访问）：克隆 `http://192.168.1.145/Yilin.Zhang/dsbot-mermaid-inline.git` 后在「Add plugin」里选克隆下来的目录（根目录直接含 `package.json`）；或在支持从 Git 地址安装的界面直接填该地址。
- 外仓仓库（外网备用）：`https://github.com/LuckyZ10/dsbot-mermaid-inline`（`v1.0.0` 发布页也附 `.tgz` 安装包一键下载）。

> **切换前重要提醒**：如果你这台电脑以前装过旧版的 Window 界面插件「Mermaid 可视化（彩色走线）」（在 `ui-plugins` 目录下那种）或者旧的 `@local/mermaid-fence` 插件，**请先在 `Settings → Plugins` 里把旧的停用/移除（或删除旧目录后点 Reload），再启用本正式插件**，避免两个渲染器同时挂同一个 `mermaid` 代码块。

## 二、日常使用说明

| 你想做什么 | 怎么操作 |
| --- | --- |
| 看某条线从哪来到哪去 | 鼠标移到那条线附近（16px 加宽热区很好指），这条线加粗置顶、首尾节点同色亮起、其余线变淡；底栏显示「源节点 → 目标节点」 |
| 固定住一条线的追踪高亮 | 单击那条线固定；再点一次取消固定 |
| 关掉彩色、恢复默认配色 | 点顶部工具栏「彩色走线：开/关」 |
| 换走线形状 | 顶部下拉框选「折线（清晰）/ 平滑曲线 / 正交阶梯」 |
| 放大看细节 | 按住 `Ctrl` 滚轮缩放；鼠标拖拽平移；点「适应」自动适应宽度（不按 Ctrl 的普通滚轮照常滚动聊天记录） |
| 全屏看图 | 点「⛶ 全屏」，按 `Esc` 或点空白处关闭 |
| 拿走图片放报告里 | 点「SVG」下载当前**已经上色**的矢量图，放大不糊 |
| 看原始 Mermaid 代码/复制 | 点顶部「源码」切回原生代码块 |

## 三、开发者构建与自测

- 源码结构：`src/core.mjs`（纯渲染核心）+ `src/bundle-entry.mjs`（Bundle 桥接适配），由 `scripts/build.mjs` 把离线 UMD 引擎打包成单文件 `client.mjs`（无 `import.meta`、无外部动态分包请求）。
- 构建命令：`MMV_ESBUILD_DIR=<含 esbuild 的 node_modules 路径> node scripts/build.mjs`（构建后自动跑 `node --check` 与跨进程明文校验）。
- 包契约测试：`node --test tests/package.test.mjs`。
- 开源协议：MIT（`LICENSE`），内嵌 Mermaid 亦为 MIT（`THIRD_PARTY_NOTICES.md`）。
