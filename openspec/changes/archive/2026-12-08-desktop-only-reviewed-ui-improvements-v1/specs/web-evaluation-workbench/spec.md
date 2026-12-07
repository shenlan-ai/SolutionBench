## ADDED Requirements

### Requirement: Dataset catalog search and current version summary
鏁版嵁闆嗙洰褰� SHALL 浣跨敤鍏变韩鎼滅储鎺т欢鎸夊悕绉板拰璇存槑鎼滅储锛屽苟鍦ㄥ叡浜�琛ㄦ牸灞曠ず鏈�鏂扮増鏈�涓庤�ョ増鏈�鐢ㄤ緥鏁般�傛渶鏂扮増鏈� SHALL 涓哄凡鍙戝竷 DatasetVersion 涓�鐗堟湰鍙锋渶澶х殑璁板綍锛孲HALL 涓嶄緷璧栨帴鍙ｆ帓搴忔垨绱�鍔犲巻鍙茬増鏈�鐨勭敤渚嬫暟锛涘彛寰勮�存槑 SHALL 浣跨敤鐩搁偦鍏变韩闂�鍙枫��

#### Scenario: Search and clear a dataset catalog
- **WHEN** 鐢ㄦ埛杈撳叆甯﹂�栧熬绌虹櫧鎴栦笉鍚屽ぇ灏忓啓鐨勫悕绉�/璇存槑鐗囨��
- **THEN** SHALL 鍙�鏄剧ず鍖归厤鏁版嵁闆嗭紱娌℃湁鍖归厤 SHALL 涓庣┖鐩�褰曞尯鍒嗭紝娓呴櫎 SHALL 鎭㈠�嶅叏閮�
- **AND** 鎼滅储 SHALL 涓嶆竻闄ら�変腑闆嗗悎鎴栨敼鍙樺�煎嚭瀵硅薄锛屾墦寮�鍙婂叧闂�鍙充晶缂栬緫鍣� SHALL 淇濈暀鎼滅储

#### Scenario: Show version and case counts accurately
- **WHEN** 鐗堟湰鍒楄〃涔卞簭銆佽法椤点�佸瓨鍦ㄥ�氬巻鍙茬増鏈�銆侀浂鐢ㄤ緥鎴栧皻鏈�鏈夌増鏈�
- **THEN** SHALL 浠庡畬鏁寸増鏈�缁撴灉閫夋嫨鏈�澶х増鏈�鍙峰苟鏄剧ず璇ョ増鏈� case_count锛岄浂 SHALL 涓� 0锛屾棤鐗堟湰 SHALL 涓衡�滄殏鏃犵増鏈� / 鈥斺��
- **AND** SHALL 涓嶆洿鏀规暟鎹�闆嗙洰褰曢『搴忋�佸巻鍙茬増鏈�銆佺紪杈�/瀵煎叆鎴栬�″垝鍥哄畾鐗堟湰琛屼负

#### Scenario: Resolve catalog metadata independently
- **WHEN** 鏌愯�岀増鏈�鏌ヨ��浠嶅湪鍔犺浇銆佸け璐ユ垨鐢ㄦ埛閲嶈瘯
- **THEN** SHALL 鏄剧ず鍔犺浇鎴栧け璐ヤ笌閲嶈瘯锛屼笉鍋囨樉绀� 0锛涘叾浠栨暟鎹�闆嗗強鍏跺悕绉� SHALL 淇濇寔鍙�鐢�锛岄噸璇� SHALL 涓嶆墦寮�璇︽儏鎴栧啓璧勬簮
- **AND** SHALL 澶嶇敤鏃㈡湁鐗堟湰鏌ヨ�㈢紦瀛樺拰澶辨晥鏈哄埗锛涙垚鍔熷垱寤�/淇濆瓨/瀵煎叆鍚� SHALL 璇诲彇鏂版暟鎹�锛屾悳绱㈤敭鍏� SHALL 涓嶉噸澶嶅彂璧风増鏈�鏌ヨ��

#### Scenario: Preserve desktop catalog accessibility
- **WHEN** 鍦ㄤ腑鑻辨枃妗岄潰绐楀彛浠ラ紶鏍囥�乀ab銆丼hift+Tab銆佽緭鍏ユ竻绌恒�丒scape 闂�鍙峰強 reduced motion 鎿嶄綔鐩�褰�
- **THEN** SHALL 淇濇寔鍙�瑙佺劍鐐广�佸叡浜� HeroUI 琛ㄦ牸/鎼滅储銆佸眳涓�鍗曞厓鏍笺�佹爣棰樺眰绾у拰鏃犳暣椤垫í鍚戞孩鍑�
- **AND** SHALL 淇濈暀鍓嶄簲椤瑰凡鎵瑰噯鐨勮�︽儏鐘舵�併�佹湭淇�鏀圭�佺敤淇濆瓨鍜屼换鍔¤崏绋夸繚鎶わ紝涓嶆柊澧炶�存槑灏忓瓧鎴栨姌鍙犺〃鏍�

### Requirement: Resource detail links expose resolution states
Task銆丏ataset銆丼olutionTemplate銆丒valuationTemplate銆丼olution銆丅enchmarkPlan 涓� Run 鐨勮�︽儏璺�鐢� SHALL 鍦ㄥ悓涓�鍙充晶鏍忓唴鍖哄垎鍔犺浇銆佽祫婧愪笉瀛樺湪銆佸姞杞藉け璐ュ拰宸插氨缁�锛沀RL 鍚�璧勬簮 ID 鏃� SHALL 涓嶉潤榛樻樉绀虹洰褰曡�岄殣钘忓弽棣堛�傛牳蹇冪姸鎬� SHALL 鍙�瑙侊紝娆＄骇瑙ｉ噴 SHALL 浣跨敤鍏变韩闂�鍙枫��

#### Scenario: Resolve a direct detail link
- **WHEN** 鐢ㄦ埛鐩存帴杩涘叆銆佸埛鏂版垨閫氳繃鍘嗗彶鎭㈠�嶈�︽儏閾炬帴锛屼笖璧勬簮灏氭湭鍦ㄧ洰褰曠紦瀛樹腑
- **THEN** SHALL 鏄剧ず姝ｅ湪鍔犺浇璧勬簮锛岃�诲彇瀵瑰簲璇︽儏锛涙垚鍔熷悗 SHALL 鍦ㄥ悓涓�鍙充晶鏍忔樉绀哄師缂栬緫鍣ㄦ垨杩愯�岀粨鏋�
- **AND** SHALL 涓嶅洜鐩�褰曞皻鏈�鍔犺浇鎴栨湭鍖呭惈璧勬簮鑰屾彁鍓嶅０绉颁笉瀛樺湪锛屼笉灞曠ず鍏朵粬 ID 鐨勮繃鏈熸暟鎹�

#### Scenario: Resource is missing or unavailable
- **WHEN** 璇︽儏鎺ュ彛杩斿洖 404
- **THEN** SHALL 鏄剧ず璧勬簮涓嶅瓨鍦�锛涚綉缁滃け璐ャ�佹潈闄愭嫆缁濄��5xx 鎴栧搷搴旇韩浠戒笉鍖归厤 SHALL 鏄剧ず鍔犺浇澶辫触鑰岄潪涓嶅瓨鍦�
- **AND** SHALL 鎻愪緵閲嶈瘯鍙婅繑鍥炵洰褰曪紝閲嶈瘯涓� SHALL 鏄剧ず鍔犺浇骞堕樆姝㈤噸澶嶉噸璇曪紝涓嶆硠闇插唴閮ㄦ湇鍔￠敊璇�

#### Scenario: Resolve a versioned template
- **WHEN** 璺�鐢辨寚瀹氭ā鏉� id@version锛岀洰褰曠紦瀛樹腑涓嶅瓨鍦ㄨ�ュ叿浣撶増鏈�
- **THEN** SHALL 浣跨敤鏃㈡湁妯℃澘璇︽儏鎺ュ彛鐨� version 鍙傛暟璇诲彇锛屽苟鏍￠獙杩斿洖鏍囪瘑涓庣増鏈�
- **AND** 鐗堟湰涓嶅瓨鍦� SHALL 涓嶅洖閫�鍒板叾浠栫増鏈�锛涙棤鐗堟湰鍘嗗彶閾炬帴 SHALL 缁х画鍏煎�规棦鏈夊尮閰嶈�屼负

#### Scenario: Leave a pending or failed detail
- **WHEN** 鐢ㄦ埛閫氳繃鍏抽棴銆丒scape 鎴栬繑鍥炵洰褰曠�诲紑灏氭湭灏辩华鐨勮�︽儏锛屾垨鏀逛负鍙︿竴涓�璧勬簮閾炬帴
- **THEN** SHALL 淇濈暀姝ｇ‘鐩�褰� URL 涓庨敭鐩樺彲璁块棶鎬э紱鏃ц�锋眰鏅氬埌 SHALL 涓嶉噸鏂版墦寮�渚ф爮鎴栬�嗙洊鏂拌祫婧�
- **AND** 姝ｅ父璇︽儏涓�鐨勬湭淇�鏀逛繚瀛樸�佷换鍔¤崏绋夸繚鎶や笌杩愯�屽畬鎴�/鎴愬姛鐜囪〃杈� SHALL 淇濇寔宸叉壒鍑嗚�屼负锛屼笉鏂板�� API 鍐欒�锋眰

### Requirement: Run completion is separate from call success
杩愯�岃�︽儏 SHALL 涓哄畬鎴愮櫨鍒嗘瘮涓庤繘搴︽潯鎻愪緵鏄庣‘鍙�瑙佺殑鈥滃畬鎴愯繘搴︹�濇爣绛惧拰鏃犻殰纰嶅悕绉帮紱SHALL 淇濇寔鐙�绔嬬郴缁熸墽琛屾垚鍔熺巼鍙婃垚鍔�/澶辫触缁熻�★紝涓嶄娇鐢ㄥ畬鎴愭瘮渚嬫浛浠ｆ垚鍔熺巼鎴栫敤鎴锋寚鏍囥�傝繍琛岀洰褰� SHALL 鏍囨槑涓�妗堟瘮鍊兼槸宸插畬鎴愭暟锛屽苟灏嗘祦绋嬬姸鎬佺О涓衡�滆繍琛岀姸鎬佲�濄�傝�存槑 SHALL 浣跨敤鍏变韩闂�鍙锋彁绀猴紝涓嶆柊澧炶�存槑灏忓瓧銆�

#### Scenario: Completed run with failed calls
- **WHEN** Run 鐘舵�佷负 succeeded 涓斿叏閮ㄤ釜妗堣皟鐢ㄥけ璐�
- **THEN** 瀹屾垚杩涘害 SHALL 鏄剧ず 100%锛岀郴缁熸墽琛屾垚鍔熺巼 SHALL 鏄剧ず 0%锛屾垚鍔�/澶辫触 SHALL 涓庢帴鍙ｄ竴鑷达紝娴佺▼鐘舵�佷粛鏄剧ず宸插畬鎴�
- **AND** 瀹屾垚杩涘害涓庣姸鎬佹爣绛炬梺鐨勯棶鍙� SHALL 瑙ｉ噴娴佺▼瀹屾垚涓嶄唬琛ㄨ皟鐢ㄦ垚鍔熸垨绛旀�堟�ｇ‘锛屾敮鎸佹偓鍋溿�侀敭鐩樿仛鐒﹀強 Escape 鍏抽棴

#### Scenario: Running, empty or interrupted run
- **WHEN** 杩愯�岄儴鍒嗗畬鎴愩�佹帓闃熴�佹�讳釜妗堜负闆躲�佸け璐ユ垨鍙栨秷
- **THEN** 瀹屾垚杩涘害 SHALL 鐢� completed_cases 涓� total_cases 璁＄畻锛岄浂涓�妗堟樉绀� 0% 涓旀棤闈炴硶鏁板�硷紱鏈�澶勭悊涓�妗� SHALL 涓嶈��璁′綔澶辫触
- **AND** 鏃犵郴缁熸垚鍔熺巼鏃� SHALL 淇濈暀鐮存姌鍙凤紱杩愯�岀姸鎬佹洿鏂板悗 SHALL 鍒锋柊瀹屾垚杩涘害鍜岀郴缁熺粺璁★紝涓嶉�氳繃鐘舵�佸己琛屽皢杩涘害璁句负 100%

#### Scenario: Preserve result navigation and metrics
- **WHEN** 鐢ㄦ埛鏌ョ湅涓�鑻辨枃妗岄潰鍒楄〃銆佹墦寮�骞跺叧闂�杩愯�岃�︽儏鎴栧垏鎹�涓�妗堢粨鏋�
- **THEN** SHALL 淇濈暀鏃㈡湁鍙充晶鏍忚矾鐢便�佸師濮嬬粺璁″�笺�佽嚜瀹氫箟鎸囨爣銆佸彇娑堜笌鎶ュ憡鍔ㄤ綔锛屼笉鍙戠敓椤甸潰妯�鍚戞孩鍑�
- **AND** SHALL 涓嶆柊澧� API 鍐欒�锋眰銆佸悗绔�缁熻�¤�勫垯鎴栧�栭儴璇勬祴璋冪敤

