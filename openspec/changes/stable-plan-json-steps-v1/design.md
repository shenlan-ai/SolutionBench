# Design

- 五步目录由固定定义生成，不读取编辑方式或草稿结构；切换方式不改变当前步骤。
- 同一ConfigurationEditor受控mode在各步共享，保留上一轮模式/正文共同外框、Tabs键盘与焦点。基本信息的名称和版本也在该编辑器内。
- 纯辅助模块定义字段归属：name/version；task_id/task_version/dataset_version_id；solution_revisions/candidate_solution_ids；evaluation_bindings及旧metric/review/gate/judge_policy；执行与其余扩展字段。
- 内存保留各步JSON原文及最近有效合并值。合法修改仅替换本步字段，删除字段语义不受其他步骤影响；不合法输入不覆盖有效值、不丢弃原文。禁止在某步写入其他步骤字段，避免跨步重复定义。
- 可以导航离开不完整JSON，再回来修正；返回可视化及最终保存必须校验。保存按五步逐一解析，失败定位相应步骤，不提交旧有效值。最终仍调用原createPlan创建不可变修订，不执行评测。
- 旧计划保持候选方案与策略原协议，仅把旧策略的可视化入口放到评测方法步骤；五步始终存在。
- 保留其他资源编辑器非受控模式、现有组件库与样式；不新增依赖或持久化副本。

# Validation and documentation

依上级约束不新增/运行自动化测试；运行build/lint/validate和本变更严格校验，记录verify未执行与已知全量失败。真实浏览器检查五步、基本信息JSON、跨步与跨模式草稿、无效JSON保存定位、当前步字段隔离、桌面和手机。同步编辑指南、开发基线、验收与历史两步说明的当前替代规则。
