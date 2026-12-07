## ADDED Requirements

### Requirement: Unified configuration editing surface

鍏ㄩ儴ConfigurationEditor浠ュ強鍙傛暟瀹氫箟銆佸瓧娈电粨鏋勪笓鐢ㄧ紪杈戝櫒 SHALL 灏嗙紪杈戞柟寮忛�夋嫨銆佹椿鍔ㄧ紪杈戝唴瀹瑰拰妯″紡鍒囨崲閿欒��鏀惧叆鍚屼竴杩炵画鍦嗚�掑�瑰櫒銆傛ā寮忔爮涓庢�ｆ枃 SHALL 鍏变韩闃呰�昏酱锛屼笉鍦ㄤ簩鑰呬箣闂存坊鍔犺В閲婂皬瀛椼�佸垎闅旀í绾挎垨鐙�绔嬫�ｆ枃姘旀场銆備笓鐢ㄧ紪杈戝櫒 SHALL 淇濈暀鍘熸湁鍒囨崲鏍￠獙涓庡彧璇荤郴缁熷弬鏁拌�勫垯銆�

#### Scenario: Switch visual and JSON editors
- **WHEN** 鐢ㄦ埛鍦ㄤ换涓�璧勬簮缂栬緫鍣ㄥ垏鎹㈠彲瑙嗗寲涓嶫SON
- **THEN** 妯″紡鏍忓強褰撳墠缂栬緫姝ｆ枃 SHALL 淇濇寔鍦ㄥ悓涓�澶栬竟鐣屽唴
- **AND** 鑽夌�裤�侀敊璇�銆乀ab/鏂瑰悜閿�/Home/End浠ュ強aria鍏宠仈 SHALL 淇濈暀
- **AND** 鏃犳晥JSON SHALL 淇濈暀骞堕樆姝㈣繑鍥炲彲瑙嗗寲

#### Scenario: Read a narrow editing surface
- **WHEN** 鐢ㄦ埛鍦�320px鎴栬嫳鏂囩晫闈�浣跨敤缂栬緫鍣�
- **THEN** 妯″紡鍏ュ彛 SHALL 鍙�瀹屾暣璁块棶锛屾�ｆ枃涓庡�栧�瑰櫒 SHALL 鏃犻〉闈㈡í鍚戞孩鍑�
- **AND** 鑱旀兂娴�灞傘�侀棶鍙峰拰閿�鐩樼劍鐐� SHALL 涓嶈��鍏卞悓杈圭晫瑁佸垏

### Requirement: Evaluation method editing hierarchy

璁″垝璇勬祴鏂规硶缂栬緫 SHALL 娓呮�氬尯鍒嗘柟娉曘�佹ā鏉垮弬鏁般�佽瘎娴嬫寚鏍囧強鍗曚釜鎸囨爣閰嶇疆銆傚崟椤规寚鏍囩殑鍚嶇О銆佸惎鐢ㄩ�夋嫨涓庡睍寮�鍏ュ彛 SHALL 缁勬垚鍚屼竴琛岋紝涓嶅湪鍚嶇О涓嬪啀澧炲姞鐙�绔嬬殑鍚岀骇閰嶇疆鏍忋��

#### Scenario: Configure a metric
- **WHEN** 鐢ㄦ埛灞曞紑涓�涓�鍚�鐢ㄧ殑鎸囨爣
- **THEN** 鍏�寮忋�佸紓甯稿�勭悊鍙婇槇鍊兼潈閲� SHALL 鐩存帴鏄剧ず鍦ㄨ�ユ寚鏍囪�屼笅
- **AND** 鎶樺彔鍚� SHALL 浠呬繚鐣欒嚦灏�44px楂樼殑鎸囨爣琛�
- **AND** Checkbox銆佸府鍔┿�佹姌鍙犳搷浣� SHALL 鐙�绔嬶紝涓嶅彂鐢熻繛甯﹀垏鎹�

#### Scenario: Preserve metric state
- **WHEN** 鐢ㄦ埛鍚�鐢�/绂佺敤鎸囨爣銆佸垏鎹㈣�″垝姝ラ�ゆ垨寰�杩旂紪杈戞ā寮�
- **THEN** 鍘熸湁鍚�鐢ㄩ厤缃�銆佸叕寮忓拰鏈�鐭ュ瓧娈� SHALL 鏃犳崯淇濈暀
- **AND** 璇曠畻鍙婂瓧娈佃仈鎯� SHALL 浣跨敤鍘熻�＄畻鎺ュ彛涓庡畨鍏ㄨ竟鐣�
