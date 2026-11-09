# Tasks

## 1. 通用模板

- [x] 1.1 发布 OpenAI 通用模板 @2 的名称与 Mapping 参数，保留 @1 精确内容、默认解析和高级参数分组，通过模板及 API 回归。（Go process、HTTP Runner、API 和 CLI 回归通过；v1 Hash 完全不变。）
- [x] 1.2 增加真实 HTTP 请求隔离、JSON label 解码、无效 JSON 失败和旧版 Hash 回归，补齐参数双语文案，通过 Go/Web 现有检查。（HTTP 与 API 定向回归通过；完整门禁中的 lint、typecheck、Go race、Python 和 Web 单元检查通过。）

## 2. Benchmark 切换

- [x] 2.1 备份本机数据并保留原历史资源快照，部署后通过实际页面从通用模板创建新方案与新计划，核对准确模板血缘和三题数据复用。（PostgreSQL custom dump 已保存；实际 Web 创建并部署 API/Worker/Web。）
- [x] 2.2 实际执行新计划，核对三个 Case 的输入、参考、原始及规范化输出、指标与导出报告；检查桌面与窄屏，无页面错误。（deepseek-flash 实际成功 3/3；独立 CSV/JSON/HTML 核对通过，1440/375/320px 无整体溢出、无 pageerror。）
- [x] 2.3 扫描精确旧方案/模板的业务引用，备份后仅清理无引用对象；核对历史 Run/Case/Plan 未变并记录所有受保护依赖。（扫描 33 张表；两个旧方案及专用模板均有受保护引用，无可物理清理对象；全部原目录条目与指定历史详情精确不变。）

## 3. 门禁与证据

- [x] 3.1 更新既有验收证据与 traceability，运行完整 solutionbench-dev verify，记录结果与不可用检查。（完整门禁退出码 0，127 项 E2E 通过；外部集成跳过与现有构建/依赖提示如实记录，文档严格校验通过。）
