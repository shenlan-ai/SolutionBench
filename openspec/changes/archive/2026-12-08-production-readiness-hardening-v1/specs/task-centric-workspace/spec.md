# Spec Delta

## ADDED Requirements

### Requirement: 璧勬簮鐩�褰曚笌涓嶅彲鍙樹换鍔″叧鑱�
Web SHALL 閫氳繃鐙�绔嬭祫婧愮洰褰曚笌璇︽儏 URL 缁勭粐 Task銆丼olution銆丅enchmarkPlan 鍜� Run锛汿ask SHALL 瀹氫箟鏁版嵁濂戠害锛岃�″垝 SHALL 鍥哄寲 TaskRevision銆丼olution revision銆丏atasetVersion 鍜� EvaluationBinding銆傝瘎瀹� SHALL 浣嶄簬杩愯�岃瘉鎹�涓�銆�

#### Scenario: 鐢ㄦ埛鎸夎祫婧愮洰褰曞畬鎴愯瘎娴�
- **WHEN** 鐢ㄦ埛浠庤祫婧愮洰褰曞垱寤哄苟鎵ц�岃�″垝
- **THEN** 璁″垝 SHALL 淇濆瓨涓嶅彲鍙樿祫婧愬紩鐢�锛岃�︽儏娣遍摼 SHALL 鍦ㄥ�瑰簲鐩�褰曚笂鎵撳紑 Drawer

## REMOVED Requirements

### Requirement: Task-first navigation
**Reason**: 宸叉壒鍑嗗苟瀹炵幇鐨勮祫婧愮洰褰曟祦绋嬫浛浠ｆ棫 Task 浜岀骇瀵艰埅锛屽綋鍓嶈�勮寖椤讳笌鍙�鐢ㄨ矾鐢变竴鑷淬��
**Migration**: 浣跨敤 `/tasks`銆乣/solutions`銆乣/plans`銆乣/runs` 绛夎祫婧愮洰褰曞強璇︽儏 Drawer锛屽叧鑱旈�氳繃 TaskVersion 淇濈暀銆�

### Requirement: Task-scoped resources
**Reason**: 璧勬簮鐩�褰曞凡鍏锋湁鐙�绔嬪叆鍙ｏ紝涓嶅啀鐢� Task 浜岀骇璺�鐢辩粍缁囧叏閮ㄨ祫婧愩��
**Migration**: 鍦ㄨ�″垝鍒涘缓鏃堕�夋嫨鍏煎�� Task銆丼olution revision銆丏atasetVersion 鍜� EvaluationBinding銆�

### Requirement: Task template reuse
**Reason**: 鎵ц�屽拰璇勬祴妯℃澘宸插彇浠ｆ棫 Task 鐢熶骇鐜�鑺傛ā鏉挎祦绋嬨��
**Migration**: 閫氳繃 SolutionTemplate 鍜� EvaluationTemplate 澶嶇敤鎵ц�屼笌璇勬祴锛孴ask 鐙�绔嬪畾涔夊悎鍚屻��

## MODIFIED Requirements

### Requirement: Resource-oriented workspace

Web SHALL 鐢ㄥ叕寮�璧勬簮鐩�褰曠粍缁囨ā鏉裤�佹暟鎹�闆嗐�乀ask銆丼olution銆丳lan 鍜� Run锛岄�氳繃缁撴灉涓婁笅鏂囧憟鐜� PlanExecution銆佹姤鍛婂拰璇勫�°��

#### Scenario: User opens the workspace

- **WHEN** 鍔犺浇宸ヤ綔鍙�
- **THEN** Web SHALL 鎻愪緵鍏�寮�璧勬簮鍏ュ彛锛屼笉鏄剧ず Provider銆丼tage Kit銆丷ubric 鎴栭�氱敤妯℃澘瀵艰埅

#### Scenario: User selects a Task

- **WHEN** 鎵撳紑 Task
- **THEN** 璇︽儏 SHALL 灞曠ず鏁版嵁濂戠害鍙婂叧鑱� Solution 鍜� Plan锛岄�氳繃璧勬簮璇︽儏璁块棶缁撴灉

#### Scenario: User selects a template

- **WHEN** 鎵撳紑妯℃澘
- **THEN** 璇︽儏 SHALL 灞曠ず鍙傛暟銆佺ず渚嬪拰鍏煎�逛俊鎭�锛屽疄渚嬪垱寤� SHALL 浣嶄簬 Solution 鎴� Plan 娴佺▼
