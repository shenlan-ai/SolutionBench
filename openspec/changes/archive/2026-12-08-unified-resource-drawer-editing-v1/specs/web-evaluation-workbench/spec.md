## ADDED Requirements

### Requirement: Unified resource drawer editing
Web SHALL 鍦� Dataset銆乀ask銆丼olution銆丅enchmarkPlan銆丼olutionTemplate銆丒valuationTemplate 璇︽儏鍙充晶鎶藉眽鎻愪緵缂栬緫鍏ュ彛锛屽苟鍑嗙‘棰勫～瀹屾暣鍙�鍐欓厤缃�銆�

#### Scenario: Edit a versioned resource
- **WHEN** 鐢ㄦ埛缂栬緫骞朵繚瀛樻ā鏉裤�佷换鍔°�佹柟妗堟垨璇勬祴璁″垝
- **THEN** Web SHALL 鍒涘缓涓嶅彲鍙樹慨璁㈠苟瀹氫綅鏂拌祫婧愶紝鍘熻祫婧愬拰鍘嗗彶蹇�鐓� SHALL 淇濇寔涓嶅彉

#### Scenario: Preserve a cancelled or failed draft
- **WHEN** 鐢ㄦ埛鍙栨秷缂栬緫鎴栦繚瀛樿�锋眰澶辫触
- **THEN** 鍙栨秷 SHALL 涓嶅啓鍏ワ紝澶辫触 SHALL 鏄剧ず閿欒��骞朵繚鐣欏畬鏁磋崏绋�

#### Scenario: Pending save and route change
- **WHEN** 淇濆瓨璇锋眰灏氭湭瀹屾垚
- **THEN** 褰撳墠鎶藉眽 SHALL 绂佹�㈤噸澶嶄繚瀛樸�佸彇娑堛�丒sc 鍜岄伄缃╁叧闂�
- **AND** 娴忚�堝櫒鍒囨崲璧勬簮鍚庢棫璇锋眰 SHALL 涓嶅姭鎸佹柊璺�鐢�

#### Scenario: Complex configuration survives editing
- **WHEN** 缂栬緫宸叉湁鏂规�堝弬鏁般�佹ā鏉� Manifest 鎴栬�″垝 binding銆佸垏鐗囧拰鎵ц�岀瓥鐣�
- **THEN** 鏈�淇�鏀瑰瓧娈� SHALL 瀹屾暣淇濈暀锛屽寘鎷� 0銆乫alse銆佸祵濂楀�硅薄鍜屾寚鏍囬槇鍊�

#### Scenario: Recheck editors after switching the benchmark solution
- **WHEN** 涓夐�� benchmark 鍒囨崲涓洪�氱敤 OpenAI 妯℃澘鏂规��
- **THEN** 鍏�绫诲疄闄呰祫婧� SHALL 浠嶈兘鍦ㄥ師鍙充晶鎶藉眽杩涘叆缂栬緫銆侀�勫～鍜屽彇娑�
- **AND** 鍙栨秷缂栬緫 SHALL 涓嶄骇鐢熸柊璧勬簮鎴栦慨鏀瑰凡鏈夋暟鎹�
- **AND** 妗岄潰涓庣獎灞忕殑淇濆瓨銆佸彇娑堝拰鍏抽棴鍔ㄤ綔 SHALL 鍙�杈撅紝椤甸潰 SHALL 鏃犳暣浣撴í鍚戞孩鍑�

#### Scenario: Short editor shares the drawer layout
- **WHEN** 鐢ㄦ埛鍦ㄦ�岄潰鎴栨墜鏈烘墦寮�鐭�琛ㄥ崟缂栬緫鍣�
- **THEN** 瀛楁�� SHALL 涓庢娊灞夋爣棰橀噰鐢ㄥ悓涓�闃呰�昏酱锛屼笖 SHALL 涓嶉噸澶嶅簲鐢ㄨ�︽儏瀹瑰櫒鐨勫唴杈硅窛
- **AND** 搴曢儴鎿嶄綔鏍� SHALL 涓嶉伄鎸¤緭鍏ュ瓧娈碉紱鐭�琛ㄥ崟鐨勬搷浣滄爮 SHALL 浣嶄簬鎶藉眽搴曢儴
