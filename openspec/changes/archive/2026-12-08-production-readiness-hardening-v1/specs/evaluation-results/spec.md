# Spec Delta

## ADDED Requirements

### Requirement: Judge consensus is deterministic and preserves hard failures
Judge SHALL 鍦ㄦ帴鍙楁ā鍨� verdict 鍓嶅簲鐢� rubric 纭�澶辫触锛涘钩绁ㄦ垨鏃犳湁鏁堟姇绁ㄦ椂鍏辫瘑 SHALL 杩斿洖 `uncertain`锛岀浉鍚岃緭鍏� SHALL 浜х敓鐩稿悓杈撳嚭锛屼笉鍙� map 閬嶅巻椤哄簭褰卞搷銆�

#### Scenario: Hard-fail dimension overrides a pass response
- **WHEN** rubric 缁村害浣庝簬纭�澶辫触闃堝�间笖鍘熷�� Judge 鍝嶅簲涓� `pass`
- **THEN** 瑙ｆ瀽鐨� verdict SHALL 涓� `fail`

#### Scenario: Tie does not select an arbitrary winner
- **WHEN** 鏈夋晥鎶曠エ鍦ㄤ袱涓� verdict 闂村钩鍒�
- **THEN** 鍏辫瘑 SHALL 涓� `uncertain`锛屽垎姝у�� SHALL 闈為浂

### Requirement: Evaluation results expose reproducible evidence
姣旇緝鍜� Judge 缁撴灉 SHALL 淇濈暀鎸囨爣鎴� rubric 鐗堟湰銆佹牱鏈�閲忋�侀殢鏈虹�嶅瓙鎴栦綅缃�鍙樹綋锛屼互鍙婂�嶇幇鍐崇瓥鎵�闇�鐨勫師濮嬫棤鏁堣緭鍑鸿瘉鎹�銆�

#### Scenario: Repeated consensus is stable
- **WHEN** 閲嶅�嶈仛鍚堢浉鍚岀殑鏈夋晥 Judge 缁撴灉
- **THEN** verdict銆佸垎鏁般�佺疆淇″害銆佸垎姝у拰缁村害 SHALL 閫愬瓧鑺傜ǔ瀹�

