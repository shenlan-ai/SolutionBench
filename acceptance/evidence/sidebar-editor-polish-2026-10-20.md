# 右侧编辑抽屉第二轮精修

变更：`sidebar-editor-polish-v2`。

## 范围

任务、数据集、方案、方案模板、评测模板、计划六类右侧编辑抽屉。保留 HeroUI Drawer/Select/Checkbox、Animate UI Button/Tabs、shadcn 输入框及原有保存接口。

## 改动

- 区块导航在正文顶部固定，动态计算换行后的定位距离；选中项和普通滚动同步，点击保留标题焦点。
- 计划导航细分到资源、参评方案、评测方法和执行设置；长名称独占一行。
- 保存状态直接比较当前与初始草稿，包含选择器、JSON、增删和还原操作。
- 统一标题、说明、高级折叠、悬停、字段间距和窄屏底栏。
- 计划导航随 JSON / 可视化模式切换，阻止无效 JSON 切换时保留原草稿与导航。
- 编辑抽屉的 Input/Textarea 使用连续焦点边界，保留鼠标和真实键盘聚焦提示。

## 验证记录

### 自动检查

- `pnpm --dir apps/web exec playwright test -g 'refined sidebar editors|unified drawer editing' --workers=1`：34 项通过。包含六类抽屉布局、取消无写入以及既有保存请求、失败保留与提交锁定回归。
- 最终代码运行 `pnpm --dir apps/web exec playwright test -g 'refined sidebar editors|plan editor navigation follows editing mode' --workers=1`：11 项通过。六类 × 中英文 × 1440/960/620/375/320px，检查 sticky 导航、当前项、标题不被遮挡、真实 Tab/Shift+Tab、连续焦点边界、草稿修改与还原、固定操作区和无横向溢出；320px 同时覆盖 reduced motion。新增模式切换用例检查无效 JSON 不丢失、导航模式一致和返回可视化后的定位。
- Web lint 通过；Web 单元测试在本轮实现阶段 36 项通过。
- 最终 `go run ./packages/dev/cmd/solutionbench-dev build` 通过：Go build、TypeScript 与 Vite 生产构建通过。仍有既有的单个 JS chunk 超过 500kB 提示。
- `openspec validate sidebar-editor-polish-v2 --strict` 通过。
- `go run ./packages/dev/cmd/solutionbench-dev verify` 已执行：doctor、802 项双语映射、design-system 检查通过；OpenSpec 全量 61 通过 / 1 失败。失败项为既有 `cloud-service-templates-v1` 未提供 delta spec，verify 在 validate 停止，后续全仓阶段未执行，不能视为全量门禁通过。
- 两份使用/开发指南的 9 个本地文件链接存在；acceptance registry / traceability YAML 解析通过。此项没有声称验证所有标题锚点。

### 实际浏览器复查

入口：`http://127.0.0.1:5173/plans/plan_8d74cc0d-7fef-48f2-b4a7-2fb0e10fcc60-formulas`。实际本地后端数据，未保存修订、未执行付费服务。

- 1440px、960px、375px、320px 检查计划编辑、滚动、区块定位、展开执行策略选择器、鼠标聚焦、Tab/Shift+Tab 和 JSON / 可视化切换。完成后重置临时视口，保持原计划编辑打开。
- 本轮发现并修复：全局样式覆盖 sticky 导航背景和选中底色；计划 JSON 模式仍显示不可定位的业务导航；输入框全局 outline 与 border/ring 叠成双轮廓。沿原操作路径复查修复结果。
- 实际页面确认 MiSans 与 Outfit 字体加载、默认草稿状态和基本信息导航选中状态。浏览器截图证明布局与状态，不充当完整提交动画或所有动态过程的录像证据。

### 代表性截图

- [桌面计划编辑](sidebar-editor-polish-2026-10-20/plan-desktop.png)
- [960px 输入焦点](sidebar-editor-polish-2026-10-20/plan-compact-focus.png)
- [375px 执行设置](sidebar-editor-polish-2026-10-20/plan-mobile-execution.png)
- [320px 执行设置定位](sidebar-editor-polish-2026-10-20/plan-narrow-execution.png)
- [320px 选择器展开](sidebar-editor-polish-2026-10-20/plan-narrow-select.png)

### 结论与范围

六类编辑抽屉的自动交互与响应式检查、代表性真实计划布局复查通过。保存成功/失败/锁定来自模拟 API 的既有回归；未向真实后端写入验证数据，未对六类所有字段组合和全部动画进行人工逐项检查。全仓 verify 因上述既有提案缺失而未通过。

## 编辑方式工具栏补充验收

对应 `ACC-CONFIG-MODE-001@1`。共享配置编辑器增加独立工具栏，标题为“编辑方式”，两个入口等宽，选中项黑底白字；说明两种模式共用配置，当前用途说明随模式更新。补齐局部 Tabs 的 aria-selected、关联面板、roving tabIndex、方向键与 Home/End。无效 JSON 阻止切换时，同一解析错误只显示一次。

