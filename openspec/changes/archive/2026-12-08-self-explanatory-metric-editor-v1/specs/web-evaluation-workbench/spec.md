## ADDED Requirements

### Requirement: Self-explanatory metric authoring

鎸囨爣閰嶇疆 SHALL 鍦ㄧ晫闈㈠唴鍛堢幇涓氬姟鐩�鏍囥�佸瓧娈垫潵婧愩�佸�氶�樻眹鎬诲拰绀轰緥璇曠畻鐨勯『搴忥紝浣垮父瑙佹寚鏍囨棤闇�缂栧啓琛ㄨ揪寮忔垨鏌ラ槄鏂囨。銆傞珮绾ц〃杈惧紡 SHALL 淇濇寔鍙�杈俱��

#### Scenario: Open an existing calculation

- **WHEN** 鐢ㄦ埛鎵撳紑 OCR銆佸瓧娈电粺璁℃垨鎵ц�岀姸鎬佹寚鏍�
- **THEN** SHALL 鏍规嵁绮剧‘绠楁硶璇嗗埆灞曠ず涓氬姟鐩�鏍囥�佸�瑰簲璁＄畻鏂瑰紡鍙婂瓧娈甸�夋嫨锛屽苟鐩存帴瑙ｉ噴姹囨�诲惈涔�
- **AND** 鎵撳紑銆佸垏鎹㈣��瑷�鍜屽彲瑙嗗寲/JSON SHALL 涓嶄慨鏀瑰凡鏈夊叕寮忓強鎵╁睍灞炴��

#### Scenario: Try a demonstration

- **WHEN** 鐢ㄦ埛鐐瑰嚮濉�鍏ョず渚�
- **THEN** SHALL 灞曠ず鍙�缂栬緫涓旂�﹀悎澹版槑绫诲瀷鐨勬湰鍦版紨绀哄�硷紝涓嶄慨鏀瑰叕寮忋�佷笉璋冪敤鏂规�堛�佷笉鑷�鍔ㄩ�勮��
- **AND** 鐐瑰嚮棰勮�堟墠浣跨敤鐜版湁鍏�寮� API 灞曠ず鐪熷疄缁撴灉銆佽�嗙洊涓庨敊璇�锛屼慨鏀硅緭鍏ユ垨鍏�寮� SHALL 闅愯棌杩囨湡缁撴灉

#### Scenario: Use a custom calculation or small screen

- **WHEN** 閰嶇疆鍖呭惈鏈�鐭ュ叕寮忥紝鎴栫晫闈�浣跨敤涓�鑻辨枃鍙� 1440銆�960銆�375銆�320px
- **THEN** 鑷�瀹氫箟閰嶇疆 SHALL 瀹屾暣淇濈暀涓斿彲缂栬緫锛屾墍鏈夋�ラ�ゃ�侀�夋嫨鍣ㄥ拰鎿嶄綔 SHALL 鍙�璇诲彲杈撅紝鏃犻〉闈㈡í鍚戞孩鍑�
