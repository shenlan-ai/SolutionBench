# Tasks

## 1. Shared Select Alignment

- [x] 1.1 在 `LibrarySelect` 共享样式层为触发框和 `Select.Value` 建立稳定的垂直居中、行高、截断和指示图标布局；使用 Playwright 检查所有主路由可见 Select。
- [x] 1.2 在组件级测试或设计系统检查中阻止重新引入 `display:block` 拉伸的 Select 值布局。

## 2. Quiet Structure System

- [x] 2.1 新增共享轻量 divider token，并把普通区块标题、表头、列表行、Drawer 标题和表单操作区的强线收敛到该 token；使用截图核对 1440px、375px 和 320px。
- [x] 2.2 移除资源表内容区域的嵌套外框，保留单层表面的表格、表头和行分隔；使用浏览器计算样式确认没有重复边界。
- [x] 2.3 更新前端视觉系统说明和开发回归文档，记录 `--ink`、`--border`、`--border-strong`、`--divider` 的职责边界。

## 3. Verification

- [x] 3.1 扩展 Web E2E，跨主路由和代表性 Drawer 验证 Select 文字中心误差、长文本行为和页面无水平溢出。
- [x] 3.2 运行设计系统、i18n、单测、typecheck、lint、Playwright、build 和 OpenSpec strict 校验，并保存桌面与移动端截图证据。
