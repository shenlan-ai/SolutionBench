# 视觉与动态参考研究

参考研究用于用户明确要求新视觉方向，或设计合同缺失且用户选择探索的情况。已有合同和可复用页面原型的普通功能开发不加载本文件，不借参考研究重新定义视觉方向。

研究结果只是候选证据。进入实现前必须写入项目设计合同或当前 change 的已批准例外，不能从参考图直接跳到代码。

## 检索

1. 确认没有适用的现有页面原型或用户明确要求探索，并写出搜索意图：产品题材 + 关键工作流 + `SaaS dashboard`、`admin`、`workspace`、`product UI` 或 `case study`。
2. 做 1-2 轮聚焦检索，选择 2-4 个真正相关的结果。
3. 实际打开并查看，不只读搜索摘要。记录 URL、产品/案例名称、题材和能确定的日期。
4. 只提炼可迁移决定：导航和内容比例、列表密度、标题与主动作关系、状态表达、空白与分割线、图像作用。不要复制品牌色、产品名、文案或完整结构。

优先产品官方公开页面、帮助文档、设计师可播放案例和组件官方演示。

## 动态案例

按当前场景搜索 `button morph`、`submit success interaction`、`shared layout`、`page transition`、`stagger reveal` 或 `onboarding celebration`。至少观看完整动作，包括触发、变化、落定和退出/重复操作。

可参考：

- [Rauno Craft](https://rauno.me/craft)
- [Animate UI](https://animate-ui.com/docs/components)
- [Motion examples](https://motion.dev/examples)
- [Motion-Primitives Morphing Popover](https://motion-primitives.com/docs/morphing-popover)
- [Magic UI Confetti](https://magicui.design/docs/components/confetti)

这些是研究入口，不自动进入组件白名单或授权付费源码。新增上游仍要满足 [组件体系](component-system.md) 的仓库门槛和许可要求。

## 图片边界

参考图是研究证据，不自动成为产品素材。只有业务需要封面、头像、文件预览或资产照片时才寻找素材。优先用户提供或明确许可的内容；不下载、重打包或声称拥有第三方截图版权。

## 记录

```text
来源：产品或案例名 - URL
看到：与当前题材直接相关的观察
播放：实际观看的动作与状态
迁移：本项目采用的布局、密度或动效分镜
不复制：品牌、文案、具体数据和页面结构
```

环境没有浏览器或检索能力时继续使用已有设计规范，并在交付说明中写明参考未验证，不虚构来源。
