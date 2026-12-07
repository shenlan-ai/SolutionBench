## ADDED Requirements

### Requirement: Compact aligned contextual help

Web涓�鍏变韩闂�鍙峰府鍔� SHALL 浣跨敤缁熶竴14px鍥炬爣鍜�24px鐐瑰嚮鐩�鏍囷紝鍦ㄦ爣棰樸�佸瓧娈点�佸尯鍧椼�佸弬鏁般�佸叕寮忎笌鏂囦欢鏍囩�句腑涓庣浉閭绘枃瀛楀瀭鐩村�归綈涓旂揣鍑戠浉閭汇�傞棶鍙� SHALL 涓嶉殢鏍囬�樺瓧鍙锋垨hover缂╂斁锛涘府鍔╀笌鍏宠仈Label銆侀摼鎺ャ�丆heckbox鍜屾姌鍙犺Е鍙戝櫒 SHALL 淇濇寔鐙�绔嬨��

#### Scenario: Adjacent labeled fields
- **WHEN** 涓�琛屽悓鏃舵樉绀哄甫甯�鍔╀笌涓嶅甫甯�鍔╃殑瀛楁��
- **THEN** 鏍囩�捐�� SHALL 浣跨敤涓�鑷撮珮搴�
- **AND** 闂�鍙� SHALL 涓庢爣绛惧瀭鐩村眳涓�锛岃緭鍏ユ帶浠堕《绔�淇濇寔瀵归綈
- **AND** 甯冨眬 SHALL 涓嶄緷璧栭棶鍙疯礋杈硅窛

#### Scenario: Help in different text contexts
- **WHEN** 鐢ㄦ埛鏌ョ湅鏍囬�樸�佸尯鍧椼�佸弬鏁般�佸叕寮忔垨鏂囦欢鏍囩�剧殑闂�鍙�
- **THEN** 姣忎釜鍥炬爣 SHALL 涓�14脳14px锛岀偣鍑荤洰鏍囦负24脳24px
- **AND** 鏅�閫氭枃瀛椾笌甯�鍔╃粍鍚堢殑甯冨眬闂磋窛 SHALL 涓�2px锛屽叾浠栨搷浣滅粍闂磋窛淇濇寔鐙�绔�
- **AND** 涓�鑻辨枃绐勫睆 SHALL 淇濈暀鏂囧瓧鎹㈣�屻�佸浘鏍囧昂瀵镐笖鏃犻〉闈㈡í鍚戞孩鍑�

#### Scenario: Operate the compact target
- **WHEN** 鐢ㄦ埛鎮�鍋溿�侀敭鐩樿仛鐒︺�佺偣鍑绘垨鎸塃scape鎿嶄綔甯�鍔�
- **THEN** 鐜版湁璇存槑娴�灞� SHALL 浠嶅彲鎵撳紑涓庡叧闂�涓旂劍鐐瑰彲瑙�
- **AND** 甯�鍔╂搷浣� SHALL 涓嶅垏鎹�Checkbox銆佷笉鎵撳紑鏂囦欢閫夋嫨銆佷笉鎻愪氦琛ㄥ崟鎴栧叧闂�鐖舵娊灞�
