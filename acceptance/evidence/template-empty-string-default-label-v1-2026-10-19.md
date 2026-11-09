# 模板空字符串默认值文案

变更：`template-empty-string-default-label-v1`。验收标准：`ACC-TEMPLATE-EMPTY-STRING-001@1`。

## 实现

- 共享模板参数格式化函数仅对 `value === ""` 返回本地化说明，中文为“默认为空字符串”，英文为“Defaults to an empty string”。
- 可访问名称使用相同文案，不重复拼接默认值前缀。
- 保持只读 output、原布局和模板数据；未定义默认值仍不渲染区域，其他值遵循原格式化分支。
- 同步用户概念说明、工作台说明及验收追溯。

## 检查范围

- `pnpm --dir apps/web typecheck`：退出码 0。
- `solutionbench-dev validate`：退出码 0；660 个翻译 key 完整，设计系统检查通过，OpenSpec 严格校验 53 项通过、0 失败。
- 代码核对：严格匹配空字符串，无数据写入；其他格式化分支和未定义默认值的隐藏条件保持原样。

本轮用户未要求测试，未新增或执行单元测试、E2E 或完整 verify，也未保存浏览器截图；不能据静态检查声明视觉验收通过。
