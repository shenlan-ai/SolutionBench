## ADDED Requirements

### Requirement: Template metric fields use an expanded half-row editor

璇勬祴妯℃澘鐨勬寚鏍囩紪杈� SHALL 榛樿�ゅ睍寮�鍏ㄩ儴鎸囨爣鍙婂瓧娈点�傛�岄潰姣忎釜瀛楁�� SHALL 绛夊�藉崰鍗婅�岋紝璁＄畻鍏�寮� SHALL 鐙�鍗犳暣琛岋紝绐勫睆 SHALL 鏀逛负鍗曞垪涓旀棤妯�鍚戞孩鍑恒��

#### Scenario: Open multiple template metrics
- **WHEN** 鐢ㄦ埛缂栬緫鍚�澶氫釜鎸囨爣鐨勬ā鏉�
- **THEN** 姣忎釜鎸囨爣鍜屽凡鏈夊�嶆潅瀛楁�� SHALL 榛樿�ゅ睍寮�锛屽悕绉般�佽寖鍥淬�佸紓甯稿�勭悊涓庨�濆�栧瓧娈靛湪妗岄潰鍧囧崰鍗婅�岋紝鍏�寮忓崰鏁磋��
- **AND** 320px涓�375px SHALL 鍗曞垪鏄剧ず锛屽師鍏�寮忋�佽瘯绠楀拰JSON寰�杩斾繚鎸佸彲鐢�

#### Scenario: Formula follows all template fields
- **WHEN** 鐢ㄦ埛鍦ㄤ富缂栬緫鍖烘垨瀛楁�电�＄悊寮圭獥鏌ョ湅銆佹柊澧炴垨淇�鏀规寚鏍囧瓧娈�
- **THEN** 璁＄畻鍏�寮� SHALL 鍦ㄦ墍鏈夋櫘閫氬瓧娈点�佹墿灞曞瓧娈典笌寮傚父澶勭悊鏂瑰紡涔嬪悗锛岀嫭鍗犳暣琛�
- **AND** 鏃ф棤鍏�寮忔寚鏍囩殑鏄惧紡閰嶇疆鍏ュ彛 SHALL 鍚屾牱浣嶄簬鏈�鍚庯紝鎵撳紑缂栬緫 SHALL 涓嶈嚜鍔ㄥ垱寤鸿�＄畻

### Requirement: Template metric fields are managed in a dialog

姣忎釜妯℃澘鎸囨爣 SHALL 鎻愪緵绠＄悊瀛楁�垫寜閽�锛屽湪寮圭獥鍐呭�炲垹鏀归�濆�栧瓧娈靛強鍏跺�笺�傛寚鏍囧悕绉般�佹寚鏍囪寖鍥淬�佽�＄畻鍏�寮忓拰寮傚父澶勭悊鏂瑰紡 SHALL 濮嬬粓鍙�瑙佷笖涓嶅彲鍒犻櫎銆傚凡鏈夎�＄畻鍙婃墿灞曞睘鎬� SHALL 鏃犳崯淇濈暀锛屾棫璁＄畻 SHALL 涓嶅洜鎵撳紑缂栬緫鑰屽崌绾с��

#### Scenario: Apply field changes
- **WHEN** 鐢ㄦ埛鍦ㄥ脊绐楁坊鍔犲瓧娈点�佷慨鏀瑰�兼垨鑷�瀹氫箟鍚嶇О銆佺Щ闄ら�濆�栧瓧娈靛苟搴旂敤
- **THEN** 鍘熸寚鏍囪崏绋� SHALL 涓�娆℃洿鏂帮紝鍏朵粬鎸囨爣 SHALL 涓嶅彉锛孞SON SHALL 琛ㄨ揪鍚屼竴閰嶇疆
- **AND** 绌虹櫧銆侀噸澶嶅強鍐呯疆淇濈暀鍚嶇О SHALL 闃绘�㈠簲鐢ㄥ苟淇濈暀杈撳叆

#### Scenario: Add a field from the dialog header
- **WHEN** 鐢ㄦ埛鐐瑰嚮鈥滅�＄悊鎸囨爣瀛楁�碘�濇爣棰樺彸渚х殑鍔犲彿鎸夐挳
- **THEN** 寮圭獥 SHALL 鐩存帴鏂板�炲彲缂栬緫鍚嶇О銆佺被鍨嬪拰鍊肩殑瀛楁�靛苟鑱氱劍鍚嶇О锛屾寜閽� SHALL 淇濈暀鍙岃��鍙�璁块棶鍚嶇О
- **AND** 寮圭獥 SHALL 涓嶆樉绀衡�滈�夋嫨閰嶇疆瀛楁�� / 鑷�瀹氫箟瀛楁�碘�濋�夋嫨鍣ㄦ垨搴曢儴鈥滄坊鍔犲瓧娈碘�濇枃瀛楁寜閽�

#### Scenario: Cancel field changes
- **WHEN** 鐢ㄦ埛鍙栨秷銆佸叧闂�鎴朎scape閫�鍑哄瓧娈靛脊绐�
- **THEN** 鐖舵寚鏍囪崏绋� SHALL 涓嶅彉锛岀劍鐐� SHALL 杩斿洖瀵瑰簲绠＄悊鎸夐挳锛岀埗鎶藉眽 SHALL 淇濇寔鎵撳紑

#### Scenario: Accessible field dialog
- **WHEN** 鐢ㄦ埛鐢ㄩ敭鐩樻垨绐勫睆鎿嶄綔寮圭獥
- **THEN** Tab涓嶴hift+Tab SHALL 闄愬埗鍦ㄥ脊绐楋紝姝ｆ枃婊氬姩涓旀搷浣滃彲杈撅紝涓�鑻辨枃鍙妑educed motion SHALL 淇濇寔鍙�鐢�
