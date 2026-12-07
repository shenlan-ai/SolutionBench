# 端面覆盖矩阵

AGENTS.md Frontend Surfaces 表是唯一端面来源。验收计划必须把每个受支持且受本次变更影响的 Surface ID 转成可执行检查。

## 计划矩阵

| Field | 内容 |
|---|---|
| Surface ID | AGENTS.md 中的固定标识 |
| Surface type | Web、桌面壳、原生移动、小程序/WebView 等 |
| Entry | URL、路由、包、二进制或宿主动作 |
| Target platform | 浏览器、OS、设备、宿主版本 |
| Viewport/breakpoint | 最小、常规、最大视口或窗口 |
| Input/orientation/safe area | 键盘、鼠标、触控、方向、安全区 |
| Page/control/state | 本次受影响界面和状态 |
| Design contract | 合同版本、页面原型和 Design Freeze |
| Check | 要执行的检查文件 |
| Evidence | 截图、录屏、日志或平台工具 |
| Planned result | pending，不预写 passed |

## 执行矩阵

执行后补充：

| Surface ID | 实际环境 | 实际视口/窗口 | Observed result | Evidence |
|---|---|---|---|---|

## 规则

- 一个 Surface ID 至少一行；复杂页面和关键状态可以多行。
- 共用壳、共用组件、全局样式、字体或布局 token 变化覆盖所有受影响端面。
- 每个页面记录冻结页面原型 ID，并检查与合同版本一致。
- 每个页面记录整页文字盘点，覆盖正文、次要文字、placeholder、帮助、错误、caption、标签、表头、元数据、空态、Toast、浮层、disabled 和 readonly。
- 每个实际交互组件族记录 default、hover、focus、pressed、selected、disabled 和 pending 的适用性，并安排前景、有效背景和对比度证据。
- 每个页面记录适用的 page/shell/overlay/list/detail/loading/submission/direct-manipulation motion recipe，并安排真实播放、时长/easing、打断、reduced motion 和性能证据。
- 同一 Surface type 不能自动代表另一个 Surface ID。
- 1440、1024、390px 只能作为 Web 辅助尺寸。
- 某个受支持端面没有目标环境或无法运行时，整体不能 `passed`。
- 运行现有测试只覆盖测试实际证明的行为。

## 端面路由

| Surface type | 文件 |
|---|---|
| Web desktop、mobile web、PWA | [browser.md](browser.md) |
| Electron、Tauri、Windows/macOS/Linux 桌面应用 | [desktop-shell.md](desktop-shell.md) |
| iOS、Android、原生移动应用 | [native-mobile.md](native-mobile.md) |
| 小程序、嵌入式 WebView、宿主内 H5 | [miniapp-webview.md](miniapp-webview.md) |

混合环境按实际执行方式组合读取，不一次性加载所有端面。

## 阻塞

以下情况保持 `blocked` 或 `failed`，不能给整体通过：

- AGENTS.md 有 UI 但端面缺失或含糊。
- 设计合同不可读取、不是 `ready`、Design Freeze 缺失或版本与实现不一致。
- 目标浏览器、设备、模拟器、宿主或桌面壳不可用。
- 账号、fixture、迁移或启动环境缺失。
- 某个端面的关键状态没有截图、录屏、日志或实际观察。
