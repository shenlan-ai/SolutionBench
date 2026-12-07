## ADDED Requirements

### Requirement: Metrics own their disclosure

璁″垝鍜岃瘎娴嬫ā鏉跨紪杈� SHALL 鐩存帴浣跨敤鎸囨爣鍚嶇О浣滀负灞曞紑鍏ュ彛锛孲HALL NOT 鍐嶅睍绀衡�滄寚鏍囪�＄畻閰嶇疆鈥濅腑闂寸洰褰曘�傛寚鏍囨爣棰樸�佸惎鐢ㄩ�夋嫨鍜屽府鍔� SHALL 鐙�绔嬩氦浜掞紝灞曞紑鍚庣洿鎺ョ紪杈戝叕寮忕瓑閰嶇疆銆�

#### Scenario: Expand a metric by its name
- **WHEN** 鐢ㄦ埛鐐瑰嚮鎸囨爣鍚嶇О鎴栫敤閿�鐩樻縺娲�
- **THEN** 璇ユ寚鏍囬厤缃� SHALL 灞曞紑鎴栨敹璧凤紝鏍囬�樹繚鎸佸彲杈ㄨ�や笖鑷冲皯44px楂�
- **AND** 鍕鹃�夊惎鐢ㄦ垨鎵撳紑甯�鍔� SHALL 涓嶈繛甯︽姌鍙狅紝鍋滅敤鍜岄噸鏂板惎鐢� SHALL 淇濈暀鍏�寮忎笌鎵╁睍鍊�

### Requirement: Independently collapsible evaluation methods

姣忎釜璁″垝璇勬祴鏂规硶 SHALL 鍙�浠ョ嫭绔嬫姌鍙狅紝鏀惰捣鍚� SHALL 鏄剧ず鍚嶇О銆佹ā鏉跨増鏈�鍜屽惎鐢ㄦ寚鏍囨暟閲忋�傛坊鍔犮�佸�嶅埗銆佹帓搴忓強绉婚櫎鑽夌�挎柟娉� SHALL 鍙�渚挎嵎鎿嶄綔锛屽�氫釜鏂规硶 SHALL 鍙�鍚屾椂灞曞紑銆�

#### Scenario: Reuse a configured method
- **WHEN** 鐢ㄦ埛澶嶅埗宸叉湁鏂规硶
- **THEN** 瀹屾暣鍙傛暟銆佹寚鏍囧強鎵╁睍瀛楁�� SHALL 褰㈡垚鐙�绔嬭崏绋垮壇鏈�锛屽悕绉� SHALL 鍞�涓�锛屽壇鏈� SHALL 鍦ㄥ師鏂规硶鍚庡睍寮�
- **AND** 淇�鏀瑰壇鏈� SHALL 涓嶆敼鍙樺師鏂规硶锛屾帓搴� SHALL 淇濇寔瀵瑰簲鎶樺彔鐘舵�佷笌鑽夌��

#### Scenario: Collapse without losing work
- **WHEN** 鐢ㄦ埛鎶樺彔鏂规硶鎴栨寚鏍囷紝鍐嶅睍寮�鎴栧線杩旇�″垝姝ラ�ゅ拰缂栬緫鏂瑰紡
- **THEN** 鏈夋晥閰嶇疆 SHALL 淇濈暀锛屾湭鎻愪氦鏃犳晥鏁板�� SHALL 闃绘�㈡姌鍙犲苟淇濇寔淇�姝ｅ叆鍙�
- **AND** 鎿嶄綔 SHALL 涓嶅啓鍏ヨ祫婧愩�佷笉鎵ц�岃瘎娴嬨�佷笉鏀瑰彉鍥哄畾浜旀�ョ洰褰�

### Requirement: Descending editor heading hierarchy

璇勬祴璁″垝缂栬緫 SHALL 浣跨敤娓呮櫚閫掑噺鐨勬�ラ�ゃ�佹柟娉曘�佹寚鏍囧拰瀛楁�靛瓧鍙凤紝鐩�褰曟爣棰� SHALL 涓嶅皬浜庡叾涓嬬骇姝ｆ枃銆傛墜鏈� SHALL 淇濇寔鍙�璇诲瓧鍙枫�佹帶浠跺彲杈句笌鏃犻〉闈㈡按骞虫孩鍑恒��

#### Scenario: Read a configured method
- **WHEN** 灞曞紑璇勬祴鏂规硶鍙婃寚鏍�
- **THEN** 姝ラ�ゆ爣棰� SHALL 澶т簬鏂规硶鏍囬�橈紝鏂规硶鏍囬�� SHALL 澶т簬鎸囨爣鏍囬�橈紝鎸囨爣鏍囬�� SHALL 澶т簬瀛楁�垫�ｆ枃
- **AND** 鎶樺彔鎺т欢 SHALL 浣跨敤姝ｇ‘鐨勬爣棰樿��涔夈�佸彲瑙侀敭鐩樼劍鐐瑰強灞曞紑鐘舵��
