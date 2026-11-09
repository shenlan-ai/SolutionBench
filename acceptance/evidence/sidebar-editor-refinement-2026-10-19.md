# 右侧编辑抽屉优化验收

开始日期：2026-10-19；收尾：2026-10-20（Asia/Shanghai）。变更：`sidebar-editor-refinement-v1`。使用 `shenlan-frontend-skill` 与 `shenlan-frontend-qa`，由当前 Agent 实施与复查。

## 变更与范围

六类资源（任务、数据集、方案、计划、方案模板、评测模板）采用共享编辑阅读轴、保存后果提示、业务区块、长表单区块入口、可视化优先、高级内容折叠和固定底部动作。新建计划调整为抽屉内单列、摘要后独立固定操作。详情仍沿用原有共享组件和路由结构。

HeroUI Drawer/Select/Checkbox、现有 Animate UI Button/Tabs、shadcn Input/Textarea 与 Lucide 保持原来源，没有新增依赖。数据集名称和说明改为单列，说明输入区修正为常规字重、14px/1.6 行高；方案名称缺失显示已有业务翻译。高级区内无效字段会先展开父区域，再触发错误焦点。

没有更改 API、数据库、Docker 存储、资源历史版本或执行逻辑；没有执行外部 OCR 或模型请求。真实页面检查只操作本地草稿并取消。保存成功、409 失败、延迟请求及锁定由既有 Playwright 网络夹具验证，不代表对生产数据提交。

## 通过的检查

| 检查 | 结果与范围 |
| --- | --- |
| Web typecheck / build | 通过；构建仍提示已有大于 500kB 的 bundle |
| Web lint | 通过 |
| Web unit | 8 个文件、35 tests 通过；既有 PressResponder 警告仍存在 |
| i18n / design system | 791 个 key 完整映射；共享设计体系检查通过 |
| 本次 OpenSpec strict validate | 通过 |
| refined sidebar editors | 中英文 × 1440/960/620/375/320 共 10 项通过，每项遍历六类编辑器；覆盖区块、高级区展开、Tab/Shift+Tab、固定保存、无横溢、取消无写入及 Esc 关闭 |
| deep solution template parameter editing | 中英文 × 1440/960/375/320 共 8 项通过；默认值、嵌套结构、扩展字段、修订与数据无损断言保留 |
| required solution instance name | 中英文 × 1440/960/375/320 共 8 项通过；JSON/表单切换与空白名称校验 |
| unified drawer editing | 数据集/方案/计划/方案模板 × 中英文 × 1440/375/320 共 24 项通过；失败保留草稿、取消、pending 锁定、历史不改写 |
| 新建抽屉断点矩阵 | 六类 × 1440/960/768/620/480/375/320 通过（单个矩阵用例） |
| 其他相关 E2E | 固定动作层、窄屏指标选择器、复合焦点边界、真实字体与 portal 字体，共 4 项通过 |
| reduced-motion | 中英文 320px 的六类编辑器复查通过，并断言区块动画时长不超过 1ms |

以上 55 个不同 E2E 用例分批通过：第一次相关集合 53/54，旧指标行定位失败；按当前指标编辑结构更新定位并复查通过。随后 28 项（含真实字体、新字号下全部窄屏保存、10 项六类编辑）通过，再单独复查 2 项减少动效。没有宣称一次全量 E2E 通过。

测试更新只同步当前操作路径：对象/列表默认值进入 JSON 页签；方案编辑使用 JSON/可视化页签；Manifest 先展开高级区。计划夹具补齐已有数据版本详情和匹配方案修订，以继续测试真正的 409 保存失败；未弱化原有数据及锁定断言。

## 浏览器证据

入口 `http://127.0.0.1:5173`。内置浏览器检查真实 OCR 计划的编辑、业务下拉、手机固定操作、区块跳转，以及数据集长说明与复杂 Python 模板高级区。

- [桌面输入焦点](sidebar-editor-refinement-2026-10-19/plan-1440-focus.png)
- [桌面展开选择器](sidebar-editor-refinement-2026-10-19/plan-1440-select.png)
- [960px](sidebar-editor-refinement-2026-10-19/plan-960.png)、[620px](sidebar-editor-refinement-2026-10-19/plan-620.png)、[375px](sidebar-editor-refinement-2026-10-19/plan-375.png)、[320px](sidebar-editor-refinement-2026-10-19/plan-320.png)
- [数据集长说明键盘焦点](sidebar-editor-refinement-2026-10-19/dataset-1440-focus.png)
- [复杂模板高级区](sidebar-editor-refinement-2026-10-19/template-advanced.png)
- [最终计划编辑桌面效果](sidebar-editor-refinement-2026-10-19/plan-final-desktop.png)

截图按迭代时点保留，早期计划截图在最后输入字号统一前采集；最终字号与减少动效由最后一轮浏览器/E2E 复查。字体使用实际 Chromium font 渲染断言确认 MiSans VF、Outfit 与 IBM Plex Mono，而非仅检查 CSS 字体声明。

## 门禁限制与未验证项

`go run ./packages/dev/cmd/solutionbench-dev verify` 已运行：doctor 通过，validate 中 59 项通过、1 项失败。失败来自既有 `openspec/changes/cloud-service-templates-v1` 缺少 delta spec，verify 在此终止，后续全仓阶段未执行。本次 change 的验证通过；没有修改无关历史提案绕过门禁。

此前全量 E2E 因旧操作路径出现失败后停止，未将其报告为通过。本次交付只报告以上相关用例与实际截图范围。完整逐帧动效录像、所有业务抽屉内容组合和其他浏览器未全面验证；不能据此宣称全站全部验收通过。已观察编辑打开、区块跳转、页签/高级区操作及稳定画面，减少动效另有断言。

文档同步：README 入口、资源编辑指南、OCR 教程、Web 工作台开发参考、OpenSpec 与 acceptance registry/traceability。修改的 5 份 Markdown 文档本地文件链接检查通过，两份 acceptance YAML 解析通过。无需修改部署、API/CLI、Agent skill 或模型接入指南，因为协议与执行流程未变。
