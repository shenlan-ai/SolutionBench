## ADDED Requirements

### Requirement: Consistent workbench spacing

宸ヤ綔鍙� SHALL 浠ョǔ瀹氬唴杈硅窛鍜岄�傚害澶栭儴闂磋窛鍖哄垎缁勪欢锛屽唴瀹� SHALL NOT 璐翠綇鍖哄潡杈圭紭鎴栧洜缃戞牸鎷変几浜х敓鏃犳剰涔夌殑澶у潡绌虹櫧銆�

#### Scenario: Inspect the overview
- **WHEN** 鐢ㄦ埛鎵撳紑鎬昏��
- **THEN** 瀹為獙閾捐矾銆佹渶杩戣�″垝涓庢渶杩戣繍琛� SHALL 鍦ㄥ�瑰櫒鍐呬繚鐣欐竻鏅扮殑涓婁笅宸﹀彸鍐呰竟璺�
- **AND** 涓昏�佸尯鍧椾箣闂� SHALL 閲囩敤 20鈥�24px 鐨勯棿璺�
- **AND** 鐩搁偦鍖哄潡 SHALL NOT 涓哄～婊¤�嗗彛鑰屾媺浼哥┖鐧�

#### Scenario: Inspect shared catalog sections
- **WHEN** 鐢ㄦ埛鏌ョ湅浠绘剰璧勬簮鐩�褰�
- **THEN** 鏍囬�樸�佺瓫閫夈�佽〃鏍兼垨绌烘�� SHALL 淇濇寔涓�鑷寸殑鍐呭�瑰�归綈杞村拰瀹瑰櫒鍐呰竟璺�
- **AND** 鍏变韩宸ュ叿鏍� SHALL 鍦ㄦ�岄潰浣跨敤绱у噾鐨勬按骞冲竷灞�

#### Scenario: Inspect a narrow viewport
- **WHEN** 宸ヤ綔鍙板湪 390px 鎴� 320px 瑙嗗彛鏄剧ず
- **THEN** 鍖哄潡 SHALL 淇濈暀鑷冲皯 16px 鐨勬í鍚戝唴杈硅窛
- **AND** 琛ㄦ牸銆佺瓫閫夈�佹爣棰樻搷浣滀笌鎶藉眽 SHALL 淇濇寔鍦ㄨ�嗗彛鍐�

#### Scenario: Inspect table headers across pages
- **WHEN** 鐢ㄦ埛鏌ョ湅浠绘剰鐩�褰曟垨璇︽儏涓�鐨勫叡浜�璧勬簮琛ㄦ牸
- **THEN** 琛ㄥご鏂囧瓧鍜屽叏閫夊�嶉�夋�� SHALL 鍨傜洿灞呬腑锛屽苟淇濈暀鑷冲皯 8px 鐨勪笂涓嬪唴瀹瑰唴杈硅窛
- **AND** 琛ㄥご SHALL 淇濇寔绱у噾楂樺害锛岄暱鏂囧瓧鎹㈣�屾椂鍏佽�歌嚜鐒跺�為珮
- **AND** 涓�鏂囥�佽嫳鏂囧強绱у噾妗岄潰 SHALL 浣跨敤涓�鑷寸殑瀵归綈鏂瑰紡锛屾墜鏈轰繚鐣欐棦鏈夐殣钘忚〃澶村強琛岄�夋嫨琛屼负

#### Scenario: Inspect details and creation
- **WHEN** 鐢ㄦ埛鎵撳紑璧勬簮璇︽儏鎴栧垱寤烘娊灞�
- **THEN** 鎶藉眽姝ｆ枃 SHALL 鏈夌ǔ瀹氬唴瀹瑰唴杈硅窛
- **AND** 鍏抽棴鎺т欢銆佹爣棰樺強浜や簰瀛楁�� SHALL NOT 閲嶅彔
- **AND** 璁″垝璇︽儏 SHALL 鍙�鏄剧ず涓�涓�璁″垝鏍囬�橈紝骞朵繚鐣欑増鏈�銆佷换鍔°�佺粦瀹氭暟閲忓拰鎵ц�屽姩浣�
- **AND** 鍚屾帓琛ㄥ崟杈撳叆 SHALL 椤堕儴瀵归綈锛屾寚鏍囦笅鎷� SHALL 淇濈暀鍙�瑙侀棿闅�

#### Scenario: Read dense catalogs and parameter references
- **WHEN** 鐢ㄦ埛鍦ㄥ�芥�岄潰銆佺揣鍑戞�岄潰鎴栨墜鏈洪槄璇荤洰褰曞強妯℃澘璇︽儏
- **THEN** 妯℃澘鍙傛暟寮曠敤 SHALL 姣忎釜鍙傛暟鍗犱竴琛岋紝鏈�璇�鍜岃�存槑鍏变韩绋冲畾鍒楄酱锛屾墜鏈烘姌鍙犱负鍗曞垪
- **AND** 绱у噾妗岄潰鐨勭煭绫诲瀷銆佺増鏈�涓庡弬鑰冭�佹眰 SHALL NOT 琚�鍚嶇О鍒楁尋鎴愰�愬瓧鎹㈣��
- **AND** 鐩�褰曡�� SHALL 浣跨敤閫傚害鐨勭粍鍐呯暀鐧斤紝淇濈暀鍚嶇О銆佸壇淇℃伅銆侀�夋嫨鍜岃�︽儏鍏ュ彛

#### Scenario: Inspect dataset import and narrow authoring controls
- **WHEN** 鐢ㄦ埛鎵撳紑鏁版嵁闆嗚�︽儏鎴栫獎灞忓垱寤鸿〃鍗�
- **THEN** 鏂囦欢銆佹牸寮忋�佷笂浼犳搷浣滀笌鐩搁偦瀛楁�电粍 SHALL 淇濈暀鍙�瑙侀棿闅斾笖涓嶇浉浜掗伄鎸�
- **AND** 瀛楁�电紪杈戝櫒鐨勮緭鍏ャ�佺被鍨嬨�佸繀濉�鍙婂垹闄ゅ姩浣� SHALL 鍏ㄩ儴浣嶄簬寮圭獥鍐呭�硅竟鐣屽唴
- **AND** 寮圭獥鏍囬�樿�存槑涓庨�栦釜姝ｆ枃鍖哄潡 SHALL 淇濈暀娓呮�氱殑灞傜骇闂磋窛锛岄暱鍐呭�瑰強搴曢儴鎿嶄綔浠嶅彲杈�
- **AND** 鏁版嵁闆嗙増鏈�鐨勫凡鐭ョ姸鎬侊紙鍖呭惈 `active`锛塖HALL 浣跨敤褰撳墠鐣岄潰璇�瑷�鐨勬爣绛�
- **AND** 宸蹭骇鐢熺殑鍙傛暟鏍￠獙閿欒�� SHALL 鍙�瑙侊紝涓嶈兘鍥犱富棰樼被鍚嶅啿绐佽�岄�忔槑鎴栧帇缂╀负闆堕珮搴�
- **AND** 涓�鏂� SHALL 瀹為檯鍔犺浇 MiSans 瀛楀舰锛岃嫳鏂囦繚鎸� Outfit锛屼唬鐮佷繚鎸� IBM Plex Mono锛屼笉鑳藉彧澹版槑瀛椾綋鍚嶇О
