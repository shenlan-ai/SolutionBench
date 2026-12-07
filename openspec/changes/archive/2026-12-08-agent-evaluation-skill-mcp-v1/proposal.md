# Proposal

## Why

鐢ㄦ埛甯屾湜 Agent 閫氳繃 skill 鍜� MCP 鍒涘缓璇勬祴瑕佺礌骞舵搷浣滃钩鍙般�傚綋鍓� MCP 宸茶�嗙洊閮ㄥ垎鍙戠幇銆佹柟妗堝疄渚嬪寲鍜岀粨鏋滆�诲彇锛屼絾缂哄皯 Task 鍒涘缓銆佸�煎叆纭�璁ゃ�丅enchmarkPlan 鍒涘缓鍜屽畬鏁存墽琛岃窡韪�锛涗粨搴撲篃娌℃湁闈㈠悜骞冲彴浣跨敤鑰呭垎鍙戠殑 skill锛孉gent 瀹规槗閲嶅�嶅垱寤烘ā鏉挎垨璇�鐢ㄥ巻鍙叉�傚康銆�

## What Changes

- 鍒嗗彂涓�涓� `solutionbench` 鐢ㄦ埛 skill锛屾寚瀵� Agent 浠庨渶姹傘�佽祫婧愬彂鐜颁笌澶嶇敤锛屽埌鏁版嵁銆乀ask銆丼olution銆丒valuationBinding銆丅enchmarkPlan銆佹墽琛屽強缁撴灉瑙ｉ噴锛涢�氳繃鍙傝�冩枃浠舵寜闇�灞曞紑璇︾粏濂戠害銆�
- 灏嗘ā鏉垮�嶇敤浣滀负鏄庣‘鍐崇瓥娴佺▼锛氬厛鍙戠幇宸叉湁妯℃澘鍜岀増鏈�锛涙ā鍨嬨�佺��鐐广�佹彁绀鸿瘝銆佷笟鍔″満鏅�鍜屽凡鏈� Mapping 鑳藉姏鐨勫樊寮傜敤 Solution 鍙傛暟琛ㄨ揪锛涘彧鏈夊凡鏌ユ槑鎵ц�岃兘鍔涚己鍙ｆ椂鎵嶆彁鍑烘柊鐨勯�氱敤妯℃澘鎴栨ā鏉跨増鏈�銆傚垎绫汇�佹娊鍙栫瓑鍦烘櫙涓嶅悇寤轰竴涓�鏂规�堟ā鏉裤��
- 琛ラ綈鐜版湁 Go MCP 鐨勮祫婧愯�︽儏銆佸彲鍒嗛〉鍙戠幇銆佸�煎叆纭�璁ゃ�乀ask 涓� BenchmarkPlan 鍒涘缓銆佹墽琛岀姸鎬佸強閫愰�樼粨鏋滃伐鍏凤紱缁х画缁� SDK 璋冪敤 `/api/v1`锛屽�嶇敤骞冲彴鏍￠獙銆�
- 灏嗗垱寤恒�佸�煎叆銆佹墽琛屽拰鐜版湁璇勫�″啓鎿嶄綔缁熶竴绾冲叆鍙�瀹℃煡鐨勭煭鏈熸搷浣� Plan/Apply銆傛搷浣� Plan 涓庢寔涔呭寲 BenchmarkPlan 鍦ㄥ懡鍚嶅拰杩斿洖缁撴瀯涓�鍖哄垎銆�
- **BREAKING**锛氱幇鏈� `create_solution_template`銆乣create_evaluation_template`銆乣instantiate_solution`銆乣execute_benchmark_plan`銆乣submit_review_output`銆乣publish_review` 涓嶅啀鍑�鍘熷�嬪弬鏁扮洿鎺ュ啓鍏ャ�備繚鐣欏伐鍏峰悕浣滀负鍏煎�瑰叆鍙ｏ紝鍘熷�嬪弬鏁拌皟鐢ㄨ繑鍥為�勮�堝拰杩佺Щ鎸囧紩锛孉pply 闇�瑕佸�瑰簲鐨勬搷浣� Plan銆�
- 閫氳繃 MCP 鍙�璇� resources 鎻愪緵涓庡彲瀹夎�� skill 鍚屾簮鐨勬搷浣滄寚鍗楋紱鏇存柊 MCP README銆佸畨瑁呰�存槑銆丄gent 鏁欑▼鍜屽彂甯冨寘鍐呭�广��

## Capabilities

### New Capabilities

- `agent-skills`锛氬彲瀹夎�呯殑鐢ㄦ埛 skill銆佸悓婧� MCP 鎸囧崡銆侀�氱敤妯℃澘澶嶇敤鍐崇瓥鍜屽畬鏁村伐浣滄祦鎸囧�笺��

### Modified Capabilities

- `agent-access`锛氳ˉ榻愬凡鏈夌粺涓�鍏�寮�娴佺▼鐨� MCP 宸ュ叿涓庢満鍣ㄥ彲璇昏緭鍏ヨ緭鍑猴紝鏄庣‘鎿嶄綔棰勮�堛�佺増鏈�閿佸畾銆丄pply 鍜屾仮澶嶈��涔夈��

## Impact

- 瀹炵幇浣嶇疆锛歚apps/mcp/`銆乣packages/sdk-go/`銆佹柊澧� `packages/agent/`锛坰kill 鏂囦欢鍙� Go 鍐呭祵璧勬簮锛夈�傚繀瑕佹椂鍚屾�� OpenAPI 鍜岀敓鎴愬�㈡埛绔�锛屼絾涓嶆柊澧炰笟鍔℃ā鍨嬫垨鏁版嵁搴撹〃銆�
- 鏂囨。涓庡垎鍙戯細`apps/mcp/README.md`銆乣docs/user-guide/agent-access.md`銆乣docs/tutorials/agent-first-evaluation.md`銆佹牴鍙婃枃妗ｇ储寮曘�乣.goreleaser.yml`銆�
- 楠屾敹锛氭壒鍑嗗悗鏂板�� skill 鍒嗗彂銆佹ā鏉垮�嶇敤銆丮CP 绔�鍒扮��娴佺▼鍜� Plan/Apply 鍏煎�规�ф爣鍑嗭紝鍏宠仈 registry銆乼raceability 鍜岃瘉鎹�銆�
- 宸茶�傚療鍒颁富瑙勮寖瀵� OpenAI 妯℃澘鐗堟湰鐨勬弿杩拌惤鍚庝簬瀹屾垚鐨� `reuse-generic-openai-classification-v1` 鍙樻洿锛涙湰鍙樻洿浠ヨ繍琛屾椂鍙戠幇鍜岀簿纭�鐗堟湰璇诲彇涓哄噯锛屼笉闄嶇骇鎴栨敼鍐欏凡鏈夌増鏈�銆傝�ュ巻鍙插彉鏇寸殑涓昏�勮寖鍚屾�ュ簲鐙�绔嬪�勭悊銆�

