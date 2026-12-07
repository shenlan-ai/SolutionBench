## MODIFIED Requirements

### Requirement: Built-in SolutionTemplate parameter set

鍐呯疆妯℃澘鐩�褰� SHALL 鎻愪緵 HTTP JSON銆丱penAI Compatible Chat 鍜� Isolated Python Code 鐨勭増鏈�鍖� SolutionTemplate锛屾毚闇� Provider 鏀�鎸佺殑璇锋眰銆佹彁绀鸿瘝銆佹ā鍨嬨�丮apping 鍜岃繍琛屽弬鏁帮紝骞跺皢鍙傛暟鍒嗕负鍩虹��涓庨珮绾у垎缁勩�俙http-json@1`銆乣openai-compatible-chat@1` 鍜� `python-code@1` SHALL 淇濈暀锛涚洰褰� SHALL 澧炲姞鍙�閰嶇疆 Mapping 鐨� `openai-compatible-chat@2`銆�

#### Scenario: Discover built-in templates

- **WHEN** 鐢ㄦ埛鍒楀嚭鍐呯疆 SolutionTemplate
- **THEN** 缁撴灉 SHALL 鍖呭惈 `http-json@1`銆乣openai-compatible-chat@1`銆乣openai-compatible-chat@2` 鍜� `python-code@1`
- **AND** 姣忎釜鍙傛暟 SHALL 澹版槑鍩虹��鎴栭珮绾у垎缁�
- **AND** 涓嶆彁渚涚増鏈�鐨� OpenAI 妯℃澘璇诲彇 SHALL 杩斿洖褰撳墠 `@2`锛屽凡淇濆瓨鐨� `@1` 绮剧‘寮曠敤 SHALL 淇濇寔鍐呭�逛笌 Hash 涓嶅彉

#### Scenario: Instantiate HTTP JSON

- **WHEN** 鐢ㄦ埛鎻愪緵 `url`銆乣response_path` 涓庡彲閫夎�锋眰鍙傛暟
- **THEN** 瀹炰緥 SHALL 鍦ㄤ笉鍙�鍙� Manifest 涓�淇濈暀鍙傛暟鍊硷紝杈撳叆鏄犲皠榛樿�や娇鐢ㄥ畬鏁� Case input
- **AND** `method`銆乣headers`銆乣query`銆乣request_body`銆乣timeout_seconds`銆乣max_retries` 鍜� `allow_network` SHALL 涓洪珮绾у弬鏁�
- **AND** Runtime SHALL 淇濆瓨鎵�閫夎秴鏃�

#### Scenario: Instantiate OpenAI Compatible Chat

- **WHEN** 鐢ㄦ埛鎻愪緵绯荤粺鎻愮ず璇嶃�佹ā鍨嬪弬鏁版垨 API Key 寮曠敤
- **THEN** Manifest SHALL 淇濆瓨鎻愮ず璇嶄笌妯″瀷閰嶇疆
- **AND** 闈炵┖ API Key SHALL 涓� `secret://` 寮曠敤锛岀渷鐣ユ椂 SHALL 淇濇寔绌轰互鏀�鎸佹湰鍦版棤璁よ瘉绔�鐐�
- **AND** 鎵ц�� SHALL 涓嶄緷璧� Provider 鐨勫垎绫诲悗澶囨彁绀鸿瘝
- **AND** `temperature`銆乣max_tokens`銆乣response_format`銆乣timeout_seconds` 鍜� `max_retries` SHALL 涓洪珮绾у弬鏁�

#### Scenario: Configure task mappings on the generic OpenAI template

- **WHEN** 鐢ㄦ埛浠� `openai-compatible-chat@2` 鍒涘缓鏂规��
- **THEN** 鐢ㄦ埛 SHALL 鑳芥彁渚涘熀纭�鍙傛暟 `name` 鍜岄珮绾у弬鏁� `input_path`銆乣response_path`銆乣output_field`
- **AND** 榛樿�ゅ�� SHALL 淇濇寔瀹屾暣 Case input 鏄犲皠鍒� `input`锛屽搷搴� content 鏄犲皠鍒� `output`
- **AND** 瀹炰緥 SHALL 鍥哄畾瀹為檯鍚嶇О銆丮apping銆佽В鏋愬弬鏁颁笌閰嶇疆 Hash

#### Scenario: Run sentiment classification without a dedicated template

- **WHEN** 閫氱敤妯℃澘鏂规�堢殑杈撳叆璺�寰勪粎閫夋嫨 `$.case.input.text`锛屽搷搴旇矾寰勮В鐮� content JSON 鐨� `label`锛岃緭鍑哄瓧娈典负 `label`
- **THEN** Provider 璇锋眰 SHALL 浠呮帴鏀舵墍閫夋枃鏈�锛屼笉鍖呭惈鍙傝�冩爣绛炬垨鍏朵粬鍘熷�� Case 瀛楁��
- **AND** 姝ｇ‘鐨勫搷搴� SHALL 鏄犲皠涓烘弧瓒� Task 鐨� `{label}` 杈撳嚭骞剁嫭绔嬩繚瀛樺師濮嬪搷搴�
- **AND** 鏍煎紡閿欒��鐨勫搷搴� SHALL 鎸夌幇鏈夋槧灏勯敊璇�瑙勫垯澶辫触锛屼笉鎺ㄦ祴鏍囩��

#### Scenario: Reject invalid mapping expressions before persistence

- **WHEN** 鐢ㄦ埛瀹炰緥鍖栨ā鏉夸笖瑙ｆ瀽鍚庣殑 Mapping 鍚�涓嶆敮鎸佺殑琛ㄨ揪寮忔搷浣�
- **THEN** 棰勮�堜笌瀹為檯鍒涘缓 SHALL 杩斿洖鍙�璇荤殑 Mapping 閿欒��
- **AND** 瀹為檯鍒涘缓 SHALL 涓嶄繚瀛樻棤鏁堟柟妗�

#### Scenario: Instantiate Isolated Python Code

- **WHEN** 鐢ㄦ埛鎻愪緵浠ｇ爜鍜岃繍琛岄檺鍒�
- **THEN** 鏂规�� SHALL 淇濆瓨瓒呮椂銆佸唴瀛樸�丆PU銆佽緭鍑哄瓧娈靛拰缃戠粶鐧藉悕鍗�
- **AND** `code` 鍙傛暟璇存槑 SHALL 鏄庣‘ `run(input) -> dict`銆丆ase 杈撳叆鍙傛暟鍜� JSON 瀵硅薄杩斿洖濂戠害
- **AND** `dependencies` 鍜� `allow_network` SHALL 涓洪珮绾у弬鏁�

#### Scenario: Reject out-of-range numeric parameters

- **WHEN** 鏁板�煎弬鏁拌秴鍑哄０鏄庤寖鍥�
- **THEN** 瀹炰緥鍖� SHALL 鎷掔粷骞朵互鍙�璇婚敊璇�鎸囧嚭鍙傛暟鍜岃秺鐣岃寖鍥�
