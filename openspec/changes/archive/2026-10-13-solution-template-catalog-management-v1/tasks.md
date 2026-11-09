# Tasks

## 1. 模板目录与详情

- [x] 1.1 移除模板目录／详情中的 Solution 实例创建组件，检查 Solution 页面仍提供实例创建入口。
- [x] 1.2 完善每个版本的参数与 Manifest 展示、筛选及窄屏布局，以 Web 测试和浏览器检查验证。

## 2. 模板交换

- [x] 2.1 实现单模板可复用 JSON 导出，使用测试验证字段白名单和内置模板导出。
- [x] 2.2 实现预览、校验和提交式 JSON 导入，使用测试验证成功、无效文件与版本冲突。
- [x] 2.3 校正模板创建表单的默认 Manifest 和创建后目录刷新，以 Web 测试验证可提交定义。

## 3. 验证

- [x] 3.1 更新 Vitest 和 Playwright 测试并检查桌面／移动端页面，确保没有创建 Solution 操作及横向溢出。
- [x] 3.2 运行 `go run ./packages/dev/cmd/solutionbench-dev verify`、OpenSpec 严格校验，记录验收追踪及证据。
