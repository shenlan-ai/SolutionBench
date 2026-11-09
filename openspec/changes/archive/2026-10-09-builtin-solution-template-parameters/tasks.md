# Tasks

## 1. Template Parameters

- [x] 1.1 `TemplateParameter` 增加 basic/advanced 分组与 minimum/maximum 范围，越界返回可读错误。
- [x] 1.2 扩展 HTTP JSON v1：基础 url/response_path/output_field，高级 method/headers/query/request_body/timeout_seconds/max_retries/allow_network，输入映射改用 `$.case.input`。
- [x] 1.3 扩展 OpenAI Compatible Chat v1：基础 base_url/model/system_prompt/api_key，高级 temperature/max_tokens/response_format/timeout_seconds/max_retries。
- [x] 1.4 扩展 Isolated Python Code v1：基础 code/output_field/timeout_seconds/memory_mb/cpus，高级 dependencies/allow_network，并说明 `run(input) -> dict` 契约。
- [x] 1.5 允许 api_key 留空，支持无认证的 OpenAI 兼容端点。

## 2. Runner Support

- [x] 2.1 HTTP Runner 渲染 `config.query` 并支持 `config.max_retries`。
- [x] 2.2 OpenAI Runner 支持运行时超时与 `max_retries`。
- [x] 2.3 Resolver 把 `headers`/`query`/`request_body`/`max_retries`/`dependencies` 注入 Manifest。

## 3. Web Authoring

- [x] 3.1 创建表单把高级参数收进“高级设置”，并保留 JSON 覆盖层。
- [x] 3.2 数值参数在控件上声明 minimum/maximum。

## 4. Verification

- [x] 4.1 增加 Go 测试验证参数分层、默认值、范围错误、query、重试、依赖与空 api_key。
- [x] 4.2 增加 Web Playwright 用例验证高级参数默认折叠。
- [x] 4.3 运行 Go/Web 相关测试、OpenSpec 校验和完整开发门禁，更新 acceptance evidence。
