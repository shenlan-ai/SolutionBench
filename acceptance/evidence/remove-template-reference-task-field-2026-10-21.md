# 模板指标配置移除参考任务字段

- 日期：2026-10-21。
- 变更：`remove-template-reference-task-field-v1`。
- 验收：`ACC-TEMPLATE-METRIC-FIELDS-001@6`。
- 范围：模板新建/编辑共用指标组件移除参考任务标签、选择器和帮助；直接显示指标列表。计划仍使用实际任务字段，已有公式与保存协议不变。

## 浏览器证据

内置浏览器 `http://127.0.0.1:5173/evaluation-templates/classification-evaluation%403` 已重载，进入编辑的指标配置，实际确认直接显示11项指标列表，没有参考任务区域。仅检查编辑草稿，未保存新修订。

Playwright 中英文 1440/960/375/320px 检查选择器及帮助不存在，公式参数弹窗、光标插入、JSON往返、试算及过期结果隐藏。320px 使用 reduced motion。

- [中文桌面](remove-template-reference-task-field-v1/zh-CN-1440.png)
- [中文手机](remove-template-reference-task-field-v1/zh-CN-375.png)
- [英文窄屏](remove-template-reference-task-field-v1/en-320.png)

## 检查结果

- 相关 Playwright 第一轮11项通过；第二轮9项通过（8项公式重复复查 + 1项计划回归），共12项不同测试。补充确认计划仍按任务提供字段标题和数值类型。截图等待进场动画落定；已查看中文1440px和英文320px，无新增裁切或页面溢出。
- Vitest：11文件、44项通过。
- ESLint、TypeScript编译及Vite构建通过。
- 共享设计系统检查、中英文774条静态翻译映射、当前 OpenSpec strict 与本次文档本地链接检查通过。
- 全仓 verify 已运行：doctor通过，validate阶段OpenSpec共84通过/1失败；既有无关变更 `cloud-service-templates-v1` 缺少delta specs而阻塞，后续仓库门禁未执行。当前变更strict通过。首次运行发现本记录尚未创建，补齐后复跑已越过该问题。
- 既有非阻塞提示：Vite大包警告、Vitest PressResponder警告。本次未调整依赖或门禁。

## 文档影响

已同步根设计规范、Web回归清单、指标使用指南和公式教程。API/CLI及部署行为未改变，无需修改这些文档。
