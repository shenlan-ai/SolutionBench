# Proposal

## Why

璁″垝鎸囨爣缂栬緫鏄剧ず闃堝�笺�佹潈閲嶃�佸繀椤昏揪鏍囦笌鏂瑰悜瑕嗙洊锛屼絾瀹冧滑鏈�鎺ュ叆瀹為檯鍐崇瓥锛屽�规槗璇�瀵间娇鐢ㄨ�呫�傜敤鎴锋槑纭�瑕佹眰浠庡墠鍚庣��鍒犻櫎璇ラ厤缃�銆�

## What Changes

- 鍒犻櫎鍏变韩璁″垝鎸囨爣缂栬緫鍣ㄧ殑鏁翠釜鈥滄寚鏍囬槇鍊间笌鏉冮噸鈥濆尯銆�
- **BREAKING** 鍒犻櫎 EvaluationMetricBinding 鐨� threshold銆亀eight銆乺equired銆乨irection锛屼互鍙婅В鏋愭寚鏍囦腑鐨� threshold銆亀eight銆乺equired锛涙柟鍚戝�嬬粓鏉ヨ嚜妯℃澘銆�
- 鍚屾�� OpenAPI銆丟o/Python SDK銆乄eb 绫诲瀷銆丮CP Schema銆佺ず渚嬩笌璇存槑銆傛柊寤鸿�锋眰鎷掔粷宸茬Щ闄ょ殑缁戝畾瀛楁�点��
- 鍘嗗彶 JSONB 涓嶇墿鐞嗘竻鐞嗭紝涓嶉噸鍐欒�″垝鎴栬繍琛� Hash锛涜�诲彇鍜屽彟瀛樻椂涓嶅啀鏆撮湶銆佸�嶅埗宸茬Щ闄ら厤缃�銆�

## Capabilities

### New Capabilities

鏃犮��

### Modified Capabilities

- `evaluation-plans`锛氭寚鏍囩粦瀹氫粎淇濈暀閫夋嫨銆佸惎鐢ㄣ�佸彉閲忔槧灏勫強鏃у叕寮忓吋瀹癸紝涓嶅啀鏀�鎸佹湭鐢熸晥鐨勭害鏉熷瓧娈点��
- `evaluation-templates`锛氭洿鏂� EvaluationBinding 鍏煎�规�ц�佹眰锛屾柟鍚戞潵鑷�妯℃澘銆�
- `frontend-regression-guardrails`锛氳�″垝鍒涘缓鍙婄紪杈戜笉灞曠ず鎴栨彁浜よ�ラ厤缃�鍖恒��

## Impact

娑夊強棰嗗煙妯″瀷銆丄PI璇锋眰褰㈢姸銆佺敓鎴愬�戠害銆丮CP銆佽�″垝鐣岄潰鍙婂洖褰掋�傛棤鏁版嵁搴撹〃缁撴瀯鍙樻洿銆傞潪鐩�鏍囷細涓嶅垹闄ょ嫭绔� DecisionPolicy 鐨勬湁鏁堢害鏉熷拰鐩�鏍囨潈閲嶏紝涓嶅垹闄よ瘎娴嬫ā鏉挎柟鍚戯紝涓嶄慨鏀圭湡瀹炴寚鏍囩畻娉曪紝涓嶆墽琛屾ā鍨嬭皟鐢ㄣ��
