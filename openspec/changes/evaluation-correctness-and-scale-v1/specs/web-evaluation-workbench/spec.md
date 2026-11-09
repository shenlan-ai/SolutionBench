## ADDED Requirements

### Requirement: Demand-driven bounded workspace reads
目录与运行详情 SHALL 使用分页数据和按需详情查询，筛选 SHALL 在服务端执行；用户 SHALL 能访问后续页面。无活动任务的页面 SHALL 停止轮询，打开单个运行 SHALL 不读取所有数据集版本或全部 Cases。
#### Scenario: Large catalog
- **WHEN** 目录包含多页资源
- **THEN** 页面 SHALL 只请求当前页，用户可前后翻页且直达详情仍有效

### Requirement: Bounded event state and explicit stream failures
客户端 SHALL 对永久 SSE 拒绝显示本地化错误并停止自动重连，对临时故障指数退避；内存事件窗口 SHALL 有上限，保留最新 cursor。现有 Token 加 trusted-network 边界 SHALL 保留并明确记录。
#### Scenario: Forbidden stream
- **WHEN** 服务端返回 401 或 403
- **THEN** 客户端 SHALL 显示原因且不无限重连

