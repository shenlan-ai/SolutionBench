# Proposal

## Why

表格化工作台在桌面端已经稳定，但窄屏审计仍发现表格容器超出视口、次级列被压成竖排、详情抽屉宽度不足，以及部分业务词没有跟随语言切换。中文页面还混有 `Task`、`Solution`、`Plan`、`Case` 和内置模板的英文说明，影响界面语义和双语一致性。

## What Changes

- 窄屏资源表格固定在页面容器内；表格只保留选择列和主字段，次级信息继续通过右侧抽屉查看。
- 620px 以下详情抽屉占满可用视口，并确保关闭控件具有明确的可见样式。
- 补齐静态界面和内置模板目录元数据的中英文映射；用户资源名称和用户填写内容保持原文。
- 语言切换按钮使用 `EN` / `ZH`，避免当前界面同时出现两种语言。
- Table、Checkbox 和 Drawer 继续使用 HeroUI；Button、Tabs、Tooltip 等继续使用 Animate UI。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 增加窄屏表格、全屏详情抽屉和完整静态文案双语约束。

## Impact

- `apps/web/src/components/resource-table.tsx`
- `apps/web/src/AppShell.tsx`
- `apps/web/src/i18n.tsx`
- `apps/web/src/pages/*`
- `apps/web/src/styles.css`
- Web 单元测试、语言检查脚本和截图证据。

不修改 Platform API、资源持久化格式或用户数据。

## Non-Goals

- 不自动翻译用户创建的资源名称、描述或自由文本。
- 不新增表格排序、分页或服务端批量接口。
- 不保留第二套移动端卡片列表。
