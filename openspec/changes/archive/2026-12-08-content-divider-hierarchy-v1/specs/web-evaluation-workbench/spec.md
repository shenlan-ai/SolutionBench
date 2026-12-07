## ADDED Requirements

### Requirement: Two levels of content dividers

澶嶆潅缂栬緫琛ㄥ崟鍜岃�︽儏 SHALL 浣跨敤涓ょ骇妯�鍚戝垎鐣岋細涓荤珷鑺備娇鐢�2px娣辩伆绾匡紝绔犺妭鍐呭唴瀹圭粍浣跨敤1px鏅�閫氱嚎锛涚嚎鏉� SHALL 璐�绌挎墍灞炲唴瀹瑰尯鍩熺殑宸﹀彸涓ょ��锛屽苟涓庤�ュ尯鍩熼槄璇昏酱瀵归綈銆�

#### Scenario: Read a complex editor
- **WHEN** 鐢ㄦ埛鎵撳紑浠诲姟銆佹柟妗堛�佹ā鏉挎垨璁″垝鐨勫�嶆潅閰嶇疆
- **THEN** 鍩烘湰淇℃伅銆佹暟鎹�濂戠害銆佹ā鏉垮弬鏁般�佽瘎娴嬫柟娉曠瓑涓昏�佺珷鑺� SHALL 浣跨敤涓诲垎鐣�
- **AND** 绔犺妭鍐呯殑鎸囨爣銆佸�戠害鍜屽弬鏁板瓙缁� SHALL 浣跨敤鏅�閫氬垎鐣�
- **AND** 鍚屼竴杈圭晫 SHALL 涓嶅彔鍔犵矖绾裤�佺粏绾垮強閲嶅�嶅崱鐗囧�栨��

#### Scenario: Read resource details and calculation coverage
- **WHEN** 鐢ㄦ埛鏌ョ湅浠诲姟濂戠害銆佹ā鏉垮弬鏁般�佹柟妗堝弬鏁般�佽�″垝璇︽儏鎴栬繍琛岃�＄畻瑕嗙洊
- **THEN** 涓昏�佺珷鑺傛垨鍙傛暟澶х粍 SHALL 浣跨敤涓诲垎鐣岋紝鍐呴儴鍐呭�圭粍 SHALL 浣跨敤鏅�閫氬垎鐣�
- **AND** 璧勬簮鐩�褰曡〃鏍艰�屽拰椤甸潰鏍囬�� SHALL 淇濇寔鏃犳柊澧炲垎鐣岀嚎

#### Scenario: Change mode or open a narrow editor
- **WHEN** 鐢ㄦ埛鍒囨崲鍙�瑙嗗寲涓� JSON銆佸垏鎹㈣�″垝姝ラ�ゆ垨鍦�320px瑙嗗彛缂栬緫
- **THEN** 缂栬緫鏂瑰紡閫夋嫨鍣� SHALL 鐩存帴杩炴帴姝ｆ枃锛屼笉鏂板�炰腑闂存í绾�
- **AND** 褰撳墠鍗曠嫭鏄剧ず鐨勮�″垝姝ラ�� SHALL 涓嶄负闅愯棌鐩搁偦姝ラ�や繚鐣欏垎鐣�
- **AND** 妯�绾� SHALL 闅忓�瑰櫒瀹藉害缂╂斁锛岄〉闈㈡棤妯�鍚戞孩鍑猴紝鎶樺彔銆佺劍鐐逛笌鑽夌�胯�屼负淇濇寔涓嶅彉
