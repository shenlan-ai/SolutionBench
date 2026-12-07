## ADDED Requirements

### Requirement: Concise metric configuration and method choices

Web 妯℃澘鍜岃�″垝缂栬緫 SHALL 浣跨敤鈥滄寚鏍囬厤缃�鈥濓紝鎻掍欢鏂规硶涓庨厤缃� SHALL 浣跨敤鈥滄寚鏍囨彃浠垛�濓紝鑻辨枃鍒嗗埆涓衡�淢etric configuration鈥濆拰鈥淢etric plugin鈥濄�傛ā鏉挎柟娉曠瓫閫夊強鍙�閫夋嫨鐨勬柊鏂规硶 SHALL 浠呮彁渚涚‘瀹氭�ф寚鏍囥�佸ぇ妯″瀷璇勫�°�佷汉宸ヨ瘎瀹′笌鎸囨爣鎻掍欢銆�

#### Scenario: Choose a new evaluation method
- **WHEN** 鐢ㄦ埛鍒涘缓鎴栧垏鎹㈡ā鏉挎柟娉曪紝鎴栨寜鏂规硶绛涢�夌洰褰�
- **THEN** 閫夐」 SHALL 涓嶅寘鍚�鈥滄�ц兘涓庢垚鏈�鈥濓紝鎻掍欢閫夐」 SHALL 涓嶅甫 Python 鍓嶇紑
- **AND** 閫夋嫨鎻掍欢 SHALL 淇濇寔 python-plugin 鍘熷�嬬被鍨嬪拰閰嶇疆鑳藉姏

#### Scenario: Edit a historical performance method
- **WHEN** 鐢ㄦ埛缂栬緫宸叉湁 performance-cost 妯℃澘
- **THEN** 褰撳墠鏂规硶 SHALL 姝ｇ‘鏄剧ず锛屼綔涓虹�佺敤宸叉湁鍊间繚鐣欙紝鎸囨爣涓庡師濮嬫柟娉� SHALL 鍙�鏃犳崯淇濆瓨涓烘柊鐗堟湰
- **AND** 鐢ㄦ埛鏄惧紡鍒囨崲鍒板叾浠栨柟娉曞悗 SHALL 涓嶈兘閲嶆柊閫夋嫨 performance-cost

#### Scenario: Localized metric configuration
- **WHEN** 鐢ㄦ埛鍦ㄤ腑鑻辨枃鍙婃�岄潰鎴�320px鎵嬫満缂栬緫妯℃澘鎴栬�″垝
- **THEN** 鎸囨爣鏍囬�樸�佸�艰埅鍜屾彃浠舵爣棰� SHALL 浣跨敤绠�鍖栧悗鐨勬湰鍦板寲鏂囨�堬紝閫夋嫨涓庝繚瀛� SHALL 淇濇寔鍙�杈句笖鏃犻〉闈㈡í鍚戞孩鍑�
