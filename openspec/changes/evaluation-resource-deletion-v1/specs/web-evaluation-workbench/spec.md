## ADDED Requirements

### Requirement: Shared resource deletion confirmation
六类评测要素详情抽屉 SHALL 使用共享删除入口和库组件确认弹窗，显示目标及可能受影响的计划、原因与保留历史说明；加载或加载失败时 SHALL 禁止确认。取消 SHALL 无写入，提交中 SHALL 防止重复确认和关闭。

#### Scenario: Confirm and cancel deletion
- **WHEN** 用户打开删除弹窗
- **THEN** 系统 SHALL 先加载真实影响，显示计划名称和版本，并提供取消和明确的确认删除动作
- **AND** 取消 SHALL 返回原抽屉；成功 SHALL 返回目录并刷新全部相关数据，失败 SHALL 保留弹窗与错误

#### Scenario: Responsive keyboard and stale-preview behavior
- **WHEN** 用户在中英文、桌面或 320px 手机通过键盘操作，或服务端返回影响变化冲突
- **THEN** 弹窗 SHALL 无页面横向溢出，长清单可滚动，动作可达，焦点可见且取消后返回触发按钮
- **AND** 旧清单 SHALL 不允许直接重试删除，必须重新加载并再次确认

### Requirement: Affected plans expose execution availability
计划详情 SHALL 显示已删除要素造成的不可执行原因，并禁止启动按钮，不得只依赖前端按钮阻止执行。

#### Scenario: Open an affected plan
- **WHEN** 计划引用的直接或间接要素已删除
- **THEN** 计划及历史执行 SHALL 仍可查看，执行入口 SHALL 禁用并显示原因
