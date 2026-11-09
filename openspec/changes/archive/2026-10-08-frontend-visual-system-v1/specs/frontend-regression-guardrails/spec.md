# Spec Delta

## REMOVED Requirements

### Requirement: Visible palette is strictly black and white

**Reason**: 新的 Graphite Ledger 视觉系统允许中性灰、强调色和语义状态色。

**Migration**: 使用 `frontend-visual-system` 的颜色 token、对比度和状态场景。

### Requirement: Hierarchy uses weight and inversion

**Reason**: 层级不再只能通过纯黑白反相和线型表达。

**Migration**: 使用字重、字号、间距、表面层级、强调色和语义色组合表达层级。

### Requirement: States remain distinct without color

**Reason**: hover、focus、success、warning 和 danger 可以使用颜色表达，但不能只依赖颜色。

**Migration**: 使用颜色加文字、图标、边框或形状线索。

### Requirement: Modal separation is black and white

**Reason**: Drawer 和 modal 可以使用中性遮罩、表面层级和克制阴影。

**Migration**: 使用共享 token 控制遮罩、表面、边界和焦点顺序。

### Requirement: Black-white palette has executable coverage

**Reason**: 回归测试需要验证 token 使用、对比度和可访问状态，而不是拒绝所有非黑白颜色。

**Migration**: 使用新的视觉系统测试允许 token 集合，同时验证状态、焦点和可读性。
