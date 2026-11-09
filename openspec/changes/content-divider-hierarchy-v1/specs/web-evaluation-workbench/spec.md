## ADDED Requirements

### Requirement: Two levels of content dividers

复杂编辑表单和详情 SHALL 使用两级横向分界：主章节使用2px深灰线，章节内内容组使用1px普通线；线条 SHALL 贯穿所属内容区域的左右两端，并与该区域阅读轴对齐。

#### Scenario: Read a complex editor
- **WHEN** 用户打开任务、方案、模板或计划的复杂配置
- **THEN** 基本信息、数据契约、模板参数、评测方法等主要章节 SHALL 使用主分界
- **AND** 章节内的指标、契约和参数子组 SHALL 使用普通分界
- **AND** 同一边界 SHALL 不叠加粗线、细线及重复卡片外框

#### Scenario: Read resource details and calculation coverage
- **WHEN** 用户查看任务契约、模板参数、方案参数、计划详情或运行计算覆盖
- **THEN** 主要章节或参数大组 SHALL 使用主分界，内部内容组 SHALL 使用普通分界
- **AND** 资源目录表格行和页面标题 SHALL 保持无新增分界线

#### Scenario: Change mode or open a narrow editor
- **WHEN** 用户切换可视化与 JSON、切换计划步骤或在320px视口编辑
- **THEN** 编辑方式选择器 SHALL 直接连接正文，不新增中间横线
- **AND** 当前单独显示的计划步骤 SHALL 不为隐藏相邻步骤保留分界
- **AND** 横线 SHALL 随容器宽度缩放，页面无横向溢出，折叠、焦点与草稿行为保持不变
