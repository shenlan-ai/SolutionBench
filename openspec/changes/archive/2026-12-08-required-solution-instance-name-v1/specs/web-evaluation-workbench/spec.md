## ADDED Requirements

### Requirement: Instance name is the first authoring field

Web SHALL 鍦ㄦ柟妗堟ā鏉胯�︽儏鐨勬湁鏁堝弬鏁板垪琛ㄤ腑棣栧厛灞曠ず蹇呭～鏂规�堝疄渚嬪悕绉帮紝鍦ㄦā鏉垮垱寤哄拰缂栬緫涓�鍥哄畾姝ゅ瓧娈碉紝骞跺湪鏂规�堝垱寤哄強缂栬緫琛ㄥ崟涓�灏嗘柟妗堝疄渚嬪悕绉颁綔涓虹��涓�杈撳叆瀛楁�点�備腑鑻辨枃銆丣SON 妯″紡涓庣Щ鍔ㄧ�� SHALL 浣跨敤鍚屼竴绾︽潫銆�

#### Scenario: Create or edit a template
- **WHEN** 鎵撳紑妯℃澘鍒涘缓銆佸�煎叆鎴栫紪杈戞祦绋�
- **THEN** name SHALL 浣滀负涓嶅彲鍒犻櫎鎴栭檷涓哄彲閫夌殑鍏�鍏遍�栧瓧娈典繚瀛�
- **AND** 妯℃澘鏄剧ず鍚嶇О SHALL 涓庢柟妗堝疄渚嬪悕绉板惈涔夋竻鏅板尯鍒�

#### Scenario: Create or edit a solution
- **WHEN** 鐢ㄦ埛鍒涘缓鎴栫紪杈戞柟妗�
- **THEN** 绗�涓�杈撳叆 SHALL 涓哄繀濉�鏂规�堝疄渚嬪悕绉帮紝缂栬緫 SHALL 棰勫～宸叉湁鍚嶇О
- **AND** 妯℃澘鍒囨崲 SHALL 淇濈暀宸茶緭鍏ュ悕绉�
- **AND** 瀹為檯鎻愪氦鍙傛暟鐨� name 鏃犳晥鏃� SHALL 闃绘�㈡彁浜ゅ苟鎻愪緵鏄庣‘鎻愮ず

#### Scenario: JSON parameters cannot bypass naming
- **WHEN** 鐢ㄦ埛浣跨敤 JSON 鍙傛暟瑕嗙洊鎴� JSON 缂栬緫妯″紡
- **THEN** Web SHALL 瀵瑰疄闄呮彁浜ょ殑 name 杩涜�岀浉鍚屾��鏌ワ紝涓嶈兘閫氳繃澶栭儴琛ㄥ崟涓�鐨勬湁鏁堝悕绉版帺鐩� JSON 涓�缂哄け鎴栨棤鏁堝悕绉�
