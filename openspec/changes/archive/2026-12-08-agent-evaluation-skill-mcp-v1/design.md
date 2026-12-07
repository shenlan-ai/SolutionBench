# Design

## Context

鍔ㄦ満瑙� [proposal.md](proposal.md)銆傛湰娆℃��鏌ョ‘璁わ細

- `apps/mcp/internal/mcp/server.go` 宸插疄鐜板�夸富鏈� stdio JSON-RPC 鍜岄儴鍒嗗伐鍏凤紝閫氳繃 Go SDK 璋冪敤 API锛涙病鏈� MCP resources锛屼篃娌℃湁鐢ㄦ埛 skill銆�
- `apps/mcp/README.md` 浠嶅彧鍒楅�栫増涓変釜宸ュ叿锛屼笌瀹炵幇涓嶇�︺�傛棤鍙傛暟宸ュ叿鐨� `inputSchema` 褰撳墠鏄� `{}`锛屽垱寤哄拰璇勫�¤緭鍏ュぇ閲忎娇鐢ㄦ棤缁嗚妭 object锛孉gent 闇�瑕佺寽娴嬪瓧娈点��
- MCP 宸叉湁 Run 鍜� import 鐨勫唴瀛� Plan銆侀粯璁� 15 鍒嗛挓 TTL锛屼絾 Apply 鍦ㄥ啓璇锋眰鍓嶅垹闄� Plan锛屾棤娉曞彲闈犺В閲婇噸璇曪紱妯℃澘鍒涘缓銆佸疄渚嬪寲銆佽�″垝鎵ц�屽拰璇勫�″啓宸ュ叿缁曡繃 Plan銆�
- API 宸叉湁 Task銆丏ataset銆佺増鏈�鍜� Case 璇︽儏銆佸�煎叆浼氳瘽纭�璁ゃ�丅enchmarkPlan 鍒涘缓銆丳lanExecution 涓庣煩闃电瓑璺�寰勩�侴o SDK 鏈夐儴鍒嗗啓鏂规硶锛岀己灏戞湰娆℃墍闇�鐨勫畬鏁磋�︽儏鍜屽垎椤靛皝瑁呫�俆ask/Dataset/Solution 鍒楄〃榛樿�や粎杩斿洖 50 鏉★紱鐜版湁 SDK 涓㈠純鍒嗛〉鍏冩暟鎹�銆�
- 鏁版嵁瀵煎叆 API 鏀�鎸� multipart `file`銆乣artifact_id` 鎴栧凡瀹屾垚 `upload_id`锛涚幇鏈� MCP/SDK 瀵煎叆浠呮毚闇叉枃浠跺唴瀹广�傚�煎叆鍒涘缓浼氳瘽鍜屾簮 Artifact锛岀‘璁ゆ墠鍒涘缓 DatasetVersion锛屽洜姝ゅ�煎叆棰勮�堟湰韬�涔熸槸鍐欐搷浣溿��
- 鍘熺敓鍙戝竷閰嶇疆宸叉瀯寤� CLI 鍜� MCP 浜岃繘鍒讹紱鍔犲叆 skill 闈欐�佹枃浠跺嵆鍙�鍒嗗彂锛屼笉闇�瑕佹柊鏈嶅姟鎴栦緷璧栥��
- `reuse-generic-openai-classification-v1` 宸插畬鎴� `openai-compatible-chat@2`锛屼富瑙勮寖灏氭湭鍚屾�ヨ�ョ増鏈�銆傛湰娆″彂鐜扮洰褰曞悗绮剧‘璇诲彇鐗堟湰锛屼笉鍙﹀缓鍒嗙被妯℃澘鎴栨敼鍐欐棫鐗堛��

## Goals / Non-Goals

**Goals:** 璁� Agent 閫氳繃鍙�瀹夎�� skill 鍜屽凡鏈� MCP 瀹屾垚鍒涘缓銆佹墽琛屼笌缁撴灉璇诲彇锛涘皢妯℃澘澶嶇敤涓庣増鏈�鍥哄畾钀藉疄涓哄彲瑙傚療姝ラ�わ紱淇�澶� MCP 瀵圭幇鏈� Plan/Apply 濂戠害鐨勮�嗙洊缂哄彛銆�

**Non-Goals:** 涓嶅�炲姞鏁版嵁搴撲腑鐨� skill 鎴� Agent 瀹炰綋锛涗笉寤虹珛浠绘剰 URL/HTTP 鏂规硶浠ｇ悊锛涗笉澧炲姞鎵归噺鍘熷瓙浜嬪姟銆佸悗鍙板伐浣滄祦寮曟搸鎴栨柊鐨勪笂浼犲崗璁�銆傚叾浠栬寖鍥磋竟鐣岃�� proposal銆�

## Decisions

### 1. 涓�涓�鐢ㄦ埛 skill锛屼笌 MCP 鎸囧崡鍏变韩婧愭枃浠�

鐩�褰曢噰鐢�锛�

```text
packages/agent/
  assets.go
  skills/solutionbench/
    SKILL.md
    references/workflow.md
    references/template-reuse.md
```

`SKILL.md` 浣跨敤鏍囧噯 name/description frontmatter锛屼繚鐣欑洰鏍囥�佹巿鏉冭寖鍥淬�佸彂鐜板伐鍏枫�佸叧閿�璧勬簮娴佺▼涓庡弬鑰冩枃浠惰矾鐢便�傚伐浣滄祦濂戠害鍜岃�︾粏妯℃澘澶嶇敤鍒ゆ柇鍒嗗埆鏀惧叆 references锛岄伩鍏嶅叆鍙ｅ彉鎴愬钩鍙版墜鍐屻�傚疄鐜版椂浣跨敤 `skill-creator` 鎸囧紩銆�

Go package 鍙�鍐呭祵闈欐�佹枃浠讹紝涓嶅惈涓氬姟瑙勫垯銆侻CP 鎻愪緵 `resources/list` 鍜� `resources/read`锛屽垎鍒�鏄犲皠 `solutionbench://guide/skill`銆乣solutionbench://guide/workflow`銆乣solutionbench://guide/template-reuse`銆傝祫婧愬寘鍚�瀵瑰簲鏋勫缓鐗堟湰鍜屽唴瀹� Hash锛涘�㈡埛绔�璇诲彇 resources 骞朵笉绛変簬瀹夸富宸插畨瑁� skill銆備富 skill 鍐呯殑鐩稿�瑰弬鑰冮摼鎺ュ湪 MCP 杩斿洖涓�鍚屾椂缁欏嚭瀵瑰簲 URI锛屼笉鑳借繑鍥炴棤娉曞湪瀹㈡埛绔�璁块棶鐨勬湰鏈鸿矾寰勩��

婧愮爜鍜� `.goreleaser.yml` 缁存姢鍚屼竴浠� skill锛涘彂甯冨寘鍖呭惈 `skills/solutionbench/`銆侻CP 鎶ュ憡瀹為檯鏋勫缓鐗堟湰锛屼慨澶� main 涓�鐗堟湰鍙橀噺琚�蹇界暐鐨勯棶棰樸�傜敤鎴峰彲澶嶅埗鍒版墍鐢� Agent 鏀�鎸佺殑 skill 鐩�褰曪紝鏂囨。鎻愪緵 Codex 鐢ㄦ埛 skill 璺�寰勫強閫氱敤 stdio MCP 閰嶇疆銆傚畨瑁呭彧璇存槑姝ラ�わ紝涓嶈嚜鍔ㄤ慨鏀圭敤鎴� Agent 鍏ㄥ眬閰嶇疆銆�

澶囬�夛細浠撳簱 `.agents/skills` 閫傚悎寮�鍙戝伐绋嬫祦绋嬶紝涓嶉�傚悎鍚戞棤婧愮爜鐨勫钩鍙颁娇鐢ㄨ�呭垎鍙戯紱姣忎釜涓氬姟鍦烘櫙涓�涓� skill 浼氶噸澶嶇害鏉熶笌宸ュ叿璇存槑锛涗粎 MCP prompt 鏃犳硶瑕嗙洊鐢ㄦ埛鏄庣‘瑕佹眰鐨勫彲瀹夎�� skill銆傚洜姝ら�夋嫨鍗� skill銆佸垎灞傚弬鑰冦�佸悓婧� resources銆�

### 2. 澶嶇敤鍒ゆ柇鎸夎兘鍔涜繘琛�

Agent 鍏堝彂鐜版墍鏈夊彲鑳介�傜敤鐨勬ā鏉匡紝鍐嶈�诲彇鍏蜂綋鐗堟湰鐨� parameters銆乵anifest銆丮apping銆佹墽琛岄檺鍒躲�傞�夋嫨鍚庡浐瀹� ID銆佺増鏈�鍙婂彲鐢� Hash锛屼笉鑳藉湪 Apply 鏃堕噸鏂拌В鏋愨�滄渶鏂扳�濄��

| 宸�寮� | 浼樺厛琛ㄨ揪浣嶇疆 | 鏄�鍚﹂渶瑕佹柊鏂规�堟ā鏉� |
| --- | --- | --- |
| 妯″瀷銆佺��鐐广�丼ecret 寮曠敤 | Solution 鍙傛暟 | 鍚� |
| 涓氬姟绫诲埆銆佹彁绀鸿瘝銆佸垎绫绘爣绛� | Task 濂戠害鍜� Solution 鍙傛暟 | 鍚� |
| 褰撳墠鍙傛暟鏀�鎸佺殑杈撳叆璺�寰勩�佸搷搴旇В鏋愩�佽緭鍑哄瓧娈� | Solution Mapping 鍙傛暟 | 鍚� |
| 璇勫垎鏂瑰紡銆侀槇鍊笺�佹潈閲� | EvaluationTemplate / BenchmarkPlan 鐨� EvaluationBinding | 涓嶅垱寤烘柟妗堟ā鏉� |
| 褰撳墠妯℃澘缂哄皯浣嗗悓鍗忚��鍙�澶嶇敤鐨勯厤缃� | 鍏堟��鏌ュ凡鏈夌敤鎴锋ā鏉匡紱蹇呰�佹椂鎻愬嚭鍚� ID 鏂扮増鏈� | 闇�璇存槑鑳藉姏缂哄彛 |
| 鍙傛暟鍜� Mapping 鏃犳硶琛ㄨ揪鐨勬墽琛屽崗璁�鎴栬繍琛屽�戠害 | 鏂扮殑閫氱敤妯℃澘鎴栫嫭绔嬭兘鍔涘彉鏇� | 闇�璇存槑鑳藉姏缂哄彛涓庡�嶇敤鑼冨洿 |

鍙傝�冩枃浠剁粰鍑轰袱绉嶄换鍔″�嶇敤鍚屼竴 `openai-compatible-chat` 绮剧‘鐗堟湰鐨勫�圭収锛氬垎绫昏緭鍑� `{label}`锛涚粨鏋勫寲鎶藉彇杈撳嚭 `{fields: {...}}`銆備娇鐢ㄥ悇鑷�鐨� `system_prompt`銆乣input_path`銆乣response_path`銆乣output_field`锛屼笉涓烘瘡涓�绀轰緥鍙戝竷妯℃澘銆傚�嶆潅澶氬瓧娈垫瀯閫犺嫢瓒呭嚭褰撳墠鏄犲皠鍙傛暟鑳藉姏锛屽繀椤昏�板綍闄愬埗锛屼笉鑳戒吉绉颁换鎰� JSON Schema 鍧囧彲鐢辩幇鏈夋ā鏉垮疄鐜般��

妯℃澘澶嶇敤鏄� skill 鐨勫喅绛栬�佹眰锛屼笉鏀瑰彉鐢ㄦ埛缁忓钩鍙颁富鍔ㄥ垱寤烘ā鏉跨殑鏉冨埄銆備笉鍚屾墽琛屽崗璁�浠嶅�嶇敤鍏剁幇鏈� HTTP銆丱penAI Compatible銆丳ython 妯℃澘锛屼笉杩芥眰鎶婃墍鏈夎兘鍔涘�炶繘涓�涓�宸ㄥ瀷妯℃澘銆�

### 3. 琛ラ綈 MCP锛屽�嶇敤鐜版湁 API

鎸夌幇鏈夎祫婧愬缓绔嬪伐鍏凤紝涓嶇敤閫氱敤 REST 浠ｇ悊锛�

| 鑳藉姏 | 宸ュ叿鎴栨搷浣� | API / SDK 澶嶇敤鐐� |
| --- | --- | --- |
| 鍙戠幇涓庢��鏌ヨ緭鍏� | `list_tasks`銆乣get_task`銆乣list_datasets`銆乣get_dataset`銆乣list_dataset_versions`銆乣get_dataset_version`銆乣list_dataset_cases` | 鏃㈡湁 GET 璺�寰勶紝琛ラ綈 SDK |
| 鍙戠幇涓庢��鏌ユ柟妗� | 鐜版湁妯℃澘 list/get锛宍list_solutions`銆乣get_solution`銆乣validate_solution` | 妯℃澘鐩�褰曘�丼olution 璇︽儏鍜屾牎楠� |
| 鍒涘缓鍑嗗�� | `plan_change` 涓� `create_dataset`銆乣create_task`銆乣instantiate_solution`銆乣create_solution_template`銆乣create_evaluation_template`銆乣create_benchmark_plan` | 鐜版湁鍒涘缓鎺ュ彛 |
| 瀵煎叆涓庣‘璁� | `plan_import`銆乣apply_import`銆乣get_import_session`锛沗plan_change` 涓� `confirm_import` | import銆佷細璇� GET銆乧onfirm |
| 鎵ц�� | `plan_change` 涓� `execute_benchmark_plan`锛涘吋瀹� `plan_run` / `create_run` | 鏃㈡湁 ExecuteBenchmarkPlan銆丆reateRun 骞傜瓑鎺ュ彛 |
| 鎵ц�岃瘉鎹� | `list_plan_executions`銆乣get_plan_execution`銆乣get_run`銆乣list_run_results`銆佺幇鏈夋姤鍛�/姣旇緝/Gate | 鏃㈡湁鎵ц�屻�佺煩闃点�丷un results 鍜� report |
| 宸叉湁璇勫�℃祦绋� | 琛ラ綈浼氳瘽涓庢潯鐩�璇诲彇锛沗plan_change` 涓� `submit_review_output`銆乣complete_review`銆乣publish_review` | Run 鍐呮棦鏈夎瘎瀹℃帴鍙� |

`get_plan_execution` 鐩存帴杩斿洖鏃㈡湁 API 鎻愪緵鐨勬墽琛屽拰鐭╅樀锛屼笉澶嶅埗鐭╅樀鏌ヨ�㈣�勫垯銆俆ask 涓嶅姞鍏� metrics锛汢enchmarkPlan 蹇呴』鎻愪緵 `solution_revisions` 鍜� `evaluation_bindings`锛屼笉鎶� legacy MetricPolicy 褰撴柊鏁欑▼鑼冧緥銆�

鏈夊垎椤佃兘鍔涚殑 API 灏� `limit`銆乣cursor`銆乣q` 涓庨�傜敤杩囨护鏉′欢鍘熸牱缁� SDK 浼犻�掞紝骞朵繚鐣欏悗缁�椤靛瓧娈点�係DK 鏂板�炲垎椤垫柟娉曪紝涓嶉潤榛樹慨鏀瑰凡鏈� `ListTasks` 绛夋柟娉曠殑杩斿洖绫诲瀷锛涙棤鍒嗛〉妯℃澘鐩�褰曟槑纭�杩斿洖瀹屾暣鎬с�侻CP 鏂囨湰 `content` 淇濈暀锛屽�炲姞 `structuredContent`锛涜緭鍏� Schema 鏄庣‘ `type: object`銆佸繀濉�鍜屽厑璁稿瓧娈碉紝鏈夐檺鎿嶄綔浣跨敤 `oneOf` 鍖哄垎濂戠害銆�

API 鏈�韬�涓嶉渶瑕佹柊澧炰笟鍔＄��鐐广�傝嫢宸插瓨鍦ㄧ��鐐圭殑 OpenAPI 缂哄瓧娈碉紝鍏堣ˉ濂戠害鍐嶆寜鏃㈡湁鐢熸垚娴佺▼鏇存柊瀹㈡埛绔�锛涚�佹��涓� MCP 澧炲姞鏁版嵁搴撶洿杩炪��

### 4. 鍗曟搷浣� Plan/Apply锛屽尯鍒嗕袱绉� Plan

鏂板�� `plan_change` 鍜� `apply_change`銆傚墠鑰呭彧鎺ュ彈灏侀棴鎿嶄綔闆嗗悎鍙婂�瑰簲绫诲瀷鍖� payload锛岃繑鍥� `operation_plan_id`銆乷peration銆佽�锋眰鎽樿�併�佺簿纭� references銆乺equest_hash銆乪xpires_at銆乪xpected_changes銆乿alidation_status 鍜� Apply 鎸囧紩锛涘悗鑰呭彧鎺ュ彈 `operation_plan_id`銆侭enchmarkPlan 璧勬簮鏍囪瘑缁熶竴鍐欐垚 `benchmark_plan_id` 鐨勮��涔夎�存槑锛屽吋瀹瑰叆鍙ｇ殑鏃㈡湁 `plan_id` 鍦ㄥ伐鍏� Schema 涓�鍐欐竻鍏蜂綋鍚�涔夈��

涓嶆彁渚涘寘鍚�浠绘剰 HTTP method/path 鐨勮嚜鐢� payload銆侻CP 鍙�鏍￠獙浼犺緭缁撴瀯銆佽В鏋愬凡鏈夎祫婧愬紩鐢ㄥ苟鍥哄畾鐗堟湰锛涘钩鍙伴�嗗煙鏍￠獙浠嶇敱 API 鎵ц�屻�傛病鏈夊彧璇讳笟鍔￠�勬牎楠屾帴鍙ｆ椂杩斿洖 `platform_validation_pending`锛屼笉鑳藉０绉扳�滃凡楠岃瘉鍙�鎵ц�屸�濓紝涔熶笉鑳介�氳繃鍒涘缓璧勬簮妯℃嫙棰勮�堛��

涓�涓�鎿嶄綔 Plan 瀵瑰簲涓�涓�骞冲彴鎿嶄綔銆備笅涓�鐜�鑺傞渶瑕佸墠涓�姝ヨ繑鍥炵殑鐪熷疄 ID 鍚庡啀瑙勫垝锛屼笉寮曞叆涓存椂寮曠敤鎴栨暣濂楄瘎娴嬬殑闅愬紡浜嬪姟銆傚�煎叆 Plan 鎽樿�佷粎鍚�鏂囦欢鍚嶃�佸ぇ灏忓拰鍐呭�� Hash锛屼笉鍥炴樉鍏ㄩ儴鏁版嵁锛涘紩鐢ㄥ凡鏈変骇鐗╂椂鎽樿�佸睍绀� ID銆傛墽琛� Plan 灞曠ず鍊欓�夈�佹暟鎹�鐗堟湰銆侀噸澶嶆�℃暟銆佸苟鍙戝強鍙�纭�瀹氱殑杩愯�屾暟閲忥紝涓嶄吉閫犳湭鐭ヨ垂鐢ㄤ及璁°��

Apply 鍥哄畾璇锋眰锛屼笉鍏佽�告浛鎹㈠弬鏁般�傛柊宸ュ叿銆佹棫鍒�鍚嶅�嶇敤鍚屼竴涓�鎵ц�屽垎娲惧拰鐘舵�佽�板綍锛岄槻姝㈠嚭鐜版梺璺�銆備繚鐣欐棫宸ュ叿鍚嶏細鏃犳湁鏁� Plan 鐨勬棫鍘熷�嬪弬鏁拌�锋眰杩斿洖棰勮�堜笌杩佺Щ璇存槑锛屼笉鍐欏叆锛涘凡鏈� `plan_run`/`create_run`銆乣plan_import`/`apply_import` 缁х画宸ヤ綔銆�

鐢ㄦ埛鏄庣‘鎺堟潈鐨勮寖鍥村彲瑕嗙洊鍒涘缓鍜屾墽琛岋紝skill 涓嶈�佹眰鐩稿悓浜嬮」鍙嶅�嶇‘璁わ紱鎿嶄綔 Plan 鏄�鍙�瀹℃煡杞戒綋锛屼笉琚�鎻忚堪涓鸿韩浠借�よ瘉銆傛巿鏉冧笉瑕嗙洊鏂扮��鐐广�侀�濆�栧�欓�夋垨鏀惰垂閲嶈瘯鏃舵墠闇�閲嶆柊纭�璁ゃ�傛湰娆℃部鐢ㄧ幇鏈夊畨鍏ㄤ笌 Secret 瑙勫垯锛屼笉鏂板�炴潈闄愬埗搴︺��

### 5. 瀵归噸璇曞�傚疄杩斿洖鐘舵��

娌跨敤 15 鍒嗛挓榛樿�� TTL锛屼互鍐呭瓨璁板綍 `pending`銆乣applying`銆乣succeeded`銆乣failed`銆乣outcome_unknown`锛涘畬鎴愯�板綍鍦� TTL 鍐呬繚鐣欏師缁撴灉锛屽畾鏈熸竻鐞嗚繃鏈熼」锛岄伩鍏嶄负娴佺▼鏂板�炴寔涔呭瓨鍌ㄣ�侫pply 浣跨敤閿侀槻姝㈠苟鍙戦噸澶嶆彁浜わ紝涓嶅湪缃戠粶璇锋眰鏈熼棿鎸佹湁鍏ㄥ眬閿併��

Run/BenchmarkPlan 鎵ц�岀户缁�浣跨敤绋冲畾骞傜瓑閿�锛涘叾浠栧垱寤� API 鐩�鍓嶅苟涓嶄繚璇佸箓绛夛紝鍗曠嫭鍙戦�佸悓鍚嶈�锋眰涓嶈兘褰撲綔瀹夊叏閲嶈瘯銆備紶杈撳け璐ュ悗鏈�纭�瀹氬啓鍏ョ粨鏋滄椂涓嶈嚜鍔ㄩ噸鏀撅紝杩斿洖 `outcome_unknown`銆乧orrelation_id銆佺洰鏍�/璇锋眰 Hash 鍜屽彲鐢ㄦ煡璇㈠伐鍏枫�侻CP 閲嶅惎鍚庢棫 token 鏃犳晥锛宻kill 鍏堝彂鐜板苟鏍稿�瑰凡鏈夎祫婧愶紝鍐嶅喅瀹氭槸鍚﹂噸鏂拌�勫垝锛涗笉鎵胯�鸿法杩涚▼鐨� exactly-once銆�

澶囬�夛細涓烘墍鏈夊垱寤鸿�锋眰鏂板�炴寔涔呭箓绛夎处鏈�娑夊強 API 鍜屾暟鎹�搴撹寖鍥存墿澶э紱褰撳墠鎸夌粨鏋滅姸鎬佸拰鏌ヨ�㈡仮澶嶆弧瓒虫湰娆″伐浣滄祦锛屼繚鐣欏悗缁�鐙�绔嬭�捐�＄┖闂淬��

### 6. 瀵煎叆鏈夎竟鐣岋紝澶嶇敤宸叉湁瀛樺偍

鍐呰仈瀵煎叆淇濈暀鍏煎�� base64 鍏ュ彛锛岄檺鍒惰В鐮佸悗鍐呭�逛负 4 MiB锛岀‘淇濆崟琛岃�锋眰鍦ㄧ幇鏈� 8 MiB scanner 闄愬埗鍐呮湁浣欓噺銆傛潵婧愪娇鐢� `oneOf`锛氬唴鑱斿唴瀹广�乣artifact_id` 鎴栧畬鎴愮殑 `upload_id`锛屼笉鍙�鍚屾椂鎻愪緵銆係DK 涓烘棦鏈� multipart 浜х墿寮曠敤琛ュ弬鏁帮紝涓嶉噸鏂板�嶅埗宸叉湁 Artifact銆�

澶ф枃浠跺厛璧版棦鏈� CLI/涓婁紶 API锛屽啀灏� upload/artifact ID 浜ょ粰 MCP锛涙枃妗ｆ槑纭�杩欎竴姝ラ渶瑕� Agent 鐨勬枃浠跺拰 CLI/API 鑳藉姏锛屾湰娆′笉瀹ｇО鎵�鏈夊ぇ灏忔枃浠堕兘鑳藉彧閫氳繃鍗曟潯 MCP 娑堟伅涓婁紶銆傝秴杩囨秷鎭�涓婇檺鏃堕敊璇�鍐欏埌 stderr/鍙�瑙ｆ瀽閿欒��閫氶亾锛屼笉鑳藉悶鎺夐敊璇�鎴栨埅鏂�鍐呭�广��

### 7. 鏂囨。涓庨獙鏀跺悓姝�

鏂板�炰娇鐢ㄨ�呮帴鍏ユ寚鍗楀拰 Agent 棣栨�¤瘎娴嬫暀绋嬶紝淇�姝� MCP README锛屾洿鏂版牴鍜� docs 绱㈠紩銆傛暀绋嬭�嗙洊锛氬墠鍚庣��/API 鍓嶆彁銆乻tdio 閰嶇疆銆乻kill 瀹夎�呫�佹ā鏉垮彂鐜般�佹暟鎹�杈撳叆涓庡弬鑰冨瓧娈甸殧绂汇�佸畬鏁磋祫婧愭祦绋嬨�佹槑纭�鎺堟潈鑼冨洿銆佽�绘姤鍛婂拰涓�鏂�鎭㈠�嶃��

纭�璁ゆ湰鍙樻洿鍚庡湪 acceptance 涓�鐧昏�板洓椤规嫙璁�鏍囧噯锛歚ACC-AGENT-SKILL-001@1`锛堝垎鍙戝拰鍚屾簮鎸囧崡锛夈�乣ACC-AGENT-REUSE-001@1`锛堜袱绫讳换鍔″�嶇敤妯℃澘锛夈�乣ACC-MCP-AUTHORING-001@1`锛堝畬鏁磋祫婧愭祦绋嬶級銆乣ACC-MCP-PLAN-001@1`锛堥�勮�堛�佺増鏈�鍥哄畾鍜屾仮澶嶏級銆傚疄鐜拌瘉鎹�涓嶈冻鏃朵繚鐣� proposed锛屼笉鎻愬墠鏍� active銆�

鏈�瑙勫垝闃舵�典笉淇�鏀� acceptance 鏍囧噯銆佷笉鏂板�炴垨杩愯�屾祴璇曘�傚疄鐜伴樁娈典繚鐣欑幇鏈夋祴璇曪紝鍏堝畬鎴愰潤鎬佹��鏌ュ拰鏄犲皠锛涚敤鎴锋巿鏉冩祴璇曞悗鍐嶈ˉ閽堝�规�у崗璁�鍥炲綊骞惰繍琛屼粨搴� `verify`锛屾病鏈夊畬鏁寸粨鏋滄椂鏄庣‘璇存槑鏈�瀹屾垚鍙戝竷楠屾敹锛屼笉淇�鏀归棬绂佹潵缁曡繃銆�

## Risks / Trade-offs

