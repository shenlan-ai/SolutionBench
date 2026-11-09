## ADDED Requirements

### Requirement: Shared editor drawer navigation and save feedback

右侧编辑抽屉 SHALL 使用共享区块导航、清楚的业务层级和固定操作区。用户滚动长表单时 SHALL 能知道当前区块；首次修改后 SHALL 能看到未保存状态。高级配置 SHALL 保持可发现但不抢占首屏。

#### Scenario: Navigate a long editor

- **WHEN** 用户在任务、数据集、方案、方案模板、评测模板或计划编辑抽屉中点击区块导航
- **THEN** 目标区块 SHALL 展开并滚动到可见位置，标题 SHALL 获得键盘焦点，当前导航项 SHALL 有选中状态
- **AND** 导航在滚动正文时 SHALL 保持可见且不遮挡字段

#### Scenario: Switch plan editing modes

- **WHEN** 用户在计划编辑中切换 JSON 与可视化模式
- **THEN** 导航 SHALL 对应当前实际可见的编辑区块，返回可视化后业务导航 SHALL 继续正确定位
- **AND** 无效 JSON 阻止模式切换时 SHALL 保留当前导航和草稿

#### Scenario: Understand save state

- **WHEN** 用户修改共享编辑抽屉中的任意字段
- **THEN** 固定操作区 SHALL 显示有未保存修改
- **AND** 提交期间 SHALL 显示保存中并禁用重复操作，保存成功后的既有关闭和版本语义 SHALL 保持

#### Scenario: Understand configuration editing modes

- **WHEN** 用户打开共享可视化 / JSON 配置编辑器
- **THEN** 切换入口 SHALL 独立标注编辑方式，说明两种方式共用配置，并清楚区分当前项
- **AND** 当前模式 SHALL 有简短用途说明，模式切换 SHALL 保留现有草稿和校验行为
- **AND** 中英文桌面及窄屏 SHALL 保持两个入口完整可读并可用键盘操作
- **AND** 模式选项、当前模式用途提示和其实际编辑内容 SHALL 位于同一编辑工作区边界内，内容面板 SHALL 紧接模式头部并在共同边界内显示
- **AND** 切换模式 SHALL 保持工作区外边界稳定，仅替换其中的编辑面板内容
- **AND** 活动编辑面板 SHALL 显示“当前编辑内容”及当前模式名称，并以单一工作画布边界包住实际输入控件
- **AND** 切换模式 SHALL 同步更新画布标题，JSON 与可视化内容 SHALL 都处于该工作画布内

#### Scenario: Edit at narrow widths and in English

- **WHEN** 用户在中英文 1440、960、620、375 或 320px 视口编辑资源
- **THEN** 标题、字段、导航、折叠入口、焦点和底部操作 SHALL 可读可达，抽屉和页面 SHALL 无横向溢出
