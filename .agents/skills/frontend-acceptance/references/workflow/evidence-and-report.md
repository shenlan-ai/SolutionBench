# 证据与报告

原创证据保存在项目内：

```text
.evidence/<change>/<timestamp>/
  logs/
  screenshots/
  videos/
  environment.txt
```

`.evidence/` 必须位于项目 `.gitignore`。只创建实际需要的目录，工具包不自动删除原始证据。

## 证据要求

- `environment.txt`：操作系统、浏览器/壳/设备、版本、目标视口、DPI/缩放和测试账号范围。
- 截图：文件说明 Surface ID、页面、状态、视口和触发方式。
- 录屏：覆盖完整动作时标注动作、开始/结束和未验证限制。
- 日志：启动、构建、测试、控制台、网络或平台工具输出，记录退出码。
- DOM/computed style：帮助定位焦点、字体和布局问题，不替代截图与真实操作。同行字段另记录 label/control 的 `top`、`height`、`bottom` 与最大偏差。表单间距另记录 label 到控件、控件到反馈、字段到字段、组到组、最后一组到动作区和容器内缘的实际值、合同目标值与失败阈值。复合控件另记录 trigger、前导图标、文字 Range、尾随 chevron/清除控件、合同 `icon_to_text` 和长值省略结果。按钮另记录动作区/按钮/标签边界框、computed width、flex、align-self、pending 内容、`aria-busy`、disabled 状态、第二次触发后的调用数和恢复结果。应用壳工具控件记录归属区域、展开/收起边界框、基础样式来源和避让结果。
- 整页文字另记录页面/区域、文字角色、前景、实际有效背景、字号/字重、阈值、实际对比度和结论。必须覆盖正文、次要文字、placeholder、帮助、错误、caption、标签、表头、元数据、空态、Toast、浮层、disabled 和 readonly。
- 交互态颜色另记录组件族、变体、状态、触发方式、等待条件、前景、背景、祖先或伪元素背景、opacity/filter/blend mode、合成后的有效背景、合同阈值、实际对比度和结论。渐变或图片背景记录最差取样位置；无法确定有效背景时记录 `blocked`。
- 动效另记录 Surface、recipe、触发方式、起始/中段/结束帧、合同与实际 duration/easing、快速反向/取消/旧请求晚到结果、最终状态、焦点去向和证据。录屏或连续帧优先于静态图。
- 性能另记录目标设备、帧率、主转场最长长任务、掉帧比例、CLS、输入响应和采样工具/日志。数值超过合同预算时判失败；无法采样目标端面时判 `blocked`。
- reduced motion 另记录初始 media 设置、运行时切换、动画是否立即落定、完整内容/最终数字/焦点是否立即可用。

文件名说明场景和结果，例如：

```text
web-admin__settings__keyboard-focus__1440x900.png
desktop-win__dialog__error-focus__1280x720.png
mobile-ios__editor__soft-keyboard__390x844.mp4
```

敏感 token、cookie、密码、生产用户隐私和完整业务数据必须脱敏或排除。

## 报告

直接创建或追加当前 change 的 `verification.md`，使用项目模板。至少记录：

- 最新结果 `passed` / `failed` / `blocked`。
- 精确 change ID、feature 工作流分支、source branch、worktree active-change 数、同一分支已有归档 change 和 archive timing。
- 计划中的 delivery commit subject、唯一 `OpenSpec-Change:` trailer 和 archive path。
- 设计合同版本、Design Freeze、页面原型映射、组件库、motion profile/intensity/coverage、recipes、打断、性能、reduced motion 和已批准例外。
- 被测 revision、environment 和执行范围。
- 逐端覆盖表。
- Requirement/scenario 覆盖。
- 整页文字对比度覆盖表，至少包含页面/区域、文字角色、实际前景/背景、对比度、结果和证据。
- 交互态颜色覆盖表，至少包含组件族、状态、实际前景/背景、对比度、结果和证据。
- 动效覆盖表，至少包含 Surface、recipe、实际时长/easing、打断、最终状态、性能和证据。
- 失败或阻塞项及复现路径。
- 修复与复查 Attempt。
- 证据相对路径和用途。
- 是否可以建议合并。

最新 Attempt 决定当前结果，保留旧 Attempt。不能因为大部分项目通过而把缺失端面、合同漂移或关键状态写成 `passed`。

`passed` 只允许在当前 feature 工作流分支归档并创建唯一 delivery commit，不直接授权合并或晋级。该 commit 必须包含实现、归档、canonical specs、验证记录和唯一 `OpenSpec-Change:` trailer；一个分支可以包含多个归档 delivery commit。普通 feature 的完整 delivery commits 随 feature-to-`dev` PR 合入；hotfix 的 delivery commits 和归档随 squash PR 进入 `main`，发布后从同一 hotfix 分支直接同步 `test` 和 `dev`。普通 `dev -> test -> main` 不得修改 OpenSpec，`main` 聚合 commit 使用 `Included-OpenSpec-Changes:` 且不使用 `OpenSpec-Change:`。

## 表述边界

- “通过”只表示本次检查范围内满足，不保证所有未知浏览器和设备。
- 构建成功、自动扫描和控制台无错误不能替代视觉和交互观察。
- 无法操作真实失败、慢请求、软键盘或原生能力时明确未验证。
- 不把临时浏览器注入、截图补丁或模拟数据当成源码已修复或真实环境已通过。
