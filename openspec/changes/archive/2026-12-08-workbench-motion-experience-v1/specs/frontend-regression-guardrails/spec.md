## MODIFIED Requirements

### Requirement: Workbench motion choreography
宸ヤ綔鍙� SHALL 涓哄簲鐢ㄥ�艰埅銆侀〉澶淬�佷笟鍔″尯鍧椼�侀�傜敤鐩�褰曡�屻�佹祦绋嬫�ラ�ゃ�佽�︽儏灞傚唴瀹瑰拰鏍稿績鎿嶄綔缁撴灉鎻愪緵鍒嗗眰銆佸彲鎵撴柇涓旇惤鍦ㄧ湡瀹炵粨鏋滀笂鐨勫姩鏁堛�傚叕鍏卞簲鐢ㄥ３涓庤矾鐢辩姸鎬� SHALL 淇濇寔绋冲畾锛涘姩鏁� SHALL 灏婇噸 `prefers-reduced-motion` 骞跺湪鍋忓ソ鍙樺寲鏃剁洿鎺ヨ惤瀹氥��

#### Scenario: Enter or navigate between workbench pages
- **WHEN** 鐢ㄦ埛棣栨�¤繘鍏ユ垨閫氳繃瀵艰埅鎵撳紑宸ヤ綔鍙伴〉闈�
- **THEN** 椤靛ご涓庝笟鍔″尯鍧� SHALL 鎸夐槄璇诲眰绾т氦鍙犺繘鍏�
- **AND** 瀵艰埅銆侀�傜敤鍒楄〃琛屻�佹祦绋嬫�ラ�や笌璇︽儏灞� SHALL 閲囩敤鍒嗗睘鑷�韬�闃呰�诲叧绯荤殑杩涘叆鍔ㄤ綔
- **AND** 搴旂敤鍏�鍏卞３ SHALL 淇濇寔杩炵画锛岀洰褰曠瓫閫夊拰璇︽儏寮�鍚� SHALL 涓嶉噸鎾�鏁翠釜椤甸潰

#### Scenario: Work exceeds the authorized scope
- **WHEN** 瀹炴柦闇�瑕佹墽琛屾湰娆¤�锋眰鏈�鎺堟潈鐨勫�栭儴鍙戝竷鎴栧叾浠栫嫭绔嬫巿鏉冨姩浣�
- **THEN** SHALL 瀹屾垚鏈�鍦板彲瀹℃煡鍑嗗�囧悗锛屾寜瀵瑰簲鍔ㄤ綔鐨勬巿鏉冭�佹眰澶勭悊璇ュ姩浣�
- **AND** SHALL NOT 灏嗗�栭儴鍔ㄤ綔鐨勬巿鏉冭�佹眰鎵╁睍涓哄墠绔�鍐呴儴瀹炵幇鐨勯�愰」瀹℃牳

#### Scenario: Change a list or submit a core operation
- **WHEN** 鐢ㄦ埛绛涢�夎祫婧愮洰褰曟垨鎻愪氦鐪熷疄鏍稿績鎿嶄綔
- **THEN** 鎼滅储 SHALL 鍗虫椂浜х敓鐪熷疄缁撴灉锛屽紓姝ョ粨鏋� SHALL 鐢辩湡瀹炴垚鍔�/澶辫触鐘舵�佹帴缁�
- **AND** 闀垮垪琛ㄩ敊宄� SHALL 鏈夌晫锛岄敭鐩樼劍鐐� SHALL 绔嬪嵆鏄剧幇锛岃繘搴﹀彉鍖� SHALL 鎻掑�煎埌鐪熷疄鍊间笖 100% 鏀舵潫锛屽け璐� SHALL 淇濈暀鍙�鎭㈠�嶄笂涓嬫枃
- **AND** 澶氶�夎繘鍏ユ垨閫�鍑烘椂鎿嶄綔鏍� SHALL 闅忕湡瀹為�夋嫨鐘舵�佸睍寮�鎴栨敹鏉燂紝閫�鍑轰腑 SHALL 绔嬪嵆閫�鍑虹劍鐐归『搴忥紱璧勬簮璇︽儏鐨勯厤缃�/涓婁笅鏂囧垏鎹� SHALL 閫氳繃鍚勮嚜鍐呭�瑰眰鑷�鐒惰�旀帴

#### Scenario: Reduce or change motion preference
- **WHEN** prefers-reduced-motion 鍚�鐢ㄦ垨鐢ㄦ埛鍦ㄥ姩鐢昏繘琛屼腑鍒囨崲绯荤粺鍋忓ソ
- **THEN** SHALL 鐪佺暐浣嶇Щ銆侀敊宄板拰瑁呴グ鏁堟灉骞剁珛鍗冲憟鐜板畬鏁村唴瀹瑰強鐪熷疄涓氬姟鐘舵��
- **AND** SHALL 淇濈暀閿�鐩樼劍鐐广�佹垚鍔�/澶辫触鏂囨湰鍜屾墍鏈夋搷浣滆兘鍔�

#### Scenario: Reduce motion during a transition
- **WHEN** 绯荤粺鍑忓皯鍔ㄦ�佹晥鏋滃亸濂藉惎鐢ㄦ垨鍦ㄥ姩鏁堣繘琛屾椂鏀瑰彉
- **THEN** 鍔ㄦ晥 SHALL 鐪佺暐浣嶇Щ鍜岄敊宄板苟绔嬪嵆鍛堢幇瀹屾暣鍐呭�瑰強涓氬姟鐘舵��
- **AND** SHALL 淇濈暀娓呮櫚鐒︾偣銆侀敭鐩樻搷浣滃拰鎴愬姛/澶辫触鏂囧瓧

