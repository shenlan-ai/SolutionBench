## MODIFIED Requirements

### Requirement: Protected template parameter grouping
Web 鏂规�堝弬鏁拌〃鍗� SHALL 鎸夊熀纭�涓庨珮绾у弬鏁板垎缁勫睍绀猴紝骞朵繚鐣� JSON 瑕嗙洊鍏ュ彛锛涘弬鏁扮粍 MUST NOT 鎶樺彔闅愯棌瀛楁�垫垨宓屽�楄〃鏍笺��

#### Scenario: Open the Solution authoring form
- **WHEN** 鐢ㄦ埛鎵撳紑鍐呯疆妯℃澘鐨勬柟妗堝垱寤轰晶鏍�
- **THEN** 鍩虹��鍙傛暟涓庨珮绾у弬鏁� SHALL 鍦ㄥ綋鍓嶅弬鏁伴樁娈电洿鎺ュ彲瑙�
- **AND** `allow_network` SHALL 涓嶄綔涓洪《绾у瓧娈靛睍绀�

#### Scenario: Provide an explicit JSON override
- **WHEN** 鍙傛暟琛ㄥ崟娓叉煋
- **THEN** 鍙傛暟缁勪箣鍚� SHALL 缁х画鎻愪緵鈥滅洿鎺ヤ娇鐢� JSON 鍙傛暟鈥濆叆鍙�

## ADDED Requirements

### Requirement: Tables remain fully expanded
Web 涓�鐨勮〃鏍笺�佸彲缂栬緫瀛楁�靛垪琛ㄣ�佸祵濂楀�硅薄鍙婃暟缁勫垪琛� SHALL 濮嬬粓灞曠ず褰撳墠闃舵�典笌褰撳墠椤电殑鍏ㄩ儴琛岋紝MUST NOT 鎻愪緵灏嗚〃鏍兼垨琛ㄦ牸鎵�灞炲垎缁勬敹鎴愬崟琛屾爣棰樻垨鎽樿�佺殑鎿嶄綔銆�

#### Scenario: Edit nested fields
- **WHEN** 鐢ㄦ埛鍦ㄤ换浣曡祫婧愮紪杈戝櫒涓�缂栬緫瀵硅薄銆佹暟缁勬垨鍙傛暟瀹屾暣瀹氫箟
- **THEN** 鎵�鏈夊祵濂楄�� SHALL 淇濇寔鍙�瑙侊紝涓斾笉鎻愪緵璇︽儏鎶樺彔鎸夐挳
- **AND** 鏂板�炪�佸垹闄ゃ�佹嫋鍔ㄦ帓搴忋�侀敭鐩樼紪杈戜笌鏍￠獙瀹氫綅 SHALL 淇濇寔鍙�鐢�

#### Scenario: Inspect grouped tables
- **WHEN** 楂樼骇鍙傛暟銆佹墿灞曢厤缃�銆佽瘎娴嬫柟娉曟垨鎸囨爣缁勫唴鍖呭惈琛ㄦ牸
- **THEN** 璇ョ粍 SHALL 浠ヨ��涔夋爣棰樹笌甯告樉鍐呭�瑰睍绀猴紝涓嶆彁渚涢殣钘忚〃鏍肩殑鎶樺彔鍏ュ彛
- **AND** 绂佺敤鎸囨爣 SHALL 淇濈暀鍙橀噺鍒楄〃鍙�瑙侊紝涓斾笉鍙備笌鎵ц�岀殑璇�涔変繚鎸佷笉鍙�

#### Scenario: Change viewport or language
- **WHEN** 椤甸潰鍦ㄤ腑鑻辨枃涓庢�岄潰銆佹墜鏈鸿�嗗彛闂村垏鎹㈡垨鍒楄〃鍙戠敓閲嶆帓
- **THEN** 琛ㄦ牸 SHALL 淇濇寔灞曞紑锛屼笉涓㈣崏绋挎垨寮曞叆鏁撮〉妯�鍚戞孩鍑�
- **AND** 鏅�閫� JSON銆侀潪琛ㄦ牸璇存槑鐨勬姌鍙犮�佹�ラ�ゅ垏鎹�涓庡垎椤� SHALL 缁х画鍙�鐢�
