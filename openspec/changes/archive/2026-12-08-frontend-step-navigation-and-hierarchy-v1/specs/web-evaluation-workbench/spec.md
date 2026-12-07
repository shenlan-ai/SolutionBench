## ADDED Requirements

### Requirement: All right-side editors use explicit step navigation

鎵�鏈夊�氶樁娈佃祫婧愭柊寤哄拰鍙充晶缂栬緫 SHALL 姣忔�℃樉绀轰竴涓�闃舵�碉紝閫氳繃鐩�褰曟寜閽�鍙婁笂涓�姝�/涓嬩竴姝ュ垏鎹�锛涙粴鍔� SHALL 浠呮粴鍔ㄥ綋鍓嶉樁娈碉紝涓嶅垏鎹㈤樁娈点�傛湯姝� SHALL 鎻愪緵鐪熷疄淇濆瓨锛屽崟闃舵�佃〃鍗� MAY 鐩存帴淇濆瓨銆�

#### Scenario: Switch stages while editing
- **WHEN** 鐢ㄦ埛鍦ㄥ叚绫昏祫婧愯〃鍗曚腑鍒囨崲闃舵��
- **THEN** 鑽夌�裤�佸�嶆潅瀛楁�点�丣SON涓庢ā寮� SHALL 淇濈暀锛岄殣钘忛樁娈� SHALL 涓嶈繘鍏ョ劍鐐规垨鍙�璁块棶鏍�
- **AND** 褰撳墠闃舵�垫牎楠屽け璐� SHALL 闃绘�㈠垏鎹㈠苟瀹氫綅鍙�瑙侀敊璇�锛屼繚瀛橀敊璇� SHALL 鏄剧ず瀵瑰簲闃舵��

#### Scenario: Operate on a narrow viewport
- **WHEN** 鐢ㄦ埛鍦�320px鎵嬫満鎴栦娇鐢ㄩ敭鐩樸�乺educed motion鎿嶄綔
- **THEN** 涓婁竴姝ャ�佷笅涓�姝ャ�佸叧闂�涓庢渶缁堜繚瀛� SHALL 鍙�杈撅紝闃舵�靛垏鎹㈠悗婊氬姩褰掗《骞惰仛鐒︽爣棰橈紝鏃犻〉闈㈡í鍚戞孩鍑�

### Requirement: Workbench headings express document hierarchy

鏁翠釜鍓嶇�� SHALL 浣跨敤璇�涔夋爣棰樺拰閫掑噺瀛楀彿琛ㄨ揪椤甸潰銆佸尯鍧椼�侀樁娈点�佹柟娉曚笌鎸囨爣灞傜骇锛屽ぇ閲忔枃鏈�鍜岄暱鍚嶇О SHALL 淇濇寔鍙�璇讳笖涓嶆尋鍗犳搷浣溿��

#### Scenario: Read long structured content
- **WHEN** 鐢ㄦ埛鏌ョ湅璇︽儏銆佺粨鏋溿�佽瘎瀹℃垨閰嶇疆涓�鐨勫ぇ閲忔枃鏈�
- **THEN** 楂樼骇鏍囬�樺瓧鍙� SHALL 澶т簬涓嬬骇锛屾�ｆ枃涓庝唬鐮� SHALL 淇濇寔鍚勮嚜闃呰�绘柟寮忥紝鎵嬫満 SHALL 淇濈暀灞傜骇

### Requirement: Explanations are attached contextual help

鏁翠釜鍓嶇��鐨勯潤鎬佽�存槑鍜岃В閲� SHALL 浣跨敤鎵�灞炴爣棰樸�佸瓧娈垫垨鍔ㄤ綔鏃佺殑鍏变韩闂�鍙凤紝涓嶄互甯搁┗灏忓瓧鍛堢幇锛涢棶鍙� SHALL 浣跨敤14px鍥炬爣銆�24px鐩�鏍囧拰2px鏍囩�鹃棿璺濄��

#### Scenario: Read contextual instructions
- **WHEN** 鐢ㄦ埛鎮�鍋溿�侀敭鐩樿仛鐒︽垨瑙﹀睆鐐瑰嚮闂�鍙�
- **THEN** 瑙ｉ噴 SHALL 鍙�璇讳笖娴�灞備笉琚�鎶藉眽瑁佸垏锛孍scape SHALL 鍏抽棴骞朵繚鐣欑埗缂栬緫鐘舵��
- **AND** 閿欒��銆佺姸鎬併�佹暟閲忋�佸悕绉般�佸弬鏁板拰缁撴灉 SHALL 缁х画鐩存帴鏄剧ず锛涚敤鎴疯�存槑鍘熸枃 SHALL 淇濈暀鍦ㄧ紪杈戝瓧娈典腑锛岀洰褰曞拰璇︽儏涓�鐨勮В閲婁娇鐢ㄩ棶鍙锋煡鐪�
