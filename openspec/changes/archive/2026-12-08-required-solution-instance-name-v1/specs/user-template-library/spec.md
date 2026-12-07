## ADDED Requirements

### Requirement: Required solution instance name

绯荤粺 SHALL 灏� name 浣滀负鎵�鏈夋柟妗堟ā鏉跨殑鍏�鍏卞疄渚嬪寲鍙傛暟锛岀被鍨嬩负瀛楃�︿覆銆佸繀濉�銆佸熀纭�鍒嗙粍涓斾负绗�涓�椤癸紝鏃犻粯璁ゅ�笺�傛柊寤恒�佸�煎叆鎴栧彟瀛樻ā鏉� SHALL 琛ラ綈姝ゅ瓧娈靛拰 Manifest 鍚嶇О缁戝畾锛涘師濮嬪弬鏁扮粨鏋勬棤鏁堟垨閲嶅�� SHALL 鎷掔粷銆�

#### Scenario: Save a template without the common name parameter
- **WHEN** 鐢ㄦ埛鍒涘缓銆佸�煎叆鎴栫紪杈戝彟瀛樼己灏� name 鐨勬ā鏉�
- **THEN** 杩斿洖鐨勬柊妯℃澘 SHALL 灏嗗繀濉�瀛楃�︿覆 name 鏀惧湪棣栦綅锛屽苟灏� manifest.name 缁戝畾姝ゅ��
- **AND** 鍏朵粬鍙傛暟 SHALL 淇濇寔鍘熼『搴�

#### Scenario: Instantiate with an invalid name
- **WHEN** 浠讳竴鍒涘缓鏂规�堝叆鍙ｆ垨缂栬緫鍙﹀瓨鎻愪氦鐨� name 缂哄け銆乶ull銆佺┖涓层�佺函绌虹櫧鎴栭潪瀛楃�︿覆
- **THEN** 鏈嶅姟绔� SHALL 鎷掔粷骞惰繑鍥炴寚鏄� name 鐨勯敊璇�锛屼笉鍒涘缓鏂规��
- **AND** 鏃фā鏉跨殑榛樿�ゅ�� SHALL NOT 缁曡繃姝よ�勫垯

#### Scenario: Preserve published resources
- **WHEN** 宸插彂甯冩ā鏉跨敤浜庢湭鏉ュ疄渚嬪寲
- **THEN** 鍏�鍏卞悕绉拌�勫垯 SHALL 鐢熸晥锛屾柟妗堝悕绉般�丮anifest 鍚嶇О鍜屽弬鏁板揩鐓т腑鐨� name SHALL 涓�鑷�
- **AND** 宸插彂甯冩ā鏉垮師濮嬪畾涔夊拰 Hash銆佸凡鏈夋柟妗堛�佽�″垝鍜岃繍琛� SHALL 淇濇寔涓嶅彉
