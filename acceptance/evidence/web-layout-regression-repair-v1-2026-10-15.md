# 工作台布局修复检查记录

日期：2026-10-15。变更：`web-layout-regression-repair-v1`。

## 实际缺陷与修复

| 范围 | 观察到的问题 | 修复 |
| --- | --- | --- |
| 共享工具栏 | 顶部工具栏遗留 172px 宽度，状态、语言、刷新竖排 | 移除旧定位覆盖，恢复全宽单行 |
| 总览 | 标题横向 padding 为 0，正文 padding 为 0，主栏间距 48px | 共享 24px / 16px 内边距，主区块间距 24px / 20px，上下分区 |
| 七个目录 | 筛选、空态、错误提示贴边 | 筛选和正文对齐，保留隐藏重复标题和正文顶部 0px 基线 |
| 最近资源 | 列表负 margin 拉出内容边界 | 删除负 margin |
| 创建表单 | 提示文字使同排输入框顶部不齐 | 字段内部内容从顶部排布 |
| 评测指标 | 桌面下拉框最小宽度超出网格并互相重叠 | 下拉宽度遵循网格，保留 8px 间隔 |
| 计划详情 | Drawer 与正文重复显示同一名称 | 嵌入式详情不再渲染第二个页头，保留版本、任务、绑定数量和执行按钮 |
| 七个目录的共享表头 | 全局顶部对齐与主题零上下 padding 叠加，文字及全选框贴顶 | 共享表头垂直居中，上下各 8px padding，保留紧凑高度和原分隔线 |

## 页面与状态

- Chromium 实际复看：总览、方案模板、评测模板、数据集、任务、方案、评测计划、运行结果。
- 真正的 5174 开发服务检查了 API 离线提示、空态和六类创建抽屉；没有写入演示资源。
- 有数据的目录和详情使用项目已有 Playwright fixture 补充检查，不代表生产后端联通。
- 新增布局用例覆盖八个页面、中英文、1440 / 1024 / 390 / 320px：实际内容边界、工具栏单行宽度、主区块间距和页面无横向溢出。另增创建字段和指标下拉几何回归。
- 逐页检查使用本地 Chromium。当前工具集只有内置浏览器打开能力，没有读取、截图或点击接口，因此不能声称由内置浏览器完成检查。
- 本次不新增或修改入场动画；动效过程不属于本次视觉验收结论。

## 验证

- 新增的八组双语与尺寸布局检查通过。
- 字段对齐、指标控件间隔和计划标题去重专项回归通过。
- `go run ./packages/dev/cmd/solutionbench-dev verify` 通过：设置 `SOLUTIONBENCH_SKIP_E2E=true`，浏览器完整套件独立执行，避免产物与端口冲突。前端 23 项单测、lint、typecheck、构建、契约检查及仓库 Go / Python 检查通过；外部服务集成因 Compose 未恢复而跳过。
- 完整浏览器套件共 69 项：68 项首轮通过；一条旧布局检查在异步资源行未渲染时读取 DOM 而失败，补充等待可见资源行后，与本轮修改相关的 12 项专项复测全部通过。所有 69 个不同用例均有通过记录，未删除或弱化原断言。
- `solutionbench-dev validate` 通过，OpenSpec 共 41 项通过；验收条件没有变更，只补充现有条件的代码与证据链接。
- 截图为实际渲染检查产物，保存在系统临时目录 `solutionbench-layout-focused-20261015`、`solutionbench-layout-final-e2e-20261015`，不作为设计稿放入产品。
- 可复现浏览器命令（在 `apps/web` 下，选择空闲端口）：`pnpm exec playwright test --workers=1 --trace off`；设置 `SB_VISUAL_AUDIT=1` 保存逐页截图。

## 服务恢复记录

首次恢复遇到 Docker containerd 镜像 blob 的 `input/output error`；Docker Desktop 随后因 `sailor-ingest.sock` 无法访问而退出，自动审批拒绝了清理该残留 socket 的命令。

用户随后要求完整重启，执行 `wsl --shutdown` 并重新启动 Docker Desktop 后引擎恢复。没有清理 socket、删除数据卷或重置 Docker 存储。

- 执行 `docker compose --env-file infra/.env.example -f infra/compose.yaml up -d --build --force-recreate --wait --wait-timeout 180`，退出码 0。
- API、Worker、runner-code、postgres、redis、minio、mock-provider、web 八个服务全部 running / healthy，保留既有数据卷。
- 5174 Vite 进程重新启动。8080 API、5173 容器 Web、5174 开发代理的 `/healthz` 均 HTTP 200；API 返回 database / artifacts 为 ok。
- 本地 Chromium 重新打开全部八个一级页面，均显示“数据已加载”，没有 API 离线提示或 pageerror。
- 本次恢复检查是真实 Compose 服务检查，无额外演示数据写入。此前完整仓库 verify 的外部集成跳过记录仍保留，不将此次只读健康检查描述为完整集成测试。

## 表头对齐跟进

- 在真实 5174 服务逐页检查八个一级页面，中英文、1440 / 1024 / 390px；七个目录共用 ResourceTable，修复一次覆盖所有目录。数据集详情的原有预览表格保留自身内边距。
- 使用 DOM Range 测量文字实际边界，并测量 checkbox-control；桌面上下可见留白约 10–13px，内容中心偏差小于 1px。手机保持隐藏表头，全部页面无外层横向溢出，无 pageerror。
- 新增四个双语桌面回归用例，逐页检查实际文字与复选框居中、上下留白和选择/取消全选。使用可见控件点击验证交互，不强制点击隐藏 input。
- 实际查看宽桌面方案模板、紧凑桌面评测模板、手机评测模板截图；临时截图及日志位于系统 TEMP 下 `solutionbench-header-*`，不生成设计稿。
- Docker Web 已单独重建并恢复 healthy；5173 实际渲染的表头为 `padding: 8px 12px`、`vertical-align: middle`，与 5174 一致。
- 本轮 `solutionbench-dev verify` 退出 0（`SOLUTIONBENCH_SKIP_E2E=true`，浏览器套件单独运行）：前端 23 项单测、lint、TypeScript、构建、OpenSpec 41 项和仓库检查通过。
- 完整浏览器套件 73 项中 72 项首轮通过；一项既有表单间距检查在动画中读取到 7.68px，补充等待稳定绘制后，四项表头与该表单专项共 5 项全部通过。所有 73 个不同用例均有通过记录，未弱化断言。日志：TEMP 下 `solutionbench-header-final-e2e.log`、`solutionbench-header-focused-final.log`、`solutionbench-header-verify.log`。
