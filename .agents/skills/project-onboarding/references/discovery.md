# Project Discovery

## 扫描顺序

1. 根目录结构和仓库边界。
2. `README`、架构、产品和开发文档。
3. 包管理、运行时、构建、测试和代码质量配置。
4. 应用入口、路由、公开接口、数据模型和数据迁移。
5. CI/CD、环境、容器、部署和基础设施配置。
6. 现有 `AGENTS.md`、OpenSpec、Skills 和其他 Agent 指令。
7. Git 当前工作流分支、长期分支、worktree 当前 active change、delivery commit 状态、是否需要 repository genesis exception，以及各保护分支的 active OpenSpec changes。

只读取完成画像所需内容。不要为了显得完整而遍历无关的大型生成目录、依赖目录或二进制资产。

## 高置信信号

| 字段 | 常见来源 |
| --- | --- |
| 技术栈和命令 | `package.json`、`pyproject.toml`、`go.mod`、`Cargo.toml`、`pom.xml` |
| 前端端面候选 | 前端入口、路由、构建目标、移动端工程、Electron/Tauri、小程序和嵌入式 WebView 配置 |
| 前端设计系统 | 应用壳、主题文件、CSS/Design tokens、交互态色对、组件库、字体文件、图标库、Storybook、截图和代表性页面 |
| 前端动效系统 | 页面/路由转场、壳层切换、浮层、列表重排、详情展开、加载交接、Tabs、提交、Toast、拖动、时长/easing、动画引擎、reduced motion 和性能工具 |
| 后端边界 | API 路由、服务入口、队列、CLI、数据库 schema |
| 数据和迁移 | ORM、SQL、migration 目录、存储配置 |
| CI/CD | `.github/workflows/`、`.gitlab-ci.yml`、Jenkinsfile、部署清单 |
| Change-Commit 与 main 发布 | 当前工作流分支、worktree active change、delivery commit trailer、`dev`/`test`/`main`、OpenSpec active changes、普通和 hotfix PR 来源、hotfix 到 dev/test 的同步路径、squash 设置、线性历史和保护配置 |
| 文档语言 | 现有文档和用户选择 |

单个弱信号不能成为 `observed`。例如只有一个 Dockerfile 不能证明生产环境绑定，只有 React 依赖也不能证明目标浏览器。框架或打包器只能产生端面候选，不能据此认定支持桌面、移动 Web、原生应用或特定设备；必须结合入口、构建产物、发布配置或用户回答确认。

前端设计合同优先从运行界面和源码交叉识别。依赖中存在组件库、字体或图标包不等于实际采用；必须追踪主题 Provider、公开组件 import、共享封装、全局样式和真实展开态。多个页面互相冲突时记录 `conflict`，不按最新文件静默覆盖。

动效也必须从真实运行界面和源码交叉识别。单看 CSS transition 或动画依赖不能证明 recipe 已覆盖；记录代表性页面前进/返回、浮层来源、列表增删排序、详情、加载、提交、Toast、面板伸缩、快速反向和 reduced motion。无法观察目标端面或性能时记录 `missing` 或 `blocked`，不按“已有动画库”推断完成。

整页文字和交互态颜色必须从真实渲染中识别：正文、次要文字、placeholder、帮助、错误、caption、标签、表头、元数据、disabled 和 readonly 的文字背景对都不能遗漏。交互组件还要覆盖 default、hover、focus、pressed、selected 和 pending，不能只抄默认主题变量。透明、渐变、opacity、filter 和混合效果记录其实际表面上下文或最差背景。

Git 分支名只能证明当前 checkout，不证明远端分支保护或 CI 门禁。OpenSpec active change 必须逐个检查相关分支；无法读取某个分支时记录 `blocked`，不得推断为零。

## 记录

每个识别值记录：

```markdown
| Field | Value | Status | Source | Confidence | Required |
| --- | --- | --- | --- | --- | --- |
```

- `Source` 使用项目相对路径。
- `Confidence` 使用 `high`、`medium` 或 `low`。
- 只有高置信且无冲突的值直接使用 `observed`。
- 中低置信值作为问题选项的背景，不直接进入项目宪法。

设计合同字段和状态仍使用同一记录格式。完整合同写入 `openspec/context/frontend-design.contract.yaml`，不在扫描阶段修改产品代码。

## 冲突

同一字段出现不同值时：

1. 保留所有来源。
2. 判断是环境差异、历史残留还是真正冲突。
3. 无法从上下文消除时设为 `conflict`。
4. 用选择题让用户决定，不按文件时间自动覆盖。

## 不修改原则

扫描阶段只读。需要修改 `.gitignore`、AGENTS、OpenSpec 或 Skill 时，应用合并协议，并向用户说明将写入的内容。
