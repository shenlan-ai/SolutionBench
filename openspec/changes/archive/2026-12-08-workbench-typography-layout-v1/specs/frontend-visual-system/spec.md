## ADDED Requirements

### Requirement: Semantic typography tokens

Web SHALL 浣跨敤鍏变韩瀛椾綋瑙掕壊鍜岃��涔夊瓧鍙� token 琛ㄨ揪椤甸潰灞傜骇锛涢〉闈㈠拰鍏变韩缁勪欢 SHALL NOT 閫氳繃闅忔満灞�閮ㄥ瓧鍙峰�兼敼鍙樺悓涓�璇�涔夎�掕壊銆�

#### Scenario: Render a bilingual workbench

- **WHEN** 椤甸潰鍚屾椂鍖呭惈涓�鏂囥�佽嫳鏂囥�佹暟瀛楀拰浠ｇ爜鍊�
- **THEN** 鑻辨枃涓庡父瑙勬暟瀛� SHALL 浣跨敤 Outfit Variable锛屼腑鏂� SHALL 浣跨敤鑷�鎵樼�� MiSans VF锛屼唬鐮佷笌纭�闇�绛夊�界殑鍊� SHALL 浣跨敤 IBM Plex Mono
- **AND** 椤甸潰鏍囬�樸�佸尯鍧楁爣棰樸�佹�ｆ枃銆佹爣绛俱�佽緟鍔╀俊鎭� SHALL 鎸夎��涔� token 淇濇寔鐖剁骇澶т簬瀛愮骇銆佺粨鏋勬枃瀛楅珮浜庤緟鍔╂枃瀛�
- **AND** 涓�鏂囦笌鑻辨枃 SHALL 涓嶄娇鐢ㄨ礋瀛楄窛锛屾�ｆ枃 SHALL 淇濇寔鍙�璇昏�岄珮

### Requirement: Stable SaaS reading axis

Web SHALL 浣跨敤椤靛ご銆佸伐鍏锋爮銆佷笟鍔″尯鍧楀拰鍐呭�硅〃闈㈠叡浜�鐨勫乏瀵归綈闃呰�昏酱锛涘竷灞�灞傜骇 SHALL 閫氳繃鍐呭�瑰�藉害銆侀棿璺濄�佽〃闈㈠拰鍗曞眰缁撴瀯绾胯〃杈俱��

#### Scenario: Read a primary catalog

- **WHEN** 鐢ㄦ埛鎵撳紑浠讳竴璧勬簮鐩�褰曟垨璇︽儏 Drawer
- **THEN** 椤垫爣棰樸�佽�存槑銆佷富鍔ㄤ綔銆佺瓫閫夈�佽〃鏍兼垨琛ㄥ崟 SHALL 淇濇寔娓呮�氱殑鐖跺瓙灞傜骇鍜岀粺涓�杈圭紭
- **AND** 闀挎枃妗� SHALL 鎹㈣�屾垨鍦ㄦ墍灞炲�瑰櫒鍐呴儴婊氬姩锛屼笉寰楅�氳繃缂╁皬姝ｆ枃闅愯棌鍐呭��
- **AND** 鐜版湁 HeroUI/Animate UI 鎺т欢銆佽〃鏍间紭鍏堢洰褰曘�佸彸渚� Drawer銆佸弻璇�鍜屾�岄潰鏀�鎸佸熀绾� SHALL 淇濇寔

### Requirement: Typography evidence

瀛椾綋涓庢帓鐗堝彉鏇� SHALL 鎻愪緵瀹為檯娴忚�堝櫒璇佹嵁锛岃�屼笉浠� computed `font-family` 澹版槑鍗曠嫭浣滀负鎴愬姛璇佹槑銆�

#### Scenario: Verify loaded fonts

- **WHEN** 瀛椾綋鎺掔増鍙樻洿鍑嗗�囧�℃牳
- **THEN** SHALL 妫�鏌ヤ腑鏂囥�佽嫳鏂囧拰浠ｇ爜鏍锋湰鐨� Rendered Fonts/CDP 缁撴灉銆侀暱鏂囨湰鎹㈣�屻�佹爣棰樺眰绾с�佺劍鐐瑰拰椤甸潰鏃犳í鍚戞孩鍑�
- **AND** SHALL 杩愯�� Web typecheck銆乴int銆乥uild 鍙婁笌鏈�椤圭浉鍏崇殑 Playwright 妫�鏌�
