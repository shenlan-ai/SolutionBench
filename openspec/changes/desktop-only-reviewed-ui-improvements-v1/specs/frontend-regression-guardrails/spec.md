## ADDED Requirements

### Requirement: Desktop-only support scope
Web SHALL 仅承诺桌面浏览器支持，手机端布局、触屏和手机端截图 SHALL 不作为新增功能或设计优化的必需验收范围。此支持范围 SHALL 优先于既有文档中手机或移动视口的要求，但不得据此删除已有测试、改变 CI 门禁或破坏桌面可访问性。

#### Scenario: Review a desktop frontend change
- **WHEN** 实施或审查前端变更
- **THEN** SHALL 在桌面视口验证长文本、窗口尺寸变化、键盘与焦点
- **AND** SHALL 不要求新增手机端适配或修复仅在手机端出现的问题

### Requirement: Sequential user-reviewed UI improvements
UI/UX 审查整改 SHALL 每次只实施一项；每项 SHALL 保存修改前截图、修改后截图、测试结果与独立恢复记录。

#### Scenario: Await item review
- **WHEN** 某项完成实现和验证
- **THEN** SHALL 等待用户审核，未收到明确通过前不得开始下一项
- **AND** SHALL 将当前项标记为待审核，不声明已批准或归档

#### Scenario: Reject an item
- **WHEN** 用户明确不通过当前项
- **THEN** SHALL 恢复该项修改前的文件内容，保留其他已批准工作
- **AND** SHALL 记录回退结果后才开始下一项
