# 第 06 项重做：数据集目录（待用户审核）

变更：desktop-only-reviewed-ui-improvements-v1。前 01–05 项已明确通过并保留；第 06 项首版被用户指出不符合 shenlan-frontend-skill，已精确回退。本次按同一项重做，不开始第 07 项，不声明已批准。

## 首版处理与重做范围

首版存在原生重试按钮、目录搜索占满整行、表头偏小，以及把尚未验证的内容勾选完成的问题。已按清单恢复，补齐遗漏的 theme.css 恢复，恢复后的 theme SHA256 与第 05 项批准记录一致。首版源文件、审核文档、截图和 rejection.json 仍保存在 06-dataset-catalog 历史目录；不得当成当前交付证据或用于覆盖新版。

重做目录为 .codex-artifacts/uiux-review-20261023/06-dataset-catalog-r2/。新 manifest.json 包含 15 个文件（含 theme.css）和前五项批准后的原内容。修改仅涉及目录、翻译、作用域样式、新测试与相关文档；不修改 DatasetDetail、后端、数据模型或真实资源。

## 当前候选

- 页面标题 → 目录区域标题 → 表格的层级明确；区域标题可见，右侧搜索按用途设置宽度，名称长文本完整换行，所有单元格居中；无解释小字、表格折叠或新增行分隔线。
- 搜索名称与说明，不区分大小写并忽略首尾空格；清除恢复全部，区分空目录和无匹配；筛选保留选择，导出包含全部已选对象。
- 最新版本按全部分页中的数字最大版本号选择；用例数仅属于该版本，不累加历史版本。无版本显示“暂无版本/—”，真实零显示 0。逐行加载、失败与重试独立；重试中禁用，其他行仍可用。
- 共享 TanStack dataset-versions 缓存与既有 invalidateDatasets 失效保持一致；mock 新建、保存、导入后刷新目录；搜索不会重复请求每行版本，晚到响应不串行。
- 组件来源：HeroUI SearchField/ResourceTable/Checkbox；重试与清除为 ui.tsx → Animate UI Button；图标 Lucide；帮助为共享 HelpTooltip（Radix Tooltip + Animate UI Button）。既有名称导航入口不替换，不新增原生基础控件或依赖。
- 目录标题/工具栏与行保留短促进场和有限错峰，搜索不阻挡输入，reduced motion 直接落定。复查发现行 focus-within 临时取消动画会在移出焦点时重播，已删除该覆盖并增加真实键盘过程不重播的断言。

## 当前验证结果

- playwright-final.log：最终本项 14 passed。含双语 × 1280/1440/1920，真实鼠标、Tab/Shift+Tab、Control+Home/方向键进入表头问号、Escape；字号顺序、表头、居中、搜索宽度、14px 图标/24px 目标、长名称不裁切、无横向溢出、reduced motion；版本跨页乱序/数字最大值、加载、单行 503、重试中禁用/恢复、无版本/真实零；选择导出、无匹配恢复、编辑器返回搜索选择、延迟响应身份、mock 新建/保存/导入刷新。
- playwright-regression.log：51 passed / 6 failed，其中 43 个既有场景全部通过（direct-editors 10、resource-detail-state 25、resource-save-dirty 8）。6 个失败均为新增键盘测试错误假设搜索清除后表格总从第一行进入；HeroUI 正确保留了先前聚焦行。测试修正为 Control+Home 后再进入表头，最终 14 个新增场景完整重跑通过。两份日志合计覆盖 57 个不同场景，不隐去中间失败。
- 重做前期还发现重试过程中按钮消失、mobile summary 生成嵌套按钮，均已修复。抽屉键盘断言改为等待其真实初始焦点进入 dialog 后再 Escape，不要求其必须落在关闭按钮，也未修改共享 Drawer 的行为。临时 FOCUS 调试代码已移除。
- vitest-final.log：16 文件 58 测试通过；lint-final.log 通过；最终 build-final.log：TypeScript 和 Vite 构建通过，既有大 chunk 警告保留。openspec-final.log：本 change strict validation 通过。
- 必需开发 CLI verify 已执行：verify.log 为 95 passed / 1 failed，仍被既有 cloud-service-templates-v1 缺少 delta specs 阻断。没有修改其内容或门禁，后续整仓步骤未运行，不声称整仓通过。
- live-browser-audit.json：1440×1000 Chromium 使用本地真实只读 API，零写请求、零页面异常、零字体请求失败。CDP getPlatformFontsForNode 确认中文标题/搜索为 MiSans VF，版本和用例数字为 Outfit；不能用 CSS 声明代替此结果。当前区域标题 24px、表格和搜索 14px，表头 600 字重，项目既有字体组合保留。

## 截图、动态证据与限制

before-datasets.png 为前五项批准基线；after-datasets.png 为真实同场景重做，数据集仍是原有 3 项。comparison.png 为两张原图局部并排，不修改产品数据或文字。after-search-focused.png、after-empty.png、after-tooltip.png、after-editor.png 保存真实状态。search-focus/tooltip-语言-宽度.png、metadata-loading.png、metadata-error-focused.png 为明确 mock 场景，不冒充真实故障。

video/catalog-interactions.webm 保存搜索、清除、无匹配、问号、编辑器开关及快速打断过程；video/storyboard.png 为按时间采样并已逐帧目视检查的代表帧。连续视频播放观感本轮未验证，不能把录制或静态帧当成连续播放验收；其他浏览器、原生中文 IME 组合输入也未验证。当前仅 Chromium 桌面通过上述交互/视觉核查，不能声称 skill 全项目全面验收通过。

所有创建、保存、导入场景完全使用 mock API；真实截图拦截全部写请求，没有更改真实数据或运行评测。保留并执行既有手机宽度测试，没有新增手机适配。

## 文档、审核与恢复

已同步当前 change 的设计/delta/tasks、概念指南、前端回归文档、审核台账、验收 registry 与 traceability；新 criterion 保持 proposed。API、CLI、MCP、SDK、部署和教程流程均未改变，无需修改其说明。

当前为“首版已否决并回退；重做待审核”。用户未明确通过前不进入第 07 项。candidate.json 保存当前 15 文件哈希，restore.mjs 默认只预览，拒绝时才精确恢复前五项基线；不会执行整仓 Git reset/clean，截图与否决历史单独保留。
