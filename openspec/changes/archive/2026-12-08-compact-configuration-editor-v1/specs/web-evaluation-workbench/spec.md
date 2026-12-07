## ADDED Requirements

### Requirement: Direct compact configuration editing
鍏变韩閰嶇疆缂栬緫鍣� SHALL 鍦ㄧ紪杈戞柟寮忓垏鎹㈤」涓嬬洿鎺ュ憟鐜版椿鍔ㄨ〃鍗曟垨 JSON锛孲HALL NOT 鍦ㄥ垏鎹㈤」涓庡疄闄呯紪杈戝唴瀹逛箣闂存樉绀洪�氱敤鐢ㄩ�斿皬瀛椼�侀噸澶嶆ā寮忔爣棰樸�佸垎闅旀í绾挎垨鍐呭眰鍗＄墖銆傛ā寮忛」涓庣紪杈戝尯娆¤�佹枃瀛楀姩浣� SHALL 鑷冲皯 32px 楂橈紝骞朵繚鐣欐竻鏅伴�変腑涓庨敭鐩樼劍鐐广��

#### Scenario: Switch editing mode
- **WHEN** 鐢ㄦ埛鎵撳紑璧勬簮缂栬緫骞跺垏鎹㈠彲瑙嗗寲鎴� JSON
- **THEN** 鍒囨崲椤逛笅鐩存帴鍛堢幇鍚屼竴鑽夌�跨殑鐩稿簲鍐呭�癸紝鏃犫�滃綋鍓嶇紪杈戝唴瀹光�濈瓑閲嶅�嶆爣棰�
- **AND** 鍒囨崲 SHALL 淇濈暀鏈�淇�鏀归厤缃�锛屼笖鏃犳晥 JSON SHALL 淇濈暀鍘熸枃骞堕樆姝㈠垏鍥炲彲瑙嗗寲

#### Scenario: Compact keyboard and narrow viewport
- **WHEN** 鐢ㄦ埛鍦ㄤ腑鑻辨枃鎴� 320px 绐勫睆鎿嶄綔閰嶇疆缂栬緫鍣�
- **THEN** 妯″紡椤� SHALL 瀹屾暣鍙�杈ㄤ笖涓嶆孩鍑猴紝宸﹀彸鏂瑰悜閿�/Home/End SHALL 鍒囨崲閫変腑骞跺畾浣嶇劍鐐�
- **AND** Tab SHALL 杩涘叆褰撳墠缂栬緫鍐呭�癸紝椤电�句笌闈㈡澘鐨勫彲璁块棶鍏宠仈 SHALL 鏈夋晥
