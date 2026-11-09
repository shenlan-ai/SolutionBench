## Context

业务源码仍存在多种原生`details/summary`、自定义小箭头和Radix Accordion，部分入口仅13px，层级与焦点不统一。

## Decisions

- 沿用仓库已有shadcn/Radix Accordion。当前没有Animate UI Accordion，复用适用成熟组件，不引入新上游或依赖。共享`ContentDisclosure`负责单组状态、默认展开、保留挂载与关闭校验；共享Accordion trigger负责视觉和键盘语义。
- 整行标题与右侧18px ChevronDown、字重600、至少44px高、自然换行；h3=20px、h4=18px、h5/h6最低16px，移动端不缩小。次级元数据保持正文规格，不作为目录标题。问号/Checkbox/动作始终独立于展开按钮。
- 全站迁移资源标识、高级参数、嵌套配置、约束、JSON、计划策略、指标阈值、方案高级参数和计算明细；现有方法/指标Accordion使用相同样式。表格跨行详情保留现有数据结构，以共享箭头按钮呈现，行摘要至少16px，不把编辑和排序按钮嵌入展开按钮。
- 默认开关策略保持：高级组默认关闭，原默认展开内容仍展开。关闭内容保持挂载且不参与焦点顺序；关闭前校验输入，保存/切步发现隐藏错误时展开对应层级并聚焦。只读折叠不添加表单校验。
- 校验揭示事件从错误字段向祖先冒泡，同步打开Accordion与字段详情后再聚焦。已有字段错误不叠加外层同文提示；方案参数JSON的解析错误仅显示在编辑器内，实例名称校验仍单独保留。
- 动效分镜：点击立即响应→箭头转向→内容轻量显现→标题与正文同轴落定；退出立即隔离焦点，快速重复不留下旧面板；reduced motion关闭过渡。展开态overflow保持可见，保护选择器、联想和焦点。
- 参考用户截图及现有计划方法/指标Accordion两处实际界面，统一修正已有视觉体系，不重做页面结构。保留HeroUI Table/Drawer/Select/Checkbox、Animate UI按钮及既有字体。

## Documentation and verification

更新根design.md、工作台清单及受影响用户指南、验收登记/追踪。覆盖中英1440/960/320px、长标题、鼠标/Enter/Space/Tab、嵌套草稿、错误展开、JSON、取消零写入、默认态和reduced motion；运行开发CLI检查及verify，如实记录既有阻塞。真实浏览器截图记录用户截图入口修复前后和其他上下文。
