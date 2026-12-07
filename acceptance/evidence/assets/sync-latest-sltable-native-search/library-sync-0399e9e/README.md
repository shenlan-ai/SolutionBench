# 组件库同步证据（0399e9e）

- 采集日期：2026-11-19
- 组件库提交：`0399e9edce7dc6255670e92445827e35749e3a2c`（`feat(ui): add table editing and column reordering workflows`）
- 上一个同步提交：`c21d1bb1c5af68a70184d127d2a9a00dbd98a52d`
- 依赖方式：`file:../../../shenlan-UI-library/packages/ui`，版本保持 `0.1.0-alpha.0`
- 构建命令：`D:\Devtools\pnpm\pnpm.cmd --dir D:\MyProject\shenlan-ai\shenlan-UI-library\packages\ui run build`（`build.log`，退出码 `0`）
- 消费安装：停止占用 `node_modules` 的 Vite 进程后执行 `D:\Devtools\pnpm\pnpm.cmd --dir apps/web install --force`

## 文件说明

- `library-sync.json`：源提交、父提交、构建命令、七个审计文件的源/安装 SHA-256、新能力清单与 Web 启用状态。
- `build.log`：本次组件库构建输出。
- `table-catalog-layout-zh-CN-1440x900.json`：八个主目录的表格布局断言结果；每个目录 `maxTextLines = 1`、`nonNowrapCells = 0`、`documentOverflow = 0`。
- `table-catalog-tasks-1440x900.png`：任务目录截图，表格只有一个原生 caption 标题“数据契约”，数据行保持单行。

## 结论

- 七个审计文件的源与安装哈希全部一致，Web 实际消费 `0399e9e` 构建产物。
- 新版本新增列对齐、单元格编辑与列拖拽重排；Web 仅消费原生默认视觉，未启用单元格编辑和列重排。
- `ResourceTable` 继续显式传入 `start`/`end` 列对齐，不依赖组件库新增的居中默认，既有表格对齐行为未改变。
- 每张表格仍只有一个可见标题，且每行主内容保持单行。
