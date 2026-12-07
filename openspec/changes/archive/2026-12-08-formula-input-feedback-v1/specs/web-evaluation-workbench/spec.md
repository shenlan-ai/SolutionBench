## ADDED Requirements

### Requirement: Formula authoring uses direct completion

鍏变韩鎸囨爣鍏�寮忕紪杈� SHALL 绉婚櫎鈥滄彃鍏ュ瓧娈碘�濆拰鈥滄彃鍏ュ嚱鏁扳�濅袱涓�鎸夐挳锛屼繚鐣欒緭鍏ュ瓧娈靛悕銆佽矾寰勩�乣[`銆佸嚱鏁板悕瑙﹀彂鐨勫�欓�夊拰鐩存帴杩愮畻銆�

#### Scenario: Continue editing without insertion buttons
- **WHEN** 鐢ㄦ埛鍦ㄨ�″垝鎴栬瘎娴嬫ā鏉夸腑缂栬緫鍏�寮�
- **THEN** 杈撳叆妗嗛檮杩� SHALL 涓嶆樉绀轰袱涓�鎻掑叆鎸夐挳
- **AND** 榧犳爣銆佹柟鍚戦敭涓� Enter銆丒scape銆丆trl/Cmd+Space銆佽緭鍏ユ硶鍚堟垚鍙婂厜鏍囦腑閮ㄦ浛鎹� SHALL 淇濈暀鍘熶氦浜�

### Requirement: Formula syntax status is inside the input

鍏�寮忚緭鍏ユ�� SHALL 鍦ㄥ彸涓嬭�掓樉绀哄綋鍓嶅叕寮忕殑鐘舵�佸浘鏍囷紝璇�娉曟湁鏁堜负缁胯壊鍦嗗湀鍕撅紝鏃犳晥涓虹孩鑹插渾鍦堝弶銆傜姸鎬� SHALL 闅忚緭鍏ヨ嚜鍔ㄦ洿鏂般��

#### Scenario: Read or correct formula syntax
- **WHEN** 褰撳墠鍏�寮忛�氳繃鍚庣��缂栬瘧鎴栫紪璇戞姤閿�
- **THEN** 鍙充笅瑙� SHALL 鏄剧ず鐩稿簲缁胯壊鍕炬垨绾㈣壊鍙�
- **AND** 榧犳爣鎮�鍋溿�侀敭鐩樿仛鐒︽垨瑙﹀睆鐐瑰嚮 SHALL 鏄剧ず鈥滃叕寮忚��娉曟湁鏁堚�濇垨鈥滃叕寮忚��娉曟棤鏁堚�濇彁绀�
- **AND** 鍏蜂綋璇�娉曢敊璇� SHALL 缁х画鍙�瑙侊紝鍥炬爣 SHALL 涓嶉伄鎸℃�ｆ枃銆佸厜鏍囨垨缂╂斁鎵嬫焺
- **AND** 涓�鑻辨枃鍙� 320px 瑙嗗彛 SHALL 淇濇寔鍙�杈句笌鏃犻〉闈㈡í鍚戞孩鍑�

#### Scenario: Wait for the current validation
- **WHEN** 杈撳叆宸叉敼鍙樿�屾牎楠屾湭杩斿洖锛屾垨鏍￠獙鏈嶅姟涓嶅彲鐢�
- **THEN** 鐘舵�� SHALL 涓轰腑鎬у渾鍦堝強鐩稿簲鎻愮ず锛屼笉娌跨敤鏃х殑鍕惧弶缁撴灉
- **AND** 杩囨湡鍝嶅簲 SHALL 涓嶈�嗙洊褰撳墠杈撳叆鐘舵��
- **AND** 鏍蜂緥璁＄畻澶辫触鑰岀紪璇戦�氳繃 SHALL 涓嶈��鎶ヤ负璇�娉曟棤鏁�
