# Design

## Context

`SolutionTemplate.Resolve` 已支持类型化参数替换、`output_field` 重命名、超时与重试。OpenAI 通用模板 @1 把 input 固定到完整 Case input、output 固定到 content 字符串。此前专用模板仅替换提示词与 Mapping，没有独立执行逻辑。已有两个旧分类方案分别被历史 Run、Plan 与 CandidateSnapshot 引用；Plan 和 Solution 均为不可变版本。

## Goals / Non-Goals

**Goals:** 使分类能力由通用模板加实例参数表达；复用现有三题数据和评测标准，实际验证请求隔离、响应规范化、指标与报告；保持历史可复现。

**Non-Goals:** 不新增 Provider、任意代码映射、删除接口或归档状态；不改绑历史 Run，不把旧失败样例改写成成功，也不删除用户其他方案。

## Decisions

- 发布同一模板 ID 的 @2，@1 的构造与 Hash 保留。目录先返回 @2，再保留 @1；无版本读取返回 @2，具体版本始终精确解析。相比原地修改 @1，版本化发布保护历史配置。
- @2 增加 `name` 基础参数，`input_path`、`response_path`、`output_field` 高级参数。复用现有 Manifest 参数替换与 output_field 逻辑，不增加 API 请求字段或通用 Resolve 特例。相比复制专用模板或修改 Task 参考数据，实例参数能复用同一执行协议并显式隔离标签。
- 默认 Mapping 与 @1 一致；分类实例使用 `input_path=$.case.input.text`、`response_path=$.response.choices[0].message.content | json | $.label` 和 `output_field=label`。原始 HTTP 响应保留，JSON 无效时维持既有失败规则。
- 复用原方案的模型、端点、Secret 引用、提示词、1024 token 上限、60s 超时、零重试与 temperature=0。只创建新方案和新计划，计划保留原 DatasetVersion、Task、评测 bindings、seed 和并发策略。
- 清理前备份业务数据库，并扫描精确方案和模板的全部业务表引用。有历史引用的资源不物理删除；记录阻止清理的引用，禁止更新旧计划和旧 Run 来绕过完整性约束。
- Web 继续使用现有 HeroUI 参数表单与右侧 Drawer，仅补充新内置参数的双语文案。无内置浏览器交互工具时明确使用同机 Playwright，不能将其表述为内置浏览器验收。

## Risks / Trade-offs

- 通用默认输入仍包含完整 Case input → 分类方案显式选择 text，受控 HTTP 测试在 Case input 中放入相反标签以检测泄漏。
- 可配置响应表达式可能错误 → 通过创建时编译校验和格式错误响应回归覆盖。
- 用户要求删除旧方案，但历史引用阻止物理删除 → 新方案和计划正常切换；保留历史依赖并明确说明，不改变已确认的长期保留与不可变语义。
- 外部模型结果受服务可用性影响 → 保存实际终态与逐题证据，失败不记作通过，不依赖三题结果做统计优势判断。

## Migration Plan

先完成代码、参数验证和旧版 Hash 回归，再构建 API/Worker/Web 并保留 Secret override 部署。通过实际 Web 创建新方案和新计划，执行三题并逐题核对、下载报告；保存精确资源 ID 至忽略目录。比对原历史 Run、CaseResult、Plan 与方案快照，按引用情况限定清理。运行完整 verify 并补充已有验收标准证据；回滚时可继续使用保留的 @1 与旧计划。
