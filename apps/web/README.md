# Web 工作区

启动完整前后端或通过 Vite 运行最新源码，见 [安装与启动](../../docs/user-guide/installation.md)。用户操作见 [分类教程](../../docs/tutorials/first-text-classification.md)；界面或文案修改后同步更新教程及 [Web 工作台参考](../../docs/development/web-workbench.md)。

Web 使用 TypeScript、React、Vite、TanStack Router、TanStack Query、Tailwind、Radix 和 Animate UI registry 组件。

首屏直接进入资源总览。导航只公开 SolutionTemplate、EvaluationTemplate、Dataset、Task、Solution、BenchmarkPlan，以及 PlanExecution/Run/Results/Reviews 执行记录。

Animate UI 组件源码位于 `src/components/animate-ui/`，registry 配置见 `components.json`。按钮、导航提示、结果 Tabs、进度和数字反馈使用这些组件；动效遵循减少动态效果偏好，不使用持续背景动画。

工作台以黑、白、中性灰为主色，英文和标题使用 Outfit，代码使用 IBM Plex Mono，中文使用系统 CJK 栈。桌面为可折叠连续导航，窄屏为可关闭的导航面板；资源链路通向 BenchmarkPlan，运行证据保留独立视图。成功与失败只使用克制的语义状态色。

普通界面隐藏内部数据库 ID、Hash 和内部 Case ID，优先展示名称、版本、状态、时间和业务标识。
