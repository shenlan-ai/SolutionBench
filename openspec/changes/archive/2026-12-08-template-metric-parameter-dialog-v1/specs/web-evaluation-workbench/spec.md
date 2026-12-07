## ADDED Requirements

### Requirement: Template metrics separate list and parameter editing

璇勬祴妯℃澘缂栬緫 SHALL 鍦ㄥ彸渚�Drawer浣跨敤鍚嶇О銆佺紪杈戙�佸垹闄ゅ垪鍒楀嚭鎸囨爣锛屼繚鐣欏熬琛岃緭鍏ユ柊澧烇紱鍏蜂綋鍙傛暟 SHALL 浠呭湪缂栬緫鎸夐挳鎵撳紑鐨勫崟鎸囨爣寮圭獥涓�鍛堢幇锛孲HALL NOT 鍦ㄦ寚鏍囧垪琛ㄤ笅灞曞紑銆�

#### Scenario: Configure a metric
- **WHEN** 鐢ㄦ埛鐐瑰嚮涓�涓�鎸囨爣鐨勭紪杈戞寜閽�
- **THEN** 绯荤粺 SHALL 鎵撳紑璇ユ寚鏍囩殑鍙傛暟寮圭獥锛屽瓧娈甸粯璁ゅ睍寮�涓斿彲澧炲垹鏀癸紝鍐呯疆鍚嶇О涓庤寖鍥翠笉鍙�鍒犻櫎
- **AND** 寮傚父澶勭悊鍥哄畾淇濈暀锛屽叕寮忓強璇曠畻 SHALL 浣嶄簬鍏ㄩ儴瀛楁�典箣鍚庣嫭鍗犳暣琛�
- **AND** 鍒楄〃 SHALL 淇濈暀鍚嶇О鏀瑰悕銆佹柊澧炲拰鍒犻櫎锛孲HALL NOT 澧炲姞绠＄悊鎴栨坊鍔犳寜閽�

### Requirement: Metric parameter dialog isolates and validates drafts

寮圭獥 SHALL 鍩轰簬褰撳墠鎸囨爣寤虹珛鐙�绔嬭崏绋匡紝瀹屾垚鍚庡悎鍏ユā鏉胯崏绋匡紱鍙栨秷銆佸叧闂�涓嶦scape SHALL 鏀惧純鏈�娆″脊绐椾慨鏀广�備换浣曞脊绐楁搷浣� SHALL 涓嶇洿鎺ユ寔涔呭寲妯℃澘銆�

#### Scenario: Complete or discard parameter changes
- **WHEN** 鐢ㄦ埛淇�鏀瑰弬鏁板苟瀹屾垚鎴栧彇娑�
- **THEN** 瀹屾垚 SHALL 鏍￠獙瀛楁�靛強鍚嶇О鍞�涓�鎬у苟鍙�鏇存柊瀵瑰簲鎸囨爣锛屽彇娑� SHALL 淇濈暀鎵撳紑鍓嶅��
- **AND** JSON銆佹湭鐭ュ瓧娈点��0/false銆佹棫鍏�寮忓拰鏃犲叕寮忔寚鏍� SHALL 鏃犳崯淇濈暀锛屾ā鏉挎渶缁堝彇娑� SHALL 闆跺啓鍏�

#### Scenario: Keyboard and nested tryout
- **WHEN** 鐢ㄦ埛浣跨敤Tab銆丼hift+Tab銆丒scape鎴栨墦寮�鍏�寮忚瘯绠�
- **THEN** 鐒︾偣 SHALL 闄愬埗鍦ㄦ渶涓婂眰寮圭獥锛屽叧闂�鍚庡綊杩樺�瑰簲鍏ュ彛锛岀埗Drawer鍜屽弬鏁拌崏绋� SHALL 淇濈暀
- **AND** 鏃犳晥瀛楁�� SHALL 闃绘�㈠畬鎴愬苟鑱氱劍淇�姝ｏ紝寮圭獥鍐匛nter SHALL 涓嶈Е鍙戝�栧眰姝ラ�ゆ垨妯℃澘淇濆瓨
- **AND** 涓�鑻辨枃1440/960/620/375/320px SHALL 鍙�璇绘棤椤甸潰妯�鍚戞孩鍑猴紝淇濈暀鏍囬�樺眰绾с�侀棶鍙峰拰reduced motion瑙勮寖
