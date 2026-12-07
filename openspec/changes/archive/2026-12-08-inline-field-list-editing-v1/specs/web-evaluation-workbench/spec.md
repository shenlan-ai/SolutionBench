## ADDED Requirements

### Requirement: Dynamic fields use a shared inline list

鎵�鏈夋敮鎸佸瓧娈靛�炲垹鏀规煡鐨刉eb缂栬緫鍣� SHALL 浣跨敤鍏变韩HeroUI鍒楄〃锛岀��涓�鍒楀悕绉般�佺��浜屽垪鍊笺�佺��涓夊垪鍒犻櫎鎿嶄綔銆傛ā鏉挎寚鏍囥�佺粨鏋勫寲瀵硅薄/鏁扮粍銆乀ask濂戠害銆佹ā鏉垮弬鏁般�佽緭鍑烘槧灏勫強宓屽�楀拰鎵╁睍閰嶇疆 SHALL 閲囩敤鍚屼竴浜や簰锛汼HALL NOT 鏄剧ず瀛楁�垫坊鍔�/绠＄悊鎸夐挳銆佸姞鍙锋垨绠＄悊寮圭獥銆�

#### Scenario: Create and edit inline
- **WHEN** 鐢ㄦ埛杈撳叆鏈�灏剧┖鐧借�屻�佺紪杈戝悕绉版垨鍊笺�佺Щ闄ゅ凡鏈夎��
- **THEN** 瀛楁�� SHALL 鐩存帴鍦ㄥ垪琛ㄦ柊澧�/鏇存柊/鍒犻櫎锛屾湭浣跨敤鐨勭┖鐧藉熬琛� SHALL 涓嶅啓鍏ラ厤缃�
- **AND** 閲嶅懡鍚嶃�佺被鍨嬪彉鍖栧強鎺掑簭 SHALL 淇濈暀鐒︾偣銆佸師鍊间笌鎵╁睍瀛楁�碉紝0銆乫alse銆佺┖瀵硅薄鍜岀┖鏁扮粍 SHALL 鏃犳崯寰�杩�

#### Scenario: Reject invalid names or values
- **WHEN** 鍚嶇О绌虹櫧銆侀噸澶嶃�佷娇鐢ㄤ繚鐣欏悕绉帮紝鎴栨暟鍊�/JSON鏃犳晥
- **THEN** 鑽夌�� SHALL 淇濈暀锛屾�ラ�ゃ�佹ā寮忓垏鎹㈠拰淇濆瓨 SHALL 琚�闃绘�㈠苟鍙�鑱氱劍淇�姝ｏ紝Escape SHALL 鍙�鎭㈠�嶅悕绉�

#### Scenario: Protect fixed fields
- **WHEN** 瀛楁�典笉鍏佽�稿垹闄ゆ垨鍙�璇�
- **THEN** 鍒楄〃 SHALL 淇濈暀鍥哄畾瀛楁�靛拰鍙�璇荤姸鎬侊紝涓嶆彁渚涙湁鏁堝垹闄ゆ搷浣滐紱妯℃澘name銆乻cope銆佸叕寮忎笌寮傚父澶勭悊 SHALL 淇濈暀

### Requirement: Template metric formulas follow inline fields

璇勬祴妯℃澘鎸囨爣 SHALL 榛樿�ゅ睍寮�鐩存帴缂栬緫鍒楄〃锛屾寚鏍囬�栧垪涓烘寚鏍囧悕绉般�傝�＄畻鍏�寮� SHALL 浣嶄簬鎵�鏈夋櫘閫�/鎵╁睍瀛楁�靛強寮傚父澶勭悊涔嬪悗锛岀嫭鍗犳暣琛岋紝涓嶆斁鍏ュ垪琛ㄧ殑鍊煎垪銆�

#### Scenario: Open and revise template metrics
- **WHEN** 鐢ㄦ埛鎵撳紑鍚�澶氫釜鎸囨爣銆佸�嶆潅鎵╁睍鎴栨棫鍏�寮忕殑妯℃澘
- **THEN** 鎸囨爣鍙婂瓧娈� SHALL 榛樿�ゅ睍寮�锛屽叕寮忓強璇曠畻 SHALL 淇濇寔鍙�鐢ㄤ笖浣嶄簬鏈�鍚�
- **AND** 鏃ф棤鍏�寮忔寚鏍� SHALL 涓嶅洜鎵撳紑缂栬緫鑷�鍔ㄥ垱寤鸿�＄畻锛屽彇娑堟ā鏉跨紪杈� SHALL 涓嶄骇鐢熷啓鍏�

### Requirement: Inline list editing preserves domain behavior

鍒楄〃浜や簰 SHALL 淇濈暀鍙傛暟瀹氫箟鐨凪anifest鑱斿姩銆佹湭鐭ュ睘鎬с�佺害鏉熶笌榛樿�ゅ�硷紝浠ュ強杈撳嚭鏄犲皠鐨勪换鍔″瓧娈甸�夋嫨鍜宱ptional璇�涔夈�傚浐瀹氳〃鍗曞強涓氬姟璧勬簮閫夋嫨 SHALL 淇濈暀鍘熶笟鍔℃祦绋嬨��

#### Scenario: Round trip parameter and mapping edits
- **WHEN** 鐢ㄦ埛閲嶅懡鍚嶅弬鏁般�佷慨鏀归粯璁ゅ��/绾︽潫銆佺紪杈戝祵濂楀�兼垨杈撳嚭鏄犲皠骞跺線杩擩SON
- **THEN** 鍚嶇О寮曠敤銆佺被鍨嬨�侀『搴忋�佹墿灞曚笌optional SHALL 淇濇寔涓�鑷达紝鏃犳晥鑽夌�� SHALL 涓嶈��闈欓粯涓㈠純
