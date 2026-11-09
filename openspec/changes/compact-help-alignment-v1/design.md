# Design

## Decisions

- 沿用Animate UI Button、Radix Tooltip和Lucide CircleHelp；图标固定14×14px、stroke 2，不继承标题字号；目标固定24×24px，取消按钮缩放避免hover时大小跳变。
- text/help组合使用2px布局间距，视觉留白还包含按钮内部5px；大标题与计数的间距独立保留。页面标题与问号组成同一组，窄屏不单独换行。
- Field的文字行统一最小24px且垂直居中，问号参与同一grid行；移除margin-block:-5px，不以偏移修正单个截图。无问号字段使用相同标签行高度，避免并排输入错位。
- 共享help-heading及专用标题、公式参数提示、Checkbox参数、结构化配置与流程入口保持文字旁紧凑对齐；不把帮助嵌入可触发关联操作的控件内。长标题允许文本换行，图标保留尺寸和可达性。
- 不新增动画，保留Tooltip现有进出与reduced motion行为。文档同步说明尺寸与回归基线。

## Validation

浏览器覆盖标题、Field、区块、公式、模板参数/Checkbox及文件标签的代表上下文，中英文1440/960/320px；核对图标几何、对齐、焦点、点击/Escape及浮层。运行开发CLI build/lint/validate；遵守上级不新增或运行自动化测试的约束，verify包含测试不执行。记录已有失败与未验证项。
