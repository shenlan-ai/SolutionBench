## ADDED Requirements

### Requirement: Coherent SaaS visual hierarchy
Web 宸ヤ綔鍙� SHALL 鍦ㄦ�昏�堛�佸叏閮ㄨ祫婧愮洰褰曘�佽�︽儏 Drawer 涓庡垱寤� Drawer 涓�浣跨敤缁熶竴銆佸厠鍒剁殑瑙嗚�夎��瑷�锛屽苟淇濈暀鐜版湁缁勪欢褰掑睘銆佽矾鐢辫�屼负銆佸瓧浣撱�佸弻璇�涓庡搷搴斿紡鍩虹嚎銆�

#### Scenario: Compare catalogs and details
- **WHEN** 鐢ㄦ埛鍦ㄨ祫婧愮洰褰曚箣闂村垏鎹㈠苟鎵撳紑璇︽儏
- **THEN** 瀵艰埅銆侀〉澶淬�佽祫婧愯〃闈�銆佹帶浠朵笌 Drawer 娈佃惤 SHALL 浣跨敤鐩稿悓鐨勫瓧浣撱�侀�滆壊涓庨棿璺濊�勮寖
- **AND** 瀵硅薄韬�浠戒笌涓绘搷浣� SHALL 淇濇寔娓呮櫚锛屼笉澧炲姞瑁呴グ鎬ф寚鏍囧崱鎴栧祵濂楅潰鏉块槾褰�

#### Scenario: Read a long Drawer
- **WHEN** 鐢ㄦ埛婊氬姩璇︽儏鎴栧垱寤� Drawer
- **THEN** 鏍囬�樹笌鍏抽棴鎺т欢 SHALL 浣嶄簬姝ｆ枃婊氬姩灞備箣澶�
- **AND** 琛ㄥ崟娈佃惤涓庢妧鏈�鍐呭�� SHALL 浣跨敤鍗曚竴銆佽交閲忕殑杈圭晫灞傜骇骞朵繚鎸佸彲璇�

#### Scenario: Read resolved Solution parameters
- **WHEN** 鐢ㄦ埛鏌ョ湅鍚�宸茶В鏋愬弬鏁扮殑 Solution 璇︽儏
- **THEN** 鍙傛暟鍚嶇О涓庡�� SHALL 鍦ㄦ�岄潰鎸変袱鍒楄�屽紡鎺掑垪锛屽湪绐勫睆鎸夊崟鍒楁帓鍒�
- **AND** 楂樼骇鍙傛暟鍒嗙粍 SHALL 鏈夋槑纭�鐨勬姌鍙犵��澶达紝灞曞紑鍚庢暟鍊� 0 SHALL 鍘熸牱鏄剧ず

### Requirement: Design reference is validated against working UI
瑙嗚�夋敼鐗� SHALL 淇濈暀宸叉煡鐪嬬殑璁捐�″弬鑰冨拰鐪熷疄鐣岄潰璇佹嵁锛涚敓鎴愭枃瀛楁垨妯℃嫙鏁版嵁 SHALL NOT 鏇夸唬瀹為檯浜у搧琛屼负銆傛寚瀹氬浘鍍忔湇鍔′笉鍙�鐢ㄦ椂 SHALL 鏄庣‘璁板綍鏈嶅姟閿欒��涓庢湰鍦拌�捐�＄�挎浛浠ｆ柟寮忥紝涓嶅緱澹扮О鐢熸垚鎴愬姛銆�

#### Scenario: Deliver the design refresh
- **WHEN** 楠岃瘉姝ゆ�¤�嗚�夋敼鐗�
- **THEN** 璇佹嵁 SHALL 璁板綍璇锋眰鐨勫浘鍍忔ā鍨嬨�佺敓鎴愭垚鍔熸椂鐨勫疄闄呭昂瀵告垨涓嶅彲鐢ㄧ姸鎬併�佽�捐�″彇鑸嶄笌鍙傝�冨浘鐨勪富瑕佸樊寮�
- **AND** 璇佹嵁 SHALL 鍖呭惈妗岄潰銆佺獎灞忎笌鍙岃��鐘舵�佺殑鐪熷疄娴忚�堝櫒鎴�鍥�
- **AND** 鍑�鎹� SHALL NOT 鍑虹幇鍦ㄤ粨搴撲骇鐗╂垨鐢熸垚鍏冩暟鎹�涓�
