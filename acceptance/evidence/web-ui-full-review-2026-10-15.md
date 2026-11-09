# 全页面与侧边弹窗 UI 复查

日期：2026-10-15。变更：`web-layout-regression-repair-v1`。沿用 `shenlan-frontend-skill` 与现有视觉验收条件。

## 检查范围

- 真实 5174 服务：总览、方案模板、评测模板、数据集、任务、方案、评测计划、运行结果八个一级页面，以及真实数据可达的五类详情、六类创建、两类模板导入弹窗。
- 真实服务没有计划与运行记录；使用项目原有 `mockWorkspace` fixture 补齐七类详情、各页有数据状态与空态，不向真实后端写入演示数据。
- 检查 1440 / 1024 / 390px，自动回归补充 320px、中英文、表头、搜索、Tab、Select、关闭、侧栏展开收起、长内容滚动、表单错误和页面无横向溢出。
- 15 组滚动检查中，标题与关闭入口保持位置；点击及填写只改变本地草稿，没有提交真实资源。
- 当前工具仅支持打开内置浏览器，未提供读取、点击或截图接口。逐页交互与取证实际使用本地 Chromium / Playwright，不将其描述为内置浏览器验收。

## 实际缺陷与修复

| 范围 | 观察 | 修复 |
| --- | --- | --- |
| 模板详情 | 外层三列、内层两列叠加，参数拥挤成六列 | 每个参数占满一行，内部术语与说明保持两列，手机单列 |
| 七个目录 | 行留白偏大，1024px 辅助信息被名称列挤成逐字换行 | 行基准 60px、上下 10px；紧凑桌面限制名称说明宽度，辅助字段自然换行 |
| 数据集详情 | 格式选择器挤走上传按钮，导入字段组贴在一起 | 网格约束控件宽度、12px 工具栏间距、16px 字段组间距；手机单列 |
| 详情元信息 | 四个字段排成 3+1 | 依据内容宽度自动分列，手机保留单列 |
| Drawer | 固定标题说明与首个正文区块过近 | 桌面标题区上下 24px，保留正文阅读轴及手机规则 |
| Schema / 计划创建 | Select 的最小宽度超出字段或互相遮挡 | 共享字段网格中约束最小宽度与控件宽度 |
| 数据集状态 | `active` 直接显示英文枚举 | 中文“已启用”，英文“Active” |
| 参数校验 | 自定义 `field-error` 命中 HeroUI 状态类，实际透明且高度为零 | 改用 `workbench-field-error`，保留组件库自身样式，必填与 JSON 错误可见 |
| 中文字体 | token 声明 MiSans，实际渲染 Microsoft YaHei | 原样自托管官方 VF WOFF2 分片与 unicode-range，按需加载，附官方许可 PDF 和出处 |
| 代码编辑器 | 全局 textarea 字体继承覆盖等宽字体 | 共享编辑器恢复 IBM Plex Mono；正文与参数术语保留既有字体角色 |

## 字体与截图证据

- CDP Rendered Fonts 确认中文侧栏、表头、抽屉说明使用自定义 MiSans VF；英文使用自定义 Outfit。
- 代码编辑器通过 Chromium 原生 textarea 的 user-agent shadow DOM 检查实际字形，确认 IBM Plex Mono；不能只看 textarea 自身返回的空字体列表。
- 补充自动检查内容与 portal 中的实际字体，不以 CSS 名称或 `document.fonts.check()` 作为唯一证据。
- 已复看字体加载后桌面创建、数据集详情、手机详情稳定截图。截图等待字体与有限动画结束，动画中间帧不作为布局结论。
- 本轮不重做加载动效；实际检查了交互及稳定布局，不声称完成所有入场动画播放的视觉评审。
- 截图与日志在系统 TEMP 下 `sb-full-ui-*`，不新增设计稿或产品预览页。代表截图：`sb-full-ui-final-stable-template-create.png`、`sb-full-ui-final-stable-dataset-detail.png`、`sb-full-ui-final-stable-mobile-dataset.png`。

## 验证

- 完整浏览器套件 81 项全部通过，包含新增的八组中英文 / 多尺寸弹窗布局回归；日志 `TEMP/sb-full-ui-font-final.log`（6.8 分钟）。
- 最后修正编辑器字体覆盖后，新增实际字体用例单独通过；日志 `TEMP/sb-full-ui-font-rendered-test.log`。当前 82 个不同用例均有通过记录，没有删除、跳过或弱化原断言。
- `solutionbench-dev verify` 退出 0，设置 `SOLUTIONBENCH_SKIP_E2E=true`，避免与单独运行的完整浏览器套件争用端口；日志 `TEMP/sb-full-ui-font-verify.log`。最终证据映射与字体专项补充后再次运行门禁退出 0，日志 `TEMP/sb-full-ui-closeout-verify.log`；前端 23 项单测、lint、typecheck、构建、OpenSpec 41 项及仓库 Go / Python 检查通过。构建保留既有 bundle 大小提示，govulncheck 未发现代码受影响漏洞。
- 门禁未设置数据库、MinIO、API 的专用集成测试环境变量，因此跳过外部集成测试；本轮真实服务的只读页面与健康检查不代替完整业务集成测试。
- Docker Web 单独重建成功并 healthy；5173 实际中文标题使用 MiSans VF，自托管 CSS HTTP 200。5173 / 5174 的 `/healthz` 均 HTTP 200，八个 Compose 服务均 healthy；其余服务没有被重建或删除数据。
- 验收条件没有变更，只补充现有条件的实现与证据映射。截图属于真实渲染检查产物，不是新设计稿。
