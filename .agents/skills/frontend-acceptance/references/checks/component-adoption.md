# 组件采用验收

同时核对来源、组件配方和真实外观。依赖存在或页面看起来已做样式不能证明采用。

## 来源链

1. 从实际路由向下列出主要通用控件，追踪 import、共用封装和 registry/source 文件。
2. 确认 Button、Input、Textarea、Checkbox、Radio、Switch、Tabs、Table、Pagination、Badge、Avatar、Tooltip、Select/Combobox、DatePicker、Dialog/Drawer、Toast、Skeleton 和 Progress 中实际需要的组件由适用库参与渲染。
3. 搜索业务源码中的原生 select、input、textarea、button、dialog 和 alert/confirm/prompt，逐项判断是库内部实现、语义结构、合理例外还是绕过。
4. 确认按钮的 pending、spinner、重复触发防护和恢复集中在组件库 API 或共用 Button 封装中，而不是散落在页面 handler 和局部 CSS。
5. 检查主题、Provider、样式导入、Tailwind 源扫描和版本是否配套。
6. 对照 Design Freeze 的组件映射，检查每个通用控件使用的具体组件、封装或 registry 来源。
7. 在合同窄端确认必需控件未被无替代隐藏；复合控件的内部手柄具有可访问名称。

同名自造 Button/Input 不自动成为库组件。库源码内部使用原生标签合法。只替换主按钮或一个下拉也不足以证明覆盖。

## 外观与交互

真实打开下拉、Combobox、日历、菜单和 Dialog/Drawer，检查：

- 触发器与展开内容属于同一主题。
- 菜单、选中项、hover、键盘高亮和开关动效一致。
- 输入焦点、invalid、disabled 和 loading 状态完整。
- 没有未修饰浏览器默认皮肤。
- Dialog 焦点陷阱、Escape、关闭和焦点返回正确。
- 按钮层级、工具栏、表格、表单、Dialog、Drawer 和反馈符合项目采用的组件配方。
- 文字按钮、图标 + 文字按钮和仅图标按钮的 pending 形态符合统一组件配方。

## 应用壳工具控件

- 追踪侧栏伸缩、导航开关等控件的组件来源和基础 class/API，确认状态类、布局类只叠加而不替换基础配方。
- 只传位置变体类而丢失基础 Icon Button 或 Navigation Item 样式，导致浏览器默认边框、背景或尺寸出现时判失败。
- 检查 idle、hover、focus 和收起态的实际 computed background、border、outline、尺寸和图标槽。
- 检查 Tooltip、可访问名称、`aria-expanded` 和键盘触发；Tooltip 不能替代键盘可见焦点。
- 隐藏账户头像、按钮文字或图标时测量外层触发器；内部内容消失不得使可点击区域塌缩。

## 例外

必要例外必须记录具体组件、原因和采用方式。常见合法原因包括库缺少适用能力、已有组件有明确兼容/无障碍问题、用户指定原生控件。“更轻量”或“方便定制”不足以豁免。

## 失败

合适库组件未使用、来源无法追溯、依赖象征性导入、默认原生皮肤或展开面板主题断裂时判失败。不能用动效精彩、构建通过或依赖已安装抵消。
