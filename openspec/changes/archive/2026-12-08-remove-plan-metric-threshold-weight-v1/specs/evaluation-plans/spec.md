## MODIFIED Requirements

### Requirement: Public resource Plan composition

BenchmarkPlan SHALL 缁戝畾涓�涓� TaskRevision銆佷竴涓� DatasetVersion銆佷竴涓�鎴栧�氫釜涓嶅彲鍙� Solution revision銆丒valuationBinding 鍜屾墽琛屽弬鏁帮紱蹇�鐓� SHALL 鍖呭惈瑙ｆ瀽鍚庣殑妯℃澘銆佸弬鏁般�佹寚鏍囥�佸垏鐗囧拰绛栫暐銆傛寚鏍囩粦瀹氫笌瑙ｆ瀽鎸囨爣 SHALL NOT 鍖呭惈璁″垝绾� threshold銆亀eight 鎴� required锛岀粦瀹� SHALL NOT 瑕嗙洊妯℃澘鎸囨爣 direction銆�

#### Scenario: Plan captures the public workflow

- **WHEN** 鍒涘缓 BenchmarkPlan
- **THEN** 蹇�鐓� SHALL 淇濆瓨绮剧‘璧勬簮鐗堟湰銆佽В鏋� binding 鍜屾墽琛屽弬鏁�

#### Scenario: Referenced revision changes

- **WHEN** 鎵�寮曠敤璧勬簮鍚庣画浜х敓鏂扮増鏈�
- **THEN** 宸叉湁 Plan 蹇�鐓� SHALL 淇濇寔涓嶅彉

## ADDED Requirements

### Requirement: 鎸囨爣缁戝畾涓嶅寘鍚�鏈�鐢熸晥绾︽潫

绯荤粺 SHALL 浠庤�″垝鎸囨爣缁戝畾濂戠害鍜岃В鏋愭寚鏍囦腑绉婚櫎闃堝�笺�佹潈閲嶃�佸繀椤昏揪鏍囧瓧娈碉紝骞朵粠璁″垝缁戝畾绉婚櫎鏂瑰悜瑕嗙洊锛涙寚鏍囨柟鍚� SHALL 鏉ヨ嚜璇勬祴妯℃澘銆傛柊寤鸿�″垝鎺ュ彛 SHALL 鎷掔粷鎸囨爣缁戝畾涓�宸插垹闄ょ殑 threshold銆亀eight銆乺equired銆乨irection銆傜嫭绔� DecisionPolicy 鐨勬湁鏁堝瓧娈� SHALL 淇濇寔鍘熸湁琛屼负銆�

#### Scenario: 浣跨敤绮剧畝缁戝畾鍒涘缓璁″垝

- **WHEN** 鐢ㄦ埛鎻愪氦鎸囨爣鍚嶇О銆佸惎鐢ㄧ姸鎬佸拰妯℃澘鍙橀噺鏄犲皠
- **THEN** 绯荤粺 SHALL 鍒涘缓璁″垝骞舵寜妯℃澘鏂瑰悜瑙ｆ瀽锛屼笉鐢熸垚宸插垹闄ょ殑绾︽潫瀛楁��

#### Scenario: 鏃у�㈡埛绔�鎻愪氦宸插垹闄ゅ瓧娈�

- **WHEN** 鏂板缓璁″垝鐨� evaluation_bindings.metrics 鍚� threshold銆亀eight銆乺equired 鎴� direction
- **THEN** API SHALL 杩斿洖鏄庣‘杈撳叆閿欒��涓斾笉鍒涘缓璁″垝

#### Scenario: 鍔犺浇鍘嗗彶璁″垝

- **WHEN** 鍘嗗彶JSONB淇濆瓨浜嗗凡鍒犻櫎瀛楁��
- **THEN** 绯荤粺 SHALL 姝ｅ父璇诲彇鍘嗗彶璧勬簮涓斾笉鍐嶆毚闇茶繖浜涘瓧娈碉紝涓嶄慨鏀瑰師鏈夎繍琛屽拰閰嶇疆Hash
