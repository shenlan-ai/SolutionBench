## MODIFIED Requirements

### Requirement: Workbench color system

Web SHALL 浣跨敤鍏嬪埗鐨� Graphite Ledger 榛戠櫧涓婚厤鑹诧細杩戦粦鏂囧瓧銆佺櫧鑹茶〃闈�銆佷腑鎬х伆鑳屾櫙銆侀粦鑹蹭富鎿嶄綔涓庣嫭绔嬭��涔� success銆亀arning銆乨anger 棰滆壊銆傞�滆壊 SHALL 瀹氫箟涓哄叡浜� token锛孲HALL NOT 鏁ｈ惤涓虹粍浠朵换鎰忛�滆壊鍊笺��

#### Scenario: Render the primary workbench
- **WHEN** a primary route renders
- **THEN** the page SHALL use the shared neutral, accent, and semantic tokens
- **AND** the accent color SHALL be limited to links, focus, selected states, active navigation, and progress
- **AND** status color SHALL always be accompanied by a localized label or icon

#### Scenario: Use semantic status
- **WHEN** a run, review, dataset version, or validation result renders a known state
- **THEN** the state SHALL use its success, warning, danger, or informational token
- **AND** unknown future states SHALL preserve the raw server value

## ADDED Requirements

### Requirement: Latest mockup composition fidelity
Web SHALL 浠ュ凡鐢熸垚鐨勬渶鏂伴粦鐧界洰褰曚笌 Drawer 璁捐�＄�夸负瑙嗚�夊熀绾匡紝钀藉疄鍏变韩鐩�褰曚笌鍙傛暟闃呰�诲眰绾э紱鐪熷疄鏁版嵁銆佺粍浠跺簱鍜屼繚鎶ゅ熀绾� SHALL 浼樺厛浜庝綅鍥句腑鐨勮櫄鏋勫唴瀹广��

#### Scenario: Read a catalog with filters
- **WHEN** 妗岄潰鐢ㄦ埛鎵撳紑璧勬簮鐩�褰�
- **THEN** 鏍囬�樸�佽�存槑銆佺瓫閫夊拰璧勬簮琛� SHALL 杩炵画宸﹀�归綈锛岄噸澶嶇洰褰曟爣棰� SHALL NOT 鍐嶅崰鎹�鍗曠嫭鍙�瑙佸尯鍧�
- **AND** 鍏ㄥ眬璇�瑷�銆佸埛鏂板拰杩炴帴鐘舵�� SHALL 淇濇寔鍙�杈句笖涓嶅崰鎹�椤堕儴鐩�褰曢槄璇荤┖闂�

#### Scenario: Read parameter definitions
- **WHEN** 鐢ㄦ埛鎵撳紑妯℃澘鍙傛暟椤电��
- **THEN** 鍏冩暟鎹� SHALL 浣跨敤鏅�閫氭枃鏈�鍜屽彲璇荤増鏈�锛屽垎缁� SHALL 鏄剧ず鏍囬�樸�佽�℃暟鍜屽弬鏁�/璇存槑鍒楁爣棰�
- **AND** 鏍囬噺榛樿�ゅ�� SHALL 浣跨敤娓呮櫚鐨勫彧璇绘暟鍊煎尯鍩燂紝SHALL NOT 琚�璇�璁や负缂栬緫鎺т欢
- **AND** 鍙傛暟鍚嶃�佽�存槑銆佸繀濉�鐘舵�佸拰鏁板�� SHALL 鍦ㄤ腑鏂囥�佽嫳鏂囧拰绐勫睆涓嬩繚鎸佸畬鏁村彲璇�

### Requirement: White reading canvas and restrained detail surfaces
Web SHALL 浠ラ粦鐧戒富閰嶈壊銆佺櫧鑹查槄璇诲伐浣滃尯銆佷腑鎬х伆瀵艰埅銆侀粦鑹蹭富鎿嶄綔鍜屾枃妗ｅ紡璇︽儏娈佃惤绮句慨鍏变韩 Graphite Ledger 瑙嗚�夌郴缁燂紱鐜版湁璇�涔夐�滆壊銆佸瓧浣撲笌缁勪欢褰掑睘 SHALL 淇濇寔涓�鑷淬��

#### Scenario: Read compact darker navigation
- **WHEN** 鐢ㄦ埛闃呰�绘�岄潰渚ф爮鎴栨墦寮�鎵嬫満瀵艰埅
- **THEN** 闈炴椿鍔ㄥ�艰埅鏂囧瓧 SHALL 浣跨敤鏃㈡湁 ink锛屽垎缁勬爣棰樹笌闈炴椿鍔ㄥ浘鏍� SHALL 浣跨敤鏃㈡湁 ink-soft
- **AND** 鍚岀粍鏉＄洰闂磋窛 SHALL 涓� 2px锛屽垎缁勯棿璺� SHALL 涓� 16px锛岀浉閭荤粍 SHALL NOT 鍙犲姞棰濆�栭《閮� padding
- **AND** 妗岄潰鍜屾墜鏈烘潯鐩� SHALL 鑷冲皯 44px 楂橈紝娲诲姩椤瑰強閿�鐩樼劍鐐� SHALL 淇濇寔鍙�杈ㄨ��
- **AND** 涓�鏂囧拰鑻辨枃鏍囩�� SHALL 淇濇寔鍙�璇讳笖瀵艰埅 SHALL 淇濈暀鍏ㄩ儴鍏ュ彛鍙婄Щ鍔ㄥ叧闂�琛屼负

#### Scenario: Read a resource catalog
- **WHEN** 鐢ㄦ埛鎵撳紑璧勬簮鐩�褰�
- **THEN** 鐩�褰� SHALL 浣跨敤鐧借壊闃呰�昏〃闈�銆佷腑鎬ц〃澶村拰闂磋窛鍏呰冻鐨勮祫婧愯��
- **AND** 娈佃惤涓庤祫婧愯〃 SHALL NOT 寮曞叆宓屽�楀�栨��
- **AND** 椤靛ご鏁伴噺 SHALL 淇濇寔浣庝簬璧勬簮鏍囬�樼殑瑙嗚�夋潈閲�

#### Scenario: Inspect a template
- **WHEN** 鐢ㄦ埛鎵撳紑妯℃澘璇︽儏
- **THEN** Drawer SHALL 浣跨敤鍥哄畾銆佸彲璇荤殑鏍囬�樸�佷笉妯＄硦鐨勮交閲忎腑鎬ч伄缃╁拰缁熶竴鐨勫弬鏁板弬鑰冩帓鐗�
- **AND** 閫変腑鍐呭�归〉绛� SHALL 浣跨敤鍏变韩寮鸿皟鑹蹭笌鏄庣‘涓嬪垝绾�
- **AND** 鍙傛暟鍚嶇О銆佽�存槑涓庢妧鏈�鍊� SHALL 鍦ㄥ弻璇�鍜岀獎灞忎笅淇濇寔鍙�璇�

#### Scenario: Render the monochrome workbench
- **WHEN** 鐢ㄦ埛娴忚�堟�昏�堛�佷换涓�鐩�褰曟垨鍒涘缓涓庤�︽儏 Drawer
- **THEN** 鍝佺墝銆佸�艰埅銆佷富鎿嶄綔銆侀�変腑椤电�惧拰鐒︾偣 SHALL 浣跨敤榛戠櫧鍙婁腑鎬х伆 token
- **AND** 褰╄壊 SHALL 浠呯敤浜庡凡鏈夋垚鍔熴�佽�﹀憡銆侀敊璇�绛夎��涔夌姸鎬�
- **AND** 妯℃澘鍙傛暟涓庡疄渚嬪弬鏁� SHALL 浣跨敤瀵归綈鐨勬湳璇�/鍐呭�归槄璇昏酱锛涢珮绾у弬鏁板睍寮� SHALL NOT 棰濆�栫缉杩�
- **AND** 鏍囬噺鍙傛暟鍖呮嫭 0 SHALL 涓庡弬鏁板悕瀵归綈锛岀粨鏋勫寲鍊� SHALL 淇濈暀婧愮爜琛岀粨鏋�

#### Scenario: Prioritize experiment relationships
- **WHEN** 鐢ㄦ埛闃呰�绘�昏�堜笌杩愯�屾憳瑕�
- **THEN** 鍏�姝ュ疄楠岄摼璺� SHALL 浠ヨ繛缁�搴忓垪缁勭粐锛涙�岄潰涓庢渶杩戣祫婧愬苟鍒楋紝绉诲姩绾靛悜鎺ョ画
- **AND** 杩愯�屾憳瑕佺殑璇勬祴鎸囨爣 SHALL 姣斿畬鎴愯繘搴︾嚎鍏锋湁鏇撮珮瑙嗚�夋潈閲�
- **AND** 鏃ユ湡鍜屾椂闂� SHALL 浣滀负瀹屾暣鍏冩暟鎹�鍗曚綅闃呰��
