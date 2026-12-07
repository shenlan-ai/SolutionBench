## ADDED Requirements

### Requirement: Compact metric calculation configuration

鍏变韩鎸囨爣缂栬緫 SHALL 绉婚櫎鍏�寮忕ず渚嬪叆鍙ｏ紝灏嗏�滆瘯绠楀叕寮忊�濇寜閽�鏀惧湪鈥滆�＄畻鍏�寮忊�濇爣棰樺彸渚э紝寮傚父澶勭悊鏂瑰紡 SHALL 鍦ㄦ寚鏍囪�＄畻閰嶇疆鍐呯洿鎺ラ�夋嫨锛屾棤棰濆�栨姌鍙犮��

#### Scenario: Configure a metric
- **WHEN** 鍦ㄨ�″垝鎴栬瘎娴嬫ā鏉跨紪杈戞寚鏍囪�＄畻
- **THEN** 鍏�寮忚緭鍏ャ�佸疄鏃惰��娉曠姸鎬併�佺洿鎺ヨ仈鎯充笌寮傚父澶勭悊鏂瑰紡 SHALL 鍙�鐢�
- **AND** SHALL 涓嶆樉绀哄叕寮忕ず渚嬫垨鍘熻瘯绠�/寮傚父澶勭悊鎶樺彔鍖�
- **AND** 鏍峰紡銆侀�夋嫨鍣ㄣ�佸弻璇�涓庣獎灞忚�屼负 SHALL 淇濇寔鐜版湁鍩虹嚎

### Requirement: Formula tryout in a modal

璇曠畻鎸夐挳 SHALL 鎵撳紑楂樹簬缂栬緫 Drawer 鐨勫脊绐楋紝浠ュ綋鍓嶈�＄畻瀹氫箟濉�鍐欐牱渚嬪苟璋冪敤鐜版湁棰勮�堟帴鍙ｏ紝涓嶆墽琛屾柟妗堟垨淇濆瓨璧勬簮銆�

#### Scenario: Run a sample
- **WHEN** 鐢ㄦ埛濉�鍐欏瓧娈垫垨鎵归噺 JSON 骞剁偣鍑婚�勮�堣�＄畻
- **THEN** 寮圭獥 SHALL 鏄剧ず鐪熷疄缁撴灉銆佸弬涓庢暟銆佽烦杩囨暟涓庨敊璇�锛屽け璐ヤ繚鐣欏彲淇�鏀规牱渚�
- **AND** 璁＄畻鏈熼棿 SHALL 绂佹�㈤噸澶嶆彁浜わ紝鍏�寮忔垨鏍蜂緥鏀瑰彉 SHALL 闅愯棌杩囨湡缁撴灉
- **AND** 鍏抽棴銆佸嵏杞藉強閲嶅紑鍚庣殑鏃у搷搴� SHALL 涓嶈�嗙洊褰撳墠璇曠畻鐘舵��

#### Scenario: Close and reopen
- **WHEN** 鐢ㄦ埛閫氳繃鍏抽棴鎴� Escape 閫�鍑鸿瘯绠�
- **THEN** SHALL 淇濈暀鐖剁紪杈戝櫒鑽夌�垮苟褰掕繕璇曠畻鎸夐挳鐒︾偣锛屼笉鍏抽棴鐖� Drawer
- **AND** 閲嶅紑 SHALL 鍙�缁х画缂栬緫鍐呭瓨鏍蜂緥骞堕噸鏂拌瘯绠�
- **AND** Tab/Shift+Tab SHALL 绾︽潫鍦ㄥ脊绐楀唴锛�320px 涓嬫�ｆ枃婊氬姩涓旀搷浣滃尯鍙�杈�
