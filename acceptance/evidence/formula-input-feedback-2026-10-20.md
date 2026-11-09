# 公式输入状态检查记录

日期：2026-10-20。变更：`formula-input-feedback-v1`。验收：`ACC-FORMULA-INPUT-FEEDBACK-001@1`。

## 实现范围

- 计划和评测模板复用的公式编辑器移除“插入字段”“插入函数”；保留直接输入、候选、快捷键和公式示例。
- 公式框右下角显示绿色圆圈勾或红色圆圈叉，现有 Radix Tooltip 提供悬停、聚焦与点击提示。等待与接口不可用显示中性圆圈。
- 沿用预览接口和后端编译规则，300ms 防抖；忽略旧定义响应。`invalid_calculation` 表示无效，`calculation_failed` 不被误判为语法错误。
- 修复全局 SVG 前景色覆盖，使图标实际继承状态色；正文底部预留空间。
- 指南、教程、开发清单与验收追踪同步更新，无持久化草稿、无计划保存或执行。

## 实际浏览器检查

在内置浏览器的已有分类计划“评测方法”步骤操作，使用真实页面与键盘，未运行自动化测试脚本。

| 操作 | 观察结果 |
| --- | --- |
| 查看原公式 `rate(equal([answer.label], [output.label]))` | 无两个插入按钮；绿色圆圈勾，Tooltip 为“公式语法有效” |
| 输入 `mean(` | 先进入中性检查状态，随后红叉，并保留具体 parser 错误；Tooltip 为“公式语法无效” |
| 输入 `count() / 0` | 编译通过后显示语法有效，运行计算异常不误报语法错误 |
| 输入 `mea`，Enter | 出现 `mean(value)` 候选并插入 `mean()` |
| 输入 `mean([record.lat`，Escape | 出现执行耗时字段候选；Escape 关闭候选，编辑抽屉保持打开 |
| 恢复原公式 | 中性状态随后恢复绿色；无旧错误残留 |
| Tab 到状态按钮 | 有可见焦点，Tooltip 提示可读 |
| 320×812 视口 | 页面 scrollWidth=320，公式换行，右下角状态可达，不遮住正文或缩放手柄 |
| 取消临时草稿再打开原计划 | 恢复原始公式，无未保存的临时修改；浏览器尺寸已恢复 |

实际读取 SVG 计算颜色：有效 `rgb(33, 110, 69)`，无效 `rgb(180, 35, 24)`。

截图：[有效状态](formula-input-valid-2026-10-20.jpg)、[无效状态](formula-input-invalid-2026-10-20.jpg)、[320px 状态提示](formula-input-mobile-2026-10-20.jpg)。

## 命令与范围限制

- `go run ./packages/dev/cmd/solutionbench-dev build`：通过，包含 Go build、TypeScript 编译及 Vite 构建；Vite 提示既有大 chunk。
- `go run ./packages/dev/cmd/solutionbench-dev lint`：通过，Go、Python 与前端静态检查无错误。
- `openspec validate formula-input-feedback-v1 --strict`：通过。
- 全库 `validate`：验收路径检查、794 个双语键和设计系统检查通过；OpenSpec 为 65 通过、1 失败。失败是既有 `cloud-service-templates-v1` 缺少 delta，本变更通过。未修改无关变更以绕过门禁。
- 本轮未新增或运行自动化测试，未执行包含测试的 `verify`，不表示完整发布门禁通过。
- 实际页面覆盖中文计划入口和320px窄屏；英文、新建入口、模板入口、输入法合成、服务断网、快速乱序响应及真实触屏设备未独立实测。共享组件、双语文案、取消标记和 Tooltip 接线经源码检查；鼠标悬停由现有 Radix Tooltip 提供，实际提示使用点击与键盘聚焦验证。

README 和文档首页已有公式指南与教程入口，本次未增加新入口，无需改动导航。
