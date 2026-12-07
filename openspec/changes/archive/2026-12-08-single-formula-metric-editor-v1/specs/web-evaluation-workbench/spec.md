## ADDED Requirements

### Requirement: One formula per metric
鎸囨爣缂栬緫 SHALL 榛樿�ょ洿鎺ユ樉绀哄畬鏁村叕寮忥紝涓嶈�佹眰瀛楁�电粦瀹氥�佸彉閲忓埆鍚嶆垨鐙�绔嬫眹鎬婚�夋嫨銆�

#### Scenario: Insert a field while typing
- **WHEN** 鐢ㄦ埛鍦ㄥ厜鏍囧�勮緭鍏ュ瓧娈靛悕绉般�佽矾寰勬垨 `[` 
- **THEN** 缂栬緫鍣� SHALL 鏄剧ず鍙�绛涢�夌殑涓氬姟瀛楁�靛�欓�夊強鏉ユ簮
- **AND** 榧犳爣鎴栨柟鍚戦敭涓� Enter SHALL 鍙�鏇挎崲鍏夋爣澶勭殑鐗囨�典笖淇濈暀鍏朵綑鍏�寮�
- **AND** Escape SHALL 鍏抽棴鍊欓�変笖涓嶅叧闂�鎶藉眽锛岃緭鍏ユ硶鍚堟垚 SHALL 涓嶆彁浜ゅ�欓��

#### Scenario: Discover functions
- **WHEN** 鐢ㄦ埛杈撳叆鍑芥暟鍚嶆垨鎵撳紑鎻掑叆鍏ュ彛
- **THEN** 缂栬緫鍣� SHALL 鏄剧ず鍑芥暟绛惧悕鍙婄敤閫旓紝鍏佽�哥户缁�杈撳叆杩愮畻绗︿笌鎷�鍙�
- **AND** 绀轰緥 SHALL 鍙�鏈夋樉寮忕偣鍑绘墠淇�鏀瑰叕寮�

#### Scenario: Write a function without leaving the formula
- **WHEN** 鐢ㄦ埛閫氳繃鍏ュ彛閫夋嫨鍑芥暟锛屾垨灏嗗厜鏍囩Щ鍏ュ嚱鏁板弬鏁�
- **THEN** 鍑芥暟鍏ュ彛 SHALL 鍙�灞曠ず鍑芥暟锛屽瓧娈靛叆鍙� SHALL 鍙�灞曠ず瀛楁��
- **AND** 缂栬緫鍣� SHALL 鍦ㄨ仛鐒︽椂鏄剧ず褰撳墠鍑芥暟鐢ㄩ�斿拰鍙傛暟浣嶇疆锛屾彃鍏ュ悗鍏夋爣 SHALL 浣嶄簬寰呭～鍐欑殑鍙傛暟鍐�
- **AND** 淇�鏀瑰叕寮忎腑閮ㄧ殑鍑芥暟鎴栧瓧娈� SHALL 鏇挎崲瀹屾暣鍚嶇О骞朵繚鐣欏凡鏈夋嫭鍙峰強鍏跺唴瀹�

#### Scenario: Preview and edit on narrow screen
- **WHEN** 鐢ㄦ埛鍒囨崲 JSON銆佷慨鏀瑰叕寮忔垨鍦� 320px 瀹藉害浣跨敤缂栬緫鍣�
- **THEN** 鑽夌�� SHALL 淇濈暀銆佹棫棰勮�� SHALL 澶辨晥銆佸�欓�� SHALL 淇濇寔鍦ㄦ娊灞夊唴
- **AND** 涓�鑻辨枃鍚嶇О銆侀敊璇�鍙婇敭鐩樼劍鐐� SHALL 鍙�璇诲彲杈�
