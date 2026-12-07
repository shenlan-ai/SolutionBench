## ADDED Requirements

### Requirement: Plan editor switches discrete steps
鍙�瑙嗗寲缂栬緫璇勬祴璁″垝 SHALL 鎸夊熀鏈�淇℃伅銆佷换鍔′笌鏁版嵁銆佸弬璇勬柟妗堛�佽瘎娴嬫柟娉曘�佹墽琛岃�剧疆鎻愪緵姝ラ�ゅ�艰埅锛屾瘡娆� SHALL 浠呭睍绀哄綋鍓嶆�ラ�ゅ唴瀹广�傚巻鍙插�欓�夋柟妗堟牸寮忔病鏈夎瘎娴嬬粦瀹氭椂 SHALL 淇濈暀鍥涙�ュ強鍘熺瓥鐣ャ��

#### Scenario: Navigate without scrolling between sections
- **WHEN** 鐢ㄦ埛鐐瑰嚮椤堕儴鏌愪竴姝ワ紝鎴栫偣鍑诲簳閮ㄤ笂涓�姝�/涓嬩竴姝�
- **THEN** 褰撳墠姝ラ�ゅ唴瀹� SHALL 琚�瀵瑰簲闈㈡澘鏇挎崲锛屽�艰埅 SHALL 鏍囪�板綋鍓嶄綅缃�
- **AND** 姝ラ�ゅ垏鎹� SHALL 淇濈暀鍚屼竴浠借崏绋夸笌鏈�鎻愪氦鐨勪复鏃惰緭鍏ワ紝涓嶄骇鐢� API 鍐欏叆
- **AND** 褰撳墠姝ラ�ゅ唴杈冮暱鐨勫唴瀹� SHALL 鍙�浠ユ粴鍔�锛屽垏鐗囦笌楂樼骇绛栫暐 SHALL 浣嶄簬鎵ц�岃�剧疆

#### Scenario: Finish or correct an edit
- **WHEN** 鐢ㄦ埛鍒拌揪鏈�鍚庝竴姝�
- **THEN** 搴曢儴 SHALL 灞曠ず淇濆瓨璁″垝淇�璁㈣�岄潪涓嬩竴姝�
- **AND** Enter 鍦ㄥ墠闈㈡�ラ�� SHALL 缁х画涓嬩竴姝ワ紝涓嶅緱鎻愬墠鎻愪氦
- **AND** 褰撳墠鏁板瓧杈撳叆鏃犳晥鏃� SHALL 鐣欏湪褰撳墠姝ラ�ゅ苟瑙ｉ噴閿欒��锛屾渶缁堟牎楠屽彂鐜版棭鍏堟�ラ�ら敊璇� SHALL 瀹氫綅鐩稿簲姝ラ��
- **AND** 淇濆瓨澶辫触 SHALL 淇濈暀鑽夌�匡紝淇濆瓨涓� SHALL 绂佺敤姝ラ�ゅ拰鎻愪氦鍔ㄤ綔

### Requirement: Step editing retains complete JSON and accessibility
姝ラ�ょ紪杈� SHALL 淇濈暀瀹屾暣 JSON 鍏ュ彛銆佸弻璇�銆侀敭鐩樼劍鐐广�佺獎灞忓�艰埅鍜屼笉鍙�鍙樹慨璁㈣��涔夈��

#### Scenario: Switch editing mode
- **WHEN** 鐢ㄦ埛鍦ㄩ厤缃�姝ラ�ゅ垏鍒� JSON
- **THEN** 瀵艰埅 SHALL 鏄剧ず鍩烘湰淇℃伅涓庡畬鏁撮厤缃�涓ゆ�ワ紝JSON SHALL 缂栬緫瀹屾暣閰嶇疆
- **AND** 鍒囧洖鍙�瑙嗗寲 SHALL 鎭㈠�嶄箣鍓嶇殑鏈夋晥涓氬姟姝ラ�わ紝JSON 鏃犳晥 SHALL 闃绘�㈣繑鍥炲苟淇濈暀鍘熸枃

#### Scenario: Use a keyboard or narrow viewport
- **WHEN** 鐢ㄦ埛閫氳繃閿�鐩樻垨绐勫睆浣跨敤姝ラ�ょ紪杈�
- **THEN** 姝ラ�ゃ�佷笂涓�姝ャ�佷笅涓�姝ヤ笌鏈�鍚庝繚瀛� SHALL 鍙�杈撅紝闈炴椿鍔ㄥ唴瀹� SHALL 涓嶈繘鍏ョ劍鐐归『搴�
- **AND** 鍒囨崲鍚� SHALL 灏嗙劍鐐规斁鍦ㄥ綋鍓嶆�ラ�ゆ爣棰橈紝鍥哄畾鎿嶄綔涓庡�艰埅 SHALL 涓嶉伄鎸″唴瀹�
- **AND** reduced motion SHALL 鐩存帴鏄剧ず瀹屾暣闈㈡澘锛屼笉鏂板�炰緷璧栨垨鑽夌�垮瓨鍌�
