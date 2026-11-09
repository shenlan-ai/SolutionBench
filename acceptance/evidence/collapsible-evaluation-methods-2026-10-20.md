# 方法与指标折叠检查

日期：2026-10-20。变更：`collapsible-evaluation-methods-v1`。

## 实现范围

- 计划和模板共享指标编辑器直接使用指标名称折叠，不再在指标下增加配置目录。勾选与帮助为独立控件。
- 已有计划的方法可分别折叠，摘要包含名称、模板版本和启用指标数；支持新增、完整复制、排序和移除草稿。
- 计划使用20px步骤、18px方法、16px指标、14px字段正文，保持固定五步和分段JSON。
- 沿用Animate UI Tabs/Button、shadcn/Radix Accordion、HeroUI Select/Checkbox/Drawer及Lucide；没有新增依赖。

## 真实浏览器记录

在本地前后端运行时，使用现有分类计划的临时草稿检查，未保存新计划、未执行评测：

1. 指标名称能直接收起/展开，方法可独立收起；隐藏内容不出现在可见交互树中。
2. 复制原分类方法，副本自动展开并聚焦。副本改名并停用一个指标后摘要为10项，原方法仍11项；JSON显示原配置不变。上移后，展开状态随方法移动。
3. 连续复制生成“分类评测（副本）”“分类评测（副本 2）”；移除副本后其他方法保留。
4. 添加空白方法自动展开，从HeroUI选择器选“人工评审 · v1”，出现该模板独立参数和2项指标；分类方法与人工评审可独立收起。
5. 人工评审`max_cases`输入`abc`后尝试折叠，方法保持展开、错误可见且焦点回到输入。改为25后，Enter/Space可切换方法，重开仍是25。
6. 修改准确率临时公式为`mean([record.latency_ms]) / 1000`，收起并展开指标后保留；显示业务字段名称。输入`mea`出现函数候选，未被折叠容器裁切。
7. 试算弹窗能从公式标题旁打开并关闭，Tab可进入公式输入；鼠标和自动焦点可见，没有内外重复黑框。
8. 可视化与JSON往返保留绑定及固定五步目录；未修改原配置的v1计算定义。
9. 检查1440×1000、960×900、320×900。DOM读取页面及抽屉宽度未超出视口；手机方法操作自然换行。实际步骤20px、方法18px、指标16px，Checkbox与指标行垂直中心偏差为0。
10. 完成后取消所有临时草稿，恢复原计划与默认视口。

截图：[原计划编辑](collapsible-methods-editor-2026-10-20.png)、[多方法摘要](collapsible-methods-overview-2026-10-20.png)、[手机布局](collapsible-methods-mobile-2026-10-20.png)。截图中的新增方法和临时参数仅存在于检查草稿。

## 检查命令

- `go run ./packages/dev/cmd/solutionbench-dev build`：通过Go构建、TypeScript检查和Vite构建；保留既有大包警告。
- `go run ./packages/dev/cmd/solutionbench-dev lint`：通过。
- `openspec validate collapsible-evaluation-methods-v1 --strict`：通过。
- 开发CLI `validate`：首次在证据文件创建前运行，因本文件尚不存在失败。补齐后重跑，验收路径检查、795个翻译键映射及设计系统检查通过；全量OpenSpec为75项通过、1项失败。失败为既有`cloud-service-templates-v1`缺少delta spec，本次变更通过，未改动无关变更或绕过门禁。

## 参考与限制

- 查看[Notion编辑基础](https://www.notion.com/help/writing-and-editing-basics)静态页面，采用标题大于正文的阅读层级；在[Radix Accordion](https://www.radix-ui.com/primitives/docs/components/accordion)实际展开/收起示例，采用名称直接折叠与独立操作语义。没有新增组件或复制品牌。
- 本轮遵循上级约束，未新增或运行自动化测试，未执行包含测试的`verify`。未提交实际计划，服务端保存和执行不属于本次浏览器检查。
- 未覆盖完整动态录像、系统reduced motion切换、完整英文流程及模板编辑页本轮浏览器复查；源码保留既有reduced motion和双语映射。不能以静态截图声明这些项目通过。
