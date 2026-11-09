# 前端端面策略

AGENTS.md 的 Frontend Surfaces 表是端面唯一来源。不得根据框架、仓库结构或常见屏幕宽度推断支持端。

## 开始端面工作

建立下表：

| Surface ID | Surface type | 入口 | 目标平台 | 视口/断点 | 输入/方向/安全区 | 本次是否受影响 |
|---|---|---|---|---|---|---|

受影响端面必须全部实现和自测。共用应用壳、共用组件、全局样式、布局 token 或基础交互变化默认影响所有受支持端面；缩小范围必须有用户明确决定和未覆盖端面记录。

## 加载对应文件

| Surface type | 设计文件 |
|---|---|
| Web desktop、mobile web、PWA | [browser.md](browser.md) |
| Electron、Tauri、Windows/macOS/Linux 桌面应用 | [desktop-shell.md](desktop-shell.md) |
| iOS、Android、原生移动应用 | [native-mobile.md](native-mobile.md) |
| 小程序、嵌入式 WebView、宿主内 H5 | [miniapp-webview.md](miniapp-webview.md) |

一个 Surface ID 可能需要多个文件，例如小程序中的 H5 页面同时读取 miniapp-webview 和 browser。按实际执行环境选择，不把所有文件一次性加载。

## 共用设计

所有端面先遵守项目设计合同、页面原型、token、视觉语言、布局、字体、组件配方、状态文案、动效和无障碍规范。端面文件只补充执行环境差异。

## 缺失处理

AGENTS.md 有 UI 但端面缺失、入口不明、目标视口不清、设计合同不是 `ready`、Design Freeze 缺失或运行环境不可用：

- Baseline 不得设为 `ready`。
- 不得开始 UI Apply。
- 加载 `$project-onboarding` 补全项目画像和设计合同。
- 验收结果只能是 `failed` 或 `blocked`。
