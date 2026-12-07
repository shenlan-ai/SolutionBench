# Spec Delta

## MODIFIED Requirements

### Requirement: Built-in SolutionTemplate parameter set

鍐呯疆鐩�褰� SHALL 鎻愪緵 HTTP JSON銆丱penAI Compatible Chat 鍜� Isolated Python Code锛屽弬鏁版寜鍩虹��鍜岄珮绾у垎缁勶紱绾�璁＄畻涓庢湇鍔℃帴鍏� SHALL 鍏辩敤 `python-code@2`锛屽簳灞傛墽琛岀被鍨嬩粛涓� `python-code`銆�

#### Scenario: Discover built-in templates

- **WHEN** a user lists built-in SolutionTemplates
- **THEN** 鐩�褰� SHALL 鍖呭惈 `http-json@1`銆乣openai-compatible-chat@1`銆乣openai-compatible-chat@2`銆乣python-code@1` 鍜� `python-code@2`锛孲HALL NOT 鍗曠嫭鍒楀嚭 `service-adapter@1`
- **AND** 鍘嗗彶鐗堟湰 SHALL 淇濇寔鍙�璇伙紝鏂版柟妗� SHALL 鏄惧紡閫夋嫨鐗堟湰
- **AND** each parameter SHALL declare whether it is basic or advanced

#### Scenario: Instantiate HTTP JSON

- **WHEN** a user provides `url`, `response_path`, and optional request settings
- **THEN** the resolved Solution SHALL preserve those values in its immutable manifest
- **AND** the input mapping SHALL use the whole Case input rather than only `case.input.text`
- **AND** the template SHALL expose `method`, `headers`, `query`, `request_body`, `timeout_seconds`, `max_retries`, and `allow_network` as advanced parameters
- **AND** the resolved Runtime SHALL carry the selected request timeout

#### Scenario: Instantiate OpenAI Compatible Chat

- **WHEN** a user provides a system prompt, model settings, or an API key reference
- **THEN** the manifest SHALL contain the prompt and model settings
- **AND** a non-empty API key value SHALL be a `secret://` reference
- **AND** an omitted API key SHALL stay empty so unauthenticated local endpoints remain supported
- **AND** the provider-specific fallback classification prompt SHALL not be relied on
- **AND** `temperature`, `max_tokens`, `response_format`, `timeout_seconds`, and `max_retries` SHALL be advanced parameters

#### Scenario: Instantiate Isolated Python Code

- **WHEN** a user provides code and runtime limits
- **THEN** the resolved Solution Runtime SHALL contain the selected timeout, memory, CPU, output field, and network allowlist
- **AND** @1 SHALL 淇濇寔 `run(input) -> dict` 鍜屽師鍙傛暟锛汙2 SHALL 璇存槑 `run(input)`銆乣run(input, context)`銆丮apping 灏佽�呰緭鍏ュ強 dict/context.result 杩斿洖绾﹀畾
- **AND** @1 鐨� `dependencies` 鍜� `allow_network` SHALL 涓洪珮绾у弬鏁帮紱@2 鐨� Secret銆乷ptions銆乤llow_network 涓庤兘鍔涢�勭畻 SHALL 涓洪珮绾у弬鏁帮紝缃戠粶榛樿�ょ┖琛ㄧず绂佹�㈠�栭儴璁块棶

#### Scenario: Reject out-of-range numeric parameters

- **WHEN** a user provides a numeric parameter outside its declared minimum or maximum
- **THEN** instantiation SHALL fail with a readable message naming the parameter and the violated bound

#### Scenario: Instantiate service adapter

- **WHEN** 鐢ㄦ埛闇�瑕佸姩鎬佺�惧悕銆乀oken 鑾峰彇鎴栨湁闄愯疆璇�
- **THEN** 鐢ㄦ埛 SHALL 澶嶇敤 `python-code@2`锛岄�氳繃鏂规�堜唬鐮併�侀�夐」鍜� Secret 寮曠敤琛ㄨ揪鏈嶅姟宸�寮�
- **AND** 绯荤粺 SHALL 涓嶄负闃块噷浜� OCR 绛夊崟涓�鍘傚晢鍒涘缓涓撶敤鍐呯疆妯℃澘

#### Scenario: Read historical service adapter

- **WHEN** 璇锋眰宸叉湁鏂规�堝紩鐢ㄤ笖灏氭湭鍒犻櫎鐨� `service-adapter@1`
- **THEN** 绯荤粺 SHALL 杩斿洖鍘熸ā鏉垮強鍘� content_hash锛孲HALL NOT 閲嶅啓鍘嗗彶 Solution銆佽�″垝鎴栨姤鍛�
- **AND** 鏈�鎸囧畾鐗堟湰鐨� `python-code` 璇锋眰 SHALL 杩斿洖 @2
- **AND** 宸插垹闄ゆā鏉� SHALL 缁х画閬靛惊鏃㈡湁璧勬簮鐢熷懡鍛ㄦ湡瑙勫垯锛岃繑鍥� `410 resource_deleted`锛屾ā鏉挎暣鍚� SHALL NOT 鎭㈠�嶅凡鍒犻櫎璧勬簮
