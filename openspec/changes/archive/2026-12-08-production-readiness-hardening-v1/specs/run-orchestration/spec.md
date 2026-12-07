# Spec Delta

## ADDED Requirements

### Requirement: 鎴愬姛 Case 妫�鏌ョ偣鏀�鎸佹仮澶�
Worker SHALL 鍦ㄥ彂甯� Case 杩涘害鍓嶆寔涔呬繚瀛樼粨鏋滐紱杩愯�岄噸璇� SHALL 澶嶇敤鎴愬姛妫�鏌ョ偣鍙婂叾璐圭敤銆乽sage 涓庡師濮嬭瘉鎹�锛屼笉鍐嶆�¤皟鐢ㄨ繖浜� Case 鐨� Provider銆�

#### Scenario: Worker 鍦ㄩ儴鍒� Case 瀹屾垚鍚庨噸鍚�
- **WHEN** 鏈�瀹屾垚杩愯�屽啀娆¤��鎵ц��
- **THEN** 宸叉垚鍔熺殑 Case SHALL 鐩存帴鍙備笌姹囨�伙紝鍙�鏈夋湭鎴愬姛鐨� Case SHALL 鍐嶆�℃墽琛�

### Requirement: Outbox dispatch is safe under concurrent publishers
Outbox 鍙戝竷鍣� SHALL 鍘熷瓙璁ら�嗘秷鎭�骞跺湪鏈夋晥绉熺害鍐呴伩鍏嶅苟鍙戞姇閫掞紱纭�璁ゅ墠宕╂簝 SHALL 鍏佽�哥�熺害鍒版湡閲嶈瘯锛岄槦鍒楀箓绛夐敭 SHALL 灏嗗凡瀛樺湪鐨勫悓涓�浠诲姟瑙嗕负鎴愬姛鎶曢�掋��

#### Scenario: Two dispatchers process one message
- **WHEN** 涓や釜鍙戝竷鍣ㄥ疄渚嬪苟鍙戣繍琛�
- **THEN** 浠呬竴涓�瀹炰緥 SHALL 璁ら�嗗苟鍙戝竷娑堟伅锛屽彟涓�瀹炰緥 SHALL 瑙傚療鍒板凡璁ら�嗘垨宸插彂甯冪姸鎬�

### Requirement: Run completion refreshes dependent evidence
Run 杈惧埌缁堟�佹椂锛岀粨鏋溿�佹寚鏍囥�佽瘎瀹″拰 PlanExecution 瑙嗗浘 SHALL 浠庡悓涓�浜嬩欢娓告爣鍒锋柊锛屼笉闇�瑕佹暣椤甸噸杞姐��

#### Scenario: Run succeeds while the detail is open
- **WHEN** 鏀跺埌褰撳墠 Run 鐨勭粓鎬佷簨浠�
- **THEN** 瀹㈡埛绔� SHALL 鍒锋柊 Run銆丆ase 缁撴灉銆佹寚鏍囦笌璇勫�★紝骞跺仠姝㈡椿鍔ㄨ疆璇�

