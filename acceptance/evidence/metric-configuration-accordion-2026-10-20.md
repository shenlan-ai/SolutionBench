# 指标配置折叠区检查

变更：`metric-configuration-accordion-v1`。准则：`ACC-METRIC-CONFIG-ACCORDION-001@1`。日期：2026-10-20。

## 实现

- 计划和模板的“指标计算配置”改用仓库已有 shadcn/Radix Accordion，复用 Lucide ChevronDown；不新增依赖。
- 整行浅灰44px标题、14px/600字重、18px右侧箭头；正文无包围卡片，内侧12px对齐标题文字，次动作保持32px。
- 首项初始展开，各项独立；forceMount保留子组件，关闭态display:none隔离焦点，开启态overflow:visible。
- 内容开启短暂淡入、箭头旋转，reduced motion CSS 禁用动效。

## 实际浏览器

内置浏览器连接本地平台，未保存或运行计划，未修改公式或异常策略。

- 鼠标点击、Enter/Space可以展开/收起，aria-expanded随状态更新。
- 标题栏实测44px，内部试算次按钮保持32px。键盘标题有连续圆角焦点，Tab进入帮助/试算；关闭后Tab跳到下一个指标的勾选项，不进入隐藏公式。
- 试算弹窗中填写 `positive` 后关闭，再收起/重开配置并重开试算，样例仍在。检查后恢复原来的空样例。
- Ctrl+Space打开现有公式联想，列表正常显示，Escape仅关闭建议；公式未改变。试算弹窗可以正常打开关闭并归还焦点。
- 检查发现上游Tailwind的独立rotate与本地transform叠加，造成展开箭头转两次；已局部清除独立rotate，复查关闭向下、展开向上。采到中间帧后检查最终opacity=1、transform为180度，未见残留透明内容。
- 1440px、960px和320px均无页面横向溢出。320px标题与箭头完整，整行44px目标可达；检查后恢复默认视口。
- 分类评测模板的同类入口实测44px，前两项可以同时展开。检查页已关闭，未保存模板。

## 检查与限制

- 开发 CLI build、lint 已通过；构建包含TypeScript检查。Vite保留既有大包体提示。
- 本变更OpenSpec strict校验通过。
- 开发 CLI validate 的翻译787项与设计系统检查通过；全库规格68通过、1失败，仍为既有 `cloud-service-templates-v1` 缺少delta，本轮未更改该变更。
- 不新增或运行自动化测试；本会话开发者限制禁止未请求的测试，包含测试的verify未执行。
- 本轮未完整复查英文、系统中文输入法、200%缩放与减少动态效果实际播放；截图/中间帧及落定检查不等同于完整视频流畅性验收。

## 截图

- [桌面展开与键盘焦点](metric-accordion-desktop-2026-10-20.jpg)
- [320px收起状态](metric-accordion-mobile-2026-10-20.jpg)
