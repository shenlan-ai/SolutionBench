# Spec Delta

## ADDED Requirements

### Requirement: 鍚屾�ュ巶鍟嗘ā鏉夸繚鐣欏師濮嬭瘉鎹�
骞冲彴 SHALL 鎻愪緵鍙�瀵煎叆鐨� Azure 鍚屾�� OCR 涓� Anthropic Messages 绀轰緥锛屼娇鐢� Secret 寮曠敤銆佸彲閰嶇疆璐圭敤鍜屾樉寮� Mapping锛涘搷搴旀姇褰� SHALL 涓嶄慨鏀瑰師濮� Provider 杈撳嚭锛寀sage SHALL 鍦ㄦ姇褰卞墠璇诲彇銆�

#### Scenario: Anthropic 鍝嶅簲鍖呭惈澶氫釜 Content Block
- **WHEN** Provider 杩斿洖鏂囨湰銆侀潪鏂囨湰 Block 鍙� input_tokens/output_tokens
- **THEN** Mapping SHALL 杈撳嚭鏂囨湰锛屽師濮� Block 鍜� token usage SHALL 淇濈暀渚涙牳鏌�

### Requirement: Worker artifact access uses the configured durable store
閮ㄧ讲 Worker SHALL 浣跨敤閰嶇疆鐨� MinIO 鍏煎�� Artifact 瀛樺偍璇诲彇濯掍綋鍜屼笂浼犺祫婧愶紱蹇呰�侀厤缃�涓嶅畬鏁存椂 MUST 鎷掔粷鍚�鍔�锛屼笉寰楅潤榛樺洖閫�鍒拌繘绋嬪唴瀛樸��

#### Scenario: Worker reads an uploaded media artifact
- **WHEN** Run 寮曠敤 API 鍒涘缓鐨� Artifact
- **THEN** Worker SHALL 浠庡叡浜� Artifact 瀛樺偍瑙ｆ瀽骞惰�诲彇瀵硅薄

#### Scenario: Durable configuration is incomplete
- **WHEN** 閮ㄧ讲 Worker 缂哄皯蹇呰�佺殑 MinIO endpoint 鎴栧嚟鎹�
- **THEN** 鍚�鍔� SHALL 杩斿洖鍙�鎿嶄綔鐨勯厤缃�閿欒��

### Requirement: Unsupported evaluation methods fail before execution
娌℃湁娉ㄥ唽鎵ц�屽櫒鑳芥墽琛岃瘎娴嬫柟娉曟椂锛屽钩鍙� SHALL 鍦ㄨ皟搴� Provider Case 鍓嶆嫆缁濊�ョ粦瀹氭垨鏍囪�颁负涓嶅彲鐢ㄣ��

#### Scenario: Python plugin has no executor
- **WHEN** Plan 鍖呭惈 Python plugin 缁戝畾涓旀病鏈夋敞鍐屾彃浠舵墽琛屽櫒
- **THEN** 璁″垝鎵ц�� SHALL 鍦� Provider 寮�濮嬪墠杩斿洖绫诲瀷鍖栫殑涓嶅彲鐢ㄦ柟娉曢敊璇�

