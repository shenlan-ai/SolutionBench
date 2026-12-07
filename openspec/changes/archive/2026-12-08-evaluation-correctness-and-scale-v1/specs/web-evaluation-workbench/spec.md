## ADDED Requirements

### Requirement: Demand-driven bounded workspace reads
鐩�褰曚笌杩愯�岃�︽儏 SHALL 浣跨敤鍒嗛〉鏁版嵁鍜屾寜闇�璇︽儏鏌ヨ��锛岀瓫閫� SHALL 鍦ㄦ湇鍔＄��鎵ц�岋紱鐢ㄦ埛 SHALL 鑳借�块棶鍚庣画椤甸潰銆傛棤娲诲姩浠诲姟鐨勯〉闈� SHALL 鍋滄�㈣疆璇�锛屾墦寮�鍗曚釜杩愯�� SHALL 涓嶈�诲彇鎵�鏈夋暟鎹�闆嗙増鏈�鎴栧叏閮� Cases銆�
#### Scenario: Large catalog
- **WHEN** 鐩�褰曞寘鍚�澶氶〉璧勬簮
- **THEN** 椤甸潰 SHALL 鍙�璇锋眰褰撳墠椤碉紝鐢ㄦ埛鍙�鍓嶅悗缈婚〉涓旂洿杈捐�︽儏浠嶆湁鏁�

### Requirement: Bounded event state and explicit stream failures
瀹㈡埛绔� SHALL 瀵规案涔� SSE 鎷掔粷鏄剧ず鏈�鍦板寲閿欒��骞跺仠姝㈣嚜鍔ㄩ噸杩烇紝瀵逛复鏃舵晠闅滄寚鏁伴��閬匡紱鍐呭瓨浜嬩欢绐楀彛 SHALL 鏈変笂闄愶紝淇濈暀鏈�鏂� cursor銆傜幇鏈� Token 鍔� trusted-network 杈圭晫 SHALL 淇濈暀骞舵槑纭�璁板綍銆�
#### Scenario: Forbidden stream
- **WHEN** 鏈嶅姟绔�杩斿洖 401 鎴� 403
- **THEN** 瀹㈡埛绔� SHALL 鏄剧ず鍘熷洜涓斾笉鏃犻檺閲嶈繛

