# 全站按钮分步、标题层级与问号验收

日期：2026-10-21。范围：`frontend-step-navigation-and-hierarchy-v1`，验收准则 `ACC-EDITOR-POLISH-002@2` 与 `ACC-FRONTEND-DESIGN-001@1`。

## 实现范围

全部资源新建/编辑复用共享阶段上下文，保留隐藏草稿，步骤按钮与上一步/下一步切换；单阶段数据集与导入上传直接操作。保留 Plan 修订分段 JSON、保存锁定和路由保护。全站语义标题使用递减字号，静态解释采用共享14px/24px/2px问号。设计入口为根 `design.md`。

## 验证结果

### 设计与交互

- `apps/web/e2e/design-rules.spec.ts`：21/21通过，中英各覆盖1440/960/620/375/320px，检查8个目录、6类资源编辑与5类多阶段创建；另检查长帮助滚动与Escape关闭。覆盖按钮前后/直接切换、滚动不切阶段、隐藏字段不可见、草稿往返、最终保存入口、取消零写入、标题字号、问号14/24px和长步骤文字换行。
- 全量开发CLI测试首次执行268项E2E，248通过、20失败。修复标题帮助初始焦点、迁移旧断言后定向复跑22项，20通过、2失败；最后2项继续修正定位并通过。新增的长帮助用例随最终21项设计回归通过。当前269个用例均有通过记录；这是全量运行加修复复测的组合证据，不宣称最终单次全量命令全绿。
- 原有断言保留实际意图：说明改为打开问号后检查原文；文件输入使用精确标签；隐藏参数直接检查值；分步表单先选对应阶段；目录副文案转为问号后继续检查实际数据、悬停对比度和背景。没有跳过测试或增大原有超时。
- 初始焦点调整至关闭按钮，防止自动展开标题帮助覆盖步骤；空白定位层不拦截点击，帮助正文仍可滚动。保留键盘、触屏及Escape关闭能力。

日志：[全量测试](frontend-step-hierarchy-tests.log)、[最终设计矩阵](frontend-step-hierarchy-design-final.log)、[焦点复测](frontend-step-hierarchy-focus.log)、[22项复测](frontend-step-hierarchy-rerun.log)、[最后2项](frontend-step-hierarchy-last-two.log)。

### 代码与规范

- 开发CLI测试中的Go race测试、Python16项通过；前端单元41项通过，最终重跑仍为41/41。
- 开发CLI lint通过；焦点修复后的前端lint再次通过。
- 本次OpenSpec变更严格校验通过。
- 最终开发CLI typecheck通过（Go、Python、Web）；最终前端构建通过，Vite保留既有的单包大于500kB提示。
- `solutionbench-dev verify`已执行，doctor通过，validate为79通过、1失败：已有的`cloud-service-templates-v1`缺少delta specs。本次变更有效；未修改无关变更或放宽门禁。完整verify未通过。
- CLI报告外部数据库、MinIO、API集成环境变量未配置，因此对应外部集成未执行；本次不将mock E2E视为真实后端写入验证。

日志：[最终单元测试](frontend-step-hierarchy-unit-final.log)、[开发CLI lint](frontend-step-hierarchy-lint.log)、[最终前端lint](frontend-step-hierarchy-web-lint-final.log)、[最终类型检查](frontend-step-hierarchy-typecheck-final.log)、[最终构建](frontend-step-hierarchy-build-final.log)、[严格OpenSpec](frontend-step-hierarchy-openspec-final.log)、[最终verify](frontend-step-hierarchy-verify-final.log)。

## 真实页面与截图

IAB实际操作总览及全部7个业务目录；在分类评测模板v3检查桌面与375px指标配置、全部11项默认展开、半行字段/整行公式、问号和固定步骤按钮；在实际Plan修订依次走过5个阶段，确认末步保存入口，取消未提交。320px运行结果检查用例h3=20px、输入/输出h4=18px与代码内部滚动，页面无横向溢出。

- [桌面指标配置](frontend-step-hierarchy-desktop.png)
- [手机指标配置](frontend-step-hierarchy-mobile.png)
- [计划末步](frontend-step-hierarchy-plan-final.png)
- [手机运行证据](frontend-step-hierarchy-results-mobile.png)
- [36张中英编辑截图](frontend-step-hierarchy-matrix/)，含320px英文计划长步骤换行复查。

真实浏览器只检查与取消编辑，未提交用户资源变更。临时视口恢复，临时QA页关闭，用户原页保留。

## 文档影响

新增根`design.md`并更新README、docs入口、前端视觉系统、工作台回归清单与编辑指南。修改文档和本证据的111个相对链接检查无缺失。未改变API/SDK、Runner、部署或数据协议，这些文档无需更改。
