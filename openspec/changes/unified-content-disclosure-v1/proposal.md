## Why

用户明确要求移除全站原生三角与小字号目录式折叠，所有内容折叠使用同一视觉和交互方式。

## What Changes

- 用共享内容Accordion替代所有业务`details/summary`，整行标题可点击，右侧统一Lucide箭头。
- 折叠标题依语义层级使用20/18/16px，最小16px、触发区最小44px；不再将13px字段说明当目录。
- 现有方法、指标和字段列表展开控件复用同一箭头、状态和焦点规范。
- 保留默认展开策略、编辑草稿、校验定位、独立问号、按钮分步、双语与窄屏。

## Capabilities

### Modified Capabilities
- `frontend-regression-guardrails`：统一内容折叠基线。
- `web-evaluation-workbench`：配置、参数、结果和JSON使用同一折叠方式。

## Impact

用户本次指令批准上述交互和验收调整。仅Web组件、样式、文档和回归；不改变API、资源删除或保存语义，不修改侧栏导航的展开模式，不新增依赖。
