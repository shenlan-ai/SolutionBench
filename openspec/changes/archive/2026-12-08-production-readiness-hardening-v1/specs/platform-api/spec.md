# Spec Delta

## ADDED Requirements

### Requirement: 澶ф暟鎹�瀵煎叆淇濇寔鍘熷瓙涓斿彲澶嶇幇
CSV/JSONL 瀵煎叆 SHALL 閫愭潯璇诲彇骞剁敓鎴愪笌灏忔暟鎹�璺�寰勪竴鑷寸殑 Schema銆侀�勮�堝拰鍐呭�� Hash锛涚‘璁ゅ�煎叆 SHALL 鍒嗘壒淇濆瓨 Case锛屽叏閮ㄦ垚鍔熷悗鎵嶅叕寮�涓嶅彲鍙� DatasetVersion銆�

#### Scenario: 瀵煎叆鍗佷竾鏉¤�板綍
- **WHEN** 鐢ㄦ埛涓婁紶澶ц�勬ā CSV/JSONL 骞剁‘璁�
- **THEN** 骞冲彴 SHALL 杩斿洖涓�鑷寸殑 Case 鏁伴噺銆丼chema 鍜� Hash锛岃緭鍏ヨ�板綍姝ｆ枃 SHALL 涓嶄互澶氫釜瀹屾暣鍓�鏈�淇濈暀鍦ㄥ唴瀛�

#### Scenario: 鍒嗘壒鍐欏叆澶辫触
- **WHEN** 瀵煎叆纭�璁や换涓�鎵规�″け璐�
- **THEN** 骞冲彴 SHALL 鍥炴粴鐗堟湰鍜� Case锛屼繚鐣欏師濮嬩笂浼犺瘉鎹�渚涢噸璇�

### Requirement: Resource pagination and token protection are consistent
鍒楄〃鎺ュ彛 SHALL 鎻愪緵绋冲畾涓斿彲杩炵画璇诲彇鐨勬父鏍囷紱Token 淇濇姢鐨� SSE 涓庢姤鍛婁笅杞� SHALL 鎺ュ彈涓� JSON 鎺ュ彛鐩稿悓鐨� Bearer 鍑�鎹�銆�

#### Scenario: Client follows a list cursor
- **WHEN** 鍒楄〃鍝嶅簲鍖呭惈 `next_cursor`
- **THEN** 璇锋眰璇ユ父鏍� SHALL 杩斿洖涓嶉噸鍙犵殑涓嬩竴椤碉紝涓嶅緱闈欓粯涓㈠け璧勬簮

#### Scenario: Token-protected run events
- **WHEN** API Token 妯″紡鍚�鐢ㄤ笖瀹㈡埛绔�鎼哄甫鏈夋晥鍑�鎹�璇诲彇 Run 浜嬩欢
- **THEN** 浜嬩欢娴� SHALL 瀹屾垚閴存潈骞朵紶閫掍簨浠�

#### Scenario: Token-protected report download
- **WHEN** API Token 妯″紡鍚�鐢ㄤ笖瀹㈡埛绔�鎼哄甫鏈夋晥鍑�鎹�璇锋眰鎶ュ憡
- **THEN** 鎶ュ憡 SHALL 鎴愬姛涓嬭浇锛孴oken SHALL 涓嶅嚭鐜板湪 URL 涓�

