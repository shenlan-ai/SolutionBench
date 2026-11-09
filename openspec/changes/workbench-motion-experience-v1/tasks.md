# Tasks

- [x] 1.1 应用导航分组、共享页头和业务区块按阅读层级错峰进入；概览流程步骤建立空间节奏；Motion 和 CSS 的 prefers-reduced-motion 分别即时落定，键盘聚焦可跳过入场。
- [x] 1.2 复用 TanStack Router 与 HeroUI Drawer 的原生连续路由/层级语义，不重挂应用壳，不在详情打开时重播目录；真实键盘与返回行为由定向 E2E 覆盖。
- [x] 1.3 HeroUI ResourceTable 行、概览/Plan 账本和流程步骤按真实对象进入；行延迟有界、聚焦立即显现；数据集过滤仍即时更新并不重播页头或整页。
- [x] 1.4 保留真实 API 执行接受/失败状态；成功对象接续以完成标记和轻弹性落位，错误保留原有可恢复文本；Run 真实完成进度由 Animate UI 插值到真实比例，100% 有独立完成收束。
- [x] 1.5 使用 Chromium 实际播放并保存短录屏/关键帧；覆盖连续导航、列表筛选、返回 Drawer、表格与 Plan 分组、键盘焦点、1280–1920 中英桌面宽度及 reduced-motion 运行时切换。真实部署环境、其他浏览器及 OS 原生帧率矩阵未覆盖，详见验收证据。
- [x] 1.6 定向 Playwright、Vitest、typecheck、lint、build、变更 strict validation 均完成；全量 OpenSpec/开发 CLI verify 被既有 cloud-service-templates-v1 缺少 delta spec 阻断，详见验收证据。
- [x] 1.7 为七类资源目录的多选操作栏及统一编辑 Drawer 的配置/上下文面板补充有真实状态触发、可打断、支持 reduced-motion 的进入/退出动效，并使用 HeroUI 复选框键盘路径和 Drawer 标签切换覆盖。
