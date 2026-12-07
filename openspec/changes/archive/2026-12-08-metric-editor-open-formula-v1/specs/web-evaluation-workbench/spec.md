## ADDED Requirements

### Requirement: Metric presets are optional starting points

Web 鎸囨爣缂栬緫鍣� SHALL 鎶婂唴缃�璁＄畻瑙勫垯鏄庣‘鏍囪瘑涓哄彲閫夊揩鎹疯�勫垯锛屽苟璁╄嚜瀹氫箟鍏�寮忎笌鍏跺悓绾у彲杈俱�傚揩鎹疯�勫垯 SHALL 浠呭湪鐢ㄦ埛鏄惧紡閫夋嫨鏃跺～鍏� MetricCalculation锛涙墦寮�缂栬緫銆佸垏鎹㈣��瑷�鍜屽垏鎹㈠彲瑙嗗寲/JSON SHALL 淇濈暀宸叉湁琛ㄨ揪寮忋�佺粦瀹氥�佽仛鍚堛�佸垎姣嶅強鎵╁睍灞炴�с��

#### Scenario: Open a known rule

- **WHEN** 鐢ㄦ埛鎵撳紑鍙�绮剧‘璇嗗埆鐨勬寚鏍囧叕寮�
- **THEN** 缂栬緫鍣� SHALL 灞曠ず蹇�鎹疯�勫垯鍚嶇О銆佸�瑰簲瀛楁�靛拰绠�瑕佺畻娉曡�存槑
- **AND** SHALL 娓呮�氬睍绀鸿繘鍏ヨ嚜瀹氫箟鍏�寮忕殑鎿嶄綔锛屼笉鑳芥殫绀鸿�勫垯鍒楄〃绌峰敖鍙�鐢ㄨ�＄畻

#### Scenario: Open or select a custom formula

- **WHEN** 鐢ㄦ埛鎵撳紑鏈�璇嗗埆鍏�寮忥紝鎴栨樉寮忛�夋嫨鑷�瀹氫箟鍏�寮�
- **THEN** 琛ㄨ揪寮忋�佸彉閲忕粦瀹氥�佽仛鍚堝強闇�瑕佹椂鐨勫垎姣� SHALL 鐩存帴鍙�缂栬緫
- **AND** 浠呰繘鍏ヨ嚜瀹氫箟鐣岄潰 SHALL 涓嶆敼鍐欑幇鏈夎�＄畻
- **AND** 閫夋嫨鏌愪釜蹇�鎹疯�勫垯鍚� SHALL 鎵嶇敱璇ラ�勮�惧～鍏ュ叕寮�

### Requirement: Compact metric editing keeps capability boundaries clear

Web SHALL 浣跨敤绠�鐭�銆佸彲鎵�鎻忕殑瀛楁�垫爣棰樼粍缁囨寚鏍囪�勫垯銆佸瓧娈电粦瀹氥�佹眹鎬讳笌鏍蜂緥璇曠畻锛岄伩鍏嶄互澶氫釜闂�鍙ュ拰閲嶅�嶈�存槑鎵╁ぇ缂栬緫闈㈡澘銆傛牱渚嬭瘯绠� SHALL 淇濇寔榛樿�ゅ彲瑙侊紱涓嶆敼鍙橀�勮�� API銆佽崏绋垮強缂哄け鍊艰�屼负銆�

#### Scenario: Configure and preview on narrow screens

- **WHEN** 鐢ㄦ埛鍦ㄤ腑鑻辨枃 1440銆�960銆�375 鎴� 320px 缂栬緫鎸囨爣
- **THEN** 瑙勫垯銆佽嚜瀹氫箟鍏ュ彛銆佸瓧娈点�佹眹鎬诲拰璇曠畻 SHALL 鍙�杈句笖涓嶄骇鐢熼〉闈㈡í鍚戞孩鍑�
- **AND** 鐢ㄦ埛鑷�瀹氫箟琛ㄨ揪寮忔椂棰勮�鹃�夋嫨涓嶅簲閲嶅啓鎴栭檺鍒跺叾瑙勫垯
- **AND** 姹囨�诲強蹇呰�佸垎姣� SHALL 淇濇寔鍦ㄥ悓涓�鍖烘�碉紝鍑芥暟甯�鍔╀笌鍘熷�嬪瓧娈佃矾寰� SHALL 鍙�鎸夐渶灞曞紑

### Requirement: Metric help uses compact, accessible tooltips
鎸囨爣缂栬緫鍣� SHALL 灏嗚В閲婃�ц緟鍔╂枃妗堟斁鍏ョ浉閭荤殑闂�鍙峰浘鏍� Tooltip锛岄伩鍏嶉噸澶嶆樉绀哄ぇ閲忓皬瀛椼�傛瘡涓�鎻愮ず鍥炬爣 SHALL 鏄�鍙�閿�鐩樿仛鐒︾殑鎸夐挳骞舵彁渚涘彲璁块棶鍚嶇О锛涙彁绀� SHALL 鍙�鐢遍紶鏍囨偓鍋滀笌閿�鐩樼劍鐐规樉绀恒�傚瓧娈靛悕銆佸尯娈靛悕銆侀敊璇�銆佹牎楠屽拰璇曠畻缁撴灉 SHALL 淇濇寔鍙�瑙侊紝涓嶅緱鍙�鏀惧湪 Tooltip 涓�銆�

#### Scenario: Read formula help without visual clutter
- **WHEN** 鐢ㄦ埛娴忚�堟寚鏍囧叕寮忋�佸瓧娈电粦瀹氥�佹眹鎬绘垨鏍蜂緥璇曠畻
- **THEN** 鐩稿叧瑙ｉ噴 SHALL 閫氳繃鐩搁偦闂�鍙峰浘鏍囨寜闇�鏄剧ず
- **AND** 椤甸潰 SHALL 涓嶆寔缁�閾洪檲閲嶅�嶇殑杈呭姪灏忓瓧
- **AND** 鏍稿績瀛楁�靛拰鎿嶄綔浠嶅彲鐩存帴杈ㄨ��

#### Scenario: Access help without a mouse
- **WHEN** 鐢ㄦ埛浣跨敤閿�鐩樺�艰埅鍒伴棶鍙峰浘鏍�
- **THEN** Tooltip SHALL 鍦ㄧ劍鐐规椂鏄剧ず锛岃Е鍙戝櫒鏈夊彲璁块棶鍚嶇О涓斾繚鎸佹竻鏅扮劍鐐规牱寮�
- **AND** 绐勫睆涓�鎻愮ず鍐呭�� SHALL 鍦ㄨ�嗗彛鍐呭彲璇讳笖涓嶉�犳垚椤甸潰妯�鍚戞孩鍑�
