# Spec Delta

## MODIFIED Requirements

### Requirement: Public workflow navigation

Web SHALL 鎻愪緵妯℃澘銆丏ataset銆乀ask銆丼olution銆丳lan 鍜� Run 璧勬簮鐩�褰曪紱鎵ц�屻�佹姤鍛婂拰璇勫�� SHALL 鍦ㄧ浉鍏� Plan/Run 缁撴灉涓�璁块棶銆�

#### Scenario: User opens navigation

- **WHEN** 娓叉煋瀵艰埅
- **THEN** Web SHALL NOT 鏄剧ず Provider銆丼tage Kit銆丷ubric銆侀�氱敤妯℃澘鎴栫嫭绔嬭瘎瀹″叆鍙�

#### Scenario: User follows the recommended workflow

- **WHEN** 瀹屾垚鎺ㄨ崘娴佺▼
- **THEN** Web SHALL 寮曞�� Dataset 鈫� Task 鈫� SolutionTemplate 鈫� Solution 鈫� EvaluationTemplate 鈫� Plan 鈫� 鎵ц�� 鈫� 缁撴灉

### Requirement: Guided evaluation workflow
Web SHALL 鎸夊叕寮�璧勬簮鐩�褰曞紩瀵肩敤鎴峰噯澶囨暟鎹�闆嗐�佸畾涔� Task 鏁版嵁濂戠害銆佸疄渚嬪寲 Solution銆侀厤缃� BenchmarkPlan銆佹墽琛屽苟瀹℃牳杩愯�岃瘉鎹�銆�

#### Scenario: 鐜�澧冪己灏戣祫婧�
- **WHEN** 褰撳墠鐩�褰曟病鏈� Task銆丼olution 鎴� BenchmarkPlan
- **THEN** Web SHALL 鏄剧ず璇ョ洰褰曞�瑰簲鐨勫垱寤哄叆鍙ｅ強鏈�鍦板寲绌烘��

#### Scenario: 鍒涘缓鍓嶇疆璧勬簮
- **WHEN** 鐢ㄦ埛鍒涘缓 Task銆丼olution 鎴� BenchmarkPlan
- **THEN** 瀵瑰簲鐩�褰� SHALL 鍒锋柊锛岃祫婧� SHALL 鍙�鐢ㄤ簬鍚庣画璁″垝鍒涘缓

#### Scenario: 澶嶇敤璧勬簮濮嬬粓鍙�璁块棶
- **WHEN** 鐢ㄦ埛鍒囨崲璧勬簮鐩�褰�
- **THEN** SolutionTemplate銆丒valuationTemplate 涓� Dataset SHALL 淇濇寔鐙�绔嬪叆鍙�

### Requirement: Two-level workspace navigation
Web SHALL 鎸夊�嶇敤璧勬簮銆佺敤鎴疯祫婧愪笌瀹為獙璧勬簮鍒嗙粍鎻愪緵鍏ㄥ眬鐩�褰曞�艰埅锛汿ask SHALL 浣滀负鐙�绔嬫暟鎹�濂戠害鐩�褰曪紝鎵�鏈夎祫婧愯�︽儏 SHALL 浣跨敤瀵瑰簲 URL 涓� Drawer銆傚�艰埅 SHALL 鍦ㄦ�岄潰鍜岀Щ鍔ㄧ��淇濇寔鍙�璇汇��

#### Scenario: 鐢ㄦ埛閫夋嫨 Task
- **WHEN** 鐢ㄦ埛鐐瑰嚮 Task 鐩�褰曚腑鐨勮祫婧�
- **THEN** Web SHALL 鎵撳紑璇� Task 鐨勮�︽儏 Drawer 骞跺啓鍏ヨ�︽儏 URL

#### Scenario: 鐢ㄦ埛杩斿洖鐩�褰�
- **WHEN** 鐢ㄦ埛鍏抽棴璧勬簮璇︽儏
- **THEN** Web SHALL 杩斿洖瀵瑰簲鐩�褰曪紝鍏ㄥ眬瀵艰埅 SHALL 淇濇寔鍙�鐢�

#### Scenario: 璋冩暣绐楀彛瀹藉害
- **WHEN** 妗岄潰绐楀彛瀹藉害鏀瑰彉鎴栬繘鍏ョЩ鍔ㄦ柇鐐�
- **THEN** 瀵艰埅 SHALL 閬垮厤妯�鍚戞粴鍔ㄣ�佹爣绛捐�佸垏鍜屾帶浠堕噸鍙�

### Requirement: Page-level information hierarchy
Web SHALL 鍏堝睍绀鸿祫婧愬悕绉般�佸綋鍓嶇姸鎬佷笌涓昏�佹搷浣滐紝鍐嶉�氳繃缁撴瀯鍖栧尯鍩熸垨娓愯繘灞曞紑鏄剧ず娆¤�侀厤缃�鍜屾妧鏈�缁嗚妭銆俆ask SHALL 鍙�瀹氫箟鏁版嵁濂戠害锛岃瘎娴嬩笌璇勫�� SHALL 閫氳繃璁″垝鍜岃繍琛岃瘉鎹�缁勭粐銆�

#### Scenario: 鎬昏�堜繚鎸佸彧璇�
- **WHEN** 鐢ㄦ埛鎵撳紑鎬昏��
- **THEN** Web SHALL 灞曠ず璧勬簮缁熻�′笌鏈�杩戞椿鍔�锛岃�︽儏鍏ュ彛 SHALL 鎸囧悜鍏蜂綋璧勬簮

#### Scenario: 鏌ョ湅 Task 瀹氫箟
- **WHEN** 鐢ㄦ埛鎵撳紑 Task 璇︽儏
- **THEN** Web SHALL 灞曠ず杈撳叆銆佽緭鍑恒�佸弬鑰冩暟鎹�銆佽祫浜� Schema 鍜屽叧鑱旇祫婧愶紝涓嶆坊鍔犺瘎娴嬬瓥鐣ョ紪杈�

#### Scenario: 瀵嗛泦鍒涘缓琛ㄥ崟
- **WHEN** 鐢ㄦ埛鍒涘缓 Solution銆丅enchmarkPlan銆丏ataset 鎴� Task
- **THEN** 鍙�閫夐珮绾у弬鏁� SHALL 浣跨敤娓愯繘灞曞紑锛屾彁浜ゆ搷浣� SHALL 淇濇寔鍙�鍙戠幇

#### Scenario: 绌鸿祫婧愮洰褰�
- **WHEN** 璁″垝銆佽繍琛屻�佺増鏈�鎴栬瘎瀹℃病鏈夋暟鎹�
- **THEN** 绌烘�� SHALL 绱у噾骞舵彁渚涢�傚綋鐨勫悗缁�鎿嶄綔鎴栬�存槑

#### Scenario: 璇勫�″睘浜庤繍琛岃瘉鎹�
- **WHEN** 鐢ㄦ埛鏌ョ湅鍖呭惈 human-review 鐨勮繍琛�
- **THEN** 缁撴灉鍖哄煙 SHALL 灞曠ず璇勫�¤繘搴︺�佸啿绐佸拰瑁佸喅锛屼笉寤虹珛鐙�绔� Task 璇勫�￠〉闈�

#### Scenario: 鏌ョ湅缁撴瀯鍖栫粨鏋�
- **WHEN** 鐢ㄦ埛妫�鏌ヨ緭鍑恒�乽sage銆佹垚鏈�鎴栦簨浠�
- **THEN** 甯歌�佸瓧娈� SHALL 缁撴瀯鍖栨樉绀猴紝閲嶅�嶄簨浠� SHALL 鍚堝苟锛屽師濮� JSON SHALL 鍙�杩涘叆閫傚綋鐨勬妧鏈�缁嗚妭鍖哄煙

#### Scenario: 妗岄潰涓庣Щ鍔ㄥ竷灞�
- **WHEN** 鐢ㄦ埛杩炵画璋冩暣绐楀彛瀹藉害
- **THEN** 鍒� SHALL 鎸夌‘瀹氱殑鏂�鐐规敹缂╋紝涓嶄骇鐢熼〉闈㈡í鍚戞孩鍑�

