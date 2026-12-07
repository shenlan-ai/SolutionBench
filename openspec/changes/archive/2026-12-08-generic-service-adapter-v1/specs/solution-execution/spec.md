# Spec Delta

## ADDED Requirements

### Requirement: 閫氱敤鍙�缂栫▼鏈嶅姟閫傞厤

骞冲彴 SHALL 閫氳繃銆岄殧绂� Python 浠ｇ爜銆峘python-code@2` 閫氱敤妯℃澘鏀�鎸佺函璁＄畻銆佸姩鎬佺�惧悕銆乀oken 鑾峰彇銆佽�锋眰鍜屾湁闄愯疆璇�銆備唬鐮� SHALL 鍙�浣跨敤 `run(input) -> dict` 鎴� `run(input, context)` 骞惰繑鍥� dict/context.result銆傛棫鐗� `python-code@1` 鍜屽巻鍙� `service-adapter@1` SHALL 淇濇寔鍘熷畾涔変笌寮曠敤鍙�璇汇��

#### Scenario: 澶氫釜鏈嶅姟澶嶇敤妯℃澘
- **WHEN** Agent 鎺ュ叆闃块噷浜� OCR 鍜屽叾浠栭渶瑕佸姩鎬佸嚟璇佺殑鏈嶅姟
- **THEN** Agent SHALL 鍙�浣跨敤鐩稿悓妯℃澘鐗堟湰锛岄�氳繃涓嶅悓鏂规�堜唬鐮併�侀�夐」鍜� Secret 寮曠敤瀹炵幇锛屾棤闇�鍒涘缓鍘傚晢鍐呯疆妯℃澘

#### Scenario: Offline Python computation
- **WHEN** 鐢ㄦ埛浠呯紪鍐欑函璁＄畻 Python 浠ｇ爜锛屾湭澹版槑 Secret 鍜屽煙鍚�
- **THEN** 绯荤粺 SHALL 鎺ュ彈绌鸿兘鍔涢厤缃�骞剁�佺敤鎵�鏈夊�栭儴璇锋眰锛屽厑璁稿崟鍙傛暟鍏ュ彛杩斿洖 JSON 瀵硅薄
- **AND** 鐢ㄦ埛浠ｇ爜鍐呴儴 TypeError SHALL 浣滀负涓�娆℃墽琛屽け璐ヤ繚瀛橈紝SHALL NOT 鍥犲叆鍙ｅ吋瀹硅�屽啀娆℃墽琛�

### Requirement: 鏈嶅姟閫傞厤鎵ц�岀殑鑳藉姏杈圭晫

鏈嶅姟閫傞厤 SHALL 鍦ㄩ殧绂� Runner 鍐呰繍琛岋紝浠呴�氳繃鎵ц�屼笓灞炪�佺煭鏈熸巿鏉冪殑鑳藉姏浠ｇ悊璁块棶鏄惧紡澹版槑鐨� Secret 鍒�鍚嶅強 HTTPS 鍩熷悕銆備唬鐞� MUST 鎷掔粷闈炲叕寮�鍦板潃銆侀噸瀹氬悜銆佹湭鎺堟潈鍒�鍚嶅拰瓒呭嚭璇锋眰棰勭畻鐨勮皟鐢�锛涜秴鏃舵垨鍙栨秷鍚� MUST 鍏抽棴鑳藉姏浠ｇ悊銆係ecret 鏄庢枃 MUST 涓嶈繘鍏ユ柟妗堥厤缃�銆佹牱鏈�杈撳叆銆佹寔涔呭寲鏃ュ織鍜岀粨鏋溿��

#### Scenario: 缃戠粶鍜屽嚟璇佽秺鏉�
- **WHEN** 浠ｇ爜璇锋眰鏈�鎺堟潈鍩熷悕銆佺�佹湁 IP銆佹湭澹版槑 Secret 鎴栬秴杩囪�锋眰娆℃暟
- **THEN** 浠ｇ悊 SHALL 鎷掔粷璇ユ搷浣滀笖涓嶅緱鍙戝嚭瀵瑰簲澶栭儴璇锋眰

#### Scenario: 鎵ц�岀粨鏉�
- **WHEN** 鎵ц�屽畬鎴愩�佽秴鏃舵垨琚�鍙栨秷
- **THEN** 鎵ц�屼笓灞� socket 鍜屾巿鏉� SHALL 琚�鎾ら攢锛孯unner 鐩存帴缃戠粶鏉冮檺 SHALL 淇濇寔绂佺敤

### Requirement: 鏈嶅姟閫傞厤鐨勭粨鏋滆瘉鎹�

鏈嶅姟閫傞厤 SHALL 鍒嗗埆杩斿洖鏍囧噯杈撳嚭鍜屽師濮嬪搷搴旓紝鏀�鎸佹樉寮忕敤閲忋�佽垂鐢ㄥ拰璇锋眰鏍囪瘑锛涙湭鎶ュ憡璐圭敤 MUST 淇濇寔鏈�鐭ャ�傚凡瑙ｆ瀽 Secret 鍜屾晱鎰熻�よ瘉瀛楁�� SHALL 鍦ㄧ粨鏋滄寔涔呭寲涔嬪墠鑴辨晱銆傚弬鑰冪瓟妗� SHALL 涓嶈繘鍏ユ柟妗堝疄闄呰緭鍏ャ��

#### Scenario: OCR 缁撴灉璇勬祴
- **WHEN** 鏂规�堣繑鍥炴爣鍑嗘枃瀛楀拰鍘傚晢鍘熷�嬪搷搴�
- **THEN** 鏍囧噯鏂囧瓧 SHALL 鍙備笌 Mapping 鍜� OCR 鎸囨爣璁＄畻锛屽師濮嬪搷搴� SHALL 鍗曠嫭淇濈暀锛岃緭鍏ヤ粎鍖呭惈鍥惧儚瀹氫綅淇℃伅