### Non-Goals

- 涓嶆柊澧炴寜妯″瀷銆佹彁绀鸿瘝銆佷笟鍔＄被鍒�鍒掑垎鐨勫唴缃�鏂规�堟ā鏉匡紝涓嶅皢涓嶅悓鎵ц�屽崗璁�寮哄�炲埌鍗曚竴妯℃澘銆�
- 涓嶆柊澧� Provider銆丼tage Kit銆侀《灞傝瘎瀹℃祦绋嬨�佽�よ瘉銆佺�熸埛銆佸畨鍏ㄦ潈闄愭垨鍒犻櫎鑳藉姏锛屼笉鏀瑰彉 CI 闂ㄧ�併��
- 涓嶅�炲姞鑷�鍔ㄨ皟搴︽垨鏃犺竟鐣屽惊鐜�璇曡窇锛涗笉鎶� Agent 鎺ㄦ柇鎴栧悎鎴愭爣绛惧啋鍏呬汉宸ユ爣鍑嗙瓟妗堛��
- 涓嶉噸鍋� Web 鐣岄潰锛屼笉閲嶅啓 CLI/SDK 宸叉湁涓氬姟娴佺▼锛屼笉璁� MCP 鐩磋繛鏁版嵁搴撴垨瀵硅薄瀛樺偍銆�

### Review Status

鐢ㄦ埛宸查�氳繃鈥滄寜鏂规�堝疄鐜扳�濈‘璁ゆ湰鍙樻洿鐨勫叕寮�鎺ュ彛銆侀獙鏀舵爣鍑嗗強瀹炵幇鑼冨洿銆傚綋鍓嶆寜 tasks 鎵ц�岋紱娴嬭瘯涓庡畬鏁村彂甯冮棬绂佷粛閬靛畧鏈�杞�鎺堟潈鑼冨洿锛屽疄闄呮��鏌ョ粨鏋滆�侀獙鏀惰瘉鎹�銆�
