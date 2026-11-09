# 指标公式试算弹窗检查记录

日期：2026-10-20。变更：`formula-tryout-dialog-v1`。验收：`ACC-FORMULA-TRYOUT-DIALOG-001@1`。

## 实现

- 共享指标编辑器移除公式示例，计算公式标题右侧提供试算按钮；异常处理方式在公式下方直接选择，不再额外折叠。
- 试算使用现有 HeroUI Modal、LibrarySelect、shadcn 输入组件和 Animate UI Button；同父 Drawer 使用 React Aria 焦点体系。修正实际检查发现的标题上下排列及类型选择器最小宽度导致的溢出。
- 按字段和 JSON 填样例、结果、覆盖统计及错误都位于弹窗；关闭后保留当前组件内存中的样例，不写入计划或数据集。
- 保留原预览 API、公式引擎和 missing 策略；异步请求序号隔离关闭/卸载后的旧响应，计算按钮防止重复提交。实时语法状态保持原有行为。
- 同步指南、教程和开发清单；既有 OCR 回归用例改用弹窗入口，并在重开后检查旧结果隐藏，保留原 v1/v2 往返断言。没有新增或执行自动化测试。

## 实际浏览器操作

在本地内置浏览器已有分类计划的“评测方法”步骤检查，全部使用非敏感的临时样例，没有保存修订或执行方案。

| 场景 | 结果 |
| --- | --- |
| 主配置 | 没有公式示例、试算/异常处理折叠；右侧试算按钮和直接异常选择可见，公式绿色语法状态保留 |
| 打开试算 | 单一可访问按钮打开弹窗，白色表面与遮罩位于父 Drawer 上方；标题、关闭、当前公式与样例层级清楚 |
| 相同分类标签 | `positive` 对 `positive`，返回1，参与1题、跳过0、错误0 |
| 修改输出标签 | 旧结果立即隐藏，改为 `negative` 后返回0 |
| JSON 错误与修正 | `[` 显示 `Unexpected end of JSON input`；修正为两题（一对相同、一对不同）后返回0.5，参与2题 |
| 选择菜单 | 弹窗的样例模式菜单、类型选择以及主配置异常策略均使用 HeroUI；选择菜单位于对应弹窗上方 |
| Tab / Shift+Tab | 从页脚预览按钮 Tab 回顶部关闭按钮，Shift+Tab 返回预览，焦点不进入父 Drawer |
| Escape 与重开 | Escape 只关闭试算并返回试算按钮；父编辑器保持第4步、原始公式和未修改状态，重开保留样例及匹配当前输入的结果 |
| 1440px | 弹窗宽640px，内容宽638px且无横向溢出，字段和按钮可达 |
| 960px | 弹窗宽640px，scrollWidth=clientWidth=638，页面宽960px |
| 320×812px | 字段与类型选择单列，长公式换行；字段及JSON两种模式可操作，正文滚动、页脚始终可达；页面 scrollWidth=320 |
| 结束状态 | 临时视口已重置，返回主公式配置；没有创建计划、持久化样例或执行外部服务 |

截图：[配置](formula-tryout-configuration-2026-10-20.jpg)、[桌面试算](formula-tryout-dialog-desktop-2026-10-20.jpg)、[320px样例](formula-tryout-dialog-mobile-2026-10-20.jpg)。

## 检查命令

- `go run ./packages/dev/cmd/solutionbench-dev build`：通过，包含 Go build、TypeScript 编译和 Vite 构建；保留既有大 chunk 提示。
- `go run ./packages/dev/cmd/solutionbench-dev lint`：通过，Go vet、golangci-lint、Ruff、ESLint无错误。
- `openspec validate formula-tryout-dialog-v1 --strict`：通过。
- 全库 `validate`：验收路径检查、793个双语键和设计系统检查通过；OpenSpec 66通过、1失败。失败为既有 `cloud-service-templates-v1` 缺少 delta，本次变更通过，未改动无关变更。
- 五份更新文档（含本记录）的本地文件和图片链接检查通过。

## 限制

实际覆盖中文计划编辑、宽桌面、紧凑桌面、手机尺寸及键盘焦点。未独立实测英文、模板与新建计划入口、真实触屏、慢请求快速关闭/重开竞态、服务断网、200%缩放及 reduced motion；相同组件接入、双语文案、请求隔离和库动效支持经源码检查。静态截图不证明完整动画播放验收。没有运行自动化测试或含测试的 `verify`，不声称完整发布门禁通过。

README 和文档首页已有本指南与教程链接，无需添加重复导航入口。没有增加依赖、备份或持久化存储。
