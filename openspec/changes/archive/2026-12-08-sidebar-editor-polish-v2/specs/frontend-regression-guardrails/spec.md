## ADDED Requirements

### Requirement: Configuration mode and content share a visible work area

鍏变韩閰嶇疆缂栬緫鍣� SHALL 灏嗘ā寮忛�夋嫨涓庡疄闄呭彲瑙佺紪杈戝唴瀹瑰寘鍚�鍦ㄤ竴涓�璇�涔夊拰瑙嗚�夎繛缁�鐨勫伐浣滃尯涓�銆傚伐浣滃尯杈圭晫 SHALL 鍚屾椂鍖呭洿妯″紡澶撮儴涓庡綋鍓嶉潰鏉匡紝浜岃�呬箣闂翠娇鐢ㄥ唴閮ㄥ眰绾х嚎鑰屼笉鏄�涓や釜浜掍笉鐩稿叧鐨勫崱鐗囥��

#### Scenario: Locate the active editor from its mode control

- **WHEN** 鐢ㄦ埛鎵撳紑浠讳竴璧勬簮鐨勫彲瑙嗗寲鎴� JSON 缂栬緫鍣�
- **THEN** 褰撳墠妯″紡銆佺敤閫旀彁绀哄拰瀵瑰簲琛ㄥ崟/JSON 鍐呭�� SHALL 閮藉湪鍚屼竴宸ヤ綔鍖哄�瑰櫒鍐�
- **AND** 鍒囨崲妯″紡鏃跺伐浣滃尯杈圭晫 SHALL 淇濇寔锛屽彧鏈夐潰鏉垮唴瀹逛笌褰撳墠妯″紡鎻愮ず鏇存柊
- **AND** 涓�鑻辨枃妗岄潰鍙婄獎灞� SHALL 鏃犳枃瀛楄�佸垏鎴栨í鍚戞孩鍑�

#### Scenario: Identify the active editing canvas

- **WHEN** 鐢ㄦ埛鍒囨崲鍙�瑙嗗寲涓� JSON 缂栬緫
- **THEN** 娲诲姩闈㈡澘 SHALL 鏄剧ず鈥滃綋鍓嶇紪杈戝唴瀹光�濆強瀵瑰簲鐨勫彲瑙嗗寲閰嶇疆鎴� JSON 閰嶇疆鏍囬��
- **AND** 瀹為檯瀛楁�垫垨 JSON 杈撳叆 SHALL 浣嶄簬璇ラ潰鏉跨殑鍗曚竴鐢诲竷杈圭晫鍐�
- **AND** 鐢诲竷 SHALL 浣嶄簬妯″紡鎺у埗鎵�灞炵殑鍏卞悓宸ヤ綔鍖哄唴

### Requirement: Editor navigation preserves visible focus

缂栬緫鍖哄潡瀵艰埅 SHALL 淇濈暀鍏变韩 Button 涓庡師鏈� Drawer銆傚浐瀹氬�艰埅楂樺害鍙樺寲鏃讹紝瀹氫綅鍚庣殑鏍囬�� SHALL 淇濇寔鍙�瑙侊紱瀵艰埅 SHALL 涓嶈�嗙洊鍙�缂栬緫瀛楁�垫垨搴曢儴鎿嶄綔銆�

#### Scenario: Wrap navigation on a narrow screen

- **WHEN** 涓�鑻辨枃缂栬緫瀵艰埅鍦� 375 鎴� 320px 鑷�鍔ㄦ崲琛屽苟璺宠浆鍒颁换鎰忓尯鍧�
- **THEN** 鏍囬�� SHALL 浣嶄簬瀵艰埅涓嬫柟涓旇幏寰楃劍鐐癸紝褰撳墠椤� SHALL 閫氳繃 aria-current 琛ㄧず
- **AND** 鍥哄畾鎿嶄綔鍖恒�佸叧闂�鍔ㄤ綔鍜屽瓧娈� SHALL 淇濇寔鍙�杈�
