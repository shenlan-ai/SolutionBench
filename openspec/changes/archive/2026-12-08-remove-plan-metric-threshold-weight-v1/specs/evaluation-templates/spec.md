## MODIFIED Requirements

### Requirement: EvaluationBinding compatibility

EvaluationBinding SHALL 閫夋嫨妯℃澘鐗堟湰锛屾彁渚涘凡鏍￠獙鍙傛暟銆佹寚鏍囧惎鐢ㄩ�夋嫨銆佸叕寮忓彉閲忔槧灏勪笌鍒囩墖銆傛寚鏍囨柟鍚� SHALL 鐢辨ā鏉垮畾涔夛紱缁戝畾 SHALL NOT 澹版槑 threshold銆亀eight銆乺equired 鎴� direction銆�

#### Scenario: Binding is compatible

- **WHEN** Task銆丏atasetVersion 鍜屾ā鏉挎弧瓒冲繀瑕佸瓧娈�
- **THEN** Plan SHALL 淇濆瓨瑙勮寖鍖� binding 鍜岃В鏋愬悗鐨勬寚鏍囧畾涔�

#### Scenario: Binding parameter is invalid

- **WHEN** 鍙傛暟缂哄け銆佽秴鑼冨洿鎴栧紩鐢ㄤ笉鍙�鐢ㄥ瓧娈�
- **THEN** Plan 鏍￠獙 SHALL 鎶ュ憡 binding 绱㈠紩銆佹ā鏉跨増鏈�銆佸弬鏁板拰澶辫触瀛楁��
