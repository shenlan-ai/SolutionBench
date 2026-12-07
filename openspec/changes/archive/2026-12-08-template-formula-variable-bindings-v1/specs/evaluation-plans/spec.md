## ADDED Requirements

### Requirement: Plan binds template formula variables

璁″垝 SHALL 鍙�閰嶇疆妯℃澘鍙橀噺鍒� input銆乤nswer銆乷utput銆乸arams 鍜屽厑璁哥殑 record 瀛楁�电殑鏄犲皠锛屼笉鎻愪緵鍏�寮忕紪杈戙�傚彉閲忔槧灏� SHALL 鎸夋寚鏍囬殧绂伙紱鏂板彉閲忓紡妯℃澘 SHALL 鎷掔粷璁″垝鍏�寮忚�嗙洊銆傝В鏋愬悗鐨勫揩鐓� SHALL 鍥哄畾妯℃澘鍏�寮忋�佸彉閲忓拰瀹為檯鏄犲皠锛岃繍琛屼笌璇曠畻 SHALL 浣跨敤鐩稿悓璁＄畻鍣ㄣ��

#### Scenario: One template is reused across tasks

- **WHEN** 涓や釜璁″垝灏嗙浉鍚� prediction 鍙橀噺鍒嗗埆鏄犲皠鍒� output.label 鍜� output.category
- **THEN** 涓や釜璁″垝 SHALL 浣跨敤鐩稿悓妯℃澘鍏�寮忓苟鎸夊悇鑷�瀹為檯瀛楁�佃�＄畻

#### Scenario: Invalid mapping is rejected

- **WHEN** 鍚�鐢ㄧ殑鎸囨爣缂哄皯鍙橀噺鏄犲皠銆佸寘鍚�鏈�鐭ュ彉閲忋�侀潪娉曡矾寰勬垨浠诲姟鏈�澹版槑瀛楁��
- **THEN** 璁″垝淇濆瓨鎴栨墽琛屽墠 SHALL 鎷掔粷骞舵姤鍛婃寚鏍囧拰鍙橀噺閿欒��

#### Scenario: Disabled metric does not require mappings

- **WHEN** 鎸囨爣鏈�鍚�鐢�
- **THEN** 璇ユ寚鏍� SHALL 涓嶈�佹眰濉�鍐欐槧灏勶紝涔熶笉鍙備笌璁＄畻

#### Scenario: Legacy snapshots remain reproducible

- **WHEN** 璇诲彇鍘嗗彶 v1/v2 璁″垝鎴栬繍琛屽揩鐓�
- **THEN** 绯荤粺 SHALL 淇濇寔宸叉湁璁＄畻璇�涔夛紝鏃фā鏉垮湪鏂拌�″垝涓� SHALL 鎻愪緵鍘熷瓧娈典负榛樿�ゆ槧灏勪笖鍏佽�歌皟鏁�
