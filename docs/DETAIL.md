# 功能与技术说明

- **挂接位置**：官方聊天代码块槽位 `conversation.chat.markdown.fence`（`key: 'mermaid'`），与原代码块高亮/复制共存（「图表 / 源码」一键切换）。
- **离线引擎**：内嵌 `mermaid@13.0.0` UMD 单文件（见 `THIRD_PARTY_NOTICES.md`），不发起任何外部 CDN 请求；流式输出期间显示源码，结束后渲染。
- **彩色走线与追踪**：12 色高区分度色板自动给连线与箭头同色；鼠标悬停连线（16px 加宽热区）高亮当前线并变淡其余线、同色高亮首尾节点；单击连线固定高亮，再点取消；底栏显示「源节点 → 目标节点」。
- **视图与交互**：折线（清晰）/ 平滑曲线 / 正交阶梯三种 `curve` 切换；自动适应宽度、拖拽平移、`Ctrl + 滚轮` 缩放（普通滚轮照常滚聊天）；全屏查看（`Esc` 关闭）；导出当前已上色 SVG。
- **安全与容错**：`securityLevel: 'strict'` 防脚本执行；解析失败自动回退原代码块并给出中文原因。
- **可复现构建**：仓库根目录运行 `node scripts/build.mjs`（需本机 `esbuild`，可通过环境变量 `MMV_ESBUILD_DIR` 指定 `node_modules` 目录），由 `src/core.mjs` 与 `src/bundle-entry.mjs` 生成单文件 `client.mjs` 并自动跑跨进程 `node --check` 与明文头校验。
