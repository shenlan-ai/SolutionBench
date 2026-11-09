# Design

## Context

现有页面已经使用 HeroUI Drawer、共享 `SheetContent`、`LibrarySelect`、共享 Field 和 sticky footer，但不同资源编辑器直接组合内容，导致信息密度和结构提示不一致。参见 proposal.md。

## Goals / Non-Goals

**Goals:** 让每个编辑抽屉在打开后立即说明当前对象、编辑目的和保存结果；通过统一的 section header、步骤导航、字段网格和高级区折叠降低认知负担；保持已有 JSON/可视化草稿、路由、保存、取消和错误语义。

**Non-Goals:** 不重做页面信息架构，不改变后端契约、资源版本规则、字段含义或业务校验；不引入新的组件库和不执行外部评测。

## Decisions

1. 共享 `SheetContent` 提供一致的编辑头部样式和 `editor-drawer` 标识；保留 HeroUI Drawer 的焦点管理、Escape 和 portal。详情头部与编辑头部使用同一对齐轴。
2. `SaveForm` 与页面级创建表单统一使用 `sheet-form editor-form`；表单开头显示一次“保存结果”提示，内容按 `editor-section` 分组。操作栏固定在抽屉底部并带安全区，滚动只发生在正文。
3. 用小型步骤导航表达“基本信息 / 主要配置 / 高级设置”，作为滚动锚点和视觉线索，不自动隐藏字段，不替代真实标题；字段仍由现有组件渲染。
4. 复杂 JSON、Manifest、扩展参数和策略使用 `business-advanced` 默认折叠；指标配置和任务 schema 等高价值内容保留显式展开状态。所有可视化/JSON 草稿状态保持不变。
5. 通过 shared CSS token 调整 8px/12px/16px/24px 间距、细分隔线、焦点环、窄屏内边距和 footer 遮罩；不使用页面级硬编码颜色或新阴影。动效只用于抽屉内容分层进入和展开提示，遵循 reduced-motion。
6. 编辑区输入值使用 14px、常规字重和 1.6 行高；长说明至少 96px。数据集两个常用字段使用共享 Field 单列显示，异常 JSON 结构继续由配置编辑器原样展示并由既有保存校验阻止无效提交。
7. 原生必填校验继续展开父级高级区域并聚焦错误字段；方案名称缺失时沿用现有业务翻译，避免向中文用户只展示浏览器英文错误。

## 参考复核与交互分镜

沿用仓库已有工作台结构，收尾时实际打开以下官方参考复核实现，不复制第三方素材或升级依赖：

- Linear Issue properties（https://linear.app/docs/issue-properties-home）：查看默认/可选属性分层、短标题与解释的主次关系。仅作信息层级参考，未进入其真实产品编辑流程，发布日期未确认。
- Animate UI Tabs（https://animate-ui.com/docs/primitives/animate-ui/tabs）：实际操作 Overview → Analytics → Overview，查看页签与内容接续、不同高度面板的落定。页面标示更新于 2026-10-18；只参考交互，不以其当前 v2 文档替换仓库原有实现。

本项目分镜：进入编辑时保留 Drawer 空间关系，区块轻移进入；点击区块入口后展开目标并聚焦标题；模式切换保持同一草稿；提交立即锁定字段和关闭动作，成功返回详情，失败保留草稿。减少动效时取消区块位移与等待。完整逐帧视频、跨浏览器动效验收不在本次证据中，不能用静态截图代替。

## Risks / Trade-offs

- 抽屉内容更长 → sticky footer、步骤锚点和折叠高级区减少寻找成本。
- 新 CSS 影响旧详情 → 只在 `.editor-drawer`、`.editor-form` 和现有 `detail-drawer` 作用域内调整，保留详情回归基线。
- 步骤导航与内容不同步 → 仅使用稳定的静态 section 入口，并为缺失区块隐藏对应项；不根据滚动位置自动改变表单数据。

## Migration Plan

仅前端代码和文档更新，Vite HMR 即可查看；无需数据库迁移和数据转换。通过现有 Web 测试和浏览器截图复查后交付。
