## MODIFIED Requirements

### Requirement: Results and human review

The Web application SHALL present Run metrics, case-level output and errors, cost and latency, review progress, reviewer decisions, conflicts, adjudication, and decision-report export. 杩愯�岃�︽儏 SHALL 浠呮彁渚涙憳瑕併�佷釜妗堢粨鏋滃強瀛樺湪璇勫�′細璇濇椂鐨勮瘎瀹￠〉绛撅紝SHALL NOT 鎻愪緵鍥哄畾鈥滅敤閲忎笌鎴愭湰鈥濃�滀簨浠垛�濋〉绛炬垨浜嬩欢杩炴帴鎻愮ず銆傜敤閲忎笌璐圭敤姹囨�� SHALL 閫氳繃宸查厤缃�璇勬祴鎸囨爣灞曠ず锛屼笉鎶婃棫姹囨�荤己鐪佸�艰�嗕负鐪熷疄鐢ㄩ噺銆傚悗鍙颁簨浠跺埛鏂� SHALL 淇濇寔鐢熸晥銆�

#### Scenario: User reviews failed cases

- **WHEN** a Run contains failed or uncertain cases
- **THEN** the user SHALL be able to filter or identify those cases and inspect input, reference output, normalized output, and error details

#### Scenario: User resolves a review conflict

- **WHEN** reviewers submit different verdicts and the session requires adjudication
- **THEN** the Web SHALL expose the conflict and allow an adjudicator to record the final verdict

#### Scenario: User exports a decision

- **WHEN** a Plan execution has a decision report
- **THEN** the Web SHALL provide deterministic JSON export and preserve the report identifier and content hash

#### Scenario: Inspect configured usage metrics

- **WHEN** 鐢ㄦ埛鏌ョ湅閰嶇疆浜� Token 鎸囨爣鐨勮繍琛�
- **THEN** 鎽樿�� SHALL 灞曠ず杩欎簺鎸囨爣鐨勭湡瀹炵粨鏋�
- **AND** 璇︽儏 SHALL NOT 鍑虹幇鍥哄畾鐢ㄩ噺鎴栦簨浠堕〉绛惧強浜嬩欢娴佺姸鎬�
- **AND** 鏈�閰嶇疆鐢ㄩ噺鎸囨爣鏃� SHALL NOT 棰濆�栨坊鍔犵敤閲忔眹鎬�

#### Scenario: 涓�妗堝垪琛ㄤ笌鍙充晶璇佹嵁

- **WHEN** 鐢ㄦ埛杩涘叆涓�妗堢粨鏋滈〉绛�
- **THEN** 椤甸潰 SHALL 浠呮樉绀哄叡浜�缁撴灉琛ㄣ�佺瓫閫夈�佸垎椤靛拰蹇呰�佺姸鎬侊紝涓嶈嚜鍔ㄥ姞杞芥垨鍦ㄨ〃鏍间笅鏂瑰憟鐜伴�栨潯璇︽儏
- **AND** 琛ㄦ牸 SHALL 灞呬腑鏄剧ず缁撴灉搴忓彿銆佺姸鎬併�佸噯纭�鐨勮緭鍑�/閿欒��涓庡欢杩燂紝涓嶄互鍐呴儴ID涓烘爣棰橈紝浠呭湪瀛樺湪闊抽�戝厓鏁版嵁鏃跺憟鐜伴煶棰戝垪锛屼笉鍥哄畾鍛堢幇缂虹渷璐圭敤
- **WHEN** 鐢ㄦ埛鐐瑰嚮鎴栭敭鐩樻縺娲荤粨鏋滆��
- **THEN** Web SHALL 鎸夋墍閫夌粨鏋滃姞杞界嫭绔嬪彸渚ц�︽儏锛屾樉绀虹湡瀹炲�栭儴鐢ㄤ緥鍚嶇О涓庡畬鏁磋緭鍏ャ�佸弬鑰冩暟鎹�銆佹爣鍑嗗寲杈撳嚭銆佸師濮嬭緭鍑哄拰閿欒��
- **AND** 鍔犺浇涓庡け璐� SHALL 鍦ㄨ�︽儏渚ф爮鍛堢幇锛屼笉鏄剧ず鍙︿竴鏉＄敤渚嬬殑鏃ф暟鎹�
- **WHEN** 鐢ㄦ埛鍏抽棴璇︽儏鎴栨寜Escape
- **THEN** Web SHALL 鍙�鍏抽棴鐢ㄤ緥渚ф爮锛屼繚鐣欒繍琛岃�︽儏銆佺瓫閫夊拰琛ㄦ牸浣嶇疆锛屽苟鎭㈠�嶅叆鍙ｇ劍鐐�
- **AND** 涓�鑻辨枃妗岄潰鍙婄獎灞� SHALL 淇濇寔鍙�璇汇�侀敭鐩樺彲鎿嶄綔涓旀棤椤甸潰妯�鍚戞孩鍑�

### Requirement: Page-level information hierarchy

Web SHALL 鍏堝睍绀鸿祫婧愬悕绉般�佸綋鍓嶇姸鎬佷笌涓昏�佹搷浣滐紝鍐嶉�氳繃缁撴瀯鍖栧尯鍩熸垨娓愯繘灞曞紑鏄剧ず娆¤�侀厤缃�鍜屾妧鏈�缁嗚妭銆俆ask SHALL 鍙�瀹氫箟鏁版嵁濂戠害锛岃瘎娴嬩笌璇勫�� SHALL 閫氳繃璁″垝鍜岃繍琛岃瘉鎹�缁勭粐銆�

