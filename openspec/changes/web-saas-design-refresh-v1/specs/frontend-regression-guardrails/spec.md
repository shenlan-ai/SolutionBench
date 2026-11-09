## ADDED Requirements

### Requirement: Coherent SaaS visual hierarchy
Web 工作台 SHALL 在总览、全部资源目录、详情 Drawer 与创建 Drawer 中使用统一、克制的视觉语言，并保留现有组件归属、路由行为、字体、双语与响应式基线。

#### Scenario: Compare catalogs and details
- **WHEN** 用户在资源目录之间切换并打开详情
- **THEN** 导航、页头、资源表面、控件与 Drawer 段落 SHALL 使用相同的字体、颜色与间距规范
- **AND** 对象身份与主操作 SHALL 保持清晰，不增加装饰性指标卡或嵌套面板阴影

#### Scenario: Read a long Drawer
- **WHEN** 用户滚动详情或创建 Drawer
- **THEN** 标题与关闭控件 SHALL 位于正文滚动层之外
- **AND** 表单段落与技术内容 SHALL 使用单一、轻量的边界层级并保持可读

#### Scenario: Read resolved Solution parameters
- **WHEN** 用户查看含已解析参数的 Solution 详情
- **THEN** 参数名称与值 SHALL 在桌面按两列行式排列，在窄屏按单列排列
- **AND** 高级参数分组 SHALL 有明确的折叠箭头，展开后数值 0 SHALL 原样显示

### Requirement: Design reference is validated against working UI
视觉改版 SHALL 保留已查看的设计参考和真实界面证据；生成文字或模拟数据 SHALL NOT 替代实际产品行为。指定图像服务不可用时 SHALL 明确记录服务错误与本地设计稿替代方式，不得声称生成成功。

#### Scenario: Deliver the design refresh
- **WHEN** 验证此次视觉改版
- **THEN** 证据 SHALL 记录请求的图像模型、生成成功时的实际尺寸或不可用状态、设计取舍与参考图的主要差异
- **AND** 证据 SHALL 包含桌面、窄屏与双语状态的真实浏览器截图
- **AND** 凭据 SHALL NOT 出现在仓库产物或生成元数据中
