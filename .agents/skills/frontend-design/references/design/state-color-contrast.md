# 文字与交互态颜色对比度

用于整个界面的可见文字，以及按钮、图标按钮、导航、Tabs、菜单、选项、输入、开关、状态标签和其他会改变前景色或背景色的交互控件。默认态看起来可读，不能证明整页文字或其他交互状态可读。

## 强制合同

- 所有可见且承担阅读、操作、状态或辅助信息的文字至少 `4.5:1`。placeholder、帮助与错误提示、caption、表头与表格元数据、导航、标签、Toast、空态、disabled 和 readonly 都不豁免。
- 只有真实字号满足大号文字门槛时才可使用 `3:1`：至少 `24px` 常规字重，或至少 `18.66px` 粗体。不能为了套用较低阈值而把普通文字标明为大号文字。
- 每个实际交互状态必须同时定义前景角色和背景角色。前景包括文字、图标、spinner、边框指示和焦点环；背景包括控件自身及实际透出的父级表面。
- 只修改背景而不指定配套前景，或用一组前景应付多套明暗背景，属于设计缺陷。
- 背景是透明时，必须记录实际表面上下文，例如 `canvas`、`surface`、`selected` 或浮层表面；不能只写 `transparent` 后按白色推算。
- 悬停、按下、选中、禁用和加载态都沿用同一规则。任何状态切换后文字或图标不可辨认，均不得实现。
- 同一组件的变体类和页面局部 CSS 不能只覆盖背景、边框或 `opacity`。只要这些变化会影响文字或图标可见性，就必须使用完整状态色对。
- focus 环在控件实际静止背景和相邻表面上都必须可见；深色按钮不能继续使用与按钮近似同色的深色焦点环。
- pending spinner 跟随按钮当前 `color`，并在 default、hover、pressed 和 disabled 等可能组合状态下保持可见。
- 如果前景和背景都使用颜色过渡，端点通过仍不代表中间帧通过。必须检查过渡中点，不能出现文字或图标短暂融进背景的区间；无法保证时让前景立即切换、保持背景变化不跨越明暗反差，或取消该颜色过渡。
- disabled 和 readonly 也不能通过低到不可读的文字表达。可以降低强调，但可读文字仍至少 `4.5:1`；必要图标至少 `3:1`。
- 状态色不能成为唯一语义。已选、错误、危险和完成状态还必须使用文字、图标、边界、形状或其他非颜色线索。

## 对比阈值

| 内容 | 最低对比度 |
| --- | ---: |
| 所有可见常规文字，包括正文、次要文字、placeholder、帮助、错误、caption、标签、表头、元数据、disabled 和 readonly | `4.5:1` |
| 大号文字：至少 `24px` 常规字重，或至少 `18.66px` 粗体 | `3:1` |
| 必要图标、spinner、输入边界、选中指示和焦点环 | `3:1` |
| 纯装饰图形 | 无最低值，但不能伪装成必要指示 |

对比度按实际相邻背景计算。透明度、`opacity`、`filter`、`mix-blend-mode`、渐变、图片、伪元素、阴影和父级表面都必须计入，不能只看 token 名称或元素自身的 `background-color`。

只要真实截图中文字难以快速辨认，即使计算值处于门槛附近，也按失败处理。有效背景无法稳定确定时不得按白色或默认表面推算，必须修正设计或让验收保持 `blocked`。

## 状态色对

项目设计合同的 `color.interactive_states.families` 至少覆盖实际使用的组件族。每个适用状态记录：

```yaml
button-primary:
  default:
    foreground: on-action
    background: action
  hover:
    foreground: on-action-hover
    background: action-hover
  pressed:
    foreground: on-action-pressed
    background: action-pressed
  focus:
    foreground: on-action
    background: action
    indicator: focus-on-action
  disabled:
    foreground: on-action-disabled
    background: action-disabled
  pending:
    foreground: on-action
    background: action
```

`foreground` 和 `background` 使用合同 token 名或可追溯的主题变量。透明背景增加 `surface_context`。渐变或图像背景增加 `worst_case_background` 和验收取样位置；无法给出稳定最差背景时不能把合同标为 `ready`。

## 必须成对覆盖的控件

- Primary、Secondary、Tertiary、Destructive 和仅图标按钮。
- 导航项、Tabs、菜单项、工具栏动作和分页动作。
- 表格行、卡片选择、列表项和树节点。
- Checkbox、Radio、Switch、Slider 和分段控制。
- Input、Select、Combobox、DatePicker、搜索框及其清除和展开动作。
- 状态标签、提示横幅、Toast 和带底色的交互状态。
- disabled、readonly、loading 和权限受限的同类控件。

## Token 命名

优先按状态成对命名，避免单独维护一个“文字在多个背景上都可用”的伪通用 token：

```css
--action: #18181b;
--on-action: #ffffff;
--action-hover: #303035;
--on-action-hover: #ffffff;
--action-pressed: #0a0a0a;
--on-action-pressed: #ffffff;
--action-disabled: #e8e8e5;
--on-action-disabled: #62626b;
```

组件必须同时消费状态对：

```css
.button-primary {
  color: var(--on-action);
  background: var(--action);
}

.button-primary:hover {
  color: var(--on-action-hover);
  background: var(--action-hover);
}

.button-primary:active {
  color: var(--on-action-pressed);
  background: var(--action-pressed);
}
```

禁止只写 `background: var(--action-hover)` 而让前景继续继承一个未经验证的深色值。

## 组合状态

默认、hover、focus、pressed、selected、disabled 和 pending 可能在真实操作中重叠。实现和 Design Freeze 至少判断以下组合：

- hover + selected。
- focus + selected。
- hover + pending。
- focus + pending。
- hover + disabled，确认 disabled 规则确实压过 hover。
- pressed + focus。

组合状态可以复用基础状态对，但不能产生未定义的前景/背景组合。若组件库内部状态会覆盖颜色，需要在项目接入层修正，不能只在页面外层补 CSS。

## Design Freeze

每个 UI change 至少记录：

- 页面、表单、表格、导航、浮层、空态、错误、Toast 和辅助文案的文字角色与实际背景角色。
- placeholder、帮助、错误、caption、元数据、disabled 和 readonly 文字的有效背景与目标对比度。
- 实际交互组件族和对应状态色对。
- 文字按钮、图标 + 文字按钮和仅图标按钮的 default/hover/focus/pressed/pending/disabled 映射。
- 导航或 Tabs 的 hover/selected/focus 映射。
- 输入、选择器和菜单的 focus/selected/disabled 映射。
- Destructive 动作的 default/hover/pressed/disabled 映射。
- 透明背景的 surface context，以及渐变或图片背景的最差情况取色方式。
- 合同阈值和目标对比度；不能只写“足够对比”。

## 实现自检

至少实际观察：

1. 默认主按钮。
2. 主按钮悬停后的最终稳定态。
3. 主按钮按下态。
4. 菜单项或导航项 hover 与 selected。
5. 深色按钮上的键盘 focus 环。
6. Destructive 按钮 hover。
7. 文字按钮和图标按钮的 pending。
8. disabled 和 readonly 代表控件。
9. 页面正文、次要文字、placeholder、帮助、错误、表头、标签、Toast 和空态的代表文字。

不要只查看颜色 token 或默认截图。若状态需要过渡，同时检查开始、过渡中点和落定帧；按下等瞬时状态要在按键仍保持时观察。
