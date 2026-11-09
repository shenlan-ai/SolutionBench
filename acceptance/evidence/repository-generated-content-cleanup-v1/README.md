# 仓库生成内容清理证据

用户要求删除项目中旧的无用内容。对应变更：`openspec/changes/repository-generated-content-cleanup-v1/`。本次仅清理无引用的生成产物，现有产品行为及验收标准没有变化；证据支持既有 `ACC-FOUNDATION-001@2`、`ACC-FOUNDATION-002@2`、`ACC-FOUNDATION-003@2` 工程治理要求。

## 清理结果

| 类型 | 文件数量 |
| --- | ---: |
| 旧临时视觉检查截图 | 266 |
| 已完成归档操作的临时命令输出快照 | 27 |
| Python 缓存 | 667 |
| 旧 Playwright 测试输出 | 9 |
| 合计 | 969 |

移除旧文件共 18,933,858 字节（约 18.06 MiB），并删除 46 个空目录，包括误生成的 `apps/web/apps/` 目录。此数值是移除文件的逻辑大小，不等同于门禁执行后的磁盘净变化；完整验证会重新生成必要缓存、测试输出和 Web 构建产物。

## 保护与核对

- 删除前扫描 1,471 个文本文件，候选存在引用则保留。没有将未跟踪文件视为垃圾，没有执行 Git 全量清理或递归删除。
- 源码、配置、当前规格、OpenSpec 归档、验收资料及备份共 2,443 个文件进行哈希对照；清理后没有缺失或变化。
- 最新设计稿 `acceptance/evidence/web-saas-design-refresh-v1/monochrome/catalog-drawer.png`、生成元数据和 `fidelity/` 实现截图完整保留。
- 数据库 SQL 快照、离线和数据库备份均保留。仍被引用的 `.codex-artifacts/` 文件另存哈希基线。
- 当前前端 `http://127.0.0.1:5174/solution-templates` 与设计稿预览 `http://127.0.0.1:4191/catalog-drawer.png` 清理后均返回 HTTP 200。
- 删除操作使用核对过的明确文件路径，移除空目录时不使用递归删除。

## 证据文件

- `manifest.json`：逐文件路径、大小、SHA-256、清理原因和被引用而保留的候选。
- `protected-before.json`：清理前受保护文件哈希。
- `retained-reference-baseline.json`：仍被引用的临时文件哈希。
- `empty-directory-manifest.json`：已删除的空目录绝对路径。
- `deletion-result.json`：删除与完整性核对结果，以及预览状态。
- `integrity-final.json`：完整门禁后对 2,500 个受保护文件的最终哈希核对、静态产物删除结果及预览状态。
- `verify.log`、`verify-result.json`：统一完整门禁的日志和退出码。

## 验证

OpenSpec 严格校验成功。统一 `go run ./packages/dev/cmd/solutionbench-dev verify` 成功，退出码为 0；包括 38 项 OpenSpec 校验、Go 检查与测试、13 项 Python 测试、21 项 Web 单元测试、55 项浏览器回归、生产构建及 govulncheck。最终核对 2,500 个受保护文件，均无缺失或哈希变化；前端和设计稿预览仍返回 HTTP 200。门禁会重新生成缓存和测试输出，旧临时截图和命令快照没有重新出现。
