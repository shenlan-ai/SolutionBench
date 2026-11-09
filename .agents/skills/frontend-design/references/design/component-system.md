# 组件体系

组件来源来自项目设计合同。已有项目沿用适用成熟组件体系；新项目或替换组件库属于 `L1` 决策，Agent 不能只凭偏好自行选择。

## 采用要求

- 先查库，再实现；有适用组件必须采用。覆盖 Button、Input、Textarea、Checkbox、Radio、Switch、Tabs、Table、Pagination、Badge、Avatar、Tooltip、Select/Combobox、DatePicker、Dialog/Drawer、Toast、Skeleton 和 Progress 等实际需要的控件。
- 先读取合同中的 `components.primary_library`、版本、主题接入和图标库。合同为空时加载 `$project-onboarding` 或报告 `blocked`，不临时安装第二套皮肤。
- 先接通主题、样式、Provider 和构建扫描配置，再使用公开 API、主题或插槽精修。
- 不要先手写基础 HTML，再承诺最后替换。package.json 有依赖但页面未使用，或只导入图标而通用控件全手写，不算采用。
- shadcn/ui、shadcn-vue、Animate UI 的 registry/source 分发组件算正式采用，必须保留来源。
- 页面网格、语义文本、业务数据、应用壳组合、产品特有视图和页面级动效可以由项目实现。
- 响应式隐藏只适用于辅助内容。必需控件若在窄端隐藏，必须改用合同冻结的 More filters、覆盖层或其他可达入口，并保留当前状态。
- 复合控件采用库组件后仍要检查其内部可操作手柄；Slider、RangeSlider 和颜色滑杆的每个手柄需要可区分名称。

允许的必要例外：库缺少适用能力、已有组件有明确兼容/无障碍问题、用户指定原生控件。交付记录必须说明组件、具体原因和采用方式。

组件库选择和底层可访问性在本文件处理；按钮层级、表格、工具栏、Dialog、Drawer 和反馈的具体组合读取 [组件配方](component-recipes.md)。

## 官方仓库门槛

新增采用的基础组件、动画和图标方案，其官方 GitHub 仓库必须严格超过 1000 stars。官方文档或包元数据应能指向仓库，所用版本必须对应。使用 GitHub CLI/API 或浏览器实际核验并记录日期、仓库、star 和版本。

以下为 2026-10-15 的核验快照，star 会变化，新增或切换上游时重新核验：

| 方案 | 官方仓库 | Stars |
|---|---|---:|
| HeroUI | [heroui-inc/heroui](https://github.com/heroui-inc/heroui) | 30,939 |
| shadcn/ui | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | 125,629 |
| Animate UI | [imskyleen/animate-ui](https://github.com/imskyleen/animate-ui) | 4,388 |
| shadcn-vue | [unovue/shadcn-vue](https://github.com/unovue/shadcn-vue) | 10,691 |
| PrimeVue 4.x | [primefaces/primevue](https://github.com/primefaces/primevue) | 14,445 |
| Motion | [motiondivision/motion](https://github.com/motiondivision/motion) | 34,135 |
| Motion for Vue | [motiondivision/motion-vue](https://github.com/motiondivision/motion-vue) | 2,217 |
| Lucide | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) | 25,027 |

无法核验时说明缺失，不把未核验仓库当作达标来源。

## React

| 方案 | 角色 | 选择依据 |
|---|---|---|
| HeroUI | 完整基础组件候选 | 需要较完整的表单、选择器和弹层默认设计 |
| shadcn/ui | 源码式基础组件候选 | 需要精确控制源码、黑白主题和密度 |
| Animate UI | 按需动画组件 | 页面需要的交互组件与 Motion 动效相符 |

通常选择一个主基础体系，按需加入 Animate UI。不要默认安装三者并混用样式。HeroUI v3 需要 React 19+ 与 Tailwind 4+，按实际版本文档实现。

## Vue

shadcn-vue 与 PrimeVue 4.x 按任务选择一个主库：

- shadcn-vue 适合源码可定制和黑白视觉精修。
- PrimeVue 适合复杂数据表、树、日期和业务表单；使用统一 token、unstyled 或 Tailwind 方案精修，不照搬默认彩色主题。

入场与交互动效优先使用 Motion for Vue 的 `motion-v`。动画引擎不替代基础组件库。

## 主题与图标

所有组件共享颜色、字体、字号、密度、圆角、阴影和 motion token。组件缺失时才补充另一套能力，不让产品同时出现几套皮肤。

功能图标统一使用合同中的单一图标库。`shenlan-neutral` 默认使用 Lucide：React 使用 `lucide-react`，Vue 使用 `@lucide/vue`。避免混入第二套线性图标、彩色图标和 emoji。仅添加实际使用的依赖，不假定用户拥有付费模板或 Pro 许可。

## 来源自检

从实际页面追踪通用控件的 import、共用封装和 registry 源码，确认库组件参与渲染。搜索业务源码中的原生 select、input、textarea、button、dialog 以及 alert/confirm/prompt，逐项判断是库内部实现、语义结构、合理例外还是绕过组件库。

打开下拉、日历、菜单和 Dialog/Drawer，确认触发器与展开内容主题一致。组件库内部使用原生标签合法，业务代码重复实现同名通用控件不合法。发现选择后修复根因并复查共用变体。
