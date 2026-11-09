# Spec Delta

## ADDED Requirements

### Requirement: 通用可编程服务适配

平台 SHALL 通过「隔离 Python 代码」`python-code@2` 通用模板支持纯计算、动态签名、Token 获取、请求和有限轮询。代码 SHALL 可使用 `run(input) -> dict` 或 `run(input, context)` 并返回 dict/context.result。旧版 `python-code@1` 和历史 `service-adapter@1` SHALL 保持原定义与引用可读。

#### Scenario: 多个服务复用模板
- **WHEN** Agent 接入阿里云 OCR 和其他需要动态凭证的服务
- **THEN** Agent SHALL 可使用相同模板版本，通过不同方案代码、选项和 Secret 引用实现，无需创建厂商内置模板

#### Scenario: Offline Python computation
- **WHEN** 用户仅编写纯计算 Python 代码，未声明 Secret 和域名
- **THEN** 系统 SHALL 接受空能力配置并禁用所有外部请求，允许单参数入口返回 JSON 对象
- **AND** 用户代码内部 TypeError SHALL 作为一次执行失败保存，SHALL NOT 因入口兼容而再次执行

### Requirement: 服务适配执行的能力边界

服务适配 SHALL 在隔离 Runner 内运行，仅通过执行专属、短期授权的能力代理访问显式声明的 Secret 别名及 HTTPS 域名。代理 MUST 拒绝非公开地址、重定向、未授权别名和超出请求预算的调用；超时或取消后 MUST 关闭能力代理。Secret 明文 MUST 不进入方案配置、样本输入、持久化日志和结果。

#### Scenario: 网络和凭证越权
- **WHEN** 代码请求未授权域名、私有 IP、未声明 Secret 或超过请求次数
- **THEN** 代理 SHALL 拒绝该操作且不得发出对应外部请求

#### Scenario: 执行结束
- **WHEN** 执行完成、超时或被取消
- **THEN** 执行专属 socket 和授权 SHALL 被撤销，Runner 直接网络权限 SHALL 保持禁用

### Requirement: 服务适配的结果证据

服务适配 SHALL 分别返回标准输出和原始响应，支持显式用量、费用和请求标识；未报告费用 MUST 保持未知。已解析 Secret 和敏感认证字段 SHALL 在结果持久化之前脱敏。参考答案 SHALL 不进入方案实际输入。

#### Scenario: OCR 结果评测
- **WHEN** 方案返回标准文字和厂商原始响应
- **THEN** 标准文字 SHALL 参与 Mapping 和 OCR 指标计算，原始响应 SHALL 单独保留，输入仅包含图像定位信息
