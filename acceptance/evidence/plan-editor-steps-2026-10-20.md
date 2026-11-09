# 评测计划分步编辑检查记录

日期：2026-10-20。变更：`plan-editor-steps-v1`；验收项：`ACC-PLAN-EDITOR-STEPS-001@1`。

## 实现范围

已有计划编辑从滚动定位改为单步显示。现代结构为五步，历史候选方案结构为四步。顶部直接切换，底部上一步/下一步，末步另存修订；JSON 两步编辑完整配置。各业务段保持挂载，没有新增依赖、持久化草稿或备份。

组件沿用 Animate UI Button/Tabs、HeroUI Select/Drawer、shadcn Input。共享导航的非受控模式继续用于其他资源，未改变新建计划或后端执行。

## 实际浏览器操作

入口：`http://127.0.0.1:5173/plans/plan_4dabad26-62b7-484e-919b-d31c3994271c-formulas`，内置浏览器；检查中文界面。

| 场景 | 实际结果 |
| --- | --- |
| 第一部分 | 仅显示名称和版本，显示第 1/5 步，第一步上一步禁用 |
| 普通输入 Enter | 将版本临时改为 `3-revision-draft` 后 Enter，进入任务与数据，没有保存 |
| 上一步及顶部直达 | 返回后仍为临时版本；可直接进入参评方案、评测方法、执行设置，标题获得焦点 |
| 单步隔离 | DOM 读取显示非活动三个业务段高度均为 0，仅执行设置可见；各段仍挂载 |
| 数字校验 | 并发输入 `abc` 后点击评测方法，仍停在执行设置，显示有限数字错误并聚焦输入 |
| 草稿及 JSON 往返 | 修正并发为 2，切换步骤再进入 JSON，完整配置并发仍为 2；导航为两步，返回后恢复执行设置 |
| 无效 JSON | 输入 `{` 后返回可视化，保持 JSON 及原文并显示解析错误；修正后可返回 |
| 最终校验 | 清空名称后从末步保存，前端校验在发请求前阻止，定位基本信息并显示名称不能为空 |
| 资源选择 | 实际展开 HeroUI 任务选择器，选项和选中状态可见，Esc 收起并归还焦点 |
| 取消 | 上述临时草稿全部取消，详情并发仍为 1、版本仍为 3；未创建修订或执行计划 |
| 919×910 | 五步、当前内容和固定操作栏清楚，无页面横向溢出 |
| 375×812 | 实际视口已改变，导航两列换行，状态与取消一行、前后操作下一行 |
| 320×812 | 最后一步保存按钮完整可见；真实 Tab 从标题进入重复次数并滚动正文，焦点清楚。DOM `scrollWidth` 为 320，与视口相同 |
| 1440×1024 | 实际宽桌面，抽屉靠右、五步一行、字段双列、底部动作可达 |

截图：

- [基本信息](plan-editor-steps-basics-2026-10-20.jpg)
- [任务与数据及选择器焦点](plan-editor-steps-data-2026-10-20.jpg)
- [375px 分步布局](plan-editor-steps-mobile-2026-10-20.jpg)
- [320px 键盘聚焦](plan-editor-steps-mobile-focus-2026-10-20.jpg)
- [1440px 桌面](plan-editor-steps-desktop-2026-10-20.jpg)

## 命令检查

| 命令 | 结果 |
| --- | --- |
| `go run ./packages/dev/cmd/solutionbench-dev build` | 通过；Go build、TypeScript 与 Vite 构建完成。Vite 仍提示现有大 chunk |
| `go run ./packages/dev/cmd/solutionbench-dev lint` | 通过；Go vet、golangci-lint、Ruff、ESLint 无问题 |
| `go run ./packages/dev/cmd/solutionbench-dev typecheck` | 通过；Go 仅编译检查（`-run ^$`，无用例执行）、Pyright 与 TypeScript 完成 |
| `openspec validate plan-editor-steps-v1 --strict` | 通过 |
| 本次五篇指南/清单/证据的本地链接检查 | 24 个链接目标均存在 |
| `go run ./packages/dev/cmd/solutionbench-dev validate` | 验收文件和路径检查、797 个双语键、design-system 检查通过；全库 OpenSpec 为 64 通过、1 失败：已有 `cloud-service-templates-v1` 缺少 delta。本次变更通过；未修改无关变更 |

未新增或运行自动化测试。本轮开发指令要求只在用户请求时运行测试，故未运行包含测试的 `verify` 完整门禁，不能将上述检查表述为全量回归通过。

## 检查限制

已检查范围未见本次导航、面板和操作栏的布局缺陷。英文实机布局、真实中文输入法、reduced motion 播放、长步骤转场完整视频、真实保存成功/服务端失败/保存中锁定、历史四步计划未做实际浏览器检查；相关路径仅作源码检查。没有为检查保存额外计划、调用 OCR 或生成新的运行数据。
