# 表单组件比例检查（2026-10-20）

变更：`proportional-form-layout-v1`；准则：`ACC-PROPORTIONAL-FORM-001@1`。

## 实现与源码审计范围

| 范围 | 本次处理 |
| --- | --- |
| 共享Field、form-grid、parameter-grid | compact 10rem、standard 28rem、标准Select 24rem、long 40rem、full；受实际容器约束，自然换行；wide仅控制跨行 |
| 计划创建与编辑 | 审计PlansPage、PlanConfigurationFields、PlanEditor；模板/方法名称、任务/数据引用并排，数据版本紧凑；保留五步、JSON和草稿 |
| 任务创建与编辑 | 名称/版本并排；版本紧凑；嵌套Schema数据类型紧凑，复杂结构保留宽度 |
| 两类模板 | 名称/版本、指标名/版本、参数名/类型按用途分组；版本、单位和参数类型紧凑；公式和说明完整宽度 |
| 方案创建与编辑 | 模板与任务分组；基础/高级参数共享布局，数值紧凑、对象/列表完整宽度；所有枚举选项均为1–12个可打印ASCII字符时使用compact |
| 结构化配置 | scalar标签移至控件上方；前端描述符width不进入业务配置；布尔、数值、枚举、多行、对象和列表分别处理 |
| 数据集创建、编辑、导入 | 名称long、说明full；格式Select 10rem；列映射可换行，保留天数紧凑；元数据编辑复用共享Field |
| 人工评审 | 会话改为共享Field，单元格操作控件最大9rem、数值最大10rem；保留表格内部滚动与内容预览 |
| 其他工具栏与详情 | 审计目录筛选、搜索、按钮、试算弹窗；保留目录搜索伸缩、已有适中筛选宽度及整行Accordion，不给所有input固定宽 |

无新依赖、备份、业务数据写入或运行执行。

## 真实浏览器检查

在运行中的 `http://127.0.0.1:5173` 内置浏览器检查。以下尺寸来自稳定页面DOM的只读几何；截图来自真实页面。

| 页面/场景 | 观察结果 |
| --- | --- |
| 计划编辑，1440px | 评测模板384px、方法名称约424px，同一行顶端对齐；公式约801px；异常处理384px |
| 计划基本信息，1440px | 名称640px、版本160px并排；长名称仍可读取 |
| 任务与数据，960px | 任务274.5px、数据集274.5px、版本160px，同一行；页面scrollWidth=960 |
| 执行设置，960px | 重复次数/种子/并发/超时各160px；策略选择384px |
| 计划执行设置及方法，320px | 普通控件转单列，短数值160px；页面scrollWidth=320，底部导航可达 |
| 任务创建，1440px | 名称469px、版本160px，同一行；唯一ID448px；契约结构可展开 |
| OCR评测模板编辑，1440px | 指标名称445px、版本160px并排；方向/范围各302.5px；公式完整宽度；页面scrollWidth=1440 |
| OpenAI方案模板编辑，1440px | 参数名称389px、类型160px并排；参数说明完整565px；页面无横向溢出 |
| 英文方案创建，1440px | 模板/任务各314.5px，URL/response_path并排，JSON对象完整宽；高级数值160px；短HTTP方法枚举收紧后复查为160px |
| 英文方案创建，320px | 长英文标签与资源名称仍有可用空间，单列；页面scrollWidth=320；用户中文资源名称保留原文 |
| 数据集创建与导入，1440px | 名称/说明受465px创建抽屉约束；导入格式160px，列映射约209px，保留天数160px，敏感字段448px |

实际操作：计划步骤切换、可视化→JSON→可视化往返后原公式保留；鼠标与真实Tab/Shift+Tab聚焦方法名称及问号；模板和导入格式下拉展开、Escape关闭；方案高级参数展开；两类模板的区块导航定位。试算弹窗已打开/关闭并读取其字段状态，未执行试算。取消/关闭表单，无保存。

参考研究实际查看GOV.UK Text input的appropriately-sized/fixed/fluid说明及Carbon Form的Formatting区域；仅静态页面，不声称播放了动态演示。原有步骤/折叠/抽屉转场保留，本次没有新增动画。

## 截图

- [计划评测方法（1440px）](proportional-form-plan-2026-10-20.jpg)
- [真实键盘聚焦方法名称](proportional-form-focus-2026-10-20.jpg)
- [指标定义编辑（1440px）](proportional-form-metrics-2026-10-20.jpg)
- [执行设置（320px）](proportional-form-mobile-2026-10-20.jpg)
- [英文方案创建（320px）](proportional-form-english-mobile-2026-10-20.jpg)

## 命令检查

最终源码检查：

| 命令 | 实际结果 |
| --- | --- |
| `go run ./packages/dev/cmd/solutionbench-dev build` | 退出0；Go build、TypeScript和Vite通过。保留既有500kB chunk提示 |
| `go run ./packages/dev/cmd/solutionbench-dev lint` | 退出0；go vet、golangci-lint（0 issues）、Ruff check/format、Web ESLint通过 |
| `go run ./packages/dev/cmd/solutionbench-dev validate` | 退出1；验收引用存在性检查、787项翻译映射及设计系统检查通过；OpenSpec 71项通过、1项失败。当前`proportional-form-layout-v1`通过；既有`cloud-service-templates-v1`缺少delta specs，未改动该无关变更 |

validate首次运行在本记录创建前指出证据路径缺失，已创建本文件解决；上述为创建后的最终结果。

已核对编辑指南、公式教程和本记录中的13个本地文件链接，均存在。使用指南与教程入口仍由README/docs首页现有导航提供。结束后恢复原浏览器尺寸和中文，关闭临时检查标签，保留用户原计划页。

## 范围与限制

- 浏览器抽查包含计划、任务创建、两类模板编辑、方案创建、数据集创建与导入；其他创建/编辑入口通过共享实现和源码审计覆盖，不等同于每个入口每种状态均完成浏览器验收。
- 当前查看的已有运行没有可用人工评审会话，评审表单仅源码检查，未创建会话或写入标注。
- 未保存资源、导入数据、执行评测或实际试算，未验证提交成功/失败闭环。
- 本轮未新增/运行自动化测试，也未运行包含测试的verify；未完成动态播放、reduced motion专项和实际字体渲染专项，不能据此声称完整前端验收通过。
- 不改现有验收脚本和无关历史变更；最终命令若有既有问题，分别记录。
