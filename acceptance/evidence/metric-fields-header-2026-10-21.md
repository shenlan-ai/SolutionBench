# 指标公式顺序与标题加号验收

变更：`template-metric-field-management-v1`；标准：`ACC-TEMPLATE-METRIC-FIELDS-001@2`。

## 实现与范围

- 模板指标主编辑区和管理弹窗中，计算公式排在普通字段、扩展字段和异常处理方式之后；公式跨整行，其他字段保持桌面半行、窄屏单列。
- “管理指标字段”标题右侧紧邻32×32px加号，保留双语“添加字段”可访问名称；移除“选择配置字段 / 自定义字段”选择器与底部添加区。点击直接新增文本字段并聚焦名称。
- 保留内置字段保护、字段类型编辑、数值校验、独立草稿、取消与Escape、JSON往返、0/false、旧公式及旧无公式指标语义。计划编辑保持原布局。
- 沿用Animate UI Button、共享Input、HeroUI Modal/Select及Lucide；无新依赖、API或数据契约变更。
- 同步根 `design.md`、指标指南、工作台回归清单、OpenSpec及验收追踪；入口、SDK、部署和命令用法无变化。

## 自动检查

| 检查 | 结果 | 日志 |
| --- | --- | --- |
| 聚焦Playwright回归 | 12/12通过；中英 × 1440/960/620/375/320px共10项，另含数值/嵌套试算和旧无公式两项 | [E2E](metric-fields-header-e2e-final.log) |
| `solutionbench-dev typecheck` | 通过，Go编译、Pyright、TypeScript | [类型检查](metric-fields-header-typecheck.log) |
| `solutionbench-dev lint` | 通过，Go、Python与前端检查 | [Lint](metric-fields-header-lint.log) |
| `solutionbench-dev test`（`SOLUTIONBENCH_SKIP_E2E=true`） | Go race通过、Python 16/16、Web单元41/41；全量E2E未重跑，相关12项单独执行 | [测试](metric-fields-header-test.log) |
| `solutionbench-dev build` | Go与Web生产构建通过；保留已有bundle体积提示 | [构建](metric-fields-header-build.log) |
| 本变更OpenSpec strict校验 | 通过 | [OpenSpec](metric-fields-header-openspec.log) |
| `solutionbench-dev verify` | 未通过：validate阶段79通过、1失败；已有`cloud-service-templates-v1`缺少delta specs，未修改此无关变更或门禁 | [完整门禁](metric-fields-header-verify.log) |

首轮新增加号尺寸断言发现ghost按钮继承34px最小高度；已在组件范围内固定为32px，几何断言使用布局尺寸避开进场缩放。修复后12项完整通过。外部数据库、MinIO和API集成环境变量未配置，本次未验证这些外部集成。

## 浏览器复查

IAB实际入口：`http://127.0.0.1:5173/evaluation-templates/classification-evaluation%403`。检查1440×1000、960×900、320×900；观察弹窗打开、加号新增、自动聚焦、Tab/Shift+Tab、空名称报错、取消和再次打开。未保存真实模板新版本。

- 标题、加号与关闭按钮不重叠，新增字段位于公式之前；手机单列及正文内部滚动正常，标题和底部动作可达，无页面或弹窗横向溢出。
- 新增名称自动聚焦，Tab到移除按钮，Shift+Tab返回名称；鼠标及错误后聚焦保持单一可见轮廓，无内层黑框或文字裁切。取消后新增内容消失。
- 中英文与reduced motion由上述回归覆盖。真实系统输入法、软键盘及视频录制未验证；本次未变更字体资源或主题。
- 临时验收页已关闭，viewport已恢复；用户原页面保留。

代表截图：

![桌面标题加号与公式置底](metric-fields-header-desktop.png)

![紧凑桌面](metric-fields-header-compact.png)

![手机单列](metric-fields-header-mobile.png)

![手机新字段自动聚焦](metric-fields-header-mobile-focus.png)

![空字段报错后的名称聚焦](metric-fields-header-error-focus.png)
