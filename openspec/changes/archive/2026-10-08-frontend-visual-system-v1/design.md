# Design

## Context

见 `proposal.md`。当前 Web 已具备完整的资源目录、表格、Drawer、双语和响应式行为，但 `styles.css` 以多轮覆盖维持纯黑白结果，视觉规范与行为规范混在一起。此次变更采用 `oil-ui` 的存量项目方法：保留有效结构和组件，先建立方向与 token，再从共享层修改。

## Goals / Non-Goals

**Goals:** 保留黑白简约和现有组件技术栈，建立可维护的颜色与排版系统，提高中文阅读、状态辨识和长期使用舒适度，同时不破坏现有路由、表格和抽屉行为。

**Non-Goals:** 不更换组件库、图标库、英文展示字体或代码字体；不重构业务数据流；不引入装饰性渐变、光晕、复杂插画或页面级独立视觉。

## Decisions

### 方向：Precision Lab Ledger

产品被定义为“精密实验台账”：以数据、证据和比较为核心，像长期使用的仪器面板。调性为安静、精致、中高密度、中等分量和庄重。颜色只强化层级和状态，不成为装饰。

### 视觉 token

采用石墨中性色、白色表面、钴蓝强调色和语义状态色。强调色预算控制在页面约 8%，状态色只用于状态徽标、进度和表单验证。普通文本不直接把颜色作为唯一状态提示。

| Token | Value | Usage |
| --- | --- | --- |
| `--ink` | `#17191c` | 主文字、标题、主要负责数据 |
| `--muted` | `#66707a` | 次要说明和元数据 |
| `--paper` | `#f7f8fa` | 页面背景 |
| `--surface` | `#ffffff` | 表格、抽屉、表单表面 |
| `--surface-subtle` | `#eef1f4` | 表头、分组和选中前的背景 |
| `--border` | `#d9dee4` | 普通边界和输入框 |
| `--border-strong` | `#292d31` | 重要结构边界 |
| `--accent` | `#2e5b9e` | 链接、焦点、选中、进度和活动导航 |
| `--accent-soft` | `#e7eef8` | 选中和强调表面 |
| `--success` | `#2f7d5a` | 成功、通过、完成 |
| `--warning` | `#a56a1a` | 运行中、警告、待确认 |
| `--danger` | `#c2473d` | 失败、冲突、破坏性动作 |

### 字体

英文字体保持不变：界面继续使用 `Outfit Variable`，代码和结构化数据继续使用 `IBM Plex Mono`。中文使用 `PingFang SC`、`Microsoft YaHei UI`、`Noto Sans CJK SC`、`Source Han Sans SC` 的系统回退栈，避免先引入大型自托管中文字体包。正文 14-16px、行高 1.6，标题行高约 1.3，不使用负字距。

### 线条、圆角和间距

间距使用 `4 / 8 / 12 / 16 / 24 / 32 / 48` 尺度。控件圆角 6px，面板和表格容器最多 8px。线条分强结构线、普通边界线和轻量辅助线，同一位置只保留一级线。页面通过留白、字重和表面层级建立结构，不依赖重复边框。

### 组件与动效

HeroUI 的 Table、Drawer、Checkbox、Select、SearchField 共享封装继续作为控件基线；Animate UI 继续负责 Button、Tabs、Tooltip、Progress 和 Motion 反馈；Lucide 继续作为唯一通用图标库。动效只用于状态变化：导航/按钮交互、目录行选中、Drawer 进入和进度变化，并继续遵守 `prefers-reduced-motion`。

### 规范拆分

纯黑白、禁止灰阶和禁止语义色的要求从 `frontend-regression-guardrails` 移除。新增 `frontend-visual-system` 管理视觉选择，现有 guardrails 只保留组件边界、路由、i18n、响应式、数据加载和无障碍行为。`web-evaluation-workbench` 只描述信息架构和业务流程。

## Risks / Trade-offs

- [颜色增加后出现视觉漂移] → 所有颜色进入 token；组件不接受任意十六进制值；状态同时保留文字或图标。
- [旧样式中的灰阶与新主题冲突] → 新主题作为最终样式层，集中覆盖导航、表面、表格、Drawer、表单和状态。
- [中文字体跨平台不一致] → 先使用高质量系统字体栈；只有确认跨平台一致性需求后再评估自托管字体。

## Migration Plan

无数据迁移。部署新的 Web 资源后视觉立即生效；回滚前端恢复旧视觉，不影响资源、计划、运行和评审数据。
