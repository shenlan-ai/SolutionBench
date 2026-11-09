# 表格始终展开验收

日期：2026-10-22。变更：`always-expanded-tables-v1`。

## 范围与前置条件

Web 的目录表、可编辑字段列表、嵌套对象/数组、模板参数、方案高级参数和快照、计划方法和指标变量映射。使用当前 Vite 源码及 Chromium；自动化业务数据由工作台 fixtures 隔离，不执行付费评测或写入实际资源。

## 验收步骤与通过条件

1. 中英1440/960/620/375/320px遍历六类编辑器及各阶段：没有表格属于可折叠 Accordion 内容，没有字段折叠按钮或隐藏详情行；不产生整页横向溢出。
2. 编辑嵌套列表：所有子行直接显示，底部加号新增聚焦新行、删除及六点拖动可用；内层拖动仅改变内层顺序，外层拖动保留整组草稿。
3. 计划的全部方法和指标直接显示；指标关闭启用后变量映射仍可见。新增方法聚焦标题，取消不写入。
4. 方案高级参数及参数快照常显，0/false和长内容保留；标题层级、问号和固定操作可达。
5. 非表格 JSON/标识/计算明细仍可按Enter/Space展开，草稿及错误定位不受影响；reduced motion可用。

## 执行记录

- 共享组件及所有 ContentDisclosure/Accordion 调用静态检查：剩余折叠仅包含唯一ID、纯约束字段、JSON和计算明细，不包含表格。
- 前端单元测试：15个文件、56项通过；包括常显详情的无折叠按钮、草稿保留和错误聚焦。
- E2E：51个不同场景最终通过（列表12、非表格折叠/表格常显8、全局设计/创建阶段21、高级参数/快照2、计划变量映射及指标停用常显8），覆盖中英1440/960/620/390/375/320px及reduced motion。首轮6个断言误将失焦JSON格式化当作原文保留，已按解析值校验。后续两项加载超时、一项并行启动测试导致产物目录冲突，使用独立端口/目录单worker复验3项全部通过，未放宽断言。
- `pnpm --dir apps/web lint`、`build`（含tsc类型检查）通过；仅有已有打包体积提示。
- `openspec validate always-expanded-tables-v1 --strict` 通过，仓库validate也将该change列为通过。
- `go run ./packages/dev/cmd/solutionbench-dev verify` 已执行，在validate阶段停止：92项通过、1项失败；已有 `cloud-service-templates-v1` 仅有元数据且缺少proposal/spec delta。未更改或跳过该门禁，故仓库总验收不能标为通过。
- 实际内置浏览器：打开当前本地方案编辑参数、高级参数、response_format字段表、指标列表和指标弹窗；桌面1280×720与375×900检查，未发现表格折叠入口、文字重叠或新出现的整页横向溢出。视口检查后已恢复。未保存真实资源草稿、未运行付费计划。

## 真实浏览器截图

- [桌面方案字段表](assets/always-expanded-tables/solutions-desktop.png)
- [手机方案高级参数与字段表](assets/always-expanded-tables/solutions-mobile.png)
- [指标弹窗与公式变量表](assets/always-expanded-tables/metric-modal.png)

日志：`.codex-artifacts/always-expanded-tables-*.log`。历史折叠验收记录仅证明旧版本，当前行为以本记录和该变更的spec为准。