- 首轮专项运行：10 项 `configuration mode toolbar`、1 项计划模式导航、6 项计划保存回归通过；1 项旧任务草稿测试因引用已移除的“字段表单 / JSON Schema”控件失败。
- 更新该旧测试为当前字段添加操作路径，保留从可视化到 JSON 的数据同步、无效 JSON 保留、修正后返回可视化及反向同步断言。首次复跑暴露了已有的重复解析错误，修复后运行 `configuration mode toolbar zh-CN 320|plan editor navigation follows editing mode|keeps the Task authoring draft across field and JSON modes`：3 项全部通过。两轮共覆盖 18 个独立用例，未通过删除断言规避失败。
- 专项覆盖中文 / 英文 × 1440/960/620/375/320px，模式选中颜色差异、等宽布局、40px 入口、方向键/Home/End、Tab/Shift+Tab、草稿保持、无溢出与取消无写入；320px 使用 reduced motion。
- 最终 Web lint、开发 CLI build（Go、TypeScript、Vite）通过；本变更 OpenSpec strict 校验通过。再次执行 verify：806 项翻译、design-system、doctor 通过；全量 OpenSpec 仍为 61 通过 / 1 失败，原因为既有 `cloud-service-templates-v1` 缺少 delta，后续阶段未执行。
- 实际浏览器检查正常桌面、1440px 与 320px 的工具栏布局、鼠标切换和桌面 ArrowRight 切换；实际手机键盘连续复查过程中浏览器连接超时，移动端完整键盘路径以 Playwright 证据为准。已恢复正常视口并打开原 OCR 计划的可视化编辑，无真实写入。
- 同步更新使用指南、指标配置教程与开发清单。当前截图为静态布局和状态证据，未提供完整动画录像。

截图：[可视化模式](sidebar-editor-polish-2026-10-20/mode-visual-desktop.png)、[JSON 模式与键盘焦点](sidebar-editor-polish-2026-10-20/mode-json-desktop.png)。

## 编辑工作区层级修正

对应 `ACC-CONFIG-MODE-001@2`。根据用户复查，将模式头部、用途说明和真实编辑正文合并为一个共同边界的工作区；正文由同一工作区直接包裹，模式切换仅替换活动面板。视觉依据为当前用户计划抽屉截图中原有工具栏框与表单正文相互脱离。设计参考 GOV.UK Fieldset 的相关内容分组和 Carbon Tabs 的页签-面板对应关系（链接及迁移判断见 OpenSpec design）。

- 回归检查：中英文 1440/960/620/375/320px。断言活动面板位于 `.configuration-workspace` 内，并且其几何边界在模式切换前后均被外框包含；保留原有键盘、草稿、校验和零写入断言。
- 真实应用检查：用户当前计划编辑抽屉中的可视化和 JSON 模式，确认外框同时包围头部与正文；检查桌面和窄屏布局。未保存计划草稿、未向真实后端提交修改。
- 外部交互演示页未能由浏览器稳定载入，因此设计参考只用于核实语义分组原则；交互变化通过本地实际组件回归验证。

## 活动编辑画布复查

在相同工作区内部，为当前活动面板加入“当前编辑内容”和随模式变化的“可视化配置 / JSON 配置”标题；实际表单与 JSON 输入均位于画布边界内。该调整细化 `ACC-CONFIG-MODE-001@2` 已规定的正文归属和内部边界，不改变验收标准、接口或保存语义。registry 保持不变，traceability 补充本轮截图证据。

- `configuration mode toolbar` 专项回归：中英文 × 1440/960/620/375/320px 共 10 项通过，包含动态画布标题、面板边界包含关系、模式键盘导航、草稿保持及取消无写入。
- 真实内置浏览器复查 1440px 桌面的可视化 / JSON 模式、方向键切换、Tab 进入 JSON 输入并查看聚焦边界，以及 375px 可视化画布；未发现本轮范围内的裁切或边界脱离。恢复正常视口并保留可视化编辑打开，状态仍为“修改后点击保存”，没有保存或运行计划。
- `solutionbench-dev build` 通过，包含 Go build、TypeScript 和 Vite 生产构建；仍有既有大于 500kB 的 chunk 提示。
- `solutionbench-dev lint` 通过：Go vet、golangci-lint、Ruff 检查与格式、Web ESLint 均通过。补充画布场景后再次执行本变更 OpenSpec strict 校验通过。
- 再次执行 `solutionbench-dev verify`：doctor、809 项翻译和 design-system 检查通过；全量 OpenSpec 61 通过 / 1 失败，既有 `cloud-service-templates-v1` 缺少 delta spec，后续阶段未执行。本变更 strict 校验通过，不能视为全仓门禁通过。
- 本轮截图为布局与选中 / 聚焦状态证据，不声称完整动效录像或真实保存验证。

截图：[桌面可视化画布](sidebar-editor-polish-2026-10-20/canvas-visual-desktop.jpg)、[桌面 JSON 画布与输入焦点](sidebar-editor-polish-2026-10-20/canvas-json-desktop.jpg)、[375px 可视化画布](sidebar-editor-polish-2026-10-20/canvas-visual-mobile.jpg)。