#### Scenario: 鎬昏�堜繚鎸佸彧璇�
- **WHEN** 鐢ㄦ埛鎵撳紑鎬昏��
- **THEN** Web SHALL 灞曠ず璧勬簮缁熻�′笌鏈�杩戞椿鍔�锛岃�︽儏鍏ュ彛 SHALL 鎸囧悜鍏蜂綋璧勬簮

#### Scenario: 鏌ョ湅 Task 瀹氫箟
- **WHEN** 鐢ㄦ埛鎵撳紑 Task 璇︽儏
- **THEN** Web SHALL 灞曠ず杈撳叆銆佽緭鍑恒�佸弬鑰冩暟鎹�銆佽祫浜� Schema 鍜屽叧鑱旇祫婧愶紝涓嶆坊鍔犺瘎娴嬬瓥鐣ョ紪杈�

#### Scenario: 瀵嗛泦鍒涘缓琛ㄥ崟
- **WHEN** 鐢ㄦ埛鍒涘缓 Solution銆丅enchmarkPlan銆丏ataset 鎴� Task
- **THEN** 鍙�閫夐珮绾у弬鏁� SHALL 浣跨敤娓愯繘灞曞紑锛屾彁浜ゆ搷浣� SHALL 淇濇寔鍙�鍙戠幇

#### Scenario: 绌鸿祫婧愮洰褰�
- **WHEN** 璁″垝銆佽繍琛屻�佺増鏈�鎴栬瘎瀹℃病鏈夋暟鎹�
- **THEN** 绌烘�� SHALL 绱у噾骞舵彁渚涢�傚綋鐨勫悗缁�鎿嶄綔鎴栬�存槑

#### Scenario: 璇勫�″睘浜庤繍琛岃瘉鎹�
- **WHEN** 鐢ㄦ埛鏌ョ湅鍖呭惈 human-review 鐨勮繍琛�
- **THEN** 缁撴灉鍖哄煙 SHALL 灞曠ず璇勫�¤繘搴︺�佸啿绐佸拰瑁佸喅锛屼笉寤虹珛鐙�绔� Task 璇勫�￠〉闈�

#### Scenario: 鏌ョ湅缁撴瀯鍖栫粨鏋�
- **WHEN** 鐢ㄦ埛妫�鏌ヨ緭鍑恒�佸凡閰嶇疆鐨勭敤閲忔垨璐圭敤鎸囨爣
- **THEN** 甯歌�佸瓧娈典笌鎸囨爣 SHALL 缁撴瀯鍖栨樉绀猴紝鍘熷�� JSON SHALL 鍙�杩涘叆閫傚綋鐨勬妧鏈�缁嗚妭鍖哄煙
- **AND** 杩愯�岃�︽儏 SHALL NOT 鏄剧ず鐙�绔嬬敤閲忔垨浜嬩欢椤电��

#### Scenario: 妗岄潰涓庣Щ鍔ㄥ竷灞�
- **WHEN** 鐢ㄦ埛杩炵画璋冩暣绐楀彛瀹藉害
- **THEN** 鍒� SHALL 鎸夌‘瀹氱殑鏂�鐐规敹缂╋紝涓嶄骇鐢熼〉闈㈡í鍚戞孩鍑�

### Requirement: Human-readable visible identifiers

The Web application SHALL prioritize names, versions, timestamps, states, and user-provided external identifiers in normal views. Technical resource identifiers, configuration hashes, environment hashes, and raw internal case identifiers SHALL NOT be rendered as primary user-facing labels. 鏅�閫氭寚鏍囨憳瑕� SHALL NOT 灞曠ず鍏�寮忓紩鎿庣増鏈�涓叉垨瀹氫箟鍝堝笇锛涙寚鏍囧悕绉般�佺粨鏋溿�佹牱鏈�鏁板拰浼樺寲鏂瑰悜 SHALL 淇濇寔鍙�璇汇��

#### Scenario: Run is displayed

- **WHEN** a Run is shown in a list or detail header
- **THEN** the Web SHALL show its Task, Dataset, Solution, status, and time rather than the internal Run ID

#### Scenario: Dataset and Plan are displayed

- **WHEN** a Dataset or Benchmark Plan is listed
- **THEN** the Web SHALL show its name, description, version, size, or date rather than the internal Database ID

#### Scenario: Technical detail is needed

- **WHEN** an advanced JSON editor or exported report is opened
- **THEN** technical identifiers MAY remain available in that explicit technical context

#### Scenario: Inspect a formula metric summary

- **WHEN** 鐢ㄦ埛鍦ㄤ腑鑻辨枃妗岄潰鎴栫獎灞忔煡鐪嬭繍琛屾寚鏍囧崱鐗�
- **THEN** 鍗＄墖 SHALL 鏄剧ず鎸囨爣鍚嶇О銆佺粨鏋溿�佹牱鏈�鏁板強瀛樺湪鐨勪紭鍖栨柟鍚�
- **AND** 鍗＄墖 SHALL NOT 鏄剧ず鎴栨嫾鎺ュ唴閮ㄥ叕寮忕増鏈�涓庡搱甯�
- **AND** API 鍙婂�煎嚭鏁版嵁 SHALL 淇濈暀鍘熸寚鏍囩増鏈�渚涜拷婧�
