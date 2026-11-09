# Proposal

## Why

复合搜索框在获得焦点时，外层 `SearchField.Group`、内部文本输入和清除按钮可能同时匹配全局 `:focus-visible` / `input:focus` 规则，产生一套外层圆角焦点环和内部矩形轮廓。轮廓被容器裁切后表现为蓝色竖线，用户会误认为控件出现额外边框或选中态。

## What Changes

- 统一复合控件的焦点责任：`LibrarySearchField` 和 `LibrarySelect` 只在最外层可见控件边界绘制焦点环。
- 取消搜索输入框内部元素、搜索图标和 Select 值内部的独立 outline、border 和 focus box-shadow。
- 清除按钮不再绘制第二套矩形轮廓；键盘焦点由外层搜索框的单一焦点环表达。
- 增加鼠标点击、键盘 Tab 和清除按钮聚焦的跨页面回归测试，阻止嵌套焦点线再次出现。

## Capabilities

### Modified Capabilities

- `frontend-regression-guardrails`: 新增复合控件单一焦点环和内部焦点轮廓清理约束。
- `frontend-visual-system`: 明确共享 SearchField、Select 和按钮的焦点层级。

## Impact

主要影响 `apps/web/src/theme.css`、`apps/web/e2e/workspace.spec.ts`、`scripts/check-web-design-system.mjs`、`docs/development/web-workbench.md` 和 `docs/design/frontend-visual-system.md`；不改变搜索、筛选、清除或键盘操作行为。
