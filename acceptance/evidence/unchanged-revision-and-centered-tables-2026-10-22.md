# 未修改版本与表格对齐验收

## 范围

- `apps/web/e2e/template-variable-bindings.spec.ts`
- 中英文、1440/390/320px Chromium

## 结果

- 已有评测模板打开后，“保存新版本” disabled。
- 修改名称后按钮 enabled，恢复原名称后 disabled。
- 指标变量字段列表的表头和单元格 computed `text-align` 均为 `center`。
- 聚焦、步骤切换和窄屏抽屉无横向溢出。

## 命令

```text
pnpm --dir apps/web exec playwright test e2e/template-variable-bindings.spec.ts --grep "template revision save enables only" --project=chromium
pnpm --dir apps/web exec playwright test e2e/template-variable-bindings.spec.ts --grep "add rename delete drag" --project=chromium
```

两组各 6 个用例通过。`pnpm --dir apps/web typecheck`、`pnpm --dir apps/web lint` 和 OpenSpec 严格校验通过。

`pnpm --dir apps/web test -- editor-draft.test.ts` 覆盖 JSON 空白/键顺序等价和数组顺序语义。
