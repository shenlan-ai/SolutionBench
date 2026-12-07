## ADDED Requirements

### Requirement: Editable resources open directly in a single editor drawer

Task銆丏ataset銆丼olutionTemplate銆丒valuationTemplate銆丼olution銆丅enchmarkPlan SHALL 鍦ㄧ洰褰曢�夋嫨銆佹�昏�堥摼鎺ュ拰鐩存帴璧勬簮URL涓�鐩存帴鎵撳紑棰勫～缂栬緫渚ф爮锛孲HALL NOT 瑕佹眰鍏堟墦寮�鍙�璇昏�︽儏鍐嶇偣鍑荤紪杈戙��

#### Scenario: Open an editable resource
- **WHEN** 鐢ㄦ埛鐐瑰嚮涓婅堪璧勬簮鎴栨墦寮�鍏禪RL
- **THEN** 鍚屼竴鍙充晶鏍� SHALL 榛樿�ゆ樉绀哄畬鏁撮�勫～缂栬緫琛ㄥ崟
- **AND** 璧勬簮閫夋嫨涓庢墦寮�鍔ㄤ綔 SHALL 淇濇寔涓嶅悓鐨勫彲璁块棶鍚嶇О
- **AND** 妯℃澘淇�璁�URL鍜屽埛鏂般�佸墠杩涖�佸悗閫� SHALL 淇濇寔姝ｇ‘璧勬簮

#### Scenario: Inspect related business data
- **WHEN** 鐢ㄦ埛鍦ㄤ晶鏍忓垏鎹㈠埌鏁版嵁鐗堟湰銆佸浐鍖栧揩鐓с�佸叧鑱旇祫婧愭垨鎵ц�岀粨鏋�
- **THEN** 鍐呭�� SHALL 淇濈暀鍦ㄥ悓涓�渚ф爮锛岀紪杈戣崏绋� SHALL 淇濇寔鎸傝浇骞跺湪杩斿洖鏃舵仮澶�
- **AND** 闅愯棌闈㈡澘 SHALL 涓嶈繘鍏ョ劍鐐归『搴�
- **AND** 宸蹭繚瀛樿�″垝鐨勬墽琛屽拰鎶ュ憡銆佹暟鎹�瀵煎叆鍙婃ā鏉垮�煎嚭 SHALL 浠嶅彲鎿嶄綔

#### Scenario: Cancel or save
- **WHEN** 鐢ㄦ埛鍙栨秷鎴栧叧闂�璧勬簮缂栬緫
- **THEN** 渚ф爮 SHALL 鍏抽棴骞惰繑鍥炵洰褰曚笖涓嶆彁浜よ崏绋�
- **WHEN** 鐢ㄦ埛鏄惧紡淇濆瓨
- **THEN** Dataset SHALL 鍘熷湴鏇存柊鍏冩暟鎹�锛屽叾浣欒祫婧� SHALL 娌跨敤鏃㈡湁鏂颁慨璁㈣��涔�
- **AND** 淇濆瓨缁撴灉 SHALL 缁х画浠ョ洿鎺ョ紪杈戞柟寮忓憟鐜�
- **AND** 淇濆瓨鏈熼棿 SHALL 绂佹�㈠叧闂�銆佸垏鎹㈤潰鏉垮拰鍒犻櫎锛岃繃鏈熷搷搴� SHALL 涓嶈�嗙洊鏂扮殑璺�鐢�

#### Scenario: Open read-only results
- **WHEN** 鐢ㄦ埛鎵撳紑Run銆佹姤鍛婃垨璇勫�＄粨鏋�
- **THEN** 绯荤粺 SHALL 淇濈暀宸叉湁鏌ョ湅鎴栬瘎瀹℃祦绋嬶紝SHALL NOT 寮曞叆閰嶇疆缂栬緫鎴栨柊鐨勪繚瀛樿�屼负
