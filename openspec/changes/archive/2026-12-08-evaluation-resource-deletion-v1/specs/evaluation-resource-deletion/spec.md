## Purpose

璁╃敤鎴峰彲浠ュ湪浜嗚В寮曠敤褰卞搷鍚庢槑纭�鍒犻櫎鍏�绫昏瘎娴嬮厤缃�锛岄伩鍏嶈��鎿嶄綔鍜岄潤榛樼牬鍧忚瘎娴嬭�″垝銆傚垹闄や繚鐣欐棦鏈夎繍琛屻�佺粨鏋溿�佺増鏈�鍏崇郴鍜屽�¤�¤瘉鎹�锛屽苟鍦ㄦ墍鏈夊叆鍙ｇ粺涓�闃绘�㈠凡鍒犻櫎閰嶇疆鐢ㄤ簬鏂扮殑鎵ц�屻��

## ADDED Requirements

### Requirement: Exact resource deletion preview
绯荤粺 SHALL 鏀�鎸� Dataset銆乀ask銆丼olution銆丅enchmarkPlan銆丼olutionTemplate銆丒valuationTemplate 鐨勫垹闄ら�勮�堬紝杩斿洖绮剧‘鐩�鏍囥�佸彈褰卞搷鐨勬湭鍒犻櫎璁″垝鍙婂師鍥犮�佸巻鍙蹭繚鐣欒�存槑鍜屽綋鍓嶅奖鍝嶆寚绾广�傛ā鏉� SHALL 浠� ID 涓� version 瀹氫綅锛屾暟鎹�闆� SHALL 瑕嗙洊鎵�灞炲叏閮ㄦ暟鎹�鐗堟湰銆�

#### Scenario: Trace indirect and exact-version references
- **WHEN** 鐢ㄦ埛鍒犻櫎琚�鏂规�堝紩鐢ㄧ殑妯℃澘鐗堟湰
- **THEN** 棰勮�� SHALL 鍒楀嚭閫氳繃杩欎簺鏂规�堝紩鐢ㄨ�ョ簿纭�鐗堟湰鐨勮�″垝锛屽寘鍚�鍚嶇О銆両D銆佺増鏈�鍜屽師鍥�
- **AND** 浣跨敤鍚� ID 鍏朵粬妯℃澘鐗堟湰鐨勮�″垝 SHALL 涓嶈��璇�鎶�

#### Scenario: Preview an unused resource
- **WHEN** 鐩�鏍囨湭琚�浠讳綍鏈�鍒犻櫎璁″垝寮曠敤
- **THEN** 棰勮�� SHALL 杩斿洖绌鸿�″垝闆嗗悎鍜岄浂鏁伴噺锛屽苟淇濈暀纭�璁ゆ�ラ��

### Requirement: Confirmed deletion is atomic and idempotent
绯荤粺 SHALL 浠呭湪鏄惧紡纭�璁ゅ強褰卞搷鎸囩汗浠嶆湁鏁堟椂鎻愪氦杞�鍒犻櫎锛屽苟涓庡�¤�″師瀛愪繚瀛橈紱鍚屼竴宸插畬鎴愯�锋眰閲嶈瘯 SHALL 杩斿洖鍘熷垹闄ょ粨鏋滀笖涓嶉噸澶嶅�¤�°��

#### Scenario: References change while confirmation is open
- **WHEN** 棰勮�堜箣鍚庢柊澧炴垨淇�鏀圭浉鍏宠�″垝锛屽啀浠ユ棫鎸囩汗鎻愪氦
- **THEN** 鏈嶅姟绔� SHALL 杩斿洖鍐茬獊涓斾笉鍒犻櫎锛涘�㈡埛绔� SHALL 鍒锋柊褰卞搷娓呭崟骞跺啀娆¤�㈤棶纭�璁�

#### Scenario: Missing confirmation or failed commit
- **WHEN** 璇锋眰缂哄皯纭�璁ゃ�佹寚绾归敊璇�鎴栨彁浜ゅけ璐�
- **THEN** 鐩�鏍囥�佽�″垝銆佸巻鍙插拰瀹¤�� SHALL 涓嶈��閮ㄥ垎淇�鏀�

### Requirement: Deletion preserves history and blocks new use
宸插垹闄ょ洰鏍� SHALL 浠庣洰褰曚笌鏂板缓閫夐」绉婚櫎锛屽師濮嬮厤缃�銆丏atasetVersion銆丆ase銆佽繍琛屻�佺粨鏋溿�佹姤鍛娿�丄rtifact 鍜屽�¤�� SHALL 淇濈暀銆傚彈褰卞搷璁″垝 SHALL 淇濇寔鍙�璇诲苟鏄剧ず涓嶅彲鎵ц�屽師鍥狅紱鏂板�炴柟妗堛�佽�″垝銆佸�煎叆銆佺洿鎺� Run 鍜岃嚜鍔ㄥ洖褰� SHALL 涓嶅緱浣跨敤宸插垹闄よ�佺礌銆�

#### Scenario: Delete an element with historical runs
- **WHEN** 鐢ㄦ埛纭�璁ゅ垹闄ゅ凡浜х敓杩愯�岀粨鏋滅殑瑕佺礌
- **THEN** 鍘嗗彶杩愯�屻�佹姤鍛娿�佺粨鏋滃拰閰嶇疆 Hash SHALL 涓嶅彉涓斿彲璇�
- **AND** 鏂版墽琛� SHALL 琚�鏈嶅姟绔�鎷掔粷锛屽凡鎺掗槦鎴栧紑濮嬬殑杩愯�� SHALL 缁х画浣跨敤鍘熷揩鐓�

#### Scenario: Delete a builtin template
- **WHEN** 鐢ㄦ埛鍒犻櫎涓�涓�鍐呯疆妯℃澘鐗堟湰骞堕噸鍚�鏈嶅姟
- **THEN** 璇ョ増鏈� SHALL 浠嶄粠娲诲姩鐩�褰曢殣钘忥紝鍏朵粬鐗堟湰涓庡巻鍙茶��缂� SHALL 淇濈暀

#### Scenario: Concurrent creation and deletion
- **WHEN** 鍒涘缓鏂板紩鐢ㄤ笌纭�璁ゅ垹闄ゅ悓鏃跺彂鐢�
- **THEN** 绯荤粺 SHALL 鎸夐『搴忔彁浜わ紝鏂板�炲紩鐢� SHALL 浣挎棫棰勮�堝け鏁堬紝鎴栧湪鍒犻櫎鍚庤��鎷掔粷
