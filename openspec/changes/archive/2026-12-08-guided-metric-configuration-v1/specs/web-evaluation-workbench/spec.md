## ADDED Requirements

### Requirement: Guided metric calculation configuration

鎸囨爣缂栬緫 SHALL 鑷�鍔ㄨ瘑鍒�鏀�鎸佺殑宸茬煡璁＄畻锛岄粯璁や互涓氬姟瑙掕壊瀛楁�点�佽�＄畻鏂瑰紡鍙婃暣浣撴眹鎬绘樉绀猴紝鎻愪緵鍑嗙‘鐨勮嚜鐒惰��瑷�绠楁硶璇存槑銆傚師濮嬭〃杈惧紡銆佸垎姣嶄笌鍙橀噺 SHALL 闆嗕腑鍦ㄩ珮绾ц�剧疆锛涙湭鐭ラ厤缃� SHALL 鏄庣‘涓鸿嚜瀹氫箟骞朵繚鎸佸彲缂栬緫銆傝�诲彇銆佸垏鎹㈢紪杈戞ā寮忓強璇�瑷� SHALL 涓嶆敼鍐欎换鎰忓凡鏈夊叕寮忔垨鎵╁睍灞炴�с��

#### Scenario: Configure OCR accuracy without expression syntax

- **WHEN** 鐢ㄦ埛缂栬緫鍐呯疆 OCR 瀛楃�﹀噯纭�鐜�
- **THEN** SHALL 鏄剧ず瀛楃�﹀噯纭�鐜囥�佹爣鍑嗙瓟妗堝拰鏂规�堣緭鍑哄瓧娈甸�夋嫨鍣�锛岃�存槑瑙勮寖鍖栧強姝ｇ‘瀛楃�︽暟鎬诲拰闄や互绛旀�堝瓧绗︽暟鎬诲拰
- **AND** SHALL 涓嶈�佹眰鐢ㄦ埛缂栧啓鍒嗘瘝鎴栧彉閲忓悕绉�

#### Scenario: Preserve a custom formula

- **WHEN** 鎵撳紑鏈�璇嗗埆鐨勮〃杈惧紡鎴栧垏鎹㈠彲瑙嗗寲銆丣SON 鍜岃��瑷�
- **THEN** SHALL 淇濈暀琛ㄨ揪寮忋�佸垎姣嶃�佺粦瀹氥�佽仛鍚堝強鎵╁睍瀛楁�碉紱鍙�鏈夋槑纭�閫夋嫨鏂拌�＄畻鏂瑰紡鎵嶆浛鎹㈢畻娉�

### Requirement: Understandable metric sample preview

鍏�寮忛�勮�� SHALL 鏀�鎸佹寜瀛楁�靛～鍐欎竴涓�鏍蜂緥鍜岄珮绾� JSON 鎵归噺鏍蜂緥锛屾樉绀鸿�＄畻鏁板�笺�佹湁鏁堟暟銆佽烦杩囨暟涓庨敊璇�锛涙牱渚嬮�勮�� SHALL 涓嶈皟鐢ㄦ柟妗堟湇鍔°�傞厤缃�鎴栬緭鍏ュ彉鍖栧悗 SHALL 闅愯棌杩囨湡缁撴灉銆�

#### Scenario: Preview a numeric output

- **WHEN** 鐢ㄦ埛閫夋嫨鏁板�肩被鍨嬪苟濉�鍐欒緭鍑哄瓧娈靛悗棰勮��
- **THEN** SHALL 灏嗚�ュ�煎啓鍏ュ�瑰簲宓屽�楄矾寰勫苟浣跨敤鏃㈡湁棰勮�� API锛屾樉绀烘暟鍊间笌瑕嗙洊锛涚┖杈撳叆 SHALL 涓嶄吉瑁呮垚闆�

#### Scenario: Edit on a narrow viewport

- **WHEN** 鍦� 1440銆�375 鎴� 320px 涓�鑻辨枃鐣岄潰缂栬緫骞堕�勮��
- **THEN** SHALL 淇濇寔瀛楁�点�佷笅鎷夈�佸姩浣滀笌閿欒��鍙�杈撅紝鏃犻〉闈㈡í鍚戞孩鍑猴紝骞朵繚鐣欓珮绾у叕寮忓叆鍙�
