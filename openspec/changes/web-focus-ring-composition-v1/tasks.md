# Tasks

## 1. Composite Focus Cleanup

- [x] 1.1 在共享主题层阻止 `LibrarySearchField` 内部输入、图标和清除按钮绘制第二套 outline、border 或 focus shadow；使用浏览器计算样式核对。
- [x] 1.2 让搜索清除按钮不绘制独立 outline、border 或 focus shadow，并保持外层焦点环。
- [x] 1.3 对 `LibrarySelect` 内部值和指示图标应用同一焦点归属规则，使用截图和计算样式核对。

## 2. Regression

- [ ] 2.1 扩展 Web E2E，分别用鼠标焦点、键盘 Tab、清除按钮焦点和 Select 焦点验证只存在一层可见焦点边界。
- [ ] 2.2 更新前端视觉系统与开发回归文档，记录复合控件焦点责任。

## 3. Verification

- [ ] 3.1 运行设计系统、i18n、单测、typecheck、lint、Playwright、build 和 OpenSpec strict 校验，并保存桌面与移动端截图证据。
