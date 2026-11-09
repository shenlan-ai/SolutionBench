# 紧凑问号帮助对齐记录

日期：2026-10-20。变更：`compact-help-alignment-v1`。范围：共享HelpTooltip及文字组布局。

## 实现与来源

- 全局检索HelpTooltip调用及CircleHelp/HelpCircle导入，产品问号图标只由共享组件渲染。
- 沿用Animate UI Button、Radix Tooltip、Lucide CircleHelp，无新增依赖。
- 图标14×14px、stroke 2，点击区域24×24px，文字组布局间距2px；hoverScale/tapScale为1。
- Field标签统一最小24px，移除负边距；页面标题与问号组成同一组，计数独立排列。
- 统一区块、公式签名、参数、文件标签、结构化配置名称及流程入口的对齐；保留Label、Checkbox、链接、折叠和帮助各自的操作语义。

## 实际浏览器检查

使用内置浏览器、现有Vite与后端，未保存资源、执行评测或修改业务数据。保留用户原有编辑页；检查使用独立临时页。

| 上下文 | 实际观察 |
| --- | --- |
| 1440×1000计划编辑 | 页面/抽屉标题、保存说明、区块、方法名称、计算公式均为14px图标及24px目标，文字组gap为2px |
| 并排字段 | 有帮助的“方法名称”和无帮助的“评测模板”输入顶端同为446.296875px；文字与帮助中心偏差0–0.016px |
| 函数上下文 | 真实点击公式、Home及方向键定位到rate参数；签名和问号gap为2px，中心偏差0.0078125px |
| 键盘 | 从方法名称输入真实Tab进入帮助，出现说明，焦点outline为2px；Escape关闭帮助，编辑抽屉保留 |
| 点击 | 方法名称和公式帮助能通过真实点击打开；Escape和切换焦点能关闭；未提交表单 |
| 960×900 | 查看公式、字段、模板只读参数和导入文件标签；问号未被拉远或挤扁 |
| 模板参数 | 发现旧排版使参数帮助下偏约2.67px；明确设置参数文字组display:flex后，name文字与帮助均为24px高且y=462.96875px |
| 文件标签 | 点击“模板JSON文件”帮助出现说明，未打开文件选择器；导入数量保持0 |
| 320×800中文 | 编辑抽屉宽320px、x=0，页面scrollWidth=320；帮助仍为24px目标/14px图标，公式和字段可换行 |
| 320×800英文 | Benchmark plans标题与问号中心偏差0；标题组宽214px，问号24px，scrollWidth=320，计数独立换行 |

真实截图：

- [宽桌面公式和字段](compact-help-wide-2026-10-20.jpg)
- [手机编辑抽屉](compact-help-mobile-2026-10-20.jpg)
- [英文手机标题](compact-help-english-2026-10-20.jpg)

## 检查命令

- 开发CLI `build`：通过（Go build、TypeScript、Vite；保留既有大分块提示）。
- 开发CLI `lint`：通过（Go vet/golangci-lint、Ruff、ESLint）。
- OpenSpec单变更严格校验：通过。
- 开发CLI `validate`：未整体通过；翻译映射787项、设计系统检查及本次变更通过。全量OpenSpec校验72项通过、1项失败，既有`cloud-service-templates-v1`缺少delta specs。本次未更改无关变更或绕过校验。

## 边界

本次未新增或运行自动化测试；`verify`包含测试，依上级约束未执行。无业务提交、触屏设备、200%缩放或系统reduced-motion切换；此类真实状态未验证。工具未提供指针悬停或动态录制接口，纯悬停开关及浮层完整动画未作实播结论；保留原Tooltip事件、样式和reduced-motion实现。当前内置模板未挂载boolean参数、WorkbenchSteps无页面调用，因此其布局完成源码审计，不声称运行覆盖每个调用点。
