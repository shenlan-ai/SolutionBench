## MODIFIED Requirements

### Requirement: Protected template parameter grouping
Web 方案参数表单 SHALL 按基础与高级参数分组展示，并保留 JSON 覆盖入口；参数组 MUST NOT 折叠隐藏字段或嵌套表格。

#### Scenario: Open the Solution authoring form
- **WHEN** 用户打开内置模板的方案创建侧栏
- **THEN** 基础参数与高级参数 SHALL 在当前参数阶段直接可见
- **AND** `allow_network` SHALL 不作为顶级字段展示

#### Scenario: Provide an explicit JSON override
- **WHEN** 参数表单渲染
- **THEN** 参数组之后 SHALL 继续提供“直接使用 JSON 参数”入口

## ADDED Requirements

### Requirement: Tables remain fully expanded
Web 中的表格、可编辑字段列表、嵌套对象及数组列表 SHALL 始终展示当前阶段与当前页的全部行，MUST NOT 提供将表格或表格所属分组收成单行标题或摘要的操作。

#### Scenario: Edit nested fields
- **WHEN** 用户在任何资源编辑器中编辑对象、数组或参数完整定义
- **THEN** 所有嵌套行 SHALL 保持可见，且不提供详情折叠按钮
- **AND** 新增、删除、拖动排序、键盘编辑与校验定位 SHALL 保持可用

#### Scenario: Inspect grouped tables
- **WHEN** 高级参数、扩展配置、评测方法或指标组内包含表格
- **THEN** 该组 SHALL 以语义标题与常显内容展示，不提供隐藏表格的折叠入口
- **AND** 禁用指标 SHALL 保留变量列表可见，且不参与执行的语义保持不变

#### Scenario: Change viewport or language
- **WHEN** 页面在中英文与桌面、手机视口间切换或列表发生重排
- **THEN** 表格 SHALL 保持展开，不丢草稿或引入整页横向溢出
- **AND** 普通 JSON、非表格说明的折叠、步骤切换与分页 SHALL 继续可用
