# Spec Delta

## ADDED Requirements

### Requirement: Edit immutable resources inside their detail drawer

Web SHALL 鍦� Task 鍜� EvaluationTemplate 璇︽儏鍐呮彁渚涚紪杈戜笌鍙栨秷锛岄�勫～鍏ㄩ儴瀹氫箟锛涗繚瀛� SHALL 鍒涘缓鏂扮殑涓嶅彲鍙樿祫婧愯�屼笉瑕嗙洊鏉ユ簮锛屽苟鏄庣‘璇存槑鏂颁慨璁㈤渶鏄惧紡缁戝畾鎵嶇敓鏁堛��

#### Scenario: Revise a Task
- **WHEN** 鐢ㄦ埛缂栬緫 Task 骞舵彁浜ゆ湁鏁堝畾涔�
- **THEN** Web SHALL 浣跨敤鏂扮殑鍞�涓� ID 鍙﹀瓨涓嶅彲鍙� Task锛屼繚鐣欏畬鏁磋緭鍏ャ�佽緭鍑恒�佸弬鑰冨拰璧勪骇濂戠害锛屼笉鍔犲叆鎸囨爣閰嶇疆
- **AND** 鍘� Task銆丼olution 鍜� Plan SHALL 涓嶅彉锛岀晫闈� SHALL 鎻愮ず涓烘柊 Task 鍒涘缓鍏煎�� Solution 鍜� Plan

#### Scenario: Revise an evaluation template
- **WHEN** 鐢ㄦ埛缂栬緫鍐呯疆鎴栫敤鎴疯瘎娴嬫ā鏉垮苟鎻愪氦
- **THEN** Web SHALL 瀹屾暣棰勫～瀹氫箟骞朵繚瀛樻湭鍗犵敤鐨� (id, version)锛岀敱鏈嶅姟绔�鏍囪�颁负鐢ㄦ埛妯℃澘锛屼笉澶嶅埗鏈嶅姟绔�鏉ユ簮銆丠ash 鎴栨椂闂�
- **AND** 鍘嗗彶 Plan 蹇�鐓� SHALL 涓嶅彉锛屾柊 Plan SHALL 鏄惧紡閫夋嫨鏂扮増鏈�

#### Scenario: Cancel or navigate away
- **WHEN** 鐢ㄦ埛鍙栨秷缂栬緫鎴栧垏鎹㈣祫婧愯矾鐢�
- **THEN** Web SHALL 閫�鍑鸿�ヨ祫婧愯崏绋夸笖涓嶆彁浜わ紱鍙栨秷 SHALL 杩斿洖褰撳墠璧勬簮闃呰�昏�嗗浘

#### Scenario: Save fails or is pending
- **WHEN** 璇锋眰澶辫触鎴栧畾涔夐噸澶�
- **THEN** Web SHALL 鏄剧ず閿欒��骞朵繚鐣欒崏绋夸互渚夸慨姝�
- **WHEN** 淇濆瓨涓�
- **THEN** 琛ㄥ崟鍜屽叧闂�/鍙栨秷 SHALL 閿佸畾锛岄槻姝㈤噸澶嶆彁浜ゆ垨缁撴灉璺宠浆鍒板凡绂诲紑鐨勮祫婧�

#### Scenario: Save succeeds
- **WHEN** 鏂颁慨璁�淇濆瓨鎴愬姛
- **THEN** Web SHALL 鍒锋柊鐩�褰曘�佸垏鎹㈠埌鏂拌祫婧愯�︽儏 URL锛屽埛鏂板悗浠嶅彲璁块棶璇ヨ祫婧�

#### Scenario: Read and edit on desktop and phone
- **WHEN** 鐢ㄦ埛鍦� 1440px銆�375px 鎴� 320px 浠ュ強涓�鏂囨垨鑻辨枃鐣岄潰缂栬緫
- **THEN** 缂栬緫銆佸彇娑堛�佷繚瀛樺拰閿欒�� SHALL 鍙�璁块棶锛屾娊灞夊叧闂� SHALL 鍥哄畾涓斾笉瑕嗙洊琛ㄥ崟锛孞SON SHALL 淇濈暀琛岀粨鏋勪笖鏃犻〉闈㈡í鍚戞孩鍑�
