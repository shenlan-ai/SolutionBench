# 复杂内容两级分界检查

变更：`content-divider-hierarchy-v1`。来源：用户要求以贯穿两端的粗、细横线表达复杂内容的两个层级。日期：2026-10-20。

## 适用范围

| 内容 | 主分界（2px） | 普通分界（1px） |
| --- | --- | --- |
| 资源创建与编辑 | 相邻章节、创建计划步骤与摘要 | Schema、结构化对象、参数定义及高级配置 |
| 计划评测方法 | 每个方法的开头 | 方法内各指标 |
| 资源详情 | WorkbenchSection章节、基础/高级参数组 | 任务契约、参数行、绑定与指标 |
| 运行结果 | 有效计算与覆盖 | 各指标计算与覆盖明细 |

模式栏与正文、目录表格行、页面标题及单个字段不新增横线。首个简单编辑章节和单独显示的计划步骤不新增顶线。

## 组件与参考

沿用HeroUI Drawer/Select/Checkbox和Animate UI/Radix控件；改动现有语义章节的CSS边界，不新增基础控件、依赖、业务数据或备份。参考HeroUI Separator与shadcn Accordion，实查其内容宽度、单一边界与整行展开交互；未引入其品牌、文案或外框设计。

- https://heroui.com/en/docs/react/components/separator
- https://ui.shadcn.com/docs/components/base/accordion

## 实际检查结果

- 最终代码运行 `go run ./packages/dev/cmd/solutionbench-dev build` 通过，包含Go构建、TypeScript与Vite构建；Vite保留既有大chunk提示。
- 最终代码运行 `go run ./packages/dev/cmd/solutionbench-dev lint` 通过，Go vet、golangci-lint、Ruff及Web ESLint无错误。
- `go run ./packages/dev/cmd/solutionbench-dev validate` 中翻译787键、Web设计体系检查通过；严格OpenSpec校验70项通过、1项失败，失败为既有 `cloud-service-templates-v1` 缺少delta specs。本次变更通过。
- 1440×1000任务详情：主章节2px、契约组1px、左右底边无重复外框；修复契约标题及字段内缩，线条与正文同轴。
- 1440×1000任务编辑：首章节无顶线、数据契约主线2px，内部契约1px；可视化/JSON往返未更改字段，模式与正文间未增加横线。
- 1440×1000计划编辑：评测方法2px `rgb(82,82,82)`，指标1px `rgb(212,212,212)`；同一左边缘573px、宽825px。当前步骤无额外主线。
- 960×900计划编辑：同一左边缘177px、宽741px；页面宽960px，无横向溢出。公式输入可聚焦；异常处理选择器展开后显示三项，Escape关闭，无选值变更。
- 320×812计划编辑：方法与指标同一左边缘20px、宽270px，页面scrollWidth为320px；步骤换行、公式与底部操作可读。
- 指标折叠支持键盘Space收起、Enter展开；原公式 `rate(equal([答案字段 · label], [输出字段 · label]))` 保留。
- 英文方案模板详情：基础/高级参数大组使用粗线，各参数行使用细线；英文长默认值在字段内换行，无裁切。临时页已恢复中文并关闭，尺寸覆盖已重置；保留用户原计划页。
- 本轮未保存资源、创建业务数据或执行评测。

## 截图

- [任务详情](content-divider-task-2026-10-20.jpg)
- [任务编辑](content-divider-editor-2026-10-20.jpg)
- [计划编辑桌面](content-divider-plan-2026-10-20.jpg)
- [计划编辑320px](content-divider-mobile-2026-10-20.jpg)
- [英文参数详情](content-divider-english-2026-10-20.jpg)

## 限制与未验证项

按会话约束不新增或运行自动化测试，包含测试的verify未执行；保留原有E2E作为未来回归入口，不将其列为已通过。

以上为代表页面与状态的人工浏览器抽查，并非全站全部状态回归。运行结果计算覆盖仅完成源码层级调整，未进行该页面浏览器复查；未运行保存闭环、动效播放过程及reduced-motion专项验收，未逐项确认字体实际加载。不能将静态截图或构建通过视为这些项目通过。
