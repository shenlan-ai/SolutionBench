## ADDED Requirements

### Requirement: Single expression includes aggregation
绯荤粺 SHALL 鎺ュ彈 `metric-formula/v2`锛屼互鐩存帴瀛楁�靛紩鐢ㄥ拰鍏�寮忓唴鑱氬悎瀹氫箟鏁翠釜鎸囨爣锛屼繚鐣� v1 璇�涔変笌蹇�鐓с��

#### Scenario: Compose aggregates
- **WHEN** 鍏�寮忎负 `sum([output.cost]) / count()`
- **THEN** 绯荤粺 SHALL 鍦ㄥ悓涓�鏈夋晥鏍锋湰闆嗗悎涓婅�＄畻璐圭敤鎬诲拰涓庨�樻暟鍐嶇浉闄�
- **AND** 缂哄け銆侀敊璇�銆佽�嗙洊 SHALL 鎸夐�樿�℃暟涓斾笉閲嶅�嶇疮鍔�

#### Scenario: Guard syntax and sources
- **WHEN** 鍏�寮忓瓨鍦ㄦ湭澹版槑璺�寰勩�佹湭姹囨�诲瓧娈点�佸祵濂楄仛鍚堟垨闈炵櫧鍚嶅崟璋冪敤
- **THEN** 淇濆瓨鍜岄�勮�� SHALL 鎷掔粷骞惰�存槑閿欒��
- **AND** 鏃ф湁琛ㄨ揪寮忓ぇ灏忋�佸瓧娈垫暟閲忋�佹枃鏈�鍜岃�＄畻璧勬簮闄愬埗 SHALL 淇濈暀

#### Scenario: No valid values
- **WHEN** 鎵�鏈夐�樼己澶辨垨鏈�缁堣繍绠楅櫎闆�
- **THEN** 鎸囨爣 SHALL 涓嶇敓鎴愪吉閫犵殑闆跺�煎苟璁板綍鍘熷洜

### Requirement: Version and evidence remain truthful
鎶ュ憡 SHALL 璁板綍瀹為檯寮曟搸鐗堟湰銆佸叕寮忋�佹湁鏁堟牱鏈�涓庤�嗙洊锛泇2 鏁翠綋琛ㄨ揪寮� SHALL 涓嶄吉閫犻�愰�樺垎鏁般��

#### Scenario: Open an existing calculation
- **WHEN** 鎵撳紑鏃� v1 閰嶇疆
- **THEN** 鍘熻�＄畻涓庡巻鍙茬粨鏋� SHALL 涓嶈��淇�鏀�
- **AND** 鐢ㄦ埛淇�鏀瑰叕寮忓悗 SHALL 浣跨敤鏄庣‘鐗堟湰鍖栫殑 v2 閰嶇疆
