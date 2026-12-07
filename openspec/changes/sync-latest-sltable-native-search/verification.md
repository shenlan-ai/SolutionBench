# 独立前端验收

## Attempt 27: 用户要求表格列全量居中独立验收

> Latest Attempt（本轮）：**BLOCKED**。验收日期：2026-11-19，Asia/Shanghai。
>
> 前端专项：**PASSED**。`ResourceTable` 对每一列传入 `align: "center"`，`ResourceTableColumn` 已不再提供 `left`/`right`，`apps/web/src` 中不存在 `align: "left"` 或 `align: "right"`；聚焦测试通过 `1` 个文件、`14` 个测试，完整 Web 测试通过 `24` 个文件、`105` 个测试。重新生成的目录证据 `4/4` 通过，覆盖 `8` 个目录、`4` 个语言/视口组合，每份 JSON 的 `46` 个表头与 `85` 个数据单元全部为 `center`，`maxTextLines = 1`、`nonNowrapCells = 0`、`documentOverflow = 0`。独立 Chromium 运行探针覆盖 `31` 个可见表（`74` 个表头、`365` 个数据单元），`data-align = center` 的非居中值 `0` 个，`maxTextLines = 1`，`nonNowrapCells = 0`，页面横向溢出 `0`；每个表均恰好有 `1` 个原生 `caption` 和 `1` 个 `table-native-caption`。复合编辑表仍由单元格内部控件布局承载，列级对齐统一为居中。
>
> 总体交付：**BLOCKED**。当前 worktree 同时存在本 change 与无关 active change `liquid-glass-alert-notifications-v1`；本 change 尚未归档；subject 或唯一 `OpenSpec-Change: sync-latest-sltable-native-search` trailer 的 delivery commit 命中均为 `0`；pinned Go `1.26.10` 的独立 `govulncheck ./...` 仍以退出码 `3` 命中 `GO-2026-6859`（修复版本 `1.26.11`）。因此前端行为可判通过，但不能归档、创建 delivery commit 或把总体交付写成通过。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current workflow branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; 独立确认是测试 `HEAD` 的祖先 |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` 加当前 dirty worktree |
| Current worktree active changes | `2`: `sync-latest-sltable-native-search`、无关 active `liquid-glass-alert-notifications-v1` |
| Protected branches | 本地 `dev`、`test`、`main` 各 `0` 个 active OpenSpec change |
| Archive state | 已存在 `61` 个归档 change；本 change 不在归档目录 |
| Expected archive | `openspec/changes/archive/2026-11-19-sync-latest-sltable-native-search`；当前不存在 |
| Delivery commit binding | `0` 个 subject 含 `[sync-latest-sltable-native-search]` 的提交；`0` 个精确 `OpenSpec-Change: sync-latest-sltable-native-search` trailer 的提交 |
| Design contract | `openspec/context/frontend-design.contract.yaml`，version `4`，status `ready` |
| Design Freeze | `design.md` 中存在；受影响 Surface 为 `web-workbench`；approved exceptions `none` |
| Component library | Web 使用本地 `@shenlan/ui@0.1.0-alpha.0`；本次以运行中的消费端和源码为准，未重新执行 `0399e9e` 的构建哈希比对 |
| Browser | Playwright `1.63.0`，bundled Chromium，desktop headless；live probe 为 `1440x900` |

### Scope And Method

本次只读验收针对用户要求的“组件库 `SlTable` 默认居中，Web 每张表每一列均居中”，未修改产品代码、spec、tasks、design、proposal、verification-plan、registry、traceability 或服务，也未提交或归档。执行的检查为：

```powershell
rg -n 'align: "right"|align: "left"|align\?: "left"' apps/web/src
rg -n '\balign\s*:' apps/web/src --glob '*.ts' --glob '*.tsx'
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec vitest run src/components/resource-table.test.tsx
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run test
$env:TABLE_CATALOG_LAYOUT_EVIDENCE='1'
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/table-catalog-layout.spec.ts --project=chromium --workers=1
D:\Devtools\govulncheck\govulncheck.exe ./...
```

目录证据生成后先解析 JSON，再以验收前的逐字节快照恢复证据目录；`367` 个文件恢复后哈希差异为 `0`，最终不保留本次临时证据写入。live probe 使用 `PLAYWRIGHT_BASE_URL=http://127.0.0.1:5173` 连接运行中的 Vite，并通过同一页面访问 `127.0.0.1:8080` 的实时数据；临时 spec 已在运行后删除。

### 源码与测试观察

- `apps/web/src/components/resource-table.tsx:274` 对每个 `SlTableColumn` 固定传入 `align: "center"`，不存在按列分支。
- `ResourceTableColumn` 类型当前只包含 `id`、`header`、`cell`、`mobileCell`、`className`、`primary`、`help`、`sortValue`、`searchable`、`sortable`，不提供 `align` 属性。
- 用户指定命令 `rg -n 'align: "right"|align: "left"|align\?: "left"' apps/web/src` 无输出（退出码 `1`）；扩展检查 `left`/`right`/`start`/`end` 的赋值形式同样无输出。
- 全仓 `SlTable` 的直接导入只出现在 `resource-table.tsx`；页面、详情 Drawer 和编辑器均通过 `ResourceTable` 复用该适配器。
- 聚焦 Vitest：`1` 个文件、`14` 个测试通过。新增断言读取 `.resource-data-table thead th[data-column-id]` 和 `tbody td[data-column-id]`，要求所有值均为 `center`。
- 完整 Web Vitest：`24` 个文件、`105` 个测试通过。
- Chromium 目录回归：`4/4` 用例通过。重新生成的四份 `table-catalog-layout-*.json` 各覆盖 `8` 个主目录；每份均为 `46` 个表头、`85` 个数据单元，非 `center` 值 `0`，`maxTextLines = 1`，`nonNowrapCells = 0`，`documentOverflow = 0`，最大行高 `63px`。
- 临时 Chromium 运行探针：`31` 个可见 `ResourceTable`、`74` 个数据表头、`365` 个数据单元；`headerAlignments` 和 `cellAlignments` 的非 `center` 值均为 `0`，computed `text-align` 的非 `center` 值也为 `0`。
- 同一探针中 `tbody td` 的非 `nowrap` 单元为 `0`，所有表的最大文本行数为 `1`，最大 `documentOverflow` 为 `0`。
- 标题所有权：`31/31` 个表各恰好有 `1` 个 `<caption>`、`1` 个 `[data-slot="table-native-caption"]` 和 `1` 个 `[data-slot="table-caption"]` 节点；可见 toolbar caption 为 `9` 个、按 enclosing title 隐藏为 `22` 个，外部同文本 heading 的最大数量为 `1`（Metric configuration），未发现第二个可见标题。
- 复合编辑行：Data contract 的 `21` 个表（含嵌套 schema 表）全部保持列级居中，单元格未增加左右对齐覆盖；`ResourceTable` 的 cell 内容仍由原组合控件渲染，未把内部网格改写为列对齐。

### 页面覆盖与表数量

| Surface | 可见表数 | 表头 | 数据单元 |
| --- | ---: | ---: | ---: |
| `/tasks` | 1 | 6 | 54 |
| `/solution-templates` | 1 | 5 | 20 |
| `/evaluation-templates` | 1 | 6 | 18 |
| `/datasets` | 1 | 4 | 12 |
| `/solutions` | 1 | 4 | 40 |
| `/plans` | 1 | 5 | 30 |
| `/runs` | 1 | 9 | 90 |
| `/schedules` | 1 | 7 | 14 |
| `/tasks/text-classification-formulas`，激活 Data contract | 21 | 21 | 58 |
| `/evaluation-templates/classification-evaluation@3`，激活 Metric configuration | 1 | 1 | 11 |
| `/datasets/dataset_1497d052-2967-45a8-b038-8637f7793574`，激活 Dataset version | 1 | 6 | 18 |
| **合计** | **31** | **74** | **365** |

### Delivery State

- 当前 worktree 的 active change 为 `2`：本 change 与 `liquid-glass-alert-notifications-v1`。
- 归档目录已有 `61` 个 change，但不存在 `2026-11-19-sync-latest-sltable-native-search`。
- `git log --all` 未找到 subject 含本 change ID 的提交，也未找到精确 `OpenSpec-Change:` trailer；delivery binding 为 `0`。
- `dev`、`test`、`main` 的本地树均无 active OpenSpec change。
- `go.mod` 与 `go version` 均为 Go `1.26.10`；`govulncheck ./...` 退出码 `3`，命中 `GO-2026-6859`，`net/http` 修复版本为 `go1.26.11`。

### Residual Limits

- 运行中的 `/api/v1/regression-schedules` 返回 `0` 条数据，因此 `/schedules` 的 live 探针仅对该页注入两条既有 schedule fixture；其余 `10` 个页面均使用运行中的 API/Vite 数据。这是数据可用性限制，不是产品失败。
- live 探针在 `1440x900` 执行；目录证据另行覆盖 `1280x720`、`1440x900`、`1920x1080` 与英文 `1440x900`。
- 未逐一打开所有只读 Run/Review/Result Drawer；这些入口共享同一 `ResourceTable`，本次以源码单一适配器、单元测试和上述 live 表覆盖为依据。
- 本次未重新执行组件库 `0399e9e` 的安装哈希同步检查；该历史检查见 Attempt 26。
- 证据再生成期间有 `28` 个文件短暂改写，已从验收前快照恢复为逐字节一致；最终工作区只允许新增本 `verification.md` 的 Attempt 27 内容。

### 结论

- 前端范围（全列居中、单原生 caption、单行行内容）：**PASSED**。
- 总体交付：**BLOCKED**。原因是 `2` 个 active changes、未归档、无 delivery commit，以及 pinned Go `1.26.10` 的 `GO-2026-6859`。
- 本轮未创建提交或归档，也未声明仓库级验证 trailer 已通过。

## Attempt 26: SlTable 组件库 0399e9e 同步独立验收

> Latest Attempt: **BLOCKED**。验收日期：2026-11-19，Asia/Shanghai。
>
> 前端专项（组件库同步、可选表格工作流未启用、单标题与单行规则）：**PASSED**。组件库 worktree 位于 clean commit `0399e9edce7dc6255670e92445827e35749e3a2c`，与父提交 `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d` 的 subject 对应 `feat(ui): add table editing and column reordering workflows`。指定的 7 个 `dist` 文件源/安装 SHA-256 全部一致；Web 继续通过 `file:../../../shenlan-UI-library/packages/ui` 安装 `@shenlan/ui@0.1.0-alpha.0`，`package.json` 与 `pnpm-lock.yaml` 无 diff。Vite 的强制预构建产物包含新表能力，但 Web 源码对 `columnReorderable`、`cellEditRules`、`onCellEditCommit`、`columnOrder`、`columnAlignment` 均为 `0` 命中；`ResourceTable` 仍显式传入 `start`/`end`。独立 Chromium 运行 `4/4` 个 catalog 用例，覆盖 8 个目录 × 4 个语言/视口组合（共 `32` 个目录样本），全部 `maxTextLines = 1`、`nonNowrapCells = 0`、`documentOverflow = 0`，最大行高 `63px`；输出映射回归 `4/4` 通过；共享 UI 回归 `6/6` 通过。`/tasks` 临时探针记录 `6` 个带 `data-align` 的表头和数据单元：表头 `start = 1`、`end = 5`、`center = 0`，数据单元同为 `start = 1`、`end = 5`、`center = 0`；原生 caption 恰好 `1` 个，外部同名 heading 与同文本节点均为 `0`。
>
> 总体交付：**BLOCKED**。当前 worktree 同时存在本 change 与无关 active change `liquid-glass-alert-notifications-v1`；本 change 尚未归档；subject 与唯一 `OpenSpec-Change: sync-latest-sltable-native-search` trailer 的 delivery commit 命中均为 `0`；pinned Go `1.26.10` 的独立 `govulncheck ./...` 仍以退出码 `3` 命中 `GO-2026-6859`（修复版本 `1.26.11`）。因此前端专项通过，但不能据此归档、创建 delivery commit 或把总体交付写成 `passed`。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current workflow branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; independently confirmed ancestor of tested `HEAD` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current dirty worktree |
| Current worktree active changes | `2`: `sync-latest-sltable-native-search`, unrelated active `liquid-glass-alert-notifications-v1` |
| Protected branches | Local `dev`, `test`, `main` each have `0` active OpenSpec changes |
| Archive state | `61` archived changes are present; this change is absent from the archive |
| Expected archive | `openspec/changes/archive/2026-11-19-sync-latest-sltable-native-search`; absent |
| Delivery commit binding | `0` commits with subject containing `[sync-latest-sltable-native-search]`; `0` commits with exact `OpenSpec-Change: sync-latest-sltable-native-search` trailer |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `4`, status `ready` |
| Design Freeze | Present in `design.md`; design system status `frozen`; affected Surface `web-workbench`; approved exceptions `none` |
| Component library | Clean `shenlan-UI-library` worktree at `0399e9edce7dc6255670e92445827e35749e3a2c`; installed `@shenlan/ui@0.1.0-alpha.0` |
| Browser | Playwright `1.63.0`, bundled Chromium `153.0.8010.12`, headless desktop profile |

### Scope And Method

本次只读验收覆盖组件库源码到 Web 安装、Vite 预构建、消费者源码、`/tasks` 原生表格 DOM 与计算样式，以及既有单标题、单行规则；未修改产品代码、spec、tasks、design、acceptance registry/traceability 或服务。执行的独立检查为：

```powershell
git -C D:\MyProject\shenlan-ai\shenlan-UI-library rev-parse HEAD
git -C D:\MyProject\shenlan-ai\shenlan-UI-library status --short
Get-FileHash -Algorithm SHA256 <7 files under source and installed dist>
rg -n "columnReorderable|cellEditRules|onCellEditCommit|columnOrder|columnAlignment" apps/web/src apps/web/e2e
$env:TABLE_CATALOG_LAYOUT_EVIDENCE='1'
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/table-catalog-layout.spec.ts --project=chromium --workers=1
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/workspace.spec.ts --grep "inline nested array and output mapping" --project=chromium
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/shenlan-ui-regressions.spec.ts --project=chromium
D:\Devtools\govulncheck\govulncheck.exe ./...
```

另创建并运行一个临时的 `/tasks` Playwright 探针，读取 `thead th`、`tbody td` 的 `data-align` 与 `text-align`、原生 caption 数量及外部同名标题；探针已删除。证据生成后先解析，再将 28 个既有 `table-catalog-*` 证据文件恢复为运行前的逐字节内容，以满足本次只允许持久修改 `verification.md` 的写入范围。

### Observed Evidence

#### Library And Consumer

- 组件库 `HEAD` 为 `0399e9edce7dc6255670e92445827e35749e3a2c`，subject 为 `feat(ui): add table editing and column reordering workflows`，父提交为 `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d`；`git status --short` 无输出。
- 源与安装 `SHA-256` 逐一相同，7/7 匹配：

| File | SHA-256 (source = installed) |
| --- | --- |
| `styles.css` | `61c8977600b8f6287bd8466e90c3e1a6ff7aca5fed8b6d900229fcdf47b302e5` |
| `components/Data/Table.js` | `1b7c7ba1e3dee906730df2281d832a08779dd71f17ae92986eb52f3618560e4c` |
| `components/Data/Table.d.ts` | `ae7f68e778d821bc29069b6c9f8e7e4c4025030f641d9688e17344f8f1b281ae` |
| `components/Data/data.module.css.js` | `b0ecb2bc0e0bbac3adcc22d920234f07d3166357d826691b598912fcbd59c3a9` |
| `components/Forms/NumberField.js` | `dc22c87674dee1e56e2b083af23f41c2b797f5a5e7f221513580e074b9796f00` |
| `components/Forms/SearchField.js` | `7ac448f1539b04507e54dfb0cfe20895d3e8a2677dbde4810de894eb4bf8833b` |
| `components/Workflow/FilterBar.js` | `42071ce8b3c512f4ff25e77df2c48700d52f49067cb100370d3345e06a4affcb` |

- `apps/web/node_modules/@shenlan/ui` 是指向 `apps/web/node_modules/.pnpm/@shenlan+ui@file+...+node_modules/@shenlan/ui` 的 junction；安装包 `package.json` 为 `name=@shenlan/ui`、`version=0.1.0-alpha.0`，exports 指向 `./dist/index.js` 和 `./dist/styles.css`。
- `apps/web/package.json` 仍为 `"@shenlan/ui": "file:../../../shenlan-UI-library/packages/ui"`；`git diff -- apps/web/package.json apps/web/pnpm-lock.yaml` 无输出，退出码 `0`。
- Playwright 的 `vite --force` 预构建文件 `apps/web/node_modules/.vite/deps/@shenlan_ui.js` 包含 `columnReorderable`、`cellEditRules` 和 `align ?? "center"`，说明运行时实际加载该新构建，而不是仅有源码或哈希匹配。

#### Non-Adoption Of Optional Workflows

- `rg -n "columnReorderable|cellEditRules|onCellEditCommit|columnOrder|columnAlignment" apps/web/src apps/web/e2e` 返回零匹配。
- `apps/web/src/components/resource-table.tsx:275` 仍为 `align: column.align === "right" ? "end" : "start"`；没有依赖组件库新增默认居中值。
- `/tasks` 临时探针在 `1440x900` 读取到 `table-catalog` 内恰好 `1` 个直接 `.resource-data-table`；表头和数据单元的 `data-align` 都只有 `start`/`end`。其中 `Name` 为 `start`，其余五个数值/计数列为 `end`；`center` 计数为 `0`。选择复选框列没有 `data-align`，其居中是既有专用选择列的布局，不是数据列的默认对齐漂移。
- 新能力在 bundle 中存在但没有被 Web 调用；没有发现可编辑单元格、拖拽重排或 `columnAlignment` 覆盖进入可见业务表格。

#### Title And Single-Line Requirements

- `table-catalog-layout.spec.ts` 独立执行 `4/4` 通过（`1280x720`、`1440x900`、`1920x1080` 中文加 `1440x900` 英文），每个用例遍历 8 个一级目录，共 `32` 个目录样本。生成的 4 个 `table-catalog-layout-*.json` 均显示每个目录 `maxTextLines = 1`、`nonNowrapCells = 0`、`documentOverflow = 0`；最大行高为 `63px`，没有坏样本。
- 8 个目录的 caption 均由原生 `[data-slot="table-caption"]` 断言，目录区域没有外部 `h2`、没有 `.workbench-section` 包装，也没有第二份表格标题。`/tasks` 现场探针进一步记录原生 caption `1` 个，`数据契约` 的同名外部 heading `0` 个、同文本外部节点 `0` 个。
- 已目视检查独立重生成的 `table-catalog-tasks-1440x900.png`：页面标题为 `任务目录`，表内唯一 caption 为 `数据契约`，行内容单行，无横向页面溢出或重复标题。
- `workspace.spec.ts --grep "inline nested array and output mapping"` 独立执行 `4/4` 通过，中文/英文在 `1440` 以及保留的 `320` 兼容宽度均通过；桌面输出映射仍使用唯一原生 caption，外部 heading/help trigger 为 `0`，输入与复选框同行。
- `shenlan-ui-regressions.spec.ts` 独立执行 `6/6` 通过，没有发现本次组件库同步引起的共享控件、焦点或路由回归。

### Residual Limits

- 目录和输出映射 Playwright 用例使用 `mockWorkspace` 的确定性 API fixture，未连接真实后端数据；本轮没有新增 live API 验证。
- 只检查了 Playwright bundled Chromium headless；其他浏览器、触控设备和移动端不在本次桌面支持承诺内。
- 可编辑单元格与列重排被有意禁用，因此没有对应用户可操作路径可执行；其未启用状态由源码零调用、安装包 API 和运行态数据列对齐共同确认。
- 本次没有运行完整仓库 `verify`，已知的 Go 工具链安全门禁仍为阻塞项；前端专项的通过结论不覆盖该仓库级门禁。
- 生成证据在检查后恢复到运行前内容，持久证据仍以既有目录为准；本次新增的持久写入仅为 `verification.md`。

### Verdict

> 前端专项：**PASSED**。组件库 clean commit、源/安装哈希、pnpm 消费、Vite 预构建、可选工作流未启用、单原生 caption 和桌面单行行内容均独立复现。
>
> 总体交付：**BLOCKED**。当前有两个 active changes、目标未归档、没有绑定该 change 的 delivery commit，且 pinned Go `1.26.10` 的 `GO-2026-6859` 仍未修复。不得据此归档或创建 delivery commit。

## Attempt 25: SlTable 单行行内容独立验收

> Latest Attempt: **BLOCKED**。验收日期：2026-11-19，Asia/Shanghai。
>
> 前端专项（表格单行行内容）：**PASSED**。本 Attempt 只读审计了共享 `ResourceTable` 的单行规则，并在桌面 Chromium `1280x720`、`1440x900`、`1920x1080` 下独立运行了目录表、输出映射和嵌套编辑器表格。8 个一级目录的 Playwright 断言 `4/4` 通过；输出映射 Playwright `4/4` 通过；独立 live 输出映射在 3 个桌面视口共 18 行全部为单行，`完整输出映射` 原生 caption 恰好 1 个，外部同名 heading 与 `帮助：完整输出映射` 触发器均为 `0`，输入与 `字段缺失时省略` 复选框中心偏差 `0px`；独立 live 目录 7 个有数据目录 × 3 视口全部单行；嵌套编辑器 6 个代表性入口 × 3 视口共 45 个可见表格的主行最大文本行数为 `1`，detail 面板均在主行下方，复合控件无堆叠。未复现用户截图中输入与复选框上下堆叠的情况。
>
> 总体交付：**BLOCKED**。当前 worktree 同时存在本 change 与无关 active draft `liquid-glass-alert-notifications-v1`；本 change 尚未归档；subject 与唯一 `OpenSpec-Change: sync-latest-sltable-native-search` trailer 的 delivery commit 命中均为 `0`。独立 `govulncheck ./...` 仍命中 pinned Go `1.26.10` 的 `GO-2026-6859`，修复版本为 Go `1.26.11`。因此单行专项通过，但最新 Attempt 不能写为整体 `passed`，也不得归档或创建 `Verification: passed` delivery commit。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current workflow branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; confirmed ancestor of tested `HEAD` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Current worktree active changes | `2`: `sync-latest-sltable-native-search`, unrelated active `liquid-glass-alert-notifications-v1` |
| Protected branches | `dev`, `test`, `main` each have `0` active OpenSpec changes locally |
| Archive state | `61` archived changes are present on the branch; this change is absent |
| Expected archive | `openspec/changes/archive/2026-11-18-sync-latest-sltable-native-search`; absent |
| Delivery commit binding | `0` commits with subject containing `[sync-latest-sltable-native-search]`; `0` commits with unique `OpenSpec-Change: sync-latest-sltable-native-search` trailer |
| Planned delivery subject | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `4`, status `ready` |
| Design Freeze | Present in `design.md`; status `frozen`; affected Surface `web-workbench`; approved exceptions `none` |
| Browser | Playwright-bundled Chromium `153.0.8010.12`, headless, DPR `1`, browser zoom `100%`, landscape |
| Runtime target | Desktop browser Web application at `http://127.0.0.1:5173`; local API at `http://127.0.0.1:8080` |

### Independent Scope Results

| Scope | Check | Independent result |
| --- | --- | --- |
| Shared rule ownership | Source audit | Every production `ResourceTable` renders the native `SlTable` with `resource-data-table`; `theme.css` applies `white-space: nowrap` to table cells and their text descendants at `>=621px`; the output-mapping value wrapper is `display:flex; flex-wrap:nowrap`. PASS |
| Primary catalogs | Executed `apps/web/e2e/table-catalog-layout.spec.ts` | `4/4` tests passed: all 8 catalogs at `1280x720`, `1440x900`, `1920x1080`, plus English `1440x900`. The test asserts `maxTextLines <= 1`, `nonNowrapCells = 0`, `maxRowHeight <= 72`, `documentOverflow <= 0`, one native caption and the native table surface. PASS |
| Live primary catalogs | Independent Chromium scan of 7 data-backed catalogs at 3 viewports | `21/21` passed. `maxTextLines = 1`, `maxRowHeight = 61`, `nonNowrapCells = 0`, `documentOverflow = 0` for `/tasks`, `/solution-templates`, `/evaluation-templates`, `/datasets`, `/solutions`, `/plans`, `/runs`. `/schedules` has no live rows and was covered by the mocked catalog test. PASS |
| Output mapping | Executed `apps/web/e2e/workspace.spec.ts --grep "inline nested array and output mapping"` | `4/4` tests passed: Chinese and English at `1440` and retained `320` compatibility coverage. PASS |
| Output mapping live | Independent Chromium scan at 3 desktop viewports | `3/3` viewports passed. The live Chinese table rendered caption `完整输出映射` exactly once; external same-name headings `0`; `帮助：完整输出映射` triggers `0`; all 6 rows had `mainGridTextLines = 1` and `cellTextLines = 1`; input/checkbox center spread `0`; row heights `60-61px`; `documentOverflow = 0`. PASS |
| Nested editors | Independent Chromium scan of task contract, template parameters, template advanced, evaluation metrics, plan evaluations and dataset cases at 3 viewports | `18/18` target/viewport scans passed. `45` visible tables per viewport; every table reported `maxPrimaryLines = 1`, `nonNowrapCells = 0`, `detailBelowViolations = 0`, and composite-control center spread `0`; all document widths stayed within the viewport. PASS with the nested-textarea limitation below. |
| Regression | Web unit, typecheck, lint, focused Chromium | Full Web Vitest `24 files / 104 tests` passed; `tsc -b --pretty false` passed; ESLint `0 errors / 4 pre-existing warnings`; focused Playwright `8/8` passed. PASS |

### User-Reported Scenario

The reported surface is the `完整输出映射` table inside the routed Solution editor. At all three desktop widths the table now shows one native caption and no external heading or `?` help trigger. Each row's field selector, response-path input and `字段缺失时省略` checkbox share one horizontal baseline; the checkbox is to the right of the input rather than below it. Long values are clipped or internally scrolled on one line. The live capture at `1280x720` and `1920x1080` visually confirms the fix.

### Evidence

Repository evidence inspected:

| Path | Purpose |
| --- | --- |
| `acceptance/evidence/assets/sync-latest-sltable-native-search/table-single-line-rows/output-mapping-zh-CN-1440.json` | Chinese output-mapping title ownership at `1440`; `externalHeadingCount: 0`, `externalHelpTriggerCount: 0` |
| `acceptance/evidence/assets/sync-latest-sltable-native-search/table-single-line-rows/output-mapping-zh-CN-1440.png` | Visual capture of the reported surface at `1440` |
| `acceptance/evidence/assets/sync-latest-sltable-native-search/table-catalog-layout-zh-CN-{1280x720,1440x900,1920x1080}.json` | Catalog geometry and zero document overflow; line-count and row-height assertions live in the executed spec |
| `acceptance/evidence/assets/sync-latest-sltable-native-search/table-catalog-layout-en-1440x900.json` | English catalog geometry |
| `acceptance/evidence/assets/sync-latest-sltable-native-search/table-catalog-{tasks,solution-templates,evaluation-templates,datasets,solutions,plans,runs,schedules}-{1280x720,1440x900,1920x1080}.png` | Per-catalog desktop screenshots; representative `runs-1280x720` and `solutions-1920x1080` visually inspected in this Attempt |
| `apps/web/e2e/table-catalog-layout.spec.ts` | Executed; encodes the one-line, no-wrap, row-height and document-overflow assertions |
| `apps/web/e2e/workspace.spec.ts` | Executed; encodes the output-mapping caption, external-heading/help and composite-control geometry assertions |

Independent temporary evidence from this Attempt (outside the repository because the review write permission is limited to `verification.md`):

| Path | Purpose |
| --- | --- |
| `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-25\independent\output-mapping-live.json` | 3-viewport live output-mapping measurements: 6 rows each, caption/external-heading/help counts, line counts, center spread, row heights and overflow |
| `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-25\independent\output-mapping-live-{1280x720,1440x900,1920x1080}.png` | Live Chinese output-mapping screenshots at all required desktop viewports |
| `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-25\independent\live-catalogs-single-line.json` | 7 live catalogs x 3 viewports: line counts, row heights, computed `white-space` and document overflow |
| `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-25\independent\nested-single-line.json` | 6 nested/editor targets x 3 viewports: visible table counts, primary-line counts, detail-panel placement and composite-control alignment |
| `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-25\independent\nested-*.png` | Full-page captures of task contract, template parameters/advanced, evaluation metrics, plan evaluations and dataset cases at each viewport |
| `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-25\logs\playwright-catalog.log`, `playwright-output-mapping.log`, `output-mapping-live-zh.log`, `live-catalogs-single-line.log`, `nested-single-line.log`, `vitest-full.log`, `typecheck.log`, `lint.log`, `govulncheck.log` | Command output and exit codes |

### Limitations

- Browser coverage is desktop Chromium only. Firefox, WebKit, Safari, Edge-specific behavior, mobile, touch and `320px` support are not claimed; the `320px` Playwright cases remain compatibility coverage only.
- The live database had no Schedule rows, so the `/schedules` table was covered by the mocked `table-catalog-layout.spec.ts` run rather than a live row scan.
- The task-contract nested detail panels contain long `说明` fields rendered by the shared four-row `Textarea` control (`106px` high). Those nested detail rows are therefore taller than `72px`, although their field name, textarea and remove action share one horizontal baseline (center spread `0`) and their detail panel sits below the outer row's primary line. Per scope item 4 they are treated as nested detail-panel content rather than primary-row text. If the strictest visual interpretation requires every nested editor row, including dedicated long-text controls, to be `72px` single-line, that remains a limitation to confirm with the user.
- The broad exploratory E2E suite was not rerun. Previously documented unrelated failures remain out of scope: narrow `320`/`375`/`620` compatibility assertions, the editor-header help accessible-name mismatch, English Schedule fixture labels, and the Case-result `text-align: start` versus `left` assertion.
- No product code, config, specs, tasks, design, proposal, verification plan, archive or commit was modified by this Attempt. The only repository write is this `verification.md` section.

### Verdict

`Frontend scope verdict: PASSED` within the checked desktop Chromium single-line-row scope. No row-level text wrapping, secondary metadata line, stacked input-plus-checkbox composition, external duplicate output-mapping title or document-level horizontal overflow was reproduced in the audited production surfaces.

`Overall delivery verdict: BLOCKED`. Do not archive this change or create a `Verification: passed` delivery commit until the worktree has one active primary change, the change is archived with its unique delivery commit, and the pinned Go `1.26.10` vulnerability is resolved or an approved exception is recorded.

## Attempt 24: SlTable 单标题归属独立验收

> Latest Attempt: **BLOCKED**。验收日期：2026-11-19，Asia/Shanghai。
>
> 前端专项（表格标题归属）：**PASSED**。本 Attempt 只读审计了 `apps/web/src` 下全部生产 `ResourceTable`、`EditableFieldList`、`ConfigurationEditor` / `StructuredValueEditor` 表格入口；所有直接 `ResourceTable` 调用都有显式 `title`，嵌套表格只在父级 Tab、`EditorSection` 或 `ContentSection` 已拥有唯一标题时使用 `title={null}`。在桌面 Chromium `1280x720`、`1440x900`、`1920x1080` 下独立扫描了 7 个有真实数据的一级目录、英文 `1440x900`、输出映射、Results 的 `title={null}` 情形以及嵌套编辑表格，共 `33/33` 个检查通过；表格外同名 heading、`strong` 标题和 `帮助：<标题>` / `Help: <标题>` 触发器均为 `0`。未复现用户报告的“完整输出映射”重复标题或表格外 `?`。
>
> 总体交付：**BLOCKED**。当前 worktree 同时存在本 change 与无关 active draft `liquid-glass-alert-notifications-v1`；本 change 尚未归档；subject 与唯一 `OpenSpec-Change: sync-latest-sltable-native-search` trailer 的 delivery commit 命中均为 `0`。独立 `govulncheck ./...` 仍命中 pinned Go `1.26.10` 的 `GO-2026-6859`，修复版本为 Go `1.26.11`。因此表格标题专项通过，但最新 Attempt 不能写为整体 `passed`，也不得归档或创建 `Verification: passed` delivery commit。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current workflow branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; confirmed ancestor of tested `HEAD` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Current worktree active changes | `2`: `sync-latest-sltable-native-search`, unrelated active `liquid-glass-alert-notifications-v1` |
| Protected branches | `dev`, `test`, `main` each have `0` active OpenSpec changes locally |
| Archive state | `61` archived changes are present on the branch; this change is absent |
| Expected archive | `openspec/changes/archive/2026-11-19-sync-latest-sltable-native-search`; absent |
| Delivery commit binding | `0` commits with subject containing `[sync-latest-sltable-native-search]`; `0` commits with unique `OpenSpec-Change: sync-latest-sltable-native-search` trailer |
| Planned delivery subject | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `4`, status `ready` |
| Design Freeze | Present in `design.md`; status `frozen`; affected Surface `web-workbench`; approved exceptions `none` |
| Browser | Playwright-bundled Chromium `153.0.8010.12`, headless, DPR `1`, browser zoom `100%`, landscape |
| Runtime target | Desktop browser Web application at `http://127.0.0.1:5173`; local API at `http://127.0.0.1:8080` |

### Call-Site Audit

`ResourceTable.title` is required by the shared contract; `EditableFieldList` defaults `title` to its `label` and forwards it to the native caption. The table below records every production call-site family and the resulting visible-title owner. Test-only fixtures are excluded from product coverage.

| Call site | Native visible title | Result |
| --- | --- | --- |
| `apps/web/src/pages/TasksPage.tsx:151` | `数据契约` | Pass; no external same-name heading/help |
| `apps/web/src/pages/SolutionTemplatesPage.tsx:172` | `模板目录` | Pass |
| `apps/web/src/pages/EvaluationTemplatesPage.tsx:171` | `评测方法` | Pass; page `h1` is `评测模板`, so no duplicate |
| `apps/web/src/pages/DatasetsPage.tsx:162` | `数据集目录` | Pass |
| `apps/web/src/pages/SolutionsPage.tsx:147` | `实例目录` | Pass |
| `apps/web/src/pages/PlansPage.tsx:182` | `实验计划` | Pass |
| `apps/web/src/pages/RunsPage.tsx:126` | `运行记录` | Pass |
| `apps/web/src/pages/SchedulesPage.tsx:219` | `调度目录` | Pass; live database had no schedules, so the rendered table was covered by the mocked catalog Chromium test |
| `apps/web/src/pages/DatasetsPage.tsx:636` | `数据版本 Cases` | Pass; inspected after opening the `数据版本` tab |
| `apps/web/src/pages/DatasetsPage.tsx:674` | `导入预览` | Pass by source audit; import-preview state is not present in the current live dataset |
| `apps/web/src/ReviewWorkspace.tsx:375` | `评审项` | Pass by source audit; no live human-review session was available for browser inspection |
| `apps/web/src/ResultsWorkspace.tsx:391` | `title={null}`; parent Results tab `个案结果` owns the title | Pass; visible caption hidden, native accessible caption and region name remain `个案结果` |
| `apps/web/src/DecisionEvidence.tsx:37` | `候选决策` | Pass by source audit; no live candidate report was available for browser inspection |
| `apps/web/src/components/solution-output-mapping.tsx:36` | `完整输出映射` | Pass; external heading and `?` help trigger removed; Chromium inspected in Chinese and English |
| `apps/web/src/components/template-parameter-editor.tsx` | `参数定义` | Superseded by Attempt 50: the parameter definition area is a vertical form with one visible heading, not a table caption. Structured `默认值` editors inside a parameter keep their own native captions. |
| `apps/web/src/components/metric-calculation-editor.tsx:123` | `变量映射` | Pass; the former outer heading is absent and the native caption remains |
| `apps/web/src/components/metric-calculation-editor.tsx:139` | `公式变量` | Pass |
| `apps/web/src/components/metric-calculation-editor.tsx:250` | `title` forwarded from `TemplateMetricFields`; `null` when the enclosing `指标配置` section owns it | Pass |
| `apps/web/src/components/configuration-editor.tsx:89,380,415` | `ConfigurationEditor` label, or `null` when `hideHeading` lets the parent `EditorSection` / `ContentSection` own the title | Pass; nested object/array tables use `title={null}` only under an owning section heading |
| `apps/web/src/components/resource-editors.tsx:137,143,169,207` | Dataset metadata and solution extras are `null` under `数据集信息` / `扩展参数`; manifest and template-parameter tables retain native captions | Pass |
| `apps/web/src/components/plan-configuration-fields.tsx:35,107` | `null` under `高级配置` / `评测方法` owning sections | Pass |
| `apps/web/src/workbench.tsx:492` | `null` under the parameter `Field` label | Pass |
| `apps/web/src/workbench.tsx:122` (`TableCatalog`) | No wrapper `aria-label` or heading; the native table scroller is the single accessible region | Pass; wrapper keeps only `data-catalog-label` |

The browser scan specifically excluded captions belonging to sibling tables, so multiple metrics that each render their own `变量映射` caption are not counted as duplicate titles for one another. A title is considered duplicated only when the same text is rendered visibly outside all table roots for the table being inspected.

### Requirement And Scenario Coverage

| Requirement / scenario | Observation | Result |
| --- | --- | --- |
| `Every table has one visible title`: explicit title | All direct `ResourceTable` call sites pass an explicit title; native `data-slot="table-caption"` renders once; `selectAllLabel` is not used as the visible title | Pass |
| `Every table has one visible title`: enclosing heading owns title | `ResultsWorkspace` and nested configuration tables use `title={null}` only under an enclosing tab/section; visible caption is `display:none`, while the native accessible caption/region name and toolbar controls remain | Pass |
| No external duplicate heading | Independent Chromium scan found `0` external headings, `strong` elements, or other visible leaves with the table's exact title across all checked surfaces | Pass |
| No external help trigger | Independent Chromium scan found `0` table-title help triggers; the removed `帮助：完整输出映射` trigger is absent | Pass |
| `selectAllLabel` stays selection-only | Unit tests and source audit show selection labels are used by select-all/row labels, not the visible table caption | Pass |
| Catalog/table region accessibility | `TableCatalog` wrapper no longer adds a second `aria-label`; native table region is the only region with the catalog title | Pass |

### Independent Commands And Results

| Command / check | Result |
| --- | --- |
| `pnpm --dir apps/web exec vitest run src/components/resource-table.test.tsx src/configurationEditor.test.tsx` | `2` files, `18/18` tests passed |
| `pnpm --dir apps/web run test` | `24` files, `104/104` tests passed |
| `pnpm --dir apps/web run typecheck` | Passed |
| `PLAYWRIGHT_BASE_URL=http://127.0.0.1:5173 pnpm --dir apps/web exec playwright test e2e/table-catalog-layout.spec.ts --reporter=line` | `4/4` passed: eight catalogs at `1280x720`, `1440x900`, `1920x1080`, plus English `1440x900`; includes `/schedules` with a mocked scheduled row |
| `PLAYWRIGHT_BASE_URL=http://127.0.0.1:5173 pnpm --dir apps/web exec playwright test e2e/workspace.spec.ts --grep "inline nested array and output mapping" --reporter=line` | `4/4` passed: Chinese and English output mapping, including the `1440` title assertions and retained `320` compatibility coverage |
| Independent Chromium title scan | `33/33` checks passed: 7 live catalogs x 3 desktop viewports, 7 live catalogs in English at `1440x900`, output mapping x 3 desktop viewports plus English, and Results `title={null}` |
| Independent nested Chromium scan | Task contract: `21/21` visible nested tables had hidden visible captions with no external duplicate; Solution Template parameters: Attempt 50 replaced the `参数定义` table with a vertical form, so only structured `默认值` editors retain native captions; Evaluation Template metrics: one hidden caption owned by `指标配置`; Plan evaluations: `11` visible `变量映射` captions plus one hidden configuration table, all without external duplicate headings/help; Dataset versions: `数据版本 Cases` passed |
| `govulncheck ./...` | Exit `3`; `GO-2026-6859` in `net/http@go1.26.10`, fixed in `go1.26.11` |

### Evidence

Implementation evidence in the repository (reviewed, not treated as a substitute for independent checks):

| Path | Purpose |
| --- | --- |
| `acceptance/evidence/assets/sync-latest-sltable-native-search/table-title-ownership/output-mapping-zh-CN-1440.json` | Chinese output-mapping caption `完整输出映射`; `externalHeadingCount: 0`; `externalHelpTriggerCount: 0` |
| `acceptance/evidence/assets/sync-latest-sltable-native-search/table-title-ownership/output-mapping-en-1440.json` | English output-mapping caption `Full output mapping`; external heading/help counts `0` |
| `acceptance/evidence/assets/sync-latest-sltable-native-search/table-catalog-layout-zh-CN-{1280x720,1440x900,1920x1080}.json` | Eight-catalog native caption, region, surface and zero document overflow observations |
| `acceptance/evidence/assets/sync-latest-sltable-native-search/table-catalog-layout-en-1440x900.json` | English catalog observations |
| `acceptance/evidence/assets/sync-latest-sltable-native-search/table-catalog-*.png` | Per-catalog desktop screenshots |

Independent temporary evidence from this Attempt (outside the repository because the review write permission is limited to `verification.md`):

| Path | Purpose |
| --- | --- |
| `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-24\independent-chromium\observations-final.json` | 33/33 Chromium title observations |
| `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-24\independent-chromium\catalog-*-zh-CN-*.png`, `catalog-*-en-1440x900.png` | Live catalog screenshots |
| `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-24\independent-chromium\output-mapping-zh-CN-*.png`, `output-mapping-en-1440x900.png` | Output-mapping screenshots at required desktop viewports plus English |
| `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-24\independent-chromium\results-title-null-1440x900.png` | Results `title={null}` screenshot; selected tab owns the title |
| `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-24\independent-chromium\nested-*.png`, `dataset-versions.png` | Task contract, template parameters, evaluation metrics, dataset versions and plan-formula nested surfaces |
| `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-24\*.log` | Vitest, Playwright, typecheck and govulncheck output |

### Known Unrelated Broad E2E Failures

The existing broader exploratory run reported failures outside this title scope: editor header help accessible-name mismatch, Case-result header `text-align: start` versus `left`, narrow-viewport `320`/`375`/`620` compatibility assertions, and English Schedule fixture labels. None of those assertions compares an external table title with the native caption; this Attempt found no evidence that they create a duplicate table title or a table-external title help trigger. They remain unrelated failures and were not fixed in this read-only review.

### Residual Limits

- Browser coverage is desktop Chromium only. Firefox, WebKit, Safari, Edge-specific behavior, mobile, touch and 320px support are not claimed; existing 320px evidence is compatibility coverage only.
- The live database rendered 7 data-backed catalogs but had no Schedule rows, so `/schedules` table rendering was independently verified through the mocked `table-catalog-layout.spec.ts` run rather than the live database.
- No live human-review session or decision candidate report was available. Review and Decision Evidence call sites were source-audited; their shared `ResourceTable` title contract and native caption behavior are covered by the shared component tests and the other live/nested scans.
- The full broad E2E suite was not rerun. Focused title tests, the full Web Vitest suite, typecheck and direct Chromium inspection were run independently.
- No product code, config, spec, task list, registry, traceability, docs, archive or commit was modified by this Attempt. The only repository write is this `verification.md` section.

### Verdict

`Frontend scope verdict: PASSED` within the checked desktop Chromium title-ownership scope. No visible duplicate table title, external same-name heading, or external title help trigger remains in the audited call sites.

`Overall delivery verdict: BLOCKED`. Do not archive this change or create a `Verification: passed` delivery commit until the worktree has one active primary change, the change is archived with its unique delivery commit, and the pinned Go `1.26.10` vulnerability is resolved or an approved exception is recorded.

## Attempt 23: 七个路由编辑页画布融合与原生控件独立验收

> Latest Attempt: **BLOCKED**。验收日期：2026-11-18，Asia/Shanghai。
>
> 前端专项：**PASSED**。使用真实 Edge Chromium 独立复测 Task、Dataset、SolutionTemplate、EvaluationTemplate、Solution、Plan 和 Schedule 七类路由编辑页，在 `1280x720`、`1440x900`、`1920x1080` 下共 `21/21` 个页面/视口组合通过。所有组合均以 `rgb(246, 246, 246)` 为应用画布；表单与配置工作区透明；资源 Tabs 使用画布且无圆角、阴影或白卡外框；桌面动作栏全部为 `position: static`、画布底色，与字段/控件交叠数为 `0`；页面级横向溢出为 `0px`。原生 Input、Textarea、Select 和 Table 表面保留自身白底与边框。
>
> 指针点击后 `21/21` 无新增 outline、ring、halo、阴影或边框变化；真实 Tab 路径 `21/21` 有且仅有一个可见键盘焦点外框，焦点色对画布最低 `17.93:1`。当前 Tabs 选中态样本 `18/18` 悬停后文字和底色不漂移，最低 `17.93:1`；正文与状态文字共 `562` 个样本，最低 `5.414:1`。21 张默认态截图、21 张指针态截图和 21 张键盘态截图均完成独立视觉检查，未发现页级白卡、嵌套卡片、重复 Tabs、文字裁切/重叠或动作栏遮挡字段。
>
> 总体交付：**BLOCKED**。当前 worktree 同时存在本 change 与无关 active draft `liquid-glass-alert-notifications-v1`；本 change 尚未归档；subject 与唯一 `OpenSpec-Change: sync-latest-sltable-native-search` trailer 的 delivery commit 命中均为 `0`。独立 `govulncheck ./...` 仍命中 pinned Go `1.26.10` 的 `GO-2026-6859`，修复版本为 Go `1.26.11`。因此前端专项可以判定通过，但整体最新 Attempt 不能写为 `passed`。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current workflow branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; confirmed ancestor of tested `HEAD` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Current worktree active changes | `2`: `sync-latest-sltable-native-search`, unrelated active `liquid-glass-alert-notifications-v1` |
| Protected branches | `dev`, `test`, `main` each have `0` active OpenSpec changes and point at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` locally |
| Archive state | `61` archived changes are present |
| Expected archive | `openspec/changes/archive/2026-11-18-sync-latest-sltable-native-search`; absent |
| Current `HEAD` | `feat(web): use native SlTable data controls [shenlan-table-native-controls]`; its unique trailer is `OpenSpec-Change: shenlan-table-native-controls` |
| Delivery commit binding | `0` commits with subject containing `[sync-latest-sltable-native-search]`; `0` commits with unique `OpenSpec-Change: sync-latest-sltable-native-search` trailer |
| Planned delivery subject | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `4`, status `ready` |
| Design Freeze | Present in `design.md`; status `frozen`; affected Surface `web-workbench`; approved exceptions `none` |
| Motion baseline | Profile `signature`, intensity `restrained` |
| Browser | Microsoft Edge Chromium `157.0.4341.60`, headless, DPR `1`, browser zoom `100%`, landscape |
| Toolchain | Go `1.26.10`; Node `24.21.0`; pnpm `10.10.0`; OpenSpec `1.13.1` |

The unrelated `liquid-glass-alert-notifications-v1` draft was inspected only to establish binding state. It was not used as implementation input, was not included in the evaluation scope and was not modified.

### Environment And Commands

| Check | Independent result |
| --- | --- |
| API health | `GET http://127.0.0.1:8080/healthz` returned `200`; `status=ok`, database `ok`, artifacts `ok` |
| Web | `http://127.0.0.1:5173` returned `200`; all seven routed editor URLs returned HTTP `200` |
| API-backed editor seed state | Current local records for Task, Dataset, EvaluationTemplate, Solution, Plan and Schedule returned `404`/`410`; visual acceptance therefore used the repository's deterministic Playwright API fixtures while rendering the real Web application in Edge. This Attempt does not claim live resource-record persistence. |
| Routed-editor design regression | The focused `six resource editors retain field, slot and action geometry` group passed `3/3`; each test covered all seven routed editors, for `21/21` route/viewport combinations |
| Independent focus/state/geometry harness | A fresh temporary Playwright suite passed `21/21`, covering one scenario per route/viewport with real pointer input and real Tab traversal |
| Pointer/keyboard representative regression | The existing `pointer focus adds no frame while keyboard focus remains visible` regression passed `1/1` against the live Web server and Edge |
| OpenSpec | `openspec validate sync-latest-sltable-native-search --strict --no-interactive` reported the change is valid |
| Vulnerability scan | Independent `govulncheck ./...` found `GO-2026-6859` in `net/http@go1.26.10`, fixed in `go1.26.11`; call traces cover API, SDK, Runner, artifact and HTTP provider paths |

### Coverage Matrix

| Surface / route | Viewports | Independent result |
| --- | --- | --- |
| Task: `/tasks/text-classification` | `1280x720`, `1440x900`, `1920x1080` | **PASS 3/3** |
| Dataset: `/datasets/data-1` | Same three viewports | **PASS 3/3** |
| SolutionTemplate: `/solution-templates/openai-compatible-chat%401` | Same three viewports | **PASS 3/3** |
| EvaluationTemplate: `/evaluation-templates/classification-evaluation%401` | Same three viewports | **PASS 3/3** |
| Solution: `/solutions/sol-1` | Same three viewports | **PASS 3/3** |
| Plan: `/plans/plan-1` | Same three viewports | **PASS 3/3** |
| Schedule: `/schedules/schedule-1` | Same three viewports | **PASS 3/3** |
| Route structure | All `21` combinations | **PASS 21/21**: one routed workspace, one form, one page heading and `0` visible authoring dialog/sheet |
| Page and configuration surfaces | All `21` combinations | **PASS 21/21**: form transparent; configuration surfaces transparent with `0px` border, `0px` radius and no shadow |
| Resource/configuration Tabs | `12` combinations render resource Tabs | **PASS 12/12**: at most one resource Tabs owner; canvas background, `0px` radius and no shadow; no duplicate tab shell observed |
| Native control ownership | All `21` combinations, `48` native surface samples | **PASS**: Input, Textarea, Select and Table retain component-library surfaces |
| Desktop action row | All `21` combinations | **PASS 21/21**: `position: static`, canvas background and no field/control intersection |
| Text and label containment | All `21` combinations | **PASS**: field slots, button labels, Tabs content and visual inspection found no clipping or overlap |
| Page-level horizontal overflow | All `21` combinations | **PASS**: maximum `scrollWidth - clientWidth = 0px` |
| Pointer focus | All `21` combinations | **PASS 21/21** |
| Real keyboard Tab focus | All `21` combinations | **PASS 21/21** |
| Selected Tab hover state | `18` active-Tab samples | **PASS 18/18** |
| Text and state contrast | All `21` combinations, `562` samples | **PASS**: minimum `5.414:1` |
| OpenSpec strict validation | Target change | **PASS** |
| Change-Commit Binding | Active changes, archive and delivery trailers | **BLOCKED** |
| Repository security gate | Pinned Go `1.26.10` | **BLOCKED** by `GO-2026-6859` |

### Canvas, Component And Geometry Evidence

- All `21` scenarios resolved the application canvas as `rgb(246, 246, 246)`. `.sheet-form` background was `rgba(0, 0, 0, 0)` in every scenario, with `0px` radius, no border and `box-shadow: none`.
- The independent harness sampled `18` visible configuration workspaces/mode bars/panels. Every configuration surface was transparent with `0px` border, `0px` radius and no shadow. Dataset and Plan complex configuration states therefore no longer read as white cards nested inside another card.
- Resource Tabs appeared in `12/21` scenarios. Every visible Tabs root used the canvas background, `0px` radius and `box-shadow: none`; no duplicate resource Tabs owner, white Tab card or second frame was observed. Task, Dataset, Solution, Plan and the representative configuration editors retained their expected one-layer tab semantics.
- The harness sampled `48` native Input, Textarea, Select and Table surfaces. They retained non-transparent component-owned surfaces and native borders; project-level canvas blending did not flatten them into the page.
- All desktop action rows resolved to `position: static`, `background: rgb(246, 246, 246)`, `0px` radius and `box-shadow: none`. The intersection check between each action rectangle and every visible input, textarea and select surface returned `0` overlaps, including Schedule at `1280x720`.
- The focused conformance regression also passed field-content slots, one-layout button labels, Tabs label/icon containment, compact control radius/height and no-page-overflow checks at all three viewports. No text clipping, text overlap or page-level horizontal scroller was found in computed observations or visual review.

### Focus, State And Contrast Evidence

| Measurement | Observed value |
| --- | --- |
| Pointer scenarios | `21/21` remained in `html[data-input-modality="pointer"]` after activation and pointer exit |
| Pointer decoration delta | `0` added outline, ring, halo, shadow or border change across the target and its surface/ancestor chain |
| Keyboard entry | Real Tab traversal reached an editable field in `3` to `9` presses per scenario; no programmatic input focus was used to enter the field |
| Keyboard focus indicator | `21/21` had exactly one visible focus outline |
| Keyboard focus color | `rgb(10, 10, 10)` |
| Keyboard focus contrast | `17.93:1` against the `rgb(246, 246, 246)` canvas in every scenario |
| Active Tab hover samples | `18/18` kept identical foreground and background; no selected-state fade or second frame appeared |
| Active Tab contrast | Minimum `17.93:1` |
| Text/state contrast | `562` samples across seven routes and three viewports; minimum `5.414:1` |
| Page overflow | Maximum horizontal overflow `0px` |

The pointer screenshots show the native neutral control surface after click without a retained project focus ring. The keyboard screenshots show one continuous dark boundary around the editable input surface at every route and viewport. Active Tabs remain visibly selected while hovered, with stable black/white semantics.

### Visual And Regression Evidence

- Independent temporary default screenshot root: `C:\Users\yaolan\AppData\Local\Temp\acceptance\evidence\frontend-design-conformance-v1\`.
- Independent temporary pointer/keyboard root: `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-attempt23\focus-evidence\`.
- The run produced `21` default screenshots, `21` pointer-focus screenshots and `21` keyboard-focus screenshots. Three default contact sheets and three keyboard contact sheets were also created in the temporary directory for cross-viewport visual review.
- Fresh geometry logs are `editor-geometry-1280x720.json`, `editor-geometry-1440x900.json` and `editor-geometry-1920x1080.json` under the temporary frontend-design evidence `logs` directory.
- The independent focus/state/geometry records are `results-final.ndjson` under the temporary focus-evidence root, with one record per route/viewport.
- Original-resolution review included representative Task and Schedule pages plus all `21` combinations in contact sheets. The earlier white Tabs card and `1280x720` Schedule action-area overlap were absent.
- Existing repository evidence under `acceptance/evidence/assets/sync-latest-sltable-native-search/` was treated as context only and was not used as this Attempt's decisive proof.
- No product code, test, CSS, configuration, spec, design, task, acceptance registry/traceability or archive file was modified for this Attempt. The only repository write is this `verification.md` section.

### Remaining Blockers

- The worktree contains `2` active changes. The unrelated `liquid-glass-alert-notifications-v1` draft prevents a single-primary-change delivery state.
- `sync-latest-sltable-native-search` is not archived.
- No delivery commit contains the target change ID in its subject or unique `OpenSpec-Change` trailer. The current `HEAD` binds `shenlan-table-native-controls`.
- Independent `govulncheck ./...` confirms `GO-2026-6859` in pinned Go `1.26.10`, fixed in `go1.26.11`.

### Verdict

- 前端专项：**PASSED**。七个路由编辑页在三个必需桌面视口下均已融合浅灰应用画布，原生控件、桌面动作栏、焦点和关键状态未发现前端缺陷。
- 总体交付：**BLOCKED**。Archive、唯一 delivery-commit 绑定、single-active-change 状态和 Go 漏洞门禁仍未解决。
- Latest Attempt: **BLOCKED**。

## Attempt 22: Task 自动 ID 与键盘焦点修正独立验收

> Latest Attempt: **BLOCKED**。验收日期：2026-11-18，Asia/Shanghai。
>
> 前端专项：**PASSED**。使用真实 Edge Chromium、真实 Web 与真实 API 独立复测后，Task 创建页和既有 Task 修订页在 `zh-CN`/`en`、`1280x720`/`1440x900`/`1920x1080` 的 `12/12` 组合均不再暴露技术 ID。通过真实 Tab 路径进入 Task 名称输入框时，表面恰有一层 `2px solid rgb(23, 23, 23)` 焦点外框，对白底为 `17.93:1`；内部 input 没有第二圈 outline。鼠标点击并移开后，outline、ring、halo 均消失，边框与阴影恢复到 rest。真实 API 创建与修订请求均省略 `id`，服务端返回两个不同的 `task-<uuid>`，前端路由分别使用对应响应 ID。
>
> 总体交付：**BLOCKED**。当前 worktree 同时存在本 change 与无关 active draft `liquid-glass-alert-notifications-v1`；本 change 尚未归档，且不存在包含唯一 `OpenSpec-Change: sync-latest-sltable-native-search` trailer 的 delivery commit。独立 `govulncheck ./...` 还复现 pinned Go `1.26.10` 的 `GO-2026-6859`。因此前端专项可以判定通过，但不能把总体交付写为 `passed`。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current workflow branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; verified as ancestor of tested `HEAD` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Current worktree active changes | `2`: `sync-latest-sltable-native-search`, unrelated draft `liquid-glass-alert-notifications-v1` |
| Protected branches | `dev`, `test`, `main` each have `0` active OpenSpec changes; all three point at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` locally |
| Archive state | `57` archived changes are present. Recent archives include `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` and `2026-11-13-fix-sltable-control-surfaces` |
| Expected archive | `openspec/changes/archive/2026-11-18-sync-latest-sltable-native-search`; absent |
| Current `HEAD` | `feat(web): use native SlTable data controls [shenlan-table-native-controls]`; its only change trailer is `OpenSpec-Change: shenlan-table-native-controls` |
| Delivery commit binding | `0` commits with subject containing `[sync-latest-sltable-native-search]`; `0` commits with unique `OpenSpec-Change: sync-latest-sltable-native-search` trailer |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `4`, status `ready`, updated `2026-11-18` |
| Design Freeze | Present in `design.md`; status `frozen`; affected Surface `web-workbench`; approved exceptions `none` |
| Motion baseline | Profile `signature`, intensity `restrained`, coverage `web-workbench` |
| Browser | Microsoft Edge Chromium `157.0.4341.60`, headless, DPR `1`, browser zoom `100%`, landscape |
| Toolchain | Go `1.26.10`; Node `24.21.0`; pnpm `10.10.0` |

The unrelated `liquid-glass-alert-notifications-v1` draft was inspected only to establish binding state. It was not used as implementation input and was not modified.

### Environment And Commands

| Check | Independent result |
| --- | --- |
| API health | `GET http://127.0.0.1:8080/healthz` returned `200`; `status=ok`, database `ok`, artifacts `ok` |
| Web routes | `/tasks/new` and `/tasks/text-classification-formulas` both returned HTTP `200` |
| API route | `GET /api/v1/tasks?page_size=1` returned HTTP `200` |
| Focused Playwright | `pnpm --dir apps/web exec playwright test e2e/task-auto-id.spec.ts --reporter=line` passed `6/6` in `45.0s` against `http://127.0.0.1:5173` with the Edge executable; output was redirected to a temporary directory |
| Independent browser harness | Fresh script exercised `12/12` route/language/viewport combinations, `6/6` bilingual Task-catalog SlTable combinations and `2/2` live API mutations; final summary reports `0` failures |
| Task API test | `go test -v ./apps/api/server -run '^TestTaskAPIGeneratesMissingID$' -count=1` passed `omitted`, `blank` and `explicit` subtests |
| Contract/ID tests | `go test ./packages/contracts -run '^TestOpenAPIContainsRequiredPaths$' -count=1` passed; `go test ./packages/core/common -run '^TestNewKebabIDUsesLowercaseKebabParts$' -count=1` passed |
| OpenSpec | `openspec validate sync-latest-sltable-native-search --strict --no-interactive` reported the change is valid |
| Vulnerability scan | `govulncheck ./...` found `GO-2026-6859` in `net/http@go1.26.10`, fixed in `go1.26.11`; call traces cover multiple API, SDK, Runner and artifact paths |

The first independent lifecycle harness attempt waited on an incorrect Chinese button-name assumption. It produced no product failure and was discarded; the final run below locates the visible final-action button directly and passed end to end.

### Coverage Matrix

| Surface / concern | Coverage | Result |
| --- | --- | --- |
| `web-workbench` Task create form | `/tasks/new`; `zh-CN`/`en`; `1280x720`, `1440x900`, `1920x1080` | **PASS 6/6**: no ID control/copy; one editor, form, page title and action area; no authoring Sheet; no page overflow |
| `web-workbench` Task revision form | `/tasks/text-classification-formulas`; same languages/viewports | **PASS 6/6**: same integrity and containment result |
| Keyboard focus | Real Tab traversal to Task name on all `12` route/language/viewport combinations | **PASS 12/12**: one visible outer focus indicator |
| Pointer focus cleanup | Real click, pointer exit and transition settle on all `12` combinations | **PASS 12/12**: no residual outline, ring, halo or changed shadow/border |
| Route layout and ownership | DOM/geometry plus visual inspection on all `12` combinations | **PASS 12/12** |
| Native `SlTable` catalog | `/tasks`; `zh-CN`/`en`; three viewports | **PASS 6/6**: one native table root, one native search owner, seven settled rows, no native select and no page overflow |
| Live create | Real `/tasks/new` to `POST /api/v1/tasks` | **PASS 1/1**: request omitted `id`; `201`; route used returned ID |
| Live revision | Real returned Task route to another `POST /api/v1/tasks` | **PASS 1/1**: request omitted `id`; different `201` ID; route used second returned ID |
| Platform/API contract | Delta spec, implementation, OpenAPI and focused Go tests | **PASS** |
| Change-Commit Binding | Worktree active changes, archive and commit trailers | **BLOCKED** |
| Repository security gate | Pinned Go `1.26.10` | **BLOCKED** by `GO-2026-6859` |

### ID Input Absence And Page Integrity

- All four forbidden labels, `唯一 ID`, `Unique ID`, `资源标识（高级）` and `Resource identifier (advanced)`, were absent from visible body text in `12/12` page/language/viewport combinations.
- Input, textarea, select, editable and textbox/combobox control attributes were scanned for accessible label, name, placeholder, title, id and associated labels. Matching visible controls: `0/12`; matching control-attribute records: `0/12`.
- Every checked page reported exactly one visible `.resource-editor-workspace`, one `.resource-edit-form`, one page heading and one `.sheet-actions` action area. Visible authoring Sheet count was `0`; duplicate visible action labels were `0`.
- Every checked page reported `documentElement.scrollWidth - clientWidth = 0`. No page-level horizontal scroller or clipped right-side control was observed.
- Task authoring routes do not render a business table in the inspected `基本信息` step. The representative Task catalog was therefore checked separately: each of six language/viewport combinations had exactly one visible native `SlTable` root, one native `[data-slot="table-search"]`/search-field owner, `0` visible native `select` elements, `0` duplicate visible search inputs and `0` page overflow.
- After the native row-entrance transition settled, all seven visible table rows had `opacity: 1`. Visual review found the native toolbar, search/filter controls, sortable headers, row separators, selection checkboxes and table frame intact, with no duplicate project search or page-level table frame.

### Keyboard Focus And Pointer Cleanup

| Measurement | Observed value |
| --- | --- |
| Real keyboard path | `11` actual Tab presses reached the Task name input in every scenario; no programmatic `focus()` was used to enter it |
| Input modality | `html[data-input-modality="keyboard"]` |
| Focus surface outline | `2px solid rgb(23, 23, 23)` |
| Outline offset | `0px` |
| Focus-to-background contrast | `17.93:1` on the resolved white input surface |
| Focus decoration count | `1` visible outline across the `.sl-compat-field` / input-surface / inner-control chain |
| Inner input control | `outline-style: none`; `box-shadow: none` |
| Pointer mode | `html[data-input-modality="pointer"]` |
| Pointer outline/ring/halo | Effective `outline-style: none`; focus decoration count `0` |
| Pointer cleanup | Border and box-shadow exactly matched the previously sampled rest state after pointer exit; focus remained on the Task name input |

The six creation and six revision screenshots confirm the same result in Chinese and English at all required desktop widths. The keyboard frame is one continuous dark boundary around the outer input surface; the pointer state returns to the single native neutral border.

### Live Payload, API Response And Routing

| Transaction | Request body | Response | Resulting route |
| --- | --- | --- | --- |
| Create Task | Keys: `asset_schema`, `input_schema`, `labels`, `name`, `output_schema`, `reference_schema`, `task_kind`, `version`; no `id` | `201`, `task-67bafd42-6c09-41f7-bbeb-df50df8c307d` | `/tasks/task-67bafd42-6c09-41f7-bbeb-df50df8c307d` |
| Save Task revision | Same key set; no `id` | `201`, `task-081fa512-aa65-4b4d-80cb-fff37bef30bd` | `/tasks/task-081fa512-aa65-4b4d-80cb-fff37bef30bd` |

- Both response IDs matched `task-<uuid>`, differed from each other, and were used verbatim by the frontend route after the API response.
- The two local Task records are disposable test data. They are database state, not repository changes.

### Platform Delta And Implementation Coverage

- `specs/platform-api/spec.md` explicitly adds `Task IDs can be generated by the server`: omitted or blank IDs generate `task-<uuid>`, explicit valid IDs remain accepted for imports/automation, Web create and revision omit `id`, and successful routing uses the returned ID.
- `apps/api/server/resources.go` trims the submitted ID and calls `common.NewKebabID("task")` when it is blank. `apps/api/server/tasks_test.go` covers omitted, blank and explicit `explicit-task`.
- `packages/contracts/openapi.yaml` exposes `TaskCreate.id` as optional; `TaskCreate.required` excludes `id`. `packages/contracts/contracts_test.go` independently fails the build if `id` becomes required.
- `apps/web/src/pages/TasksPage.tsx` builds create and revision payloads without `id`; both success paths navigate with `task.id` returned by the API.
- The platform delta, frontend regression delta, Design Freeze, focused tests and live browser behavior now agree on the same identity contract. Attempt 21's platform-delta gap is resolved.

### Evidence

- Independent temporary evidence root: `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-attempt22\evidence\`.
- Aggregate computed evidence: `summary.json` contains all `12` Task form scenarios, `6` catalog scenarios, browser version, payload keys, response IDs, routes and a zero-length failure array.
- Fresh page evidence pattern: `{zh-CN|en}-{1280x720|1440x900|1920x1080}-{create|edit}-{keyboard-focus|pointer}.png`; matching `*-field.png` files isolate the focus surface.
- Fresh catalog evidence pattern: `{zh-CN|en}-{1280x720|1440x900|1920x1080}-catalog.png`.
- Live lifecycle evidence: `live-created.png` and `live-revision.png`. These and all screenshots above were visually inspected and were stored only in the system temporary directory.
- Existing files under `acceptance/evidence/assets/sync-latest-sltable-native-search/` were treated as context, not as this Attempt's independent proof.

### Remaining Blockers

- The worktree contains `2` active changes. The unrelated `liquid-glass-alert-notifications-v1` draft prevents a single-primary-change Apply/acceptance state.
- `sync-latest-sltable-native-search` is not archived.
- No unique delivery commit exists for this change; there is no matching subject and no matching `OpenSpec-Change` trailer. The current `HEAD` binds `shenlan-table-native-controls`.
- `govulncheck ./...` independently confirms `GO-2026-6859` in pinned Go `1.26.10`, fixed in `1.26.11`.

### Verdict

- Frontend专项：**PASSED**. The requested Task ID removal, returned-ID routing, single-layer keyboard focus and pointer cleanup are independently reproducible at every required language/viewport combination; no in-scope frontend regression was found.
- 总体交付：**BLOCKED**. Archive, unique delivery-commit binding, single-active-change state and the Go vulnerability gate remain unresolved.
- Latest Attempt: **BLOCKED**.

## Attempt 21: Task 自动生成 ID 最终独立验收

> Latest Attempt: **BLOCKED**。验收日期：2026-11-18，Asia/Shanghai。
>
> 前端专项：**FAIL**。Task 创建与修订页的自动 ID 功能本身通过：真实 Edge Chromium 在中文和英文的 `1280x720`、`1440x900`、`1920x1080` 下均未出现 `唯一 ID`、`Unique ID` 或 `资源标识（高级）`；12/12 个页面/视口组合均只有一个编辑器壳、一个表单、一个页面标题、一组动作，且无页面级横向溢出。真实 API-backed 创建和修订请求均省略 `id`，两次 `201` 响应分别返回不同的 `task-<uuid>`，导航分别使用返回 ID。
>
> 但前端专项仍不能判定通过：键盘 Tab 聚焦 Task 名称输入框时，`input-surface` 的前后边框实际均为 `rgb(208, 208, 208)`，状态变化为 `1:1`；焦点状态下 `outline-style: none` 且没有新增 `box-shadow`。该输入没有清楚可见的键盘焦点指示，不满足 Design Contract 要求的至少 `3:1` essential non-text contrast。指针聚焦后移开指针时没有残留 outline、ring 或额外 halo，这一部分通过。
>
> 总体仍为 **BLOCKED**。当前 worktree 有 2 个 active changes，本 change 尚未归档，也没有唯一 delivery commit；同时 pinned Go `1.26.10` 被 `GO-2026-6859` 命中。OpenSpec 的 `platform-api` delta 还缺少 Task ID 生成要求，Task 行为目前只由 frontend-regression delta、Design Freeze 和 verification plan 承载。未发现可把该 Attempt 写为 `passed` 的证据。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current workflow branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; confirmed ancestor of tested `HEAD` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Current worktree active changes | `2`: `sync-latest-sltable-native-search`, unrelated draft `liquid-glass-alert-notifications-v1` |
| Protected branches | `dev`, `test`, `main` each expose only `archive`; each has `0` active OpenSpec changes |
| Expected archive | `openspec/changes/archive/2026-11-18-sync-latest-sltable-native-search`; absent |
| Delivery commit | Absent; planned subject hits `0`, unique `OpenSpec-Change: sync-latest-sltable-native-search` trailer hits `0` |
| Planned delivery commit | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `4`, status `ready` |
| Design Freeze | Present in `design.md`; affected Surface `web-workbench`; approved exceptions none |
| Component owner | Local `@shenlan/ui@0.1.0-alpha.0`, source commit `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d` |
| Browser | Microsoft Edge Chromium `157.0.4341.60`, headless, DPR `1`, browser zoom `100%`, landscape |
| Toolchain | Go `1.26.10`; Node `24.21.0` |
| Motion | Profile `signature`, intensity `restrained`, coverage `web-workbench` |

### Scope And Isolation

- Selected primary change: `sync-latest-sltable-native-search`.
- The unrelated active draft `liquid-glass-alert-notifications-v1` was inspected only as binding-state evidence and was not used as an implementation input.
- Product code, tests, configuration, specs, design, tasks, registry, traceability and archived changes remained read-only.
- The only repository write in this Attempt is this top `verification.md` section.
- Fresh exact-viewport screenshots were created only in the system temporary directory for visual inspection and were not added to the repository. Existing committed/untracked evidence was read without modification.
- The live lifecycle test created two local Task revisions through the real API. This is test data in the local database, not a repository change.

### Environment

| Service | Result |
| --- | --- |
| Web | `http://127.0.0.1:5173`; route HTTP `200` |
| API | `http://127.0.0.1:8080`; final `GET /healthz` returned status `ok`, database `ok`, artifacts `ok` |
| PostgreSQL / Redis / MinIO | `solutionbench-postgres-1`, `solutionbench-redis-1` and `solutionbench-minio-1` shown up and healthy at the final check |
| Initial transient state | Before dependencies became ready, `/healthz` and `/api/v1/tasks?page_size=1` timed out while the API log recorded refused PostgreSQL/Redis connections. All decisive live checks below were rerun after final health returned `ok`. |

### Coverage Matrix

| Surface | Route / interaction | Language and viewport | Independent result |
| --- | --- | --- | --- |
| `web-workbench` | `/tasks/new`; create shell and fields | `zh-CN`, `en`; `1280x720`, `1440x900`, `1920x1080` | **PASS**: 6/6; zero ID controls, one workspace/editor/form/title, no duplicate action, no page overflow |
| `web-workbench` | `/tasks/text-classification-formulas`; revision shell and fields | `zh-CN`, `en`; `1280x720`, `1440x900`, `1920x1080` | **PASS**: 6/6; zero ID controls, one workspace/editor/form/title, no duplicate action, no page overflow |
| `web-workbench` | Live create then revision through real API | `zh-CN`; `1440x900` | **PASS**: both payloads omit `id`; two distinct `task-<uuid>` responses; both routes equal returned IDs |
| API | Omitted, blank and explicit Task ID | Local Go API test | **PASS**: omitted and blank generate `task-<uuid>`; explicit `explicit-task` is preserved |
| `web-workbench` | Pointer focus | Task name input | **PASS**: after pointer leaves, border returns to rest, outline remains `none`, extra hover shadow clears |
| `web-workbench` | Keyboard Tab focus | Task name input | **FAIL**: rest and keyboard-focus borders both resolve to `rgb(208, 208, 208)`; no outline or shadow; focus indication is not visibly distinct and misses `3:1` |
| `web-workbench` | Text, selected and disabled state contrast | Task create/revision | **PASS**: title `16.59:1`, labels/input text/placeholder `19.8:1`, primary action `5.41:1`, selected `配置` tab `17.93:1`, disabled revision action `5.41:1` |
| OpenSpec platform API contract | `POST /api/v1/tasks` omitted/blank/explicit ID | Text audit | **FAIL/GAP**: `specs/platform-api/spec.md` covers SolutionTemplate IDs only; it has no Task ID requirement or scenarios |
| Change-Commit Binding | Archive and delivery | Git audit | **BLOCKED**: 2 active changes, target unarchived, 0 delivery commits and 0 unique change trailers |
| Repository security gate | `govulncheck ./...` | Go `1.26.10` | **BLOCKED**: `GO-2026-6859`, fixed in Go `1.26.11` |

### Requirement And Scenario Coverage

| Requirement / scenario | Result |
| --- | --- |
| Task create and edit forms do not expose technical ID | **PASS**: four forbidden labels absent across 12/12 live route/language/viewport checks; zero matching ID inputs |
| Web create and revision payloads omit `id` | **PASS**: live request bodies contained no `id`; focused Playwright regression also passed `6/6` |
| Missing and blank API IDs generate `task-<uuid>` | **PASS**: `TestTaskAPIGeneratesMissingID/omitted` and `/blank` passed |
| Explicit API ID remains compatible | **PASS**: `TestTaskAPIGeneratesMissingID/explicit` preserved `explicit-task` |
| Every revision receives a different generated ID | **PASS**: live create returned `task-22c44527-335c-48b5-a2d5-4e2cd7676ee0`; revision returned `task-31870d06-1598-4c0b-a18c-985a8c0bcd2b` |
| Navigation uses the ID returned by the API | **PASS**: final routes were exactly `/tasks/<created-id>` and `/tasks/<revision-id>` |
| Task forms preserve visual hierarchy and one owner | **PASS**: same-row labels and control tops aligned with `0px` top delta; no duplicate shell, heading or action |
| Page remains horizontally contained | **PASS**: 12/12 pages had `scrollWidth === innerWidth`; no overflow offender was found |
| Pointer focus adds no focus decoration | **PASS** on the Task name input after the pointer leaves the control |
| Keyboard focus remains clearly visible at `3:1` | **FAIL** on the Task name input: border remains `rgb(208, 208, 208)`; outline is `none`; no shadow is added |
| Platform API delta defines Task ID generation | **FAIL/GAP**: behavior is implemented and tested, but the `platform-api` delta does not state the Task requirement |

### Visual And State Checks

- Exact viewport screenshots were visually inspected for both languages, both routes and all three required viewports. The Task form remains a single routed workspace, with one breadcrumb terminator, one page heading, one `基本信息` step surface and one action bar.
- `名称` / `Name` and `版本` / `Version` share the same label top and control top on each row. No label/control overlap was measured. The controls remain visually contained at all three widths.
- The action area contains one cancel action, one previous action and exactly one create or revision primary action. No duplicate button label was observed.
- No page-level horizontal scroller or clipped right-edge control was observed. At `1920x1080` the editor remains on the contract's constrained left-aligned reading axis rather than stretching controls across the viewport.
- Text and business-state contrast sampling passed. The keyboard-focus defect is isolated to the input focus boundary and is sufficient to fail the focus requirement even though color/state text contrast otherwise passes.
- The selected `配置` tab uses white text on `rgb(23, 23, 23)` at `17.93:1`. The clean revision action is visibly disabled with `rgb(99, 99, 99)` on `rgb(243, 243, 243)` at `5.41:1`.

### Evidence And Commands

- Source behavior:
  - `apps/web/src/pages/TasksPage.tsx`: create and revision payloads omit `id`; navigation uses the returned `task.id`.
  - `apps/api/server/resources.go`: omitted or blank Task ID calls the shared kebab ID generator; explicit IDs remain accepted.
  - `packages/contracts/openapi.yaml`: Task create `id` is optional.
- Focused automated checks:
  - `go test -v ./apps/api/server -run '^TestTaskAPIGeneratesMissingID$' -count=1`: passed omitted, blank and explicit subtests.
  - `go test ./packages/contracts -run '^TestOpenAPIContainsRequiredPaths$' -count=1`: passed.
  - `go test ./packages/core/common -run '^TestNewKebabIDUsesLowercaseKebabParts$' -count=1`: passed.
  - `vitest run src/App.test.tsx`: `7/7` passed.
  - Edge Playwright `task-auto-id.spec.ts`: `6/6` passed in `25.1s`; both writes omit `id`, generated IDs differ and routes use returned IDs.
  - `openspec validate sync-latest-sltable-native-search --strict --no-interactive`: passed.
  - `govulncheck ./...`: exit `1`; called vulnerability `GO-2026-6859` in `net/http@go1.26.10`.
- Fresh live verification:
  - `12/12` exact route/language/viewport structural checks passed.
  - `12/12` action checks found exactly one expected action and no duplicate labels.
  - Live create/revision returned HTTP `201` twice and navigated to the two API-returned IDs.
  - The keyboard-focus audit found `surfaceBorderRgb: [208, 208, 208]` in both rest and keyboard focus, `outline-style: none`, and no focus shadow.
- Existing evidence:
  - `acceptance/evidence/assets/sync-latest-sltable-native-search/task-auto-id/` contains bilingual create/edit captures and write JSON.
  - `acceptance/evidence/assets/sync-latest-sltable-native-search/live-task-auto-id/live-task-auto-id.json` records zero ID inputs, zero advanced-ID text, one editor and no overflow on both live routes.
  - Evidence-dimension audit: `zh-CN-1280-create.png` is actually `1280x900`, `en-1920-edit.png` is `1920x900`, and `live-task-auto-id/zh-CN-edit-1440.png` is a `1440x1972` full-page capture. Filenames therefore do not prove exact `1280x720` or `1920x1080` coverage. Attempt 21's fresh exact-viewport runtime checks and screenshots fill that verification gap without adding repository files.

### Remaining Blockers

1. **Frontend acceptance:** the Task name input has no distinct keyboard focus indicator and misses the contract's `3:1` essential non-text minimum.
2. **OpenSpec contract coverage:** the `platform-api` delta does not contain the Task omitted/blank/explicit-ID requirement, even though implementation and focused tests exist.
3. **Change topology:** the worktree contains two active changes, including the unrelated draft.
4. **Archive and delivery:** the expected archive is absent; the unique delivery commit and required trailer do not exist.
5. **Security gate:** pinned Go `1.26.10` remains affected by `GO-2026-6859`; the fixed `1.26.11` toolchain change is outside this read-only acceptance scope.

### Verdict

- **Task auto-ID functional scope:** **PASS**.
- **Frontend specialization:** **FAIL** because keyboard focus on the Task name input is not clearly visible.
- **Overall acceptance and delivery:** **BLOCKED**.
- This Attempt does not mark the change accepted, archived, committed or release-ready.

## Attempt 20: 紧凑路由编辑器修正独立验收

> Latest Attempt: **BLOCKED**。验收日期：2026-11-18，Asia/Shanghai。
>
> 前端专项：**FAIL**。真实 Microsoft Edge Chromium 在 `712x550` 确认滚动后的 sticky toolbar、compact breadcrumb、最少 `24px` workspace inset、sticky `配置` / `关联资源` Tabs、指针选择、键盘选择及页面级横向包含均通过；`621px`、`712px`、`860px` 也均保持 `58px` sticky Tabs 和 `0px` page overflow。
>
> 但紧凑首屏存在可复现的视觉重叠：粘性 `.sheet-actions` 从 `y=479` 开始并覆盖至视口底部，而“任务类型”字段从 `y=479.609` 延伸到 `y=541.156`，其 select 从 `y=505.156` 延伸到 `y=541.156`。在 `621x550`、`712x550`、`860x550` 均观察到字段、标签和选择器绘制在动作栏区域，截图中“任务类型”和“文本分类”与“取消”等动作交错。该结果违反本次范围中“无视觉重叠/重复瑕疵”的要求，不能判定前端通过。
>
> 总体仍为 **BLOCKED**：当前 worktree 按任务约束和 verification-plan 记录为 2 个 active change，本 change 尚未归档，也没有唯一 delivery commit。即使忽略该结构阻塞，本次前端专项也因上述重叠为 **FAIL**。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current workflow branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; confirmed ancestor of tested `HEAD` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Current worktree active changes | `2`: `sync-latest-sltable-native-search`, unrelated draft `liquid-glass-alert-notifications-v1` |
| Same-branch archived changes | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls`, `2026-11-13-fix-sltable-control-surfaces` |
| Protected branches | `dev`, `test`, `main` each have `0` active OpenSpec changes |
| Archive timing | `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search` is absent |
| Delivery commit | Absent; planned subject hits `0`, unique `OpenSpec-Change: sync-latest-sltable-native-search` trailer hits `0` |
| Planned delivery commit | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `4`, status `ready` |
| Design Freeze | Present in `design.md`; affected Surface `web-workbench`; approved exceptions none |
| Component library | Local `@shenlan/ui@0.1.0-alpha.0`, source commit `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d` |
| Browser | Microsoft Edge Chromium `157.0.4341.60`, headless, DPR `1`, browser zoom `100%`, landscape |
| Services | API `/healthz`: status `ok`, database `ok`, artifacts `ok`; Web route HTTP `200` |
| Motion | Profile `signature`, intensity `restrained`, coverage `web-workbench`; compact sticky tabs used reduced-motion parity |

### Scope And Isolation

- Reproduction route: `http://127.0.0.1:5173/tasks/text-classification-formulas`.
- Fixture route: `/tasks/text-classification` through the existing `shenlan-ui-regressions.spec.ts` compact-editor case.
- Checked `621x550`, `712x550`, `860x550`, `1280x720`, `1440x900`, `1920x1080`.
- Product code, tests, specs, tasks, design contract, registry, traceability and the unrelated draft were read-only.
- The only repository write in this Attempt is this top `verification.md` section. Screenshots were persisted outside the repository under `C:/Users/yaolan/AppData/Local/Temp/solutionbench-independent-compact-editor-20261118/`.

### Implementation Review

- `apps/web/src/theme.css` uses `.app-main { overflow-x: clip; }`, which avoids creating the prior competing horizontal scroll container.
- The `621px` through `860px` rule keeps `.toolbar-breadcrumb` visible and sets workspace inline padding with a `24px` minimum.
- `.resource-editor-tabs` is sticky at `64px` on desktop and `58px` below `860px`, with an opaque surface and lower z-index than the fixed application toolbar.
- `apps/web/e2e/shenlan-ui-regressions.spec.ts` contains the new `712x550` fixture regression and it passed.
- The regression verifies initial side inset, scroll to `300px`, toolbar sticky top, breadcrumb link visibility, sticky Tabs geometry, pointer selection and page overflow. It does not exercise keyboard selection or the sticky form-action collision found below.
- The delta spec scenario `Keep compact routed editors usable while scrolling` and the Design Freeze compact routed-editor rules match the requested behavior. The verification-plan row exists but remains `pending`, as expected before independent acceptance.

### Surface Coverage

| Surface / scenario | Viewport | Independent observation | Result |
| --- | --- | --- | --- |
| Toolbar sticky after scroll | `712x550` | At `scrollY=300`, `.app-toolbar` remained `position: sticky` at `y=0`, height `58px` | Pass |
| Compact breadcrumb | `712x550` | Visible in toolbar; rect `x=72`, `y=19.094`, `width=481.953`, `height=18.797`; `/overview` and `/tasks` links present; current label `编辑 Task` | Pass |
| Workspace inset | `712x550` | `padding-left = padding-right = 28.48px` | Pass |
| Sticky edit-mode Tabs | `712x550` | At `scrollY=300`, tabs rect `x=28.469`, `y=58`, `width=655.062`, `height=57.75`; `position: sticky`, CSS `top: 58px` | Pass |
| Tabs remain hit-testable | `712x550` | Center hit tests returned `配置` and `关联资源`; `elementFromPoint` hit each corresponding tab | Pass |
| Pointer tab selection | `712x550` | Pointer click selected `关联资源`; modality `pointer`; selected state switched to `1/1`; outline `none` | Pass |
| Keyboard tab selection | `712x550` | `配置` reached as the 8th Tab stop; `ArrowRight` selected/focused `关联资源`; `ArrowLeft` selected/focused `配置`; keyboard outline `2px solid rgb(23,23,23)` | Pass |
| Page containing | All six viewports | Document, body, `.app-main` and workspace horizontal overflow all `0px` | Pass |
| Duplicate editors/dialogs | All four routed-editor viewports | Exactly `1` editor, `1` page heading, `1` Tabs container and `0` visible dialogs | Pass |
| Text contrast | Compact route | `26` visible text samples; minimum `5.559:1`; `0` samples below `4.5:1` | Pass |
| Reduced motion | `712x550` | Media matched; toolbar `y=0`; Tabs `y=58`; tab transition/animation durations `1e-05s`; final Tabs immediately visible | Pass |
| Sticky form action bar | `621x550`, `712x550`, `860x550` | Bar starts at `y=479`; “任务类型” field starts at `y=479.609`; select starts at `y=505.156`; field and control intersect the bar | **Fail** |
| Compact visual integrity | `712x550` screenshot | “任务类型” / “文本分类” and action labels visibly interleave in the same footer band; not an opaque non-overlapping action area | **Fail** |

### Key Measurements

| Viewport | Toolbar after scroll | Breadcrumb parent | Workspace inline inset | Tabs after scroll | Page overflow | Action-bar collision |
| --- | --- | --- | ---: | --- | ---: | --- |
| `621x550` | `y=0`, height `58px` | Visible, `/tasks` | `24.84px` | `y=58`, height `57.75px` | `0px` | Field `384x61.55`, select `384x36` intersect footer |
| `712x550` | `y=0`, height `58px` | Visible, `/tasks` | `28.48px` | `y=58`, height `57.75px` | `0px` | Field `384x61.55`, select `384x36` intersect footer |
| `860x550` | `y=0`, height `58px` | Visible, `/tasks` | `32px` | `y=58`, height `57.75px` | `0px` | Field `384x61.55`, select `384x36` intersect footer |

The compact sticky footer was measured at `.sheet-actions = x:28.469, y:479, width:655.062, height:71, z-index:3`. The “任务类型” field was `x:28.469, y:479.609, width:384, height:61.547`, and its select was `x:28.469, y:505.156, width:384, height:36`. At sampled points such as `(45,520)` and `(300,520)`, the hit target was the select trigger rather than the action bar.

| Desktop viewport | Toolbar top | Workspace inline inset | Tabs rect top | Page overflow | Editor / heading / dialog | Pointer and keyboard selection |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| `1280x720` | `0px` | `51.2px` | `161.75px` | `0px` | `1 / 1 / 0` | Pass |
| `1440x900` | `0px` | `57.6px` | `161.75px` | `0px` | `1 / 1 / 0` | Pass |
| `1920x1080` | `0px` | `64px` | `161.75px` | `0px` | `1 / 1 / 0` | Pass |

### Commands And Results

```powershell
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$env:PLAYWRIGHT_WORKERS='1'
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test `
  e2e/shenlan-ui-regressions.spec.ts `
  --grep "compact routed editors keep spacing" --reporter=line
```

Result: `1 passed (3.0s)`. The fixture route `/tasks/text-classification` passed the current automated compact-editor assertions.

```powershell
@'
import { chromium } from '@playwright/test';
// Inline live-stack Edge geometry, pointer/keyboard selection, contrast and overflow audit.
'@ | & 'D:\Devtools\node\node.exe' --input-type=module -
```

Result: compact sticky navigation and keyboard selection passed; all three compact widths reproduced the footer/field collision; required desktop viewports retained one editor and zero page overflow.

```powershell
@'
import { chromium } from '@playwright/test';
// Inline reduced-motion audit at 712x550.
'@ | & 'D:\Devtools\node\node.exe' --input-type=module -
```

Result: reduced-motion media matched, Tabs and toolbar settled immediately, both edit-mode Tabs remained visible and page overflow was `0px`.

```powershell
git diff --check -- apps/web/src/theme.css apps/web/e2e/shenlan-ui-regressions.spec.ts `
  openspec/changes/sync-latest-sltable-native-search/specs/frontend-regression-guardrails/spec.md `
  openspec/changes/sync-latest-sltable-native-search/design.md `
  openspec/changes/sync-latest-sltable-native-search/verification-plan.md
```

Result: exit code `0`; no whitespace errors reported.

### Evidence

Persistent screenshots outside the repository:

- `C:/Users/yaolan/AppData/Local/Temp/solutionbench-independent-compact-editor-20261118/task-compact-712x550-zh-top.png`
- `C:/Users/yaolan/AppData/Local/Temp/solutionbench-independent-compact-editor-20261118/task-compact-712x550-zh-scrolled.png`
- `C:/Users/yaolan/AppData/Local/Temp/solutionbench-independent-compact-editor-20261118/task-compact-712x550-overlap-probe-2x.png`
- `C:/Users/yaolan/AppData/Local/Temp/solutionbench-independent-compact-editor-20261118/task-desktop-1280x720-zh.png`
- `C:/Users/yaolan/AppData/Local/Temp/solutionbench-independent-compact-editor-20261118/task-desktop-1440x900-zh.png`
- `C:/Users/yaolan/AppData/Local/Temp/solutionbench-independent-compact-editor-20261118/task-desktop-1920x1080-zh.png`

### Residual Issues

| Item | Status | Detail |
| --- | --- | --- |
| Sticky form-action overlap | **Fail** | Reproduced at every tested width in `621px` through `860px`; action bar and form field share the same visual band. |
| Regression coverage | Gap | The new test covers pointer selection and sticky geometry but not keyboard selection or action-bar collision. |
| Task checklist state | Planning inconsistency | `tasks.md` items `24.2` through `24.4` remain unchecked although the implementation and regression test are present. This was read-only and not modified. |
| Contract summary | Documentation discrepancy | `AGENTS.md` summary still names contract version `3`, while the actual contract and Design Freeze are version `4`. |
| Change structure | Blocked | Two active/draft changes exist, this change is unarchived and no unique delivery commit exists. |

### Verdict

`Attempt 20 frontend verdict: FAIL`

`Attempt 20 overall verdict: BLOCKED`

不能建议合并：先修复紧凑首屏的 sticky action bar 与表单字段重叠，并补充对应的浏览器回归，再重新执行独立验收和 Change-Commit Binding 检查。

## Attempt 19: 路由化资源编辑器全资源族独立最终验收

> Latest Attempt: **BLOCKED**。复验日期：2026-11-18，Asia/Shanghai。
>
> 前端专项通过。真实 Microsoft Edge Chromium 在 `1280x720`、`1440x900`、`1920x1080` 下确认：Task、Dataset、Solution、BenchmarkPlan、Schedule、SolutionTemplate、EvaluationTemplate 的表格主项均跳转到路由化编辑页；七类创建页和两处模板导入页均为路由页面；全部编辑/创建/导入页没有可见作者 Sheet。16 条路由的 `/overview` 与目录父级面包屑均存在且可点击，浏览器 Back 和 Forward 可恢复编辑页与目录页。
>
> Run 详情和 Case 结果证据继续由只读右侧 Sheet 承载。EvaluationTemplate 指标编辑表格在 6/6 中英/视口组合中保持单行、中心线一致且无整页横向溢出；Tabs 的图标与文字均不相交；指针点击不新增焦点装饰，键盘导航保留可见焦点；32/32 中英路由、610 个文字样本均通过 4.5:1 对比度检查，最低为 `5.559:1`。
>
> 不能给出整体 `passed`：当前 worktree 同时存在 `sync-latest-sltable-native-search` 与无关 draft `liquid-glass-alert-notifications-v1` 两个 active change；本 change 尚未归档，且不存在包含唯一 `OpenSpec-Change: sync-latest-sltable-native-search` trailer 的 delivery commit。按 Change-Commit Binding，Latest Attempt 必须为 **BLOCKED**。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current workflow branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; confirmed ancestor of tested `HEAD` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Current worktree active changes | `2`: `sync-latest-sltable-native-search`, `liquid-glass-alert-notifications-v1` |
| Input isolation | `liquid-glass-alert-notifications-v1` was not used as acceptance input and was not modified |
| Protected branches | `dev`, `test` and `main` each have `0` active OpenSpec changes |
| Archive timing | Not archived; `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search` is absent |
| Delivery commit | Absent; planned subject hits `0`, unique `OpenSpec-Change: sync-latest-sltable-native-search` trailer hits `0` |
| Planned delivery commit | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Planned binding | One archived delivery commit containing implementation, canonical specs, verification plan/report and exactly one matching `OpenSpec-Change:` trailer |
| Design contract | `openspec/context/frontend-design.contract.yaml`, actual version `4`, status `ready` |
| Design Freeze | Version `4`, frozen, approved exceptions: none |
| Component library | Local `@shenlan/ui@0.1.0-alpha.0`, source commit `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d` |
| Surface | `web-workbench`, desktop browser, landscape, mouse and keyboard |
| Browser | Microsoft Edge Chromium `157.0.4341.60`, headless, DPR `1`, browser zoom `100%` |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Services | API `/healthz`: status `ok`, database `ok`, artifacts `ok`; Web `/tasks`: HTTP `200` |
| Motion | Profile `signature`, intensity `restrained`; reduced-motion parity independently exercised |

### Scope And Isolation

- Coverage includes all seven resource families for catalog row navigation and routed editing, all seven create routes, the two existing template import routes, breadcrumb history, read-only Run/Case evidence Sheets, metric editor table geometry, visible Tabs geometry, focus modality, contrast, overflow, duplicate editor surfaces and reduced motion.
- Browser API writes were not performed. The deterministic Schedule row fixture was injected only in the browser process because the live Schedule collection is empty; Schedule editor navigation and rendering then used that browser fixture plus the live Plan data.
- Product code, configuration, specs, tasks, archive, registry, traceability, tests and active draft files were read-only.
- The only repository write in this Attempt is this top `verification.md` section. Because the user restricted writes to that file, no screenshot, video, JSON or temporary harness artifact was persisted in the repository or an external evidence directory.

### Surface Coverage

| Surface / scenario | Viewports and language | Independent observation | Result |
| --- | --- | --- | --- |
| Seven catalog rows open routed editors | `1440x900`, `zh-CN` | 7/7 primary row actions opened their routed edit URL and page editor; no author Dialog appeared | Pass |
| Seven create and two template import actions | `1440x900`, `zh-CN` | 7/7 create actions and 2/2 import actions reached `/new` or `/import`; each rendered one routed editor | Pass |
| Routed editor page containment | All three required viewports, `zh-CN` | 48/48 checks rendered exactly one page heading/editor, zero visible author Dialog/detail Drawer/catalog, and zero page or body horizontal overflow | Pass |
| Breadcrumb parent and history | 16 routes, `1440x900`, `zh-CN` | Every route had `/overview` plus its exact catalog parent; parent click, Back and Forward all restored the expected page | Pass |
| EvaluationTemplate metric edit rows | `zh-CN` and `en`, all three viewports | 6/6 combinations rendered 11 visible main rows; every direct text run stayed on one line and every row stayed 44px high | Pass |
| Tabs icon/text ownership | Dataset and BenchmarkPlan editors, `zh-CN` and `en`, all three viewports | 24 visible icon+text Tabs across 12 groups had zero SVG/text intersections and one line per label | Pass |
| Pointer focus | 6 input scenarios and 12 Tab scenarios | Pointer clicks did not add an outline, shadow, halo or second border; hovered input focus matched the hover-only state | Pass |
| Keyboard focus | Same 18 scenarios | `Shift+Tab` then `Tab` returned to the same control, recorded keyboard modality and exposed one visible focus indicator | Pass |
| Text contrast | 16 routes in each of `zh-CN` and `en`, `1440x900` | 32/32 scans and 610 text samples met 4.5:1; global minimum `5.559:1` | Pass |
| Run read-only evidence | All three viewports, `zh-CN` | Run route opened one 760px right Sheet, stayed inside the viewport, used zero routed editor and added zero horizontal overflow | Pass |
| Case read-only evidence | All three viewports, `zh-CN` | Case table opened one nested right Sheet; Run Sheet remained present; zero editable Case controls, zero routed editor and zero overflow | Pass |
| Reduced motion | `1440x900`, `zh-CN` | `prefers-reduced-motion` matched; Run Sheet and overlay resolved to `1e-05s`, opacity `1`, transform `none` | Pass |

### Requirement And Scenario Matrix

| Requirement / scenario | Independent observation | Result |
| --- | --- | --- |
| All editable resource families use pages instead of author Sheets | Task, Dataset, Solution, BenchmarkPlan, Schedule, SolutionTemplate and EvaluationTemplate row actions all reached routed editors; 48/48 viewport checks had `0` visible author Dialogs and `1` editor | Pass |
| Create and import remain routed | Seven create routes and two import routes directly rendered routed editors without author Dialogs | Pass |
| Table primary action navigates to edit | Actual row IDs opened `/tasks/text-classification-formulas`, `/datasets/dataset_1497d052-2967-45a8-b038-8637f7793574`, `/solutions/solution_7cb7a124-ef17-476a-9397-844821b0a94f`, `/plans/plan_4dabad26-62b7-484e-919b-d31c3994271c-formulas`, `/schedules/schedule-1`, `/solution-templates/http-json@2`, `/evaluation-templates/classification-evaluation@3` | Pass |
| Breadcrumb contains clickable parent and terminal current item | 16/16 routes had `/overview`, exact catalog parent and one terminal `strong[aria-current="page"]` | Pass |
| Browser Back/Forward restore route history | 16/16 parent-link clicks, Back restorations and Forward restorations matched the expected catalog/editor sequence | Pass |
| No author Sheet remains | All 48 routed-page viewport checks had zero visible `[role="dialog"]` and zero visible `.detail-drawer` | Pass |
| Run and Case evidence remain read-only Sheets | Run and Case each had one visible Sheet; Case had zero input, textarea, select or contenteditable descendants; no routed editor appeared | Pass |
| Editor table primary row stays single-line | 6/6 combinations had `maxTextLines=1`, row height `44px`, center spread `0px`, contained children and page overflow `0` | Pass |
| Tabs icons do not overlap text | 24/24 icon+text Tabs had zero intersection, minimum horizontal gap `6px` and center delta `0.765625px` | Pass |
| No duplicate routed editor surface | 48/48 route checks had one `h1[data-page-heading]`, one `.resource-editor-workspace`, zero `.table-catalog` and one breadcrumb current item | Pass |
| No whole-page horizontal overflow | Maximum route document/body overflow was `0px`; Run and Case Sheet states also reported document/body overflow `0px` | Pass |
| Contrast meets basic contract | Minimum normal text contrast was `5.559:1`; zero of 610 samples fell below `4.5:1` | Pass |
| Pointer focus adds no duplicate decoration | 18/18 final focus scenarios passed; input hover-only and pointer-focus computed state signatures were identical | Pass |
| Keyboard focus remains visible | 18/18 final scenarios recorded active keyboard focus and a visible outline/border-state change | Pass |
| Reduced-motion parity | Sheet/overlay transition and animation durations were `1e-05s`; content was immediately opaque and untransformed | Pass |
| Exactly one active primary change in worktree | Failed structurally: current worktree has two active changes | Blocked |
| Change archived and uniquely delivery-bound | Failed structurally: archive absent, planned subject hits `0`, unique trailer hits `0` | Blocked |

### Key Measurements

| Viewport | Metric rows | Row height | Center spread | Max text lines | Grid | Page overflow |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| `1280x720` | 11 | `44px` | `0px` | `1` | `32px / 773.625px flexible / 32px / 32px`; row `893.63px` + `3×8px` gaps | `0px` |
| `1440x900` | 11 | `44px` | `0px` | `1` | `32px / 920.812px flexible / 32px / 32px`; row `1040.81px` + `3×8px` gaps | `0px` |
| `1920x1080` | 11 | `44px` | `0px` | `1` | `32px / 1140px flexible / 32px / 32px`; row `1260px` + `3×8px` gaps | `0px` |

The table’s editable rows used a fixed 32px action column at each end and one flexible primary/value column. `zh-CN` and `en` produced the same height and alignment measurements.

| Check | Measurement |
| --- | --- |
| Tabs range audit | 24 icon+text instances; minimum icon-to-text gap `6px`; vertical center delta `0.765625px`; overlap count `0` |
| Contrast global minimum | `rgb(99,99,99)` on `rgb(246,246,246)` = `5.559:1` |
| Run Sheet | `760px` wide, full viewport height; x = `520`, `680`, `1160` at the three required viewports |
| Case Sheet | `760px` wide, full viewport height; x = `520`, `680`, `1160` at the three required viewports |
| Reduced motion | Sheet and overlay transition/animation = `1e-05s`; opacity = `1`; transform = `none` |

### Commands And Results

All browser commands ran from `apps/web` and used Microsoft Edge through `@playwright/test`; scripts were supplied through stdin and wrote no artifact files.

```powershell
@'
import { chromium } from "@playwright/test";
// Inline route, breadcrumb, row-action and viewport assertions.
'@ | & "D:\Devtools\node\node.exe" --input-type=module -
```

Result: 7/7 row jumps; 7/7 create jumps; 2/2 import jumps; 16/16 breadcrumb routes with Back/Forward; 48/48 viewport route checks; maximum document/body overflow `0px`.

```powershell
@'
import { chromium } from "@playwright/test";
// Inline DOM Range geometry for metric rows and Tabs; pointer/keyboard computed-style audit.
'@ | & "D:\Devtools\node\node.exe" --input-type=module -
```

Result: 6/6 metric-row combinations passed single-line/alignment geometry; 24/24 icon Tabs had zero overlap; final focus retest passed 18/18 pointer and keyboard scenarios.

```powershell
@'
import { chromium } from "@playwright/test";
// Inline WCAG relative-luminance and composited-background scan over all routed editors.
'@ | & "D:\Devtools\node\node.exe" --input-type=module -
```

Result: 32/32 language/route scans passed; 610 text samples; minimum ratio `5.559:1`; zero samples below `4.5:1`.

```powershell
@'
import { chromium } from "@playwright/test";
// Inline Run/Case Sheet and reduced-motion assertions.
'@ | & "D:\Devtools\node\node.exe" --input-type=module -
```

Result: Run and Case Sheets passed containment for all three viewports; zero editable Case controls and zero routed editor; reduced-motion settlement passed.

```powershell
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
```

Result: `Change 'sync-latest-sltable-native-search' is valid`.

### Harness Corrections Not Reclassified As Product Failures

- The first route pass sampled at `domcontentloaded` before React Query populated tables. Replaced with `networkidle` plus explicit target waits, then reran all checks.
- The plan and SolutionTemplate create actions were initially looked up by design copy rather than their actual accessible names. Their current names are `新建计划` and `创建模板`; both were then clicked successfully and reached `/new`.
- Run/Case containment initially read nonexistent `boundingBox.right`/`.bottom` properties. Replaced with `x + width` and `y + height`; all six Sheet containment checks passed.
- Input pointer focus initially compared an unfocused state with the pointer moved off the input, mixing in hover styling. The final three-state audit compared hover-only, pointer-focused and blurred-hover while the pointer remained stationary; all 6/6 passed.

### Failed And Blocked Items

| Item | Status | Evidence |
| --- | --- | --- |
| Frontend behavior, geometry, focus, contrast, overflow and motion | Pass | No reproducible frontend failure remained in the final harnesses |
| Exactly one active primary change in current worktree | Blocked | Active changes are `sync-latest-sltable-native-search` and `liquid-glass-alert-notifications-v1` |
| Change archive present | Blocked | Expected archive directory is absent |
| Unique delivery commit present | Blocked | Planned subject and unique `OpenSpec-Change:` trailer both have `0` hits |
| Contract version consistency | Non-blocking documentation discrepancy | Actual contract and Design Freeze are version `4`; the `AGENTS.md` summary still labels the contract as version `3` |

### Evidence

Persistent browser screenshots and JSON were intentionally not created because this Attempt’s only permitted repository write is `verification.md`. The evidence retained here consists of the final browser measurements above, including exact route URLs, row IDs, counts, DOM Range geometry, computed focus styles, contrast ratios, Sheet boxes and reduced-motion values.

The current worktree was already extensively modified before this read-only Attempt. No reset, clean, checkout, product-code edit, test edit, spec/task write, registry/traceability write or unrelated-draft modification was performed.

### Residual Limits

- The live Schedule collection is empty. The Schedule catalog row and edit route were exercised with a browser-scoped deterministic response; the Plan catalog data used by the editor remained live.
- The acceptance surface is the required desktop Chromium workbench. Historical narrow/mobile compatibility was not reclassified as a current desktop delivery promise.
- Contrast was measured from computed, composited colors and rendered text ranges. Because persistent screenshots were prohibited, this report does not claim a screenshot-only visual-diff archive.
- The frontend implementation passes this Attempt, but formal delivery cannot pass until the unrelated active draft is removed from the current worktree, this change is archived, and its single matching delivery commit is created.

### Verdict

`Attempt 19 verdict: BLOCKED`

前端专项通过：七类资源的路由化编辑、七类创建、两处导入、目录行跳转、可点击面包屑、Back/Forward、无作者 Sheet、Run/Case 只读 Sheet、三视口单行编辑表格、Tabs 图标文字分离、无整页横向溢出、对比度、焦点与 reduced motion 均通过独立真实浏览器验收。正式交付 blocked：当前 worktree 有 2 个 active change，本 change 未归档且没有唯一 delivery commit。

## Attempt 18: SolutionTemplate Drawer 焦点归还最终复验

> Latest Attempt: **BLOCKED**。复验日期：2026-11-18，Asia/Shanghai。
>
> 前端专项通过，正式交付 blocked。Attempt 17 的唯一前端失败已修复：6/6 中英/视口组合在保存新版本并关闭 Drawer 后，焦点均立即落在 `main` 内的页面标题 `h1[data-page-heading]`，不再落到 `BODY`；等待 600ms 落定后焦点仍保持在 `main`，退出遮罩和 Dialog 均为 `0`，`main` 无 `aria-hidden` 或 `inert` 残留。
>
> 创建表单与编辑表单均无“唯一 ID”/“资源标识（高级）”控件；create payload 在 6/6 组合中省略 `id`，生成的 ID 均符合 `template-<uuid>`；revision payload 保留同一 `template.id`，并路由到同一 ID 的 `@2`。普通文字最低对比度为 `6.008:1`，Name/Version 的 label 顶边、控件顶边和控件高度偏差均为 `0px`，页面级横向溢出为 `0`，可见重复按钮为 `0`，pending 均正常收敛。reduced motion 下内容与焦点立即可用。
>
> 不能写整体 `passed` 或写成前端 `failed`：当前 worktree 同时有 `sync-latest-sltable-native-search` 与 `liquid-glass-alert-notifications-v1` 两个 active change；本 change 未归档，且不存在包含唯一 `OpenSpec-Change: sync-latest-sltable-native-search` trailer 的 delivery commit。按交付绑定规则，Latest Attempt 必须为 **BLOCKED**。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current feature workflow branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; confirmed ancestor of tested `HEAD` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Current worktree active changes | `2`: `sync-latest-sltable-native-search`, `liquid-glass-alert-notifications-v1` |
| Input isolation | `liquid-glass-alert-notifications-v1` was not used as acceptance input and was not modified |
| Same-branch archived changes | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls`, `2026-11-13-fix-sltable-control-surfaces` |
| Protected branches | `dev`, `test` and `main` each have `0` active OpenSpec changes |
| Archive timing | Not archived; `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search` is absent |
| Delivery commit | Absent; searches for the planned subject and unique `OpenSpec-Change: sync-latest-sltable-native-search` trailer returned `0` hits |
| Planned delivery commit | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Planned binding | One delivery commit containing implementation, archive, canonical specs, verification plan/report and exactly one `OpenSpec-Change: sync-latest-sltable-native-search` trailer |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `3`, status `ready` |
| Design Freeze | Present in `design.md`; approved exceptions: none |
| Component library | Local `@shenlan/ui@0.1.0-alpha.0`, source commit `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d` |
| Surface | `web-workbench` |
| Browser | Microsoft Edge Chromium `157.0.4341.60`, headless, DPR `1`, browser zoom `100%`, landscape |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Inputs | Real Playwright pointer, Tab navigation and Escape; Chinese and English UI |
| Services | Web `http://127.0.0.1:5173` HTTP `200`; API `/healthz` status/database/artifacts all `ok` |
| Motion | Profile `signature`, intensity `restrained`, coverage `web-workbench`; no new page-level motion |

### Scope And Isolation

- Independent coverage was limited to task 22: SolutionTemplate create ID generation, absence of create/edit ID controls, create payload omission, revision payload identity preservation, route identity, Drawer focus return, layout, contrast, duplicate controls and reduced motion.
- Browser API routes were mocked to avoid polluting current user data. Request payloads, generated IDs, route transitions and close-focus destinations were captured in the browser.
- Server-side omitted/blank/explicit-ID behavior was independently covered by real Go package and API handler tests.
- Product code, tests, configuration, specs, tasks, archive, registry and traceability were read-only. The only repository write in this Attempt is this top `verification.md` section.
- Raw browser evidence was written outside the repository under the Attempt 18 evidence directory listed below.

### Surface Coverage

| Surface / scenario | Viewports and language | Independent observation | Result |
| --- | --- | --- | --- |
| Create SolutionTemplate without user ID | `zh-CN` and `en`; `1280x720`, `1440x900`, `1920x1080` | No `Unique ID` / `唯一 ID` textbox or advanced identifier text; create payload omits `id`; generated ID matches `template-<uuid>`; route uses generated ID | Pass |
| Edit saved revision without ID editor | Same six combinations | Edit Drawer has no ID control; revision payload retains the original `template.id`; route remains on the same ID at version 2 | Pass |
| Drawer close focus after revision | Same six combinations | Immediate and 600ms-settled `document.activeElement` is `main h1[data-page-heading]`; never `BODY`; overlay/Dialog counts settle to `0`; `main` is not hidden or inert | Pass |
| Drawer geometry and visual integrity | Same six combinations | Dialog remains inside each viewport; no page-level horizontal overflow; no duplicate ID form; no duplicate visible action buttons; advanced form remains internally scrollable and save actions activate by real pointer input | Pass |
| Text and field geometry | Same six combinations | Minimum ordinary-text contrast `6.008:1`; Name/Version label top delta, control top delta and control height delta are each `0px` | Pass |
| Reduced motion | `zh-CN` `1440x900` | Sheet, overlay and provider transition/animation durations resolve to `1e-05s`; transform is `none`; opacity is `1`; content and focus are immediately available | Pass |

### Requirement And Scenario Matrix

| Requirement / scenario | Independent observation | Result |
| --- | --- | --- |
| Create Drawer omits technical ID input | Chinese and English textbox/accessibility counts are `0` | Pass |
| Create request omits `id` | `writes[0]` has no `id` property in all six combinations | Pass |
| Server generates `template-<uuid>` when ID is absent | Focused Go tests passed; browser fixtures returned the same contract and all generated IDs matched `^template-[0-9a-f-]{36}$` | Pass |
| Successful creation routes to generated ID | All six routes matched `/solution-templates/template-<uuid>@1` after URL decoding | Pass |
| Edit form omits technical ID input | Chinese and English edit-Drawer accessibility counts are `0` | Pass |
| Revision preserves existing identity | `writes[1].id` equals the generated creation ID in all six combinations | Pass |
| Revision routes to the same identity | All six routes matched `/solution-templates/<same-template-id>@2` | Pass |
| Pending lifecycle settles | Visible `[aria-busy="true"]` count returns to `0`; create and revision controls reactivate | Pass |
| Focus returns after revision Drawer close | All six active elements are `h1` inside `main`; all six remain there after `600ms`; no active element is `BODY` | Pass |
| Drawer teardown completes | All six settled states have visible overlay count `0`, Dialog count `0`, `mainAriaHidden=null` and `mainInert=false` | Pass |
| No ordinary-text contrast failure | Minimum measured normal text is `rgb(99,99,99)` on white, `6.008:1` | Pass |
| No field alignment or height drift | Name/Version label top delta `0px`; control top delta `0px`; control height delta `0px` in all six combinations | Pass |
| No document overflow or duplicate actions | Create/edit page overflow is `false`; visible duplicate button signatures are `0` in all six combinations | Pass |

### Key Measurements

| Viewport / language | Create payload | Revision identity | Route identity | Close latency to hidden | Focus target | Focus after `600ms` | Contrast | Geometry delta |
| --- | --- | --- | --- | ---: | --- | --- | ---: | --- |
| `zh-CN 1280x720` | No `id` | Same ID preserved | Same ID at version 2 | `300.41ms` | `main h1` / 方案模板 | Still `main h1` | `6.008:1` | `0/0/0px` |
| `zh-CN 1440x900` | No `id` | Same ID preserved | Same ID at version 2 | `230.75ms` | `main h1` / 方案模板 | Still `main h1` | `6.008:1` | `0/0/0px` |
| `zh-CN 1920x1080` | No `id` | Same ID preserved | Same ID at version 2 | `227.91ms` | `main h1` / 方案模板 | Still `main h1` | `6.008:1` | `0/0/0px` |
| `en 1280x720` | No `id` | Same ID preserved | Same ID at version 2 | `217.67ms` | `main h1` / Solution templates | Still `main h1` | `6.008:1` | `0/0/0px` |
| `en 1440x900` | No `id` | Same ID preserved | Same ID at version 2 | `586.77ms` | `main h1` / Solution templates | Still `main h1` | `6.008:1` | `0/0/0px` |
| `en 1920x1080` | No `id` | Same ID preserved | Same ID at version 2 | `240.09ms` | `main h1` / Solution templates | Still `main h1` | `6.008:1` | `0/0/0px` |

“Close latency to hidden” measures the Playwright close action through the Drawer becoming hidden, including the native exit transition; focus already resolves to the page heading before the settled-state check. The `600ms` follow-up independently verifies that the guard does not later steal focus back to `BODY` or a detached node.

### Fix Recheck

1. Open `/solution-templates`.
2. Create a template with a name and omit any ID input.
3. Save the initial version and wait for the edit Drawer at `.../<template-id>@1`.
4. Change the name and save a revision with the internal original ID.
5. Wait until the route settles at `.../<template-id>@2` and the pending state clears.
6. Close the Drawer using its close button.
7. Read `document.activeElement` immediately after the Drawer is hidden and again after `600ms`.

Expected: focus returns to the originating row/trigger or another frozen, context-preserving target and never remains on `BODY`.

Actual: all six combinations focus the stable page heading `main h1[data-page-heading]`; the Attempt 17 `BODY` failure no longer reproduces. The settled page remains interactive with no overlay, Dialog, `aria-hidden` or `inert` residue.

### Commands And Results

```powershell
D:\Devtools\node\node.exe C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt18-20261118T001035\attempt18.mjs
```

Result: independent browser harness completed six bilingual desktop scenarios plus one reduced-motion scenario with `harnessFailures=0` and `frontendFailures=0`.

```powershell
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/solution-template-auto-id.spec.ts --reporter=line
```

Result: `6 passed (34.0s)` using one worker and Microsoft Edge Chromium.

```powershell
D:\Devtools\go\bin\go.exe test ./packages/core/common ./packages/core/process ./apps/api/server -count=1
```

Result: all three packages passed; this independently covers server-side generated IDs, explicit-ID compatibility and created-template retrieval.

```powershell
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
```

Result: `Change 'sync-latest-sltable-native-search' is valid`.

### Evidence

Evidence directory:

`C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt18-20261118T001035`

Primary files:

- `manifest.json`: all checks, payloads, routes, geometry, contrast, focus destinations, settled overlay state and reduced-motion observations.
- `environment.txt`: OS, browser, viewports, locale, input and service metadata.
- `attempt18.mjs`: independent browser harness used for this Attempt.
- `browser-harness.log`: browser harness output and zero-failure summary.
- `focused-playwright.log`: focused repository spec output (`6 passed`).
- `go-auto-id-tests.log`: passing Go package test output.
- `openspec-validate.log`: passing strict OpenSpec validation output.
- `{zh-CN,en}-{1280x720,1440x900,1920x1080}-create.png`: create Drawer evidence.
- `{zh-CN,en}-{1280x720,1440x900,1920x1080}-create-advanced.png`: advanced form and internal-scroll evidence.
- `{zh-CN,en}-{1280x720,1440x900,1920x1080}-edit.png`: edit Drawer with no ID control.
- `{zh-CN,en}-{1280x720,1440x900,1920x1080}-revision.png`: routed revision evidence.
- `{zh-CN,en}-{1280x720,1440x900,1920x1080}-closed-focus.png`: settled page after Drawer close and focus return.
- `{zh-CN,en}-{1280x720,1440x900,1920x1080}.json`: per-scenario payload, DOM, contrast, focus and layout evidence.
- `zh-CN-1440x900-reduced-motion.png` and `.json`: reduced-motion settling evidence.
- `focused-playwright/` and `playwright-artifacts/`: focused spec screenshots/JSON and temporary test artifacts.

### Residual Limits

- The browser intentionally mocked SolutionTemplate writes to avoid polluting current user data. Real server-side ID generation was independently exercised through Go service and API handler tests rather than a live persistent POST.
- Browser scope is the declared desktop Chromium surface only.
- Formal delivery remains blocked by the two active changes in the current worktree, the missing archive and the absent delivery commit. These blockers do not indicate a remaining frontend defect.
- No product code, test, configuration, spec, task, archive, registry or traceability file was modified by this Attempt.

### Verdict

`Attempt 18 verdict: BLOCKED`

前端专项通过：Attempt 17 的 `focusReturnedAfterClose=false` 已修复，自动 ID、无 ID 字段、payload 身份保留、路由、对比度、字段几何、溢出、重复控件、pending 和 reduced motion 均在本次独立复验中通过。正式交付 blocked：当前 worktree 仍有 2 个 active change，本 change 尚未归档，且没有 delivery commit。

### Implementation Gate Recheck

2026-11-18 follow-up after Attempt 18:

| Check | Result |
| --- | --- |
| Web lint | Passed with `0 errors / 4 existing warnings` |
| Web typecheck | Passed |
| Web production build | Passed; only the existing large-chunk advisory was emitted |
| OpenSpec strict validation | `Change 'sync-latest-sltable-native-search' is valid` |
| Focused Go/API tests | `packages/core/common`, `packages/core/process` and `apps/api/server` passed |
| Repository `verify` | Passed doctor, validation, lint, typecheck, race tests, Python/Web tests, contracts and builds; stopped only at pinned Go `1.26.10` `GO-2026-6859` |
| Restarted live services | API PID `16244` returned `status=ok`, database `ok`, artifacts `ok`; Vite PID `35704` served `/solution-templates` with HTTP `200` |
| Live-service focused Playwright | `6 passed (35.1s)` in Microsoft Edge Chromium against `http://127.0.0.1:5173` |
| Built-in browser | Opened `http://127.0.0.1:5173/solution-templates` after both services restarted |

Final live screenshots are stored under:

`D:\MyProject\shenlan-ai\SolutionBench\.codex-artifacts\solution-template-auto-id-final`

Visual inspection confirmed that the create and edit Drawers contain no user-facing ID field, retain the native shared Drawer/form appearance and keep the Name/Version field row aligned. The implementation-side checks do not change the Attempt 18 `BLOCKED` delivery verdict: the worktree still has two active changes, this change is not archived, and no delivery commit exists. The pinned Go toolchain also still requires the separately approved `1.26.11` security upgrade.

## Attempt 17: SolutionTemplate 自动 ID 独立只读验收

> Latest Attempt: **FAILED**。复验日期：2026-11-17 至 2026-11-18，Asia/Shanghai。
>
> 自动 ID 与无 ID 表单专项整体通过：6/6 中英/视口组合均确认创建表单没有“唯一 ID”或“资源标识（高级）”控件，创建 payload 不含 `id`，返回并路由到合法的 `template-<uuid>`；编辑表单没有 ID 控件，保存修订时 payload 保留原 `template.id`，并路由到同一 ID 的下一版本。对比度、字段基线、Drawer 视口边界、页面级溢出、重复交互控件和 reduced motion 未复现缺陷。
>
> 本轮唯一前端失败为 Drawer 焦点归还：保存新版本并路由到同一模板 ID 的新版本后，关闭 Drawer 在 6/6 组合中均使 `document.activeElement` 落到 `BODY`。首次打开创建 Drawer 后直接关闭可以正确回到“创建模板”按钮，因此该缺陷与创建后的路由切换/编辑 Drawer 生命周期有关。该结果违反关闭 Drawer 后必须回到来源或明确替代目标的键盘焦点要求，Latest Attempt 因此为 **FAILED**。
>
> 正式交付同时受阻：当前 worktree 有 2 个 active change，其中 `liquid-glass-alert-notifications-v1` 与本次 `sync-latest-sltable-native-search` 并存；change 未归档且无 delivery commit。该结构性阻塞不改变本次前端失败的结论。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current feature workflow branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; confirmed ancestor of tested `HEAD` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Current worktree active changes | `2`: `sync-latest-sltable-native-search`, `liquid-glass-alert-notifications-v1` |
| Input isolation | `liquid-glass-alert-notifications-v1` was not used as acceptance input and was not modified |
| Same-branch archived changes | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls`, `2026-11-13-fix-sltable-control-surfaces` |
| Protected branches | `dev`, `test` and `main` each have `0` active OpenSpec changes |
| Archive timing | Not archived; `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search` is absent |
| Delivery commit | Absent; no delivery commit currently binds this change |
| Planned delivery commit | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Planned binding | One delivery commit containing implementation, archive, canonical specs, verification plan/report and exactly one `OpenSpec-Change: sync-latest-sltable-native-search` trailer |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `3`, status `ready` |
| Design Freeze | Present in `design.md`; approved exceptions: none |
| Component library | Local `@shenlan/ui@0.1.0-alpha.0`, source commit `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d` |
| Surface | `web-workbench` |
| Browser | Microsoft Edge Chromium `157.0.4341.60`, headless, DPR `1`, browser zoom `100%`, landscape |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Inputs | Real Playwright pointer, Tab navigation and Escape; Chinese and English UI |
| Services | Web `http://127.0.0.1:5173` HTTP `200`; API `/healthz` status/database/artifacts all `ok` |
| Motion | Profile `signature`, intensity `restrained`, coverage `web-workbench`; no new page-level motion |

### Scope And Isolation

- Independent coverage was limited to task 22: SolutionTemplate create ID generation, removal of the create/edit ID controls, create payload omission, revision payload identity preservation, resulting route identity, Drawer layout/focus and reduced motion.
- Browser API routes were mocked to avoid polluting current user data. Request payloads, generated IDs and routed revisions were captured in the browser.
- Server-side omission/blank/explicit-ID generation was independently covered by real Go package and API handler tests.
- Product code, tests, configuration, specs, tasks, archive, registry and traceability were read-only. The only repository write in this Attempt is this top `verification.md` section.
- Raw browser evidence was written outside the repository under the evidence directory listed below.

### Surface Coverage

| Surface / scenario | Viewports and language | Independent observation | Result |
| --- | --- | --- | --- |
| Create SolutionTemplate without user ID | `zh-CN` and `en`; `1280x720`, `1440x900`, `1920x1080` | No `Unique ID` / `唯一 ID` textbox; no `Resource identifier (advanced)` / `资源标识（高级）`; create payload omits `id`; generated ID matches `template-<uuid>`; route uses generated ID | Pass |
| Edit saved revision without ID editor | Same six combinations | Edit Drawer has no ID control; revision payload retains the original `template.id`; route remains on the same ID at version 2 | Pass |
| Drawer geometry and visual integrity | Same six combinations | Dialog stays within each viewport; no page-level horizontal overflow; no duplicate ID form; no duplicate interactive action labels; advanced form remains internally scrollable and save actions activate successfully by real pointer input | Pass |
| Text and control geometry | Same six combinations | Minimum ordinary-text contrast `6.008:1`; Name/Version label top delta, control top delta and control height delta are each `0px` | Pass |
| Focus lifecycle | Same six combinations | Initial focus enters Drawer; immediate close returns to “创建模板”; after saving a new revision and closing the routed edit Drawer, focus is `BODY` in 6/6 | Fail |
| Reduced motion | `zh-CN` `1440x900` | Sheet, overlay and provider transition/animation durations resolve to `1e-05s`; transform is `none`; opacity is `1`; focus enters Drawer immediately | Pass |

### Requirement And Scenario Matrix

| Requirement / scenario | Independent observation | Result |
| --- | --- | --- |
| Create Drawer omits technical ID input | Chinese and English textbox/accessibility counts are `0` | Pass |
| Create request omits `id` | `writes[0]` has no `id` property in all six combinations | Pass |
| Server generates `template-<uuid>` when ID is absent | Go tests passed; browser route fixtures returned the same contract and all generated IDs matched `^template-[0-9a-f-]{36}$` | Pass |
| Successful creation routes to generated ID | All six routes matched `/solution-templates/template-<uuid>@1` after URL decoding | Pass |
| Edit form omits technical ID input | Chinese and English edit-Drawer accessibility counts are `0` | Pass |
| Revision preserves existing identity | `writes[1].id` equals the generated creation ID in all six combinations | Pass |
| Revision routes to the same identity | All six routes matched `/solution-templates/<same-template-id>@2` | Pass |
| Pending lifecycle settles | Visible `[aria-busy="true"]` count returns to `0`; create and revision controls reactivate | Pass |
| No ordinary-text contrast failure | Minimum measured normal text is `rgb(99,99,99)` on white, `6.008:1`; select gradient is `rgb(255,255,255)` to `rgb(251,251,250)`, giving `19.120:1` to `19.798:1` for its `rgb(10,10,10)` text | Pass |
| No field alignment or height drift | Name/Version label top delta `0px`; control top delta `0px`; control height delta `0px` | Pass |
| No document overflow | `documentElement.scrollWidth <= clientWidth` in create and edit states at all six combinations | Pass |
| Focus returns after close | Immediate create-close returns to the original trigger; post-revision close returns to `BODY` in all six combinations | Fail |

### Key Measurements

| Viewport / language | Generated ID approach | Create payload | Revision payload | Route identity | Dialog contained | Page overflow | Contrast minimum | Post-revision focus |
| --- | --- | --- | --- | --- | --- | --- | ---: | --- |
| `zh-CN 1280x720` | `template-861594ff-dc80-472b-9d1f-a1786953ee2c` | No `id` | Same ID preserved | Same ID at version 2 | Yes | None | `6.008:1` | `BODY` |
| `zh-CN 1440x900` | `template-0003b261-7c94-4f10-ae5e-190a36d0276d` | No `id` | Same ID preserved | Same ID at version 2 | Yes | None | `6.008:1` | `BODY` |
| `zh-CN 1920x1080` | `template-fbe26ee6-5673-4ed6-86cf-f709ac7c2403` | No `id` | Same ID preserved | Same ID at version 2 | Yes | None | `6.008:1` | `BODY` |
| `en 1280x720` | `template-60460256-38a1-471d-9f29-5d46c43adbb3` | No `id` | Same ID preserved | Same ID at version 2 | Yes | None | `6.008:1` | `BODY` |
| `en 1440x900` | `template-4b839f2a-4a3a-441f-b938-cb89cb6344b8` | No `id` | Same ID preserved | Same ID at version 2 | Yes | None | `6.008:1` | `BODY` |
| `en 1920x1080` | `template-a28b076a-512b-47e5-9df4-c1e4e869ca94` | No `id` | Same ID preserved | Same ID at version 2 | Yes | None | `6.008:1` | `BODY` |

### Failure Reproduction

1. Open `/solution-templates`.
2. Create a template with a name and omit any ID input.
3. Save the initial version and wait for the edit Drawer to open at `.../<template-id>@1`.
4. Change the name and save a revision with the internal original ID.
5. Wait until the route settles at `.../<template-id>@2` and the visible pending state clears.
6. Close the Drawer using its close button.
7. Read `document.activeElement`.

Expected: focus returns to the originating row/trigger or another frozen, context-preserving target.

Actual: `document.activeElement` is `BODY` in all six language/viewport combinations. The immediate create-Drawer close path does return focus to the “创建模板” trigger, so the failure is specific to the post-save routed revision Drawer lifecycle.

### Commands And Results

```powershell
D:\Devtools\node\node.exe C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt17-20261117T235005\attempt17.mjs
```

Result: browser harness completed 6 bilingual desktop scenarios plus one reduced-motion scenario. Only `focusReturnedAfterClose` failed. No page exceptions or console errors were recorded.

```powershell
D:\Devtools\go\bin\go.exe test ./packages/core/common ./packages/core/process ./apps/api/server -count=1
```

Result: all three packages passed in `6.898s`; this independently covers server-side generated IDs, explicit-ID compatibility and created-template retrieval.

```powershell
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
```

Result: `Change 'sync-latest-sltable-native-search' is valid`.

### Evidence

Evidence directory:

`C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt17-20261117T235005`

Primary files:

- `manifest.json`: all checks, payloads, geometry, contrast, focus and reduced-motion observations.
- `environment.txt`: OS, browser, viewports, locale, input and service metadata.
- `attempt17.mjs`: read-only browser harness used for this Attempt.
- `go-focused-tests.log`: passing Go package test output.
- `openspec-validate.log`: strict OpenSpec validation output.
- `{zh-CN,en}-{1280x720,1440x900,1920x1080}-create.png`: create Drawer evidence.
- `{zh-CN,en}-{1280x720,1440x900,1920x1080}-create-advanced.png`: advanced form and internal-scroll evidence.
- `{zh-CN,en}-{1280x720,1440x900,1920x1080}-edit.png`: edit Drawer with no ID control.
- `{zh-CN,en}-{1280x720,1440x900,1920x1080}-revision.png`: routed revision evidence.
- `{zh-CN,en}-{1280x720,1440x900,1920x1080}.json`: per-scenario payload, DOM, contrast and focus evidence.
- `zh-CN-1440x900-reduced-motion.png` and `.json`: reduced-motion settling evidence.

### Residual Limits

- The browser intentionally mocked SolutionTemplate writes to avoid polluting current user data. Real server-side ID generation was independently exercised through Go service and API handler tests rather than a live persistent POST.
- Browser scope is the declared desktop Chromium surface only.
- Full repository verification and delivery are additionally blocked by the two active changes in the current worktree, the missing archive and the absent delivery commit. These formal blockers do not supersede the reproducible frontend focus failure.
- No product code, test, configuration, spec, task, archive, registry or traceability file was modified by this Attempt.

### Verdict

`Attempt 17 verdict: FAILED`

The automatic-ID behavior, absence of user-facing ID controls, payload identity preservation, layout, contrast, overflow containment and reduced-motion behavior all pass independently. The change cannot pass independent frontend acceptance because closing the post-revision Drawer loses focus to `BODY` in every required language/viewport combination. Formal delivery is also blocked by the active-change structure, missing archive and absent delivery commit.

## Attempt 16: 拖拽手柄键盘焦点修复独立最终验收

> Latest Attempt: **BLOCKED**。复验日期：2026-11-17，Asia/Shanghai。
>
> 前端专项行为通过。Attempt 15 的唯一可复现缺陷已移除：在三个必需视口中，真实键盘聚焦 `拖动调整 allow_network[0]` 并等待 `400ms` 后，public Button root 的计算值为 `1px solid rgb(82,82,82)`，对白底对比度 `7.81:1`；内层 `button-control` 为 `0px` border、`none` outline、`none` shadow，没有第二层焦点。三张局部截图均能清楚看到单一深灰根边框。
>
> Plan 编辑器选中步骤继续满足精确黑底白字：恰好一个 `aria-current="step"` control，root 为 `rgb(23,23,23)` 背景与 `1px solid rgb(23,23,23)` 边框，root、control、序号、标签和箭头均为 `rgb(255,255,255)`，对比度 `17.93:1`。真实 hover 保持该色对；前向和反向切换均采样到 `0` 个缺失唯一选中项帧、`0` 个目标步骤非精确黑底白字帧，未观察到灰色中间帧、重复选中壳或文字重叠。
>
> 当前不能写 `passed` 的原因不是前端视觉缺陷，而是交付结构未成立：change 尚未归档，且 `git log --all` 未找到含计划 subject 或唯一 `OpenSpec-Change: sync-latest-sltable-native-search` trailer 的 delivery commit。Latest Attempt 因此为 **BLOCKED**，即“前端专项通过、交付结构阻塞”。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current feature workflow branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; confirmed ancestor of tested `HEAD` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Selected active primary change | Exactly `1`: `sync-latest-sltable-native-search` |
| Isolated non-input | `liquid-glass-alert-notifications-v1`; excluded from acceptance input and not modified |
| Same-branch archived change | `openspec/changes/archive/2026-11-12-shenlan-ui-migration-v1` |
| Protected branches | `dev`, `test` and `main` each contain only `openspec/changes/archive`; active-change count is `0` |
| Archive timing | Not archived; `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search/` is absent |
| Delivery commit | Absent; no matching subject or `OpenSpec-Change:` trailer was found |
| Planned delivery commit | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Planned binding | One commit containing implementation, archive, canonical specs, verification plan/report and exactly one `OpenSpec-Change: sync-latest-sltable-native-search` trailer |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `3`, status `ready` |
| Design Freeze | Present in `design.md`; approved exceptions: none |
| Component library | Local `@shenlan/ui@0.1.0-alpha.0`, source commit `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d` |
| Page archetypes | `stepwise-editor`, `inline-structured-list` and compact direct object fields |
| Motion | Profile `signature`, intensity `restrained`, coverage `web-workbench` |
| Recipes | Editor state/selection, list reorder/direct manipulation and native Button state |
| Surface | `web-workbench`, Microsoft Edge Chromium `157.0.4341.60`, DPR `1`, browser zoom `100%`, landscape |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Inputs | Real mouse pointer down/up, drag, Tab/Shift+Tab, Space, ArrowDown and Enter; touch compatibility regression also passed |
| Services | Web `http://127.0.0.1:5173` HTTP `200`; API `/healthz` HTTP `200`, status/database/artifacts all `ok` |
| Plan entry | `http://127.0.0.1:5173/plans/plan_4dabad26-62b7-484e-919b-d31c3994271c-formulas` |
| Direct object entry | `http://127.0.0.1:5173/solutions/solution_7cb7a124-ef17-476a-9397-844821b0a94f` |
| Editable-list entry | `http://127.0.0.1:5173/solutions/solution_8850bad2-337e-4e4b-b0f7-85bed33c8f3f` |

### Scope And Isolation

- Independent coverage was limited to the latest active editor stage, direct object icon actions, shared editable-list add/drag/remove actions and their directly affected Button/focus/reorder states.
- The unrelated `liquid-glass-alert-notifications-v1` draft was not used as an input and was not modified.
- Product code, configuration, specs, tasks and existing evidence assets were read-only. The only repository write in this Attempt is this top `verification.md` section.
- Raw evidence was written outside the repository under the Temp directory listed below.

### Surface Coverage

| Surface | Entry / state | Viewports | Input | Independent observation | Result |
| --- | --- | --- | --- | --- | --- |
| `web-workbench` | Plan editor selected stage; default, hover and forward/reverse switch | `1280x720`, `1440x900`, `1920x1080` | Mouse and pointer click | Exactly one selected stage; exact black/white pair; no non-exact target frame; no overlap; no page overflow | Pass |
| `web-workbench` | Direct `response_format` object; remove rest, hover, pressed, keyboard focus and real removal | Same three viewports | Mouse and Tab | `32x32 / 30x30 / 14x14`; no `button-label`; one root focus border; real removal round-trip | Pass |
| `web-workbench` | Editable list add; keyboard focus, add and remove | Same three viewports | Mouse and keyboard | `32x32 / 30x30 / 14x14`; no `button-label`; one root focus border; add focuses the new empty input and remove restores two rows | Pass |
| `web-workbench` | `allow_network` drag handle; real keyboard focus after `400ms` settle | Same three viewports | Shift+Tab then `400ms` | Root border `1px solid rgb(82,82,82)` at `7.81:1`; inner control has no border, outline or shadow; screenshots visibly show the focus frame | Pass |
| `web-workbench` | `allow_network` reorder | Same three viewports | Real pointer drag, Space, ArrowDown and Enter | Pointer changes `raw, ocr` to `ocr, raw`; keyboard restores `raw, ocr`; focus remains on the moved handle | Pass |
| `web-workbench` | Compatibility touch drag | Edge touch events at `1440`, `1024`, `390` and `320` widths | Touch CDP | Full editable-list regression passed | Pass |
| `web-workbench` | Layout and visual integrity | Same three viewports | Inspected settled states | No document-level horizontal overflow; no visible overlap, duplicate focus frame or stacked selected shell in the inspected paths | Pass |

### Requirement And Scenario Matrix

| Requirement / scenario | Independent observation | Result |
| --- | --- | --- |
| Selected step has exactly one semantic owner | `aria-current="step"` count is `1`; root accent count is also `1` | Pass |
| Selected step root is exact black with a black border | Background `rgb(23,23,23)`; border `1px solid rgb(23,23,23)`; box shadow absent | Pass |
| Selected stage content is entirely white | Root, inner control, number, label and chevron all resolve to `rgb(255,255,255)` | Pass |
| Selected-stage text contrast | White on `rgb(23,23,23)` is `17.93:1` | Pass |
| Selected state survives real hover | Background/border remain black; root, label and chevron remain white | Pass |
| Selection change is semantically and visually synchronized | Forward trace `6/6` exact target frames at 1280; all viewports have `0` zero-selection frames and `0` non-exact target frames; reverse trace also has `0` zero-selection and `0` non-exact frames | Pass |
| No duplicate stage shell or gray intermediate frame | No painted descendant behind the selected surface; inner control background is transparent and borderless; `transition` is `none` after selection | Pass |
| Pure icon geometry | Direct remove, list add and list drag roots are `32x32`; inner controls are `30x30`; icons are `14x14`; inner bottoms remain inside roots | Pass |
| No text-label artifact | No `[data-slot="button-label"]` exists in any sampled pure icon action | Pass |
| Direct remove keyboard focus has one indicator | Root border `1px solid rgb(82,82,82)`, contrast `7.81:1`; inner border `0px`, outline `none`, shadow `none` | Pass |
| List add keyboard focus has one indicator | Root border `1px solid rgb(82,82,82)`, contrast `7.81:1`; inner border `0px`, outline `none`, shadow `none` | Pass |
| Attempt 15 drag-handle focus defect | Root border is now `1px solid rgb(82,82,82)`, contrast `7.81:1`; inner control has no second focus; all three screenshots show a clearly visible frame | Pass |
| Real direct-object and editable-list actions | Remove, add, add/remove round-trip and pointer/keyboard reorder all complete with original business values restored | Pass |
| No page-level horizontal overflow | Stage, direct-object and editable-list document deltas are all `0` at every required viewport | Pass |

### Key Chromium Measurements

| Viewport | Selected stage | Switch trace | Drag root / control / icon | Drag focus | Reorder |
| --- | --- | --- | --- | --- | --- |
| `1280x720` | black `rgb(23,23,23)`; border `1px solid rgb(23,23,23)`; all content white | `6` exact target frames; `0` zero-selection; `0` non-exact | `32x32 / 30x30 / 14x14`; no label | border `1px solid rgb(82,82,82)`; `7.81:1`; inner border/outline/shadow absent | pointer `ocr,raw`; keyboard restores `raw,ocr` |
| `1440x900` | same exact black/white pair | `1` exact target frame; `0` zero-selection; `0` non-exact | `32x32 / 30x30 / 14x14`; no label | border `1px solid rgb(82,82,82)`; `7.81:1`; inner border/outline/shadow absent | pointer `ocr,raw`; keyboard restores `raw,ocr` |
| `1920x1080` | same exact black/white pair | `1` exact target frame; `0` zero-selection; `0` non-exact | `32x32 / 30x30 / 14x14`; no label | border `1px solid rgb(82,82,82)`; `7.81:1`; inner border/outline/shadow absent | pointer `ocr,raw`; keyboard restores `raw,ocr` |

Additional targeted measurements:

- Direct remove and list add roots are `32x32`, inner controls `30x30`, icons `14x14`, with no label artifact at every required viewport.
- Direct object scope reports `0` nested table, `0` nested search and `0` nested filter slots.
- Pointer pressed-state control remains contained; the inner control has no border, outline or shadow.
- Page-level overflow delta is `0` for Plan, direct object and editable-list states at all three viewports.

### State And Visual Integrity

| Component / state | Actual pair or focus measurement | Threshold | Result |
| --- | --- | --- | --- |
| Selected editor step | White `rgb(255,255,255)` on black `rgb(23,23,23)`, `17.93:1` | Text `>= 4.5:1` | Pass |
| Drag-handle keyboard root focus | `rgb(82,82,82)` on white, `7.81:1` | Essential non-text `>= 3:1` | Pass |
| Direct remove keyboard root focus | `rgb(82,82,82)` on white, `7.81:1` | Essential non-text `>= 3:1` | Pass |
| Editable-list add keyboard root focus | `rgb(82,82,82)` on white, `7.81:1` | Essential non-text `>= 3:1` | Pass |
| Drag-handle inner control | `0px` border; `none` outline; `none` shadow | No duplicate focus indicator | Pass |
| Selected-stage transition | No zero-selection frame and no non-exact target frame | No gray intermediate or duplicate shell | Pass |

The inspected Plan, direct-object and editable-list captures show no reproducible text overlap, second focus frame, stacked selection surface or document-level horizontal overflow. One Plan `1280x720` console `404` was observed; there was no page exception, failed request or visible behavior dependency, and all other sampled pages/viewports were clean.

### Commands And Results

```powershell
Invoke-WebRequest -UseBasicParsing http://127.0.0.1:5173/
Invoke-WebRequest -UseBasicParsing http://127.0.0.1:8080/healthz
```

Result: Web `HTTP 200`; API `HTTP 200`, status `ok`, database `ok`, artifacts `ok`.

```powershell
D:\Devtools\node\node.exe C:\Users\yaolan\AppData\Local\Temp\solutionbench-attempt16-live.mjs
```

Result: exit code `0`. The fresh Playwright Edge run executed `1280x720`, `1440x900` and `1920x1080` serially against the live Web/API stack and reported `failures: []`. The manifest records all stage, icon geometry, focus, pointer/keyboard reorder, containment and overflow samples.

```powershell
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/editable-lists.spec.ts --config=playwright.edge.config.ts --reporter=line
```

Result: `12 passed (58.2s)`. This includes add, remove, mouse drag, keyboard reorder, nested-list ownership, long names and compatibility touch drag.

```powershell
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/design-rules.spec.ts --config=playwright.edge.config.ts --reporter=line --grep "multi-step editor keeps the current stage visibly selected"
```

Result: `1 passed (8.5s)` across the three required desktop viewports.

```powershell
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/structured-object-fields.spec.ts --config=playwright.edge.config.ts --reporter=line
```

Result: the first full run was `5/6`; the sole failure was a test fixture timing out before its Dialog mounted. The failed `zh-CN 1280x720` item passed unchanged on immediate rerun, and a fresh complete run then passed `6/6` in `24.4s`.

### Evidence

Primary independent runtime evidence is outside the repository:

- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\manifest.json`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\key-measurements.json`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\environment.txt`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\live-run.log`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\editable-lists.log`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\selected-stage.log`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\structured-objects-final.log`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\plan-selected-evaluations-1280x720.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\plan-selected-evaluations-1440x900.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\plan-selected-evaluations-1920x1080.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\object-remove-keyboard-focus-1280x720.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\object-remove-keyboard-focus-1440x900.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\object-remove-keyboard-focus-1920x1080.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\list-add-keyboard-focus-1280x720.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\list-add-keyboard-focus-1440x900.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\list-add-keyboard-focus-1920x1080.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\list-drag-keyboard-focus-1280x720.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\list-drag-keyboard-focus-1440x900.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt16-20261117T141712\list-drag-keyboard-focus-1920x1080.png`
- Full-page object/list captures: `object-fields-{1280x720,1440x900,1920x1080}.png` and `editable-list-{1280x720,1440x900,1920x1080}.png` in the same directory.

### Residual Limits

- The browser run used headless Microsoft Edge Chromium. Real Playwright pointer and keyboard input drove the same DOM/CSS surface; no native desktop shell capability is involved.
- The one Plan `1280x720` console `404` remains non-blocking and has no visible behavior dependency.
- The unrelated full-site typography, reduced-motion and performance matrix was not rerun in this focused correction Attempt; the changed focus rule affects only the editable-list drag-handle keyboard modality.
- Formal `passed` is unavailable until the change is archived and its unique delivery commit exists.

### Verdict

`Attempt 16 frontend verdict: BLOCKED`

The requested frontend behavior passes independently at all three required desktop viewports. Attempt 15's invisible drag-handle keyboard focus is fixed, selected editor stages remain exact black with white content, pure icon actions retain one focus owner, real reorder and action round-trips pass, and no inspected path shows reproducible stacking or page overflow. The blocking condition is formal delivery structure: the change is not archived and has no unique delivery commit, so the overall change cannot yet be marked `passed`.

## Attempt 15: 黑底白字选中步骤与纯图标按钮独立最终验收

> Latest Attempt: **FAILED**。复验日期：2026-11-17，Asia/Shanghai。
>
> Plan 编辑器当前步骤的精确视觉要求通过：三个必需桌面视口中，恰好一个原生 `button-control` 带有 `aria-current="step"`；对应 public Button root 为 `rgb(23,23,23)` 背景和 `1px solid rgb(23,23,23)` 边框，root、inner control、步骤序号、标签和箭头均为 `rgb(255,255,255)`，对比度 `17.93:1`。真实 hover 后仍保持黑底白字；切换步骤时选中语义与视觉同步移动，三视口采样均未出现零选中帧或目标步骤灰色中间帧，也没有文字重叠、第二层选中壳或页面横向溢出。
>
> 纯图标字段按钮的主要修复也通过：直接对象字段 remove、editable list add/drag 的 public root 为 `32x32`，内部 focusable button 为 `30x30` 且不向下溢出，SVG 为 `14x14`，均无 `button-label`；真实 add/remove、pointer drag 和 keyboard reorder 正常。直接 remove 与 list add 的键盘焦点只有一个 visible root border，内层无 outline、border 或 shadow。
>
> 但 editable list 的 drag handle 存在可复现键盘焦点缺陷：真实键盘聚焦 `拖动调整 allow_network[0]` 并等待 `400ms` 后，三视口 root 仍是透明的 `1px solid rgba(0,0,0,0)`，root outline 为 `none`，box shadow 为 `none`；inner control 同样无 border、outline 或 shadow。截图和 computed style 均证明该焦点不可见，违反“键盘焦点只有 root 一个可见指示”的要求。因此本次前端专项为 **failed**，Latest Attempt 不能写 `blocked`，尽管 change 也尚未归档且无 delivery commit。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current feature workflow branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; confirmed ancestor of the tested `HEAD` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Selected active primary change | Exactly `1`: `sync-latest-sltable-native-search` |
| Isolated non-input | `liquid-glass-alert-notifications-v1`; not used as acceptance input or modified |
| Protected branches | `dev`, `test` and `main` are all at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` with `0` active OpenSpec changes |
| Archive timing | Not archived; `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search/` does not exist |
| Planned archive path | `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search/` |
| Delivery commit | Absent; `git log --all` found no matching subject or `OpenSpec-Change:` trailer |
| Planned delivery commit | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Planned delivery binding | One commit containing implementation, archive, canonical specs, verification plan/report and exactly one `OpenSpec-Change: sync-latest-sltable-native-search` trailer |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `3`, status `ready` |
| Design Freeze | Present in `design.md`; no approved exception |
| Component library | Local `@shenlan/ui@0.1.0-alpha.0`, source commit `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d` |
| Surface | `web-workbench`, Edge Chromium `157.0.4341.60`, DPR `1`, browser zoom `100%`, landscape |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Inputs | Real mouse/pointer down/up, Tab, Shift+Tab, Space, ArrowDown and Enter |
| Services | Web `http://127.0.0.1:5173` and API `/healthz` both `HTTP 200`; database and artifacts `ok` |
| Plan entry | `http://127.0.0.1:5173/plans/plan_4dabad26-62b7-484e-919b-d31c3994271c-formulas` |
| Direct object entry | `http://127.0.0.1:5173/solutions/solution_7cb7a124-ef17-476a-9397-844821b0a94f` |
| Editable-list entry | `http://127.0.0.1:5173/solutions/solution_8850bad2-337e-4e4b-b0f7-85bed33c8f3f` |

### Scope And Isolation

- Independent input was limited to the latest active editor step, compact direct-object icon actions, shared editable-list add/drag/remove actions, and directly affected Button/active-stage states.
- The unrelated `liquid-glass-alert-notifications-v1` draft was treated as isolated. It was not read as a requirement source and was not modified.
- Product code, configuration, specs, tasks, services and existing evidence were inspected read-only. The only repository write in this Attempt is this top `verification.md` section.
- The implementation self-assessment and earlier Attempt conclusions were not accepted as evidence. Results below come from live service probes, real browser input, computed styles and screenshots.

### Surface Coverage

| Surface | Entry / state | Viewports | Input | Independent observation | Result |
| --- | --- | --- | --- | --- | --- |
| `web-workbench` | Plan editor; selected stage default, hover and switching | `1280x720`, `1440x900`, `1920x1080` | Mouse, Tab and pointer click | Exactly one selected stage; exact black/white style pair; no overlap; no target-state intermediate frame; no page overflow | Pass |
| `web-workbench` | Direct `response_format` object; remove default, keyboard focus, hover, pressed and real removal | `1280x720`, `1440x900`, `1920x1080` | Mouse and Tab | `32x32 / 30x30 / 14x14`; no label; contain, hover, pressed and removal pass; one root focus indicator | Pass |
| `web-workbench` | Direct object add, rename and detail removal | `1280x720`, `1440x900`, `1920x1080` | Mouse and keyboard | New row and focused field name appear; rename and remove round-trip complete | Pass |
| `web-workbench` | `allow_network` editable list; add focus and real add/remove | `1280x720`, `1440x900`, `1920x1080` | Mouse and keyboard | Add root/control/icon geometry pass; no label; add creates and focuses an empty input; remove restores two rows | Pass |
| `web-workbench` | `allow_network` drag handle keyboard focus | `1280x720`, `1440x900`, `1920x1080` | Shift+Tab and `400ms` settle wait | Root and inner control have no visible focus border, outline or shadow; root border contrast is `1:1` | Fail |
| `web-workbench` | `allow_network` pointer drag and keyboard reorder | `1280x720`, `1440x900`, `1920x1080` | Mouse, Space, ArrowDown and Enter | Pointer drag changes `raw, ocr` to `ocr, raw`; keyboard Space/ArrowDown/Enter restores `raw, ocr` | Pass |

### Requirement And Scenario Matrix

| Requirement / scenario | Independent observation | Result |
| --- | --- | --- |
| Selected stage has exactly one semantic owner | `aria-current="step"` count is `1`; root accent count is also `1` after each switch | Pass |
| Selected public Button root is exact black surface | Background `rgb(23,23,23)`; border `1px solid rgb(23,23,23)`; box shadow absent; opacity `1` | Pass |
| All selected-stage visible contents are white | Root, `button-control`, number, label and chevron computed colors are all `rgb(255,255,255)` | Pass |
| Selected-stage text contrast | White on `rgb(23,23,23)` is `17.93:1`, above `4.5:1` | Pass |
| Selected stage survives real hover | Background and border remain exact black; root, label and chevron remain white | Pass |
| Selection has one visible shell and no duplicate frame | No painted selected descendant; control background transparent; borderless control; no additional selected outline or shadow | Pass |
| Switching moves semantics and visuals together | Zero selection-count frames and zero sampled non-exact target frames during forward and reverse switches | Pass |
| Selected content does not overlap or leave the control | Number-label and label-chevron overlap are both false; all content boxes remain inside the control | Pass |
| Pure icon root and inner control geometry | Direct remove, list add and list drag roots are `32x32`; inner controls are `30x30`; bottoms stay inside roots | Pass |
| Pure icon size and label artifact | Direct remove, list add and list drag SVGs are `14x14`; no `[data-slot="button-label"]` exists | Pass |
| Direct remove keyboard focus has one indicator | Active element is the real `button-control`; root border is `1px solid rgb(82,82,82)`, contrast `7.81:1`; inner outline and shadow are `none` | Pass |
| List add keyboard focus has one indicator | Root border is `1px solid rgb(82,82,82)`, contrast `7.81:1`; inner outline and shadow are `none` | Pass |
| List drag keyboard focus has one visible indicator | Active element is `button-control`, but root border is transparent, contrast `1:1`; root inner error states are all absent; screenshots visibly show no keyboard indicator | Fail |
| Direct object real action round-trip | Remove removes `response_format.type`; add creates and focuses a draft; rename to `detail` succeeds; second remove returns the object to zero rows | Pass |
| Editable list real action round-trip | Add creates an empty row and focuses `allow_network[2]`; remove restores two rows; pointer and keyboard reorder both commit correctly | Pass |
| No page-level horizontal overflow | Document overflow delta is `0` for the tested states at all three viewports | Pass |
| Browser health | No page exceptions and no request failures. One plan `1280x720` console `404` was observed; the other sampled pages/viewports had none, and no visible behavior depended on it. | Partial pass, not the verdict driver |

### Key Chromium Measurements

| Viewport | Selected root style | Selected text colors | Switch trace | Direct remove | List add | List drag keyboard focus |
| --- | --- | --- | --- | --- | --- | --- |
| `1280x720` | black `rgb(23,23,23)`, border `1px solid rgb(23,23,23)` | all white | `20/20` target frames exact; `0` zero-selection frames | root `32x32`, control `30x30`, icon `14x14`, focus contrast `7.81:1` | root `32x32`, control `30x30`, icon `14x14`, focus contrast `7.81:1` | transparent border, contrast `1:1`, no outline/shadow |
| `1440x900` | black `rgb(23,23,23)`, border `1px solid rgb(23,23,23)` | all white | `33/33` target frames exact; `0` zero-selection frames | root `32x32`, control `30x30`, icon `14x14`, focus contrast `7.81:1` | root `32x32`, control `30x30`, icon `14x14`, focus contrast `7.81:1` | transparent border, contrast `1:1`, no outline/shadow |
| `1920x1080` | black `rgb(23,23,23)`, border `1px solid rgb(23,23,23)` | all white | `31/31` target frames exact; `0` zero-selection frames | root `32x32`, control `30x30`, icon `14x14`, focus contrast `7.81:1` | root `32x32`, control `30x30`, icon `14x14`, focus contrast `7.81:1` | transparent border, contrast `1:1`, no outline/shadow |

Additional state measurements:

- Selected stage root outline is `none`, box shadow is `none`, opacity is `1`, and transition is `none` after settle.
- The inner selected control has transparent background, no border and no outline; no selected descendant is painted.
- Direct remove and list add/drag root background is transparent ghost; icon foreground is `rgb(10,10,10)`, and the inner controls have no project text-button skin.
- The ordinary icon-action keyboard border is `rgb(82,82,82)` on white, contrast `7.81:1`; only the drag-handle state fails to receive that border.

### Motion And State Integrity

| Surface / recipe | Sampled state | Observation | Result |
| --- | --- | --- | --- |
| `web-workbench` / `signature`, `restrained` | Selected-stage switch and reverse switch | Selected count remains exactly one; sampled target frames are exact black/white; no gray intermediate target frame | Pass |
| `web-workbench` / native ghost icon action | Hover and pointer press | Hover shadow appears as expected; pressed control remains contained; selected action is not duplicated | Pass |
| `web-workbench` / native ghost keyboard focus | Direct remove and list add after `400ms` | Exactly one root border remains visible; no inner frame | Pass |
| `web-workbench` / native ghost keyboard focus | List drag handle after `400ms` | The transition has settled into a state with no focus decoration | Fail |

The selected-stage transition did not replay the page, remove selection temporarily, move content outside its control, or introduce page-level horizontal overflow. No broader motion-performance or reduced-motion rerun was performed after the user-directed stop; those checks cannot change the reproducible drag-focus failure.

### Commands And Results

```powershell
Invoke-WebRequest -UseBasicParsing http://127.0.0.1:5173/
Invoke-WebRequest -UseBasicParsing http://127.0.0.1:8080/healthz
```

Result: Web `HTTP 200`; API `HTTP 200`, status `ok`, database `ok`, artifacts `ok`.

```powershell
node C:\Users\yaolan\AppData\Local\Temp\solutionbench-attempt15-live.mjs
```

Result: exit code `0`; three viewports executed serially with Microsoft Edge Chromium `157.0.4341.60`. The custom Playwright flow captured screenshots, computed styles, focus active element, containment, selected-stage frames, console/page events and real add/remove/reorder actions. Its assertion list returned no failure, but direct review of the serialized drag-focus computed style and screenshot identified the visible keyboard-focus defect above.

```powershell
git rev-parse --abbrev-ref HEAD
git merge-base --is-ancestor dev HEAD
git rev-parse dev test main
```

Result: branch is `feature/shenlan-ui-migration-v1`; `dev` is an ancestor of tested `HEAD`; `dev`, `test` and `main` all resolve to `8e0f99e93381b02e85eea6b918f1b3f536bdb383`.

Per the latest user instruction to close immediately after acquiring the key three-viewport evidence, no full repository `verify`, unrelated full-site suite, Vitest, typecheck or build was added. These checks cannot convert the independently reproduced missing focus indicator into a pass.

### Evidence

Primary independent runtime evidence is outside the repository:

- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt15-20261117T135101\manifest.json`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt15-20261117T135101\plan-selected-evaluations-1280x720.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt15-20261117T135101\plan-selected-evaluations-1440x900.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt15-20261117T135101\plan-selected-evaluations-1920x1080.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt15-20261117T135101\object-remove-keyboard-focus-1280x720.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt15-20261117T135101\object-remove-keyboard-focus-1440x900.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt15-20261117T135101\object-remove-keyboard-focus-1920x1080.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt15-20261117T135101\list-add-keyboard-focus-1280x720.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt15-20261117T135101\list-add-keyboard-focus-1440x900.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt15-20261117T135101\list-add-keyboard-focus-1920x1080.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt15-20261117T135101\list-drag-keyboard-focus-1280x720.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt15-20261117T135101\list-drag-keyboard-focus-1440x900.png`
- `C:\Users\yaolan\AppData\Local\Temp\solutionbench-frontend-acceptance-attempt15-20261117T135101\list-drag-keyboard-focus-1920x1080.png`
- Full-page field/list captures: `object-fields-{1280x720,1440x900,1920x1080}.png` and `editable-list-{1280x720,1440x900,1920x1080}.png` in the same directory.

The drag-focus screenshots show the gray drag glyph in the editable list with no visible border, while the add and direct-remove screenshots show one dark rounded root focus border.

### Reproduction

1. Open `http://127.0.0.1:5173/solutions/solution_8850bad2-337e-4e4b-b0f7-85bed33c8f3f`.
2. Select `Solution parameters` and focus the first `allow_network` value input.
3. Press `Shift+Tab` once to focus `拖动调整 allow_network[0]`.
4. Wait at least `400ms` for Button color transitions to settle.
5. Inspect the public Button root: computed border is `1px solid rgba(0,0,0,0)`, contrast against white is `1:1`, and root/control outline and shadow are `none`.
6. Repeat at `1280x720`, `1440x900` and `1920x1080`; the missing keyboard indicator reproduces at all three.

### Residual Limits

- The reproduced defect is browser headless Edge Chromium, not a headed production browser session. The same component tree and computed CSS are the relevant delivery surface; no native shell capability is involved.
- One non-blocking plan console `404` was observed at `1280x720`; no page exception or failed response was captured for it.
- Reduced motion, frame-rate, long-task and full-page unrelated regressions were not rerun after the user-directed stop. They cannot change the current failed focus requirement.
- The change is not archived and has no unique delivery commit. That would independently prevent `passed`; the current Latest Attempt is `failed` because a required visual state is reproducibly missing.

### Verdict

`Attempt 15 frontend verdict: FAILED`

The selected Plan step and most pure-icon-button fixes now meet the exact visual, geometry, contrast and real-interaction requirements. The shared editable-list drag handle still fails keyboard accessibility: after a real keyboard focus and a `400ms` settle wait, it has no visible root or inner focus indicator at any required viewport.

## Attempt 14: 结构化参数图标按钮独立最终验收

> Latest Attempt: **FAILED**。复验日期：2026-11-17，Asia/Shanghai。
>
> 原始根因中的“图标按钮错误继承项目文本按钮皮肤”已经消失：仅图标 Button 不再带 `ghost-button`、`primary-button`、`secondary-button` 等项目文本类，也没有 `button-label`；有文字的 Add field、Cancel 和 Create Solution 仍保留项目文本按钮皮肤。真实 Chromium 同时复现了未完成的可见结果：所有三视口的外层 native Button root 为 `32x32`，但实际可聚焦 `button` 为 `30x36`，向下溢出约 `5px`；键盘焦点同时出现外层 `1px` 边框和内层 `2px` outline；集合 add/drag 仍为 `16x16` 图标，而修复要求是 `14x14`。
>
> 目标前端行为因此为 **failed**，不是“前端通过、仅交付 blocked”。此外 change 尚未归档，也没有唯一 delivery commit；即使三项视觉缺陷修复，当前阶段仍不能形成最终 `passed`。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; confirmed ancestor of current `HEAD` |
| Application revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Selected active primary change | Exactly `1`: `sync-latest-sltable-native-search` |
| Isolated non-input | `liquid-glass-alert-notifications-v1`; not used as acceptance input and not modified |
| Existing branch archives | Includes `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` and the current worktree archive `2026-11-13-fix-sltable-control-surfaces` |
| Protected branches | `dev`, `test` and `main` are all at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` with `0` active OpenSpec changes |
| Archive timing | Not archived; active path remains `openspec/changes/sync-latest-sltable-native-search/` |
| Planned archive path | `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search/`; not created |
| Delivery commit | Absent; `git log --all` found no subject or `OpenSpec-Change:` trailer for this change |
| Planned delivery binding | One commit subject containing `[sync-latest-sltable-native-search]`, with implementation, archive, canonical specs, verification plan/report and exactly one matching `OpenSpec-Change:` trailer |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `3`, status `ready` |
| Design Freeze | Present in `design.md`; no approved exception |
| Component library | Local `@shenlan/ui@0.1.0-alpha.0`, Lucide React icons |
| Surface | `web-workbench`, desktop Chromium `153.0.8010.12`, DPR `1`, browser zoom `100%`, landscape |
| Inputs | Real mouse, Tab, Space, ArrowDown and Enter |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Live entries | `http://127.0.0.1:5173/solutions/solution_7cb7a124-ef17-476a-9397-844821b0a94f`; collection `http://127.0.0.1:5173/solutions/solution_8850bad2-337e-4e4b-b0f7-85bed33c8f3f` |
| Services | API `/healthz` and Web both `HTTP 200`; database/artifacts `ok` |

The Change-Commit structure is valid for an in-progress feature: one selected primary change, protected branches clean, unrelated draft isolated and no delivery commit yet. Final `passed` remains unavailable until the change is archived and the unique delivery commit exists.

### Scope And Isolation

- Acceptance input was limited to the icon-only add/remove/reorder correction in compact object parameters and shared editable lists, plus directly affected shared Button text variants and the retained native `SlTable` collection surface.
- Product code, configuration, specs, design, tasks, acceptance registries, existing evidence files and services were inspected read-only. No existing evidence was overwritten.
- The only repository write in this Attempt is this `verification.md` entry.
- The implementation claim was not used as evidence. The visible root, inner native button, Lucide SVG, labels, computed styles, keyboard focus and live actions were measured independently.

### Surface Coverage

| Surface | Entry / state | Viewport | Input | Observed result | Evidence | Result |
| --- | --- | --- | --- | --- | --- | --- |
| `web-workbench` | `response_format` direct object; remove default, hover, pressed and keyboard focus | `1280x720` | Mouse and keyboard | Remove name/title present; `14x14` trash; root `32x32`; inner control `30x36`; root border plus inner outline; no page overflow; console errors `0` | Live DOM/computed styles and keyboard screenshot | Fail |
| `web-workbench` | Same direct object state | `1440x900` | Mouse and keyboard | Same geometry/focus defect; only-icon root has no project text-button class or label; row remains contained at page level | Live DOM/computed styles and screenshot | Fail |
| `web-workbench` | Same direct object state | `1920x1080` | Mouse and keyboard | Same geometry/focus defect; page overflow `0`; console/page errors `0` | Live DOM/computed styles and keyboard screenshot | Fail |
| `web-workbench` | `allow_network` string-list collection; add, remove, drag, keyboard reorder | `1440x900` | Mouse, Space, ArrowDown and Enter | Native `SlTable` retained; add creates and focuses a draft; keyboard reorder swaps rows and focus follows the moved handle; add/drag icons are `16x16`; inner buttons are `30x36` | Live DOM measurements and focused Playwright | Fail |
| `web-workbench` | Shared text Button regression on page and Drawer | `1440x900` | Mouse and keyboard | `Create Solution` keeps primary project skin; `Add field` and `Cancel` keep quiet project skin; all labels visible with opacity `1` | Computed style and geometry | Pass |

### Requirement And Scenario Matrix

| Requirement / scenario | Independent observation | Result |
| --- | --- | --- |
| Icon-only actions do not inherit project text-button skin | Icon-only roots lack `ghost-button`, `primary-button` and `secondary-button`; no sampled icon-only action had a `button-label` | Pass |
| Remove action exposes accessible name and title | `Remove response_format.type` is both accessible name and title; collection remove names include `Remove allow_network[0]` | Pass |
| Direct remove uses one visible `14x14` Lucide trash icon | Trash SVG measured `14x14` in all three required viewports | Pass |
| Shared editable-list add and drag icon size | Add `Plus` and drag `GripVertical` SVGs measured `16x16`, not the required `14x14` | Fail |
| Native ghost action is a stable `32x32` surface | Outer root is `32x32`; actual inner `button` is `30x36` and extends `5px` below the root, `5.374px` while pressed | Fail |
| Keyboard focus has one indicator | Real Tab reached the real remove `button`, but root showed `1px solid rgb(82,82,82)` while the inner control showed `2px solid rgb(23,23,23)` with `2px` outline offset | Fail |
| Native default, hover and pressed states exist | Rest root background transparent; real hover and pointer-down changed the native surface/shadow; icon remained visible | Partial pass, still failed by geometry/focus |
| No button-label or text-slot artifact | Direct and list icon actions expose no `[data-slot="button-label"]` | Pass |
| No white/gray project text skin around icon actions | No project text-button class remains on icon-only roots; the remaining square/focus result comes from the native root plus inner button geometry, not the retired text-label skin | Pass for root cause; visible residual fails |
| Text buttons retain project skin | `Create Solution`: `primary-button`, white on `rgb(23,23,23)`; `Add field`: `quiet-button`, `rgb(54,54,54)` on white with `rgb(153,153,153)` border; `Cancel` matches | Pass |
| Direct object add/remove behavior | Live `response_format` rows: `1 -> 2` after Add field, new name input focused, `detail` row appears, Remove returns to `1` row | Pass |
| Collection remains native `SlTable` | `allow_network`: table `1`, search trigger `1`, table-search `1`, filter trigger `1`, rows `2` | Pass |
| Collection add and keyboard reorder | Add increases rows `2 -> 3` and focuses `allow_network[2]`; Space, ArrowDown, Enter changes values from `raw, ocr` to `ocr, raw` and focus moves with the reordered handle | Pass |
| No page-level horizontal overflow | Document overflow is `0` at all required live viewports | Pass |
| Console and page health | Browser console errors `0`; page errors `0` | Pass |

### Key Chromium Measurements

| Viewport | Remove root | Actual focused button | Trash icon | Overflow below root | Keyboard focus result |
| --- | --- | --- | --- | ---: | --- |
| `1280x720` | `32x32` at `x=1189`, `y=316.140625` | `30x36` at `x=1190`, `y=317.140625` | `14x14` | `5px` | Root `1px rgb(82,82,82)` + inner `2px rgb(23,23,23)` outline, offset `2px` |
| `1440x900` | `32x32` at `x=1349`, `y=406.140625` | `30x36` at `x=1350`, `y=407.140625` | `14x14` | `5px` | Root `1px rgb(82,82,82)` + inner `2px rgb(23,23,23)` outline, offset `2px` |
| `1920x1080` | `32x32` at `x=1829`, `y=844.140625` | `30x36` at `x=1830`, `y=845.140625` | `14x14` | `5px` | Root `1px rgb(82,82,82)` + inner `2px rgb(23,23,23)` outline, offset `2px` |

Additional live measurements:

- `response_format` contains no nested table, table search or filter trigger.
- `Add field` is `100.796875x38`; `Cancel` is `65.6875x38`; `Create Solution` is `137.71875x38`. Text labels are visible, opacity `1` and not clipped.
- Collection add, drag and remove roots are `32x32`; their actual inner buttons and visible focus/hit geometry are also `30x36`.
- Rest icon foreground is `rgb(10,10,10)` on white; keyboard focus ring is `rgb(23,23,23)`; quiet text is `rgb(54,54,54)`; disabled text is `rgb(99,99,99)`.

### Contrast And Effective Background

| Component / state | Foreground / effective background | Approximate contrast | Result |
| --- | --- | ---: | --- |
| Icon-only default | `rgb(10,10,10)` / white | `19.80:1` | Pass |
| Icon-only hover | `rgb(10,10,10)` / semi-transparent black over white, approximately `rgb(231,231,231)` | approximately `15.9:1` | Pass |
| Icon-only pressed | `rgb(10,10,10)` / near-white native press surface | greater than `17:1` | Pass |
| Keyboard focus ring | `rgb(23,23,23)` / white | `17.93:1` | Contrast pass; one-indicator requirement fails |
| Quiet text button | `rgb(54,54,54)` / white | `12.08:1` | Pass |
| Primary text button | white / `rgb(23,23,23)` | `17.93:1` | Pass |
| Disabled text | `rgb(99,99,99)` / `rgb(243,243,243)` | `5.56:1` | Pass |

No text contrast failure was found. The verdict is driven by visible geometry and duplicate-focus defects, not color contrast.

### Commands And Results

```powershell
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec vitest run src/configurationEditor.test.tsx src/ui.test.tsx
```

Result: `2 files passed`, `10/10 tests passed`.

```powershell
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'
$env:PLAYWRIGHT_WORKERS='1'
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/structured-object-fields.spec.ts --project=chromium --workers=1 --output "$env:TEMP\sb-acceptance-attempt14-playwright"
```

Result: `6/6 passed` across Chinese/English and all three required viewports. The suite checks outer root geometry and the trash icon, but does not detect the inner `30x36` overflow or duplicate focus frame.

```powershell
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/editable-lists.spec.ts --project=chromium --workers=1 --grep "editable list add and drag interactions" --output "$env:TEMP\sb-acceptance-attempt14-editable"
```

Result: `8/8 passed`.

```powershell
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run typecheck
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run build
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
```

Result: typecheck passed; Vite production build passed with only the existing large-chunk warning; OpenSpec strict validation passed.

### Evidence

Existing implementation evidence inspected without modification:

- `acceptance/evidence/assets/sync-latest-sltable-native-search/structured-object-fields/zh-CN-{1280x720,1440x900,1920x1080}-direct-fields.{png,json}`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/structured-object-fields/en-{1280x720,1440x900,1920x1080}-direct-fields.{png,json}`
- Matching `*-remove-action.png` files for the direct remove action

Independent Chromium screenshots, kept outside the repository to honor the write boundary:

- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt14\remove-keyboard-focus-1440x900.png`
- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt14\interaction-confirmation\remove-keyboard-focus-1280x720.png`
- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt14\interaction-confirmation\remove-keyboard-focus-1440x900.png`
- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt14\interaction-confirmation\remove-keyboard-focus-1920x1080.png`

The original defect evidence is fixed only at the text-skin layer. The current screenshots visibly retain the outer rounded square plus inner circular keyboard ring.

### Reproduction

1. Open `http://127.0.0.1:5173/solutions/solution_7cb7a124-ef17-476a-9397-844821b0a94f`.
2. Open the Solution editor and select `Solution parameters`.
3. Focus the `response_format.type` value input and press `Tab` to reach `Remove response_format.type`.
4. Inspect the public Button root and its actual inner `button`: root is `32x32`, inner is `30x36`, and both the root border and inner outline are visible.
5. Open `solution_8850bad2-337e-4e4b-b0f7-85bed33c8f3f`, select `Solution parameters`, and inspect `allow_network`: add and drag Lucide SVGs are `16x16`.

The same geometry and double-focus result reproduces at `1280x720`, `1440x900` and `1920x1080`.

### Residual Limits

- Browser scope is desktop Chromium only; Firefox, WebKit, Safari, Edge and touch are not claimed.
- Reduced motion, production performance and unrelated full-page regressions were not repeated because this focused fix and failure are static geometry/focus defects.
- The route-level Cancel action returned focus to `BODY`; this was recorded while exercising the workflow but was not used to expand this Attempt beyond the requested icon-action defect.
- The change is not archived and has no unique delivery commit. Archiving or creating that commit belongs to the delivery owner and cannot rescue a failed frontend result.

### Verdict

`Attempt 14 frontend verdict: FAILED`

The implementation fixed the wrong project text-button skin and preserved textual Button variants, accessible names, titles, direct remove icon size, row actions, native collection table and keyboard reorder. It did not complete the requested native icon action: the inner hit/focus control remains `30x36` inside a `32x32` root, keyboard focus still paints two boundaries, and collection add/drag icons remain `16x16`.

## Attempt 13: 紧凑对象参数直接字段独立验收

> Latest Attempt: **BLOCKED**。复验日期：2026-11-17，Asia/Shanghai。
>
> 目标端前端行为通过：Solution 参数编辑器中的紧凑对象参数使用直接字段配置行，集合仍使用原生 `SlTable`，中英文、三个桌面视口、鼠标、真实键盘焦点、对比度、布局和控制归属均未复现缺陷。
> 最新 Attempt 仍不能写 `passed`，因为本 change 仍在 `openspec/changes/` 中，尚未归档，且仓库中不存在唯一的 delivery commit。该阻塞来自 Skill 的 Change-Commit 交付门槛，不是本次前端视觉失败。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; ancestor of current `HEAD` |
| Application revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Selected active primary change | Exactly `1`: `sync-latest-sltable-native-search` |
| Isolated non-input | `liquid-glass-alert-notifications-v1`; not inspected or modified for this Attempt |
| Archive timing | Not archived; active path remains `openspec/changes/sync-latest-sltable-native-search/` |
| Planned archive path | `openspec/changes/archive/2026-11-17-sync-latest-sltable-native-search/`; not created in this Attempt |
| Delivery commit | Absent; `git log --all` found no delivery subject for this change and no `OpenSpec-Change: sync-latest-sltable-native-search` trailer |
| Planned delivery binding | One commit subject containing `[sync-latest-sltable-native-search]`, with implementation, archive, canonical specs and this verification record; exactly one `OpenSpec-Change: sync-latest-sltable-native-search` trailer |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `3`, status `ready` |
| Design Freeze | Present in `design.md`; no approved exception applies to this scope |
| Component library | Local `@shenlan/ui@0.1.0-alpha.0`, source commit `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d` |
| Surface | `web-workbench`, desktop Chromium, mouse and keyboard |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Locales | `zh-CN`, `en` |
| Live entry | `http://127.0.0.1:5173/solutions/solution_7cb7a124-ef17-476a-9397-844821b0a94f` |
| Local services | Vite `HTTP 200`; API `/healthz` `HTTP 200`, database and artifacts `ok` |

### Scope And Isolation

- Independent input was limited to `ACC-STRUCTURED-OBJECT-FIELDS-001@1` and the related requirement/scenarios in `specs/frontend-regression-guardrails/spec.md`.
- Product implementation was inspected read-only through `configuration-editor.tsx`, `editable-field-list.tsx`, `workbench.tsx` and `theme.css`.
- Tests were run read-only against the local services. No product code, component-library source, configuration, specs, design, tasks, acceptance registry/traceability, existing evidence file or service was changed.
- The unrelated `liquid-glass-alert-notifications-v1` draft was treated as an isolated non-input. It was not used to establish the selected active change, acceptance outcome or evidence.

### Surface Coverage

| Surface | Entry / state | Viewports | Input | Evidence | Result |
| --- | --- | --- | --- | --- | --- |
| `web-workbench` | Solution editor, compact `response_format` object, default/direct-field state | `1280x720`, `1440x900`, `1920x1080` | Mouse | Six bilingual screenshots and JSON measurements | Pass |
| `web-workbench` | Compact object add, rename, type change, value edit, remove, duplicate/empty validation | `1440x900` live route plus focused automation | Mouse and keyboard | Live DOM/computed-style inspection and focused suite | Pass |
| `web-workbench` | `labels` nested collection boundary | `1440x900` plus retained narrow compatibility coverage | Mouse and keyboard | Existing collection-boundary regression | Pass |
| `web-workbench` | Pointer focus and adjacent keyboard focus | `1440x900` live route | Mouse and real `Tab` / `Shift+Tab` | Computed focus outline, offset and contrast | Pass |

The contract motion profile is `signature`, intensity `restrained`, coverage `web-workbench`. This scope adds no page-level motion recipe and does not replace the native table disclosure recipe. No animation replay, displacement or layout jump appeared while exercising the direct-field and collection boundary; reduced motion was not independently re-sampled in this Attempt because no new motion implementation belongs to this acceptance scope.

### Requirement And Scenario Matrix

| Requirement / scenario | Independent observation | Result |
| --- | --- | --- |
| Compact object uses direct field rows | Runtime root exposes `data-configuration-object-fields="direct"`. `response_format` renders field name, type, value and remove action in aligned direct rows. | Pass |
| No nested table around compact object | Inside the direct object editor, nested `SlTable`, table search, table filter and table sort counts are `0 / 0 / 0 / 0`. No table toolbar or table frame surrounds the object. | Pass |
| Add field | Add action creates a draft row and focuses its real field-name input. | Pass |
| Rename field | Existing name can be edited in place; the saved key changes with the visible input. | Pass |
| Change type | Type select remains operable and updates the value control for the selected type. | Pass |
| Edit value | The value input or checkbox remains editable without losing the row or draft. | Pass |
| Remove field | Remove action removes the intended row without a second visible control or focus artifact. | Pass |
| Empty-name validation | Empty field name sets `aria-invalid="true"` and exposes localized actionable validation text; the draft remains editable. | Pass |
| Duplicate/reserved-name validation | Duplicate name sets `aria-invalid="true"` and exposes localized validation without discarding the draft. | Pass |
| Arrays and string lists remain native tables | `string-list` continues through the `SlTable`-backed `EditableFieldList`; saving and draft retention remain available. | Pass |
| Metric collections remain native tables | Collection editors retain the shared table surface and native query controls; no global `StructuredValueEditor` table removal occurred. | Pass |
| Variable mappings remain native tables | Variable mappings continue through the shared collection editor and retain the table-native search/filter/sort boundary. | Pass |
| Schema property collections remain native tables | Schema collections continue through the `objectLayout="table"` path. | Pass |
| Bilingual behavior | Both `zh-CN` and `en` render direct fields and localized validation without clipped or overlapping labels. | Pass |
| Desktop geometry | Required `1280x720`, `1440x900` and `1920x1080` viewports render without page-level horizontal overflow. | Pass |
| Mouse focus | Clicking the value input adds no outline, ring, halo or duplicate focus border to the input or its surface. | Pass |
| Keyboard focus | Real `Shift+Tab` reaches the native select trigger and shows one visible focus indicator: solid `2px rgb(23, 23, 23)`, offset `2px`; contrast approximately `17.93:1`. | Pass |
| Visual integrity | Direct rows use a stable `38px` rhythm; measured column top delta is `0px`; controls remain inside their containers and do not overlap. | Pass |
| Console health | Chromium console errors: `0` for all six locale/viewport combinations. | Pass |

### Visual And Interaction Measurements

| Check | Measurement | Result |
| --- | --- | --- |
| Direct row height | `38px` | Stable |
| Name/type/value column top alignment | Maximum top delta `0px` | Aligned |
| Direct object root bounds, `zh-CN` `1440x900` | `x=708`, `y=439.75`, width `651px`, height `94px`; fully inside editor content | Contained |
| Control bounds, `zh-CN` `1440x900` | `x=901.171875`, `y=441.75`, width `88px`, height `34px`; fully inside row | Contained |
| Page horizontal overflow | `0px` at all six locale/viewport combinations | Pass |
| Component ownership | Direct rows use the shared field/input/select/button surface; collection editors retain native `SlTable`. No second visible project-authored control skin was found. | Pass |
| Component artifact parity | Runtime ownership hashes matched the local source for `styles.css`, `Data/Table.js`, `Forms/SearchField.js` and `Workflow/FilterBar.js`. | Pass |

### Contrast

All measured visible text exceeded the required `4.5:1`; essential keyboard focus exceeded `3:1`.

| Text / state | Approximate contrast | Result |
| --- | --- | --- |
| Parameter label | `17.93:1` | Pass |
| Field-name value | `19.80:1` | Pass |
| Type value | `19.80:1` | Pass |
| Value input | `19.80:1` | Pass |
| Add-field action | `12.08:1` | Pass |
| Validation error | `8.19:1` | Pass |
| Keyboard focus indicator | `17.93:1` | Pass |

### Commands And Results

```powershell
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'
$env:PLAYWRIGHT_WORKERS='1'
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/structured-object-fields.spec.ts --project=chromium --workers=1
```

Result: `6/6 passed`, covering `zh-CN` and `en` at `1280x720`, `1440x900` and `1920x1080`.

```powershell
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/workspace.spec.ts --project=chromium --grep "inline nested array and output mapping" --workers=1
```

Result: `4/4 passed`, covering the collection boundary, draft retention and retained narrow compatibility coverage.

```powershell
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec vitest run src/configurationEditor.test.tsx
```

Result: `2/2 passed`.

```powershell
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
```

Result: valid.

| Check | Result |
| --- | --- |
| Vite `http://127.0.0.1:5173` | `HTTP 200` |
| API `http://127.0.0.1:8080/healthz` | `HTTP 200`; database `ok`, artifacts `ok` |
| Live Chromium six-combination inspection | Passed |
| Source/runtime component artifact comparison | Passed |
| OpenSpec strict validation | Passed |

### Evidence

Repository evidence:

- `acceptance/evidence/assets/sync-latest-sltable-native-search/structured-object-fields/response-format-before.png`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/structured-object-fields/zh-CN-1280x720-direct-fields.{png,json}`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/structured-object-fields/zh-CN-1440x900-direct-fields.{png,json}`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/structured-object-fields/zh-CN-1920x1080-direct-fields.{png,json}`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/structured-object-fields/en-1280x720-direct-fields.{png,json}`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/structured-object-fields/en-1440x900-direct-fields.{png,json}`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/structured-object-fields/en-1920x1080-direct-fields.{png,json}`

Controlled temporary outputs were kept outside the repository:

- `%TEMP%\sb-acceptance-attempt13-objects\`
- `%TEMP%\sb-acceptance-attempt13-collections\`

### Residual Limits And Verdict

- Frontend target scope: **pass**. No reproducible visual, focus, overflow, contrast, validation, collection-boundary or duplicate-component defect remains in the requested scope.
- Latest Attempt: **blocked**. The change is not archived and no unique delivery commit exists. The Skill explicitly prohibits final `passed` before that binding is created.
- Required next workflow action belongs to the delivery owner: complete independent acceptance, archive the change, update canonical specs and create the single delivery commit with the required trailers. This Attempt did not perform those writes because the acceptance-agent scope allows only `verification.md`.
- Existing repository delivery limitation: Go `1.26.10` has reachable `GO-2026-6859` in `net/http`, fixed in Go `1.26.11`. It was not rerun in this Attempt and is not a frontend visual failure or the basis of this Attempt's blocked verdict.
- Merge recommendation: do not merge this change as delivery-complete until the archive/delivery binding and existing repository delivery gates are resolved.

## Attempt 12: Solution 参数编辑器禁用减号圆形残留修复

> Latest Attempt: **PASS**。复验日期：2026-11-17，Asia/Shanghai。
>
> 本轮验收范围仅限 `SlNumberField` 边界禁用减号按钮的圆形背景残留，以及同一控件启用增量的原生 hover 与键盘焦点行为。未修改生产代码；`1280x720`、`1440x900`、`1920x1080` 的真实 Chromium 与聚焦 Playwright 回归均通过。仓库级 Go 漏洞仍是既有交付门禁阻塞，不判为本次前端失败。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; ancestor of current `HEAD` |
| Application revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Selected active change | Exactly `1`: `sync-latest-sltable-native-search` |
| Isolated non-input | `liquid-glass-alert-notifications-v1`; not inspected or modified for this Attempt |
| Delivery commit | Absent; no commit contains `OpenSpec-Change: sync-latest-sltable-native-search` |
| Surface | `web-workbench`, desktop Chromium, mouse and keyboard |
| Design contract | Version `3`, status `ready` |
| Design Freeze | Frozen, no approved exception |
| Live entry | `http://127.0.0.1:5173/solutions/solution_7cb7a124-ef17-476a-9397-844821b0a94f` |
| Browser | Chromium `153.0.8010.12`, headless, DPR `1`, browser zoom `100%` |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |

### Fix Ownership

- The production fix is in the project compatibility layer at `apps/web/src/theme.css`; no component-library source was edited.
- The broad project disabled-paint selector excludes slotted component internals. The native decrement button has `data-slot="number-field-decrement"`, so the project rule does not match or repaint it.
- Runtime audit found no project-authored `number-field-decrement`, `increment`, `stepper-visual` or `numberButton` selectors.
- Exactly one native label, decrement button, increment button, input and two visual slots own the control. No visible native input or second control skin remains outside the component.
- The enabled hover circle is owned by the native component library. The project layer neither replaces nor duplicates it.

### Acceptance Matrix

| Requirement | Independent observation | Result |
| --- | --- | --- |
| Disabled decrement at lower bound | Button and visual-slot backgrounds are `rgba(0, 0, 0, 0)`; border style `none`, border width `0`; `data-hovered=false` | Pass |
| Disabled decrement pointer inside | Remains fully transparent at all three viewports; no circular background or dashed project border appears | Pass |
| Disabled decrement after pointer exit | Remains fully transparent; no residual circular paint | Pass |
| Enabled increment hover | Native circle appears only while the pointer is inside: visual background `rgb(245, 245, 245)`, `data-hovered=true` | Pass |
| Enabled increment after exit | Visual background returns to transparent and `data-hovered=false` | Pass |
| Keyboard focus | Real Tab focus retains one visible native surface boundary at approximately `7.81:1`; no project outline, halo or second border appears | Pass |
| Pointer focus | Pointer activation adds no project focus decoration and preserves the native hover lifecycle | Pass |
| Control duplication | One native control owner; no second visible decrement/increment visual or retained project skin | Pass |
| Text and icon contrast | Label approximately `19.80:1`; help approximately `15.81:1`; enabled hover icon approximately `18.16:1`; disabled icon approximately `15.81:1` | Pass |
| Console and overflow | Browser console errors `0`; page horizontal overflow `0` at all required viewports | Pass |

### Commands And Results

Only the bounded regression was run; broad/full-suite reruns were intentionally stopped.

```powershell
$env:NUMBER_FIELD_NATIVE_EVIDENCE='1'
$env:PLAYWRIGHT_WORKERS='1'
$env:PLAYWRIGHT_PORT='4188'
pnpm exec playwright test e2e/number-field-native-surface.spec.ts --workers=1
```

| Command / check | Result |
| --- | --- |
| `number-field-native-surface.spec.ts` | `3/3 passed` at `1280x720`, `1440x900`, `1920x1080` |
| `openspec validate sync-latest-sltable-native-search --strict --no-interactive` | Passed |
| Source/CSS ownership audit | Passed; project broad disabled rule does not match the native decrement button |
| Live Chromium mouse/keyboard inspection | Passed at all three required viewports |
| `govulncheck ./...` | Existing delivery blocker: Go `1.26.10`, reachable `GO-2026-6859` in `net/http`; fixed in `1.26.11` |

### Evidence

Focused Playwright JSON and matching full-component screenshots:

- `acceptance/evidence/assets/sync-latest-sltable-native-search/number-field-native-1280x720.json`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/number-field-native-1280x720.png`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/number-field-native-1440x900.json`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/number-field-native-1440x900.png`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/number-field-native-1920x1080.json`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/number-field-native-1920x1080.png`

Before/after visual evidence:

- `acceptance/evidence/assets/sync-latest-sltable-native-search/number-field-disabled-before-1440x900.png`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/number-field-disabled-after-1440x900.png`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/number-field-disabled-pointer-exit-1440x900.png`

Controlled independent inspection assets:

- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt12\live-number-field\ownership-and-project-rule-audit-v2.json`
- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt12\live-number-field\keyboard-focus-verified.json`
- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt12\live-number-field\number-field-keyboard-focus-verified-{1280x720,1440x900,1920x1080}.png`
- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt12\live-number-field\number-field-disabled-hover-{1280x720,1440x900,1920x1080}.png`
- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt12\live-number-field\number-field-enabled-hover-{1280x720,1440x900,1920x1080}.png`

Earlier exploratory focus captures in the same temporary directory are not acceptance evidence.

### Residual Risk And Verdict

- The sibling `shenlan-UI-library` worktree contains uncommitted NumberField sizing/icon changes relative to `c21d1bb`. They concern geometry/icon sizing, not the reported gray hover paint; hover ownership remains native library CSS.
- Repository delivery remains blocked by pinned Go `1.26.10` and reachable `GO-2026-6859`, fixed by Go `1.26.11`. This is outside frontend acceptance and is not a frontend failure.
- Broad-suite stale assertions or resource timeouts were not rerun or fixed in this bounded Attempt.
- No product source, config, spec, design, task, acceptance registry/traceability entry or service was modified. The only repository source write is this verification report; the focused test refreshed its existing evidence files.

`Attempt 12 frontend verdict: PASS`

## Attempt 11: Plan 公式层级与原生 SlTable 最终独立复审

> Latest Attempt: **blocked**。复验日期：2026-11-17，Asia/Shanghai。
>
> Attempt 11 独立复核 `sync-latest-sltable-native-search` 的 Plan 指标编辑器与变量映射 SlTable。真实 Chromium 在 `1280x720`、`1440x900`、`1920x1080` 下确认：模板公式标题和只读公式位于变量映射表之前；表格外没有独立可见标题或帮助按钮；试算公式是 32px 圆形的共享 ghost 图标按钮，仅含 14px Lucide 播放图标并与标题行右缘对齐；点击打开原生 `SlDialog`，关闭后焦点回到原按钮；表格搜索、排序和过滤外观由原生 SlTable 持有，无重叠、双框、裁切或页面级横向溢出。
>
> 前端目标行为通过，未发现可复现视觉或交互缺陷。Latest Attempt 仍为 `blocked`，因为这是明确禁止归档与提交的预交付只读验收；按验收合同，`passed` 仅允许在对应 feature 工作流完成归档并创建该 change 的唯一 delivery commit 后成立。Attempt 10 已独立记录的交付门禁阻塞仍存在，本轮未重复运行该仓库级安全扫描。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; ancestor of current `HEAD` |
| Application revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Selected active change | Exactly `1`: `sync-latest-sltable-native-search` |
| Isolated non-input | `liquid-glass-alert-notifications-v1`; not inspected or modified for this Attempt |
| Delivery commit | Absent; no commit contains `OpenSpec-Change: sync-latest-sltable-native-search` |
| Surface | `web-workbench`, desktop Chromium, mouse and keyboard |
| Design contract | Version `3`, status `ready` |
| Design Freeze | Frozen, no approved exception |
| Live entry | `http://127.0.0.1:5173/plans/plan_4dabad26-62b7-484e-919b-d31c3994271c-formulas` |
| Services | Web returned HTTP `200`; API health returned HTTP `200` with database/artifacts `ok` |
| Browser | Chromium `153.0.8010.12`, headless, DPR `1`, browser zoom `100%` |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |

### Acceptance Matrix

| Requirement | Independent observation | Result |
| --- | --- | --- |
| Template hierarchy | DOM order is `模板公式` heading, read-only formula, then `.metric-variable-mappings`; the formula-to-table vertical gap is `16px` at all three viewports | Pass |
| No external mapping heading | Live page has `0` `.metric-variable-mappings`-external `变量映射` headings and `0` `帮助：变量映射` buttons; the table retains accessible label/caption `变量映射` | Pass |
| Per-row variable help | Mocked v3 focused test exposes `帮助：prediction` and `帮助：expected`; the live v1 plan has no variable descriptions, so rows correctly omit help triggers there | Pass |
| Tryout action | Shared `Button` visible surface is `32x32`, radius `50%`, variant behavior `ghost`; inner control is `30x32`; exactly one `14x14` Lucide SVG; no visible text; accessible name and title are `试算公式` | Pass |
| Heading alignment | Button right edge equals heading right edge at all three viewports; center-Y delta is `0px`; no horizontal overflow | Pass |
| Dialog and focus return | Clicking the action opens the existing `SlDialog` named `试算公式`; closing it removes the dialog and restores focus to the same tryout button | Pass |
| Pointer and keyboard focus | Pointer activation adds no outline or focus halo; real keyboard focus exposes one `2px` `rgb(23, 23, 23)` outline with `2px` offset | Pass |
| Native table ownership | Exactly one native `table-search`, one filter trigger and one sort control; retired search slots count `0`; controls stay inside the table and have no overlap | Pass |
| Search, sort and filter | Search expands to `288x30`, focuses immediately, shows no-results, collapses and returns focus; sort reverses `aria-sort` and keeps one SVG horizontally beside its label; filter bar exposes one native shell with native field, operator and actions | Pass |
| Geometry and overflow | Table local width equals its client width; page horizontal overflow is `0` at all required viewports; screenshots show no duplicate frame, clipping or overlapping toolbar content | Pass |
| Typography and motion | CDP reports `MiSans VF` for the Chinese heading and `IBM Plex Mono` for the formula; reduced-motion transition and animation durations resolve to `1e-05s` | Pass |
| Console health | Browser console error count is `0` | Pass |

### Contrast

The live formula editor was settled with reduced motion before sampling. Effective backgrounds were composed through ancestor opacity and alpha layers; text and icons meet the contract's `4.5:1` threshold.

| Element | Foreground / effective background | Ratio |
| --- | --- | --- |
| `模板公式` heading | `rgb(23, 23, 23)` / `rgb(255, 255, 255)` | `17.93:1` |
| Read-only formula | `rgb(23, 23, 23)` / `rgb(243, 243, 243)` | `16.16:1` |
| Native table caption | `rgb(10, 10, 10)` / `rgb(255, 255, 255)` | `19.80:1` |
| Native table header | `rgb(10, 10, 10)` / `rgb(255, 255, 255)` | `19.80:1` |
| Native sort control | `rgb(34, 34, 34)` / `rgb(245, 245, 245)` | `14.59:1` |
| Tryout play icon | `rgb(99, 99, 99)` / `rgb(255, 255, 255)` | `6.01:1` |
| Native search trigger | `rgb(10, 10, 10)` / `rgb(255, 255, 255)` | `19.80:1` |
| Native filter trigger | `rgb(95, 95, 95)` / `rgb(255, 255, 255)` | `6.39:1` |

### Commands And Results

| Command / check | Result |
| --- | --- |
| Focused formula Playwright group: `template-variable-bindings.spec.ts --grep "plan formula uses a compact trailing play action before native variable mappings"` | `1 passed` |
| Native table Playwright group: `sltable-control-surfaces.spec.ts --grep "latest native SlTable search and surfaces"` | `3/3 passed` across the required desktop viewports |
| Live Chromium inspection | DOM order, labels, action geometry, dialog/focus behavior, native table surfaces and overflow checked at all three viewports |
| Live contrast scan | All sampled formula, table, sort and icon targets passed `4.5:1` |
| Reduced motion | Transition and animation duration `1e-05s`; no residual motion artifact observed |
| Console | `0` errors |

The full repository `verify`, full Playwright suite, lint, typecheck and production build were not rerun in this read-only Attempt because the requested acceptance scope is the Plan formula hierarchy, tryout action and native table surfaces. This is a stated coverage limit, not a passed result for those unexecuted commands.

### Evidence

Focused Playwright evidence:

`C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt11\focused\`

- `plan-formula-layout-1280x720-zh-CN.png`
- `plan-formula-layout-1440x900-zh-CN.png`
- `plan-formula-layout-1920x1080-zh-CN.png`
- `plan-formula-layout-computed.json`

Live API-backed Chromium evidence:

`C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt11\live\`

- `plan-formula-live-1280x720-zh-CN.png`
- `plan-formula-live-1440x900-zh-CN.png`
- `plan-formula-live-1920x1080-zh-CN.png`
- `plan-mapping-search-expanded-1440x900-zh-CN.png`
- `plan-mapping-search-no-results-1440x900-zh-CN.png`
- `plan-mapping-filter-1440x900-zh-CN.png`
- `plan-formula-tryout-dialog-1440x900-zh-CN.png`
- `live-observations.json`

No product source, config, spec, design, task, acceptance registry/traceability entry, service or repository evidence asset was modified by this Attempt. The only repository write is this verification report.

### Residual Limits

- Runtime coverage is Chromium `153.0.8010.12` on the local Windows host; Firefox, WebKit, Safari and Edge are not claimed.
- The live v1 plan has no variable descriptions; per-row variable help was verified through the focused v3 fixture rather than the live v1 data.
- The unrelated `liquid-glass-alert-notifications-v1` draft is outside this acceptance and was not used as input.
- Repository delivery remains pre-archive and pre-commit by instruction. The known Go `1.26.10` / `GO-2026-6859` blocker recorded independently in Attempt 10 was not rerun or reclassified here.

### Verdict

`Attempt 11 verdict: blocked`

Frontend acceptance for the Plan formula hierarchy, tryout button, focus return and native SlTable surfaces is **passed**. Latest Attempt remains `blocked` until the change is archived and its unique delivery commit is created under the project workflow, with the separately recorded delivery gate resolved or explicitly accepted. Do not claim repository delivery passed, archive this change, or create a `Verification: passed` delivery commit from this report.

## Attempt 10: 原生 SlSidebar 独立复审

> Latest Attempt: **blocked**。复验日期：2026-11-17，Asia/Shanghai。
>
> Attempt 10 不沿用 Attempt 9 的侧栏结论。独立源码审计和真实 Chromium/Playwright 复验确认：`AppShell.tsx` 直接向 `SlSidebar` 提供 `header`、`items`、`presentation`、`expanded`、`activeKey` 与 `onNavigate`，项目不再组合 `SlSidebarHeader`、`SlSidebarNav` 或 `SlSidebarToggle`；项目 CSS 不再保留 `.app-sidebar`、`.sidebar-brand-lockup`、原生宽度 token 覆盖或固定 `200px`/`72px` 侧栏轨道。运行时展开宽度为原生 `224px`、收起宽度为 `56px`，主内容起点分别同步为 `224px`/`56px`。
>
> 前端验收通过：三档桌面视口、展开/收起、刷新持久化、中英文、当前项、指针/键盘焦点、收起态提示、窄屏覆盖层、Escape 关闭与焦点归还、最后一个导航项可达及页面无横向溢出均通过。Latest Attempt 仍为 `blocked` 的唯一交付阻塞是仓库固定 Go `1.26.10` 独立复现 `GO-2026-6859`，修复版本为 `go1.26.11`；不得归档或创建 `Verification: passed` delivery commit。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`; `dev` is an ancestor of current `HEAD` |
| Application revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench` |
| Active primary changes | Exactly `1`, `sync-latest-sltable-native-search` |
| Unrelated active draft | `liquid-glass-alert-notifications-v1`; isolated and not treated as this change input |
| Existing archived changes on branch | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` |
| Protected branch audit | `dev=0`, `test=0`, `main=0` active OpenSpec changes |
| Delivery commit | Absent; no commit contains `OpenSpec-Change: sync-latest-sltable-native-search` |
| Surface | `web-workbench` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `3`, status `ready` |
| Design Freeze | `openspec/changes/sync-latest-sltable-native-search/design.md`, frozen, no approved exception |
| Component library | Local `@shenlan/ui@0.1.0-alpha.0`, source commit `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d` |
| Runtime | API `http://127.0.0.1:8080/healthz` returned `200` with database/artifacts `ok`; Vite `http://127.0.0.1:5173/tasks` returned `200` |
| Browser | Chromium `153.0.8010.12` through Playwright, headless, DPR `1`, browser zoom `100%` |
| Desktop viewports | `1280x720`, `1440x900`, `1920x1080` |
| Compatibility viewports | `860x720`, `620x720`; existing narrow evidence rechecked at `750x413` |
| Input | Real mouse pointer and real Tab keyboard paths |
| Motion | Contract profile `signature`, intensity `restrained`, coverage `web-workbench`; native rail transition `0.3s cubic-bezier(0.16, 1, 0.3, 1)` |

Change-Commit Binding remains structurally valid for the in-progress change: one selected primary change, zero protected-branch active changes, no matching delivery commit, and the unrelated alert draft remains isolated.

### Design Freeze And Provenance

| Frozen item | Independent observation |
| --- | --- |
| Shell ownership | `SlSidebar` directly owns the visible header, brand mark, navigation tree, selection flow, collapse control and collapsed rail |
| Application responsibility | `AppShell.tsx` supplies localized route data, icons, overlay/inline presentation, expanded state, active route key and navigation callback only |
| Native geometry | `--sl-component-sidebar-width-expanded: 14rem` resolves to `224px`; `--sl-component-sidebar-width-collapsed: 3.5rem` resolves to `56px` |
| Shell grid | `.app-shell` uses `grid-template-columns: auto minmax(0, 1fr)`; no project fixed `200px`/`72px` track |
| Project shell selectors | Source audit found no `.app-sidebar`, `.sidebar-brand-lockup`, `SlSidebarHeader`, `SlSidebarNav`, `SlSidebarToggle`, native width-token override or fixed sidebar-width selector |
| Surface recipe | Native sidebar surface, border, radius, typography, row height, selected state, hover state and collapse/flyout interaction remain library-owned |
| Approved exceptions | None |

The detached source artifacts from clean commit `c21d1bb` match the installed consumer exactly for the audited files:

| Artifact | Source / installed SHA-256 | Result |
| --- | --- | --- |
| `styles.css` | `9A15EE0C9A055C71A065BC4BE9F869BE423CB85901726C516562CD94E5D44E2B` | Exact match |
| `components/Data/Table.js` | `90651550EC4121483C18471AF290D2D21AA75DADBFB1BA4C2790B2C422086D4B` | Exact match |
| `components/Forms/SearchField.js` | `7AC448F1539B04507E54DFB0CFE20895D3E8A2677DBDE4810DE894EB4BF8833B` | Exact match |
| `components/Forms/Field.js` | `2FAF714BCD35849548882551DD672973E41A24C5D151294C3D7B715FA4DD41FC` | Exact match |
| `components/Workflow/FilterBar.js` | `42071CE8B3C512F4FF25E77DF2C48700D52F49067CB100370D3345E06A4AFFCB` | Exact match |

The sibling source checkout has unrelated dirty changes and was not used as an input. The detached `c21d1bb` worktree reports two generated files as modified by newline normalization, but their worktree blobs exactly equal the committed blobs (`8467afc0fd85c121809f1efb312ab474363e809c` and `0065687b2adac43d849d52f6b72ef5edefd69515`).

### Runtime Coverage

| Check | Independent observation | Result |
| --- | --- | --- |
| Direct native owner | Each inline desktop state exposed exactly one `[data-slot="sidebar"]`, one native header, one native nav and one native toggle; project `.app-sidebar`/`.sidebar-brand-lockup` count was `0` | Pass |
| Expanded `1280x720` | Rail `224x720`; main start `x=224`; grid `224px 1056px`; document `1280/1280` | Pass |
| Expanded `1440x900` | Rail `224x900`; main start `x=224`; grid `224px 1216px`; document `1440/1440` | Pass |
| Expanded `1920x1080` | Rail `224x1080`; main start `x=224`; grid `224px 1696px`; document `1920/1920` | Pass |
| Collapse | Rail becomes `56px`; main start becomes `x=56`; grid `56px 1384px`; nine native rail items remain | Pass |
| Persistence | Collapse changed storage from `false` to `true`; reload preserved `data-expanded="false"` and `56px`; expanding again restored `224px` and storage `false` | Pass |
| Current route | `/tasks` exposes exactly one current item and one visible selection indicator; expanded label is `任务`/`Tasks`, and collapsed inner button has `aria-current="page"` | Pass |
| Chinese labels | `总览 / 方案模板 / 评测模板 / 数据集 / 任务 / 方案 / 评测计划 / 定时任务 / 运行结果`, all nine visible | Pass |
| English labels | `Overview / Solution templates / Evaluation templates / Datasets / Tasks / Solutions / Benchmark plans / Scheduled tasks / Runs`, all nine visible | Pass |
| Pointer focus | Pointer activation left no `:focus-visible` node and no focus outline; pointer state did not preserve a ring | Pass |
| Keyboard focus | Tab order was skip link -> native toggle -> first native navigation item and then out of the sidebar; exactly one `:focus-visible` node existed at each stop | Pass |
| Toggle accessibility | Expanded control exposes `aria-label="收起侧边栏"`; collapsed control exposes `aria-label="展开侧边栏"` and `aria-expanded="false"` | Pass |
| Hover and collapsed tooltip | Expanded item hovered to native `rgb(237,237,237)` with `rgb(10,10,10)` text; hovering the collapsed current item exposed its `任务` tooltip at opacity `1` | Pass |
| Expanded current contrast | `rgb(250,250,250)` on native selected surface `rgb(10,10,10)`, ratio `18.968:1`; label opacity `1` | Pass |
| Normal navigation contrast | `rgb(10,10,10)` on canvas `rgb(246,246,246)`, ratio `19.798:1`; label opacity `1` | Pass |
| Typography | Navigation label computed `13px/17.55px`, letter spacing `normal`, font stack begins with `Outfit Variable` and `MiSans VF` | Pass |
| Overlay `860x720` | Component-owned overlay covers the viewport, opens a `288`px native panel, exposes nine items and keeps the current `/tasks` item; document `860/860` | Pass |
| Overlay `620x720` | Native panel remains fully operable inside the viewport; document `620/620`; all nine items and the last item remain reachable | Pass |
| Overlay close | Escape closes the overlay, restores the open trigger and reports `aria-expanded="false"` | Pass |
| Overlay navigation | Selecting the last item navigates to `/runs`, removes the overlay and leaves the trigger collapsed | Pass |
| Short compatibility height | At `750x413`, native nav body is internally scrollable (`clientHeight=302`, `scrollHeight=444`); the last item becomes visible at `y=333.92` without page overflow | Pass |
| Page overflow | Every inspected desktop and narrow viewport reported `documentElement.scrollWidth == clientWidth` | Pass |
| Visual integrity | Fresh expanded, collapsed, keyboard-focus, English and overlay screenshots show no duplicate rail, duplicate label, border/focus stack, clipping, overlap or page-level horizontal overflow | Pass |

### Existing Screenshot Review

The existing directory `acceptance/evidence/assets/sync-latest-sltable-native-search/native-sidebar-20261117/` contains:

- `native-sidebar-expanded-1280x720.png`
- `native-sidebar-expanded-1440x900.png`
- `native-sidebar-expanded-1920x1080.png`
- `native-sidebar-collapsed-1440x900.png`
- `native-sidebar-overlay-750x413.png`

Independent image inspection confirms the same native header, brand mark, navigation rows, selected surface, collapse control and overlay treatment. The short-height overlay intentionally needs internal navigation scrolling to reach later destinations; this is native local scrolling rather than page overflow or clipping.

### Commands And Results

| Command / check | Result |
| --- | --- |
| API health and Vite entry | API database/artifacts `ok`; Vite `/tasks` returned `200` |
| Source/DOM owner audit | Direct `SlSidebar` composition; old sidebar selectors and project rail-width overrides absent |
| Live Chromium sidebar matrix | Required desktop and narrow evidence captured successfully; console error count `0` |
| Focused Playwright sidebar group | `5/5 passed`: desktop compactness, collapse persistence, Chinese layout, English layout and narrow overlay/touch target |
| Focused Vitest source ownership test | `src/ui.test.tsx`: `8/8 passed` in `122.69s` |
| OpenSpec strict validation | `Change 'sync-latest-sltable-native-search' is valid` |
| Pinned Go version | `go1.26.10 windows/amd64` |
| Pinned `govulncheck ./...` | `GO-2026-6859` reachable in standard-library `net/http@go1.26.10`; fixed in `go1.26.11` |

The full Vitest suite, full `workspace.spec.ts`, typecheck, lint, production build and full repository `verify` were not rerun in Attempt 10 because the requested stop condition explicitly excludes new heavy suites. Earlier results remain historical implementation context, not new independent claims in this Attempt.

### Evidence

Repository evidence reviewed without modification:

`acceptance/evidence/assets/sync-latest-sltable-native-search/native-sidebar-20261117/`

Temporary read-only Attempt 10 runtime evidence:

`C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt10\`

| Evidence | Purpose |
| --- | --- |
| `live-sidebar-attempt10.json` | Desktop geometry, current item, bilingual labels, overlay behavior, contrast and overflow |
| `live-sidebar-attempt10-supplement.json` | Corrected persistence, accessible toggle/current item, hover and keyboard focus chain |
| `live-sidebar-attempt10-focus-supplement.json` | Focus order, collapsed current semantics, tooltip and `750x413` short-height scrolling |
| `live-sidebar-expanded-{1280x720,1440x900,1920x1080}.png` | Live API-backed expanded native sidebar |
| `live-sidebar-collapsed-1440x900.png` | Live collapsed native rail |
| `live-sidebar-en-1440x900.png` | English native sidebar |
| `live-sidebar-keyboard-sidebar-focus-1440x900.png` | One visible keyboard focus indicator on the native toggle |
| `live-sidebar-keyboard-item-focus-1440x900.png` | One visible keyboard focus indicator on a native navigation item |
| `live-sidebar-overlay-{860x720,620x720,750x413}.png` | Native overlay at required compatibility widths and short height |
| `live-sidebar-collapsed-current-hover-1440x900.png` | Collapsed current item and native tooltip |

No product source, config, OpenSpec spec/design/tasks/plan, acceptance registry/traceability, existing evidence asset, archive or commit was modified.

### Residual Limits

- Browser coverage is Chromium `153.0.8010.12` on the local Windows host only; Firefox, WebKit, Safari, Edge and mobile/touch devices are not claimed.
- The retained narrow behavior is compatibility coverage, not a new mobile support promise.
- Full repository delivery remains blocked by the pinned Go toolchain vulnerability; this is separate from the passing frontend acceptance result.
- No archive and no delivery commit were created.

### Verdict

`Attempt 10 verdict: blocked`

Frontend acceptance: **passed** for the independently inspected native `SlSidebar` migration. The sole delivery blocker is the independently reproduced `GO-2026-6859` in pinned Go `1.26.10`; upgrading to `go1.26.11` requires the separately approved security/toolchain change. Do not archive this change or create a `Verification: passed` delivery commit until that blocker is resolved or an approved exception is recorded.

## Attempt 9: c21d1bb 原生控件独占与最终前端复审

> Latest Attempt: **blocked**。复验日期：2026-11-17，Asia/Shanghai。
>
> 独立 Chromium/Playwright 复核确认 Web 实际消费本地 `@shenlan/ui@0.1.0-alpha.0` 的干净提交内容 `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d`。Attempt 9 重新覆盖原生 SlTable 搜索、排序、过滤、分页、行选择、一级目录直连布局、嵌入式表格、字段、文件、数字、日期、组合框、内联编辑和侧栏，未复现重复 owner、表头文字框堆叠、排序箭头换行、双侧焦点框、FilterBar 第二皮肤、表格外白框、重复标题、裁切或页面级横向溢出。
>
> 前端在已检查的桌面 Chromium 范围内通过；Latest Attempt 仍为 `blocked`，因为仓库固定的 Go `1.26.10` 可复现可达的 `GO-2026-6859`，修复版本为 `go1.26.11`。该安全工具链升级未获显式批准，因此不得归档、不得创建 `Verification: passed` delivery commit，也不得声称仓库整体已交付。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| Application revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench` |
| Active primary changes | Exactly `1`, `sync-latest-sltable-native-search` |
| Unrelated active draft | `liquid-glass-alert-notifications-v1`; isolated, not inspected as an acceptance input and not modified |
| Existing archived changes on branch | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` |
| Protected branch audit | `dev=0`, `test=0`, `main=0` active OpenSpec changes |
| Delivery commit | Correctly absent; no commit contains `OpenSpec-Change: sync-latest-sltable-native-search` |
| Planned delivery subject | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Planned archive path | `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search` |
| Surface | `web-workbench` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `2`, status `ready` |
| Design Freeze | `openspec/changes/sync-latest-sltable-native-search/design.md`, frozen, no approved exception |
| Component library | Local `@shenlan/ui@0.1.0-alpha.0`, clean source content `c21d1bb` |
| Runtime | API `http://127.0.0.1:8080` returned `200` with database/artifacts `ok`; Vite `http://127.0.0.1:5173/tasks` returned `200` |
| Browser | Chromium `153.0.8010.12` through Playwright, headless, DPR `1`, browser zoom `100%` |
| Viewports | `1280x720`, `1440x900`, `1920x1080`; defect reproduction at `750x413` |
| Input | Real mouse pointer and keyboard paths |
| Motion | Contract profile `signature`, intensity `restrained`, coverage `web-workbench` |

Change-Commit Binding is structurally valid for an in-progress change: one selected primary change, no protected-branch active changes, no matching delivery commit, and the unrelated alert draft remains isolated.

### Component Library Provenance

The detached source worktree is `D:\MyProject\shenlan-ai\shenlan-UI-library-c21d1bb-clean-20261117`, at commit `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d`.

| Artifact | Source / installed SHA-256 | Result |
| --- | --- | --- |
| `dist/styles.css` | `9A15EE0C9A055C71A065BC4BE9F869BE423CB85901726C516562CD94E5D44E2B` | Exact match |
| `dist/components/Data/Table.js` | `90651550EC4121483C18471AF290D2D21AA75DADBFB1BA4C2790B2C422086D4B` | Exact match |
| `dist/components/Forms/SearchField.js` | `7AC448F1539B04507E54DFB0CFE20895D3E8A2677DBDE4810DE894EB4BF8833B` | Exact match |
| `dist/components/Forms/Field.js` | `2FAF714BCD35849548882551DD672973E41A24C5D151294C3D7B715FA4DD41FC` | Exact match |
| `dist/components/Workflow/FilterBar.js` | `42071CE8B3C512F4FF25E77DF2C48700D52F49067CB100370D3345E06A4AFFCB` | Exact match |

The detached source worktree reports two generated files as modified because of CRLF normalization, but their worktree blobs equal the committed blobs: `8467afc0fd85c121809f1efb312ab474363e809c` and `0065687b2adac43d849d52f6b72ef5edefd69515`. The installed Vite prebundle contains native `data-slot="table-search"` and no retired `table-search-form`.

### Design Freeze And Page Mapping

| Frozen item | Observed |
| --- | --- |
| Page archetypes | `table-first-catalog`, `document-detail`, `run-evidence-table`, `inline-structured-list` |
| Primary catalog composition | `PageHeader -> TableCatalog -> ResourceTable -> SlTable`; no visible repeated catalog heading or outer white panel |
| Native table frame | The `SlTable` root is the only visible table frame, radius, shadow and overflow boundary |
| Search owner | Latest native `SlSearchField` inside `SlTable`; no page-level table search |
| Filter owner | Native `SlFilterBar` shell and slots; no project field, operator, value or footer composition |
| Shared control owner | Public latest `@shenlan/ui` controls; project adapters only translate business values, events, focus and routing |
| Icons | Lucide React |
| Token changes | None |
| New recipes | None |
| Approved exceptions | None |

Actual mappings include:

- Primary catalogs and all `ResourceTable` consumers use native `SlTable` search, sort, filter, selection and pagination.
- Task and Dataset editors use native tabs, fields, selects, comboboxes, inline editing and nested `SlTable`.
- Schedule editing uses one native `SlForm`, three `SlFormSection`s, native comboboxes, date picker, number field and switch.
- Shared shell uses `SlSidebar`; status uses `SlDot`; file, loading, skeleton and description surfaces use their public library owners.

### Surface And Requirement Coverage

| Requirement / scenario | Independent observation | Result |
| --- | --- | --- |
| Latest build is consumed | Source/install hashes match for table, search, field, filter and theme; installed DOM exposes the latest native search slot | Pass |
| Native search is the only table search | `/tasks` baseline at all three viewports has exactly one native search root, one trigger and zero retired search slots | Pass |
| Open, submit, clear and collapse | Real pointer and keyboard paths expand the native search, focus the input, show localized no-results, clear back to data and return focus on collapse | Pass |
| Pointer and keyboard focus | Pointer search surface has no project outline, ring, halo or second border; keyboard path retains one native focus indication | Pass |
| Native table visual anatomy | Toolbar, search, header, rows, cells, filter and pagination retain native border, radius, shadow, spacing and state surfaces | Pass |
| Primary catalog layout | All eight primary catalogs pass direct full-width `SlTable` layout checks at `1280x720`, `1440x900` and `1920x1080`; English `1440x900` also passes | Pass |
| No outer table panel or duplicate title | `/tasks` has one visible `h1`, zero visible catalog `h2`, transparent full-width catalog region and no project table frame | Pass |
| Native filter bar | Draft exposes one shell and exactly one each of field, operator, value, remove, add, clear, reset and apply slots; no second project shell is present | Pass |
| Filter disabled/editing states | Native value surface remains transparent with one library border and shadow; no gray fill, dashed border or duplicate focus frame | Pass |
| Sortable header content | One sort icon, placed to the right of the label, vertically centered, no overlap or second row; native activation continues to update `aria-sort` | Pass |
| Row selection | Checked row has one `16.797x16.797` native indicator; wrapper background is transparent, all border widths are `0` and box shadow is `none` | Pass |
| Primary page overflow | `documentElement.scrollWidth == clientWidth` for inspected catalog and editor pages | Pass |
| Embedded tables | Task contract shows `20` tables, each with one toolbar, one native search root, zero retired slots, one sort control and one filter trigger | Pass |
| Embedded local overflow | Dataset versions keeps page overflow `0` and scrolls locally (`clientWidth=683`, `scrollWidth=768`) | Pass |
| Inline editing | Inline edit opens exactly one input in `editing` state; focused Chromium verifies Enter commit, Escape restore and focus return | Pass |
| Schedule form | One native form, three native sections, two comboboxes, one date picker, one number field and one shared switch are visible | Pass |
| Field labels | Schedule shows one painted field label; accessible-only duplicate labels remain clipped and are not visible copy | Pass |
| Sidebar | Expanded `200px` and collapsed `72.078px`; no overlap, duplicate rail or native button skin; keyboard focus remains reachable | Pass |
| Text and control contrast | Focused conformance states for default, hover, pressed, selected, disabled and keyboard focus pass; no new readable-text contrast failure observed | Pass |
| Reduced motion | Initial/runtime reduced motion settles with `animationDuration` and `transitionDuration` effectively `1e-05s`; search remains expanded and input focused | Pass |
| Runtime integrity | Live audit recorded zero console errors, page errors and failed requests | Pass |

### Visual Findings

- Native table headers show one label and one arrow on a horizontal line. The rounded header control is the latest library sort surface, not a project-created text box.
- Search collapsed, expanded, keyboard-focused, submitted, no-results and cleared states all retain one native shell and one native action group.
- Native `SlFilterBar` is a single popover with native condition controls and footer actions. No gray fill, dashed outline or second project button row was visible.
- A checked row has one native checkbox box inside a transparent project selection column. No second wrapper border or inset shadow is visible.
- Primary catalog tables occupy the former white region directly. The table's own one-pixel border, radius and shadow remain; the page adds no white outer card or duplicate large title.
- Schedule, Task and Dataset editors keep labels, controls, descriptions, tabs and actions inside their containers without visible clipping or overlap.
- Dataset “编辑方式” inspection confirmed the apparent close vertical spacing is the native selected-tab layout, not stacked controls.
- No page-level horizontal overflow, runtime error, failed request or repeated focus/decorative frame was reproduced in the inspected desktop scope.

### Commands And Results

| Check | Result |
| --- | --- |
| Focused `frontend-design-conformance.spec.ts`, `sltable-control-surfaces.spec.ts`, `table-catalog-layout.spec.ts` | `27/27 passed`, exit `0` |
| Focused `editable-lists.spec.ts` | `12/12 passed`, exit `0` |
| Attempt 9 live Chromium audit | Exit `0`; screenshots and DOM/state JSON captured |
| Attempt 9 embedded-table audit | Exit `0`; 20 Task-contract tables and one Dataset-versions table inspected |
| Production-preview native-search performance | `9/9` samples passed; no long task above `50ms`; maximum CLS about `0.003034`; input focused in every sample |
| Native transition | `170ms` library-owned transition for search disclosure; no delayed real result observed |
| Web Vitest | `23 files`, `95 tests passed` |
| Web lint | Exit `0`; `0 errors`, four existing warnings |
| Web typecheck | Passed |
| Web production build | Passed; existing large-chunk warning retained |
| Web design-system check | Passed |
| Translation and bilingual check | All `845` Web translation keys mapped |
| OpenSpec strict validation | Change valid |
| Pinned `govulncheck ./...` | Exit `3`; reachable `GO-2026-6859` in `net/http@go1.26.10`, fixed in `go1.26.11` |
| Complete repository `verify` | Earlier run passed through all preceding stages and stopped at the same vulnerability; Attempt 9 independently reproduced the blocking scan but did not claim a new complete pass |

The dev-server audit recorded occasional `51–68ms` warm-up long tasks, so it is not used as the production performance result. Only the nine quiet production-preview samples support the performance pass.

The live-audit log retains two earlier evidence-script retries that attempted to click the hidden checkbox input beneath its native indicator. The final audit targeted the user-visible native hit area and exited `0`; the retries were test-tooling selector mistakes, not reproduced product failures.

### Evidence

Attempt 9 evidence directory:

`acceptance/evidence/assets/sync-latest-sltable-native-search/attempt-9-20261117/`

| Evidence | Purpose |
| --- | --- |
| `attempt-9-focused-chromium.txt` | Independent focused Chromium `27/27` run |
| `attempt-9-editable-lists.txt` | Independent editable-list Chromium `12/12` run |
| `attempt-9-live-audit.json`, `attempt-9-live-audit.txt` | Viewports, native ownership, table geometry, search/filter/selection, reduced motion and runtime errors |
| `attempt-9-production-performance.json`, `attempt-9-production-performance.txt` | Nine production-preview long-task, CLS, focus and transition samples |
| `attempt-9-embedded-tables.json`, `attempt-9-embedded-tables.txt` | Twenty Task-contract tables, embedded Dataset-versions table, local overflow and inline edit |
| `attempt-9-library-hashes.json` | Source/install hash lock |
| `attempt-9-govulncheck.txt` | Independent pinned security-gate result |
| `tasks-native-*.png` | Collapsed, expanded, keyboard, no-results, sort, filter, selected-row and responsive table states |
| `schedule-native-form-1440x900.png` | Native form, date, number, combobox and switch composition |
| `task-editor-*.png` | Native editor tabs, nested tables and inline editing |
| `dataset-editor-*.png` | Native Dataset editor and data-version tables |
| `sidebar-collapsed-1440x900.png` | Collapsed shell containment |
| `playwright-artifacts/`, `playwright-editable-artifacts/`, `production-preview.log` | Raw runner, failure and preview context |

### Blockers And Residual Limits

1. Repository delivery remains blocked by reachable `GO-2026-6859` in pinned Go `1.26.10`. The known fix is `go1.26.11`; changing the supported toolchain is a security/configuration action that requires explicit approval.

2. The latest focused suites and full Attempt 9 frontend evidence pass, but the repository cannot receive `Verification: passed` while `govulncheck` fails. Archive and delivery commit remain prohibited.

3. Browser scope is desktop Chromium only. Firefox, WebKit, Safari, Edge, mobile, touch and pen paths are not claimed.

4. Chinese IME composition was not newly simulated in Attempt 9; retained focused tests and prior interaction coverage remain the available evidence.

5. Dev-server warm-up performance occasionally exceeded the long-task budget. The production-preview result is the performance verdict; no dev-server performance pass is claimed.

6. No product code, configuration, spec, design, task list, acceptance registry/traceability, user draft, archive, service or commit was modified by this acceptance. The only tracked acceptance write is this `verification.md`; all other writes are Attempt 9 evidence assets.

### Verdict

`Attempt 9 verdict: blocked`

The inspected `web-workbench` surface consumes the latest `c21d1bb` artifacts and exposes one visible native owner for each migrated semantic control. Native SlTable search, sort, filter, pagination, row selection, primary catalog layout, embedded tables, forms and shell interactions passed independent Chromium and visual checks. No reproducible frontend defect remained in the inspected desktop scope.

Repository delivery remains blocked by reachable `GO-2026-6859` in pinned Go `1.26.10`. Do not archive or create the delivery commit until the supported toolchain is upgraded to `go1.26.11` under explicit approval or another approved security disposition is recorded.

## Attempt 8: c21d1bb 原生控件与表格最终复审

> Latest Attempt: **blocked**。复验日期：2026-11-17，Asia/Shanghai。
>
> 独立 Chromium 复核确认 Web 实际消费的本地组件库为干净提交 `c21d1bb1c5af68a70184d127d2a9a00dbd98a52d`；五个关键构建产物与安装包 SHA-256 完全一致，Vite 预构建包含原生 `table-search`，不包含退役的 `table-search-form`。当前 `/tasks` 只显示一个 `SlTable` 原生搜索根、一个原生 `SlFilterBar` 和一套原生行选择 checkbox；计划编辑、定时任务、模板导入、内联编辑和侧栏均暴露对应的 `@shenlan/ui` 原生语义与可见 owner。
>
> 本次未复现新的前端视觉、布局、焦点、裁切、穿层或页面级横向溢出缺陷。计划编辑的 `SlComboBox` 能打开一个原生 listbox；定时任务使用一个 `SlForm`、三个 `SlFormSection`、原生日期、数字、组合框和开关；模板导入只有 `SlFileUpload` 的内部文件输入；行内编辑 Enter 提交后焦点回到编辑按钮，Escape 恢复且不提交。
>
> Latest Attempt 仍为 `blocked`，原因是仓库固定的 Go `1.26.10` 在独立的 pinned `govulncheck ./...` 中复现 `GO-2026-6859`，修复版本为 `1.26.11`。这是交付与安全门禁阻塞，不是已复现的前端验收缺陷。按照本次最新指令，完整 workspace E2E 在观察到 `228` 个测试连续通过后被中止，未继续新增长时间检查；因此本文不把它声称为完整套件通过。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| Application revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench` |
| Active primary changes | Exactly `1`, `sync-latest-sltable-native-search` |
| Unrelated active draft | `liquid-glass-alert-notifications-v1`; isolated, not inspected as part of this acceptance and not counted as a pass input |
| Existing archived changes on branch | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` |
| Protected branch audit | `dev=0`, `test=0`, `main=0` active OpenSpec changes |
| Delivery commit | Correctly absent; no commit binds `OpenSpec-Change: sync-latest-sltable-native-search` |
| Planned delivery subject | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Planned archive path | `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search` |
| Surface | `web-workbench` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `2`, status `ready` |
| Design Freeze | `openspec/changes/sync-latest-sltable-native-search/design.md`, frozen, no approved exception |
| Runtime | API `http://127.0.0.1:8080` healthy (`database=ok`, `artifacts=ok`); Vite `http://127.0.0.1:5173/tasks` returned `200` |
| Browser | Chromium `153.0.8010.12` through Playwright, headless, DPR `1`, browser zoom `100%` |
| Viewport | Attempt 8 live checks at `1440x900`; prior focused coverage retains `1280x720`, `1440x900` and `1920x1080` |
| Input | Real mouse and keyboard paths |
| Motion | Contract profile `signature`, intensity `restrained`, coverage `web-workbench` |

Change-Commit Binding remains structurally valid for an in-progress change: one selected primary change, no protected-branch active changes, no delivery commit, and the unrelated alert draft was not modified or accepted as part of this change.

### Component Library Provenance

The source worktree is `D:\MyProject\shenlan-ai\shenlan-UI-library-c21d1bb-clean-20261117`.

| Artifact | Source / installed SHA-256 | Result |
| --- | --- | --- |
| `dist/styles.css` | `9A15EE0C9A055C71A065BC4BE9F869BE423CB85901726C516562CD94E5D44E2B` | Exact match |
| `dist/components/Data/Table.js` | `90651550EC4121483C18471AF290D2D21AA75DADBFB1BA4C2790B2C422086D4B` | Exact match |
| `dist/components/Forms/SearchField.js` | `7AC448F1539B04507E54DFB0CFE20895D3E8A2677DBDE4810DE894EB4BF8833B` | Exact match |
| `dist/components/Forms/Field.js` | `2FAF714BCD35849548882551DD672973E41A24C5D151294C3D7B715FA4DD41FC` | Exact match |
| `dist/components/Workflow/FilterBar.js` | `42071CE8B3C512F4FF25E77DF2C48700D52F49067CB100370D3345E06A4AFFCB` | Exact match |

The detached source worktree reports two modified generated files because of CRLF normalization. Both `git hash-object` values equal their `HEAD` blobs and `git diff` is empty:

| File | Worktree blob | `HEAD` blob |
| --- | --- | --- |
| `packages/ui/src/styles/generated-tokens.css` | `8467afc0fd85c121809f1efb312ab474363e809c` | `8467afc0fd85c121809f1efb312ab474363e809c` |
| `packages/ui/src/tokens/generated.ts` | `0065687b2adac43d849d52f6b72ef5edefd69515` | `0065687b2adac43d849d52f6b72ef5edefd69515` |

Therefore the evidence supports “clean commit content”, not a literal clean `git status`. The installed Vite prebundle contains `data-slot="table-search"` and no retired `table-search-form`.

### Design Freeze And Page Mapping

| Frozen item | Observed |
| --- | --- |
| Page archetype | `table-first-catalog`, `document-detail`, `run-evidence-table`, `inline-structured-list` |
| Primary catalog composition | `PageHeader -> TableCatalog -> ResourceTable -> SlTable`; no visible repeated catalog heading or outer white panel |
| Native table frame | The `SlTable` root remains the only visible table border, radius, shadow and overflow boundary |
| Search owner | Latest native `SlSearchField` inside `SlTable`; no page-level table search |
| Filter owner | Latest native `SlFilterBar`; no page-specific field, operator, value or footer implementation |
| Component library | Local `@shenlan/ui@0.1.0-alpha.0`, source `c21d1bb` |
| Icon library | Lucide React |
| Token changes | None |
| New recipes | None |
| Approved exceptions | None |

### Surface And Control Coverage

| Requirement area | Independent observation | Result |
| --- | --- | --- |
| Native table search | Exactly one `[data-slot="table-search"]`; retired `table-search-form` count `0` | Pass |
| Native filter bar | Exactly one native filter bar with field, operator, value, remove, add, reset and apply actions; disabled and editing surfaces retain native geometry | Pass |
| Catalog composition | `/tasks` has one visible `h1`, zero catalog `h2`, transparent full-width catalog and the native table occupying the former white area | Pass |
| Row selection | Selection wrapper is transparent with no project border, background or inset shadow; one native indicator supplies the visible box in the checked state | Pass |
| Sortable headers | Header controls retain one label and one native direction icon on one line; activation updates native sort semantics | Pass |
| Page overflow | `documentElement.scrollWidth - clientWidth = 0` in the fresh `/tasks`, `/schedules`, `/plans` and template-import checks | Pass |
| Template import | `SlFileUpload` owns one internal file input and zero legacy file inputs; invalid `.txt` selection shows the component rejection text and leaves `0` templates ready to import | Pass |
| Plan editor | `SlComboBox` slots are native; at the Task/Data stage three visible combobox inputs each have a 36px native surface; opening the first shows one listbox with three options and keeps the internal input active | Pass |
| Schedule editor | One `SlForm`, three `SlFormSection`s, two `SlComboBox` controls, one `SlDatePicker`, one `SlNumberField` and one shared switch; calendar opens with 35 day cells | Pass |
| Field labels | Schedule renders only one painted “任务名称” label. The second `input-label` is an intentional `1x1` clipped accessible label (`clip: rect(0,0,0,0)`); it is not visible copy | Pass |
| Date picker | Native `date-picker-surface`: height `38px`, radius `12px`, one native border and no pointer outline | Pass |
| Inline edit | Six native `SlInlineEdit` instances in the Task contract; Enter closes the editor and focuses its edit button; Escape closes without committing the discarded text | Pass |
| Sidebar | Expands to `200px`, collapses to `72px`, exposes one localized keyboard focus outline (`2px solid rgb(23,23,23)`) and reports the Chinese action name “收起侧边栏” | Pass |
| Status marker | Connection status is rendered through `SlDot`; no second project status-dot paint was found in the inspected shell | Pass |

The schedule raw DOM contains two elements whose text is “任务名称”, but only the library field label has a painted `52x17.5` box. The second is the control’s screen-reader label clipped to a `1x1` box, so this is not a visible duplicate label.

### Focus, Visual Integrity And Contrast

- Pointer-opening native table search leaves the search group with `outline-style:none`; the visible border and native shadow are the component rest/expanded surface, not a project focus frame.
- Keyboard navigation retains one visible focus indicator. The sidebar check measured one `2px solid rgb(23,23,23)` outline.
- The checked row keeps a transparent `checkbox-control` wrapper and one native indicator; no second rounded box or inset paint remains.
- Fresh page screenshots and DOM checks found no overlapping header names, text clipping, duplicated labels, table/toolbar double borders, filter穿层, calendar clipping or page-level horizontal overflow.
- Existing sampled visible-text contrast remains at least `5.559:1` in the inspected workbench surfaces. The minimum sample is “本地工作台” at `rgb(99,99,99)` on `rgb(246,246,246)`.
- Dataset empty file-upload copy includes the component-native phrase “Too many files: 1”. This is native `SlFileUpload` copy for `maxFiles={1}`, not a second project file-upload shell. It remains a component-library copy-polish observation rather than a duplicate-owner defect.

### Existing Conformance Test Discrepancies

The existing `frontend-design-conformance.spec.ts` run observed `11/18` passing with seven assertion failures. Live inspection shows those assertions still describe an older frozen anatomy rather than a reproduced product defect:

| Test assumption | Live c21d1bb fact | Acceptance interpretation |
| --- | --- | --- |
| Select surface must be `38px` | Current native compact combobox surfaces are `36px` | Stale test geometry; no state jump or overlap reproduced |
| Pointer input must have no component shadow | Native resting/expanded surface retains its library shadow; no project outline or duplicate focus frame is added | The project focus contract is satisfied; test predicate is too broad |
| Sidebar toggle must use an obsolete Chinese accessible name | Fresh zh-CN DOM reports “收起侧边栏” | Test lookup is stale; localization is present |
| Generic controls must use an `8px` maximum radius | Native `SlDatePicker` uses its library `12px` radius | Expected native component anatomy; not a project second skin |
| Selected-sidebar contrast scanner samples the page canvas | The actual selected sidebar item has a dark selected fill and light text | Scanner background assumption is stale; no unreadable text was observed in the screenshot |

These discrepancies mean the repository regression test file is not fully green, but they do not change the independent frontend verdict to `failed`. Updating those tests would be a test-contract change outside this read-only acceptance.

### Commands And Results

| Check | Result |
| --- | --- |
| Web Vitest | `23 files`, `95 tests passed` |
| Web lint | Exit `0`; `0 errors`, `4 existing warnings` |
| Web typecheck | Passed |
| Web production build | Passed; existing large-chunk warning retained |
| Web design-system check | Passed |
| Translation and bilingual check | `All 845 Web translation keys are mapped` |
| OpenSpec strict validation | `Change 'sync-latest-sltable-native-search' is valid` |
| Full `workspace.spec.ts` in this session | Stopped by explicit user instruction after `228` consecutive passes and zero observed failures; not claimed complete |
| Prior full `workspace.spec.ts` fact | `254/255`; the one transient Task draft failure passed `13/13` unchanged focused repetitions |
| Prior focused Chromium fact | `19/19` passed across native table/search/filter/selection/catalog evidence |
| Prior production-preview native-search performance fact | `3/3` scenarios, `9` samples, no long task above `50ms`, maximum CLS about `0.003` |
| Pinned `govulncheck ./...` | Exit `1`: reachable `GO-2026-6859` in `net/http@go1.26.10`; fixed in `go1.26.11` |
| Complete `solutionbench-dev verify` | Not restarted after the user’s latest instruction to avoid a new heavy run; the prior repository-gate fact remains that it passed all preceding stages and stopped at the same vulnerability |

### Evidence

Attempt 8 directory:

`acceptance/evidence/assets/sync-latest-sltable-native-search/attempt-8-20261117/`

| Evidence | Purpose |
| --- | --- |
| `attempt-8-environment.txt` | OS, browser, runtime, branch, revision and viewport |
| `attempt-8-library-hashes.json` | Source commit, CRLF content-identity proof and source/install hashes |
| `attempt-8-commands.txt` | Actual command outcomes and the honest interrupted/full-suite distinction |
| `attempt-8-tasks-sidebar-dom.json` | `/tasks` table, native search, filter, checkbox, overflow and sidebar focus geometry |
| `attempt-8-schedule-controls-dom.json` | `SlForm`, sections, comboboxes, date picker, number field and calendar state |
| `attempt-8-minimal-live-dom.json` | Fresh zh-CN sidebar localization, schedule labels, template upload rejection and plan shell |
| `attempt-8-plan-combobox-live.json` plus `attempt-8-plan-combobox-open-1440x900.png` | Plan editor native `SlComboBox` surfaces and open listbox |
| `attempt-8-inline-enter-escape.json` | Inline edit Enter commit, focus return and Escape discard |
| `attempt-8-template-import-rejection-1440x900.png` | Native `SlFileUpload` invalid-file rejection |
| `attempt-8-schedule-label-visibility-1440x900.png` | One painted field label and clipped accessible-only label |
| `attempt-8-inline-edit-active-1440x900.png` | Native inline-edit active field |
| Previously captured Attempt 8 search/filter/selection/dataset/schedule screenshots and DOM JSON | Supporting native owner and visual-state evidence |

### Blockers And Residual Limits

1. The pinned Go `1.26.10` remains affected by reachable `GO-2026-6859`; the known fix is `1.26.11`. Upgrading the toolchain is outside this frontend acceptance, so archive and a `Verification: passed` delivery commit remain prohibited.

2. The current complete `workspace.spec.ts` run was deliberately stopped after `228` passes. It is not reported as a full pass. Historical `254/255` plus `13/13` focused repetition remains the best available full-suite fact.

3. Complete `solutionbench-dev verify` was not restarted after the latest instruction to stop heavy checks. The independently reproduced vulnerability confirms the known delivery blocker, but this Attempt did not rerun every preceding verify stage.

4. Existing design-conformance assertions still expect several pre-`c21d1bb` compact-control details. This is test-maintenance debt in the read-only acceptance scope, not a reason to recreate the removed project control skin.

5. Chinese IME composition was not independently simulated in this short Attempt. Enter, Escape and focus return were exercised live; source and prior focused tests retain composition handling.

6. Browser scope is desktop Chromium only. Firefox, WebKit, Safari, Edge, mobile, touch and pen paths are not claimed.

7. No product code, configuration, spec, design, task list, acceptance registry/traceability, user draft, archive or commit was modified by this acceptance. The only tracked acceptance write is this `verification.md`; all other writes are Attempt 8 evidence assets.

### Verdict

`Attempt 8 verdict: blocked`

The latest `c21d1bb` library artifact is installed and actually consumed. The migrated surface shows one visible owner for the inspected `@shenlan/ui` controls, fully native table search/filter/sort/selection behavior, stable focus and containment, and no reproducible frontend defect requiring a failed verdict.

Delivery remains blocked by the pinned Go `1.26.10` security finding. Do not archive, create a `Verification: passed` delivery commit or claim the full E2E suite passed until those gates are resolved or explicitly approved.

## Attempt 7: 一级目录直连原生 SlTable 最终验收

> Latest Attempt: **blocked**。复验日期：2026-11-16，Asia/Shanghai。
>
> 独立 Chromium 复验确认八个一级目录已改为 `PageHeader -> TableCatalog -> ResourceTable`。透明 `TableCatalog` 没有可见标题、白色面板、外边框、阴影或内缩 padding；唯一的可见大标题来自页面 `PageHeader`。有数据时，原生 `SlTable` 直接占满目录区域，并保留组件自己的 `1px` 边框、`10px` 圆角、阴影、工具栏、搜索、排序、过滤和分页外观。
>
> 现有 mock 浏览器证据覆盖八个目录在 `1280x720`、`1440x900`、`1920x1080` 下直接渲染原生表格，英文 `1440x900` 也通过。实时 API 中七个有数据的目录按三档视口复核通过；`/schedules` 当前真实数据为零，因此显示明确的“暂无定时任务”空态，有数据时的原生表格由同目录 mock 截图和几何证据覆盖。未发现新的前端视觉、布局、对比度或交互缺陷。
>
> Latest Attempt 仍为 `blocked`：独立的 `govulncheck ./...` 复现固定 Go `1.26.10` 的 `GO-2026-6859`，修复版本为 `1.26.11`。不得归档本 change，也不得创建带有 `Verification: passed` 的 delivery commit。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| Application revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench` |
| Active primary changes | Exactly `1`, `sync-latest-sltable-native-search` |
| Unrelated active draft | `liquid-glass-alert-notifications-v1`; isolated and excluded from this acceptance |
| Existing archived changes on branch | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` |
| Protected branch audit | `dev=0`, `test=0`, `main=0` active OpenSpec changes |
| Delivery commit | Correctly absent; no commit binds `OpenSpec-Change: sync-latest-sltable-native-search` |
| Planned delivery subject | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Planned archive path | `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search` |
| Surface | `web-workbench` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `2`, status `ready` |
| Design Freeze | `openspec/changes/sync-latest-sltable-native-search/design.md`, frozen, no approved exception |
| Frozen component library | local `@shenlan/ui@0.1.0-alpha.0`, clean source commit `d1e0529559d1a67ec904bed95ddbb9e28c4d2cec` |
| Runtime | API `http://127.0.0.1:8080` healthy; Vite `http://127.0.0.1:5173` returns `200` |
| Browser | Chromium `153.0.8010.12` through Playwright `1.63.0`, headless, DPR `1`, browser zoom `100%` |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Input | Real mouse pointer and keyboard paths |
| Motion | Contract profile `signature`, intensity `restrained`, coverage `web-workbench` |

Change-Commit Binding remains structurally valid for an in-progress change: one selected primary change, no protected-branch active changes, no delivery commit, and the unrelated alert draft was not modified or accepted as part of this change.

### Design Freeze And Page Mapping

| Frozen item | Observed |
| --- | --- |
| Page archetype | `table-first-catalog` |
| Component ownership | `ResourceTable -> SlTable`; no page-owned table, search, filter or pagination implementation |
| Catalog composition | Full-width transparent `TableCatalog`; the native table is its direct child |
| Page title ownership | Exactly one visible `h1`; the catalog region contains no visible `h2` |
| Outer surface | No `WorkbenchSection`, `.resource-table-shell`, white panel, border, shadow, radius or padded shell |
| Native table frame | `SlTable` owns the only visible table border, radius, shadow and overflow boundary |
| Component library | local `@shenlan/ui@0.1.0-alpha.0`, source `d1e0529` |
| Icon library | Lucide React |
| Token changes | None |
| New recipes | None |
| Approved exceptions | None |

The inspected routes were `/tasks`, `/solution-templates`, `/evaluation-templates`, `/datasets`, `/solutions`, `/plans`, `/runs` and `/schedules`. Each retains the page `PageHeader` as the sole page-level title and places the main resource table directly in the content region.

### Surface And Viewport Coverage

| Page | `1280x720` | `1440x900` | `1920x1080` | English `1440x900` | Result |
| --- | --- | --- | --- | --- | --- |
| `/tasks` | Native table and direct full-width region | Same | Same | Same | Pass |
| `/solution-templates` | Native table and direct full-width region | Same | Same | Same | Pass |
| `/evaluation-templates` | Native table and direct full-width region | Same | Same | Same | Pass |
| `/datasets` | Native table and direct full-width region | Same | Same | Same | Pass |
| `/solutions` | Native table and direct full-width region | Same | Same | Same | Pass |
| `/plans` | Native table and direct full-width region | Same | Same | Same | Pass |
| `/runs` | Native table and direct full-width region | Same | Same | Same | Pass |
| `/schedules` | Mocked populated table; live empty state | Same | Same | Same | Pass |

The live audit exercised all eight routes at all three required viewports. Seven routes had API-backed rows and produced `21` direct native tables. `/schedules` had zero live schedules at all three sizes, so its three observations correctly produced the explicit `feature-empty` state rather than an empty table. The existing mocked evidence covers the populated schedule table and all eight direct table layouts at every required viewport.

### Real Browser Geometry

| Observation | Actual value | Result |
| --- | --- | --- |
| Page-level title | Exactly `1` visible `h1` on every route and viewport | Pass |
| Duplicate large catalog heading | Exactly `0` visible `h2` inside every `TableCatalog` | Pass |
| Catalog background | `rgba(0, 0, 0, 0)` | Pass |
| Catalog border | `0px` | Pass |
| Catalog shadow | `none` | Pass |
| Catalog horizontal padding | `0px` at both sides | Pass |
| Region/table geometry | `x`, `y`, `width` and `height` match within `1px` | Pass |
| Native table border | `1px solid` | Pass |
| Native table radius | `10px` | Pass |
| Native table shadow | Component-owned multi-layer shadow retained | Pass |
| Native table overflow | `hidden` | Pass |
| Page overflow | `scrollWidth - clientWidth = 0` on every populated route and viewport | Pass |

The table root background is transparent because the component's visible surface layers and surrounding page canvas are component/native-surface responsibilities. Its border, radius, shadow and overflow remain intact, so the table itself is still the single visible frame inside the former white content area.

### Native Control Regression

| Control / behavior | Independent observation | Result |
| --- | --- | --- |
| Toolbar | Exactly one native `table-toolbar` per rendered table | Pass |
| Native search trigger | Exactly one `search-field-trigger` per rendered table | Pass |
| Search expansion | Real pointer click expands the native search and focuses its searchbox immediately | Pass |
| Search result | Unmatched query exposes the localized no-results state without page overflow | Pass |
| Search collapse | `Escape` closes the native search and returns focus inside its native button control | Pass |
| Sort | `4` to `9` native `table-sort` controls are present per populated catalog | Pass |
| Filter | Native filter trigger present wherever the table defines filters; no page-owned filter implementation | Pass |
| Pagination | Native pagination slots retained on tables with multiple result pages | Pass |
| Runtime errors | No page errors or console errors in the independent Chromium route audit | Pass |

`/datasets` intentionally exposes native search and sort but no filter trigger because that catalog does not define filter fields. This is an absent applicable control, not a replacement or project-owned control.

### Text And Visual Integrity

After allowing page and row entrance motion to settle, the independent visible-text scan found no normal text below `4.5:1`. The minimum sampled contrast on all eight live routes was `5.559:1` for `rgb(99,99,99)` on `rgb(246,246,246)`.

| Pages | Visible text samples | Minimum contrast | Result |
| --- | ---: | ---: | --- |
| `/tasks`, `/solution-templates`, `/evaluation-templates`, `/datasets`, `/solutions`, `/plans`, `/runs`, `/schedules` | `21` to `76` per route | `5.559:1` | Pass |

Visual inspection of the full-page evidence confirms:

- `/tasks` and `/plans` no longer show a white outer panel containing a repeated large catalog title.
- `/datasets` places the native table directly below the page header at full available width.
- `/schedules` uses the same composition; its live empty state is visually distinct from a table and has no duplicate title or outer panel.
- The native table border and rounded frame remain visible as the intended component surface.
- No text clipping, overlapping headings, duplicated frames or page-level horizontal overflow was observed.

### Flaky Retry And Commands

| Check | Result |
| --- | --- |
| Web Vitest | `22 files`, `92 tests passed` on the final tree |
| Focused Chromium table/search regression | `7/7 passed` |
| Primary catalog Chromium suite | `4/4 passed`, covering eight catalogs, three required viewports and English `1440x900` |
| Full Chromium suite | `488 passed`, `9 skipped`, `1 failed`; the only failure was the English Task help tooltip not appearing within its transient timeout |
| Failed test isolated rerun | `1/1 passed` |
| Failed test repeated rerun | `repeat-each=3`, `3/3 passed` |
| Web lint | `0` errors; `3` existing Fast Refresh warnings |
| Web typecheck | Passed |
| Web production build | Passed |
| Web design-system check | Passed |
| Translation and bilingual check | Passed |
| OpenSpec strict validation | Passed |
| Repository `solutionbench-dev verify` | Passed through the preceding stages and stopped at `govulncheck` |
| Independent `govulncheck ./...` | Exit `1`: `GO-2026-6859` in `net/http@go1.26.10`; fixed in `go1.26.11` |

This acceptance did not repeat the complete `498`-test Chromium suite. It independently reran the live browser geometry and control checks above, inspected the final catalog evidence, and independently reproduced the security-gate blocker. Existing `.last-run.json` records a passing isolated retry with no failed tests.

### Evidence

Evidence root:

`acceptance/evidence/assets/sync-latest-sltable-native-search/`

| Evidence | Purpose |
| --- | --- |
| `table-catalog-layout-zh-CN-{1280x720,1440x900,1920x1080}.json` | Eight-catalog DOM geometry at all required desktop viewports |
| `table-catalog-layout-en-1440x900.json` | English geometry and width coverage |
| `table-catalog-{tasks,solution-templates,evaluation-templates,datasets,solutions,plans,runs,schedules}-{1280x720,1440x900,1920x1080}.png` | Full-page visual evidence for all eight catalogs |
| `library-sync.json` | Clean component-library source and installed artifact hashes |
| `native-observations-{1280x720,1440x900,1920x1080}.json` | Prior native search, sort, filter, selection, focus and overflow observations |
| `tasks-native-search-*.png`, `tasks-native-filter-*.png` | Native table control appearance |

### Blockers And Residual Limits

1. The repository pins Go `1.26.10`. Independent `govulncheck ./...` reports reachable `GO-2026-6859` in standard-library `net/http`; the fix is available in `1.26.11`.

2. Upgrading the supported Go toolchain is a security/configuration change outside this frontend acceptance.

3. Browser scope is desktop Chromium only. Firefox, WebKit, Safari, Edge, mobile, touch and pen paths are not claimed.

4. No product code, component-library source, configuration, specs, tasks, acceptance registry/traceability, user draft, archive or service was modified by this acceptance. The only write is this `verification.md`.

### Verdict

`Attempt 7 verdict: blocked`

The latest table-catalog composition satisfies the requested frontend behavior: the former outer white panel and duplicate catalog heading are gone, every primary table fills the former content width, and the native `SlTable` frame plus toolbar, search, sort, filter and pagination surfaces remain authoritative. No frontend acceptance defect was reproduced.

Do not archive the change or create a `Verification: passed` delivery commit until the pinned Go vulnerability is resolved through approved configuration or an approved exception is recorded.

## Attempt 6: d1e0529 刷新产物独立验收

> Latest Attempt: **blocked**。复验日期：2026-11-16，Asia/Shanghai。
>
> 独立 Chromium 复核确认 Web 实际运行的是组件库稳定提交 `d1e0529` 的干净构建：浏览器加载的 `@shenlan/ui/dist/styles.css` 已包含该提交唯一的分页修改 `gap: var(--sl-space-4)`，运行时 `@shenlan_ui` 模块包含原生 `table-search`，且不含已废弃的 `table-search-form`。`/tasks` 筛选弹层由 `ResourceTable -> SlTable -> SlFilterBar` 原生来源链渲染；字段、操作符、值、删除、清除、新增、重置和应用均由 `SlFilterBar` 槽位提供。
>
> 在 `1280x720`、`1440x900`、`1920x1080` 三档桌面视口中，项目级原生元素选择器对 filter draft 子树的实际命中数为 `0`；禁用值输入和编辑态值选择器均为透明背景、单层原生实线边框，未出现灰底、虚线、第二边框或页面级横向溢出。指针焦点不新增轮廓，键盘焦点保留一个 `2px` 原生指示。未发现可复现的前端视觉、交互或回归缺陷。
>
> Latest Attempt 仍为 `blocked`：仓库固定的 Go `1.26.10` 独立复现 `GO-2026-6859`，修复版本为 `go1.26.11`。不得在未获授权时升级工具链、归档本 change 或创建 `Verification: passed` delivery commit。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| Application revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench` |
| Active primary changes | Exactly `1`, `sync-latest-sltable-native-search` |
| Unrelated active draft | `liquid-glass-alert-notifications-v1`; isolated and not modified or accepted as part of this change |
| Existing archived changes on branch | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` |
| Protected branch audit | `dev=0`, `test=0`, `main=0` active OpenSpec changes; unchanged from Attempt 5 |
| Delivery commit | Correctly absent; no commit binds `OpenSpec-Change: sync-latest-sltable-native-search` |
| Planned delivery subject | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Planned archive path | `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search` |
| Surface | `web-workbench` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `2`, status `ready` |
| Design Freeze | `openspec/changes/sync-latest-sltable-native-search/design.md`, frozen, no approved exception |
| Frozen component-library source | `d1e0529559d1a67ec904bed95ddbb9e28c4d2cec` (`fix(data): prevent pagination hit targets from overlapping`) |
| Clean worktree | `D:\MyProject\shenlan-ai\shenlan-UI-library-d1e0529`, detached at `d1e0529`, content-clean |
| Runtime | Local API `http://127.0.0.1:8080`; force-restarted Vite at `http://127.0.0.1:5173/tasks` |
| Browser | Chromium `153.0.8010.12` through Playwright, headless, DPR `1`, browser zoom `100%` |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Input | Real mouse pointer and real keyboard focus paths |
| Motion | Contract profile `signature`, intensity `restrained`, coverage `web-workbench` |

Change-Commit Binding remains structurally valid for an in-progress change: one selected primary change, no protected-branch active changes, no delivery commit, and the unrelated alert draft was not modified by this acceptance.

### Latest Artifact Provenance

The clean `d1e0529` build, sibling package `dist`, and Web-installed package were compared directly. All three copies are byte-identical for the table/search/filter artifacts:

| File | Clean / sibling / Web-installed SHA-256 | Result |
| --- | --- | --- |
| `dist/styles.css` | `53d11fc9be967796a38d0d87aaf69ccc41406290ca1eb82fad831e4e17f4f14c` | Exact match |
| `dist/components/Data/Table.js` | `90651550ec4121483c18471af290d2d21aa75dadbfb1ba4c2790b2c422086d4b` | Exact match |
| `dist/components/Forms/SearchField.js` | `7ac448f1539b04507e54dfb0cfe20895d3e8a2677dbde4810de894eb4bf8833b` | Exact match |
| `dist/components/Workflow/FilterBar.js` | `42071ce8b3c512f4ff25e77df2c48700d52f49067cb100370d3345e06a4affcb` | Exact match |

Runtime freshness was verified beyond installation metadata:

- Vite `/tasks` returned `200` and served the current Vite client and `src/main.tsx` entry.
- Chromium loaded `@shenlan/ui/dist/styles.css` from the Web-installed package; the runtime stylesheet contains `._pagination_1dk2a_447 > [data-slot=motion-content] { ... gap: var(--sl-space-4) ... }`, which is the `d1e0529` change.
- Vite prebundle `apps/web/node_modules/.vite/deps/@shenlan_ui.js` was refreshed at `16:21:26`, after the clean build.
- The runtime `@shenlan_ui` module contains `table-search` and does not contain `table-search-form`.

### FilterBar Source Chain

| Layer | Independent observation | Result |
| --- | --- | --- |
| `ResourceTable` | Passes `query`, `searchable`, `filterFields` and `onQueryChange` to `SlTable`; contains no project-owned filter bar. | Pass |
| Installed `SlTable` | Imports `SlFilterBar` and renders it directly inside `[data-slot="table-filter-draft"]`. | Pass |
| Installed `SlFilterBar` | Owns `filter-bar`, field, operator, value, condition row/list/handle/remove, clear, add, reset, apply and footer slots. | Pass |
| Runtime ownership | Exactly one native filter bar and one field/operator/value/remove/clear/add/reset/apply set at every required desktop viewport. | Pass |

No project wrapper, second filter draft, duplicate footer or alternate filter implementation participates in the rendered popover.

### Project Selector Isolation

The project-wide native-element rules in `apps/web/src/styles.css` and `apps/web/src/theme.css` exclude both `.resource-data-table` descendants and `[data-slot="table-filter-draft"]` descendants. The exact project selector set produced `0` matches inside the runtime filter draft at all three viewports.

The native component does contain two hidden library-owned native `select` elements without `data-slot`. Both remain component-internal, transparent, borderless and free of project outline styling; they do not match the project selector set. No filter-specific repaint or positive project skin rule was found.

| Project selector family | Exact project-selector hits | Runtime result |
| --- | ---: | --- |
| Native `button` skin | `0` | Native controls unchanged |
| Native `input` skin | `0` | Native input-control remains transparent and borderless |
| Native `textarea` skin | `0` | No match |
| Native `select` skin | `0` | Native select surfaces unchanged |
| `[role="button"]` skin | `0` | Native controls unchanged |
| `[aria-disabled="true"]` skin | `0` | Native disabled state unchanged |

### Computed Native Appearance

| Viewport | Disabled value input | Disabled value surface | Editing value surface | Result |
| --- | --- | --- | --- | --- |
| `1280x720` | Transparent; `border-style:none`; `0px`; `min-height:auto` | Transparent; native `1px solid`; radius `8px`; height `34px` | Transparent; native `1px solid`; radius `8px`; height `34px` | Pass |
| `1440x900` | Transparent; `border-style:none`; `0px`; `min-height:auto` | Transparent; native `1px solid`; radius `8px`; height `34px` | Transparent; native `1px solid`; radius `8px`; height `34px` | Pass |
| `1920x1080` | Transparent; `border-style:none`; `0px`; `min-height:auto` | Transparent; native `1px solid`; radius `8px`; height `34px` | Transparent; native `1px solid`; radius `8px`; height `34px` | Pass |

The editing value trigger is transparent with `border-style:none`, `0px` border, `30px` native height and no pointer outline. The visible select surface retains exactly one native border and native shadow. No gray fill, dashed border, duplicate focus frame or second rounded box was reproduced.

### Viewport And Interaction Matrix

| Viewport | Page `scrollWidth/clientWidth` | Popover inside viewport | Disabled state | Editing state | Result |
| --- | --- | --- | --- | --- | --- |
| `1280x720` | `1280/1280` | Yes | Native single surface | Native value select | Pass |
| `1440x900` | `1440/1440` | Yes | Native single surface | Native value select | Pass |
| `1920x1080` | `1920/1920` | Yes | Native single surface | Native value select | Pass |

| Interaction / regression | Observation | Result |
| --- | --- | --- |
| Select field / operator / value | Native popover and value control update | Pass |
| Add / clear / remove condition | Native row counts and controls update | Pass |
| Reset / apply | Native draft closes; focus returns inside the native filter trigger | Pass |
| Pointer focus | No project outline or added halo | Pass |
| Keyboard focus | One native `2px solid` indicator; no root-level duplicate | Pass |
| Native search | Expand, type, submit, clear, no-results, Escape and focus return pass | Pass |
| Sort | Native header changes `aria-sort`; label and one icon remain horizontal | Pass |
| Checkbox | One native indicator; selected and keyboard states pass | Pass |
| Reduced motion | Animation and transition durations settle at `1e-05s` | Pass |
| Console/runtime | No captured page or console errors in focused Chromium run | Pass |

### Visual Comparison

Compared:

- Library reference: `D:\MyProject\shenlan-ai\shenlan-UI-library\docs\evidence\table-filter-layout\table-filter-draft-1440-light-workbench.png`
- Current disabled/editing evidence: `acceptance/evidence/assets/sync-latest-sltable-native-search/tasks-native-filter-{disabled,editing}-{1280x720,1440x900,1920x1080}.png`

The current popover preserves the library reference anatomy: localized title and clear action, drag handle, native field/operator/value row, remove action, add condition, reset and apply hierarchy. Current screenshots contain one condition row because of the live draft state; the reference contains two, but row-count difference is data/state, not a component ownership or surface divergence. Control geometry, single native surfaces, border treatment and footer action placement visually align with the reference.

### Text And State Contrast

| Region | Sample basis | Minimum text | Foreground / effective background | Minimum ratio | Failures |
| --- | --- | --- | --- | ---: | ---: |
| Whole `/tasks` page | Independent Attempt 5 live sample at all three viewports | “本地工作台” | `rgb(99,99,99)` / `rgb(246,246,246)` | `5.559:1` | `0` |
| Open filter popover | Independent Attempt 5 live sample at all three viewports | “值” | `rgb(54,54,54)` / `rgb(255,255,255)` | `12.084:1` | `0` |

Attempt 6 refreshed screenshots and computed styles confirm the same visible color surfaces. The intervening library diff from Attempt 5’s sampled artifact to `d1e0529` changes only filter action flex ownership and pagination gap; it does not change text, background, border, shadow or focus color tokens. All sampled readable text remains above `4.5:1`.

### Commands And Results

| Check | Result |
| --- | --- |
| Focused Playwright `e2e/sltable-control-surfaces.spec.ts` against live Vite | `5/5 passed` in `20.1s`; all three desktop viewports and `750x413` compatibility passed |
| Web Vitest | `22 files`, `92 tests passed` on final tree |
| Web typecheck | Passed |
| Web lint | `0` errors; `3` existing Fast Refresh warnings |
| Web production build | Passed |
| Web design-system check | Passed |
| OpenSpec strict validation | Independently rerun: `Change 'sync-latest-sltable-native-search' is valid` |
| `pnpm install --force --frozen-lockfile` | Completed after Vite stop; synchronized latest local package |
| Pinned `govulncheck ./...` | Exit `1`: `GO-2026-6859` in `net/http@go1.26.10`; fixed in `go1.26.11` |

The focused Playwright result was independently rerun against `http://127.0.0.1:5173`; `.last-run.json` reports `status: passed` with no failed tests. The remaining Web suite results are final-tree delivery evidence and were not repeated because this acceptance made no product or configuration changes.

### Evidence

Current project evidence:

- `acceptance/evidence/assets/sync-latest-sltable-native-search/library-sync.json`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/native-observations-{1280x720,1440x900,1920x1080}.json`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/tasks-native-filter-disabled-{1280x720,1440x900,1920x1080}.png`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/tasks-native-filter-editing-{1280x720,1440x900,1920x1080}.png`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/tasks-native-collapsed-{1280x720,1440x900,1920x1080}.png`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/tasks-native-search-keyboard-{1280x720,1440x900,1920x1080}.png`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/tasks-native-search-no-results-{1280x720,1440x900,1920x1080}.png`

Independent temporary and prior comparison evidence:

- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt6\playwright-output\.last-run.json`
- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt5\live-audit-2.json`

### Blockers And Residual Limits

1. **Pinned Go toolchain remains vulnerable.** Go `1.26.10` independently triggers `GO-2026-6859` in standard-library `net/http`; `go1.26.11` is the fixed version. Upgrading the pinned toolchain is outside this acceptance authorization.

2. `tasks.md` item `9.4` remains unchecked because this acceptance may not modify tasks. The change is not ready to archive while the repository security gate remains blocked.

3. Browser scope is desktop Chromium only. Firefox, WebKit, Safari, Edge, mobile, touch and pen paths are not claimed.

4. The performance samples reused from earlier Attempts predate the final pagination-gap-only component change. This acceptance proves the final filter/table visuals and behavior, not a new all-state performance claim.

5. No product code, component-library source, configuration, spec, task list, acceptance registry/traceability, user draft, archive or service was modified by this acceptance. The only write is this `verification.md`.

### Verdict

`Attempt 6 verdict: blocked`

The latest `d1e0529` clean artifact is installed and actually running. Native `SlFilterBar` owns the complete filter surface, the project selector hit count is `0`, and disabled/editing states at all three required desktop viewports show no gray fill, dashed border or second border. No frontend defect was reproduced.

Do not archive the change or create a `Verification: passed` delivery commit until the pinned Go vulnerability is resolved or an approved exception is recorded.

## Attempt 5: 原生 SlFilterBar 外观最终复验

> Latest Attempt: **blocked**。复验日期：2026-11-16，Asia/Shanghai。
>
> 独立 Chromium 复核确认当前运行的 `/tasks` 筛选弹层由 `ResourceTable -> SlTable -> SlFilterBar` 来源链渲染。字段、操作符、值、删除、清除、新增、重置和应用控件均来自 `SlFilterBar` 原生槽位；项目级 `input`、`textarea`、`select`、`button`、`role-button` 和 `aria-disabled` 样式对 table/filter 子树的命中数为 `0`。三档桌面视口中，禁用值控件和编辑态值控件均无灰底、虚线框、第二边框或项目自建 filter 重绘。
>
> 当前前端交互与视觉切片未发现可复现失败项。Latest Attempt 仍为 `blocked`：其一，仓库固定的 Go `1.26.10` 继续触发 `GO-2026-6859`；其二，组件库 HEAD 已从本次冻结算式中的 `96ff7cf` 前进到 `b48516b`，且 sibling worktree 不清洁，而 Web 安装的 `dist` 仍是 `12:35:26` 构建的旧产物。最新组件库提交 `b48516b` 恰好修改 filter action 的布局归属，因此不能把旧 `dist` 上的通过结果视作“最新组件库已同步”的最终交付证据。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| Application revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench` |
| Active primary changes | Exactly `1`, `sync-latest-sltable-native-search` |
| Unrelated active draft | `liquid-glass-alert-notifications-v1`; isolated and not modified or accepted as part of this change |
| Existing archived changes on branch | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` |
| Protected branch audit | `dev=0`, `test=0`, `main=0` active OpenSpec changes |
| Delivery commit | Correctly absent; no commit binds `OpenSpec-Change: sync-latest-sltable-native-search` |
| Planned delivery subject | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Planned archive path | `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search` |
| Surface | `web-workbench` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `2`, status `ready` |
| Design Freeze | `openspec/changes/sync-latest-sltable-native-search/design.md`, frozen, no approved exception |
| Frozen component-library source | `96ff7cf23aa1bc4c7b7bf628a96e5df5fcfe7591` |
| Current component-library source | `b48516ba62e9d4b04c716f30685ea75be1a99e88`, plus uncommitted sibling-worktree changes |
| Runtime | Local API `http://127.0.0.1:8080`; live Vite route `http://127.0.0.1:5173/tasks` |
| Browser | Local Chromium `153.0.8010.12` through Playwright `1.63.0`, landscape, DPR `1`, browser zoom `100%` |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Input | Real mouse move/down/up and real keyboard Tab/Enter/Escape/Space |
| Motion | Contract profile `signature`, intensity `restrained`, coverage `web-workbench`; filter popover has no additional project transition |

Change-Commit Binding is structurally valid for an in-progress change: one selected primary change, no protected-branch active changes, no delivery commit, and the unrelated alert draft was not modified by this acceptance.

### FilterBar Source Chain

| Layer | Independent observation | Result |
| --- | --- | --- |
| `ResourceTable` | Passes `filterFields`, `searchable`, `query` and `onQueryChange` to `SlTable`; renders no project-owned filter bar or filter draft | Pass |
| Installed `SlTable` | `dist/components/Data/Table.js` imports `SlFilterBar` and renders it directly inside `[data-slot="table-filter-draft"]` | Pass |
| Installed `SlFilterBar` | Imports `SlButton`, `SlIconButton`, `SlCheckbox`, `SlInput`, `SlPopover` and `SlSelect`; owns field, operator and value slots plus remove/clear/add/reset/apply actions | Pass |
| Runtime ownership | Filter popover is portaled and consequently is not a DOM descendant of `.resource-data-table`; runtime reports `tableOwned=false` and `draftOwned=true`, which is the expected component structure | Pass |
| Runtime slot inventory | Exactly `1` filter bar, `1` condition row, `1` field, `1` operator, `1` value control, `1` remove, `1` clear, `1` add, `1` reset and `1` apply control at every required desktop viewport | Pass |

Installed source/install hashes still match for the frozen build:

| File | Source / installed SHA-256 |
| --- | --- |
| `dist/styles.css` | `B328F42FECF8E077B6A8B0F95B97EAA23670686A5239E36F33D2DE76C01D86F5` |
| `dist/components/Data/Table.js` | `90651550EC4121483C18471AF290D2D21AA75DADBFB1BA4C2790B2C422086D4B` |
| `dist/components/Forms/SearchField.js` | `7AC448F1539B04507E54DFB0CFE20895D3E8A2677DBDE4810DE894EB4BF8833B` |
| `dist/components/Workflow/FilterBar.js` | `42071CE8B3C512F4FF25E77DF2C48700D52F49067CB100370D3345E06A4AFFCB` |

These hashes prove source/install equality for the old `96ff7cf` artifact. They do not prove that the newer `b48516b` source is represented in the running app.

### Project Selector Isolation

| Project selector family | Filter/table exclusion | Runtime hits |
| --- | --- | ---: |
| Native `button` skin | Excludes `.resource-data-table *` and `[data-slot="table-filter-draft"] *` | `0` |
| Native `input` skin | Same exclusions | `0` |
| Native `textarea` skin | Same exclusions | `0` |
| Native `select` skin | Same exclusions | `0` |
| `[role="button"]` skin | Same exclusions | `0` |
| `[aria-disabled="true"]` skin | Same exclusions | `0` |

The CSS audit found no `filter-bar`-specific repaint and no new local skin for the native filter subtree. The matching rules are exclusions, not filter-specific overrides. Runtime `projectSelectorMatches=0` at all three required viewports confirms that project native-element rules did not reach the filter draft.

### Computed Native Appearance

| State / node | Actual computed style | Interpretation | Result |
| --- | --- | --- | --- |
| Disabled value `input-control` | Transparent background; `border-style:none`; `0px` border; `min-height:auto`; `padding-left:0px` | Project height, gray fill, dashed border and inner shell are absent | Pass |
| Disabled value `input-surface` | Transparent fill; native `1px solid rgb(95,95,95)`; `8px` radius; `34px` high; native shadow | One native surface only | Pass |
| Disabled field trigger | Transparent background; no border; `30px` high; no pointer outline | Native select trigger is not repainted by project CSS | Pass |
| Editing value `select-surface` | Transparent fill; native `1px solid color(srgb .817569 ...)`; `8px` radius; `34px` high; native shadow | No gray fill, dashed border or second focus frame | Pass |
| Editing value trigger | Transparent background; no border; `30px` high; no pointer outline | Native select anatomy preserved | Pass |
| Filter footer/actions | Native add/reset/apply slots retained; add `102x32`, reset `78x32`, apply `100x32` | Component-owned action geometry and surfaces remain intact | Pass |
| Pointer focus | Trigger outline `none`; pointer modality retained | Project has not added pointer focus decoration | Pass |
| Keyboard focus | Native `select-trigger[data-focus-visible=true]`, one `2px solid` focus ring | One visible component-native keyboard indicator | Pass |

No gray fill, dashed border, secondary border, project filter shell or overlapping decorative frame was reproduced in disabled or editing states.

### Viewport Matrix

| Viewport | Page width `scrollWidth/clientWidth` | Disabled state | Editing state | Overflow | Result |
| --- | --- | --- | --- | --- | --- |
| `1280x720` | `1280/1280` | Native single value surface; no gray/dashed/second border | Native value select; no repaint | None | Pass |
| `1440x900` | `1440/1440` | Native single value surface; no gray/dashed/second border | Native value select; no repaint | None | Pass |
| `1920x1080` | `1920/1920` | Native single value surface; no gray/dashed/second border | Native value select; no repaint | None | Pass |

The filter popover remained fully inside each visual viewport. No required footer action was clipped or hidden.

### Interaction And Regression Matrix

| Check | Actual observation | Result |
| --- | --- | --- |
| Select field | Native popover opens; selected field changes the value control to the native value select | Pass |
| Add condition | Native rows increase from `1` to `2`; all new row controls remain component-owned | Pass |
| Clear conditions | Native rows return from `2` to `1` | Pass |
| Reset/apply | Native draft closes and focus returns inside the native `table-filter-trigger` | Pass |
| Keyboard traversal | `Tab` reaches the native field select; visible focus remains on its native surface | Pass |
| Native search | Real pointer expands the table search; typed query reaches localized no-results; clear restores rows; Escape collapses | Pass |
| Sort regression | First native sort header changes `aria-sort` from `none` to `descending` | Pass |
| Checkbox regression | Row checkbox changes from unchecked to checked through the real pointer path | Pass |
| Console/runtime | No console errors or uncaught page errors in the three live runs | Pass |
| Reduced motion | `animationDuration` and `transitionDuration` settle at approximately `1e-05s`; final state remains operable | Pass |

### Text And State Contrast

| Region | Sample count | Minimum text | Foreground / effective background | Minimum ratio | Failures |
| --- | ---: | --- | --- | ---: | ---: |
| Whole `/tasks` page | `58` per viewport | “本地工作台” | `rgb(99,99,99)` / `rgb(246,246,246)` | `5.559:1` | `0` |
| Open filter popover | `9` per viewport | “值” | `rgb(54,54,54)` / `rgb(255,255,255)` | `12.084:1` | `0` |

All sampled normal text met the `4.5:1` threshold. Native filters, buttons and focus indicators remained visibly distinguishable in the screenshots and computed-state samples.

### Visual Comparison

Compared:

- Library reference: `D:\MyProject\shenlan-ai\shenlan-UI-library\docs\evidence\table-filter-layout\table-filter-draft-1440-light-workbench.png`
- Project disabled state: `acceptance/evidence/assets/sync-latest-sltable-native-search/tasks-native-filter-disabled-{1280x720,1440x900,1920x1080}.png`
- Project editing state: `acceptance/evidence/assets/sync-latest-sltable-native-search/tasks-native-filter-editing-{1280x720,1440x900,1920x1080}.png`

The current project popover preserves the reference anatomy: title and clear action, drag handle plus field/operator/value row, remove action, add condition, reset and apply. Control spacing, rounded native surfaces, border treatment, typography and footer action hierarchy remain visually aligned. The formerly reported gray disabled fill, dashed outline and doubled frame are absent.

### Commands And Results

| Check | Result |
| --- | --- |
| Focused Playwright `e2e/sltable-control-surfaces.spec.ts` | `5/5 passed`; includes `750x413` compatibility and all three desktop viewports |
| Independent live Chromium filter/table audit | All three desktop viewports passed ownership, computed style, interaction and overflow checks |
| Web Vitest | `22 files`, `92 tests passed` |
| Web lint | `0` errors; `3` existing Fast Refresh warnings |
| TypeScript app project | Passed |
| TypeScript node project | Passed |
| OpenSpec strict validation | `Change 'sync-latest-sltable-native-search' is valid` |
| Web design-system check | Passed |
| Production build reuse | `apps/web/dist/index.html` is `15:53:30`, later than final `styles.css` `15:49:01` and `theme.css` `15:49:45`; not rebuilt during this read-only attempt |
| Pinned `govulncheck ./...` | Blocked by `GO-2026-6859` in standard-library `net/http@go1.26.10`; fixed in `go1.26.11` |

### Evidence

Project evidence:

- `acceptance/evidence/assets/sync-latest-sltable-native-search/tasks-native-filter-disabled-{1280x720,1440x900,1920x1080}.png`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/tasks-native-filter-editing-{1280x720,1440x900,1920x1080}.png`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/native-observations-{1280x720,1440x900,1920x1080}.json`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/tasks-native-collapsed-{1280x720,1440x900,1920x1080}.png`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/tasks-native-search-keyboard-{1280x720,1440x900,1920x1080}.png`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/tasks-native-search-no-results-{1280x720,1440x900,1920x1080}.png`

Independent temporary evidence:

- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt5\live-observations.json`
- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt5\live-audit-2.json`
- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt5\tasks-filter-disabled-{1280x720,1440x900,1920x1080}.png`
- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt5\tasks-filter-editing-{1280x720,1440x900,1920x1080}.png`

### Blockers And Residual Limits

1. **Latest component-library artifact is not synchronized.**

   The sibling component library now has HEAD `b48516ba62e9d4b04c716f30685ea75be1a99e88` with subject `fix(ci): keep filter action layout outside material overrides`. That commit changes the placement of `flex: 0 0 auto` for filter clear/footer/expand actions. The installed `dist` was built at `12:35:25–26`, still matches the earlier `96ff7cf` artifact and was not rebuilt from `b48516b`.

   The sibling worktree is also not clean. Therefore a clean, reproducible build of the latest component-library state cannot currently be claimed. The application must be rebuilt from an approved clean component-library revision, force-reinstalled, and retested before delivery.

2. **Pinned Go toolchain remains vulnerable.**

   Pinned Go `1.26.10` triggers `GO-2026-6859` in `net/http`; the fixed version is `go1.26.11`. Upgrading the supported toolchain is a security/configuration change and was not attempted.

3. `tasks.md` item `9.4` remains unchecked. This acceptance did not modify tasks or accept the repository gate as complete.

4. Browser scope is desktop Chromium only; Firefox, WebKit, Safari, Edge, mobile and touch are not claimed. Pen and touch paths were not separately exercised.

5. The performance samples reused from earlier Attempts predate the final filter-only CSS change. They remain evidence for the unaffected native search disclosure, not a fresh all-state performance claim.

6. No product code, component-library source, configuration, spec, task list, acceptance registry/traceability, user draft, archive or service was modified by this acceptance. The only write is this `verification.md`.

### Verdict

`Attempt 5 verdict: blocked`

For the currently running `96ff7cf` artifact, the full native `SlFilterBar` source chain, zero project-selector matches, and gray/dashed/second-border requirements pass independently at all three required desktop viewports. No frontend visual or interaction blocker was reproduced.

Do not archive the change or create a `Verification: passed` delivery commit. Delivery remains blocked until:

- the Web consumer is rebuilt and force-reinstalled from an approved clean latest component-library revision and the filter evidence is repeated;
- the pinned Go toolchain vulnerability is resolved or an approved exception is recorded.

## Attempt 4: 行选择 checkbox 重叠修复最终复验

> Latest Attempt: **blocked**。复验日期：2026-11-16，Asia/Shanghai。
>
> 独立 Chromium 复验确认行选择 checkbox 的重叠缺陷已修复。项目 CSS 不再给透明 `checkbox-control` 外层绘制白底、边框或 inset shadow；header 与 body 每个根控件均恰好暴露一个可见的原生 `checkbox-indicator`。静止、hover、pressed、选中和指针焦点态的外层均保持透明，键盘 Space 时只出现组件原生浅灰焦点底色，未出现第二框、裁切、重叠或布局跳动。
>
> 前端检查范围内未发现失败项。Latest Attempt 仍为 `blocked`，原因是仓库锁定的 Go `1.26.10` 可独立复现 `GO-2026-6859`；该工具链阻塞与本次 checkbox 修复无关，不得在未获授权时升级 Go、归档 change 或创建 `Verification: passed` delivery commit。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench` |
| Active primary changes | Exactly `1`, `sync-latest-sltable-native-search` |
| Unrelated active draft | `liquid-glass-alert-notifications-v1`; isolated and not modified or accepted as part of this change |
| Existing archived changes on branch | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` |
| Protected branch audit | `dev=0`, `test=0`, `main=0` active OpenSpec changes |
| Delivery commit | Correctly absent; no commit binds `OpenSpec-Change: sync-latest-sltable-native-search` |
| Planned delivery subject | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Planned archive path | `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search` |
| Surface | `web-workbench` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `2`, status `ready` |
| Design Freeze | `openspec/changes/sync-latest-sltable-native-search/design.md`, frozen, no approved exception |
| Component library | Local `@shenlan/ui@0.1.0-alpha.0`, clean sibling source at `96ff7cf23aa1bc4c7b7bf628a96e5df5fcfe7591` |
| Runtime | Local API `http://127.0.0.1:8080`; live Vite route `http://127.0.0.1:5173/tasks` |
| Browser | Local Chromium `153.0.8010.12` through Playwright `1.63.0`, landscape, DPR `1`, browser zoom `100%` |
| Viewports | `1280x720`, `1440x900`, `1920x1080`, defect reproduction `750x413` |
| Input | Real mouse move/down/up and real keyboard Space/Enter/Escape |
| Motion | Contract profile `signature`, intensity `restrained`, coverage `web-workbench`; checkbox state change has no added page transition |

Change-Commit Binding remains valid for an in-progress change: one selected primary change, no protected-branch active changes, no delivery commit, and the user-owned alert draft was not touched by this acceptance.

### Repair Scope

| Item | Independent observation |
| --- | --- |
| Original defect | Transparent `checkbox-control` had project white background and inset border/shadow while the native `checkbox-indicator` also painted the visible box, producing a visibly doubled surface |
| Current source | No selector joins `.resource-select-column` with `checkbox-control` or `checkbox-indicator` in `apps/web/src/styles.css` or `apps/web/src/theme.css` |
| Remaining project responsibility | Selection column width and text alignment only |
| Native responsibility | One `checkbox-indicator`, checked/mixed state, hover/pressed treatment and keyboard focus surface |
| Static selector audit | `NO_MATCHING_SELECTOR`; no project rule repaints the table checkbox wrapper or indicator |
| Installed library | Source and installed build remain pinned to clean `96ff7cf`; installed styles and table anatomy are the expected native implementation |

### Checkbox Runtime Matrix

Every view had one header root and three body-row roots. `rootCount=4` below refers to those selection controls.

| Viewport | Roots | Exactly one visible indicator per root | Wrapper in rest/hover/pressed/selected/pointer | Max horizontal cell-center delta | Indicator/control center delta | Page overflow | Result |
| --- | ---: | --- | --- | ---: | ---: | --- | --- |
| `1280x720` | `4` | Pass | Transparent; `0px` border; `box-shadow:none` | `0px` | `0.0078125px` | `1280/1280` | Pass |
| `1440x900` | `4` | Pass | Transparent; `0px` border; `box-shadow:none` | `0px` | `0.0078125px` | `1440/1440` | Pass |
| `1920x1080` | `4` | Pass | Transparent; `0px` border; `box-shadow:none` | `0px` | `0.0078125px` | `1920/1920` | Pass |
| `750x413` | `4` | Pass | Transparent; `0px` border; `box-shadow:none` | `0px` | `0.0078125px` | `750/750` | Pass |

For all four viewports:

- Each root contained exactly one `checkbox-indicator`, and that indicator was visible.
- The indicator stayed inside its `checkbox-control` and selection cell within the `1px` subpixel tolerance.
- The control and indicator were horizontally centered in the selection column with no adjacent-cell overlap.
- Pointer focus preserved `rgba(0, 0, 0, 0)` on the wrapper and `box-shadow:none`.
- Keyboard focus used only the component-native wrapper background `rgb(245, 245, 245)` with `0px` border and `box-shadow:none`, as allowed by the Design Freeze.

### Selection And Accessibility Behavior

| Check | Actual observation | Result |
| --- | --- | --- |
| Initial native state | Three row checkboxes `checked=false`; header `checked=false` | Pass |
| Pointer select | Real mouse down/up changed target input to `checked=true`; row became `data-selected="true"`; “1 selected” appeared | Pass |
| Header indeterminate | After one body row was selected, accessibility tree reported header `checked=mixed`; header still exposed exactly one native indicator | Pass |
| Pointer clear | Second pointer activation changed target to `checked=false`; row selection attribute cleared; header returned to `checked=false` | Pass |
| Keyboard select | Real Space on the focused native checkbox changed it to `checked=true`; row selected; input modality became `keyboard` | Pass |
| Keyboard focus | `checkbox-control[data-focus-visible="true"]`; native light-gray focus background visible; no second outline, border or shadow | Pass |
| Keyboard clear | Second Space returned input to `checked=false` and removed the affected row selected state | Pass |
| Aria/DOM semantics | No manual `aria-checked` is present, which is correct for a native checkbox; Chromium AX tree exposed `false`, `true` and `mixed` at the expected transitions | Pass |

### SlTable And Page Regression Sample

| Area | Actual observation | Result |
| --- | --- | --- |
| Native search open | Real pointer expanded `table-search`, focused its native search input; input had no pointer outline or shadow | Pass |
| Search and no-results | Submit showed localized no-results; clear restored rows without reload; Escape collapsed the native search | Pass |
| Search placeholder | `rgb(99, 99, 99)` on white, `6.008:1` | Pass |
| Sort | First native sort header changed `aria-sort` from `none` to `descending`; exactly one SVG remained before and after | Pass |
| Filter | Native filter draft opened; reset/apply closed the dialog and returned focus to the filter trigger | Pass |
| Text contrast sample | `/tasks` visible-text counts `45`, `48`, `48`, `21`; minimum ratios `5.559:1`, `5.559:1`, `5.559:1`, `6.008:1`; zero sampled failures | Pass |
| Console/runtime | No console errors or uncaught page errors in the four live runs | Pass |
| Reduced motion | Covered by the focused native-control suite after pointer, keyboard, search, sort and filter paths | Pass |

### Commands And Results

| Check | Result |
| --- | --- |
| Focused Playwright `sltable-control-surfaces.spec.ts` against live Vite base URL | `5/5 passed`; includes `750x413` checkbox reproduction and all three desktop viewports |
| Independent live Chromium route walk | Four viewports passed checkbox geometry, pointer/keyboard selection, search, sort, filter and overflow checks |
| Chromium AX tree transition check | Row `false -> true -> false`; header `false -> mixed -> false` |
| Vitest | `22 files`, `92 tests passed` |
| `pnpm lint` | Passed with `0` errors and `3` existing Fast Refresh warnings |
| `pnpm typecheck` | Passed |
| `pnpm build` | Passed; existing large-chunk warning only |
| Web design-system check | Passed |
| Web i18n check | `All 854 Web translation keys are mapped.` |
| OpenSpec strict validation | `sync-latest-sltable-native-search` is valid |
| Pinned `govulncheck ./...` | Blocked by `GO-2026-6859` in standard-library `net/http@go1.26.10`; fixed in `go1.26.11` |

The full repository `solutionbench-dev verify` was not rerun in Attempt 4. All applicable Web gates were rerun from the current tree, and the known pinned-toolchain failure was independently reproduced with `govulncheck`.

### Evidence

Project evidence root:

`acceptance/evidence/assets/sync-latest-sltable-native-search/`

| Evidence | Purpose |
| --- | --- |
| `library-sync.json` | Clean component-library commit, source/install hashes and native search ownership |
| `checkbox-overlap-before-1440x900.png` | Original doubled checkbox paint |
| `checkbox-overlap-diagnosis-1440x900.json` | Pre-fix wrapper background/inset shadow and native indicator DOM |
| `checkbox-native-inmemory-unselected-1440x900.png` | Native single indicator without project wrapper paint |
| `checkbox-native-inmemory-selected-1440x900.png` | Native checked single surface |
| `checkbox-live-after-1440x900.json` | Live API wrapper/indicator computed styles before and after selection |
| `checkbox-selection-observations-750x413.json` | Single indicator, centering, pointer and keyboard geometry |
| `tasks-row-selection-native-750x413.png` | Repaired selection at the defect reproduction size |
| `tasks-row-selection-keyboard-750x413.png` | Keyboard focus at the defect reproduction size |
| `tasks-row-selection-live-after-1440x900.png` | Live API selected-row screenshot |
| `native-observations-{1280x720,1440x900,1920x1080}.json` | Desktop search, sort, filter, focus, reduced motion, selection geometry and overflow |
| `tasks-native-collapsed-*.png`, `tasks-native-search-keyboard-*.png`, `tasks-native-search-no-results-*.png` | Current native SlTable states at all required desktop viewports |

Independent temporary evidence:

`C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance-attempt4\`

| Evidence | Purpose |
| --- | --- |
| `live-observations.json` | Full four-viewport live Chromium measurements, state transitions, contrast, overflow and console result |
| `tasks-live-initial-{viewport}.png` | Live API initial checkbox state at each viewport |
| `tasks-live-pointer-selected-{viewport}.png` | Real mouse selected state |
| `tasks-live-keyboard-selected-{viewport}.png` | Real keyboard Space selected/focus state |
| `tasks-live-keyboard-selected-750x413-viewport.png` | Viewport-only reproduction of the native keyboard focus surface |

### Residual Limits

- Browser scope is desktop Chromium only; Firefox, WebKit, Safari, Edge, mobile and touch are not claimed.
- Pen and touch pointer paths were not separately exercised; the supported desktop promise is mouse plus keyboard.
- The live contrast scan sampled all currently viewport-visible normal text on `/tasks`; it is a regression sample, not a claim about every content state in all routes.
- `tasks.md` items 8.2 and 8.3 remain unchecked when inspected, although their implementation and focused regression are now independently verified. The delivery owner must synchronize those task states before archive; this acceptance did not modify them.
- The repository remains delivery-blocked by pinned Go `1.26.10` and `GO-2026-6859`. Upgrading the supported toolchain is a security/configuration change requiring explicit approval.
- No product code, component-library source, configuration, spec, design, task list, acceptance registry/traceability, user draft, archive or service was modified by this acceptance.

### Verdict

`Attempt 4 verdict: blocked`

The checkbox overlap repair passes independent frontend acceptance without a reproducible visual, focus, selection or layout defect. Search, sort, filter, sampled text contrast and document-width containment also remain intact. Do not archive the change or create a `Verification: passed` delivery commit until the supported Go toolchain is upgraded to `1.26.11` or an approved exception is recorded.

## Attempt 3: 可排序表头堆叠修复复验

> Latest Attempt: **blocked**。复验日期：2026-11-16，Asia/Shanghai。
>
> 独立复核确认用户报告的排序表头异常已修复。问题不是排序图标重复，而是原生 `table-sort` 将列名与一个 Lucide 图标共同放入共享 Button 的块级 label 槽，导致两者上下换行。项目样式仅将该内部 label 槽改为水平 `inline-flex`，并保留组件原生的外框、圆角、背景、颜色和交互状态。
>
> `750x413` 缺陷复现路径及 `1280x720`、`1440x900`、`1920x1080` 三档桌面视口均只渲染一个排序 SVG；图标位于列名右侧，间距为 `8px`，文字与图标中心线最大偏差为 `0.65625px`。原生表面保持 `1px` 边框和 `8px` 圆角，点击后 `aria-sort` 正常更新，页面无横向溢出。
>
> 最新结果仍为 `blocked` 的唯一原因是仓库锁定的 Go `1.26.10` 触发 `GO-2026-6859`。该阻塞与本次前端视觉修复无关；不得在未获安全与配置授权时升级受支持 Go 工具链、归档 change 或创建 `Verification: passed` delivery commit。

### Reproduction And Repair

| Item | Observation |
| --- | --- |
| Surface | `web-workbench` |
| Route | `/tasks` |
| Before | 列名与唯一的排序图标上下排列，形成类似重复控件的视觉堆叠 |
| Root cause | 原生 sort button 的共享 label 槽默认块级布局；文字与图标为两个子节点 |
| Applied CSS | `.resource-data-table [data-slot="table-sort"] ... > [data-slot="button-label"]` uses `display: inline-flex`, `align-items: center`, `gap: inherit` |
| Native surface | Outer border, radius, background, color and interaction states unchanged |
| After | Column label and exactly one sort icon share one horizontal center line; icon sits to the right |

### Geometry And Behavior Retry

| Viewport | Sort SVG | Icon gap | Center-line delta | Native surface | `aria-sort` | Page overflow | Result |
| --- | ---: | ---: | ---: | --- | --- | --- | --- |
| `750x413` | Exactly `1` per header | `8px` | `0.65625px` | `1px` border, `8px` radius | Updates on activation | None | Pass |
| `1280x720` | Exactly `1` per header | `8px` | `0.65625px` | `1px` border, `8px` radius | Updates on activation | None | Pass |
| `1440x900` | Exactly `1` per header | `8px` | `0.65625px` | `1px` border, `8px` radius | Updates on activation | None | Pass |
| `1920x1080` | Exactly `1` per header | `8px` | `0.65625px` | `1px` border, `8px` radius | Updates on activation | None | Pass |

### Commands And Results

| Check | Result |
| --- | --- |
| Focused Playwright `sltable-control-surfaces.spec.ts` | `4/4 passed` |
| Vitest | `22 files`, `92 tests passed` |
| `pnpm lint` | Passed with `0` errors and `3` existing Fast Refresh warnings |
| `pnpm typecheck` | Passed |
| `pnpm build` | Passed; only the existing large-chunk warning |
| Design-system script | Passed |
| OpenSpec strict validation | `36 passed`, `0 failed` |
| Production preview performance | `9` trials; no task above `50ms`; maximum CLS `0.003034` |
| Pinned repository `verify` | Passed `doctor`, validation, lint, typecheck, race tests, Python/Web tests, contracts and builds; stopped at `govulncheck` with `GO-2026-6859` on Go `1.26.10` |

### Evidence

| Evidence | Purpose |
| --- | --- |
| `tasks-sort-header-before-750x413.png` | Original stacking reproduction |
| `tasks-live-sort-header-750x413-attempt3.png` | Repaired live API view; icon is right of the label |
| `sort-header-observations-750x413.json` | Full DOM geometry and native surface measurements |
| `live-sort-header-observations-750x413.json` | Live API confirmation of single icon, gap, alignment and overflow |
| `native-observations-{1280x720,1440x900,1920x1080}.json` | Desktop sort geometry, search/filter, focus, reduced motion and overflow evidence |
| `native-search-performance-{1280x720,1440x900,1920x1080}.json` | Production-preview long-task and CLS samples |

### Verdict

`Attempt 3 verdict: blocked`

The reported table-header stacking defect is fixed and independently verified across the reproduction size and all required desktop viewports. Frontend delivery remains blocked only by the pinned Go toolchain security finding.

## Attempt 2: 安静性能复验与门禁收口

> Latest Attempt: **blocked**。复验日期：2026-11-16，Asia/Shanghai。
>
> Attempt 1 的并发性能阻塞已排除。在生产构建 preview 上对 `/tasks` 原生表格搜索执行三个桌面视口、每个视口三次真实鼠标打开采样，9 次均无超过 `50ms` 的长任务，最大 CLS 为 `0.003049`，输入立即聚焦。前端行为、原生组件采用、视觉、对比度、焦点、搜索生命周期、排序、过滤、响应式和 reduced motion 均未复现缺陷。
>
> Latest Attempt 仍为 `blocked` 的唯一原因是仓库锁定的 Go `1.26.10` 工具链触发 `GO-2026-6859`。使用官方 Go `1.26.11` 直接运行 `govulncheck ./...` 已得到 `No vulnerabilities found`，但仓库 `doctor` 明确要求 `1.26.10`，因此不能把外部工具链结果冒充 pinned `verify` 通过。升级项目支持工具链属于安全/配置变更，本次未擅自修改。

### Performance Retry

| Viewport | Trials | Maximum long task | Maximum CLS | Input focus | Result |
| --- | ---: | ---: | ---: | --- | --- |
| `1280x720` | 3 | `0ms` | `0.003049` | Every trial | Pass |
| `1440x900` | 3 | `0ms` | `0.001932` | Every trial | Pass |
| `1920x1080` | 3 | `0ms` | `0.000918` | Every trial | Pass |

原生搜索 disclosure 的实际 duration 为 `0.17s`，property 为 `inline-size, padding, border-color, background-color, box-shadow`。真实鼠标路径为 trigger bounding box 后的 `move/down/up`，没有使用 locator click 作为性能判定输入。该结论只取自 production preview；重复 Vite 开发服务器采样出现 `76–137ms` 首次交互长任务，不纳入生产性能结论，也不被隐藏为通过。

### Repository Gate Retry

| Check | Result |
| --- | --- |
| `openspec validate sync-latest-sltable-native-search --strict --no-interactive` | Passed |
| Focused production-preview performance Playwright | `3/3 passed`; nine clean trials |
| Pinned repository `verify` | Passed through lint, typecheck, race tests, Python/Web tests, contracts and builds; stopped at `govulncheck` |
| Pinned `govulncheck` finding | `GO-2026-6859` in standard-library `net/http@go1.26.10`; fixed in `go1.26.11` |
| Direct `GOTOOLCHAIN=go1.26.11 govulncheck ./...` | `No vulnerabilities found`; `0` reachable vulnerabilities |
| Repository `verify` with `GOTOOLCHAIN=go1.26.11` | Blocked at `doctor`: expected `1.26.10`, received `1.26.11` |

### Current Verdict

`Latest Attempt: blocked`

The frontend implementation and clean-host performance evidence support acceptance. Archiving and delivery remain blocked until the supported Go toolchain is upgraded to `1.26.11` under explicit security/config authorization, or an approved exception is recorded.

## Attempt 1: `96ff7cf` 原生 SlTable 同步

> Attempt result: **blocked at time; superseded by Attempt 2**。验收日期：2026-11-16，Asia/Shanghai。
>
> 独立复核确认最新 `@shenlan/ui` 构建已进入 Web 消费者，`/tasks`、`/datasets` 和实际数据集详情 Case 表均只使用最新原生 `SlTable` 搜索槽位；三档桌面视口无页面级横向溢出，可见文字与 placeholder 对比度、搜索全生命周期、排序、过滤、指针/键盘焦点和 reduced motion 均有通过证据。
>
> 当时不能给出最终 `passed`：独立性能采样期间存在另一个并发 `golangci-lint`，记录到 `51ms / 125ms / 95ms` 长任务；同一时段仓库 `verify` 也在 `lint` 阶段因 `parallel golangci-lint is running` 中止。该历史结果由 Attempt 2 的安静主机复验替代。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench` |
| Active primary changes | Exactly `1`, `sync-latest-sltable-native-search` |
| Unrelated active draft | `liquid-glass-alert-notifications-v1`; isolated and not counted as this change implementation |
| Existing archived changes on branch | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` |
| Protected branch audit | `dev=0`, `test=0`, `main=0` active OpenSpec changes |
| Delivery commit | Correctly absent; no commit binds `OpenSpec-Change: sync-latest-sltable-native-search` |
| Planned delivery subject | `feat(web): sync latest native SlTable search [sync-latest-sltable-native-search]` |
| Planned archive path | `openspec/changes/archive/2026-11-16-sync-latest-sltable-native-search` |
| Surface | `web-workbench` |
| Target platform | Desktop Chromium `153.0.8010.12`, landscape, DPR `1`, browser zoom `100%`, mouse and keyboard |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `2`, status `ready` |
| Design Freeze | `openspec/changes/sync-latest-sltable-native-search/design.md`, frozen, no approved exception |
| Motion | profile `signature`, intensity `restrained`, coverage `web-workbench` |

Change-Commit Binding is structurally valid for an in-progress change: one selected primary change, no protected-branch active changes, no delivery commit, and the user-owned alert draft was not modified or accepted as part of this change.

### Component Library Lock

The sibling component library worktree is clean at:

`96ff7cf23aa1bc4c7b7bf628a96e5df5fcfe7591`

`feat(ui): refine table workflows and compact controls`

Independently recomputed source/install SHA-256 values:

| File | Source / installed SHA-256 | Match |
| --- | --- | --- |
| `styles.css` | `b328f42fecf8e077b6a8b0f95b97eaa23670686a5239e36f33d2de76c01d86f5` | Yes |
| `components/Data/Table.js` | `90651550ec4121483c18471af290d2d21aa75dadbfb1ba4c2790b2c422086d4b` | Yes |
| `components/Forms/SearchField.js` | `7ac448f1539b04507e54dfb0cfe20895d3e8a2677dbde4810de894eb4bf8833b` | Yes |
| `components/Workflow/FilterBar.js` | `42071ce8b3c512f4ff25e77df2c48700d52f49067cb100370d3345e06a4affcb` | Yes |

Installed `Table.js` contains `table-search` and does not contain `table-search-form`. Installed `SearchField.js` contains `search-field-trigger`, `search-field-submit` and `search-field-clear`.

### Design Freeze And Page Mapping

| Frozen item | Observed |
| --- | --- |
| Component library | local `@shenlan/ui@0.1.0-alpha.0` |
| Icon library | Lucide React |
| Page archetypes | `table-first-catalog`, `document-detail`, `inline-structured-list` |
| Token changes | None |
| New component recipes | None; latest native `SlTable` surface is authoritative |
| Approved exceptions | None |
| Search ownership | Component owns trigger, input, submit, clear, collapse and focus transfer |
| Responsive promise | Desktop only; retained narrow compatibility not treated as a new mobile promise |

Actual mappings:

- `/tasks`: table-first catalog with native search, sort, filter and row selection.
- `/datasets`: table-first catalog with native search and version summaries.
- `/datasets/dataset_1497d052-2967-45a8-b038-8637f7793574`, “数据版本”: document-detail drawer containing a native Cases `SlTable`.
- `EditableFieldList`: shared structured-editor path also renders through `ResourceTable`/`SlTable`.

### Surface Coverage

| Surface / viewport | Page and state | Actual observation | Result |
| --- | --- | --- | --- |
| `web-workbench` / `1280x720` | `/tasks`, `/datasets`, dataset detail Case table | New search roots present; old slots `0`; document `1280/1280`; visible-text scan no failure | Pass |
| `web-workbench` / `1440x900` | Same routes and native search states | New search roots present; old slots `0`; document `1440/1440`; native surface and focus states observed | Pass |
| `web-workbench` / `1920x1080` | Same routes and native search states | New search roots present; old slots `0`; document `1920/1920`; visible-text scan no failure | Pass |
| `web-workbench` / Chromium focused suite | Native search, sort, filter, reduced motion and overflow | `sltable-control-surfaces.spec.ts`: `3/3 passed` | Pass |
| `web-workbench` / Chromium embedded-table suite | Editable structured table and composite focus | `workspace.spec.ts` focused selection: `2/2 passed` | Pass |
| `web-workbench` / repository gate | Doctor, validate, lint | `validate` passed; `lint` blocked by concurrent `golangci-lint` | Blocked |
| `web-workbench` / performance | `/tasks` native-search first open | Attempt 1 was contaminated by concurrent lint load; Attempt 2 clean-host retry passed all nine trials | Pass |

### Requirement And Scenario Coverage

| Requirement / scenario | Independent observation | Result |
| --- | --- | --- |
| Latest library build is consumed | Source commit, package version, four hashes and installed slot ownership match | Pass |
| Native search is the only table search | `/tasks`, `/datasets`, dataset Case table and embedded checks expose new slots; retired slots count `0` | Pass |
| Open search | Real pointer and keyboard activation expands `table-search`, shows input and focuses it | Pass |
| Submit and no-results | Typed query plus Enter changes the native query state and exposes localized no-results | Pass |
| Clear | Native clear action restores unfiltered rows without reload | Pass |
| Collapse and focus return | Escape collapses search; active focus returns inside `search-field-trigger` | Pass |
| Pointer focus | Pointer activation adds no outline, shadow, halo or duplicate search-shell decoration | Pass |
| Keyboard focus | Keyboard path exposes a visible focus indicator and no new project-level skin | Pass |
| Sort | Native `table-sort` changes `aria-sort`; native rounded header control is retained as intended | Pass |
| Filter | Native filter draft exposes add/reset/apply; dialog closes and focus returns to trigger | Pass |
| Pagination | Shared `SlTable` remote query contract remains intact; no project pagination implementation introduced | Pass by source/shared-contract inspection |
| Native table surfaces | Toolbar, sort, header, row, cell and root are component-owned; header boxes are native sort controls, not defects | Pass |
| Text contrast | Whole-page scans found no normal-text sample below `4.5:1` | Pass |
| No page-level overflow | All nine route/viewport observations had `scrollWidth == clientWidth` | Pass |
| Reduced motion | Search settles immediately, remains expanded and input stays focused | Pass |
| Performance budget | Attempt 2 production preview: 9/9 clean trials had no long task above `50ms`; maximum CLS `0.003049`; input focused immediately | Pass |
| Repository verification | Attempt 2: strict validation passed; pinned `verify` passed all preceding stages and failed only at `GO-2026-6859` | Blocked by pinned toolchain |

### Text And Placeholder Contrast

| Page / region | Text role | Actual foreground / effective background | Ratio | Result |
| --- | --- | --- | ---: | --- |
| `/tasks` | Minimum visible text sample, “本地工作台” | `rgb(99,99,99)` / `rgb(246,246,246)` | `5.559:1` | Pass |
| `/datasets` | Minimum visible text sample, “本地工作台” | `rgb(99,99,99)` / `rgb(246,246,246)` | `5.559:1` | Pass |
| Dataset detail / data-version editor | Minimum visible text sample, “上传并预览” | `rgb(99,99,99)` / `rgb(243,243,243)` | `5.414:1` | Pass |
| Dataset detail | Placeholder “text, transcript” | `rgb(99,99,99)` / white | `6.008:1` | Pass |
| Dataset detail | Placeholder “phone, email” | `rgb(99,99,99)` / white | `6.008:1` | Pass |

The scan covered 48 visible text elements on `/tasks`, 37 on `/datasets`, and 93 in the open dataset data-version editor at each viewport. No visible-text or sampled placeholder item was below its contract threshold.

### Interactive States, Geometry And Native Surface

| Component | State / measurement | Observation | Result |
| --- | --- | --- | --- |
| Native search root | Collapsed | `30x30`; transparent background; transparent border; no root shadow | Pass |
| Native search trigger | Collapsed | `28x28`, centered inside root within `1px`; native circular trigger retained | Pass |
| Native search root | Expanded | `288x30` on `/tasks`; component-owned `0.17s cubic-bezier(0.2, 0, 0.6, 1)` transition set | Pass |
| Native search input | Pointer | Focused input has no project-added outline, shadow or second border | Pass |
| Native search input | Keyboard | Visible keyboard focus retained; input becomes active without animation delay | Pass |
| Native sort control | Default / hover / selected | Rounded `8px` sort surface is component-native; project CSS removal does not remove the box | Pass |
| Toolbar | Default | Native `1px` bottom divider, component caption and search actions retained | Pass |
| Header | Default | Native muted header surface and bottom rule; no project table frame applies | Pass |
| Row / cell | Default | Native row and separator geometry; project CSS removal leaves search and sort visual properties unchanged | Pass |
| Column-name box | Native sort control | The visible rounded box is the latest library sort affordance, not a project skin defect | Pass |

An in-memory comparison disabled only `apps/web/src/styles.css` and `apps/web/src/theme.css`. Search root, search trigger, sort background, sort border, sort radius and sort shadow remained component-owned. Geometry and typography changed only through permitted shared tokens, widths and compatibility layout.

### Motion, Focus And Performance

| Item | Observation | Result |
| --- | --- | --- |
| Search disclosure | Library-owned `0.17s` transition, `cubic-bezier(0.2, 0, 0.6, 1)`; input focused immediately | Pass |
| Pointer modality | No newly added outline or focus shadow | Pass |
| Keyboard modality | Visible focus indicator retained; composite-control focused test passed | Pass |
| Collapse | Escape collapses and returns focus to the trigger | Pass |
| Reduced motion | `animationDuration` and `transitionDuration` settle at `0.00001s`; expanded state and input focus remain available | Pass |
| CLS | Sampled `/tasks` disclosure CLS `0` | Pass |
| Long tasks | Attempt 1 recorded contaminated `51ms`, `125ms`, `95ms`; Attempt 2 clean retry recorded `0ms` across 9 trials | Pass |
| Input response | Search input focused while disclosure was still represented by component transition | Pass |

Attempt 1 used a settled `/tasks` page under concurrent repository load and could not support a clean performance verdict. Attempt 2 repeated the same real pointer path on a quiet host and recorded no long tasks above the budget.

### Commands And Results

Independently run by this acceptance:

| Command / check | Result |
| --- | --- |
| Source/install SHA-256 comparison | Four files matched |
| Playwright `sltable-control-surfaces.spec.ts` | `3/3 passed` at `1280x720`, `1440x900`, `1920x1080` |
| Playwright focused `workspace.spec.ts` | `2/2 passed` for native metric table and composite focus |
| Custom Chromium route/contrast geometry scan | All required routes/viewports passed for slots, text contrast and page overflow |
| Custom Chromium performance sample | CLS `0`, input focused; long tasks `51/125/95ms` |
| `go run ./packages/dev/cmd/solutionbench-dev verify` | Doctor passed; validate passed; lint blocked by `parallel golangci-lint is running` |
| `openspec validate --all --strict` inside `verify` | `36 passed, 0 failed` |
| Translation and design-system checks inside `verify` | Passed |

The user-reported six missing English translation keys were not reproduced in this run: `All 854 Web translation keys are mapped.` The repository gate instead stopped on concurrent lint execution, which is an environment/coordination blocker rather than a frontend acceptance failure.

### Evidence

Existing evidence root:

`acceptance/evidence/assets/sync-latest-sltable-native-search/`

| Evidence | Purpose |
| --- | --- |
| `library-sync.json` | Source commit and source/install hash lock |
| `native-observations-{1280x720,1440x900,1920x1080}.json` | Collapsed, expanded, pointer, keyboard, geometry, reduced-motion and overflow observations |
| `native-search-performance-{1280x720,1440x900,1920x1080}.json` | Clean-host three-trial performance and CLS evidence per desktop viewport |
| `tasks-native-collapsed-*.png` | Three-viewport native collapsed search and table surface |
| `tasks-native-search-keyboard-*.png` | Keyboard focus and expanded native search |
| `tasks-native-search-no-results-*.png` | Native no-results state |
| `tasks-1440x900-current.png`, `tasks-search-expanded-1440x900-current.png` | Independent visual inspection of current full-page and expanded-search states |
| `tasks-live-api-1440x900.png` | Final local API-backed `/tasks` smoke check after backend restart and Vite `--force` start |

Temporary independent screenshots from this review:

- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance\datasets-1440x900.png`
- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance\dataset-detail-1440x900.png`
- `C:\Users\yaolan\AppData\Local\Temp\sb-frontend-acceptance\dataset-detail-versions-1440x900.png`

These temporary files were used to inspect `/datasets` and the actual dataset data-version Case table; no product file was modified.

### Blockers And Reproduction

1. Run the pinned repository gate:

   ```powershell
   $env:SOLUTIONBENCH_SKIP_E2E='true'
   go run ./packages/dev/cmd/solutionbench-dev verify
   ```

   Observed in the clean run: all stages through lint, typecheck, race tests, Python/Web tests, contracts and builds pass; `govulncheck` reports `GO-2026-6859` in `net/http@go1.26.10`.

2. Reproduce the patched-toolchain result:

   ```powershell
   $env:GOTOOLCHAIN='go1.26.11'
   & 'D:\Devtools\govulncheck\govulncheck.exe' ./...
   ```

   Observed: `No vulnerabilities found`, but repository `doctor` rejects this toolchain because `versions.json` still pins `1.26.10`.

### Residual Limits

- Browser scope is desktop Chromium only; Firefox, WebKit, Safari, Edge, mobile and touch are not claimed.
- Production performance was sampled on a quiet Windows host in Chromium only; no low-end-device, Firefox, WebKit or Safari conclusion is claimed.
- Repeated Vite development-server first-interaction samples recorded `76–137ms` long tasks; they are not presented as a production result or a pass.
- The repository gate remains blocked by the pinned Go `1.26.10` standard-library vulnerability.
- Upgrading the supported Go toolchain is a security/configuration change and was not performed without explicit approval.
- Web lint, typecheck and production build were not rerun by this final read-only attempt after the user requested immediate stop; implementation-side results are not used as acceptance proof.
- No product code, config, spec, task list, user draft, archive or service was modified by this acceptance.

### Verdict

`Attempt 1 verdict (superseded by Attempt 2): blocked`

The frontend behavior, native component adoption, visual surface, contrast, focus, search lifecycle, sort/filter, reduced motion and clean-host performance checks show no reproducible acceptance defect. Do not archive or create a `Verification: passed` delivery commit until the supported Go toolchain is upgraded to `1.26.11` or an approved exception is recorded.

## Snowflake 身份与评测模板自动 ID 独立验收（2026-11-19）

> 本 section 为在既有 `Attempt 27` 之后追加的独立验收，只读复核 Snowflake 身份、自动 ID 与 Web 无手动 ID 编辑器范围；不修改既有 Attempt 记录。专项结论：**PASS**。总体交付：**BLOCKED**（归档与 delivery commit 仍不在本次验收范围内，且存在已知交付阻塞）。

### 范围与绑定

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Branch | `feature/shenlan-ui-migration-v1` |
| Active changes in worktree | `2`：本 change、无关 `liquid-glass-alert-notifications-v1` |
| Archive | `openspec/changes/archive/2026-11-19-sync-latest-sltable-native-search` 不存在 |
| Delivery commit | subject 含 `[sync-latest-sltable-native-search]` 的提交 `0`；精确 `OpenSpec-Change:` trailer 的提交 `0` |
| Design contract / Freeze | `openspec/context/frontend-design.contract.yaml` v4 / `ready`；`design.md` |
| Scope | `packages/core/common/id.go`、Task/SolutionTemplate/EvaluationTemplate 创建路径、Web 资源编辑器、OpenAPI/生成客户端、验收记录与证据 |

### Commands And Results

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| 聚焦 Go 测试（含 race） | `D:\Devtools\go\bin\go.exe test -count=1 -race ./packages/core/common ./packages/core/process ./apps/api/server` | 三个包全部 `ok`（1.497s / 1.162s / 1.327s） |
| 全量 Go 测试 | `D:\Devtools\go\bin\go.exe test -count=1 ./...` | 全部包通过，退出码 `0`（22.8s） |
| 聚焦 Web 测试 | `D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec vitest run src/App.test.tsx` | `1` 文件 / `7` 测试通过（9.41s） |
| 全量 Web 测试 | `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run test` | `24` 文件 / `105` 测试通过（22.97s） |
| Web 类型检查 | `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run typecheck` | 退出码 `0` |
| Go 构建 | `D:\Devtools\go\bin\go.exe build ./...` | 退出码 `0` |
| OpenSpec 严格校验 | `D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive` | `Change 'sync-latest-sltable-native-search' is valid` |
| 真实 API 回读 | `GET http://127.0.0.1:8080/api/v1/evaluation-templates/eval-template-381742864010379265?version=1` / `version=2` | 均 HTTP `200`；同一 `id`，版本 `1` 与 `2` |
| 真实 Edge Chromium DOM 审计 | `/evaluation-templates/new` 与 `/evaluation-templates/eval-template-381742864010379265%401`，`1440x900` | 无 `唯一 ID` / `Unique ID` / `资源标识（高级）`；仅有 Name、Version、两个 Select、Description |
| 漏洞门禁 | `D:\Devtools\govulncheck\govulncheck.exe ./...` | 退出码 `1`；命中 `GO-2026-6859`（`net/http@go1.26.10`，修复于 `1.26.11`） |

补充：独立 DOM 审计中，`/<id>@1` 的版本字段显示 `2-2`，是因为版本 `2` 已存在，表单为避免重复而建议 `2-2`；不是 ID 字段，也不是缺陷。

### Code And Evidence Review

- `packages/core/common/id.go`：41-bit 毫秒时间戳（epoch `2024-01-01`）、10-bit node、12-bit sequence，`sync.Mutex` 串行化；`now < lastMillis` 时钳制到 `lastMillis`，sequence 溢出时推进逻辑毫秒；`SOLUTIONBENCH_SNOWFLAKE_NODE_ID` 仅接受 `0`-`1023`，非法值回退为 `sha256(host:pid) % 1024`；`NewID`/`NewKebabID` 保留前缀并追加十进制 Snowflake；`DeterministicID` 仍为 SHA-256 内容哈希。
- `packages/core/process/service.go`：SolutionTemplate 与 EvaluationTemplate 均在 trim 后按空 `id` 生成 `template-<snowflake>` / `eval-template-<snowflake>`；显式 ID 保留；内置保留检查在生成之后执行，不会误拦截自动生成。
- `apps/api/server/resources.go`：Task 省略或空白 `id` 时生成 `task-<snowflake>`；显式 `id` 保留。`templates_test.go`、`tasks_test.go`、`solution_template_editor_test.go` 覆盖省略、空白、显式 ID 与修订保留；`service_test.go` 覆盖 EvaluationTemplate 生成与同 ID 修订。
- `apps/web/src/pages/EvaluationTemplatesPage.tsx`：创建表单不再有 ID 状态或输入；创建请求省略 `id`；修订在请求内部发送 `initialTemplate.id`，保存后路由到同一 ID 的新版本。`SolutionTemplateEditor` 修订发送 `id: template.id`；Task 创建省略 `id`。
- Web 全量审计：`apps/web/src` 中不存在 `唯一 ID`、`Unique ID`、`资源标识（高级）` 或 ID 命名的 `Field`/`aria-label`；资源自身身份没有手动编辑器。仍存在的是跨资源引用/选择器（Plan 的 Task/Dataset/Solution/EvaluationTemplate `ReferenceSelect`、Solution 的 `LibraryComboBox`、Manifest `task.id`、插件 `artifact_id`、Secret `secret://` 引用）和仅用于 React 草稿行的 `crypto.randomUUID()` key；它们不创建或改写资源自身 ID。
- OpenAPI：`SolutionTemplateCreate.id`、`EvaluationTemplateCreate.id`、`TaskCreate.id` 均为可选并带 Snowflake 描述；生成的 Web 类型为 `id?: string`，Go 类型为 `*string`；未新增 SQL migration，ID 仍为文本主键，历史 UUID 形 ID 保持可读。
- 验收记录：`acceptance/registry.yaml` 与 `traceability.yaml` 均包含 `ACC-SNOWFLAKE-IDENTITY-001@1` 与 `ACC-EVALUATION-TEMPLATE-AUTO-ID-001@1`（`status: proposed`，`introduced_by` 为本 change）。
- 证据：`acceptance/evidence/assets/sync-latest-sltable-native-search/evaluation-template-auto-id/` 下 `evidence.json` 与四张 PNG 均存在；创建请求不含 `id`，响应为 `eval-template-381742864010379265`，修订请求保留同一 `id` 且响应为 v2；创建/编辑截图无 ID 控件；真实 API 回读与证据一致。
- 生成器边界：并发唯一与顺序递增由 `-race` 测试覆盖；时钟回退、sequence 溢出、node 范围与非法 env 回退为代码审查结论，未用时钟注入独立触发。

### Residual Limits And Blockers

- 默认 node 为 `sha256(host:pid) % 1024`，跨进程/跨主机碰撞在数学上未被排除；多实例部署应显式设置 `SOLUTIONBENCH_SNOWFLAKE_NODE_ID`。这与 delta spec 中“默认阻止两个活动进程共享同一 node”的强表述存在残余差距；本次按“主机与进程派生稳定节点”的验收标准判为通过。
- Snowflake 十进制值超过 JavaScript `Number.MAX_SAFE_INTEGER`；已确认 Web 以字符串传递且未做数值转换，外部消费者也必须按字符串处理。
- 时钟回退、sequence 溢出与 node 碰撞未做故障注入测试；仅完成代码审查。
- Live browser scope 为 Microsoft Edge Chromium `1440x900`；未覆盖 Firefox/WebKit/Safari/移动端。
- 本 scope 未重跑 `solutionbench-dev verify` 的完整仓库门禁；已完成聚焦/全量 Go 测试、全量 Web 测试、typecheck、build 与 OpenSpec strict。
- 交付阻塞（未修复）：worktree 同时存在 `2` 个 active change；本 change 未归档；`0` 个 subject/trailer delivery commit；pinned Go `1.26.10` 的 `govulncheck` 仍命中 `GO-2026-6859`，升级 `1.26.11` 需要明确批准。
- 归档、canonical spec 同步与 delivery commit 均不在本次独立验收范围内；本次没有修改除本 `verification.md` 之外的任何产品文件、spec、registry、archive 或 commit。

### Verdict

`本专项 Verdict: PASS`

Snowflake 生成、Task/SolutionTemplate/EvaluationTemplate 自动 ID、显式 ID 兼容、Web 无手动资源 ID 编辑器、OpenAPI/客户端与验收记录均通过独立复核；未发现可复现的实现缺陷。`总体交付: BLOCKED`，原因仅为上述 active-change、归档/delivery commit 与 Go 工具链门禁，不由本专项前端/身份行为否决。

## Attempt 28: 独立验收每列独立表头

> 日期：2026-11-19，Asia/Shanghai。只读复核当前 worktree 中“每个表格列都有独立非空表头”的修复；未修改产品代码、spec、tasks、registry、archive 或服务。前端专项结论：**PASS**。总体交付仍为 **BLOCKED**。

### 检查范围

- 审阅 `EditableFieldList` 桌面列实现：排序、字段、值、选项、详情、编辑、操作各自声明 `ResourceTableColumn.header`，可选列按行内容启用；操作列独立。
- 审阅 `SolutionOutputMapping`：表头为“任务输出字段 / 响应路径或表达式 / 字段缺失时省略 / 操作”，表达式输入与 `| optional` 勾选不再共用一个单元格。
- 静态检查 `apps/web/src` 中所有 `ResourceTable` 调用点与列定义；`ResourceTableColumn.header` 为必填 `string`，未发现空表头或页面级直连 `SlTable`。模板变量绑定、模板指标列表和一级目录均沿用该适配器。
- `<=620px` 的 compact 分支保留单列兼容布局；它不属于项目承诺的桌面端 viewport，未作为本次桌面表头修复的失败项。

### 实际命令与结果

```powershell
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec vitest run src/components/resource-table.test.tsx src/configurationEditor.test.tsx
```

结果：`2` 个测试文件、`20` 个测试全部通过（`20/20`），耗时约 `6.12s`。覆盖可编辑字段表头完整性、输出映射四个表头、每行单元格数与表头数一致，以及既有搜索/筛选/草稿保留行为。

```powershell
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'; $env:TABLE_CATALOG_LAYOUT_EVIDENCE='1'; $env:PLAYWRIGHT_WORKERS='2';
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/table-catalog-layout.spec.ts --reporter=line
```

结果：`4/4` 通过（`25.8s`），覆盖八个一级目录、`1280x720`、`1440x900`、`1920x1080` 与英文 `1440x900`。刷新后的四份 `table-catalog-layout-*.json` 均包含 `headerIntegrity`；每份 `8` 个目录的 `headerCount` 与 `bodyCellCount` 完全一致（`7,6,7,5,5,6,10,7`），`invalidHeaders` 合计 `0`。

证据 JSON 复核：

- `acceptance/evidence/assets/sync-latest-sltable-native-search/table-header-audit/live-solution-1440x900-zh-CN.json`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/table-header-audit/live-solution-1440x900-en.json`

两份证据均为：`4` 个表头、`4` 个非空表头、`6` 行数据、每行 `4` 个单元格；中文和英文表头文本完整。对应截图为同目录的 `output-mapping-1440x900-zh-CN.png` 与 `output-mapping-1440x900-en.png`。

### 残余限制

- 目录级浏览器 sweep 覆盖八个一级目录及中英布局，但未逐个打开所有路由编辑页内的嵌套表格；这些编辑器由同一 `ResourceTable`/`EditableFieldList` 适配器与聚焦单测覆盖。
- 未覆盖 Firefox、WebKit、Safari、移动端或触控；项目当前交付契约仅承诺桌面浏览器。
- `<=620px` 的 compact 布局仍为单列单元格内含多项控件；该分支为兼容代码，不在本次桌面端验收范围。

### Verdict

`前端专项 Verdict: PASS`

未发现桌面端表格缺少表头、空表头、表头与单元格数量不一致，或输出映射/可编辑字段列表把多个独立控件置于同一共享表头下的可复现缺陷。

`总体交付: BLOCKED`，原因沿用既有记录：worktree 仍有 `2` 个 active change；本 change 未归档；无 delivery commit；pinned Go `1.26.10` 的 `govulncheck` 仍命中 `GO-2026-6859`。本 Attempt 不解除上述阻塞。

## Attempt 30: 独立验收宽复合表格独占整行

> 日期：2026-11-20，Asia/Shanghai。只读复核当前 worktree 中“宽复合表格独占表单整行”的修复；未修改产品代码、spec、tasks、registry、archive 或 commit。前端专项结论：**PASS**。总体交付仍为 **BLOCKED**。

### 检查范围

- `apps/web/src/theme.css`：`.form-grid` 与 `.parameter-grid` 的直接复合表格子级使用 `flex: 1 1 100%`、`width/max-width: 100%` 和 `min-width: 0`，覆盖 `.parameter-output-mapping`、`.editable-field-list` 与 `.resource-data-table`；普通标量仍沿用原有的 `16rem`、compact、long 和 standard 宽度规则。旧的无效 `.parameter-output-mapping { grid-column: 1 / -1; }` 已移除。
- `apps/web/e2e/workspace.spec.ts`：场景使用真实的 `output_field` 标量与 `output_mapping` 兄弟参数，断言标量宽度小于父表单、映射从下一行开始、映射 section 与原生 table 均等于父表单宽度；中英文 `1440` 与 `320` 四组均执行，并保留标题、表头、单行行高、搜索和交互回归。
- delta spec、proposal、design、tasks、verification plan、Web workbench guide、acceptance registry 与 traceability 均记录同一整行合同；没有改变普通标量字段和组件库原生表头、行、搜索、排序、筛选或标题所有权。

### 实际命令与结果

```powershell
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'; $env:TABLE_TITLE_EVIDENCE=(Resolve-Path 'acceptance/evidence/assets/sync-latest-sltable-native-search').Path + '\full-width-output-mapping'; D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/workspace.spec.ts --grep 'inline nested array and output mapping' --project=chromium --workers=1 --reporter=line
```

结果：`4 passed (17.7s)`，覆盖 `zh-CN/en × 1440/320`。

```powershell
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run test
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run typecheck
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run lint
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run build
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
$env:SOLUTIONBENCH_SKIP_E2E='true'; D:\Devtools\go\bin\go.exe run ./packages/dev/cmd/solutionbench-dev validate
```

结果：Web Vitest `24 files / 106 tests` 通过；typecheck 通过；lint `0 errors / 4 existing warnings`；production build 通过；OpenSpec strict 通过；development CLI validation 通过（`36 passed, 0 failed`）。

独立只读 Chromium 探针另外覆盖运行中的 `127.0.0.1:5173`：中文和英文在 `1280/1440/1920/320` 均满足整行合同。`1440` 下父表单、映射 section、原生 table 均为 `1100.8125px`，标量为 `366.41/366.41/448px`；`1280` 为 `953.63px`，`1920` 为 `1320px`，`320` 为 `288px`。所有宽度下表格滚动容器 `scrollWidth === clientWidth`，页面无横向溢出。

### 证据复核

证据目录：`acceptance/evidence/assets/sync-latest-sltable-native-search/full-width-output-mapping/`

- `output-mapping-zh-CN-1440.json` 与英文版：`formGrid = mapping = table = 1100.8125`；`scalar = 448`；`mappingTop` 晚于 `scalarBottom`，证明映射从标量下方另起整行。
- `output-mapping-zh-CN-1440.png` 与英文版：`output_field` 保持上方窄列，`完整输出映射` 在其下铺满整行，无半行横向滚动。
- 独立 DOM 探针：原生 caption `1` 个，外部同名 heading `0` 个，外部帮助触发器 `0` 个；`1440` 下 4 个表头、6 行 × 4 单元格，行高 `60–61px`，单元格为 `white-space: nowrap`。
- 证据目录仅落盘 `1440/320` 截图与 JSON；`1280/1920` 的整行结论来自本次独立实时 Chromium 探针，未另建截图文件。

### 残余限制

- 持久化证据覆盖 `1440` 与 `320`；`1280/1920` 由独立实时 Chromium 探针覆盖但未落盘截图。`320` JSON 中的桌面几何字段为 `null`，其整行结论来自截图与实时探针。
- 未覆盖 Firefox、WebKit、Safari 或移动端；项目交付契约仅承诺桌面 Chromium 浏览器，`320px` 为兼容回归。
- 未处理 `shenlan-UI-library` 的其他未提交修改，也未修复既有无关的 mobile overlay 行高测试失败。

### Verdict

`前端专项 Verdict: PASS`

未发现表格继续占半行、继承普通字段 flex 宽度、产生半行横向滚动或引入重复标题/表头/换行回归。`总体交付: BLOCKED`，原因沿用既有记录：worktree 仍有 `2` 个 active change；本 change 未归档；无 delivery commit；pinned Go `1.26.10` 的 `govulncheck` 仍命中 `GO-2026-6859`。本 Attempt 不解除上述阻塞。

## Attempt 29: 独立验收桌面侧栏固定

> 日期：2026-11-19，Asia/Shanghai。只读复核当前 worktree 的“桌面内联侧边栏随页面滚动保持固定”修复；未修改产品代码、spec、tasks、registry、archive 或服务。前端专项结论：**PASS**。总体交付仍为 **BLOCKED**。

### 检查范围

- `apps/web/src/theme.css` 末尾新增 `@media (min-width: 861px)`，仅匹配 `.app-shell > [data-slot="sidebar"][data-presentation="inline"]`，设置 `position: sticky; top: 0; align-self: start; height/max-height: 100dvh; z-index: 20`。选择器要求 `inline`，overlay 不匹配；断点与既有 `max-width: 860px` 移动布局互补。
- `apps/web/e2e/workspace.spec.ts` 的 `inline sidebar stays fixed while the workspace scrolls` 在 `1280x720` 与 `1440x900` 注入 2000px 长工作区，滚动 600px 后断言侧栏 y/height 不变、标题上移、内部导航 `overflowY` 为 `auto|scroll`。
- delta spec 场景要求：侧栏贴顶、保持视口高度并独立滚动、原生宽度/收起/当前路由/焦点不变、`<=860px` overlay 保持抽屉行为。实现与需求一致。

### 实际命令与结果

```powershell
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'; D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/workspace.spec.ts --grep 'inline sidebar stays fixed' --project=chromium --workers=1
```

结果：`1 passed (1.9s)`。

```powershell
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/workspace.spec.ts --grep 'opens and closes the resource navigation on mobile' --project=chromium --workers=1
```

结果：`1 passed (3.2s)`，`<=860px` overlay 抽屉回归未受影响。

```powershell
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/workspace.spec.ts --grep 'collapses desktop navigation' --project=chromium --workers=1
```

结果：`1 passed (3.3s)`。

### 证据复核

证据目录：`acceptance/evidence/assets/sync-latest-sltable-native-search/fixed-sidebar/`

- `fixed-sidebar-1280x720.json`：`scrollY=600`，`scrollHeight=2064`；`railBefore/railAfter` 均为 `y=0, height=720`；`headingBefore.y≈107.68` → `headingAfter.y≈-495.07`。
- `fixed-sidebar-1440x900.json`：`scrollY=600`，`scrollHeight=2064`；`railBefore/railAfter` 均为 `y=0, height=900`；`headingBefore.y≈109.24` → `headingAfter.y≈-493.51`。
- 查看 `fixed-sidebar-after-scroll-1440x900.png`：滚动后侧栏仍完整贴顶、铺满视口高度，工作区内容在其下滚动。

### 残余限制

- 证据覆盖 `1280x720` 与 `1440x900` 两个桌面视口，未覆盖 `1920x1080`。
- 已知 adjacent 测试 `keeps mobile navigation labels and touch targets after desktop collapse` 因 overlay 行高为 `36px` 而非预期 `44px` 失败，与本条 `min-width: 861px` inline 规则无关，属既有独立问题；本次未复跑该测试，也未修改相关代码。
- 未覆盖 Firefox、WebKit、Safari；项目交付契约仅承诺桌面 Chromium 浏览器验收范围。

### Verdict

`前端专项 Verdict: PASS`

`总体交付: BLOCKED`，原因沿用既有记录：worktree 仍有 `2` 个 active change；本 change 未归档；无 delivery commit；pinned Go `1.26.10` 的 `govulncheck` 仍命中 `GO-2026-6859`。本 Attempt 不解除上述阻塞。

## Attempt 31: 内嵌计划公式的运行按钮

> 日期：2026-11-20，Asia/Shanghai。记录 Plan 指标“模板公式”运行按钮从标题行移入公式框内的实现验证；独立前端验收尚未执行。前端实现验证结论：**PASS**。总体交付仍为 **BLOCKED**。

### 根因与修改

- 旧结构中 `MetricFormulaTryout` 与“模板公式”标题同处 `.metric-step-heading`，按钮视觉上悬浮在标题行末端，和公式输入面分离。
- `metric-calculation-editor.tsx` 现将只读 `<code>` 与 `MetricFormulaTryout` 一起包进 `.metric-formula-surface`；标题行只保留标题。
- `theme.css` 对该 surface 建立相对定位，按钮绝对停靠在 `right: 8px`，以 `calc(50% - var(--sl-circular-control-size) / 2)` 垂直居中；公式保留 `padding-right: 52px`。共享 ghost Button、`size="md"`、14px `Play`、可访问名称、Dialog 与焦点归还行为均未改变。
- 回归测试同时断言按钮父级为 `.metric-formula-surface`、不在 `.metric-step-heading` 内、右缘距公式右缘 `8px`、中心 Y 与公式一致、整体位于公式框内，且公式文本右缘不进入按钮区域。

### 实际命令与结果

```powershell
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'; $env:VARIABLE_BINDING_EVIDENCE=(Join-Path (Get-Location) 'acceptance/evidence/assets/sync-latest-sltable-native-search/formula-inline-action'); D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/template-variable-bindings.spec.ts --project=chromium --workers=1 --reporter=line
```

结果：`26 passed (1.5m)`，覆盖公式内嵌位置、变量映射、模板变量编辑、模板修订与中英文/多宽度兼容场景。

```powershell
D:\Devtools\pnpm\pnpm.cmd --dir apps/web test
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run typecheck
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run lint
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run build
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
D:\Devtools\node\node.exe scripts/check-web-i18n.mjs
```

结果：Vitest `24 files / 106 tests` 全部通过；typecheck、production build 与 OpenSpec strict validation 通过；lint 为 `0 errors / 4` 个既有警告；双语映射检查为 `842` 个键全部映射。

### 几何与证据

证据目录：`acceptance/evidence/assets/sync-latest-sltable-native-search/formula-inline-action/`

- 三个视口均为按钮 `32x32`、圆角 `50%`、图标 `14x14`；`formula.paddingRight = 52`，`overflow = 0`。
- `1280x720`：公式 `right = 1216.8125`，按钮 `right = 1208.8125`，按钮 `left = 1176.8125`，两者中心 Y 均为 `360.171875`。
- `1440x900`：公式 `right = 1370.40625`，按钮 `right = 1362.40625`，按钮 `left = 1330.40625`，两者中心 Y 均为 `450.171875`。
- `1920x1080`：公式 `right = 1720`，按钮 `right = 1712`，按钮 `left = 1680`，两者中心 Y 均为 `540.171875`。
- 公式文本 `contentRight` 分别为 `588.796875`、`595.203125`、`725.609375`，均远离按钮左缘；截图确认按钮位于公式框内最右侧且不与公式文字重叠。

### 残余限制

- `tasks.md` `17.7` 的 fresh Subagent 独立前端验收尚未执行，因此本 Attempt 不声明“前端专项 Verdict: PASS”。
- 未覆盖 Firefox、WebKit、Safari 或移动端；项目交付契约仅承诺桌面 Chromium 浏览器。
- `总体交付: BLOCKED`，原因沿用既有记录：worktree 仍有 `2` 个 active change；本 change 未归档；无 delivery commit；pinned Go `1.26.10` 的 `govulncheck` 仍命中 `GO-2026-6859`。

## Attempt 32: 独立验收公式内嵌运行按钮

> 日期：2026-11-20，Asia/Shanghai。由全新独立前端验收 Subagent 执行，未继承主代理的 PASS 结论；以下结论只来自本轮重新读取的入口、源码与真实 Chromium 探针。前端专项：**PASS**。总体交付：**BLOCKED**。

### 范围与 Design Freeze

- Change：`sync-latest-sltable-native-search`。
- 需求：`frontend-regression-guardrails` 的 `Plan metric formulas precede their variable mappings`；本次聚焦“计划指标模板公式的运行按钮移入公式框内部最右侧”。
- Surface：`web-workbench`；合同 `openspec/context/frontend-design.contract.yaml` 为 `version: 4` / `status: ready`。
- Design Freeze：存在（`openspec/changes/sync-latest-sltable-native-search/design.md:278`），`Affected Surface IDs: web-workbench`，与合同及本次入口一致；未发现缺失或不一致。
- 真实入口：`/plans/plan_4dabad26-62b7-484e-919b-d31c3994271c-formulas` → `[data-editor-target="plan-evaluations"] button` → 首个 `.metric-definition`（`准确率`，公式 `rate(equal([answer.label], [output.label]))`）。
- 源码核对：`apps/web/src/components/metric-calculation-editor.tsx:123-130` 将 `code.formula-tryout-expression` 与 `MetricFormulaTryout` 同置于 `.metric-formula-surface`；`metric-formula-tryout.tsx` 使用共享 `Button variant="ghost" size="md"`、`aria-label`/`title="试算公式"`、`Play size={14}`；`theme.css:2543-2547` 为 `position: relative`、公式 `padding-right: 52px`、按钮 `right: 8px` 与 `calc(50% - var(--sl-circular-control-size)/2)` 垂直居中、圆形半径。未修改任何产品代码。

### 环境与前置

- 浏览器：Playwright bundled Chromium `153.0.8010.12`（桌面、headless 真实渲染）；系统 Edge `157.0.4341.60` 可用但未使用，因为交付契约只承诺桌面 Chromium。
- DPR `1`、缩放 `100%`、浅色主题、横屏、输入方式为真实鼠标与键盘（`pointerdown`/`keydown` 驱动 `data-input-modality`）。
- 视口：`1280x720`、`1440x900`、`1920x1080`。
- 依赖可用性：`GET http://127.0.0.1:5173` → `200`；`GET http://127.0.0.1:8080/api/v1/plans` → `200`（长度 `43026`）。`/api/v1/health` 为既有 `404`，不影响本次入口。
- 语言：`localStorage['solutionbench.language']='zh-CN'`，实际渲染为中文。

### 执行命令

```powershell
try { Invoke-WebRequest -Uri 'http://127.0.0.1:5173' -UseBasicParsing -TimeoutSec 8 } catch {}
try { Invoke-WebRequest -Uri 'http://127.0.0.1:8080/api/v1/plans' -UseBasicParsing -TimeoutSec 8 } catch {}
git rev-parse --abbrev-ref HEAD; git rev-parse HEAD; git branch --show-current; git log --oneline -3; git show-ref --heads
Get-ChildItem openspec/changes -Directory | Where-Object { $_.Name -ne 'archive' }
Get-ChildItem openspec/changes/archive -Directory | Where-Object { $_.Name -like '*sync-latest-sltable-native-search*' }
git log --all --format='%H %s' | Select-String 'sync-latest-sltable-native-search'
git log --all --format='%H%n%b' | Select-String 'OpenSpec-Change: sync-latest-sltable-native-search'
D:\Devtools\node\node.exe $env:TEMP\sb_independent_probe_zh.mjs
D:\Devtools\node\node.exe $env:TEMP\sb_independent_probe_zh2.mjs
D:\Devtools\node\node.exe $env:TEMP\sb_final_gaps2.mjs
D:\Devtools\node\node.exe $env:TEMP\sb_final_gaps3.mjs
D:\Devtools\node\node.exe $env:TEMP\sb_geometry_clean.mjs
```

上述 Node 探针均以 Playwright `chromium` 打开真实页面，读取 `getBoundingClientRect`、`getComputedStyle`、`document.activeElement`、`:focus-visible`、`data-input-modality` 与 `Range.getBoundingClientRect()`；未使用主代理的 `formula-inline-action/` 证据作为本轮结论依据。

### A11y 与 DOM 归属

- `.metric-formula-surface` 内包含 `.metric-tryout-trigger`：`surfaceContainsWrap=true`；`headingContainsWrap=false`；按钮父级 `class="metric-formula-surface"`，不在 `.metric-step-heading` 内。
- 包装根：`data-slot="button"`、`data-icon-only="true"`，class 含共享 ghost 根 `_ghost_...`、`motion-button`、`metric-tryout-trigger`、`icon-button`。
- 内部控件：`data-slot="button-control"`、`aria-label="试算公式"`、`title="试算公式"`、`data-icon-only="true"`。
- 图标：包装内 `svgCount=1`，`14x14`；无可见文本（`visibleText=""`）。
- 结构：`模板公式` 标题 → 公式 `CODE` → `变量映射` 表；`mappingLabel="变量映射"`，映射表可见，位于公式下方。

### 几何（三个必需视口）

证据：`independent-geometry-clean.json`（本轮重新采集，`errors=[]`）。

| 视口 | surface.right | button.left | button.right | 右间隙 | 中心 Y 差 | 公式文本右缘→按钮左缘 | 公式 padding-right | 文档水平溢出 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `1280x720` | 1216.8125 | 1176.8125 | 1208.8125 | 8 | 0 | 541.2188 | 52 | 0 |
| `1440x900` | 1370.40625 | 1330.40625 | 1362.40625 | 8 | 0 | 688.4063 | 52 | 0 |
| `1920x1080` | 1720 | 1680 | 1712 | 8 | 0 | 907.5938 | 52 | 0 |

- 三个视口按钮根均为 `32x32`、`border-radius: 50%`、图标 `14x14`；内部 `button-control` 为 `30x32`，命中区仍由 `32x32` 根提供。
- 三视口均满足：`buttonInsideSurface=true`、`surfaceMatchesFormulaRight=true`、`mappingsBelowFormula=true`、`textOverlapsButton=false`、`surfaceOverflowX=0`、`docOverflowX=0`。
- 视觉复核 `independent-clean-*.png`：按钮位于公式框内最右侧，公式文字远离按钮，变量映射表完整位于公式下方，无横向滚动或裁切。

### 对比度（渲染值，非 token 推断）

| 采样 | 前景 | 有效背景 | 比值 | 字号/形态 |
| --- | --- | --- | --- | --- |
| 公式文字 | `rgb(23,23,23)` | `rgb(243,243,243)` | `16.16:1` | `13px` |
| 变量映射表头 `公式变量` | `color(srgb 0.135294 0.135294 0.135294)` ≈ `rgb(34.5,34.5,34.5)` | `rgb(245,245,245)` | `14.5:1` | `12px` |
| 变量映射变量名 `answer.label` | `rgb(10,10,10)` | `rgb(246,246,246)` | `18.32:1` | `13px` |
| 变量映射单元格 `answer.label` | `rgb(10,10,10)` | `rgb(246,246,246)` | `18.32:1` | `13px` |
| 帮助图标 `帮助：评测方法` | `rgb(99,99,99)` | `rgb(246,246,246)` | `5.56:1` | `14x14` 图标（`24x24` 命中区） |
| 运行按钮 default / hover / pressed / keyboard-focus | `rgb(10,10,10)` | `rgb(246,246,246)` | `18.32:1` | `14x14` 图标 |
| 错误提示标题 `错误` | `rgb(159,52,44)` | `rgb(251,233,231)` | `5.97:1` | `13px` / `620` |
| 错误提示描述 | `rgb(159,52,44)` | `rgb(251,233,231)` | `5.97:1` | `13px` / `400` |

- 所有文字样本均 ≥ `4.5:1`；帮助图标 ≥ `3:1`（实际也 ≥ `4.5:1`）。
- 本夹具的 `answer.label` / `output.label` 没有 `description`，因此变量映射行未渲染逐变量帮助图标（符合 spec 的 “when a description exists”）；帮助图标样本取同一共享 `HelpTooltip` 的计划配置区 `帮助：评测方法`，其 `14px` CircleHelp、`24x24` 命中区与 `5.56:1` 配色代表当前共享帮助触发器。
- 按钮 hover/pressed 只增加 Material depth 阴影，未改变前景色，未产生低对比前景；`pressed` 时共享 Motion 有轻微缩放（控件约 `29.82x31.81`、图标约 `13.92`），静止盒为 `32x32`，不构成布局缺陷。

### 焦点与 Dialog 行为

- 指针按下（`modality=pointer`）：`activeElement` 为 `button-control`；`:focus-visible=false`；控件与 `:focus-within` 外壳 `outline-style=none`、`box-shadow=none`，未新增轮廓、光环或第二层焦点框。
- 键盘（`modality=keyboard`）：控件 `data-focus-visible="true"`、`:focus-visible=true`，背景呈 `color(srgb 0.0392157 0.0392157 0.0392157 / 0.1)` 的可见状态；键盘焦点清晰可辨。
- Tab 顺序：`Shift+Tab` 落到前一个 `INPUT`（`aria-label=准确率`），再 `Tab` 返回 `试算公式` 控件。
- 指针点击打开 `SlDialog`：标题 `试算公式`，焦点进入 Dialog。
- `Escape` 关闭后：`activeElement` 回到 `button-control`（`activeIsControl=true`）。
- 触发错误后点击 `[data-slot="dialog-close"]` 关闭：`activeElement` 回到同一 `button-control`（`aria-label=试算公式`，`activeIsControl=true`）。
- 错误流程：`{ invalid json` → `错误 / Expected property name or '}' in JSON at position 2 (line 1 column 3)`；错误框位于 `.formula-tryout-body` 内（`x=71.921875`、`y=575.015625`、`672x94.6875`），`overflowX=0`，页面 `pageOverflowX=0`，无横向溢出。
- 结论：打开、失败、取消（Escape）、关闭按钮四条路径的焦点归还与指针/键盘焦点分离均符合需求。

### 变更-提交绑定前置检查

- 当前分支：`feature/shenlan-ui-migration-v1`；HEAD：`c16b9e7588d6918e2ed2b24de68567e8cf201923`。
- worktree active change：`2` 个（`sync-latest-sltable-native-search`、`liquid-glass-alert-notifications-v1`）。
- `dev`、`test`、`main`：均为 `8e0f99e93381b02e85eea6b918f1b3f536bdb383`，active change 均为 `0`。
- 归档：`openspec/changes/archive/2026-11-20-sync-latest-sltable-native-search` 不存在。
- delivery commit：未发现 subject 含 `[sync-latest-sltable-native-search]` 的提交，也未发现 `OpenSpec-Change: sync-latest-sltable-native-search` trailer。
- 因此本 change 尚未完成“独立验收 → 归档 → 唯一 delivery commit”的绑定链；总体交付不能关闭。
- `tasks.md` `17.7` 未被本 Attempt 修改，仍保持未勾选；勾选应由主代理在总体门禁满足后处理。

### 证据路径（本轮独立生成）

`acceptance/evidence/assets/sync-latest-sltable-native-search/formula-inline-action-independent/`

- `independent-geometry-clean.json`：三视口几何、A11y、`errors=[]`。
- `independent-clean-1280x720.png`、`independent-clean-1440x900.png`、`independent-clean-1920x1080.png`：三视口页面截图。
- `independent-result-zh-interaction.json`：按钮 default/hover/pressed/keyboard 对比度、指针/键盘焦点、Tab 顺序、Escape 归还、错误框。
- `independent-result-gap.json`：表头/变量名/单元格对比度、关闭按钮归还。
- `independent-result-gap-error.json`：错误提示标题与描述对比度。
- `independent-keyboard-focus-1440x900.png`、`independent-dialog-error-gap-1440x900.png`、`independent-zh-*.png`、`independent-full-*.png`：焦点、错误与整页视觉证据。

未覆盖、未改写原 `formula-inline-action/` 证据。

### 残余限制

- 仅验证桌面 Chromium `153.0.8010.12`；未覆盖 Firefox、WebKit、Safari 或移动端，符合当前桌面-only 合同范围。
- 仅使用一个 Plan 夹具（`准确率` 与相邻 `宏平均精确率`）；其他 Task/Solution/指标类型的运行按钮未逐一重测。
- 错误路径使用 JSON 语法错误，而非 Runner/网络失败；两类失败共用同一 `InlineError` 呈现，未单独区分。
- 背景点击关闭（`closeOnBackdrop`）的焦点归还未单独演练；Escape 与关闭按钮两条路径已覆盖。
- 内部 `button-control` 为 `30x32` 而根/hit target 为 `32x32`；键盘焦点底色跟随内部控件，最大约 `2px` 的横向差异，未观察到布局或可点区问题。
- 未执行 commit、archive、reset 或 clean；本 Attempt 只追加本文件。

### Verdict

`前端专项 Verdict: PASS`（仅针对“公式内嵌运行按钮”当前 Scope；需求场景的全部断言均在本轮独立 Chromium 证据中通过）。

`总体交付: BLOCKED`：worktree 仍有 `2` 个 active change；本 change 未归档；无 delivery commit 与对应 `OpenSpec-Change` trailer；pinned Go `1.26.10` 的 `govulncheck` 仍命中 `GO-2026-6859`。本 Attempt 不解除上述阻塞。

## Attempt 33: Plan 变量映射两列实现自检（implementation-side）

> 本 section 记录“变量映射不要堆到一列”需求的实现侧验证，不替代独立前端验收。验收日期：2026-11-20，Asia/Shanghai。

### 需求与语义

- Plan 指标编辑器的变量映射表只保留 `公式变量` 与 `真实变量` 两个数据列；每个公式变量一行，真实变量列使用运行字段选择器。
- 共享 `EditableFieldList` 的锁图标语义为“内置字段不可删除”。该图标只在存在删除动作的内置行上出现；Plan 变量映射没有删除动作，因此不显示 `操作` 列和锁图标，不新增无动作含义的第三列。
- 共享组件通过新增 `actionColumn`（默认 `true`）保持其他可删除列表的锁与删除行为不变，仅在 Plan 变量映射处传入 `actionColumn={false}`。

### 实现结果

- `apps/web/src/components/editable-field-list.tsx`：桌面列定义和紧凑布局都由 `actionColumn` 控制，`useMemo` 依赖包含该参数。
- `apps/web/src/components/metric-calculation-editor.tsx`：Plan 映射使用 `valueLabel={t("真实变量")}` 与 `actionColumn={false}`。
- `apps/web/src/i18n.tsx`：新增 `真实变量` → `Runtime variable`。
- `apps/web/src/theme.css`：映射表列宽固定为 `公式变量` `32%`、`真实变量` `68%`，并以 `.editable-field-list.metric-variable-mappings` 保持优先级。
- `apps/web/src/components/resource-table.test.tsx`：新增 `actionColumn={false}` 时恰好两个表头、每行两个单元格且无锁图标的单元断言。
- `apps/web/e2e/template-variable-bindings.spec.ts`：中英文 Chromium 断言覆盖两个精确表头、无 `操作` 表头、无锁、每行两个单元格、居中单行、`nowrap`、无表格或页面横向溢出，并在 `1280x720`、`1440x900`、`1920x1080` 执行。

### 验证结果

- 聚焦 Chromium：`2/2` 通过（中文、英文）。
- Web Vitest：`24 files / 107 tests` 全部通过。
- Typecheck：通过。
- Production build：通过，仅保留既有 chunk-size 警告。
- Lint：`0 errors / 4` 个既有 warning。
- i18n 检查：`843` 个 key 已映射。
- OpenSpec strict validation：通过。
- 计算证据：`maxTextLines: 1`、`nonNowrapCells: 0`、`centeredHeaders: true`、`centeredCells: true`、`lockCount: 0`、`documentOverflow: 0`、`tableOverflow: 0`，三个桌面视口一致。
- 证据目录：`acceptance/evidence/assets/sync-latest-sltable-native-search/variable-mapping-columns/`。其中中文 `plan-formula-layout-*` 截图同时展示公式与两列映射，英文 `plan-variable-mapping-columns-*` 截图覆盖同一映射表；`plan-formula-layout-computed.json` 与 `plan-variable-mapping-columns-computed.json` 保存几何和列断言。

### 残余限制

- 独立前端验收尚未由只读 Subagent 执行；本 section 只声明实现侧自检通过，不声明独立 `前端专项 Verdict: PASS`。
- 仅验证桌面 Chromium；未覆盖 Firefox、WebKit、Safari 或移动端，符合当前桌面-only 合同范围。
- 未执行 commit、archive、reset 或 clean。

### Verdict

`实现侧自检: PASS`（仅针对 Plan 变量映射两列与锁语义）。

`总体交付: BLOCKED`：worktree 仍有 `2` 个 active change；本 change 未归档；无 delivery commit 与对应 `OpenSpec-Change` trailer；pinned Go `1.26.10` 的 `govulncheck` 仍命中 `GO-2026-6859`。本 Attempt 不解除上述阻塞。

## Attempt 34: 独立验收输入框指针焦点黑框修复

> 独立只读验收。验收日期：2026-11-20，Asia/Shanghai。范围仅限 `/schedules/new` 任务名称输入框的 pointer/keyboard 焦点切换与黑色外边框，不修改产品代码、spec、tasks、registry 或 traceability。
>
> 前端专项：**PASS**。用户报告的黑框回归来自“点击输入框后，普通按键把输入模态误切回 keyboard，随后 Chromium 仍匹配 `:focus-visible`，全局 `2px` 深色 outline 被重新绘制”。当前修复在该路径上通过三档视口 Chromium 回归和一次运行中页面探针；点击后打字、方向键、Shift、IME/组合键均保持 pointer 且无 outline。`Tab` 与 `Shift+Tab` 会按规范切回 keyboard，并显示预期的键盘焦点框；若黑框只在这两个按键后出现，属于刻意保留的键盘可访问性指示，不是指针焦点的重复绘制。
>
> 总体交付：**BLOCKED**。当前 worktree 仍有 `2` 个 active change；本 change 未归档；不存在含 `[sync-latest-sltable-native-search]` 的 delivery commit，也不存在对应 `OpenSpec-Change` trailer。pinned Go 门禁的既有阻塞不在本次前端专项内重跑，因此不能把总体交付写成通过。

### Metadata

| Field | Value |
| --- | --- |
| Change ID | `sync-latest-sltable-native-search` |
| Worktree branch | `feature/shenlan-ui-migration-v1` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` 加当前 dirty worktree |
| Active changes | `2`: `sync-latest-sltable-native-search`、`liquid-glass-alert-notifications-v1` |
| Archive state | 本 change 未归档 |
| Delivery binding | subject 与 `OpenSpec-Change` trailer 命中均为 `0` |
| Browser | Playwright bundled Chromium，desktop headless |
| Pinned Go | `go 1.26.10` |

### 源码根因与边界

- `apps/web/src/main.tsx:15-20` 定义 value-entry 控件：可输入 `input`、`textarea`、`select` 与可编辑 `contenteditable`；按钮、checkbox、radio 等非文本值控件被排除。
- `apps/web/src/main.tsx:24-31` 的 `keepsPointerModality` 只对 `Tab` 返回 `false`，目标位于 value-entry 控件内时返回 `true`。因此点击后的普通字符、方向键、Shift、编辑快捷键和 IME 的 `Process` 键不会切回 keyboard；`Shift+Tab` 的 `key` 也是 `Tab`，会切回 keyboard。
- `apps/web/src/main.tsx:34-51` 的 `pointerdown` 在捕获阶段先设置 `pointer`，随后 `keydown` 仅在不应保持 pointer 时设置 `keyboard`，焦点发生前的输入模态记录顺序正确。
- `apps/web/src/theme.css:3528-3583` 在 `data-input-modality="pointer"` 下移除聚焦 `outline`、Tailwind ring 和值控件的聚焦 `box-shadow`，同时不删除 hover、selected、checked、pressed、disabled 等业务状态。
- `apps/web/src/theme.css:3601-3611` 在 keyboard 模态下为兼容字段 surface 绘制 `2px solid var(--focus)`。这正是键盘导航时仍可见的黑色焦点框，也是“有时仍出现黑框”的唯一正常来源。

### 实际命令与结果

```powershell
# Working directory: apps/web
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/input-modality-typing.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 3 passed (28.4s)
```

```powershell
# Working directory: repository root
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict
# Output: Change 'sync-latest-sltable-native-search' is valid
# ExitCode: 0
```

另以 `node --input-type=module -` 执行不落盘的 Chromium 运行探针，连接现有 `127.0.0.1:5173` 页面，未启动或终止 `5173`/`8080` 服务。探针退出码 `0`，在 `1440x900` 得到：

| Step | Modality | Active control | Outline | Result |
| --- | --- | --- | --- | --- |
| initial | `keyboard` | `BODY` | `none` | 初始未错误聚焦 |
| click | `pointer` | 任务名称 `INPUT` | `none` | 无指针焦点框 |
| `insertText("a")` | `pointer` | 任务名称 `INPUT` | `none` | 输入不切 keyboard |
| composition + `Process` keydown | `pointer` | 任务名称 `INPUT` | `none` | IME 路径不切 keyboard |
| composition end | `pointer` | 任务名称 `INPUT` | `none` | 组合结束仍为 pointer |
| `ArrowRight` | `pointer` | 任务名称 `INPUT` | `none` | 光标移动不切 keyboard |
| `Shift` | `pointer` | 任务名称 `INPUT` | `none` | 修饰键不切 keyboard |
| `Shift+Tab` | `keyboard` | 前一个 `BUTTON` | `2px solid` | 键盘焦点可见 |
| re-click | `pointer` | 任务名称 `INPUT` | `none` | 再次指针进入无黑框 |
| `Tab` | `keyboard` | Plan 组合框 | `2px solid` | 后续键盘焦点可见 |

### 三档视口证据

证据目录：`acceptance/evidence/assets/sync-latest-sltable-native-search/input-modality-typing/`。

| Viewport | Initial | Clicked | Typed | Arrowed | Shifted | Tabbed | Reentered | Pointer outline | Keyboard focus |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `1280x720` | keyboard | pointer | pointer | pointer | pointer | keyboard | pointer | `none`，无 focus marker | `2px solid`，可见 |
| `1440x900` | keyboard | pointer | pointer | pointer | pointer | keyboard | pointer | `none`，无 focus marker | `2px solid`，可见 |
| `1920x1080` | keyboard | pointer | pointer | pointer | pointer | keyboard | pointer | `none`，无 focus marker | `2px solid`，可见 |

三份 computed JSON 均满足：

- `clicked/typed/arrowed/shifted/reentered = pointer`，`tabbed = keyboard`。
- 输入控件与 `input-surface` 的 `outlineStyle` 为 `none`，pointer 状态的 `focusMarker = false`。
- `typed` 与 `clicked` 的 surface 边框颜色、box-shadow、宽高完全一致，无因焦点样式移除导致的布局跳变。
- `keyboardFocus.focusVisible = true` 且 outline 为 `2px solid`，键盘可访问性未被削弱。
- `1280x720-click-then-type.png`、`1440x900-click-then-type.png`、`1920x1080-click-then-type.png` 均为人眼复核：输入框只有浅色单层边界，没有用户截图中的黑色外框。

重跑前对证据目录做了逐文件 SHA-256 快照。重跑后三张 PNG 因动态页面重新渲染产生字节变化，已按快照恢复；三份 JSON 未变化。最终六个文件均回到原 SHA-256，验证过程未留下证据内容变化。

### 残余限制

- 键盘 `Tab` / `Shift+Tab` 后仍会出现 `2px` 黑色外层焦点框，这是当前设计合同要求的键盘焦点指示。用户若只在键盘导航后看到该框，不应判定为 pointer 黑框回归。
- IME 探针使用 `compositionstart`、`KeyboardEvent(key="Process")` 和 `compositionend` 模拟事件路径，未逐一覆盖真实拼音输入法的候选窗交互；源码的目标控件判定与事件路径已核对。
- 仅验证桌面 Chromium；未覆盖 Firefox、WebKit、Safari 或移动端，符合当前桌面-only 合同范围。
- 总体交付阻塞来自 worktree/归档/delivery commit 与既有 Go 门禁，不属于本输入框专项。

### Verdict

`前端专项 Verdict: PASS`（仅针对 `/schedules/new` 任务名称输入框的 pointer 黑框修复与 keyboard 焦点保留）。

`总体交付: BLOCKED`：worktree 仍有 `2` 个 active change；本 change 未归档；无含 `[sync-latest-sltable-native-search]` 的 delivery commit 与对应 `OpenSpec-Change` trailer；pinned Go 门禁的既有阻塞尚未解除。

## Attempt 35: 定时任务名称移除示例占位文案（implementation-side）

> 本 section 记录“任务名称内部没必要写例如”的实现侧验证，不替代独立前端验收。验收日期：2026-11-20，Asia/Shanghai。

### 需求与实现

- 定时任务创建与编辑表单复用同一任务名称字段；可见标签 `任务名称` / `Task name` 已足以表达字段含义，输入框内不得再重复示例文案。
- `apps/web/src/pages/SchedulesPage.tsx` 删除了任务名称字段的 placeholder；`apps/web/src/i18n.tsx` 删除了不再使用的 `例如：每日回归检查` 翻译。
- `apps/web/e2e/input-modality-typing.spec.ts` 改用 `page.getByLabel("任务名称", { exact: true })` 定位，保持指针与键盘焦点回归不依赖 placeholder。
- 新增 `apps/web/e2e/task-name-placeholder.spec.ts`，覆盖中英文与 `1280x720`、`1440x900`、`1920x1080`，断言输入框为空、`placeholder === null`、可见与可访问名称保留、页面不出现示例文案且无横向溢出。

### 实际命令与结果

```powershell
# Working directory: apps/web
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/task-name-placeholder.spec.ts e2e/input-modality-typing.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 9 passed (16.4s)
```

```powershell
# Working directory: apps/web
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/schedules-and-run-sorting.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 10 passed (56.7s)
```

```powershell
# Working directory: apps/web
D:\Devtools\pnpm\pnpm.cmd run test
# 24 test files / 107 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0; only the existing chunk-size warning remains

D:\Devtools\pnpm\pnpm.cmd run lint
# 0 errors / 4 existing warnings
```

```powershell
# Working directory: repository root
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
# Output: Change 'sync-latest-sltable-native-search' is valid
# ExitCode: 0
```

### 证据复核

- 证据目录：`acceptance/evidence/assets/sync-latest-sltable-native-search/task-name-placeholder/`，包含 6 张截图和 6 份 computed JSON。
- 六份 JSON 均为 `value: ""`、`placeholder: null`、可见标签与可访问标签文本分别为 `任务名称` / `Task name`、`pageOverflow: false`。
- `zh-CN-1440x900.png` 已人工查看：输入框为空，没有 `例如：每日回归检查`；字段标签仍显示在输入框上方。
- 新建表单仍保留必填校验和保存失败后的草稿逻辑；编辑页复用同一字段，因此不再显示占位文案。

### 残余限制

- 独立前端验收尚未由只读 Subagent 执行；本 section 只声明实现侧自检通过。
- 仅验证桌面 Chromium；未覆盖 Firefox、WebKit、Safari 或移动端，符合当前桌面-only 合同范围。
- 未执行 commit、archive、reset 或 clean。

### Verdict

`实现侧自检: PASS`（仅针对定时任务名称字段移除示例占位文案）。

`总体交付: BLOCKED`：worktree 仍有 `2` 个 active change；本 change 未归档；无含 `[sync-latest-sltable-native-search]` 的 delivery commit 与对应 `OpenSpec-Change` trailer；pinned Go 门禁的既有阻塞尚未解除。

## Attempt 36: 独立验收任务名称移除示例文案

### 日期与范围

- 日期：2026-11-20（Asia/Shanghai）。
- 范围：`/schedules/new` 与 Schedule 编辑页复用的任务名称字段；核验标签唯一命名、示例文案移除、必填校验、保存失败草稿保留、指针/键盘焦点与桌面三档视口溢出。
- 独立只读验收；未修改产品代码、spec、design、tasks、registry、traceability 或 verification-plan。

### 实际命令与结果

```powershell
# Working directory: apps/web
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/task-name-placeholder.spec.ts e2e/input-modality-typing.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 9 passed (15.5s)
```

```powershell
# Working directory: apps/web
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/schedules-and-run-sorting.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 10 passed (55.5s)
```

```powershell
# Working directory: repository root
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
# Output: Change 'sync-latest-sltable-native-search' is valid
# ExitCode: 0
```

- 补充独立页面检查：在临时 Vite（`127.0.0.1:4192`）上以真实 Chromium 执行内存脚本，覆盖 `zh-CN`/`en` × `1280x720`/`1440x900`/`1920x1080`。
- 创建页 6/6 通过：输入框为空、`placeholder === null`、可见标签与可访问名称分别为 `任务名称`/`Task name`、页面无示例文案、无横向溢出。
- 必填校验中英文均通过：空表单提交显示 `请填写任务名称。`/`Enter a task name.`，任务名称输入框获得焦点。
- 保存失败草稿未回退：创建页 POST 422 后草稿保留且可重试；编辑页 PUT 422 后编辑值保留并停留在 `/schedules/schedule-1`。
- 编辑页 6/6 通过：复用字段初始值为 `每日分类回归`、`placeholder === null`、无示例文案、无横向溢出。
- 指针焦点无黑框：点击、输入、方向键与重新点击后，输入框及 `[data-slot="input-surface"]` 均无可见 outline/焦点标记，`ringCount = 0`。
- 键盘焦点仍可见：Tab、Shift+Tab 与回焦均保留可见焦点；任务名称回焦时仅 `[data-slot="input-surface"]` 上存在唯一 `solid 2px rgb(23, 23, 23)` 焦点环，`ringCount = 1`。该键盘焦点环为预期设计，不判为回归。

### 证据复核

- 目录：`acceptance/evidence/assets/sync-latest-sltable-native-search/task-name-placeholder/`，包含 6 张 PNG 与 6 份 JSON，覆盖 `zh-CN`/`en` × 三档视口。
- 6 份 JSON 均为空值、`placeholder: null`、可见/可访问标签正确、`pageOverflow: false`。
- 抽查 `zh-CN-1440x900.png` 与 `en-1280x720.png`：输入框为空，仅显示字段标签，无 `例如：每日回归检查` 或英文示例文案，页面无横向溢出。

### 残余限制

- 仅验证桌面 Chromium；未覆盖 Firefox、WebKit、Safari 或移动/触摸端，符合当前桌面-only 合同范围。
- 补充页面检查使用内存脚本与 mock 的 POST/PUT 422 响应，未另行落盘证据；指定 Playwright 用例与 `schedules-and-run-sorting` 用例已独立运行。
- 本次未重跑 Web Vitest、typecheck、build、lint、Go 门禁或完整 `solutionbench-dev verify`。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`前端专项 Verdict: PASS`（仅针对任务名称字段移除示例文案及其相关校验、草稿保留与焦点行为）。

`总体交付: BLOCKED`：worktree 仍有 `2` 个 active change（`sync-latest-sltable-native-search`、`liquid-glass-alert-notifications-v1`）；本 change 未归档；无含 `[sync-latest-sltable-native-search]` 的 delivery commit 与对应 `OpenSpec-Change` trailer；既有 Go 门禁阻塞尚未解除。

## Attempt 37: 表单非模态浮层保持固定侧栏稳定（implementation-side）

> 本 section 记录“编辑选择器时侧栏下移”的实现侧验证，不替代独立前端验收。验收日期：2026-11-20，Asia/Shanghai。

### 根因

- `@shenlan/ui` 的 `SlSelect` 等表单浮层使用 React Aria `Popover`，默认模态行为会通过 `usePreventScroll` 在 `<html>` 上写入 `overflow: hidden`。
- 在 Chromium 中，该 overflow 变化会使 `position: sticky` 失效；项目的内联侧栏、品牌头和顶部工具栏都依赖 sticky。
- 实测页面在 `scrollY=420` 时打开通知策略选择器，侧栏 `y` 从 `0` 变为 `-420` 量级，品牌头与工具栏同步上移。

### 实现

- 组件库 `SlSelect`、`SlComboBox`、`SlDatePicker`、`SlPopover`、`SlHoverCard`、`SlMenu` 与折叠 `SlSidebar` flyout 均设置 `isNonModal`；`SlSelect` 列表使用 `bottom start` 锚定触发器。业务 `SlDialog`、`SlDrawer` 与 `CommandMenu` 保持模态。
- 组件库新增 Select、ComboBox、DatePicker、DateRangePicker 的“打开不锁滚动”Vitest 断言，检查 `document.documentElement.style.overflow` 与 `document.body.style.overflow` 均为空。
- `apps/web/e2e/sidebar-popover-stability.spec.ts` 覆盖中英文与 `1280x720`、`1440x900`、`1920x1080`：通知策略 Select 打开/选择/关闭，时区 ComboBox 与下次运行 DatePicker 打开/关闭；断言语义与几何稳定。

### 实际命令与结果

```powershell
# Working directory: D:\MyProject\shenlan-ai\shenlan-UI-library\packages\ui
D:\Devtools\pnpm\pnpm.cmd exec vitest run src/components/Forms/Select.test.tsx src/components/Forms/ComboBox.test.tsx src/components/Forms/DatePicker.test.tsx
# ExitCode: 0
# 3 test files / 30 tests passed
```

```powershell
# Working directory: apps/web
$env:SB_VISUAL_AUDIT='1'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/sidebar-popover-stability.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 4 passed (25.7s)
```

```powershell
# Working directory: apps/web
D:\Devtools\pnpm\pnpm.cmd run test
# 24 test files / 107 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0; only the existing chunk-size warning remains

D:\Devtools\pnpm\pnpm.cmd run lint
# 0 errors / 4 existing warnings
```

```powershell
# Working directory: repository root
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
# Output: Change 'sync-latest-sltable-native-search' is valid
# ExitCode: 0
```

### 证据复核

- 目录：`acceptance/evidence/assets/sync-latest-sltable-native-search/sidebar-popover-stability/`，包含中英文 × 三档视口的 Select 阶段 PNG、ComboBox/DatePicker 打开 PNG，以及 6 份 Select JSON 与 6 份 form-popovers JSON。
- 所有阶段 `htmlOverflow === ""`、`bodyOverflow === ""`，`scrollY` 稳定为 `420`，`scrollHeight` 稳定为 `2064`。
- 侧栏 `y=0`、高度等于视口高度；品牌头 `y=1`、首个导航项 `y=66`、工具栏 `y≈0` 在打开、选择与关闭前后保持一致；允许的亚像素漂移小于 `2px`。
- 中英文均完成通知策略选项选择，`Escape` 关闭 ComboBox 与 DatePicker，页面横向溢出 `0px`。

### 残余限制

- 独立前端验收尚未由只读 Subagent 执行；本 section 只声明实现侧自检通过。
- 组件库位于独立本地仓库，本次未执行其完整测试套件或发布提交，仅重建 `dist` 并运行上述三个聚焦测试文件。
- 仅验证桌面 Chromium；未覆盖 Firefox、WebKit、Safari 或移动/触摸端，符合当前桌面-only 合同范围。
- 既有 `solutionbench-dev verify` 仍会停在 `packages/core/common/id.go:43` 的 gosec `G115`，与本次前端改动无关。
- 未执行 commit、archive、reset 或 clean。

### Verdict

`实现侧自检: PASS`（仅针对表单非模态浮层打开时固定侧栏与工具栏的滚动/几何稳定性）。

`总体交付: BLOCKED`：worktree 仍有 `2` 个 active change；本 change 未归档；无含 `[sync-latest-sltable-native-search]` 的 delivery commit 与对应 `OpenSpec-Change` trailer；既有 Go 门禁阻塞尚未解除。

## Attempt 38: 独立验收表单非模态浮层固定侧栏

> 独立前端验收（只读）。日期：2026-11-20，Asia/Shanghai。范围：`/schedules/new` 上通知策略 `SlSelect`、时区 `SlComboBox`、下次运行 `SlDatePicker` 打开、选择或关闭时，内联侧栏、品牌头、首个导航项与工具栏是否保持固定；业务弹层是否仍为模态；相关证据是否真实证明打开态。

### 审查范围

- delta spec：`openspec/changes/sync-latest-sltable-native-search/specs/frontend-regression-guardrails/spec.md:395` 的 `Keep the desktop shell stable while a non-modal form overlay is open`。
- 设计决策：`openspec/changes/sync-latest-sltable-native-search/design.md:290` 的 `Keep form overlays non-modal so the fixed shell stays stable`。
- Web 回归：`apps/web/e2e/sidebar-popover-stability.spec.ts`。
- 组件库源码：`Select.tsx:263`、`ComboBox.tsx:231-245`、`DatePicker.tsx:203` 与 `:433`、`Popover.tsx:100` 与 `:180`、`Menu.tsx:130`、`Sidebar.tsx:1330`、`Dialog.tsx:264-282`、`CommandMenu.tsx:121-129`、`selection.module.css`。
- 依赖行为：React Aria `Popover.mjs:103`/`:180`、`animation.js` 的 `useEnterAnimation`、`runAfterKeyboard.js`、`keyboard.js`。
- 证据：`acceptance/evidence/assets/sync-latest-sltable-native-search/sidebar-popover-stability/` 的 12 份 JSON 与 36 张 PNG；逐张检查 6 张 `*-timezone-open.png`，并抽查 `en-1440x900-open.png` 与 `en-1440x900-date-open.png`。
- 实现侧记录：本文件 Attempt 37；交付状态读取 `git log --all`、`openspec/changes/archive` 与 `packages/core/common/id.go:43`。

### 实际命令与结果

```powershell
# Working directory: D:\MyProject\shenlan-ai\shenlan-UI-library\packages\ui
D:\Devtools\pnpm\pnpm.cmd exec vitest run src/components/Forms/Select.test.tsx src/components/Forms/ComboBox.test.tsx src/components/Forms/DatePicker.test.tsx
# ExitCode: 0
# 3 test files / 30 tests passed; Duration 5.77s
```

```powershell
# Working directory: apps/web
# 未设置 SB_VISUAL_AUDIT，避免改写既有证据
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/sidebar-popover-stability.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 4 passed (23.1s)
```

```powershell
# Working directory: repository root
# 聚合 12 份证据 JSON 的几何、滚动与 overflow 字段
# 结果：files=12; maxRailYDrift=0; maxHeaderYDrift=0; maxFirstItemYDrift=0;
#       maxToolbarYDrift=1.17263793945312; maxRailHeightVsViewport=0;
#       overflowViolations=0; scrollViolations=0; pageOverflowViolations=0
```

```powershell
# Working directory: apps/web
# 临时启动 127.0.0.1:4199 的全新 Vite（用后关闭），以 @playwright/test 对真实 Chromium 做只读探测
node sb-probe-38-fresh.cjs http://127.0.0.1:4199
# ExitCode: 0
# Select open: html="" body=""; popover opacity=1
# ComboBox popover: opacity=0 / clip-path=inset(50%) / mask=透明，直到约 1204ms 才变为 opacity=1
# navigator.maxTouchPoints=10
```

```powershell
# Working directory: apps/web
# 对用户现有的 127.0.0.1:5173 只读探测（未停止或重启该进程）
node sb-probe-38-modules.cjs
# ExitCode: 0
# 5173 的 Vite 预打包 @shenlan_ui.js 中 select-popover 分支缺少 isNonModal；
# 点击 Select 后 html overflow 变成 hidden。说明 5173 仍在使用旧预打包缓存。
```

```powershell
# Working directory: repository root
git log --all --oneline --grep="sync-latest-sltable-native-search"
# 无输出：不存在该 change 的 delivery commit
Test-Path "openspec/changes/archive/2026-11-20-sync-latest-sltable-native-search"
# False：未归档
```

### 独立验证结果

1. **非模态表单浮层不写 html/body overflow：PASS（运行时 3 类，源码 7 处）。** 12 份证据 JSON 的所有阶段均为 `htmlOverflow === ""`、`bodyOverflow === ""`。在全新 4199 服务上实测 Select 打开前后 `documentElement.style.overflow` 与 `body.style.overflow` 均为空。`SlSelect`、`SlComboBox`、`SlDatePicker`、`SlPopover`、`SlHoverCard`、`SlMenu` 与折叠 `SlSidebar` flyout 的源码均声明 `isNonModal`；本轮未逐个在运行时打开 HoverCard/Menu/flyout。
2. **scrollY 与 scrollHeight 固定：PASS。** 12 份 JSON 的全部阶段均为 `scrollY=420`、`scrollHeight=2064`，无任何偏差。
3. **壳层几何漂移小于 2px：PASS。** 6 个语言×视口组合、全部 before/open/selected/closed 或 timezone/date 阶段中，侧栏 `y=0`、高度精确等于 `720/900/1080`，品牌头 `y=1`，首个导航项 `y=66`；工具栏最大偏移 `1.1726px`（小于 2px），其余为 `0`。
4. **无页面级横向溢出：PASS。** 12 份 JSON 的 `pageOverflow` 均为 `0`。
5. **业务弹层仍为模态：PASS（源码）。** `Dialog.tsx:264-282` 使用 `ModalOverlay` + `Modal` 且未设置 `isNonModal`，sheet 变体走同一 `Modal`；`CommandMenu.tsx:121-129` 同样使用 `ModalOverlay` + `Modal`。未发现业务 Dialog/Drawer/CommandMenu 被误改为非模态。
6. **可访问名称仍识别三类控件：PASS。** 全新 4199 服务的 ARIA 快照显示：Select 触发器为 `Never Notification policy`；时区 ComboBox 为 `Timezone Required`；DatePicker 为 `group "Next run"`，日历触发器为 `Open calendar Next run`。焦点恢复：Select 选择后回到 `select-trigger`，ComboBox 与 DatePicker 按 `Escape` 后分别回到 `combobox-input` 与日历触发器。
7. **ComboBox 打开态可见性与证据完整性：FAIL（新增发现）。** 在全新 4199 服务与交付证据所用同一 Chromium 环境中，`combobox-popover` 打开后约 600ms 内计算样式为 `opacity: 0`、`clip-path: inset(50%)`、透明 `mask-image`，中心点命中下层输入框而非选项；约 1204ms 采样时才变为 `opacity: 1`。根因是 React Aria `useEnterAnimation` 在进入动画就绪前写入隐藏样式，而 `runAfterKeyboard` 在 `navigator.maxTouchPoints > 0` 且焦点落到 ComboBox 文本输入时等待最多 600ms 的软键盘判定；本机 Chromium 报告 `maxTouchPoints=10`。
   - 交付的 6 张 `*-timezone-open.png` 全部看不到时区列表；同批的 `*-open.png`（Select）与 `*-date-open.png`（DatePicker）都能看到各自浮层，说明只有 ComboBox 打开态没有被证据记录下来。
   - `expect(comboboxPopover).toBeVisible()` 不能捕获该状态：Playwright 的可见性判定只要求非空盒且不是 `visibility:hidden`，不会检查 `opacity: 0`、`clip-path` 或透明 `mask`。因此现有 4 条用例全绿仍不足以证明 ComboBox 浮层在打开态可见。
   - 这是可复现的打开态视觉缺陷（触控能力桌面上的空白约 600ms）与证据缺口；按 `frontend-acceptance` 的“已发现可复现视觉缺陷或必需状态缺少证据不得 passed”规则判失败。

### 证据复核

- 12 份 JSON 覆盖 `zh-CN`/`en` × `1280x720`/`1440x900`/`1920x1080`；每份含 Select 的 before/open/selected/closed 或 ComboBox/DatePicker 的 before/timezoneOpen/timezoneClosed/dateOpen/dateClosed。
- 所有阶段 `htmlOverflow`、`bodyOverflow` 为空，滚动值固定，页面横向溢出为 `0`；Attempt 37 中的几何结论与本次独立聚合一致。
- 已逐张查看 6 张 `*-timezone-open.png`：均未显示时区列表。`en-1440x900-open.png` 显示 4 项通知策略列表，`en-1440x900-date-open.png` 显示 2026 年 11 月日历，两者均保持侧栏与工具栏位置。
- 证据目录只读；本轮未设置 `SB_VISUAL_AUDIT=1`，未新增、覆盖或删除任何证据文件。

### 残余限制

- 仅验证桌面 Chromium；未覆盖 Firefox、WebKit、Safari 或移动/触摸端，符合当前桌面-only 合同范围。
- ComboBox 的约 600ms 隐藏窗口依赖 `maxTouchPoints` 与软键盘判定；在 `maxTouchPoints=0` 的非触控桌面上 `supportsKeyboard()` 返回 false，可能不会出现该等待。本轮未在非触控硬件上复测。
- 未重跑完整 `solutionbench-dev verify`、Web Vitest、typecheck、build 或 lint；仅运行三个组件库聚焦测试与一个 Playwright 用例文件。
- 未停止或重启用户现有的 `5173`（PID 9808）与 `8080`（PID 16560）。`5173` 当前仍提供旧预打包，Select 在该会话中仍会把 `html` 设为 `overflow:hidden`；需要重启该 dev server 才能加载组件库新 `dist`，本轮按要求未处理。
- 组件库位于独立本地仓库，工作树仍有大量未提交改动；未执行发布、提交或完整组件库套件。
- 未执行 commit、archive、reset、clean 或 stash；`verification.md` 之外未修改任何文件。

### Verdict

`前端专项 Verdict: FAIL`（范围：表单非模态浮层打开态。六项 overflow、滚动、几何、横向溢出、模态业务弹层与可访问名称检查通过，但 ComboBox 打开态存在可复现的约 600ms 不可见窗口，且 6/6 `timezone-open` 证据未显示列表；现有 Playwright 可见性断言无法证明该状态。）

`总体交付: BLOCKED`：worktree 仍有 `2` 个 active change（`sync-latest-sltable-native-search`、`liquid-glass-alert-notifications-v1`）；本 change 未归档；无含 `[sync-latest-sltable-native-search]` 的 delivery commit 与对应 `OpenSpec-Change` trailer；既有 Go gosec `G115` 门禁仍停在 `packages/core/common/id.go:43`；本轮前端专项 FAIL 尚未闭环。

## Attempt 39: 修复浮层可见窗口与日期浮层宽度（implementation-side）

> 本 section 针对 Attempt 38 的 FAIL 做实现侧闭环，不替代下一轮独立前端验收。验收日期：2026-11-20，Asia/Shanghai。

### Attempt 38 FAIL 的根因

- `SlSelect` / `SlComboBox` / `SlDatePicker` 等共享表单浮层已改为 `isNonModal`，不再通过 React Aria `usePreventScroll` 给 `<html>` 写入 `overflow: hidden`。因此固定侧栏、品牌头和工具栏的 sticky 几何已恢复稳定。
- 第二轮根因在 React Aria `Popover` 的进入动画判定：`runAfterKeyboard` 在 `supportsKeyboard()` 未建立键盘测量历史时参考 `navigator.maxTouchPoints`；Playwright Chromium 报告 `maxTouchPoints=10`，ComboBox 文本输入触发软键盘等待，最多约 `600ms` 内浮层被内联 `opacity: 0`、`clip-path: inset(50%)` 和透明 `mask-image` 隐藏。
- Playwright `toBeVisible()` 不检查 `opacity` / `clip-path` / `mask-image`，所以此前 `4/4` 通过仍可能留下“已挂载、已定位但不可见”的时区列表。
- 同一轮证据审阅还发现 DatePicker 日历浮层没有稳定宽度约束，`datePickerCalendarGrid` 的 `width: 100%` 会在 auto-width Popover 中被撑成接近工作区全宽，视觉上覆盖右侧操作按钮。

### 实现

- 组件库 `SlSelect`、`SlComboBox`、`SlDatePicker`、`SlPopover`、`SlHoverCard`、`SlMenu` 与折叠 `SlSidebar` flyout 保持 `isNonModal`；Select 列表使用 `bottom start` 锚定触发器，业务 `SlDialog`、`SlDrawer` 与 `CommandMenu` 保持模态。
- 在 `selection.module.css`、`navigation.module.css` 和 `sidebar.module.css` 的浮层宿主上，对 React Aria 的进入态内联隐藏样式做显式覆盖：`opacity: 1`、`clip: auto`、`clip-path: none`、透明 mask 清除。浮层挂载即为可见状态，同时保留非模态、Escape 关闭、焦点恢复和业务状态。
- 为 `.calendarPopover` 增加 `box-sizing: border-box`、`inline-size: 20rem` 与 `max-inline-size: calc(100vw - var(--sl-space-4))`，日期与日期范围浮层不再撑满工作区。
- `sidebar-popover-stability.spec.ts` 新增 `expectOverlayPainted`，直接断言浮层计算样式为 `opacity === "1"`、`clipPath === "none"`、`maskImage === "none"`；新增 `expectCompactCalendar`，断言日期浮层宽度在 `240px`–`420px`，并把首个时区 option 纳入视口断言。

### 实际命令与结果

```powershell
# Working directory: D:\MyProject\shenlan-ai\shenlan-UI-library\packages\ui
D:\Devtools\pnpm\pnpm.cmd exec vitest run src/components/Forms/Select.test.tsx src/components/Forms/ComboBox.test.tsx src/components/Forms/DatePicker.test.tsx
# ExitCode: 0
# 3 test files / 30 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0
```

```powershell
# Working directory: D:\MyProject\shenlan-ai\SolutionBench\apps\web
D:\Devtools\pnpm\pnpm.cmd run test
# ExitCode: 0
# 24 test files / 107 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run lint
# ExitCode: 0
# 0 errors / 4 existing warnings

$env:SB_VISUAL_AUDIT='1'; $env:PLAYWRIGHT_WORKERS='1'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/sidebar-popover-stability.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 4 passed (26.8s)
```

```powershell
# Working directory: repository root
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
# Output: Change 'sync-latest-sltable-native-search' is valid

D:\Devtools\go\bin\go.exe run ./packages/dev/cmd/solutionbench-dev validate
# ExitCode: 0
# 842 Web translation keys mapped; Web design-system checks passed; 36 OpenSpec items passed
```

### 证据复核

- 证据目录：`acceptance/evidence/assets/sync-latest-sltable-native-search/sidebar-popover-stability/`，本轮重新生成 12 份 JSON 与 36 张 PNG。
- 6 份 `*-timezone-open.png` 现在都能看到完整时区列表；抽查 `zh-CN-1440x900-timezone-open.png`，`Africa/Abidjan` 等选项直接可见，侧栏、品牌头和工具栏位置保持稳定。
- 6 份 `*-date-open.png` 的日历浮层已收窄为约 `20rem`，不再横向覆盖整个工作区；`expectCompactCalendar` 在三种视口、两种语言下均通过。
- 12 份 JSON 的所有阶段均为 `scrollY=420`、`scrollHeight=2064`、`htmlOverflow=""`、`bodyOverflow=""`、侧栏 `y=0` 且高度等于视口、品牌头 `y=1`、首个导航项 `y=66`；工具栏最大漂移保持在 `2px` 内，`pageOverflow=0`。

### 残余限制

- 仅验证桌面 Chromium；未覆盖 Firefox、WebKit、Safari 或移动/触摸端，符合当前桌面-only 合同范围。
- 用户的 `5173` 旧 Vite 会话（PID 9808）仍使用旧预打包，未停止或重启；最终验收使用 Playwright 自带的全新 Vite 服务。用户若在旧会话中查看，需要刷新或重启该 dev server 才能加载组件库新 `dist`。
- 未重跑完整 `solutionbench-dev verify`；既有 Go gosec `G115` 仍阻塞在 `packages/core/common/id.go:43`，本轮未修改该无关问题。
- 组件库位于独立本地仓库，工作树仍有大量未提交改动；未执行发布、提交或完整组件库套件。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧 Verdict: PASS`（范围：共享表单浮层非模态、打开态可见、固定侧栏几何、日期浮层宽度与相关回归）。仍需下一轮独立前端验收确认。

`总体交付: BLOCKED`：worktree 仍有 `2` 个 active change（`sync-latest-sltable-native-search`、`liquid-glass-alert-notifications-v1`）；本 change 未归档；无含 `[sync-latest-sltable-native-search]` 的 delivery commit 与对应 `OpenSpec-Change` trailer；既有 Go gosec `G115` 门禁尚未解除。

## Attempt 40: 独立验收浮层稳定性与宽度

> 独立前端验收（只读）。日期：2026-11-20，Asia/Shanghai。范围：`/schedules/new` 上通知策略 `SlSelect`、时区 `SlComboBox`、下次运行 `SlDatePicker` 打开后的浮层计算样式、固定侧栏几何、日期浮层宽度、Escape/焦点恢复与业务模态边界。

### 审查范围

- Attempt 38 FAIL 与 Attempt 39 实现侧记录（本文件）。
- delta spec：`openspec/changes/sync-latest-sltable-native-search/specs/frontend-regression-guardrails/spec.md:395` 的 `Keep the desktop shell stable while a non-modal form overlay is open`。
- 设计决策与 Design Freeze：`openspec/changes/sync-latest-sltable-native-search/design.md:290` 的 `Keep form overlays non-modal so the fixed shell stays stable`，以及紧随其后的 Design Freeze。
- 验证计划：`openspec/changes/sync-latest-sltable-native-search/verification-plan.md` 第 53 行 `Form overlays do not lock document scrolling`。
- 实现任务：`openspec/changes/sync-latest-sltable-native-search/tasks.md` 第 39 节。
- Web 回归：`apps/web/e2e/sidebar-popover-stability.spec.ts`。
- 组件库源码：`Select.tsx`、`ComboBox.tsx`、`DatePicker.tsx`、`Popover.tsx`、`Menu.tsx`、`Sidebar.tsx`、`Dialog.tsx`、`CommandMenu.tsx` 与 `selection.module.css`。
- 证据：`acceptance/evidence/assets/sync-latest-sltable-native-search/sidebar-popover-stability/` 的 12 份 JSON 与 36 张 PNG；逐张核对 6 张 `*-timezone-open.png` 与 6 张 `*-date-open.png`。
- 验收环境：Playwright 自带 `webServer` 在 `127.0.0.1:4187` 启动全新 Vite（`--force`，`reuseExistingServer: false`）；额外临时探针在 `127.0.0.1:4199` 启动另一份全新 Vite（`--force`）。两份服务均在测试结束后退出，未使用用户现有 `5173`。

### 实际命令与结果

```powershell
# Working directory: apps/web
# 未设置 SB_VISUAL_AUDIT，未改写任何证据
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/sidebar-popover-stability.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 4 passed (26.5s)
# Playwright [WebServer] 自行启动 127.0.0.1:4187 的全新 Vite
```

```powershell
# Working directory: D:\MyProject\shenlan-ai\shenlan-UI-library\packages\ui
D:\Devtools\pnpm\pnpm.cmd exec vitest run src/components/Forms/Select.test.tsx src/components/Forms/ComboBox.test.tsx src/components/Forms/DatePicker.test.tsx
# ExitCode: 0
# 3 test files / 30 tests passed

D:\Devtools\pnpm\pnpm.cmd exec vitest run src/components/Navigation/Dialog.test.tsx src/components/Navigation/CommandMenu.test.tsx
# ExitCode: 0
# 2 test files / 13 tests passed
```

```powershell
# Working directory: apps/web
# 临时 Playwright 配置自带全新 Vite 4199；在打开后的前 800ms 每约 16ms 采样计算样式
$env:NODE_PATH='D:\MyProject\shenlan-ai\SolutionBench\apps\web\node_modules'
D:\Devtools\pnpm\pnpm.cmd exec playwright test --config "$env:TEMP\sb-attempt40\playwright.config.cjs" --project=chromium --reporter=line
# ExitCode: 0
# 1 passed (7.8s)
# SELECT:    first t=0.0   opacity=1 clipPath=none maskImage=none; 45 samples; minOpacity=1; 384x166
# COMBOBOX:  first t=1.4   opacity=1 clipPath=none maskImage=none; 30 samples; minOpacity=1; 401.92x330
# DATEPICKER:first t=0.0   opacity=1 clipPath=none maskImage=none; 30 samples; minOpacity=1; 320x295
# Escape focus: select-trigger / combobox-input(role=combobox) / date-picker-calendar-trigger
# SHELL: pageOverflow=0, html="", body=""
```

```powershell
# Working directory: repository root
# 聚合 12 份 JSON（Select 4 阶段 + ComboBox/DatePicker 5 阶段）
# files=12; html/body overflow 非空=0; scrollY distinct=420; scrollHeight distinct=2064;
# railY=0; railHeight=viewport; headerY=1; firstItemY=66; maxToolbarDrift=1.1753px; pageOverflow=0
```

### 证据复核

1. **浮层打开即绘制：PASS。** 不再依赖 `toBeVisible()`。三类浮层首次采样时间分别为 `0.0ms`、`1.4ms`、`0.0ms`，计算样式均为 `opacity=1`、`clip-path=none`、`mask-image=none`；800ms 窗口内最低 opacity 均为 `1`，未再出现 Attempt 38 的约 600ms 隐藏窗口。
2. **时区列表可见：PASS。** 逐张查看 `zh-CN`/`en` × `1280x720`/`1440x900`/`1920x1080` 的 6 张 `*-timezone-open.png`，均能看到 `Africa/Abidjan`、`Africa/Accra` 等选项；侧栏、品牌头与工具栏保持原位。
3. **日期浮层宽度：PASS。** 6 张 `*-date-open.png` 的日历均约 `320px`，不再撑满工作区；在 `1440x900` 的独立探针中宽度恒为 `320px`（`20rem`），与工作区宽度无关。
4. **固定侧栏几何：PASS。** 12 份 JSON 的所有阶段 `rail.y=0` 且高度精确等于 `720/900/1080`，品牌头 `y=1`，首个导航项 `y=66`；逐文件工具栏最大漂移 `1.1753px`，低于 `2px` 门限；`scrollY=420`、`scrollHeight=2064` 全程不变；`pageOverflow=0`；`htmlOverflow`/`bodyOverflow` 全为空。
5. **Escape 与焦点恢复：PASS。** 三类浮层 Escape 后均关闭；焦点分别回到 `select-trigger`、`combobox-input`（`role=combobox`）与 `date-picker-calendar-trigger`；关闭后 `html`/`body` 仍无滚动锁。
6. **业务模态未误改：PASS。** `SlDialog`（含 sheet 变体）继续使用 `ModalOverlay` + `Modal`，`SlCommandMenu` 同样使用 `ModalOverlay` + `Modal`，均未设置 `isNonModal`；组件库 Dialog/CommandMenu 聚焦测试 `13/13` 通过。
7. **5173 不作为验收环境：PASS（说明完整）。** 用户现有 `5173`（PID 9808）与 `8080`（PID 16560）保持运行、未被停止或重启；本轮未向 `5173` 发起验收请求。Attempt 39 已如实记录该会话仍使用旧 Vite 预打包，需刷新或重启后才能加载组件库新 `dist`。

### 残余限制

- 仅验证桌面 Chromium；未覆盖 Firefox、WebKit、Safari 或移动/触摸端，符合当前桌面-only 合同范围。
- 未重跑完整 `solutionbench-dev verify`、Web Vitest、typecheck、build 或 lint；这些由 Attempt 39 实现侧执行。本轮独立验收只运行上述聚焦命令。
- 本轮未重新探测 Select/ComboBox/DatePicker 的可访问名称；该项在 Attempt 38 已实测通过（`Never Notification policy`、`Timezone Required`、`group "Next run"` / `Open calendar Next run`）。
- 用户的 `5173` 仍是旧预打包会话；本轮按要求未停止、未重启、未用于验收。若用户在该会话查看，需要自行刷新或重启 dev server。
- 临时探针配置与脚本位于 `%TEMP%\sb-attempt40`，不在仓库内；`4187` 与 `4199` 均已无监听进程。未新增、覆盖或删除任何证据文件。
- 未执行 commit、archive、reset、clean 或 stash；除本 section 外未修改任何文件。

### Verdict

`前端专项 Verdict: PASS`（范围：通知策略 Select、时区 ComboBox、下次运行 DatePicker 的非模态浮层打开可见性、固定侧栏几何、日期浮层宽度、Escape/焦点恢复与业务模态边界。Attempt 38 的 FAIL 已由运行时首帧采样、6+6 张证据截图和 4/4 Playwright 回归闭环。）

`总体交付: BLOCKED`：worktree 仍有 `2` 个 active change（`sync-latest-sltable-native-search`、`liquid-glass-alert-notifications-v1`）；本 change 未归档；无含 `[sync-latest-sltable-native-search]` 的 delivery commit 与对应 `OpenSpec-Change` trailer；既有 Go gosec `G115` 门禁仍位于 `packages/core/common/id.go:43`。前端专项已 PASS，但交付流程与 Go 门禁尚未闭环。

## Attempt 41: 定时任务保存成功后返回目录（implementation-side）

> 本 section 记录实现侧自检，不替代独立前端验收。日期：2026-11-20，Asia/Shanghai。

### 范围

- delta spec：`openspec/changes/sync-latest-sltable-native-search/specs/frontend-regression-guardrails/spec.md` 的 `Requirement: Successful Schedule saves return to the catalog`。
- 设计决策与 Design Freeze：`openspec/changes/sync-latest-sltable-native-search/design.md` 的 `Return to the Schedule catalog only after a successful save`，以及状态矩阵中的 `Schedule saves`。
- 实现：`apps/web/src/pages/SchedulesPage.tsx` 的创建与编辑保存回调；编辑回调在导航前清除 `editorPending`。
- 回归：`apps/web/e2e/schedules-and-run-sorting.spec.ts` 覆盖创建成功、编辑成功和两种保存失败路径。
- 验证计划：`openspec/changes/sync-latest-sltable-native-search/verification-plan.md:75` 的 `Successful Schedule saves return to the catalog`。

### 执行

```powershell
# Working directory: apps/web
$env:PLAYWRIGHT_WORKERS='1'
$env:SB_VISUAL_AUDIT='1'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/schedules-and-run-sorting.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 10 passed (57.6s)

D:\Devtools\pnpm\pnpm.cmd run test
# ExitCode: 0
# 24 files / 107 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run lint
# ExitCode: 0; 0 errors, 4 existing warnings
```

```powershell
# Working directory: repository root
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
# Change 'sync-latest-sltable-native-search' is valid

go run ./packages/dev/cmd/solutionbench-dev validate
# ExitCode: 0; 842 Web translation keys mapped, design-system checks passed, OpenSpec 36 passed / 0 failed
```

### 证据复核

1. **创建成功返回目录：PASS。** `create-zh-CN.json` 与 `create-en.json` 均记录 `route=/schedules`、`editorCount=0`、`rowCount=3`，新建名称出现在目录行；保存失败阶段仍停留在 `/schedules/new`，错误与任务名称草稿保留。
2. **编辑成功返回目录：PASS。** `update-zh-CN.json` 与 `update-en.json` 均记录 `route=/schedules`、`editorCount=0`、更新后的名称出现在目录行；保存失败阶段仍停留在 `/schedules/schedule-1`，错误与编辑后的名称保留。
3. **待定状态清理：PASS。** 编辑保存后重新进入编辑页，取消按钮已启用；`update-*.json` 记录 `pendingClearedAfterReturn=true`。
4. **证据落盘：PASS。** JSON 位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/schedule-save-return/`；截图 `schedule-save-created-{zh-CN,en}.png` 与 `schedule-save-updated-{zh-CN,en}.png` 位于 `acceptance/evidence/assets/schedules-and-run-sorting/`。

### 残余限制

- 本轮未运行独立前端验收；`ACC-WEB-SCHEDULE-MANAGEMENT-001@3` 与验证计划对应行保持 `pending`，需由独立评审确认后再改为 `passed`。
- 未运行完整 `solutionbench-dev verify`；既有 Go gosec `G115` 门禁仍在 `packages/core/common/id.go:43`，不属于本需求修复范围。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧自检: PASS`（范围：定时任务创建/编辑保存成功返回 `/schedules`，保存失败停留当前编辑路由并保留草稿与错误。）

`独立前端验收: pending`。`总体交付: BLOCKED` 状态不变：仍有 `2` 个 active change，本 change 未归档，且无 delivery commit。

## Attempt 50: 全项目同排表单控件几何对齐（implementation-side）

> 本 section 记录实现侧自检，不替代独立前端验收。日期：2026-11-20，Asia/Shanghai。

### 现象与目标

- 现象：Plan 评测方法页的 `评测模板 1` 与 `方法名称` 位于同一行，但标签、选择器和输入框的起始线与高度没有形成稳定基线；日期选择器外框也比相邻单行控件高 `2px`。
- 目标：项目内所有被视为同一排的可见表单字段 SHALL 共享标签顶部、控件顶部和普通单行控件高度，偏差均不超过 `1px`。标签换行或中英文文案变化不得把控件推下；多行 Textarea 只要求控件顶部对齐。

### 实现范围

- `apps/web/src/theme.css`：移除 `.sl-form-field > [data-slot="field-label"]` 的额外底部间距，使标签槽位高度变化不再推动独立控件；将 `data-slot="date-picker-surface"]` 及其内部控件统一到 `--sl-density-control-height`，内部高度只扣除上下各 `1px` 边框。
- `apps/web/src/i18n.tsx`：将英文 `幂等窗口（秒）` 的标签缩短为 `Idempotency window`，并把单位说明保留在辅助文案中，避免英文标签换行改变 Schedule 同排控件的起始线。
- `apps/web/e2e/field-alignment.ts`：新增同排字段扫描 helper，按标签垂直重叠区间分组，读取标签顶部、控件顶部和 `textarea` 之外的单行控件高度，并用 `1px` 容差报告违规。
- `apps/web/e2e/form-row-alignment.spec.ts`：新增项目级回归，遍历 `26` 条路由、所有编辑步骤和所有可展开折叠区域，覆盖中英文与 `1280x720`、`1440x900`、`1920x1080`，并为每组写出完整 JSON 与代表性截图。
- `apps/web/e2e/frontend-design-conformance.spec.ts`：在 routed resource editor 的正式设计一致性检查中调用同一 helper，使同排对齐进入既有门禁。
- `openspec/changes/sync-latest-sltable-native-search/`、`docs/development/web-workbench.md`、`acceptance/registry.yaml` 与 `acceptance/traceability.yaml`：记录 `ACC-FORM-ROW-ALIGNMENT-001@1`、覆盖范围、证据路径和实现决策。

### 执行

```powershell
# Working directory: apps/web
$env:FORM_ROW_ALIGNMENT_EVIDENCE='D:\MyProject\shenlan-ai\SolutionBench\acceptance\evidence\assets\sync-latest-sltable-native-search\form-row-alignment'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/form-row-alignment.spec.ts --project=chromium --reporter=line
# ExitCode: 0; 6 passed (7.4m)

D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/frontend-design-conformance.spec.ts --project=chromium --workers=1 --reporter=line -g "routed resource editors"
# ExitCode: 0; 3 passed (1.1m)

D:\Devtools\pnpm\pnpm.cmd exec vitest run
# ExitCode: 0; 24 files / 110 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run lint
# ExitCode: 0; 0 errors, 4 existing warnings
```

```powershell
# Working directory: repository root
D:\Devtools\go\bin\go.exe run ./packages/dev/cmd/solutionbench-dev validate
# ExitCode: 0; 36 passed, 0 failed

D:\Devtools\openspec\openspec.cmd validate --all --strict
# ExitCode: 0; 36 passed, 0 failed

D:\Devtools\node\node.exe scripts/check-web-i18n.mjs
# All 843 Web translation keys are mapped.
```

### 证据复核

1. **项目级覆盖：PASS。** 六份 JSON 均为 `26` 条路由、`46` 个检查点、`0` 个违规；每个视口识别到 `21–22` 组同排字段，覆盖所有编辑步骤和可见折叠区域。
2. **目标行几何：PASS。** Plan 评测方法的 `评测模板 1` 与 `方法名称` 实测 `labelTop` 同为 `639`，`controlTop` 同为 `660.546875`，控件高度同为 `36px`，三项差值均为 `0`。
3. **日期选择器：PASS。** Schedule 触发节奏行的周期、时区与下次运行控件共享同一控件顶部；日期选择器外框不再比其他单行控件高 `2px`，内部日期、时间和日历图标未被裁切。
4. **标签换行：PASS。** 英文 `Idempotency window` 保持单行，单位说明保留在辅助文案中；扫描未发现同排控件因标签高度变化而下移。
5. **门禁接入：PASS。** routed resource editor 设计一致性用例 `3/3` 通过，说明同排对齐 helper 已进入既有 conformance 检查，而不是仅存在于一次性脚本。
6. **证据位置：PASS。** 六份 JSON、Plan 各步骤截图和 Schedule 创建页截图位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/form-row-alignment/`；人工查看 `zh-CN-1440x900-schedules-new-step-1.png` 与 `zh-CN-1440x900-plans-plan-1-step-4.png`，目标行一致且无裁切。

### 残余限制

- 本轮未运行独立前端验收；`ACC-FORM-ROW-ALIGNMENT-001@1` 与验证计划对应行保持 `proposed` / `pending`。
- 同排识别以标签垂直重叠为依据；若未来某个页面完全隐藏标签但仍需与相邻字段共享视觉基线，需要为该复合控件补充显式字段根节点或独立测试。
- Chromium 回归覆盖中英文三档桌面视口，不新增手机或触屏支持承诺。
- 未运行完整 `solutionbench-dev verify`；既有 Go 门禁在 `packages/core/common/id.go:43` 的 gosec `G115` 仍失败，不属于本需求修复范围。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧自检: PASS`（范围：项目内 `26` 条路由、所有编辑步骤与可见折叠区域的同排表单字段共享标签顶部、控件顶部与单行控件高度，中英文和三档桌面视口均为 `0` 违规。）

`独立前端验收: pending`。`总体交付: BLOCKED` 状态不变：仍有 `2` 个 active change，本 change 未归档，且无 delivery commit。


## Attempt 46: 指标标题改用贯穿横线并支持单项收起（implementation-side）

> 本 section 记录实现侧自检，不替代独立前端验收。日期：2026-11-20，Asia/Shanghai。

### 现象与目标

- 现象：指标气泡标题区仍带有灰色标题带和阴影感，标题与配置内容之间缺少清晰分隔；每个指标的配置始终展开，无法只保留名称、伸缩按钮和勾选按钮。
- 目标：标题区改为透明、无阴影；展开时用一条贯穿气泡内部宽度的 `1px` 横线分隔标题和内容；标题本身成为伸缩按钮，收起后只显示指标名称、chevron 和启停勾选框。

### 范围

- 组件：`apps/web/src/components/content-disclosure.tsx` 新增可选 `expandLabel` / `collapseLabel`，通过 `SlButton` 的 `ariaLabel` 提供本地化可访问名称；`apps/web/src/components/metric-calculation-editor.tsx` 的指标配置区改用共享 `ContentDisclosure`，勾选框位于触发按钮之外。
- 样式：`apps/web/src/theme.css` 将气泡外层 padding/gap 归零，标题区透明、无圆角、无阴影并保留 `52px` 最小高度与 `8px 16px` 内边距；展开态标题底部绘制一条 `1px` 横线，收起态不绘制；配置区恢复 `16px` 内边距。
- 文案：`apps/web/src/i18n.tsx` 新增 `展开 {name}` / `Expand {name}` 与 `收起 {name}` / `Collapse {name}`。
- 测试：`apps/web/src/contentDisclosure.test.tsx` 覆盖伸缩按钮的可访问名称；`apps/web/e2e/plan-metric-bubbles.spec.ts` 覆盖透明无阴影标题、贯穿横线、收起后隐藏内容、勾选框仍可见可操作及再次展开恢复公式。
- 文档：delta spec、Design Freeze、Web workbench 指南、验收登记与验证计划已同步；未改动后端、组件库源码或数据契约。

### 执行

```powershell
# Working directory: apps/web
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'
$env:PLAYWRIGHT_WORKERS='1'
$env:METRIC_BUBBLE_SURFACES_EVIDENCE='D:\MyProject\shenlan-ai\SolutionBench\acceptance\evidence\assets\sync-latest-sltable-native-search\metric-bubble-surfaces'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/plan-metric-bubbles.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 2 passed (20.6s)

D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/sidebar-popover-stability.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 6 passed (32.2s)

D:\Devtools\pnpm\pnpm.cmd run test
# ExitCode: 0
# 24 files / 108 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run lint
# ExitCode: 0; 0 errors, 4 existing warnings

node scripts/check-web-i18n.mjs
# ExitCode: 0; All 843 Web translation keys are mapped.

D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
# ExitCode: 0; Change 'sync-latest-sltable-native-search' is valid

go run ./packages/dev/cmd/solutionbench-dev validate
# ExitCode: 0; Totals: 36 passed, 0 failed
```

### 证据复核

1. **标题透明且无阴影：PASS。** 中英文三个视口的 JSON 均记录 heading `backgroundColor: rgba(0, 0, 0, 0)`、`boxShadow: none`。
2. **贯穿横线：PASS。** 展开态 heading `borderBottomWidth: 1px`，heading 左右边缘与气泡内缘误差不超过 `2px`，横线贯穿内部宽度；收起态断言为 `0px`。
3. **标题单行：PASS。** 标题文字高度 `15.328125px`，低于 `32px` 限制；标题文字保持单行。
4. **收起态：PASS。** 气泡高度由 `384.875px` 降至 `56px`；`content-disclosure-body`、公式、变量映射和帮助 Tooltip 均隐藏，启停勾选框仍可见且原生 input 保持 enabled，收起态无横线。
5. **再次展开：PASS。** chevron 再次激活后公式恢复可见，字段值与校验行为未改变。
6. **证据落盘：PASS。** 中英文 `1280x720`、`1440x900`、`1920x1080` 共 `12` 张 PNG（展开/收起）与 `6` 份 JSON 位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/metric-bubble-surfaces/`；已人工查看 `zh-CN-1440x900.png` 与 `zh-CN-1440x900-collapsed.png`。
7. **门禁：PASS。** Web Vitest `24 files / 108 tests`、typecheck、production build、lint（`0 errors / 4` 既有 warning）、i18n `843` keys、OpenSpec strict validation 与开发 CLI validation `36` items 均通过。

### 测试修正说明

- 首轮 Playwright 失败仅因断言测量了 `36px` 高的 `SlButton` 外层，而不是标题文字；已改为测量 `.content-disclosure-title`。
- `aria-expanded` 由组件库渲染在内部原生 `button` 上，而不是外层 SlButton 容器；已改为断言 `.content-disclosure-trigger button`。两项均为测试定位修正，未放宽产品行为要求。

### 残余限制

- 本轮未运行独立前端验收；`ACC-PLAN-METRIC-BUBBLES-001@2` 与验证计划对应行保持 `proposed` / `pending`。
- 未运行完整 `solutionbench-dev verify`；既有 Go 门禁状态见 Attempt 42，不属于本需求修复范围。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧自检: PASS`（范围：指标标题透明无阴影、展开态贯穿横线、单项收起/展开、收起态勾选框可用及再次展开恢复。）

`独立前端验收: pending`。`总体交付: BLOCKED` 状态不变：仍有 `2` 个 active change，本 change 未归档，且无 delivery commit。

## Attempt 42: 路由编辑页页头动作保持单行（implementation-side）

> 本 section 记录实现侧自检，不替代独立前端验收。日期：2026-11-20，Asia/Shanghai。

### 范围

- delta spec：`openspec/changes/sync-latest-sltable-native-search/specs/frontend-regression-guardrails/spec.md` 的 `Requirement: Routed editor header actions stay on one line`。
- 设计决策与 Design Freeze：`openspec/changes/sync-latest-sltable-native-search/design.md` 的 `Keep routed editor header actions horizontal`、`Routed-editor header actions` 状态矩阵项和响应式转换条目。
- 实现：`apps/web/src/theme.css` 中限定于 `.routed-resource-editor > .page-header` 的横向覆盖；标题副本可压缩，动作组保持固有宽度，`.resource-editor-actions` 禁止换行，动作子项保持 `white-space: nowrap`。共享 `@shenlan/ui` Button 与全局窄屏页头规则未修改。
- 回归：`apps/web/e2e/routed-editor-header-actions.spec.ts`，覆盖中英文 `574x900`、`621x900`、`860x900`、`1280x900`、`1440x900`、`1920x900`。

### 执行

```powershell
# Working directory: apps/web
$env:PLAYWRIGHT_WORKERS='1'
$env:ROUTED_EDITOR_HEADER_ACTIONS_EVIDENCE='D:\MyProject\shenlan-ai\SolutionBench\acceptance\evidence\assets\sync-latest-sltable-native-search\routed-editor-header-actions'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/routed-editor-header-actions.spec.ts e2e/shenlan-ui-regressions.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 8 passed (34.7s)

D:\Devtools\pnpm\pnpm.cmd run test
# ExitCode: 0
# 24 files / 107 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run lint
# ExitCode: 0; 0 errors, 4 existing warnings
```

```powershell
# Working directory: repository root
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
# Change 'sync-latest-sltable-native-search' is valid
```

### 证据复核

1. **页头保持横向：PASS。** 12 组几何 JSON 均记录 `layout.direction=row`，中英文六个宽度一致。
2. **动作组位于标题右侧：PASS。** 所有样本的 `actionsBox.x` 均不早于标题副本右边界；窄屏 `574/621/860` 的动作组与标题间隔为 `16px`，桌面宽度保持右对齐。
3. **删除按钮单行：PASS。** `labelBox.height=15.33px`，全部不超过单行阈值 `22px`；图标与文字中心差为 `0.01px`，不存在上下堆叠。
4. **无页面级横向溢出：PASS。** 12 组样本的 `layout.overflow=0`。
5. **证据落盘：PASS。** 中英文 `574x900`、`621x900`、`860x900`、`1280x900`、`1440x900`、`1920x900` 的 PNG/JSON 位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/routed-editor-header-actions/`。人工查看 `zh-CN-574x900.png`、`en-574x900.png`、`zh-CN-621x900.png` 与 `en-1280x900.png`，删除图标与“删除 / Delete”均单行，动作组在标题右侧。

### 残余限制

- 本轮未运行独立前端验收；`ACC-ROUTED-EDITOR-HEADER-ACTIONS-001@1` 与验证计划对应行保持 `proposed` / `pending`，需由独立评审确认后再更新。
- 未运行完整 `solutionbench-dev verify`；既有 Go gosec `G115` 门禁仍在 `packages/core/common/id.go:43`，不属于本需求修复范围。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧自检: PASS`（范围：路由编辑页页头标题与删除动作在中英文 `574px` 至 `1920px` 保持同一水平行，删除按钮不换行。）

`独立前端验收: pending`。`总体交付: BLOCKED` 状态不变：仍有 `2` 个 active change，本 change 未归档，且无 delivery commit。

## Attempt 43: 评测方法复制动作与删除动作同规格纯图标（implementation-side）

> 本 section 记录实现侧自检，不替代独立前端验收。日期：2026-11-20，Asia/Shanghai。

### 范围

- delta spec：`openspec/changes/sync-latest-sltable-native-search/specs/frontend-regression-guardrails/spec.md` 的 `Requirement: Evaluation-method row actions are icon-only peers`。
- 设计决策与 Design Freeze：`openspec/changes/sync-latest-sltable-native-search/design.md` 的 `Keep evaluation-method row actions icon-only` 与 `Evaluation-method row actions` 状态矩阵项。
- 实现：`apps/web/src/components/plan-configuration-fields.tsx` 将评测方法行复制动作改为 ghost `size="md"` 共享 Button，使用原生 `iconStart` 插槽与 14px Lucide `Copy` 图标，不再渲染可见“复制”文字；可访问名称和 title 保持 `复制评测方法 {index}` / `Duplicate evaluation method {index}`。同步删除已无引用的 `复制` 翻译键。
- 回归：`apps/web/e2e/plan-evaluation-method-actions.spec.ts`，覆盖中英文 `1280x720`、`1440x900`、`1920x1080`。

### 执行

```powershell
# Working directory: apps/web
$env:PLAYWRIGHT_WORKERS='1'
$env:PLAN_EVALUATION_METHOD_ACTIONS_EVIDENCE='D:\MyProject\shenlan-ai\SolutionBench\acceptance\evidence\assets\sync-latest-sltable-native-search\plan-evaluation-method-actions'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/plan-evaluation-method-actions.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 2 passed (13.2s)

D:\Devtools\pnpm\pnpm.cmd run test
# ExitCode: 0
# 24 files / 107 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run lint
# ExitCode: 0; 0 errors, 4 existing warnings
```

```powershell
# Working directory: repository root
node scripts/check-web-i18n.mjs
# All 841 Web translation keys are mapped.

D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
# Change 'sync-latest-sltable-native-search' is valid

go run ./packages/dev/cmd/solutionbench-dev validate
# ExitCode: 0; 36 passed, 0 failed
```

### 证据复核

1. **纯图标：PASS。** 6 组 JSON 的 `copyText` 均为空；Playwright 断言 `button-label` 数量为 `0`，且 `svg` 可见。
2. **尺寸一致：PASS。** 中英文三视口复制与删除按钮均为 `30x30`，宽高差为 `0px`。
3. **可访问名称保留：PASS。** 中文为 `复制评测方法 1` / `移除评测方法 1`；英文为 `Duplicate evaluation method 1` / `Remove evaluation method 1`。
4. **无页面横向溢出：PASS。** 6 组 `overflow=0`。
5. **证据落盘：PASS。** 中英文 `1280x720`、`1440x900`、`1920x1080` 的 PNG/JSON 位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/plan-evaluation-method-actions/`；人工查看 `zh-CN-1920x1080.png`，复制与删除并排等大，复制仅显示图标。

### 残余限制

- 本轮未运行独立前端验收；`ACC-PLAN-EVALUATION-METHOD-ACTIONS-001@1` 与验证计划对应行保持 `proposed` / `pending`。
- 未运行完整 `solutionbench-dev verify`；既有 Go 门禁状态见 Attempt 42，不属于本需求修复范围。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧自检: PASS`（范围：评测方法复制动作与删除动作同规格、纯图标、保留可访问名称、中英文三视口无溢出。）

`独立前端验收: pending`。`总体交付: BLOCKED` 状态不变：仍有 `2` 个 active change，本 change 未归档，且无 delivery commit。

## Attempt 44: 评测方法指标独立气泡表面（implementation-side）

> 本 section 记录实现侧自检，不替代独立前端验收。日期：2026-11-20，Asia/Shanghai。

### 范围

- delta spec：`openspec/changes/sync-latest-sltable-native-search/specs/frontend-regression-guardrails/spec.md` 的 `Requirement: Plan evaluation indicators are isolated bubbles`。
- 设计决策与 Design Freeze：`openspec/changes/sync-latest-sltable-native-search/design.md` 的 `Isolate Plan evaluation indicators as bubbles` 与 `Plan metric bubbles` 状态矩阵项。
- 组件库调研：`@shenlan/ui` 未导出通用 Card / Surface 原语；`SlAlert` 属于语义反馈，`SlResizablePanel` 带可调整尺寸分隔条，`SlScrollArea` 无边框，均不适用。气泡由共享 token 组合在现有指标 section 上，未新增项目级卡片组件，也未重绘原生控件。
- 实现：`apps/web/src/theme.css` 将 `.plan-metric-definitions > .metric-definition` 改为独立 raised 气泡，使用 `--sl-line`、`--sl-radius-lg`、`--sl-surface-raised`、`--sl-space-4` 和轻微深度阴影；移除页面级 `border-top` 与相邻 `border-top` 堆叠分隔线。`apps/web/src/components/metric-calculation-editor.tsx` 为指标 section 增加 `data-metric-surface="bubble"`，公式、变量映射表、启停与试算行为不变。
- 回归：`apps/web/e2e/plan-metric-bubbles.spec.ts`，使用两个指标定义，覆盖中英文 `1280x720`、`1440x900`、`1920x1080`。

### 执行

```powershell
# Working directory: apps/web
$env:PLAYWRIGHT_WORKERS='1'
$env:METRIC_BUBBLE_SURFACES_EVIDENCE='D:\MyProject\shenlan-ai\SolutionBench\acceptance\evidence\assets\sync-latest-sltable-native-search\metric-bubble-surfaces'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/plan-metric-bubbles.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 2 passed (14.0s)

D:\Devtools\pnpm\pnpm.cmd run test
# ExitCode: 0
# 24 files / 107 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run lint
# ExitCode: 0; 0 errors, 4 existing warnings
```

```powershell
# Working directory: repository root
node scripts/check-web-i18n.mjs
# All 841 Web translation keys are mapped.

D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
# Change 'sync-latest-sltable-native-search' is valid

go run ./packages/dev/cmd/solutionbench-dev validate
# ExitCode: 0; 36 passed, 0 failed
```

### 证据复核

1. **四边独立边界：PASS。** 6 组 JSON 中两个指标均为 `borderTopWidth=1px`、`borderBottomWidth=1px`、`borderInlineWidth=1px`，上下边框颜色均为 `rgb(229, 229, 229)`。
2. **气泡圆角与表面：PASS。** 两个指标均为 `borderRadius=10px`、`backgroundColor=rgb(255, 255, 255)`、`boxShadow` 为 `0 1px 2px` 的 4% 深度阴影，与 raised surface 一致。
3. **内外间距：PASS。** `paddingTop=16px`、`paddingInline=16px`；相邻气泡顶部与前一气泡底部的间距为 `16px`，大于要求的 `15px`。
4. **单行与对齐：PASS。** 指标标题高度为 `24px`，未换行；两个气泡的 `left`、`right` 与 `width` 完全一致，`1920x1080` 下宽度为 `1320px`。
5. **无页面横向溢出：PASS。** 6 组 `overflow=0`。
6. **证据落盘：PASS。** 中英文 `1280x720`、`1440x900`、`1920x1080` 的 PNG/JSON 位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/metric-bubble-surfaces/`；人工查看 `zh-CN-1440x900.png`，两个指标各自为独立白色圆角气泡，标题单行，公式与变量映射表保持原样。

### 残余限制

- 本轮未运行独立前端验收；`ACC-PLAN-METRIC-BUBBLES-001@1` 与验证计划对应行保持 `proposed` / `pending`。
- 气泡使用 `--sl-radius-lg` 的当前值 `10px`；若组件库 token 调整，视觉半径会随共享 token 变化。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧自检: PASS`（范围：评测方法每个指标独立气泡隔离、四边边界、圆角、间距、单行标题、对齐及无页面溢出。）

`独立前端验收: pending`。`总体交付: BLOCKED` 状态不变：仍有 `2` 个 active change，本 change 未归档，且无 delivery commit。

## Attempt 45: 评测计划变量映射 Select 浮层稳定（implementation-side）

> 本 section 记录实现侧自检，不替代独立前端验收。日期：2026-11-20，Asia/Shanghai。

### 现象与根因

- 现象：在 `评测计划 → 评测方法 → 指标 → 变量映射 → 真实变量` 打开选项列表后，固定侧栏随文档滚动上移并从视口顶部消失。
- 根因：开发服务器启动于 `11/19 18:26`，Vite 依赖预构建仍缓存旧版 `file:` 链接的 `@shenlan/ui`。服务端返回的 `@shenlan_ui.js` 中 `SlSelect` 的 Popover 缺少 `isNonModal`，React Aria `usePopover` 因而调用 `usePreventScroll`，在 `html` 上写入 `overflow: hidden`；滚动锁使 `position: sticky` 失效，侧栏 `y` 变成 `-scrollY`。
- 排除项：CDP 断点确认 `isNonModal === undefined`，页面 `scrollWidth === clientWidth === 1062`，不存在横向溢出或页面布局回归。组件库源码 `Select.tsx:263` 与 `dist` 均已包含 `isNonModal`，无需修改组件库。
- 修复：停止旧 `5173` 进程，在 `apps/web` 以 `vite --force --host 127.0.0.1 --port 5173 --strictPort` 重启开发服务器，清除陈旧依赖预构建。后端 `8080` 未改动。

### 范围

- delta spec：`openspec/changes/sync-latest-sltable-native-search/specs/frontend-regression-guardrails/spec.md` 的非模态浮层场景新增 Plan 变量映射 Select 与 `1062x611`。
- Design Freeze：`openspec/changes/sync-latest-sltable-native-search/design.md` 记录 `file:` 依赖的 Vite 预构建缓存风险与 `vite --force` 恢复步骤。
- 开发指南：`docs/development/web-workbench.md` 非模态浮层回归范围与组件库重建后的重启说明。
- 回归：`apps/web/e2e/sidebar-popover-stability.spec.ts` 新增中英文 `plan variable select keeps the desktop shell fixed`，覆盖 `1062x611`、`1280x720`、`1440x900`、`1920x1080`。
- 未改动业务代码、页面布局、组件库源码或共享主题。

### 执行

```powershell
# Working directory: apps/web
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'
$env:PLAYWRIGHT_WORKERS='1'
$env:SB_VISUAL_AUDIT='1'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/sidebar-popover-stability.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 6 passed (37.0s)

D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/plan-metric-bubbles.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 2 passed (12.7s)

D:\Devtools\pnpm\pnpm.cmd run test
# ExitCode: 0
# 24 files / 107 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run lint
# ExitCode: 0; 0 errors, 4 existing warnings
```

### 证据复核

1. **无滚动锁：PASS。** `zh-CN-1062x611-plan-variable-select.json` 记录 `htmlOverflow=""`、`bodyOverflow=""`。
2. **文档滚动不变：PASS。** 同一 JSON 记录打开前、打开后与关闭后的 `scrollY=650`、`scrollHeight=2064`。
3. **外壳固定：PASS。** 侧栏 `y=0, height=611`，工具栏 `y=0, height=64`；品牌头与首个导航项在打开前后坐标完全一致。
4. **浮层可用：PASS。** Popover 可见且已绘制，选项在视口内；`Escape` 关闭后几何不变。
5. **无页面横向溢出：PASS。** 所有视口 `pageOverflow=0`。
6. **证据落盘：PASS。** 中英文 4 个视口共 24 张 PNG 与 8 份 JSON 位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/sidebar-popover-stability/`；人工查看 `zh-CN-1062x611-plan-variable-select-open.png`，选项列表打开时侧栏仍固定在左侧。

### 残余限制

- 陈旧预构建属于本地开发环境状态；生产构建不受影响。组件库重建后必须重启或 `vite --force`，已写入设计说明与开发指南。
- 本轮未运行独立前端验收；`ACC-FORM-OVERLAY-SCROLL-STABILITY-001@1` 与验证计划对应行保持 `proposed` / `pending`。
- 未运行完整 `solutionbench-dev verify`；既有 Go 门禁状态见 Attempt 42，不属于本需求修复范围。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧自检: PASS`（范围：Plan 变量映射 Select 打开、选择与关闭过程中的文档滚动锁、外壳固定、浮层可见与无横向溢出。）

`独立前端验收: pending`。`总体交付: BLOCKED` 状态不变：仍有 `2` 个 active change，本 change 未归档，且无 delivery commit。
## Attempt 47: 指标名称去掉额外框并使用独立图标伸缩按钮（implementation-side）

> 本 section 记录实现侧自检，不替代独立前端验收。日期：2026-11-20，Asia/Shanghai。

### 现象与目标

- 现象：指标收起后，名称行仍被一整块圆角边框和 raised 底色包围；展开态虽然标题区已透明，但名称与 chevron 共用一个铺满标题行的按钮，视觉上仍像名称自身带有控件边框。
- 目标：指标名称只保留纯文本，不包按钮或额外框；收起态不渲染任何气泡框线、底色或阴影；伸缩控件改为名称右侧独立的 ghost 图标 Button，只显示 chevron，约 `32px × 32px`，不占据整行标题作为点击区域。

### 实现范围

- `apps/web/src/components/content-disclosure.tsx`：新增 `triggerMode?: "title" | "icon"`。`icon` 模式下标题渲染为纯文本 `span.content-disclosure-title`，标题之后另渲染独立 `SlButton`，使用 `iconStart` 放 chevron、无 children，并保留 `aria-controls`、`aria-expanded` 与本地化 `ariaLabel`；默认 `title` 模式维持其他使用方原行为。
- `apps/web/src/components/metric-calculation-editor.tsx`：指标配置区改用 `triggerMode="icon"`。
- `apps/web/src/theme.css`：收起态取消 `border-color`、`background` 与 `box-shadow`；标题占满剩余宽度并垂直居中；独立图标按钮固定 `32px` 宽、`32px` 最小高度，内部 `button-control` 居中。
- `apps/web/src/contentDisclosure.test.tsx`：新增 icon 模式单元测试，检查标题不在按钮内、独立按钮携带正确 `aria-expanded` 与可访问名称。
- `apps/web/e2e/plan-metric-bubbles.spec.ts`：扩展中英文三档桌面视口回归，检查展开态纯文本标题、独立 `~32px` 图标按钮、无 `button-label`、单一 chevron；收起态四边透明、背景透明、无阴影、无标题分隔线；再次展开恢复边框与公式。

### 执行

```powershell
# Working directory: apps/web
D:\Devtools\pnpm\pnpm.cmd exec vitest run src/contentDisclosure.test.tsx --reporter=dot
# ExitCode: 0
# 5 tests passed

$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'
$env:PLAYWRIGHT_WORKERS='1'
$env:METRIC_BUBBLE_SURFACES_EVIDENCE='D:\MyProject\shenlan-ai\SolutionBench\acceptance\evidence\assets\sync-latest-sltable-native-search\metric-bubble-surfaces'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/plan-metric-bubbles.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 2 passed (21.4s)

D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/sidebar-popover-stability.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0
# 6 passed (37.1s)

D:\Devtools\pnpm\pnpm.cmd run test
# ExitCode: 0; 24 files / 109 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run lint
# ExitCode: 0; 0 errors, 4 existing warnings
```

```powershell
# Working directory: repository root
D:\Devtools\node\node.exe scripts/check-web-i18n.mjs
# All 843 Web translation keys are mapped.

D:\Devtools\go\bin\go.exe run ./packages/dev/cmd/solutionbench-dev validate
# ExitCode: 0; 36 passed, 0 failed
```

### 证据复核

1. **名称不再包框：PASS。** `zh-CN-1440x900.json` 中两个指标均为 `titleInsideTrigger=false`、`titleWrappedInButton=false`；标题在 `.content-disclosure-header` 内为纯文本。
2. **独立图标按钮：PASS。** 两个指标的 icon trigger 均为 `text=""`、`labelSlots=0`、`chevrons=1`、`wrapperWidth=32`、`wrapperHeight=32`、`buttonWidth=30`、`buttonHeight=32`，可访问名分别为 `收起 准确率` 与 `收起 宏平均精确率`。
3. **展开态气泡与分隔线：PASS。** 两个气泡均为 `1px` 四边边框、`10px` 圆角、白色 raised 背景与轻微阴影；标题区透明、无阴影，展开态 `border-bottom=1px`，正文 `padding=16px`。
4. **收起态无框：PASS。** `collapsedSurface` 四边颜色均为 `rgba(0, 0, 0, 0)`，`backgroundColor` 透明，`boxShadow=none`，标题分隔线为 `0px`；标题文本仍为 `准确率`。
5. **收起后仅保留三项：PASS。** 收起高度由 `381.875px` 降至 `54px`；名称、图标按钮与启停勾选框可见，正文、公式、变量表与帮助气泡隐藏，勾选框仍可操作。
6. **再次展开恢复：PASS。** `restoredSurface` 恢复 `1px` 边框、白色背景与深度阴影，公式重新可见。
7. **无页面横向溢出：PASS。** 6 组 `overflow=0`。证据 PNG/JSON 位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/metric-bubble-surfaces/`；人工查看 `zh-CN-1440x900.png` 与 `zh-CN-1440x900-collapsed.png`，展开态名称为纯文本、右侧为独立 chevron 按钮与勾选框，收起态没有任何框线或底色。

### 残余限制

- 本轮未运行独立前端验收；`ACC-PLAN-METRIC-BUBBLES-001@3` 与验证计划对应行保持 `proposed` / `pending`。
- 独立图标按钮宽度由共享 Button 的内边距决定，当前渲染为 `30px` 按钮、`32px` 外层槽位；若共享 token 调整，几何可能随之小幅变化。
- 未运行完整 `solutionbench-dev verify`；既有 Go 门禁状态见 Attempt 42，不属于本需求修复范围。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧自检: PASS`（范围：指标名称纯文本、独立 `~32px` 图标伸缩按钮、收起态无边框/底色/阴影、内容隐藏与再次展开恢复。）

`独立前端验收: pending`。`总体交付: BLOCKED` 状态不变：仍有 `2` 个 active change，本 change 未归档，且无 delivery commit。

## Attempt 48: 收起态保留指标气泡边框并将启停勾选框移到名称左侧（implementation-side）

> 本 section 记录实现侧自检，不替代独立前端验收。日期：2026-11-20，Asia/Shanghai。

### 现象与目标

- 现象：上一轮为消除“名称额外框”而让收起态透明，但每个指标整体仍应是一个独立气泡；收起后边框、底色和阴影不应消失。启停勾选框原位于名称右侧，操作顺序与阅读顺序不一致。
- 目标：展开与收起都保留同一个四边 `1px` 边框、白色 raised 底色和阴影；收起只隐藏正文与标题分隔线。顺序固定为勾选框、指标名称、独立 chevron 伸缩按钮、帮助气泡及其他动作。

### 实现范围

- `apps/web/src/components/content-disclosure.tsx`：新增 `leadingActions`，在标题之前渲染；与既有 `triggerMode="icon"` 配合，保留纯文本标题和独立图标按钮。
- `apps/web/src/components/metric-calculation-editor.tsx`：将 `Checkbox.metric-enabled-control` 从右侧 `actions` 移到 `leadingActions`，名称、伸缩按钮、帮助气泡及动作顺序不变。
- `apps/web/src/theme.css`：删除展开态之外针对 `[data-state="closed"]` 的透明边框、透明背景和无阴影覆盖；收起态继续沿用气泡的 rim、fill、shadow 与圆角，标题分隔线只由展开态产生。
- `apps/web/src/contentDisclosure.test.tsx`：新增 `leadingActions` 在标题之前的语义断言。
- `apps/web/e2e/plan-metric-bubbles.spec.ts`：中英文三档桌面视口同时检查展开与收起态的 `checkboxBeforeTitle`，并断言收起态四边宽度、颜色、背景和阴影完整保留，仅标题分隔线消失。

### 执行

```powershell
# Working directory: apps/web
D:\Devtools\pnpm\pnpm.cmd exec vitest run src/contentDisclosure.test.tsx --reporter=dot
# ExitCode: 0; 6 tests passed

$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'
$env:METRIC_BUBBLE_SURFACES_EVIDENCE='D:\MyProject\shenlan-ai\SolutionBench\acceptance\evidence\assets\sync-latest-sltable-native-search\metric-bubble-surfaces'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/plan-metric-bubbles.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0; 2 passed (23.0s)

D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/sidebar-popover-stability.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0; 6 passed (39.6s)

D:\Devtools\pnpm\pnpm.cmd run test
# ExitCode: 0; 24 files / 110 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run lint
# ExitCode: 0; 0 errors, 4 existing warnings
```

```powershell
# Working directory: repository root
D:\Devtools\node\node.exe scripts/check-web-i18n.mjs
# All 843 Web translation keys are mapped.

D:\Devtools\openspec\openspec.cmd validate --all --strict
# ExitCode: 0; 36 passed, 0 failed

D:\Devtools\go\bin\go.exe run ./packages/dev/cmd/solutionbench-dev validate
# ExitCode: 0; 36 passed, 0 failed
```

### 证据复核

1. **勾选框顺序：PASS。** `zh-CN-1440x900.json` 中两个展开气泡与收起气泡均为 `checkboxBeforeTitle=true`；勾选框位于 `.content-disclosure-title` 之前。
2. **收起态边框常显：PASS。** `collapsedSurface` 四边宽度均为 `1px`，四边颜色均为 `rgb(229, 229, 229)`，`backgroundColor=rgb(255, 255, 255)`，`boxShadow` 保留 `0px 1px 2px` 的 raised 阴影。
3. **收起态仅隐藏正文：PASS。** 收起高度由 `381.875px` 降至 `54px`，标题仍为 `准确率`，`headingBorderBottomWidth=0px`；边框、底色、圆角和阴影均未移除。
4. **伸缩与帮助动作不变：PASS。** 独立 icon trigger 仍为 `30px × 32px` 按钮、`32px × 32px` 外层槽位，`text=""`、`labelSlots=0`、`chevrons=1`；帮助气泡与其他动作仍在名称右侧。
5. **再次展开恢复：PASS。** `restoredSurface` 保持 `1px` 边框、白色背景和阴影，公式与正文重新可见。
6. **无页面横向溢出：PASS。** 中英文三档视口共 6 组 `overflow=0`。PNG/JSON 证据位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/metric-bubble-surfaces/`；人工查看 `zh-CN-1440x900.png` 与 `zh-CN-1440x900-collapsed.png`，收起态完整保留气泡外框，勾选框在名称左侧。

### 残余限制

- 本轮未运行独立前端验收；当时使用 `ACC-PLAN-METRIC-BUBBLES-001` 的第 4 版，仍保持 `proposed` / `pending`，现由 `ACC-PLAN-METRIC-BUBBLES-001@5` 取代。
- Chromium 回归覆盖中英文三档桌面视口，不新增手机或触屏支持承诺。
- 独立图标按钮宽度仍由共享 Button 内边距决定，当前渲染为 `30px` 按钮、`32px` 外层槽位；若共享 token 调整，几何可能小幅变化。
- 未运行完整 `solutionbench-dev verify`；既有 Go 门禁在 `packages/core/common/id.go:43` 的 gosec `G115` 仍失败，不属于本需求修复范围。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧自检: PASS`（范围：展开与收起态均保留指标气泡边框、底色和阴影；收起态仅隐藏正文与标题分隔线；勾选框位于名称左侧；伸缩按钮、帮助气泡与其他动作顺序保持稳定。）

`独立前端验收: pending`。`总体交付: BLOCKED` 状态不变：仍有 `2` 个 active change，本 change 未归档，且无 delivery commit。

## Attempt 49: 将指标启停勾选框左移并拉开与名称的距离（implementation-side）

> 本 section 记录实现侧自检，不替代独立前端验收。日期：2026-11-20，Asia/Shanghai。

### 现象与目标

- 现象：启停勾选框已经位于指标名称左侧，但距离标题区左边缘和名称都过近，视觉上仍会挤压名称。
- 目标：只调整勾选框的横向位置，保留既有气泡、标题、伸缩按钮、帮助气泡、配置内容和交互顺序；勾选框相对标准 `16px` 标题内边距左移约 `4px`，并与名称保持约 `8px` 的清晰间隔。

### 实现范围

- `apps/web/src/theme.css`：为 `.metric-config-integrated .metric-enabled-control` 增加 `margin-inline: -4px 6px`。标题区继续保持 `16px` 内边距，勾选框左边缘实测位于距气泡 `12px` 处，名称前实测净间隔为 `8px`。
- `apps/web/e2e/plan-metric-bubbles.spec.ts`：在展开态和收起态记录 `checkboxInlineOffset` 与 `checkboxTitleGap`，断言勾选框左偏移位于 `8px` 到 `16px` 之间，名称前净间隔不少于 `6px`，并把测量值写入证据 JSON。
- `openspec/specs/frontend-regression-guardrails/spec.md`、`design.md`、`proposal.md`、`docs/development/web-workbench.md`、`acceptance/registry.yaml`、`acceptance/traceability.yaml` 与 `verification-plan.md`：同步记录约 `4px` 左移、约 `8px` 净间隔和当前 `ACC-PLAN-METRIC-BUBBLES-001@5`。

### 执行

```powershell
# Working directory: apps/web
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'
$env:METRIC_BUBBLE_SURFACES_EVIDENCE='D:\MyProject\shenlan-ai\SolutionBench\acceptance\evidence\assets\sync-latest-sltable-native-search\metric-bubble-surfaces'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/plan-metric-bubbles.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0; 2 passed (22.7s)

$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/sidebar-popover-stability.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0; 6 passed (44.0s)

D:\Devtools\pnpm\pnpm.cmd run test
# ExitCode: 0; 24 files / 110 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run lint
# ExitCode: 0; 0 errors, 4 existing warnings
```

```powershell
# Working directory: repository root
D:\Devtools\node\node.exe scripts/check-web-i18n.mjs
# All 843 Web translation keys are mapped.

D:\Devtools\openspec\openspec.cmd validate --all --strict
# ExitCode: 0; 36 passed, 0 failed

D:\Devtools\go\bin\go.exe run ./packages/dev/cmd/solutionbench-dev validate
# ExitCode: 0; 36 passed, 0 failed
```

### 证据复核

1. **勾选框左移：PASS。** 中英文三档桌面视口的展开态两个指标与收起态指标均记录 `checkboxInlineOffset=12`；在标题区 `16px` 内边距下，勾选框相对标准位置左移 `4px`。
2. **名称间隔：PASS。** 同一组证据均记录 `checkboxTitleGap=8`，满足规范中的约 `8px` 清晰间隔，并高于回归断言的最小 `6px`。
3. **展开与收起一致：PASS。** 两个展开气泡和收起气泡都保持 `checkboxBeforeTitle=true`，左移与间隔不会因收起而改变。
4. **既有视觉与交互保持：PASS。** 气泡四边 `1px` 边框、白色 raised 底色、阴影、标题分隔线、独立 `~32px` 图标伸缩按钮和收起/展开行为均沿用上一轮结果；本轮只改变勾选框横向间距。
5. **布局稳定：PASS。** 中英文三档视口共 6 组 `overflow=0`。PNG/JSON 证据位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/metric-bubble-surfaces/`；人工查看 `zh-CN-1440x900-collapsed.png`，勾选框已与名称拉开，收起态外框完整保留。

### 残余限制

- 本轮未运行独立前端验收；`ACC-PLAN-METRIC-BUBBLES-001@5` 与验证计划对应行保持 `proposed` / `pending`。
- 几何值由当前共享 Checkbox 与标题槽位渲染决定；若组件库调整复选框外框尺寸或标题间距 token，实测偏移可能小幅变化。
- Chromium 回归覆盖中英文三档桌面视口，不新增手机或触屏支持承诺。
- 未运行完整 `solutionbench-dev verify`；既有 Go 门禁在 `packages/core/common/id.go:43` 的 gosec `G115` 仍失败，不属于本需求修复范围。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧自检: PASS`（范围：指标启停勾选框相对标题区标准内边距左移约 `4px`，与名称保持约 `8px` 净间隔；展开态、收起态、中英文和三档桌面视口一致。）

`独立前端验收: pending`。`总体交付: BLOCKED` 状态不变：仍有 `2` 个 active change，本 change 未归档，且无 delivery commit。

## Attempt 50: 模板参数定义改为纵向表单（implementation-side）

### 需求与实现

- `/solution-templates/{templateId}@{version}` 的参数定义区域 SHALL 使用纵向表单列表，不得继续使用 `EditableFieldList` / `SlTable`。
- 每个参数为独立 `article.parameter-form-item`，头部含拖动柄、名称内联编辑与删除图标按钮，主体含类型、说明、必填/高级/默认值标记、默认值和更多约束。
- 参数区域只保留一个可见“参数定义”/“Parameter definition”标题，不渲染表头、表格搜索、筛选、排序、分页、列结构或表格外框。
- 参数内部的 object/string-list 默认值结构化编辑器仍使用共享 `ConfigurationEditor`，其内部 `SlTable` 不属于参数定义列表。
- 新增参数自动生成唯一名称并聚焦；重命名、拖拽排序、删除、必填、高级、默认值和约束校验保持可用。

### 执行

```powershell
# Working directory: apps/web
D:\Devtools\pnpm\pnpm.cmd test -- --run src/App.test.tsx
# ExitCode: 0; 24 files / 110 tests passed

$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'
$env:PLAYWRIGHT_WORKERS='1'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/workspace.spec.ts -g "deep solution template parameter editing" --project=chromium --reporter=list
# ExitCode: 0; 8 passed (Chinese and English at 1440/960/375/320)

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0
```

### 证据复核

1. **参数列表无表格：PASS。** 单元测试与 E2E 均断言 `.template-parameter-editor .parameter-form-item` 存在，且参数列表不含 `[data-slot="table"]`、`[data-slot="table-head"]` 或 `[data-slot="search-field-trigger"]`。
2. **默认值编辑器例外：PASS。** 真实 DOM 扫描记录的 `2` 个表格全部位于 `[data-configuration-editor]` 内，属于参数内部的 object/string-list 默认值编辑器，不是参数定义列表。
3. **唯一标题：PASS。** 中英文真实浏览器扫描的可见标题分别为 `["参数定义"]` 与 `["Parameter definition"]`，没有第二个同名标题。
4. **表单项完整：PASS。** 五个视口/语言组合（中文 `1280x720`、`1440x900`、`1920x1080`，英文 `1440x900`、`1920x1080`）共 `55` 个参数项均具备拖动柄、类型选择、说明和删除动作；参数项宽度填满容器（`1320px`、`1101px` 或 `954px`）。
5. **无横向溢出：PASS。** 五组扫描的 `horizontalOverflow` 均为 `0`。

证据位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/template-parameter-form/`：
`zh-CN-1280x720-parameter-form.png`、`zh-CN-1440x900-parameter-form.png`、`zh-CN-1920x1080-parameter-form.png`、`en-1440x900-parameter-form.png`、`en-1920x1080-parameter-form.png` 与 `parameter-form-dom.json`。

### 残余限制

- 本轮未运行独立前端验收；`ACC-TEMPLATE-PARAMETER-FORM-001@1` 与验证计划对应行保持 `proposed` / `pending`。
- 参数内部的结构化默认值编辑器继续使用原生 `SlTable`，这是有意保留的合法例外。
- Chromium 回归覆盖中英文桌面视口并保留 `375/320px` 兼容分支，不新增手机或触屏支持承诺。
- 未运行完整 `solutionbench-dev verify`；既有 Go 门禁在 `packages/core/common/id.go:43` 的 gosec `G115` 仍失败，不属于本需求修复范围。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧自检: PASS`（范围：模板参数定义区域改为纵向表单，唯一标题、无表格结构、完整参数编辑能力和桌面视口无横向溢出均通过。）

`独立前端验收: pending`。`总体交付: BLOCKED` 状态不变：仍有 active change，本 change 未归档，且无 delivery commit。


## Attempt 51: 复核气泡表单与内联名称取消状态（implementation-side）

### 执行

```powershell
# Working directory: apps/web
D:\Devtools\pnpm\pnpm.cmd test -- --reporter=dot
# ExitCode: 0; 24 files / 110 tests passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run lint
# ExitCode: 0; 4 existing warnings, 0 errors

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/template-bubble-evidence.spec.ts --reporter=line
# ExitCode: 0; 8 passed (1.6m)

D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/template-bubble-evidence.spec.ts --grep "save payload" --reporter=line
# ExitCode: 0; 4 passed (17.0s)
```

### 证据复核

1. **方案模板参数气泡：PASS。** 模板参数区域使用 `.parameter-form-list` 和独立 `.parameter-form-item`，内置 `name` 字段也是独立气泡；每个气泡默认展开并可独立收起，顶层参数列表不含 `SlTable` 或表格结构。实际 Chromium 证据位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/template-parameter-form/`。
2. **评测模板指标气泡：PASS。** 指标配置区域使用 `.template-metric-list` 和独立 `.template-metric-bubble`；每个指标对应一个可折叠气泡，默认展开、可独立收起，重命名、公式、变量和执行器状态在收起/展开后保持。顶层指标列表不含表格；实际 Chromium 证据位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/evaluation-template-metric-bubbles/`。
3. **保存链路：PASS。** 中英文方案模板参数与评测模板指标保存 payload 均通过。
4. **Bug 修复：PASS。** `InlineFieldName` 在 Escape 取消后不再把取消标记泄漏到下一次编辑；指标名称在取消后重新编辑并按 Enter/blur 可正常提交，`App.test.tsx` 对应场景通过。
5. **布局与可访问性：PASS。** Chromium 记录显示两处列表的横向溢出为 `0`，指标/参数气泡的指针焦点无焦点框，键盘焦点仍保持可见。

### 残余限制

- 本轮未运行独立前端验收；`ACC-TEMPLATE-PARAMETER-FORM-001@1` 与 `ACC-PLAN-METRIC-BUBBLES-001@5` 以及验证计划对应行仍保持 `proposed` / `pending`。
- 未运行完整 `solutionbench-dev verify`；既有 Go 门禁在 `packages/core/common/id.go:43` 的 gosec `G115` 仍失败，不属于本需求修复范围。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧自检: PASS`（范围：方案模板参数与评测模板指标均改为独立可折叠气泡，顶层无表格，保存与交互回归通过。）

`独立前端验收: pending`。`总体交付: BLOCKED` 状态不变：仍有 active change，本 change 未归档，且无 delivery commit。

## Attempt 52: 修复 Select 打开后被滚动误关闭（implementation-side）

### 根因

`@shenlan/ui` 的 `SlSelect` 使用 React Aria 的非模态 Popover。Popover 打开并自动聚焦首个 option 时，浏览器会滚动其祖先容器；React Aria 的 `useCloseOnScroll` 将该布局滚动视为外部滚动并立即关闭 Select。由此出现“点击后看到浮层一闪而过”或 E2E 中偶发关闭，并非 Select 选项被禁用或浮层没有渲染。

### 修复

- `apps/web/src/components/library-controls.tsx` 对非模态 Select 使用受控 `open`。
- 仅吸收打开手势触发的最初两帧滚动关闭事件，不延迟用户交互，不修改 `node_modules`。
- 显式处理再次点击触发器、Escape、外部点击和 option 选择后的关闭。
- 保留 React Aria 的原生键盘打开、方向键移动、Enter 选择和焦点行为。
- 更新 `apps/web/e2e/sidebar-popover-stability.spec.ts`，补充触发器关闭、外部点击关闭、键盘选择和 option 点击选择断言，并写入实际选中值。

### 执行

```powershell
# Working directory: apps/web
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/sidebar-popover-stability.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0; 6 passed

D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/template-variable-bindings.spec.ts:387 --project=chromium --workers=1 --repeat-each=5 --reporter=line
# ExitCode: 0; 30 passed; six language/viewport cases repeated five times

D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/template-variable-bindings.spec.ts --project=chromium --workers=1 --reporter=line
# ExitCode: 0; 21 passed

$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5173'
$env:SB_VISUAL_AUDIT='1'
D:\Devtools\pnpm\pnpm.cmd exec playwright test e2e/sidebar-popover-stability.spec.ts --grep "non-modal select keeps the desktop shell fixed" --project=chromium --workers=1 --reporter=line
# ExitCode: 0; 2 passed

D:\Devtools\pnpm\pnpm.cmd run typecheck
# ExitCode: 0

D:\Devtools\pnpm\pnpm.cmd run lint
# ExitCode: 0; 0 errors, 4 existing warnings

D:\Devtools\pnpm\pnpm.cmd run test
# ExitCode: 0; 24 files / 110 tests passed

D:\Devtools\pnpm\pnpm.cmd run build
# ExitCode: 0

# Repository root
D:\Devtools\openspec\openspec.cmd validate sync-latest-sltable-native-search --strict --no-interactive
# ExitCode: 0; Change is valid
```

### 真实入口与浏览器复核

- 开发服务器入口为 `http://127.0.0.1:5173/`，返回 HTTP `200`；此前 E2E 使用的 `4187` 是 Playwright 临时测试服务，不是用户入口。
- 开发代理曾出现 `127.0.0.1:8080 ECONNREFUSED`，说明页面壳可加载而业务数据不可用。本轮后端已在 `127.0.0.1:8080` 监听，`/api/v1/datasets` 返回 HTTP `200`。
- Chromium 以真实入口打开 `/overview`，页面标题和资源总览正常，无 console error、page error 或失败请求，横向溢出为 `0`。
- `/solution-templates/new` 与 `/evaluation-templates/new` 均返回 HTTP `200`，真实页面无 console error、page error 或失败请求，配置区域无 `table`、无嵌套 table，横向溢出为 `0`。
- 在 `/solution-templates/new` 第二步真实操作参数类型 Select：指针打开、Escape 关闭、再次点击触发器关闭、外部点击关闭均通过；键盘 Enter 打开、ArrowDown、Enter 选择后值为 `string-list`；点击 option 后值为 `boolean`，浮层关闭。
- 内置浏览器标签已通过 Codex 浏览器动作打开 `http://127.0.0.1:5173/` 和 `/solution-templates/new`。真实运行态 DOM、网络和截图由 Chromium 采集，避免将仅端口连通或静态构建当作页面可用证据。

证据目录：

- `acceptance/evidence/assets/sync-latest-sltable-native-search/sidebar-popover-stability/`
- `acceptance/evidence/assets/sync-latest-sltable-native-search/live-frontend/`

### 数据修复

- 将 `acceptance/traceability.yaml` 中变量映射证据路径从不存在的 `variable-mapping-columns/` 修正为实际存在的 `variable-mapping-bubbles/`。

### 残余限制

- 本轮未运行完整 `solutionbench-dev verify`：既有 Go `GO-2026-6859` 与 `packages/core/common/id.go:43` 的 gosec `G115` 仍阻塞，不属于本需求修复范围。
- 独立前端验收尚待执行；`ACC-PLAN-METRIC-BUBBLES-001@6`、`ACC-TEMPLATE-PARAMETER-FORM-001@2` 与 `ACC-EVALUATION-TEMPLATE-METRIC-BUBBLES-001@1` 保持 `proposed` / `pending`。
- 仅承诺桌面浏览器体验；未新增手机或触屏支持承诺。
- 未执行 commit、archive、reset、clean 或 stash。

### Verdict

`实现侧自检: PASS`（范围：Select 滚动误关闭修复、全部正常关闭路径、键盘选择、真实前端入口和模板编辑页面加载均通过。）

`独立前端验收: pending`。`总体交付: BLOCKED` 状态不变：仍有 active change，本 change 未归档，且无 delivery commit。
## Attempt 53: 最终独立前端验收（independent）

### 验收身份与 Change-Commit Binding

- Change ID: `sync-latest-sltable-native-search`
- 验收角色: 独立前端验收；只读产品代码、配置、specs、tasks、当前 revision/diff 与现有证据。
- 验收日期: 2026-11-25
- 当前 feature 工作流分支: `feature/shenlan-ui-migration-v1`
- Source branch: `dev`
- HEAD: `c16b9e7588d6918e2ed2b24de68567e8cf201923`
- Source merge base: `8e0f99e93381b02e85eea6b918f1b3f536bdb383`
- HEAD subject: `feat(web): use native SlTable data controls [shenlan-table-native-controls]`
- Worktree active-change 数: `2`
  - `sync-latest-sltable-native-search`（本次待验收 change）
  - `liquid-glass-alert-notifications-v1`（无关 active change，保留原状，未删除、移动或归档）
- `dev` / `test` / `main` active-change 数: `0 / 0 / 0`
- 当前 feature 分支自 `dev` 以来已有的归档 change:
  - `frontend-design-conformance-v1` — delivery commit `c7a438e`
  - `shenlan-ui-migration-v1` — delivery commit `beba4e5`
  - `shenlan-table-native-controls` — delivery commit `c16b9e7`
- `sync-latest-sltable-native-search` 当前仍未归档；全部 refs 中未找到 subject 含 `[sync-latest-sltable-native-search]` 的 delivery commit，也未找到精确 trailer `OpenSpec-Change: sync-latest-sltable-native-search`。

**Binding 结论: BLOCKED。** 项目规则要求 Apply/最终验收时 worktree 恰好选择一个 active primary change；当前同时存在 `2` 个 active change，直接违反该条件。Change-Commit Binding 也尚不成立：目标 change 未归档且没有唯一 delivery commit。即使以下只读界面核查未复现新的 UI 缺陷，本次也不能判 `passed`。

### 合同、Design Freeze 与真实入口

- Contract: `openspec/context/frontend-design.contract.yaml`
- Contract version: `4`
- Contract status: `ready`
- Design system: `existing-solutionbench-workbench` / Graphite Ledger workbench
- Design Freeze: `openspec/changes/sync-latest-sltable-native-search/design.md` 的 `## Design Freeze`，状态 `frozen`
- Affected Surface ID: `web-workbench`
- Change-specific approved exceptions: `none`；合同中的既有 brand exceptions 不应被解释为本次新增例外。
- Component library: local `@shenlan/ui@0.1.0-alpha.0`
- Target: desktop Chromium，`zh-CN` / `en`，`1280x720`、`1440x900`、`1920x1080`，landscape，mouse + keyboard。
- 真实前端入口: `http://127.0.0.1:5173/`，本次复测 HTTP `200`、`text/html`。
- 真实 API 入口: `http://127.0.0.1:8080/api/v1/datasets`，本次复测 HTTP `200`、JSON。
- 最终真实性依据仅采用真实入口与现有 Chromium/Playwright 证据；未采用临时端口 `4187` 作为最终结论。

### 26 个配置/编辑路由覆盖

以下路由由 `configuration-surface-tables` 的中英文三视口矩阵全部覆盖，并另以真实入口做 Chromium 只读巡检。`new route` 均以真实页面打开；记录相关路由在该本地数据库中缺少部分后端记录时，页面壳可加载但记录 API 出现 `410/404`，这些未完成的 live checkpoint 不计作通过，改由现有 mocked 状态矩阵补足可执行配置表面核查。

| # | Route | 覆盖结果 |
| --- | --- | --- |
| 1 | `/overview` | 已覆盖；页面加载、无配置表格违规、无横向溢出 |
| 2 | `/tasks` | 已覆盖；记录表与配置表面边界符合要求 |
| 3 | `/tasks/new` | 已覆盖；全部步骤披露展开后审计 |
| 4 | `/tasks/text-classification` | 已覆盖；全部步骤披露展开后审计 |
| 5 | `/solution-templates` | 已覆盖 |
| 6 | `/solution-templates/new` | 重点覆盖参数定义气泡 |
| 7 | `/solution-templates/import` | 已覆盖 |
| 8 | `/solution-templates/openai-compatible-chat%401` | 页面壳已覆盖；后端记录缺失时未把记录态计入 live 完成 |
| 9 | `/evaluation-templates` | 已覆盖 |
| 10 | `/evaluation-templates/new` | 重点覆盖指标气泡与高级 JSON |
| 11 | `/evaluation-templates/import` | 已覆盖 |
| 12 | `/evaluation-templates/classification-evaluation%401` | 页面壳已覆盖；后端记录缺失时未把记录态计入 live 完成 |
| 13 | `/datasets` | 已覆盖 |
| 14 | `/datasets/new` | 已覆盖 |
| 15 | `/datasets/data-1` | 已覆盖；部分本地数据请求不可用时仅记录限制 |
| 16 | `/solutions` | 已覆盖 |
| 17 | `/solutions/new` | 已覆盖 |
| 18 | `/solutions/sol-1` | 已覆盖；部分本地数据请求不可用时仅记录限制 |
| 19 | `/plans` | 已覆盖 |
| 20 | `/plans/new` | 已覆盖；变量映射与结构化字段检查 |
| 21 | `/plans/plan-1` | 已覆盖；部分本地数据请求不可用时仅记录限制 |
| 22 | `/runs` | 已覆盖 |
| 23 | `/runs/run-1` | 已覆盖；部分本地数据请求不可用时仅记录限制 |
| 24 | `/schedules` | 已覆盖 |
| 25 | `/schedules/new` | 已覆盖 |
| 26 | `/schedules/schedule-1` | 已覆盖；部分本地数据请求不可用时仅记录限制 |

### Requirement / Scenario 映射

| Requirement / Scenario | 独立核查结果 |
| --- | --- |
| `Editable configuration fields use regular forms` / `Render an editable field collection` | 配置集合使用常规表单气泡；业务项与 `ContentDisclosure` 一一对应；默认展开；独立折叠；六语言/视口矩阵未发现配置表头、搜索、排序、分页、列结构或表格外框。 |
| `Editable configuration fields use regular forms` / `Edit a nested object or array` | Task 数据契约、模板清单、输出映射、对象字段、数组与字符串列表均递归使用常规表单气泡；未发现 table-backed 编辑。 |
| `Editable configuration fields use regular forms` / `Guard against nested tables` | 26 路由、46 checkpoints 的六份矩阵均为 `nestedTables: 0`；独立 live 巡检同样为 `table table: 0`、`[data-configuration-editor] [data-slot="table"]: 0`、嵌套 table slot: 0。 |
| `Template definitions use collapsible bubble forms` / `Render a record table` | 记录集合仍通过 `SlTable` / `ResourceTable`；没有把参数、指标、映射或结构化字段塞入记录表。 |
| `Template definitions use collapsible bubble forms` / `Preserve editable drafts in form bubbles` | 参数和指标气泡折叠后正文仍挂载；草稿、校验、名称编辑与嵌套 disclosure 状态保留；同级气泡互不联动。 |
| `Template definitions use collapsible bubble forms` / `Edit Solution Template parameter definitions` | `solution-templates/new` 的“模板参数”使用 `.parameter-form-list` + 独立 `.parameter-form-item`；每项一个可折叠气泡；顶层 `outerTableCount: 0`。 |
| `Template definitions use collapsible bubble forms` / `Edit Evaluation Template metric bubbles` | `evaluation-templates/new` 的“指标配置”使用 `.template-metric-list` + 独立 `.template-metric-bubble`；每指标一个气泡；默认展开、独立折叠；顶层 `outerTableCount: 0`。 |
| `Template definitions use collapsible bubble forms` / `Audit every editor configuration surface for table structure` | 六份矩阵覆盖 `26 routes / 46 checkpoints / 98 roots / 297 bubbles`，全部 `violations=0`、`mismatches=0`、`missingCounts=0`、`overflowViolations=0`、`nestedTablePages=0`。独立 live 巡检未发现配置表结构。 |
| `Template definitions use collapsible bubble forms` / `Retain SlTable only for record collections` | 资源目录、数据集案例、结果、证据与评审记录仍保留共享表；编辑配置不使用表。 |
| `Template definitions use collapsible bubble forms` / `Edit the complete metric JSON` | 高级指标 JSON 披露默认关闭；有效 JSON 同步气泡；无效 JSON 保留草稿并显示解析错误，重新打开后可继续修正；现有指标证据 `advancedJSONInvalidKeepsDraft: true`。 |
| `Template definitions use collapsible bubble forms` / `Verify configuration bubbles across locales and desktop viewports` | 中英文三视口完整覆盖；默认展开、独立折叠、草稿/校验保留、增删改排序、指针/键盘焦点、对比度、横向溢出与 `table table` 均已检查。 |
| `Pointer focus does not add a visible focus frame` / `Activate controls with a pointer` | 参数与指标气泡按钮：`focusVisible=false`、`outlineStyle=none`、`boxShadow=none`；指针未新增焦点框。 |
| `Pointer focus does not add a visible focus frame` / `Navigate controls with the keyboard` | 同一按钮键盘到达时 `focusVisible=true`，保留可见键盘焦点；未以全局去 outline 换取指针效果。 |
| `Pointer focus does not add a visible focus frame` / `Open a composite or overlay control` | Select 指针打开、Escape、再次点击触发器、外部点击、option 选择均正常；复合外壳未增加第二焦点框。 |
| `Pointer focus does not add a visible focus frame` / `Type into a pointer-focused value control` | 输入模态策略沿用合同 4 的 pointer/keyboard 分离；本轮未复现指针输入后新增焦点框或布局位移。 |
| `Protected visual hierarchy and typography` / `Render a primary page`、`Render a resource table` | 本 change 涉及的标题、字段标签、帮助文案、气泡文本和记录表沿用合同 token；配置气泡文本实测对比度均高于 `4.5:1`，未发现标题/正文倒置或文字裁切。 |

### 气泡、草稿、焦点、布局与交互证据

1. **方案模板参数气泡。** `acceptance/evidence/assets/sync-latest-sltable-native-search/template-parameter-form/` 下中英文 × 三视口共六份 JSON 全部记录 `defaultOpen=true`、`independentCollapse=true`、`draftRestored=true`、`duplicateNameInvalid=true`、`addAutoFocus=true`、`keyboardReorder=true`、`deleteAddedParameter=true`、`outerTableCount=0`、`overflow=0`。展开/收起态文字对比度约 `6.3855:1`；指针 `focusVisible=false`、`outlineStyle=none`、`boxShadow=none`；键盘 `focusVisible=true`。
2. **评测指标气泡。** `acceptance/evidence/assets/sync-latest-sltable-native-search/evaluation-template-metric-bubbles/` 下六份 JSON 全部记录 `defaultOpen=true`、`independentCollapse=true`、`draftRestored=true`、`advancedJSONInvalidKeepsDraft=true`、`duplicateNameInvalid=true`、`addAutoFocus=true`、`keyboardReorder=true`、`deleteAddedMetric=true`、`outerTableCount=0`、`overflow=0`。展开/收起态文字对比度约 `12.0843:1`；指针无新增焦点框，键盘焦点可见。
3. **`decorated=true` 解释。** 参数/指标证据中的 `decorated=true` 来自气泡祖先前表面的 `box-shadow`，不是按钮 pointer focus 新增边框、outline 或 halo；指针态实际 `outlineStyle=none`、`boxShadow=none`、`focusVisible=false`。
4. **默认展开与独立折叠。** 真实入口独立复核中参数气泡初始状态为 `["true","true"]`；折叠第一个后第二个仍为 `true`。指标气泡在全部主题组合中默认展开；63 次 disclosure 点击未造成同级气泡联动。
5. **变量/输出映射。** `variable-mapping-bubbles/plan-variable-mapping-bubbles-computed.json` 三视口均为 `count=2`、`tableCount=0`、两个 `bubbleStructure` 均为有效气泡、`documentOverflow=0`。输出映射和模板清单在 26 路由矩阵中同样由常规表单/字段气泡递归渲染。
6. **结构化对象、数组与字符串列表。** `structured-object-fields/` 中英文 × 三视口六份 JSON 均为 `bubbleCount=1`、`violations=[]`、`pageOverflow=0`；移除动作具有本地化 accessible name，键盘焦点可见。Task schema、required 数组、properties 对象、reference schema 等递归路径在 26 路由矩阵中均未出现 table-backed 编辑。
7. **全站配置表面。** `configuration-surface-tables/` 六份 JSON 全部为 `26 routes / 46 checkpoints / 98 roots / 297 bubbles`，且 `violations=0`、`mismatches=0`、`missingCounts=0`、`overflowViolations=0`、`nestedTablePages=0`。源码证据还禁止配置表面使用 `table/thead/tbody/th/td`、`role=table/grid`、`data-slot=table`、table search/filter slot 与 `input[type=search]`。
8. **真实入口独立 live 巡检。** Chromium 对中英文三视口、26 路由执行只读巡检，汇总为 `26/26` 路由壳加载、`36` live checkpoints、`135` configuration roots、`479` bubbles、`15` 次步骤切换、`63` 次 disclosure 点击；`0` configuration table/header/table-slot violations、`0` direct-bubble mismatches、`0` missing item counts、`0` page horizontal overflow、`0` nested tables。该 live 计数少于现有 mocked 证据，是因为本地后端缺少部分已保存记录，编辑路由出现若干 `410/404`，只展开了可用的 36 个 checkpoint；不能将 mocked 的 `46` 或 `98/297` 与 live 的 `36` 或 `135/479` 混为同一组计数。
9. **Select 关闭与键盘选择。** 中英文 × 三视口六组合均通过：指针可打开；Escape 关闭；重复点击触发器关闭；外部点击关闭；键盘选择得到 `string-list`；option 点击选择得到 `boolean`；连续重复打开计数为 `[1,1,1]`；页面 `overflow=0`、嵌套 `table table=0`。证据位于 `acceptance/evidence/assets/sync-latest-sltable-native-search/sidebar-popover-stability/` 与 `live-frontend/`。
10. **保存 payload。** 已核对参数与指标中英文四份保存 payload。参数保序为 `name,endpoint,temperature`，manifest `base_url` 同步为 `{{endpoint}}`；指标保序为 `accuracy_rate,macro_precision`，公式保留 `sum([output_label])`，变量顺序与描述保留，且不夹带 `source`、`content_hash`、`created_at` 等展示层字段。
11. **布局与文字。** 参数/指标/映射/结构化字段的全部现有桌面矩阵均无页面级横向溢出、无文字裁切；长字段与本地化标签未把控件推出视口。配置气泡文字最低实测约 `6.3855:1`，高于普通文字 `4.5:1` 门槛。

### 证据卫生与范围限制

- `template-parameter-form/parameter-form-dom.json` 是 2026-11-23 的旧残留，记录 `tableCount=2`、`structuredTableCount=2`、`tableHeaderCount=2`。它不是当前实现证据，也不能据此判失败；当前 2026-11-25 的六份语言/视口 JSON 全部为 `outerTableCount=0`，且当前源码与 live DOM 均未复现表格。
- `variable-mapping-bubbles/` 当前只有英文三视口 PNG/JSON，没有对应中文证据。中文 Plan 变量映射仍被 26 路由矩阵间接覆盖，但该项证据完整性不足，不能把英文证据描述为中英文均已单独截图。
- 真实入口部分记录依赖本地数据库；`/solution-templates/...@1`、`/evaluation-templates/...@1`、`/datasets/data-1`、`/solutions/sol-1`、`/plans/plan-1`、`/runs/run-1`、`/schedules/schedule-1` 等记录态出现 `410/404` 或缺数据，不能将 mocked 记录态全部宣称为真实数据已验收。
- 本次未执行真实保存 mutation，避免修改本地业务数据和越出只读授权；保存 payload 结论来自现有请求捕获证据，不是新的写入式端到端保存。
- 本次未生成新的仓库截图、JSON 或临时证据文件；唯一写入仅为本 Attempt。
- 仅承诺桌面浏览器与键盘/指针输入；未新增手机或触屏支持承诺。

### 已有阻塞与未验证项

- Worktree 同时存在 `2` 个 active change，违反“Apply 时恰好一个 active primary change”。
- `sync-latest-sltable-native-search` 未归档，且没有唯一 delivery commit；Change-Commit Binding 不成立。
- 完整 `solutionbench-dev verify` 未在本 Attempt 重跑以避免产生授权外验证产物；仓库既有阻塞仍为 Go `GO-2026-6859` 与 `packages/core/common/id.go:43` 的 gosec `G115`。这两项属于既有工具链/核心代码门禁，不应归因给本 change，也不能被本前端 Attempt 宣称为通过。
- 整站全部组件在 every hover/focus/pressed/selected/disabled/pending 状态下的逐态对比度矩阵未在本 Attempt 重新生成；本次只确认了本 change 涉及的配置气泡、控件和代表性交互证据。
- 未执行 archive、commit、registry/traceability 修改、删除、移动、reset、clean、stash 或真实保存 mutation。

### 最终结论

**Verdict: `blocked`**

**原因:** 当前 worktree 有 `2` 个 active change，目标 change 未归档且无唯一 delivery commit，Change-Commit Binding 不成立；此外完整仓库 release gate 存在既有 Go `GO-2026-6859` 与 `packages/core/common/id.go:43` gosec `G115` 阻塞。

**覆盖结论:** 在可执行的只读界面核查范围内，未复现参数/指标/变量映射/结构化字段使用 table-backed 编辑的缺陷；26 路由 mocked 矩阵为 `0 violations / 0 mismatches / 0 missing counts / 0 overflow / 0 table table`，真实入口中英文三视口也未复现页面横向溢出、指针焦点框或嵌套表格。但由于上述 binding 阻塞和证据限制，本次不能判 `passed`。

**是否建议合并: 否。** 不建议在归档、唯一 delivery commit、单 active-change worktree 与完整 release gate 满足前合并。


## Attempt 54: Task 数据契约改为可折叠表单气泡（implementation-side）

### 范围与实现

- 日期：2026-12-01
- 角色：实现侧自检，不是独立前端验收。
- 页面：`http://127.0.0.1:5173/tasks/text-classification-formulas`
- 当前 branch：`feature/shenlan-ui-migration-v1`；HEAD：`c16b9e7`。
- 将 Task 数据契约从表格型 Schema 编辑改为四个纵向 `ContentDisclosure` 契约气泡：输入契约、输出契约、参考输出结构和资源附件结构。输入和输出默认展开，参考输出和附件默认收起。
- 每个字段使用独立可折叠普通表单气泡，支持拖动/键盘排序、内联改名、删除、必填、类型、标题、单位、说明、枚举和高级约束。
- 对象、数组和字符串列表递归使用字段气泡；未知 Schema 扩展、额外属性和其他契约在编辑时保留。
- 旧 `.schema-editor`、结构设置表格、外层表格和 `table table` 均从 Task 契约面移除；高级 JSON 编辑仍保留并与可视化字段同步。

### 验证结果

- 聚焦 Chromium 命令：

```powershell
$env:PLAYWRIGHT_WORKERS="1"
$env:PLAYWRIGHT_TIMEOUT_MS="180000"
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/task-contract-form.spec.ts e2e/task-contract-form-real.spec.ts --project=chromium --workers=1 --reporter=line
```

- 结果：`12 passed (57.0s)`，覆盖中英文与 `1280x720`、`1440x900`、`1920x1080`。
- 真实夹具 `text-classification-formulas` 验证输入 `text`、输出 `label` 和五个 token 字段；`input_tokens` 的 `integer` 类型、`输入 Token` 标题、`x-unit: token`、`minimum: 0` 和说明均正确渲染并保留。
- 契约气泡顺序、默认开合状态、字段气泡独立收起/恢复、枚举普通输入行、递归结构、未知字段保留、无 forbidden table slot、无 `table table` 和无页面横向溢出均由 Chromium 断言覆盖。
- 先前的 `pnpm --dir apps/web run lint`（`0 errors / 4` 既有 warning）、`typecheck`、Vitest（`24 files / 124 tests`）和 production build 均通过。
- 证据：
  - `acceptance/evidence/assets/sync-latest-sltable-native-search/task-contract-form/`
  - `acceptance/evidence/assets/sync-latest-sltable-native-search/task-contract-form-real/`
- 已人工检查 `task-contract-form-real/zh-CN-1280x720.png`：四个契约以可读表单气泡纵向排列，字段控件和 Token 说明没有表格嵌套或文字遮挡。

### 残余限制与结论

- `ACC-TASK-CONTRACT-FORM-001@1` 保持 `proposed`；本轮未执行独立 frontend acceptance。
- 当前 worktree 仍有 `2` 个 active change，目标 change 尚未归档且没有唯一 delivery commit，Change-Commit Binding 不成立。
- 完整仓库 gate 的既有阻塞仍为 Go `GO-2026-6859` 与 `packages/core/common/id.go:43` 的 gosec `G115`。
- 未执行 archive、commit、reset、clean 或 stash。

**Verdict: `实现侧自检 PASS`；独立前端验收 `pending`；总体交付 `BLOCKED`。**
