# 表格列居中对齐证据

- 采集日期：2026-11-19
- 浏览器：Chromium（Playwright），桌面 `1440x900`；主目录另覆盖 `1280x720`、`1440x900`、`1920x1080` 与中英文。
- 范围：8 个主目录、Task 编辑器 Data contract、Evaluation Template 编辑器 Metric configuration、Dataset 详情版本表。

## 结果

- `catalog-layout-zh-CN-1440x900.json`：8 个主目录的表头与数据单元格唯一对齐值均为 `center`；行内容仍为单行，`nonNowrapCells = 0`，页面无横向溢出。
- `task-editor-1440x900.json`：21 个可见 `ResourceTable`（含嵌套 Schema 表）的表头与数据单元格均为 `center`。
- `evaluation-template-editor-1440x900.json`：4 个表格中可见的 Metric configuration 表对齐为 `center`。
- `dataset-detail-1440x900.json`：Dataset version cases 表对齐为 `center`。
- 所有页面的 `documentOverflow` 均为 `0`。
- 复合编辑器保持内部网格布局；表格列对齐统一为居中。

## 代码与测试

- `apps/web/src/components/resource-table.tsx`：所有列显式传入 `align: "center"`，`ResourceTableColumn` 不再提供 `left`/`right` 覆盖。
- `apps/web/src/components/resource-table.test.tsx`：断言每个数据表头与单元格 `data-align="center"`。
- `apps/web/e2e/table-catalog-layout.spec.ts`：断言并记录主目录的表头/单元格居中值。
