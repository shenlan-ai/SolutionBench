## ADDED Requirements

### Requirement: Editable lists add rows with a bottom plus button

鏀�鎸佸�炲垹鏀规煡鐨勫叡浜�缂栬緫鍒楄〃 SHALL 閫氳繃鍒楄〃涓嬫柟鐨勫姞鍙锋寜閽�鏂板�炰竴琛岋紝SHALL NOT 浣跨敤灏鹃儴绌虹櫧杈撳叆琛屼綔涓烘柊澧炲叆鍙ｃ��

#### Scenario: Add a row
- **WHEN** 鐢ㄦ埛鐐瑰嚮鍏变韩缂栬緫鍒楄〃涓嬫柟鐨勫姞鍙锋寜閽�
- **THEN** 绯荤粺 SHALL 鏂板�炰竴琛屽苟鑱氱劍璇ヨ�岀��涓�澶勫彲缂栬緫鎺т欢
- **AND** 鏂板�炴寜閽� SHALL 浣跨敤鏈�鍦板寲鍙�璁块棶鍚嶇О璇存槑鏂板�炲�硅薄
- **AND** 鏈�鐐瑰嚮鏂板�炴寜閽�鏃� SHALL NOT 娓叉煋灏鹃儴绌虹櫧杈撳叆琛�

### Requirement: Sortable editable lists reorder with a left drag handle

鏀�鎸佽皟鏁撮『搴忕殑鍏变韩缂栬緫鍒楄〃 SHALL 鍦ㄨ�屽乏渚ф樉绀哄叚鐐规嫋鎷芥墜鏌勶紝骞� SHALL 閫氳繃鎷栧姩璋冩暣椤哄簭銆�

#### Scenario: Reorder rows
- **WHEN** 鐢ㄦ埛鎷栧姩涓�琛屽乏渚у叚鐐规墜鏌勫埌鍙︿竴琛�
- **THEN** 绯荤粺 SHALL 鎸夋嫋鏀剧洰鏍囨洿鏂板綋鍓嶈崏绋块『搴�
- **AND** 琛屽悕绉般�佸�嶆潅鍊笺�佸睍寮�鐘舵�佸拰鍚庣画缂栬緫 SHALL 璺熼殢瀵瑰簲涓氬姟琛�
- **AND** 鏀�鎸佹帓搴忕殑鍒楄〃 SHALL NOT 鍐嶆樉绀轰笂绉绘垨涓嬬Щ绠�澶存寜閽�

#### Scenario: Non-sortable lists
- **WHEN** 鍒楄〃鍙�鏀�鎸佸�炲垹鏀规煡浣嗘病鏈夋帓搴忚��涔�
- **THEN** 绯荤粺 SHALL 鍙�鏄剧ず鏂板�炲姞鍙枫�佺紪杈戝�煎拰鍒犻櫎鎺т欢
- **AND** 绯荤粺 SHALL NOT 涓鸿�ュ垪琛ㄦ柊澧炴嫋鎷芥帓搴忚兘鍔�

#### Scenario: Reorder with touch or keyboard
- **WHEN** 鐢ㄦ埛鍦ㄨЕ灞忔嫋鍔ㄥ叚鐐规墜鏌勶紝鎴栭敭鐩樿仛鐒︽墜鏌勫悗鎸夌┖鏍�/Enter閫夊彇銆佹柟鍚戦敭瀹氫綅骞剁‘璁�
- **THEN** 绯荤粺 SHALL 鏇存柊瀵瑰簲鍒楄〃鐨勮崏绋块『搴忓苟淇濇寔鐒︾偣
- **AND** 宓屽�楀垪琛ㄦ帓搴� SHALL NOT 鏀瑰姩鐖跺垪琛�
- **AND** 璁″垝鍙傝瘎鏂规�堜笌璇勬祴鏂规硶 SHALL 浣跨敤搴曢儴鍔犲彿鏂板�烇紝璇勬祴鏂规硶 SHALL 浣跨敤宸︿晶鍏�鐐规墜鏌勬帓搴�
