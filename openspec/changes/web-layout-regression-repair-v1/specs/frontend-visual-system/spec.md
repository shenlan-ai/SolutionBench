## ADDED Requirements

### Requirement: Consistent workbench spacing

工作台 SHALL 以稳定内边距和适度外部间距区分组件，内容 SHALL NOT 贴住区块边缘或因网格拉伸产生无意义的大块空白。

#### Scenario: Inspect the overview
- **WHEN** 用户打开总览
- **THEN** 实验链路、最近计划与最近运行 SHALL 在容器内保留清晰的上下左右内边距
- **AND** 主要区块之间 SHALL 采用 20–24px 的间距
- **AND** 相邻区块 SHALL NOT 为填满视口而拉伸空白

#### Scenario: Inspect shared catalog sections
- **WHEN** 用户查看任意资源目录
- **THEN** 标题、筛选、表格或空态 SHALL 保持一致的内容对齐轴和容器内边距
- **AND** 共享工具栏 SHALL 在桌面使用紧凑的水平布局

#### Scenario: Inspect a narrow viewport
- **WHEN** 工作台在 390px 或 320px 视口显示
- **THEN** 区块 SHALL 保留至少 16px 的横向内边距
- **AND** 表格、筛选、标题操作与抽屉 SHALL 保持在视口内

#### Scenario: Inspect table headers across pages
- **WHEN** 用户查看任意目录或详情中的共享资源表格
- **THEN** 表头文字和全选复选框 SHALL 垂直居中，并保留至少 8px 的上下内容内边距
- **AND** 表头 SHALL 保持紧凑高度，长文字换行时允许自然增高
- **AND** 中文、英文及紧凑桌面 SHALL 使用一致的对齐方式，手机保留既有隐藏表头及行选择行为

#### Scenario: Inspect details and creation
- **WHEN** 用户打开资源详情或创建抽屉
- **THEN** 抽屉正文 SHALL 有稳定内容内边距
- **AND** 关闭控件、标题及交互字段 SHALL NOT 重叠
- **AND** 计划详情 SHALL 只显示一个计划标题，并保留版本、任务、绑定数量和执行动作
- **AND** 同排表单输入 SHALL 顶部对齐，指标下拉 SHALL 保留可见间隔

#### Scenario: Read dense catalogs and parameter references
- **WHEN** 用户在宽桌面、紧凑桌面或手机阅读目录及模板详情
- **THEN** 模板参数引用 SHALL 每个参数占一行，术语和说明共享稳定列轴，手机折叠为单列
- **AND** 紧凑桌面的短类型、版本与参考要求 SHALL NOT 被名称列挤成逐字换行
- **AND** 目录行 SHALL 使用适度的组内留白，保留名称、副信息、选择和详情入口

#### Scenario: Inspect dataset import and narrow authoring controls
- **WHEN** 用户打开数据集详情或窄屏创建表单
- **THEN** 文件、格式、上传操作与相邻字段组 SHALL 保留可见间隔且不相互遮挡
- **AND** 字段编辑器的输入、类型、必填及删除动作 SHALL 全部位于弹窗内容边界内
- **AND** 弹窗标题说明与首个正文区块 SHALL 保留清楚的层级间距，长内容及底部操作仍可达
- **AND** 数据集版本的已知状态（包含 `active`）SHALL 使用当前界面语言的标签
- **AND** 已产生的参数校验错误 SHALL 可见，不能因主题类名冲突而透明或压缩为零高度
- **AND** 中文 SHALL 实际加载 MiSans 字形，英文保持 Outfit，代码保持 IBM Plex Mono，不能只声明字体名称
