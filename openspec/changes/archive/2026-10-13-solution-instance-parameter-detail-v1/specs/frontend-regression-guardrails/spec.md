# Spec Delta

## ADDED Requirements

### Requirement: Solution instance detail hierarchy

Solution 实例详情 SHALL 使用顶部身份摘要和 `参数` / `执行配置` 页签，并 SHALL 在桌面和移动端保持可读、可滚动且不暴露内部标识。Drawer SHALL 使用单一表面、留白和轻量层级，SHALL NOT 连续堆叠带边框说明区。

#### Scenario: Inspect parameters at narrow width

- **WHEN** Solution 详情在 375px 或 320px 视口渲染模板参数
- **THEN** parameter names and values SHALL remain readable without overlapping
- **AND** long JSON values SHALL scroll inside their editor instead of widening the page

#### Scenario: Inspect parameters on desktop

- **WHEN** Solution 详情在桌面视口渲染模板参数
- **THEN** parameters SHALL render as an unboxed label-value grid rather than cramped equal cards
- **AND** object and long string values SHALL stay inside their row
- **AND** the execution configuration SHALL live in its own tab without dominating the Drawer

#### Scenario: Switch language with a Solution drawer open

- **WHEN** 用户在 Solution 详情 Drawer 打开时切换语言
- **THEN** the route and open Drawer SHALL remain active
- **AND** static labels SHALL use the selected language
- **AND** template parameter names and values SHALL remain verbatim
