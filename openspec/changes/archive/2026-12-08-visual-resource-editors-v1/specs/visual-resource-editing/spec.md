## ADDED Requirements

### Requirement: Business-oriented visual forms

鍙�瑙嗗寲缂栬緫 SHALL 鎸変笟鍔″垎缁勫睍绀哄悕绉颁笌璇存槑锛屽叧鑱旇祫婧� SHALL 閫氳繃鍚嶇О鍜岀増鏈�閫夋嫨锛屼笉瑕佹眰鎵嬪啓鍏宠仈 ID锛涘凡鐭ユ灇涓惧拰鍙�鍙戠幇瀛楁�� SHALL 浼樺厛閫夋嫨銆傛湭鐭ユ垨宸茬Щ闄ゅ紩鐢� SHALL 淇濈暀鍘熷�煎苟鎻愮ず锛屼笉闈欓粯鏇挎崲銆�

#### Scenario: Edit plan resource references
- **WHEN** 鐢ㄦ埛缂栬緫璁″垝鐨勪换鍔°�佹暟鎹�闆嗐�佹柟妗堝拰璇勬祴妯℃澘
- **THEN** 琛ㄥ崟 SHALL 鎻愪緵鍚嶇О鍜岀増鏈�閫夐」锛岃嚜鍔ㄥ悓姝ュ�瑰簲寮曠敤锛涗粎鏄剧ず鍏煎�逛换鍔＄殑鏂规��
- **AND** 淇�鏀逛换鍔″悗涓嶅吋瀹圭殑宸叉湁鏂规�� SHALL 鏄惧紡鎻愮ず骞堕樆姝�淇濆瓨锛屼笉鑷�鍔ㄥ垹闄よ崏绋�

#### Scenario: Read the visual form
- **WHEN** 鐢ㄦ埛缂栬緫宓屽�楅厤缃�
- **THEN** 甯哥敤瀛楁�� SHALL 鎸変笟鍔″眰绾у垎缁勶紝閬垮厤閫愬眰缂╄繘鍜屾瘡涓�瀛楁�甸噸澶嶅垹闄ゅ姩浣滐紱楂樼骇缁撴瀯鍜� JSON SHALL 缁х画鍙�杈�
- **AND** Schema 蹇呭～瀛楁�� SHALL 鍙�浠庡綋鍓嶅睘鎬ч�夋嫨锛屽浐瀹氭灇涓� SHALL 浣跨敤閫夋嫨鎺т欢

### Requirement: Visual editing first for all evaluation resources

Web SHALL 鍦� Dataset銆乀ask銆丼olution銆丅enchmarkPlan銆丼olutionTemplate銆丒valuationTemplate 璇︽儏渚ф爮缂栬緫鏃堕粯璁ゆ樉绀哄彲瑙嗗寲缂栬緫锛屽苟淇濈暀 JSON 缂栬緫鍏ュ彛銆�

#### Scenario: Open any resource editor
- **WHEN** 鐢ㄦ埛浠庡叚绫昏祫婧愮殑璇︽儏杩涘叆缂栬緫
- **THEN** 鍙�鍐欏瓧娈� SHALL 浠ヨ〃鍗曞睍绀猴紝澶嶆潅閰嶇疆 SHALL 鏃犻渶杈撳叆 JSON 鍗冲彲淇�鏀�
- **AND** 姣忔�￠噸鏂拌繘鍏ョ紪杈� SHALL 榛樿�ら�夋嫨鍙�瑙嗗寲妯″紡

### Requirement: Lossless structured configuration editing

鍙�瑙嗗寲缂栬緫 SHALL 鏀�鎸佸祵濂楀�硅薄銆佹暟缁勩�佸�炲垹瀛楁�点�佸垪琛ㄦ帓搴忋�佺被鍨嬮�夋嫨鍜屾墍鏈� JSON 鍊硷紝骞朵繚鐣欐湭淇�鏀圭殑鎵╁睍瀛楁�点��

#### Scenario: Edit a complex configuration
- **WHEN** 鐢ㄦ埛淇�鏀瑰�戠害銆丮anifest銆佸弬鏁般�佹寚鏍囥�佺粦瀹氥�佸垏鐗囨垨绛栫暐鐨勪竴涓�鍊�
- **THEN** 鍏朵粬璺�寰� SHALL 淇濇寔鍘熷�硷紝鍖呮嫭 0銆乫alse銆佺┖瀛楃�︿覆銆佺┖鏁扮粍銆佺┖瀵硅薄鍜� null
- **AND** 绌虹粨鏋� SHALL 鎻愪緵娣诲姞瀛楁�垫垨鏉＄洰鐨勫叆鍙�

#### Scenario: Switch modes with a draft
- **WHEN** 鐢ㄦ埛鍦ㄥ彲瑙嗗寲涓� JSON 闂村垏鎹�
- **THEN** 涓ょ�嶆ā寮� SHALL 浣跨敤鍚屼竴鑽夌�匡紝鏈�淇濆瓨淇�鏀� SHALL 淇濈暀

#### Scenario: Invalid JSON or wrong root type
- **WHEN** JSON 鏃犳硶瑙ｆ瀽鎴栭厤缃�鐨勬牴绫诲瀷涓嶅尮閰�
- **THEN** 缂栬緫鍣� SHALL 淇濈暀鍘熸枃骞堕樆姝㈣繑鍥炶〃鍗曟垨淇濆瓨锛屾樉绀哄彲璇婚敊璇�锛屼笉浠ユ棫鍊艰�嗙洊鑽夌��

### Requirement: Preserve existing editing and presentation contracts

缂栬緫 SHALL 缁х画浣跨敤鐜版湁淇濆瓨涓庝慨璁㈣�勫垯銆佸叡浜�缁勪欢銆佸弻璇�鍜屽搷搴斿紡鍩虹嚎銆�

#### Scenario: Cancel or save a revision
- **WHEN** 鐢ㄦ埛鍙栨秷鎴栦繚瀛�
- **THEN** 鍙栨秷 SHALL 涓嶅啓鍏ワ紱淇濆瓨 SHALL 娌跨敤鍘熻祫婧愯��涔夛紝涓嶄慨鏀瑰巻鍙插揩鐓т笖涓嶈嚜鍔ㄦ墽琛岃�″垝

#### Scenario: Narrow screen or language change
- **WHEN** 缂栬緫鍣ㄥ湪绐勫睆鎴栬嫳鏂囩晫闈㈡樉绀�
- **THEN** 瀛楁�点�佹ā寮忓叆鍙ｅ拰鎿嶄綔 SHALL 鍙�杈句笖鏃犻〉闈㈡í鍚戞孩鍑猴紱闈欐�佹枃妗� SHALL 鏈�鍦板寲锛岀敤鎴峰瓧娈靛拰鍊� SHALL 淇濈暀鍘熸枃
