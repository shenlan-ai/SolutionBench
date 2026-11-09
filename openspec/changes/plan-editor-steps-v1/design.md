# Design

## Context

PlanEditor 共用 SaveForm、EditorOutline 与 ConfigurationEditor，当前计划业务段在完整配置画布内。现有数值编辑器保存未完成的本地输入，公式试算也有本地状态。详见 proposal.md。

## Goals / Non-Goals

目标是明确当前步骤并在原草稿上前后切换；范围仅为已有计划的编辑。新建计划和其他资源编辑沿用当前工作流。

## Decisions

- EditorOutline 增加受控步骤模式，继续使用 Animate UI Button 与业务导航，不引入新 Stepper 或重复基础组件。只有计划启用受控模式，其他抽屉保持滚动导航。
- SaveForm 提供可选分步控制，固定操作区显示上一步/下一步，末步显示原保存按钮。表单 Enter 在非末步前进。保留现有幂等提交锁、错误与取消语义。
- 所有可视化段保持挂载，以 hidden 排除非活动面板及焦点；不按步骤卸载，避免数值临时输入、公式样例和折叠状态丢失。显式 scoped hidden 样式避免 display:grid 覆盖。
- 离开当前步骤前只检查当前原生无效输入；最终保留所有引用和数据校验。将引用错误关联到业务步骤，保存发现错误时显示该步。不会用旧有效数值覆盖无效草稿。
- JSON 仍是一份完整计划配置，使用两步导航。记录上次可视化配置步骤，切回时恢复；异常 JSON 由原 ConfigurationEditor 阻止切换。配置组件保持挂载跨越基本信息步骤。
- 切换步骤后重置抽屉正文位置并聚焦新标题；面板使用现有渐入 token，reduced motion 静态落定。不对整个壳层重复播放动画。
- 沿用现有字体、HeroUI Select/Checkbox/Drawer、Animate UI Button/Tabs、shadcn Input/Textarea。没有第三方图片、依赖或备份。

## Risks / Trade-offs

- 隐藏面板仍保留本地状态及必要资源查询 → 仅一份草稿、无持久化与复制，复用已有数据缓存。
- 旧计划结构没有评测绑定 → 只展示适用步骤，不转换或伪造绑定。
- 完整门禁已知受无关 cloud-service-templates-v1 缺少 delta 阻塞 → 单独校验本变更并明确记录实际检查范围；本轮未获测试请求，不新增或运行自动化测试。

## Documentation impact

更新编辑指南、Web 回归清单与已有公式教程中的滚动定位描述，修正为步骤导航；记录验收证据与未验证范围。
