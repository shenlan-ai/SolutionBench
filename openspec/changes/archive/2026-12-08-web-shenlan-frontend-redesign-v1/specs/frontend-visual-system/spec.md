## ADDED Requirements

### Requirement: Direct-code neutral workbench
Web SHALL 浣跨敤涓�鑷寸殑涓�鎬х伆闃躲�佸瓧浣撳拰绌洪棿灞傜骇鍛堢幇鐪熷疄璧勬簮锛屼笉渚濊禆鐢熸垚璁捐�″浘鎴栭�勮�� HTML銆�

#### Scenario: Open a resource catalog
- **WHEN** 鐢ㄦ埛鎵撳紑浠绘剰璧勬簮鐩�褰�
- **THEN** 椤靛ご銆佷富鍔ㄤ綔銆佸伐鍏锋爮銆佽〃鏍煎拰鍙充晶璇︽儏 SHALL 閲囩敤鍏变韩瑙嗚�夎�勮寖
- **AND** 鍘熸湁璧勬簮瀛楁�点�佽矾鐢便�佸弻璇�銆佸叡浜�缁勪欢鍜屾棤鏁版嵁琛屽垎闅旂嚎琛屼负 SHALL 淇濈暀

### Requirement: User-controlled compact navigation
妗岄潰瀵艰埅 SHALL 浣跨敤鏃犲垎绫绘爣棰樼殑杩炵画椤电�惧垪琛�锛屽苟鏀�鎸佷富鍔ㄥ睍寮�鍜屾敹璧凤紝淇濈暀褰撳墠椤靛拰鍙�璁块棶鍚嶇О銆�

#### Scenario: Collapse navigation
- **WHEN** 鐢ㄦ埛鏀惰捣瀵艰埅
- **THEN** 瀵艰埅 SHALL 浠呮樉绀哄浘鏍囧拰鍙�鎭㈠�嶅睍寮�鐨勫叆鍙�
- **AND** 鍥炬爣 SHALL 鏈� tooltip 鍜屽彲璁块棶鍚嶇О
- **AND** 璺�鐢卞垏鎹� SHALL 淇濈暀鐢ㄦ埛鍋忓ソ

#### Scenario: Render compact tabs
- **WHEN** 鐢ㄦ埛鍦ㄦ�岄潰鏌ョ湅瀵艰埅
- **THEN** 瀵艰埅 SHALL 鍙�鏄剧ず鍝佺墝鍜岃繛缁�椤电��
- **AND** 椤电�鹃棿璺� SHALL 淇濇寔绱у噾锛屼笉娓叉煋绫诲埆鏍囬�樻垨澶氫綑鍒嗙粍绌虹櫧

#### Scenario: Keep brand and collapse control aligned
- **WHEN** 鐢ㄦ埛鏌ョ湅灞曞紑鎴栨敹璧风殑妗岄潰瀵艰埅
- **THEN** 鍝佺墝鍚嶇О SHALL NOT 涓庢姌鍙犳帶浠堕噸鍙�
- **AND** 褰撳墠椤电�� SHALL 鍦ㄥ睍寮�鍜屾敹璧风姸鎬佷腑淇濇寔娓呮櫚鐨勯�変腑鏍囪��

#### Scenario: Restore mobile labels after desktop collapse
- **WHEN** 鐢ㄦ埛宸叉敹璧锋�岄潰瀵艰埅骞跺垏鎹㈠埌鎵嬫満瑙嗗彛
- **THEN** 鎵撳紑鐨勫�艰埅鎶藉眽 SHALL 鏄剧ず瀹屾暣鍝佺墝鍜岄〉绛炬枃瀛�
- **AND** 鎵嬫満鍏抽棴鎺т欢涓庨〉绛� SHALL 淇濇寔鑷冲皯 44px 鐨勮Е灞忕洰鏍�

#### Scenario: Mobile navigation
- **WHEN** 鐢ㄦ埛鍦ㄦ墜鏈烘墦寮�瀵艰埅
- **THEN** 瀵艰埅 SHALL 鍙�閫氳繃鍏抽棴鍏ュ彛銆侀伄缃╂垨 Escape 閫�鍑�
- **AND** 鍏抽棴 SHALL 鎭㈠�嶈Е鍙戝櫒鐒︾偣

### Requirement: Bounded content entrance
宸插氨缁�鍐呭�� SHALL 鎸夐槄璇婚『搴忓叆鍦轰笖涓嶉樆濉炰氦浜掋��

#### Scenario: Loaded catalog
- **WHEN** 璧勬簮鏁版嵁灏辩华
- **THEN** 棣栧睆琛� SHALL 浠ユ湁鐣岄敊宄扮煭璺濈�讳笂娴�
- **AND** 闀垮垪琛� SHALL 涓嶇疮璁℃棤闄愬欢杩�

#### Scenario: Reduced motion
- **WHEN** 绯荤粺鍋忓ソ reduced motion
- **THEN** 鍐呭�广�佹暟瀛楀拰杩涘害 SHALL 鐩存帴鏄剧ず鏈�缁堢姸鎬佷笖淇濈暀鐒︾偣鍙嶉��

### Requirement: Discard rejected design artifacts
浠撳簱 SHALL 绉婚櫎鐢ㄦ埛鎷掔粷鐨勬湰杞�鐢熸垚璁捐�＄�垮拰杩囩▼浜х墿銆�

#### Scenario: Cleanup rejected design
- **WHEN** 鎵ц�屾湰杞�閲嶈�捐��
- **THEN** web-saas-design-refresh-v1 鐢熸垚鍥剧墖銆侀�勮�堛�佹彁绀鸿瘝銆佸彇璇佽剼鏈�銆佹棩蹇楀強涓撳睘璇佹嵁 SHALL 琚�绉婚櫎
- **AND** 褰撳墠璇佹嵁绱㈠紩 SHALL 涓嶅啀寮曠敤宸插垹闄ゆ枃浠�
