# 编辑容器与评测方法层级检查

日期：2026-10-20。变更：`cohesive-evaluation-editor-v1`。

## 范围与实现

- 使用 `shenlan-frontend-skill`，按 `shenlan-frontend-qa` 复查真实内置浏览器。
- 共享 ConfigurationEditor 将模式栏、表单/JSON、切换错误收进同一个圆角边界。覆盖 Task 契约、数据集信息、方案参数、计划配置、模板 Manifest、复杂参数默认值；模板参数专用切换也复用该边界。源码中未被调用的 SchemaFieldEditor 同步容器样式，未将其列为已实测入口。
- 计划隐藏重复的通用配置标题，方法以序号和名称定位，模板/名称并排；指标组下每项只有一行浅灰标题，名称/Checkbox与配置展开按钮独立。公式、异常处理及阈值权重在所属指标下。
- 保留现有 Animate UI Tabs/Button、Radix Accordion、HeroUI Select/Checkbox/Drawer/Dialog 和 Lucide；没有新增依赖或替换组件库。
- 修正旧 `body *` 透明背景规则覆盖新分组表面的问题；去掉模式正文首个参数的多余顶线；指标停用时保留挂载草稿、隐藏内容并禁用配置入口。

## 真实操作与结果

| 检查 | 结果 |
| --- | --- |
| 1440×1000、960×900、320×900计划方法编辑 | 容器连续；桌面相关字段并排，手机单列；320页面与视口宽度均320，容器clientWidth/scrollWidth均268；960页面宽度960 |
| 英文1280×720 | 方法/指标层级和静态文案正确，用户名称保留；模式项均32px高、等宽约113.8px |
| 可视化→JSON→可视化 | 公式草稿保留，计划导航在五步/两步间正确切换，返回原评测方法步骤 |
| JSON输入`{`，尝试返回表单 | 保留JSON及选中模式，容器内仅一个解析错误；修正后可返回 |
| 键盘Home与Tab | Home切回可视化且焦点回到对应页签，Tab进入表单首个可聚焦帮助入口 |
| 准确率公式追加`+ 0`后停用/重启 | 停用后配置按钮禁用、公式不可见，重启后表达式仍保留；没有保存 |
| 步骤4→5→4 | 修改后的公式仍在 |
| 公式输入`mean([` | 字段联想出现，未被共同容器裁切；聚焦轮廓连续，无重复内框 |
| 试算弹窗 | 输入答案/输出均`positive`，预览返回1，参与1题/错误0项；关闭焦点回到试算按钮 |
| 模板参数表单/JSON切换 | 二者同一圆角边界；只读系统name仍在JSON之外；首个参数顶线为0px |

只修改临时草稿，已取消；未保存资源、未创建计划、未运行评测、未调用外部评测服务。公式语法与试算调用本地原有接口。语言恢复中文，临时视口恢复默认。开发热更新曾造成旧页Provider错误，重载后恢复；最终用户页停留评测方法编辑。

## 截图

- [宽桌面](cohesive-editor-desktop-2026-10-20.jpg)
- [手机](cohesive-editor-mobile-2026-10-20.jpg)
- [JSON解析错误](cohesive-editor-json-error-2026-10-20.jpg)
- [模板参数JSON](cohesive-editor-parameters-2026-10-20.jpg)

截图为真实渲染的状态证据，不用来证明完整动画流畅性。

## 命令与限制

- `solutionbench-dev build`：通过（Go构建、TypeScript、Vite）；保留既有产物体积警告。
- `solutionbench-dev lint`：通过（Go、Ruff、Web ESLint）。
- `openspec validate cohesive-evaluation-editor-v1 --strict`：通过。
- `solutionbench-dev validate`：翻译和设计系统检查通过；OpenSpec全量73通过、1失败，失败为既有`cloud-service-templates-v1`没有delta specs。
- 按本轮上级约束不新增/运行自动化测试，`verify`包含测试，未执行；既有测试文件保持不变。没有放宽门禁。
- 已检查静态状态与切换落定画面；未录制/播放完整动态过程，未实测reduced motion与200%缩放、英文手机、慢请求/失败保存、跨浏览器字体实际回退。CSS保留原reduced motion规则；不据此宣称完整动态或全量回归通过。
- 本次文档更新覆盖资源编辑指南、公式指南、开发基线和验收追踪。API/CLI/部署与教程操作路径未改变，无对应示例或接口改动。

结论：上述实测范围内未发现未修复的视觉缺陷；完整回归门禁及完整动态验收未通过确认。
