## ADDED Requirements

### Requirement: Template metric configuration omits reference task selection

璇勬祴妯℃澘鐨勬寚鏍囬厤缃� SHALL 鐩存帴鍛堢幇鎸囨爣鍒楄〃锛孲HALL NOT 鍛堢幇鈥滃弬鑰冧换鍔″瓧娈碘�濇爣绛俱�侀�夋嫨鍣ㄥ強鍏跺府鍔╂彁绀恒��

#### Scenario: Edit template metrics
- **WHEN** 鐢ㄦ埛鍦ㄦ柊寤烘垨缂栬緫璇勬祴妯℃澘涓�杩涘叆鎸囨爣閰嶇疆
- **THEN** 鎸囨爣閰嶇疆 SHALL 鐩存帴灞曠ず鎸囨爣鍒楄〃鍙婂凡鏈夌殑鏂板�炪�佹帓搴忋�佺紪杈戜笌鍒犻櫎鍏ュ彛
- **AND** 涓�鑻辨枃鐣岄潰 SHALL 鍧囦笉鏄剧ず鍙傝�冧换鍔￠�夋嫨鍖�

#### Scenario: Edit and try a formula without a reference task
- **WHEN** 鐢ㄦ埛鎵撳紑妯℃澘鎸囨爣鍙傛暟寮圭獥
- **THEN** 鍏�寮� SHALL 淇濈暀閫氱敤鎵ц�岃�板綍鍜屽嚱鏁板缓璁�锛屽厑璁哥洿鎺ヨ緭鍏ヤ换鍔″瓧娈佃矾寰�
- **AND** 鐜版湁鍏�寮忎笌鎵╁睍灞炴�� SHALL 鏃犳崯寰�杩�
- **AND** 璇曠畻 SHALL 鎸夊紩鐢ㄨ矾寰勭敓鎴愭牱渚嬭緭鍏ュ苟鍏佽�搁�夋嫨鏁板�肩被鍨�

#### Scenario: Configure plan metrics for a task
- **WHEN** 鐢ㄦ埛閰嶇疆鍏宠仈浠诲姟鐨勮�″垝鎸囨爣
- **THEN** 鍏�寮� SHALL 缁х画浣跨敤瀹為檯浠诲姟涓庡弬鏁版彁渚涘瓧娈靛缓璁�鍙婃牱渚嬬被鍨�
