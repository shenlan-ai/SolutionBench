# microservice-service-layers Specification

## Purpose

定义 SolutionBench 外部 Gateway、页面 BFF、内部 Gateway 与领域服务的职责边界和信任链，使前端按页面拆分后仍保持业务数据所有权与接口语义清晰。

## ADDED Requirements

### Requirement: External Gateway owns edge concerns

External Gateway SHALL 负责 TLS、WAF、CORS、边缘限流、请求大小限制、浏览器插件凭据校验、用户身份校验、到页面 BFF 的路由和 SSE 入口。它 SHALL NOT 聚合页面业务数据、直接读取业务数据库或承载页面逻辑。

#### Scenario: Browser calls a page API

- **WHEN** 浏览器请求页面 BFF 的 REST 或 SSE 端点
- **THEN** External Gateway SHALL 完成传输安全、凭据校验、身份注入和路由
- **AND** SHALL 将可信身份上下文以受控头或等价机制传递给页面 BFF
- **AND** SHALL NOT 允许浏览器直接选择内部领域服务地址

#### Scenario: Request exceeds an edge policy

- **WHEN** 请求超过限流、大小或 CORS 策略
- **THEN** External Gateway SHALL 在进入 BFF 前拒绝请求
- **AND** 响应 SHALL 使用稳定错误契约且不泄露内部拓扑

### Requirement: Page BFF owns page aggregation and adaptation

Page BFF SHALL 按页面功能域聚合和裁剪领域服务响应、适配 API 版本、缓存可缓存数据、转换 SSE 与上传协议，并编排页面工作流。Page BFF SHALL NOT 保存核心业务数据、替代领域服务规则或调用另一个 BFF。

#### Scenario: Load a remote page

- **WHEN** 一个远程页面需要多个领域能力
- **THEN** 其页面 BFF SHALL 通过内部 Gateway 调用所需领域服务
- **AND** SHALL 返回面向该页面的稳定响应
- **AND** SHALL NOT 让浏览器自行拼接多个领域服务响应作为页面契约

#### Scenario: Page aggregate is cached

- **WHEN** BFF 缓存页面级响应
- **THEN** 缓存 SHALL 保留身份与租户边界语义
- **AND** SHALL 在相关领域变更后按明确策略失效
- **AND** SHALL NOT 成为业务数据的唯一持久化副本

### Requirement: Internal Gateway owns service traffic governance

Internal Gateway SHALL 负责服务发现、内部认证、mTLS、服务级限流、重试、熔断、灰度路由与跨服务流量治理。它 SHALL NOT 处理用户登录、浏览器 Cookie 或页面响应拼接。

#### Scenario: BFF calls a domain service

- **WHEN** 页面 BFF 通过内部 Gateway 调用领域服务
- **THEN** Internal Gateway SHALL 完成服务发现、内部身份认证、mTLS 与流量治理
- **AND** SHALL 在服务不可用或熔断时返回可区分的基础设施错误
- **AND** Page BFF SHALL 将其转换为页面可恢复的失败状态

#### Scenario: Internal service address is unavailable

- **WHEN** 领域服务实例不可达
- **THEN** Internal Gateway SHALL 按策略重试或将请求导向可用实例
- **AND** SHALL NOT 将未认证的内部请求直接转发给领域服务

### Requirement: Domain services own business rules and data

领域服务 SHALL 拥有各自业务规则、数据所有权、事务和领域事件，并 SHALL NOT 直接处理浏览器认证、页面布局、跨服务直接读表或依赖另一个领域服务的数据库表。

#### Scenario: Mutate a domain resource

- **WHEN** 页面请求创建或修改资源
- **THEN** 对应领域服务 SHALL 校验业务规则并在其数据所有权边界内提交事务
- **AND** 跨领域协作 SHALL 使用公开接口或领域事件
- **AND** SHALL NOT 通过读取其他服务数据表绕过边界

#### Scenario: Emit a domain event

- **WHEN** 领域事务产生下游需要的业务事实
- **THEN** 领域服务 SHALL 以可重试和幂等方式发布事件
- **AND** 事件消费者 SHALL 不向浏览器暴露内部事件载荷

### Requirement: Browser identity is established at the edge

首版 Web SHALL 通过已有部署层可信代理或浏览器插件注入的凭据完成身份校验。应用内 SHALL NOT 新增登录、用户、租户或权限数据字段；BFF 与领域服务 SHALL 只消费 Edge 验证后的可信身份上下文。

#### Scenario: Authenticated browser request

- **WHEN** External Gateway 接受带有效浏览器插件凭据的请求
- **THEN** 下游 SHALL 收到已验证身份上下文
- **AND** 页面和领域数据 SHALL 仅在授权范围内读取或修改
- **AND** 前端 SHALL NOT 自行把用户 ID 或权限声明作为可信授权依据

#### Scenario: Missing or invalid identity

- **WHEN** 请求缺少凭据或凭据校验失败
- **THEN** External Gateway SHALL 拒绝请求
- **AND** 领域服务 SHALL NOT 收到匿名浏览器请求

### Requirement: Page BFF mapping is explicit and one-way

九个侧边栏功能域 SHALL 具有显式页面 BFF 路由映射。调用方向 SHALL 为 External Gateway → Page BFF → Internal Gateway → Domain Service；BFF SHALL NOT 横向调用另一个 BFF。

#### Scenario: Resolve a page domain

- **WHEN** 新增或修改一个侧边栏远程页面
- **THEN** 变更 SHALL 记录其页面 BFF 路由前缀和所需领域能力
- **AND** 路由 SHALL 使用 `/api/v1` 的稳定资源语义
- **AND** 远程 SHALL 不直接依赖内部 Gateway 地址或领域服务私有接口

#### Scenario: Cross-page capability is needed

- **WHEN** 一个页面工作流需要多个功能域数据
- **THEN** 所属 Page BFF SHALL 通过内部接口组合所需能力
- **AND** SHALL NOT 直接调用另一个 Page BFF
- **AND** SHALL NOT 将页面布局逻辑下沉到领域服务
