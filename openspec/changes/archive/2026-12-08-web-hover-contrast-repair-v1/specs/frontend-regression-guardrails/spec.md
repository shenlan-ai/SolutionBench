## MODIFIED Requirements

### Requirement: Protected visual hierarchy and typography
The Web application SHALL preserve the workbench typography and line hierarchy defined by the current visual baseline.

#### Scenario: Render a primary page
- **WHEN** a primary page is rendered
- **THEN** the desktop page title SHALL be 32px and the mobile page title SHALL be 24px
- **AND** headings SHALL NOT use viewport-scaled font sizes or negative letter spacing
- **AND** normal and helper text SHALL meet at least a 4.5:1 contrast ratio

#### Scenario: Render a resource table
- **WHEN** a resource catalog is rendered
- **THEN** the page header and resource rows SHALL NOT use separator borders
- **AND** a structural section heading MAY use one horizontal rule
- **AND** rows SHALL remain distinguishable through alignment, spacing, and hover state

#### Scenario: Hover interactive content
- **WHEN** 鐢ㄦ埛鎮�鍋滃惎鐢ㄧ殑鎸夐挳銆侀摼鎺ャ�佽祫婧愯�屻�侀�夋嫨鍗°�侀〉绛俱�侀�夐」鎴栨娊灞夋搷浣�
- **THEN** 甯歌�勬爣绛俱�佽緟鍔╂枃瀛楀拰瀹為檯鍚庝唬鏂囨湰 SHALL 鍦ㄥ叾鍚堟垚鑳屾櫙涓婁繚鎸佽嚦灏� 4.5:1 瀵规瘮搴�
- **AND** 涓绘搷浣� SHALL 淇濇寔娣卞簳娴呭瓧锛屾�℃搷浣滃強璧勬簮琛� SHALL 淇濇寔娴呭簳娣卞瓧
- **AND** 閫変腑鍚庣殑鎮�鍋� SHALL 淇濈暀鍙�璇绘爣绛惧強閫夋嫨鎻愮ず
