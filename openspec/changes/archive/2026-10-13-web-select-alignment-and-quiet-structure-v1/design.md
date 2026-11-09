# Design

## Context

见 `proposal.md`。所有业务页面的可见 Select 都通过 `LibrarySelect` 使用 HeroUI，因此对齐问题应在共享封装和 `theme.css` 修复，不能逐页打补丁。线条问题属于跨页面视觉系统调整，需要保留必要的结构层级，同时减少强线和嵌套边框。

## Decisions

- Select 触发框使用 `align-items: center`；`Select.Value` 使用 flex 居中、`min-width: 0`、单行省略和稳定行高；指示图标保持 `flex: 0 0 auto`。这同时覆盖选中值和 placeholder。
- `--border-strong` / `--line-strong` 改为中性结构灰，新增 `--divider` 作为单层轻分隔线；普通区块、表头、操作区和列表行优先使用 `--divider`。
- `--ink` 继续用于正文、标题、主按钮和少数活动状态，不再作为普通分隔线颜色。
- 资源表不再在 WorkbenchSection 内渲染独立外框，只保留表头表面、单层行分隔和行状态。
- 强线只保留在真正的状态切换处，例如选中态使用 accent，danger 操作使用 danger；普通页面不再使用近黑横线来强调层级。

## Alternatives Considered

- 只给当前截图的 Select 增加局部 class：会继续让其他页面依赖偶然 CSS 继承，无法满足“整个项目不再出现”。
- 通过 `Select.Value` 的 `line-height` 单独下移文字：会掩盖 flex 拉伸根因，placeholder 和长文本仍可能偏移。
- 全局删除所有边框：会破坏表格、Drawer 和表单的可达边界，也会降低键盘焦点和选中状态的辨识度。

## Risks / Trade-offs

- [结构线过淡会降低分组辨识] → 保留表头表面、行间距、字重和 `--divider`，必要时使用 `--border`，并增加跨页面截图审计。
- [资源表去除外框后与 WorkbenchSection 表面融合] → 使用表头 surface-subtle、首行边界和内容留白建立层级，不依赖第二层边框。

## Migration Plan

无数据迁移。仅调整共享 CSS、设计系统检查、文档和 Web 测试。
