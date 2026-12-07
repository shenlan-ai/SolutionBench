## ADDED Requirements

### Requirement: Shared resource deletion confirmation
鍏�绫昏瘎娴嬭�佺礌璇︽儏鎶藉眽 SHALL 浣跨敤鍏变韩鍒犻櫎鍏ュ彛鍜屽簱缁勪欢纭�璁ゅ脊绐楋紝鏄剧ず鐩�鏍囧強鍙�鑳藉彈褰卞搷鐨勮�″垝銆佸師鍥犱笌淇濈暀鍘嗗彶璇存槑锛涘姞杞芥垨鍔犺浇澶辫触鏃� SHALL 绂佹�㈢‘璁ゃ�傚彇娑� SHALL 鏃犲啓鍏ワ紝鎻愪氦涓� SHALL 闃叉�㈤噸澶嶇‘璁ゅ拰鍏抽棴銆�

#### Scenario: Confirm and cancel deletion
- **WHEN** 鐢ㄦ埛鎵撳紑鍒犻櫎寮圭獥
- **THEN** 绯荤粺 SHALL 鍏堝姞杞界湡瀹炲奖鍝嶏紝鏄剧ず璁″垝鍚嶇О鍜岀増鏈�锛屽苟鎻愪緵鍙栨秷鍜屾槑纭�鐨勭‘璁ゅ垹闄ゅ姩浣�
- **AND** 鍙栨秷 SHALL 杩斿洖鍘熸娊灞夛紱鎴愬姛 SHALL 杩斿洖鐩�褰曞苟鍒锋柊鍏ㄩ儴鐩稿叧鏁版嵁锛屽け璐� SHALL 淇濈暀寮圭獥涓庨敊璇�

#### Scenario: Responsive keyboard and stale-preview behavior
- **WHEN** 鐢ㄦ埛鍦ㄤ腑鑻辨枃銆佹�岄潰鎴� 320px 鎵嬫満閫氳繃閿�鐩樻搷浣滐紝鎴栨湇鍔＄��杩斿洖褰卞搷鍙樺寲鍐茬獊
- **THEN** 寮圭獥 SHALL 鏃犻〉闈㈡í鍚戞孩鍑猴紝闀挎竻鍗曞彲婊氬姩锛屽姩浣滃彲杈撅紝鐒︾偣鍙�瑙佷笖鍙栨秷鍚庤繑鍥炶Е鍙戞寜閽�
- **AND** 鏃ф竻鍗� SHALL 涓嶅厑璁哥洿鎺ラ噸璇曞垹闄わ紝蹇呴』閲嶆柊鍔犺浇骞跺啀娆＄‘璁�

### Requirement: Affected plans expose execution availability
璁″垝璇︽儏 SHALL 鏄剧ず宸插垹闄よ�佺礌閫犳垚鐨勪笉鍙�鎵ц�屽師鍥狅紝骞剁�佹�㈠惎鍔ㄦ寜閽�锛屼笉寰楀彧渚濊禆鍓嶇��鎸夐挳闃绘�㈡墽琛屻��

#### Scenario: Open an affected plan
- **WHEN** 璁″垝寮曠敤鐨勭洿鎺ユ垨闂存帴瑕佺礌宸插垹闄�
- **THEN** 璁″垝鍙婂巻鍙叉墽琛� SHALL 浠嶅彲鏌ョ湅锛屾墽琛屽叆鍙� SHALL 绂佺敤骞舵樉绀哄師鍥�
