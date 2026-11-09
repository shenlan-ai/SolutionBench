# 全站内容折叠统一

变更：`unified-content-disclosure-v1`；验收：`ACC-CONTENT-DISCLOSURE-001@1`。

## 实现范围

全站14处原生业务折叠迁移至共享shadcn/Radix Accordion：资源标识、扩展参数、计划策略、指标阈值、嵌套配置、参数约束、高级参数、JSON、计算试算与运行计算明细。原方法/指标Accordion和HeroUI字段详情同步使用相同18px箭头、最低44px目标与可见焦点。标题20/18/16px，最低16px，保留默认状态和挂载草稿；通过冒泡揭示事件同步展开嵌套错误并聚焦。

## 检查记录

- 本变更OpenSpec strict校验通过。
- 业务源码审计：原生`details/summary`标签为0；受影响设计文档、入口与指南的本地相对链接均存在。
- 开发CLI typecheck、lint、build通过；build有既有大包提示。
- 开发CLI test通过Go测试、Python16项、Web44项；E2E单独执行。
- 原工作台参数定义、方案高级参数及详情10项Playwright回归通过。
- 最终样式下重跑全站设计规则和创建流程21项通过：中英、1440/960/620/375/320px，覆盖8个目录与六类资源编辑、按钮分步、帮助和标题。
- 最终8项专项在独立输出目录再次全通过，其中折叠专项6项：中英1440/960/320px；18px箭头、44px目标、16px摘要、ARIA关联、Enter/Space/Tab、快速开关、草稿与JSON错误聚焦、单一错误提示、取消零写入。测试编写期间修正了隐藏ARIA定位、英文大小写和创建抽屉的关闭入口；未删除原有覆盖。只读计算明细的中英桌面/手机长标题专项2项通过，验证长中英无空格名称换行、右侧箭头、键盘开关与页面无横向溢出。
- 真实IAB检查资源标识的鼠标、Enter/Space、编辑后收起重开；实际18px标题、18px箭头和46px高度，320px页面无横向溢出。截图保存在`.codex-artifacts/unified-disclosure/`。

- 真实IAB重载后复查JSON：无效草稿阻止关闭，聚焦原输入，相同解析错误只出现一次。字段列表实测44×44px、18px箭头、16px摘要；收起/空格重开保持公式位于字段之后。
- 开发CLI verify执行后停在既有`cloud-service-templates-v1`无delta spec：OpenSpec总计81通过、1失败；本变更strict再次通过。未修改无关变更或放宽门禁。
- 本轮没有执行完整Playwright套件或生产后端写入；真实浏览器复查均取消草稿。Go/Python测试中的外部集成跳过按工具原设置，不能视为实库验收。

## 本机视觉证据

`.codex-artifacts/unified-disclosure/`包含`resource-id-1440.png`、`resource-id-960.png`、`resource-id-320.png`、`metric-list-1440.png`与`json-error-1440.png`。Playwright桌面与320px reduced motion录像分别保留为`disclosure-desktop.webm`和`disclosure-mobile-reduced.webm`；桌面采样接触表记录标题收起、展开和焦点变化。录像包含启动空白时间，不能将其计为产品动画延迟。真实IAB交互与录像采样分别记录，没有据静态截图声称完整动画验收。截图与日志属于本机生成证据，不提交为版本资产。

最终日志：`.codex-artifacts/disclosure-final-{typecheck,lint,test,build,e2e}.log`、`disclosure-design-final-e2e.log`、`disclosure-existing-e2e.log`与`disclosure-verify.log`。相关浏览器用例合计39项（10+21+8），不重复计算复跑次数；前端与API健康检查均HTTP200。