## REMOVED Requirements

### Requirement: Independent Task page responsibilities
**Reason**: 璧勬簮鐩�褰曞凡鏇夸唬 Task 浜岀骇宸ヤ綔鍖猴紝閲嶅�嶅悎鍚屼笌褰撳墠鍏�寮�娴佺▼鍐茬獊銆�
**Migration**: 浣跨敤鐙�绔� Task銆丼olution銆丳lan 鍜� Run 鐩�褰曪紝璇勫�′綅浜庤繍琛岃瘉鎹�銆�

### Requirement: Route-backed Task pages and compact context
**Reason**: Task 浜岀骇 URL 宸茬敱璧勬簮璇︽儏 URL 涓� Drawer 鏇夸唬銆�
**Migration**: 浣跨敤璧勬簮 ID 璇︽儏娣遍摼銆佹祻瑙堝櫒鍘嗗彶鍜屽叧闂�杩斿洖鐩�褰曘��

## ADDED Requirements

### Requirement: Web catalogs do not hide resources beyond the first page
璧勬簮鐩�褰� SHALL 璺熼殢 API 娓告爣鎴栦娇鐢ㄦ湇鍔＄��杩囨护锛涜�锋眰璧勬簮涓嶅湪褰撳墠鐩�褰曢〉鏃讹紝璇︽儏 SHALL 鎸� ID 鐙�绔嬪姞杞姐��

#### Scenario: Open an older Run
- **WHEN** 鐢ㄦ埛鎵撳紑涓嶅湪鐩�褰曠��涓�椤典腑鐨� Run 璇︽儏 URL
- **THEN** 璇︽儏 SHALL 鐙�绔嬪姞杞借�� Run

### Requirement: Terminal Run events invalidate dependent queries
Web SHALL 鍦ㄧ粓鎬佷簨浠跺悗鍒锋柊鍏ㄩ儴鍙�瑙� Run 璇佹嵁锛屽苟鍋滄�㈣疆璇㈠凡瀹屾垚鐨� Run銆�

#### Scenario: Terminal event arrives
- **WHEN** 鏀跺埌 `run.succeeded`銆乣run.failed` 鎴� `run.cancelled`
- **THEN** Run銆佺粨鏋溿�佹寚鏍囥�佽瘎瀹″拰 PlanExecution 鏌ヨ�� SHALL 澶辨晥鍒锋柊锛屾椿鍔ㄨ疆璇� SHALL 鍋滄��

### Requirement: Decision evidence is usable in the Web
Web SHALL 鍦ㄨ�″垝鎵ц�岃�︽儏灞曠ず鍊欓�夎祫鏍笺�佺害鏉熺悊鐢便�丳areto銆佹寚鏍囥�佺疆淇″尯闂淬�佹牱鏈�涓嶈冻鐘舵�佸拰鍏蜂綋 Run 璇佹嵁閾炬帴銆�

#### Scenario: 鐢ㄦ埛鏌ョ湅瀹屾垚鐨勬瘮杈�
- **WHEN** 璁″垝鎵ц�屽凡瀹屾垚骞跺瓨鍦ㄥ喅绛栨姤鍛�
- **THEN** 鐢ㄦ埛 SHALL 鍦ㄥ綋鍓嶈�︽儏涓�姣旇緝鍊欓�夊苟鏌ョ湅娣樻卑鐞嗙敱鍜屾潵婧愯繍琛�

#### Scenario: 绉诲姩绔�姣旇緝闀跨害鏉熺悊鐢�
- **WHEN** 鐢ㄦ埛鍦� 375px 鎴� 320px 瀹藉害鏌ョ湅涓�鑻辨枃鍐崇瓥鎶ュ憡
- **THEN** 鍊欓�夎祫鏍笺�佺害鏉熺悊鐢卞拰缃�淇″尯闂� SHALL 鍦ㄥ叡浜�琛ㄦ牸鎽樿�佸唴瀹屾暣鎹㈣�岋紝涓嶈��涓诲瓧娈电殑鍗曡�屾埅鏂�瑙勫垯瑁佸垏
