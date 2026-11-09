# 供应商接入示例

## 同步 HTTP

在 Web 的 Solution 模板目录导入对应 JSON，然后选择 Task 并实例化；两个模板输出均为 `text`。Azure Task 输入包含 `image_url`，Anthropic Task 输入包含 `text`。也可通过 `POST /api/v1/solution-templates` 导入。

Azure 示例使用 Image Analysis 的同步 read 接口，不使用需要轮询的 Document Intelligence。Anthropic 示例使用同步 Messages 接口，过滤非文本 Content Block，并记录输入、输出 token。

凭据参数只填写 `secret://azure-vision-key` 或 `secret://anthropic-api-key`；由部署方 Secret resolver 提供值。填写资源实际 URL、模型和允许访问的主机。费用默认 0，实例化前按供应商当前价格设置每次请求费用或百万输入/输出 token 单价；0 不表示供应商免费。

`request_body` 是对象参数，实例化时原样保留 `{{input.*}}`，执行时再替换 Case 输入。Response pipeline 生成 Mapping 使用的投影，原始供应商响应独立保留为证据。受控测试覆盖请求、Secret Header、Mapping、usage 与原始响应；没有调用付费服务。

## 动态签名与多次请求

[aliyun-ocr-adapter.py](aliyun-ocr-adapter.py)是 `python-code@2`（隔离 Python 代码）的方案代码，使用标准库执行 ACS3 签名；不作为独立厂商模板导入。它经 `context.http` 下载图片并调用 OCR，经 `context.secret` 读取声明的凭证。完整参数、输入 Mapping、部署要求及费用说明见 [阿里云 OCR 教程](../../docs/tutorials/aliyun-ocr.md)和[隔离 Python 代码与服务接入](../../docs/user-guide/service-adapters.md)。该示例实际调用可能收费。