### Requirement: Overview recent plans use creation time
鎬昏�堟渶杩戣�″垝 SHALL 鎸� created_at 瀵瑰畬鏁磋�″垝鍒楄〃鎸夋椂闂村�掑簭鍚庡彇鍓� 4 椤癸紝涓嶄緷璧� API 杩斿洖椤哄簭锛汼HALL 淇濈暀鍘熻�″垝璇︽儏閾炬帴涓庡垪琛ㄦ暟鎹�锛屼笉淇�鏀瑰叡浜�缂撳瓨涓�鐨勮�″垝椤哄簭銆�

#### Scenario: API returns plans out of order
- **WHEN** 鎬昏�堟敹鍒拌秴杩� 4 椤广�佹寜鍚嶇О鎴栧叾浠栭『搴忚繑鍥炵殑璁″垝
- **THEN** 鏈�杩戣�″垝 SHALL 灞曠ず鍒涘缓鏃堕棿鏈�鏂扮殑 4 椤癸紝鏈�鏂伴」鍦ㄩ�栦綅
- **AND** SHALL 鎸夋椂闂村�兼瘮杈冧笉鍚屾椂鍖烘椂闂达紝涓嶆寜鏃堕棿瀛楃�︿覆瀛楀吀搴忔瘮杈�

#### Scenario: Equal or unknown creation times
- **WHEN** 澶氫釜璁″垝鍒涘缓鏃堕棿鐩稿悓鎴栧瓨鍦ㄧ己澶�/涓嶅彲瑙ｆ瀽鏃堕棿
- **THEN** 鐩稿悓鏃堕棿 SHALL 淇濇寔鍘熺浉瀵归『搴忥紝鏈�鐭ユ椂闂� SHALL 鎺掑湪宸茬煡鏃堕棿涔嬪悗
- **AND** 涓嶈冻 4 椤� SHALL 鍏ㄩ儴灞曠ず锛屾湭鐭ユ椂闂存樉绀衡�溾�斺�濓紝绌哄垪琛� SHALL 淇濈暀鍘熸湁绌烘��

#### Scenario: Open a recent plan
- **WHEN** 鐐瑰嚮鎺掑簭鍚庣殑鏌愪竴鏈�杩戣�″垝
- **THEN** SHALL 鎵撳紑璇ヨ�岀殑璁″垝璇︽儏鍙充晶缂栬緫鏍忥紝URL 鏍囪瘑璇ヨ�岃�″垝
- **AND** 鏌ョ湅鍏ㄩ儴 SHALL 淇濇寔鍘熺洰褰曞叆鍙ｏ紝涓嶅洜鎬昏�堝睍绀烘帓搴忔敼鍙樼洰褰曟暟鎹�椤哄簭

### Requirement: Resource saves require an actual draft change
宸叉湁 Task銆丏ataset銆丼olutionTemplate銆丒valuationTemplate銆丼olution 涓� BenchmarkPlan 缂栬緫鍣� SHALL 鍦ㄥ綋鍓嶈崏绋夸笌鎵撳紑鏃剁殑鍒濆�嬭崏绋跨浉鍚屾椂绂佺敤淇濆瓨锛汼HALL 鍚屾椂闃叉�㈣〃鍗曟彁浜ょ粫杩囩�佺敤鐘舵�併�傛柊寤鸿祫婧愭祦绋� SHALL 淇濇寔鍘熸湁鍒涘缓涓庢牎楠岃�勫垯銆�

#### Scenario: Open an existing resource without changes
- **WHEN** 鎵撳紑浠讳竴宸叉湁璧勬簮缂栬緫鍣ㄥ苟杩涘叆鏈�鍚庝竴姝ワ紝鏈�鏀瑰彉浠讳綍閰嶇疆
- **THEN** 淇濆瓨 SHALL 绂佺敤锛岃嚜鍔ㄧ敓鎴愮殑鏂颁慨璁� ID 鎴栫増鏈� SHALL 涓嶇畻鐢ㄦ埛淇�鏀�
- **AND** 涓婁竴姝ャ�佷笅涓�姝ャ�佹ā寮忎笌涓氬姟椤电�惧垏鎹� SHALL 浠嶇劧鍙�鐢�

#### Scenario: Change and restore a draft
- **WHEN** 淇�鏀瑰悕绉般�佸弬鏁版垨浠讳竴姝ラ厤缃�
- **THEN** 淇濆瓨 SHALL 鍦ㄦ弧瓒冲師鏈夊繀濉�鏉′欢鏃跺惎鐢�
- **AND** 鎭㈠�嶅師鍐呭�� SHALL 鍐嶆�＄�佺敤锛汮SON 浠呯缉杩涗笌瀵硅薄閿�椤哄簭鍙樺寲 SHALL 涓嶆瀯鎴愪慨鏀�

#### Scenario: Save fails or succeeds in the same editor
- **WHEN** 淇�鏀瑰悗鐨勮祫婧愪繚瀛樺け璐�
- **THEN** SHALL 淇濈暀鑽夌�垮苟鍏佽�搁噸璇�
- **AND** Dataset 鍦ㄥ師缂栬緫鍣ㄦ垚鍔熶繚瀛樺悗 SHALL 浠ュ垰淇濆瓨閰嶇疆浣滀负鏂板熀鍑嗗苟绂佺敤淇濆瓨锛屽啀淇�鏀� SHALL 閲嶆柊鍚�鐢�

#### Scenario: Preserve task save and leave
- **WHEN** 宸蹭慨鏀逛换鍔″苟閫夋嫨淇濆瓨骞剁�诲紑
- **THEN** SHALL 娌跨敤绗� 01 椤逛繚瀛樺苟绂诲紑鐨勭湡瀹炰繚瀛樹笌鍘熷�艰埅琛屼负锛屼笉鍥犳櫘閫氫繚瀛樼�佺敤閫昏緫鑰屽彈闃�

### Requirement: Task editor unsaved draft protection
浠诲姟缂栬緫鍣� SHALL 鍦ㄦ湁鏈�淇濆瓨淇�鏀规椂淇濇姢鑽夌�匡紝绂诲紑纭�璁� SHALL 浣跨敤鐜版湁寮圭獥缁勪欢骞舵彁渚涒�滀繚瀛樺苟绂诲紑鈥濃�滄斁寮冧慨鏀光�濄�傝崏绋� SHALL 涓嶅啓鍏ユ祻瑙堝櫒鎸佷箙鍖栧瓨鍌�锛屽彧鏈夋槑纭�淇濆瓨鎵嶅啓鍏ユ湇鍔＄��鏂颁慨璁�銆�

#### Scenario: Close or cancel a dirty task editor
- **WHEN** 宸蹭慨鏀逛换鍔″悕绉版垨鏁版嵁濂戠害骞剁偣鍑诲叧闂�銆佸彇娑堛�侀伄缃╂垨鎸� Escape
- **THEN** SHALL 淇濈暀渚ф爮鍜屽綋鍓嶈崏绋垮苟璇㈤棶鏄�鍚︽斁寮冧慨鏀�
- **AND** 閫夋嫨淇濆瓨骞剁�诲紑 SHALL 淇濆瓨鏂颁慨璁㈡垚鍔熷悗杩斿洖鐩�褰曪紝閫夋嫨鏀惧純淇�鏀� SHALL 杩斿洖浠诲姟鐩�褰曚笖涓嶅彂閫佸啓璇锋眰

#### Scenario: Navigate away with unsaved changes
- **WHEN** 鏈夋湭淇濆瓨浠诲姟淇�鏀规椂杩涜�岀珯鍐呰矾鐢卞垏鎹㈡垨娴忚�堝櫒鍓嶈繘鍚庨��
- **THEN** SHALL 鍏堟樉绀虹浉鍚岀�诲紑纭�璁わ紝淇濆瓨骞剁�诲紑 SHALL 淇濆瓨鏂颁慨璁㈠悗缁х画鍘熷�艰埅锛屾斁寮� SHALL 缁х画鍘熷�艰埅涓斾笉淇濆瓨

#### Scenario: Save from the leave confirmation
- **WHEN** 鍦ㄧ�诲紑纭�璁や腑閫夋嫨淇濆瓨骞剁�诲紑
- **THEN** SHALL 鏍￠獙骞朵繚瀛樺綋鍓嶅畬鏁磋崏绋匡紝淇濆瓨涓�绂佹�㈤噸澶嶄繚瀛樸�佹斁寮冨強鍏抽棴纭�璁�
- **AND** 鏍￠獙鎴栬�锋眰澶辫触 SHALL 鍦ㄧ‘璁ゅ唴鏄剧ず閿欒��锛屼繚鐣欏師璺�鐢卞拰鑽夌�匡紝鍏佽�搁噸璇曟垨鎸� Escape 杩斿洖淇�鏀�
- **AND** 鎴愬姛 SHALL 鍙�淇濆瓨涓�涓�鏂颁慨璁�锛屼笉鍏堣烦杞�鏂颁慨璁㈤〉鑰岃�嗙洊鍘熷�艰埅鐩�鐨勫湴

#### Scenario: Close a clean or restored task editor
- **WHEN** 鏈�淇�鏀逛换鍔￠厤缃�锛屾垨淇�鏀瑰悗鎭㈠�嶅師閰嶇疆
- **THEN** SHALL 鐩存帴绂诲紑锛屼笉鏄剧ず鏀惧純纭�璁�

#### Scenario: Save settles before leaving
- **WHEN** 浠诲姟鎴愬姛淇濆瓨骞舵墦寮�鏂颁慨璁�
- **THEN** SHALL 涓嶆樉绀虹�诲紑纭�璁�
- **AND** 淇濆瓨澶辫触 SHALL 淇濈暀鑽夌�夸笖缁х画鎻愪緵绂诲紑淇濇姢

#### Scenario: Refresh or close the browser
- **WHEN** 鏈夋湭淇濆瓨浠诲姟淇�鏀规椂鍒锋柊椤甸潰鎴栧叧闂�娴忚�堝櫒
- **THEN** SHALL 浣跨敤娴忚�堝櫒鍘熺敓绂诲紑鎻愮ず锛屾枃妗堢敱娴忚�堝櫒鍐冲畾

#### Scenario: Cancel the confirmation itself
- **WHEN** 鏈�鍦ㄤ繚瀛樹腑涓旂�诲紑纭�璁や腑鎸� Escape
- **THEN** SHALL 鍙�鍏抽棴纭�璁わ紝涓嶅叧闂�浠诲姟渚ф爮锛屽苟杩斿洖瑙﹀彂鍓嶇殑鐒︾偣


### Requirement: Dataset catalog follows the approved frontend skill
绗� 06 椤规暟鎹�闆嗙洰褰� SHALL 浣跨敤 HeroUI 鎼滅储/琛ㄦ牸鍜� Animate UI 鎿嶄綔鎸夐挳锛屾樉绀哄彲杈ㄥ尯鍩熸爣棰樺強鍙�璇昏〃澶达紝鎼滅储瀹藉害 SHALL 鎸夌敤閫斿垎閰嶏紱涓嶅緱浣跨敤鎵嬪啓鍘熺敓鎸夐挳鏇夸唬閫傜敤搴撶粍浠讹紝涓嶅緱璁╅殣钘忔爣棰樻牱寮忚�佸垏宸ュ叿鏍忋��

#### Scenario: Inspect the revised catalog
- **WHEN** 鍦ㄤ腑鑻辨枃妗岄潰鏌ョ湅鐩�褰曘�佽仛鐒︽悳绱�銆佺瓫閫夈�佹墦寮�璇存槑鎴栭噸璇曞け璐ョ増鏈�
- **THEN** SHALL 淇濇寔鏍囬�樺ぇ浜庢�ｆ枃銆佽〃澶村彲璇汇�佸畬鏁村眳涓�琛ㄦ牸銆佸彲瑙佺劍鐐瑰強鐩搁偦缁熶竴闂�鍙凤紝涓嶅�炲姞璇存槑灏忓瓧
- **AND** SHALL 浠ュ疄闄呭瓧浣撱�佹祻瑙堝櫒鐘舵�佹埅鍥惧拰鎵ц�岃�板綍楠岃瘉锛涙湭瑕嗙洊椤逛笉寰楁爣璁板凡瀹屾垚

#### Scenario: Interrupt catalog transitions
- **WHEN** 杩炵画鎼滅储娓呴櫎銆佸揩閫熺�诲紑鐩�褰曟垨鍚�鐢� reduced motion
- **THEN** SHALL 涓嶉噸鎾�搴旂敤澹筹紝涓嶉樆鎸¤緭鍏ユ垨鐣欎笅閫忔槑琛屻�佹棫鍐呭�逛笌閬�缃╋紱鍑忓皯鍔ㄦ�佹晥鏋滄椂 SHALL 绔嬪嵆鍛堢幇鏈�缁堢姸鎬�
