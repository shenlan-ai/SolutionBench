# 全局列表新增与拖拽验证

对应变更：[global-editable-list-add-drag-v1](../../openspec/changes/global-editable-list-add-drag-v1/proposal.md)。用户在本会话明确要求全局底部加号新增、左侧六点拖拽排序。

## 实现范围

共享 HeroUI 字段列表覆盖对象、数组、Task 契约、模板参数与 Manifest、指标参数、插件与人工评审、方案嵌套参数与输出映射、Plan 切片及扩展。指标、数组、模板参数和计划评测方法提供六点手柄；无排序语义的对象与输出映射只提供底部加号。计划参评方案与评测方法同样使用底部加号。所有动作仅修改当前草稿。

共享拖拽通过 Pointer Events 同时处理鼠标与触屏，并隔离嵌套列表；键盘可选取、定位、确认或取消。原生 HTML 拖放在嵌套表格中偶发丢失事件，已关闭浏览器默认拖放并统一捕获手柄指针。排序保持业务行标识、折叠状态和焦点。

## 验证结果

| 检查 | 结果 |
| --- | --- |
| OpenSpec strict | 本变更通过 |
| Web design-system | 通过 |
| 前端 lint | 通过 |
| TypeScript / build | 通过，保留既有大包提示 |
| Vitest | 11 文件、44 条通过；既有 PressResponder 提示仍在 |
| Playwright 定向回归 | 最终一轮 42 条全部通过 |
| 修改文档的本地链接 | 通过 |
| 完整 solutionbench-dev verify | 已执行，停在 validate：已有 cloud-service-templates-v1 没有 delta spec；83 项通过、1 项失败，后续全库阶段未执行 |

最终 Playwright 命令：

```powershell
$env:INLINE_FIELD_EVIDENCE='D:/MyProject/shenlan-ai/SolutionBench/acceptance/evidence/global-editable-list-add-drag-v1'
pnpm --dir apps/web exec playwright test e2e/editable-lists.spec.ts e2e/disclosure.spec.ts e2e/workspace.spec.ts --grep 'editable list add and drag|plan collection add|nested drag|inline template metric field list|inline nested array and output mapping|deep solution template parameter editing|keeps narrow authoring|unified disclosures|aligns authoring fields' --workers=2
```

覆盖中英文 1440/1024/960/620/390/375/320px 的代表状态：底部加号、自动聚焦、无空白尾行、鼠标/触屏/键盘排序与取消、嵌套隔离、行展开状态跟随、0/false/空集合与 JSON 往返、输出映射用尽、参数改名与 Manifest 联动、指标参数弹窗及取消零写入。320px 检查 reduced motion，检查删除表头、焦点和页面横向溢出。

内置浏览器另外检查了真实分类评测模板的列表、参数弹窗、底部加号及键盘排序；验收草稿已取消，原模板保持 11 项指标。指针排序的可重复证据来自 Chromium Playwright，截图与录屏使用测试数据；未运行外部服务与后端集成。

## 代表证据

- [桌面新增、六点手柄与聚焦](global-editable-list-add-drag-v1/zh-CN-1440-sorting.png)
- [320px 英文列表](global-editable-list-add-drag-v1/en-320-sorting.png)
- [参数弹窗字段加号与置底公式](global-editable-list-add-drag-v1/zh-CN-320-dialog.png)
- [新增、鼠标、键盘和触屏交互录屏](global-editable-list-add-drag-v1/add-drag-keyboard-touch.webm)
- [计划方法拖拽录屏](global-editable-list-add-drag-v1/plan-method-drag.webm)

本次没有更换组件库、字体、主题或动效引擎；继续使用 HeroUI Table、Animate UI Button、Lucide 图标及现有字体。检验结论限于以上受影响编辑列表与状态，不代表全站所有业务和外部集成已验收。
