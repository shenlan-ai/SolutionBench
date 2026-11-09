# Context

工作台包含目录、表格、右侧 Drawer、分步编辑器和运行结果。现有样式经过多轮迭代，页面视觉已接近目标，但字号消费仍有大量局部值，且 `theme.css` 与 `styles.css` 对基础元素有不同层级的覆盖。排版改造必须先固定字体和语义 token，避免先改局部导致新的覆盖链。

# Decisions

## 字体角色

- `--font-ui`：`"Outfit Variable", "MiSans VF", "MiSans", "PingFang SC", "Microsoft YaHei UI", sans-serif`。Outfit 优先服务英文、拉丁字符和常规数字；MiSans 覆盖中文及中文标点；系统字体作为回退。
- `--font-mono`：`"IBM Plex Mono", "Cascadia Code", Consolas, "MiSans VF", "MiSans", monospace`。仅用于代码编辑器、JSON、快捷键和确需等宽对齐的技术值。
- MiSans 通过 `apps/web/index.html` 已有的官方分片 CSS 自托管加载，保留 `font-display: swap` 和 unicode-range，不复制或转码字体文件。

## 语义字号与行高

首项使用以下 token，后续页面只引用 token 或组件语义类：

| Token | 桌面值 | 用途 | 行高 |
|---|---:|---|---:|
| `--text-page-title` | 32px | 目录/工作台一级页标题 | 1.18 |
| `--text-section-title` | 20px | 主要业务区块标题 | 1.3 |
| `--text-subsection-title` | 18px | 子区块、方法或抽屉章节 | 1.35 |
| `--text-body` | 14px | 正文、表格主要文字、控件文字 | 1.5 |
| `--text-label` | 13px | 字段标签、导航、辅助控件 | 1.45 |
| `--text-helper` | 12px | 次级说明、时间、状态辅助信息 | 1.5 |
| `--text-code` | 13px | 代码和结构化技术值 | 1.55 |

窄视口只收敛标题和外围间距：`--text-page-title` 降为 24px，其余正文、标签和辅助信息不按屏幕等比例缩小。中文不使用负字距；英文标题也不添加负字距。

## 布局原则

- 页面以“页头 → 主动作/筛选 → 业务区块 → 目录/编辑内容”为单一左对齐阅读轴；页头与正文共享容器边缘。
- 桌面应用壳使用 200px 侧栏、52–64px 工具栏和 24–40px 工作区内边距；正文阅读宽度默认 `min(100%, 1200px)`，详情 Drawer 使用独立滚动正文。
- 一级区块间距 24–32px，组内 12–16px，同一行控件间距约 8px；用留白、表面和单层轻分隔表达层级，避免重复卡片边框。
- 表格优先使用共享 ResourceTable；列宽按内容分配，长文本换行或在内部滚动，不通过缩小字号解决拥挤。
- 组件库控件、Tooltip、Drawer、表格和搜索继续复用既有 HeroUI/Animate UI 封装。

## Alternatives

- 仅修改 `h1/h2/h3`：无法覆盖表格、Drawer、标签和 portal 内容，且会继续保留局部随机字号，放弃。
- 全站统一为单一 14px：会损失页头、区块和辅助信息的语义层级，放弃。
- 使用系统字体替代自托管 MiSans：中文换行和基线不稳定，且与现有字体资产冲突，放弃。
- 一次性重写全部页面 CSS：难以按 UI/UX 台账逐项审核和精确回退，放弃。

# Verification

- `pnpm --dir apps/web typecheck`
- `pnpm --dir apps/web lint`
- `pnpm --dir apps/web build`
- 页面运行后通过浏览器 Rendered Fonts/CDP 核验中文、英文和代码样本实际字体；检查 1440px、1280px 和窄桌面窗口的标题层级、长文案换行与焦点。
- 本项截图和恢复清单写入 `.codex-artifacts/uiux-review-20261023/17-typography-tokens/`，用户审核通过前不开始下一项布局改造。
