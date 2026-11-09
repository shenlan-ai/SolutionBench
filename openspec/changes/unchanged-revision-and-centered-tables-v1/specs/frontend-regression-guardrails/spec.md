## ADDED Requirements

### Requirement: Table content SHALL be centered

所有前端表格 MUST 将表头和每个单元格的内容水平居中，包括资源表、可编辑字段列表、结果/评审表、数据集预览表及选择、拖动、编辑、删除等单元格操作控件。

#### Scenario: Shared resource table

- **WHEN** a resource catalog renders its header and rows
- **THEN** every header and cell has centered text/content alignment

#### Scenario: Editable list controls

- **WHEN** an editable list renders fields with drag, edit, delete, and add-row controls
- **THEN** the controls and cell contents are centered while editors remain usable

#### Scenario: Native data tables

- **WHEN** result, review, or dataset preview tables render
- **THEN** their headers and cells are centered without causing viewport overflow