- 鏃у伐鍏蜂粠鐩存帴鍐欏叆鍙樹负棰勮�堬紝鏃у�㈡埛绔�闇�瑕佸�氫竴姝� Apply 鈫� 鎻愪緵鐗堟湰璇存槑銆佸悓鍚嶅吋瀹瑰叆鍙ｅ強鏈哄櫒鍙�璇昏縼绉绘寚寮曘��
- skill 鎸囧崡鍙�鑳戒笌宸ュ叿婕旇繘涓嶄竴鑷� 鈫� 閲囩敤鍚屾簮宓屽叆鍜屽悓鐗堟湰鍒嗗彂锛屾暀绋嬭�佹眰鍏堣�诲彇宸ュ叿娓呭崟锛岀�佹�㈡妸纭�缂栫爜妯℃澘鏈�鏂扮増鏈�褰撳父閲忋��
- 澶ф枃浠舵棤娉曞彧鐢ㄥ唴鑱� MCP 鈫� 澶嶇敤鏃㈡湁涓婁紶鍗忚��鍜屼骇鐗╁紩鐢�锛屾槑纭�鑳藉姏杈圭晫锛屼笉鎵╁ぇ娑堟伅缂撳啿鎴栧埗閫犻噸澶嶅壇鏈�銆�
- Agent 鍙�鑳芥妸鎺ㄦ祴鏍囩�炬垨鑷�璇勫綋浣滅湡瀹炴爣鍑� 鈫� 鎸囧�兼潵婧愭爣娉ㄣ�佽緭鍏ラ殧绂诲拰璇佹嵁寮曠敤锛屾部鐢ㄥ钩鍙拌瘎瀹¤韩浠藉瓧娈碉紝涓嶅亣绉颁汉宸ャ��
- 涓氬姟棰勬牎楠岃兘鍔涗笉榻� 鈫� 棰勮�堟爣娉ㄦ牎楠岀姸鎬侊紝Apply 浣跨敤 API 鍘熸湁鏍￠獙锛屼繚鐣欑粨鏋勫寲閿欒��銆�
- 缃戠粶缁撴灉鏈�鐭ュ拰杩涚▼閲嶅惎澶卞幓鍐呭瓨 Plan 鈫� 鎻愪緵鏌ヨ�㈡仮澶嶈矾寰勶紝閬垮厤鑷�鍔ㄩ噸澶嶅啓鍏ワ紝涓嶆壙璇轰笉瀛樺湪鐨勬寔涔呭箓绛変繚璇併��

## Migration Plan

1. 鐢ㄦ埛纭�璁ゆ湰 proposal銆佷袱浠� delta specs銆乨esign 涓� tasks 鍚庤繘鍏� apply銆�
2. 瀹炵幇 SDK 琛ラ綈銆丮CP 鎿嶄綔鏈哄埗銆乻kill 涓� resources锛屽啀鍚屾�ュ垎鍙戦厤缃�銆佹枃妗ｅ拰楠屾敹杩芥函銆�
3. 涓嶆搷浣滃綋鍓嶈繍琛岀殑涓氬姟鏁版嵁锛屼笉鑷�鍔ㄥ垱寤虹ず渚嬭祫婧愩�佷笉璋冪敤鐢ㄦ埛妯″瀷銆佷笉閲嶅缓 Docker 瀛樺偍銆�
4. 鍚庣画浣跨敤鐙�绔嬫祴璇曡祫婧愭牳瀵瑰畬鏁存祦绋嬶紱鍙�鏈夌粡鐢ㄦ埛鎺堟潈鎵嶈繍琛屾湁鍓�浣滅敤鐨勮瘯璺戙�佹祴璇曟垨鍙戝竷闂ㄧ�併��
5. 鍥炴粴鍙�鏇挎崲 skill/MCP 鐗堟湰锛涘凡鍒涘缓璧勬簮鍙婂巻鍙茬簿纭�鐗堟湰缁х画鐣欏湪骞冲彴銆傛棫鐗� MCP 鐨勫凡鐭� Plan 鏃佽矾浼氶殢鍥炴粴閲嶆柊鍑虹幇锛屽崌绾ц�存槑鏄庣‘鍒楀嚭銆�
