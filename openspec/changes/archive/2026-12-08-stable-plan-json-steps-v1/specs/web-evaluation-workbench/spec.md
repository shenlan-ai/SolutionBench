## ADDED Requirements

### Requirement: Stable five-step editing in both modes
璇勬祴璁″垝缂栬緫 SHALL 鍦ㄥ彲瑙嗗寲涓嶫SON涓嬩娇鐢ㄧ浉鍚岀殑鍩烘湰淇℃伅銆佷换鍔′笌鏁版嵁銆佸弬璇勬柟妗堛�佽瘎娴嬫柟娉曘�佹墽琛岃�剧疆浜旀�ョ洰褰曘�傚垏鎹㈡柟寮� SHALL 涓嶆敼鍙樺綋鍓嶆�ラ�ゃ�佺洰褰曢『搴忔垨姝ラ�ゆ暟閲忋��

#### Scenario: Change mode at a business step
- **WHEN** 鐢ㄦ埛鍦ㄤ换涓�姝ュ垏鎹㈢紪杈戞柟寮�
- **THEN** 褰撳墠姝ラ�� SHALL 淇濇寔锛孞SON SHALL 鍙�鍖呭惈鏈�姝ュ瓧娈�
- **AND** 鍩烘湰淇℃伅 SHALL 涔熸敮鎸丣SON锛涗笅涓�姝ャ�佷笂涓�姝ュ拰鏈�姝ヤ繚瀛� SHALL 娌跨敤鐩稿悓椤哄簭

#### Scenario: Edit an older plan
- **WHEN** 缂栬緫鍘嗗彶鍊欓�夋柟妗堟牸寮忕殑璁″垝
- **THEN** 鐩�褰� SHALL 浠嶆湁浜旀�ワ紝鏃ф寚鏍�/璇勫��/瑁佸垽/鍑嗗叆绛栫暐 SHALL 浣嶄簬璇勬祴鏂规硶
- **AND** 淇濆瓨 SHALL 淇濈暀鍘熷�欓�夋柟妗堝拰绛栫暐鍗忚��锛屼笉闅愬紡杩佺Щ鏁版嵁

### Requirement: Lossless scoped JSON drafts
鍚勬��JSON SHALL 浣跨敤鍚屼竴璁″垝鑽夌�匡紝淇濆瓨鏃跺畬鏁村悎骞讹紝淇�鏀规垨鍒犻櫎鏈�姝ュ瓧娈� SHALL 涓嶅奖鍝嶅叾浠栨�ラ�ゃ�傛湭鐭ユ墿灞曞瓧娈� SHALL 鍦ㄦ墽琛岃�剧疆涓�淇濈暀锛屽凡鐭ョ殑鍏朵粬姝ラ�ゅ瓧娈� SHALL 涓嶅厑璁稿湪褰撳墠JSON涓�閲嶅�嶅畾涔夈��

#### Scenario: Navigate with incomplete JSON
- **WHEN** 鐢ㄦ埛杈撳叆涓嶅畬鏁碕SON鍚庡垏鎹㈡�ラ�わ紝鍐嶈繑鍥�
- **THEN** 鍘熸枃 SHALL 淇濈暀锛岀洰褰曞拰褰撳墠缂栬緫鏂瑰紡 SHALL 涓嶅彈褰卞搷
- **AND** 璇ユ�ラ�� SHALL 鍦ㄤ慨姝ｅ墠闃绘�㈠垏鍥炲彲瑙嗗寲锛屾渶缁堜繚瀛� SHALL 瀹氫綅璇ユ�ュ苟闃绘�㈠啓鍏ユ棫鏈夋晥鍊�

#### Scenario: Round trip valid changes
- **WHEN** 鐢ㄦ埛鍒嗗埆缂栬緫澶氭��JSON鎴栧彲瑙嗗寲鍐呭�瑰悗淇濆瓨
- **THEN** 鍚勬�ユ湁鏁堜慨鏀广�佸垹闄ゃ�佺┖鍊煎強鏈�淇�鏀规墿灞曞睘鎬� SHALL 鍚堝苟鍒板悓涓�涓嶅彲鍙樿�″垝淇�璁�
- **AND** 鎿嶄綔 SHALL 涓嶈嚜鍔ㄦ墽琛岃瘎娴嬨�佷笉鏂板�炴寔涔呭寲鑽夌�垮壇鏈�
