# Spec Delta

## ADDED Requirements

### Requirement: MCP 璧勬簮鍙戠幇涓庡畬鏁村垱寤鸿矾寰�

MCP SHALL 閫氳繃 Platform API 鎻愪緵 Task銆丏ataset銆丏atasetVersion銆丼olution銆丼olutionTemplate銆丒valuationTemplate銆丅enchmarkPlan銆丳lanExecution 鍜� Run 鐨勫繀瑕佸彂鐜颁笌璇︽儏宸ュ叿锛屼互鍙婃暟鎹�瀵煎叆銆佺‘璁ゃ�乀ask 鍒涘缓銆丼olution 瀹炰緥鍖栧拰 BenchmarkPlan 鍒涘缓鐨勬搷浣� Plan/Apply銆侲valuationBinding SHALL 浣滀负 BenchmarkPlan 閰嶇疆鎻愪氦锛屼笉鏂板�炵嫭绔嬫寚鏍囨垨璇勫�￠《灞傝祫婧愩��

#### Scenario: 瀵煎叆纭�璁ゅ悗鍒涘缓璁″垝

- **WHEN** Agent 缁忔巿鏉冨垱寤� Dataset 骞跺簲鐢ㄥ�煎叆鎿嶄綔 Plan
- **THEN** MCP SHALL 杩斿洖 ImportSession銆佹帹鏂�瀛楁�靛拰棰勮�堬紝渚� Agent 瑙勫垝瀛楁�电‘璁�
- **AND** 纭�璁ゆ垚鍔� SHALL 杩斿洖涓嶅彲鍙� DatasetVersion锛屽悗缁� BenchmarkPlan SHALL 鍥哄畾璇ョ増鏈�鍜� Task銆丼olution銆佽瘎娴嬫ā鏉跨殑绮剧‘鐗堟湰

#### Scenario: 鍙戠幇璧勬簮瓒呰繃涓�椤�

- **WHEN** API 璧勬簮瓒呰繃榛樿�や竴椤典笖 Agent 璇锋眰涓嬩竴椤�
- **THEN** MCP SHALL 浼犻�� API 鐨勫垎椤典笌鎼滅储鍙傛暟锛岃繑鍥� `items` 鍜屽師鐢熷悗缁�椤典俊鎭�锛屼笉灏嗙��涓�椤靛綋鎴愬畬鏁寸洰褰�
- **AND** 鏃犲垎椤电殑妯℃澘鐩�褰� SHALL 鏄庣‘琛ㄧず宸插畬鏁磋繑鍥�

#### Scenario: 浣跨敤宸叉湁涓婁紶浜х墿瀵煎叆

- **WHEN** Agent 鎻愪緵宸插畬鎴愮殑 `upload_id` 鎴栧凡鏈� `artifact_id`
- **THEN** MCP SHALL 缁忔棦鏈夊�煎叆 API 寮曠敤璇ヤ骇鐗╋紝涓嶈�佹眰閲嶆柊缂栫爜鎴栦笂浼犲叏閮ㄥ唴瀹�
- **AND** 鍐呰仈鏁版嵁瓒呭嚭鏂囨。澹版槑鐨勯檺鍒舵椂 SHALL 杩斿洖鍙�鐞嗚В鐨勯敊璇�鍜岀幇鏈変笂浼犻�斿緞锛屼笉闈欓粯鎴�鏂�

### Requirement: MCP 鍙�瀹℃煡鐨勬搷浣� Plan

鎵�鏈� MCP 璧勬簮鍒涘缓銆佸�煎叆銆佹寔涔呭寲璇勫�℃洿鏂板拰鎵ц�屾搷浣� SHALL 浣跨敤鐭�鏈熸搷浣� Plan锛屽啀鍦ㄥ凡鏈夋槑纭�鐢ㄦ埛鎺堟潈鑼冨洿鍐� Apply銆傛搷浣� Plan SHALL 鍥哄畾鎿嶄綔绫诲瀷銆佽�锋眰銆佺洰鏍囦笌鐗堟湰锛岃繑鍥為�勬湡鍙樻洿銆侀獙璇佺姸鎬併�佹湁鏁堟湡鍜屾墽琛屽叆鍙ｏ紱棰勮�� SHALL 涓嶅悜骞冲彴鍙戝嚭鍐欒�锋眰銆傛搷浣� Plan 鏍囪瘑 SHALL 涓庢寔涔呭寲 BenchmarkPlan 鏍囪瘑鏄庣‘鍖哄垎锛孉pply SHALL 浠呮墽琛屽凡鍥哄畾鐨勮�锋眰銆�

#### Scenario: 棰勮�堝垱寤� Task

- **WHEN** Agent 瑙勫垝 Task 鍒涘缓
- **THEN** MCP SHALL 杩斿洖缁撴瀯鍜岄�勬湡鍙樻洿锛屽苟璇存槑骞冲彴涓氬姟鏍￠獙鏄�鍚﹀皻寰� Apply
- **AND** 鍦� Apply 鍓� SHALL 涓嶅垱寤� Task銆佸�煎叆浜х墿銆丷un 鎴栧叾浠栨寔涔呭寲璧勬簮

#### Scenario: 宸叉巿鏉冩搷浣滀笉閲嶅�嶈�㈤棶

- **WHEN** 鐢ㄦ埛宸叉槑纭�鎺堟潈褰撳墠鎿嶄綔鑼冨洿涓� Agent 宸插�￠槄瀵瑰簲棰勮��
- **THEN** Agent SHALL 鑳界户缁� Apply锛屾棤椤婚噸澶嶈�锋眰鍚屼竴鎺堟潈
- **AND** Apply SHALL 涓嶅厑璁告惡甯︽浛鎹㈠師璇锋眰鐨勫弬鏁版墿澶у凡瀹￠槄鑼冨洿

#### Scenario: 鎿嶄綔杩囨湡鎴栫洰鏍囦笉鍐嶅彲鐢�

- **WHEN** 鎿嶄綔 Plan 宸茶繃鏈熴�佺敤浜庨敊璇�鎿嶄綔锛屾垨绮剧‘鐩�鏍囩増鏈�宸蹭笉鍙�鐢�
- **THEN** MCP SHALL 鎷掔粷 Apply 骞惰�存槑閲嶆柊鍙戠幇鎴栬�勫垝鐨勬�ラ�わ紝涓嶈嚜鍔ㄥ垏鎹㈣嚦鏈�鏂扮増鏈�

#### Scenario: 鏃у啓宸ュ叿鍘熷�嬪弬鏁拌皟鐢�

- **WHEN** 瀹㈡埛绔�浣跨敤鏃у啓宸ュ叿鐨勫師濮嬪弬鏁拌�屾湭鎻愪緵鎿嶄綔 Plan
- **THEN** MCP SHALL 杩斿洖鎿嶄綔棰勮�堝拰鏂扮殑 Apply 鐢ㄦ硶锛屼笖涓嶇洿鎺ュ啓鍏�
- **AND** 鍘熸湁 `plan_run`/`create_run`銆乣plan_import`/`apply_import` 璺�寰� SHALL 澶嶇敤鐩稿悓鎿嶄綔 Plan 鏈哄埗

### Requirement: MCP 鎵ц�岃窡韪�涓庢晠闅滄仮澶�

MCP SHALL 鎻愪緵 PlanExecution 鐘舵�佷笌鐭╅樀銆丷un 鐘舵�併�侀�愰�樼粨鏋溿�佹姤鍛婂強鏃㈡湁璇勫�′細璇濇墍闇�璇诲彇鑳藉姏銆傚�瑰悓涓�宸叉垚鍔� Apply 鐨勬搷浣� Plan 閲嶅�嶈皟鐢� SHALL 杩斿洖鍘熺粨鏋滆�屼笉鍐嶆�″啓鍏ワ紱姝ｅ湪搴旂敤鏃� SHALL 鎶ュ憡杩涜�屼腑銆傚钩鍙颁笉鏀�鎸佸箓绛夐噸鏀剧殑鎿嶄綔鍦ㄧ綉缁滅粨鏋滄湭鐭ユ椂 SHALL 鏄惧紡鎶ュ憡涓嶇‘瀹氱姸鎬佸苟鎸囧�兼煡璇㈡牳瀵癸紝涓嶈嚜琛岄噸鏂板垱寤恒��

#### Scenario: 宸插畬鎴愯�锋眰鐨勫搷搴斾涪澶�

- **WHEN** 鍚屼竴 MCP 杩涚▼宸茬粡璁板綍 Apply 鎴愬姛涓斿�㈡埛绔�閲嶈瘯鍚屼竴鎿嶄綔 Plan
- **THEN** MCP SHALL 杩斿洖鍘熻祫婧愭爣璇嗗拰缁撴灉锛屽钩鍙板啓鍏ユ�℃暟涓嶅�炲姞

#### Scenario: 鍐欒�锋眰缁撴灉鏈�鐭�

- **WHEN** 缃戠粶澶辫触瀵艰嚧鏃犳硶鍒ゅ畾涓嶆敮鎸佸钩鍙板箓绛夐敭鐨勫垱寤鸿�锋眰鏄�鍚︽垚鍔�
- **THEN** MCP SHALL 杩斿洖缁撴灉鏈�鐭ュ強鍏宠仈鏍囪瘑鍜屾牳瀵归�斿緞锛屼笉鑷�鍔ㄩ噸鏂板彂閫佸垱寤鸿�锋眰
- **AND** 杩涚▼閲嶅惎瀵艰嚧鎿嶄綔 Plan 涓㈠け鏃� SHALL 鏄庣‘瑕佹眰鍏堝彂鐜板拰鏍稿�瑰凡鏈夎祫婧�

#### Scenario: 鍒涘缓璁″垝涓庢墽琛岃�″垝鍒嗗紑

- **WHEN** BenchmarkPlan 宸插垱寤鸿�屾墽琛屽皻鏈� Apply
- **THEN** MCP SHALL 鍙�杩斿洖宸蹭繚瀛樼殑璁″垝锛屼笉鍒涘缓 PlanExecution 鎴栬皟鐢ㄧ洰鏍囨ā鍨�
- **AND** 鎵ц�� Apply 鎴愬姛鍚� SHALL 杩斿洖绋冲畾 PlanExecution 鏍囪瘑锛屽彲缁х画鏌ヨ�㈢煩闃典笌 Run 鎶ュ憡

### Requirement: MCP 宸ュ叿濂戠害鑷�鎻忚堪

宸ュ叿鍙戠幇 SHALL 杩斿洖鍚堟硶鐨勫�硅薄杈撳叆 Schema銆佸繀濉�瀛楁�点�佹搷浣滅被鍨嬬害鏉熷強鍙�璇绘垨鍐欏叆鎬ц川锛涜皟鐢ㄧ粨鏋� SHALL 鍚屾椂鎻愪緵 MCP 鏂囨湰鍐呭�瑰拰鏈哄櫒鍙�璇荤粨鏋勶紝閿欒�� SHALL 淇濈暀鍙�鐢ㄧ殑骞冲彴閿欒��浠ｇ爜銆佸瓧娈电粏鑺備笌鍏宠仈鏍囪瘑銆侻CP SHALL 澶嶇敤骞冲彴鏍￠獙鍜屽�¤�★紝涓嶅�嶅埗骞冲彴涓氬姟瑙勫垯銆�

#### Scenario: Agent 鍙戠幇骞惰皟鐢ㄥ垱寤鸿兘鍔�

- **WHEN** 瀹㈡埛绔�璇诲彇宸ュ叿娓呭崟骞堕�夋嫨涓�绉嶆搷浣�
- **THEN** Schema SHALL 鏍囪瘑璇ユ搷浣滅殑杈撳叆缁撴瀯锛屼笉瑕佹眰鐚滄祴浠绘剰 HTTP 璺�寰勩�佹柟娉曟垨鏁版嵁搴撹〃
- **AND** 鎴愬姛缁撴灉 SHALL 鍖呭惈鍚庣画姝ラ�ゆ墍闇�鐨勮祫婧愭爣璇嗗拰鐗堟湰

#### Scenario: 骞冲彴鎷掔粷瀛楁�垫垨鐗堟湰

- **WHEN** Platform API 杩斿洖閰嶇疆鎴栫増鏈�鏍￠獙閿欒��
- **THEN** MCP SHALL 杩斿洖瀵瑰簲缁撴瀯鍖栭敊璇�鍜屽彲鐢ㄧ粏鑺傦紝涓嶄吉閫犳垚鍔熺粨鏋滄垨闅愯棌澶辫触鍘熷洜
