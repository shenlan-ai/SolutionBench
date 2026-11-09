## Context

现有 styles.css 与 theme.css 叠加了多轮视觉覆盖，包含全局清空颜色与背景的规则，导致组件层级难以维护。用户已明确要求放弃设计图工作流，直接改代码。

## Decisions

1. 服务于本地解决方案评测与选型：资源表格是工作核心，主动作创建或执行资源。
2. 浅灰应用画布、白色内容表面、炭黑主操作；通过排版和空间分组，保留无数据行分隔线基线。
3. 保留 Animate UI、HeroUI、Lucide、Motion，使用现有共享封装；不新增组件体系。
4. Outfit 负责英文与数字，MiSans 负责中文，IBM Plex Mono 负责代码；所有 portal 继承同一字体 token。
5. 桌面导航支持用户收起并保存偏好；手机使用导航覆盖层，支持 Escape、焦点返回和可达关闭入口。
6. 模块入场、首屏表格行错峰、现有数字与进度采用统一节奏；reduced motion 立即显示最终状态。筛选不重播整页。
7. 删除范围限定为当前 web-saas-design-refresh-v1 设计过程产物及专属证据 JSON；历史规格和业务证据保留。旧证据引用移除，必要工程规格与回归记录保留。不保存新的设计图片。
8. 侧栏保留 200px 展开宽度、72px 图标宽度和无分类标题的连续页签；桌面行高 36px、间距 2px。品牌与折叠按钮进入同一布局容器，图标模式按纵向排列品牌与展开入口，避免绝对定位重叠；选中项采用浅灰底和窄炭黑标记，导航文字与图标使用稳定对齐轴。仅桌面应用折叠隐藏规则，手机抽屉始终显示完整文字；图标页签复用 Animate UI hover/focus Tooltip。

## Verification

复查 1440、1024、390、320px 真实页面、双语、侧栏两种状态、详情与创建抽屉、筛选、键盘和 reduced motion。执行 OpenSpec strict validate 及开发 CLI verify，保留现有功能断言。

## 参考研究

- Vercel Geist — https://vercel.com/geist：观察到浅色工作区、清晰的操作层级和少量结构线；迁移为本地工作台的灰阶 token 与主次按钮关系。
- shadcn/ui Dashboard — https://ui.shadcn.com/examples/dashboard：观察到表格优先的信息密度、紧凑工具栏和右侧详情组合；迁移为资源目录与 HeroUI Drawer 的现有组合。
- Linear — https://linear.app：观察到稳定的侧栏图标轴、短分组标题和键盘友好的高密度行；迁移为可收起侧栏的间距与选中反馈。

仅迁移布局、密度和交互判断，不复制品牌、数据或页面结构；本次不下载或嵌入参考素材。
