# Proposal

## Why

褰撳墠 `RegressionSchedule` 鍙�鑳介�氳繃 API 鎴� CLI 浣跨敤锛學eb 鐢ㄦ埛鏃犳硶鏌ョ湅銆佸垱寤恒�佺紪杈戙�佸仠鍚�鎴栫珛鍗宠Е鍙戠粦瀹� Benchmark Plan 鐨勫畾鏃朵换鍔★紱杩愯�岀粨鏋滅洰褰曚篃缂哄皯鎸夎瘎娴嬭�″垝绛涢�変笌绋冲畾鎺掑簭锛岄毦浠ュ畾浣嶆煇涓�璁″垝鐨勬墽琛岃�板綍鎴栨瘮杈冭川閲忋�佽�楁椂琛ㄧ幇銆�

## What Changes

- 鍦� Web 涓诲�艰埅澧炲姞鈥滃畾鏃朵换鍔♀�濈洰褰曚笌鍙充晶缂栬緫 Drawer锛屽�嶇敤鏃㈡湁 `RegressionSchedule`锛屾敮鎸佸垱寤恒�佺紪杈戙�佸惎鍋滀笌绔嬪嵆瑙﹀彂銆�
- 澧炲姞 `PUT /api/v1/regression-schedules/{scheduleId}`锛屾洿鏂板悕绉般�佸惎鍋溿�佸懆鏈熴�佹椂鍖恒�佷笅娆¤繍琛屾椂闂淬�侀�氱煡绛栫暐鍜屽箓绛夌獥鍙ｏ紱鍒涘缓鍚庣殑 `plan_id` 涓嶅彲淇�鏀广��
- 瀹氭椂浠诲姟浠呰〃杈惧凡鏈夌殑灏忔椂銆佹瘡鏃ャ�佹瘡鍛ㄥ懆鏈燂紱鍋滄��浠诲姟浣跨敤绂佺敤锛屼笉鏂板�炲垹闄ゆ帴鍙ｃ��
- 杩愯�岀粨鏋滅洰褰曞�炲姞璇勬祴璁″垝绛涢�夛紝鍖呭惈鈥滃叏閮ㄨ瘎娴嬭�″垝鈥濆拰鈥滄湭鍏宠仈璇勬祴璁″垝鈥濓紝骞舵樉绀鸿瘎娴嬭�″垝鍒楋紱鎼滅储鍚屾椂鍖归厤璁″垝鍚嶇О銆�
- 杩愯�岀粨鏋滅洰褰曞�炲姞鍒涘缓鏃堕棿銆佽繍琛岃�楁椂銆佹墽琛屾垚鍔熺巼鍜屽钩鍧囪皟鐢ㄨ�楁椂鎺掑簭锛涢粯璁ゅ垱寤烘椂闂存渶鏂板湪鍓嶏紝缂哄け鎺掑簭鍊兼渶鍚庯紝骞冲眬绋冲畾鍥為��鍒版渶鏂板垱寤烘椂闂村拰 ID銆�
- 鏇存柊鎸佺画鍥炲綊涓� Web 宸ヤ綔鍙拌�勬牸銆佸紑鍙戞枃妗ｃ�侀獙鏀剁櫥璁板拰娴忚�堝櫒鍥炲綊璇佹嵁銆�

### Non-goals

- 涓嶅疄鐜颁换鎰� Cron 琛ㄨ揪寮忋�佹棩鍘嗕緥澶栨垨璺ㄨ�″垝鎵归噺璋冨害銆�
- 涓嶅疄鐜伴�氱煡娓犻亾鎶曢�掞紱`notification_policy` 浠嶅彧鎺у埗鏃㈡湁鍥炲綊浜嬩欢绛栫暐銆�
- 涓嶅�炲姞瀹氭椂浠诲姟鍒犻櫎璇�涔夈�佽繍琛屽巻鍙蹭吉閫犳垨鈥滀笂娆¤繍琛屸�濆瓧娈点��
- 涓嶆敼鍙� Benchmark Plan 鎵ц�屻�丷un 鐢熸垚銆佸喅绛栨姤鍛婃垨鎸囨爣璁＄畻璇�涔夈��

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `continuous-regression`: 澧炲姞 Web 鍙�绠＄悊鐨勫畾鏃朵换鍔＄洰褰曘�佸畬鏁存洿鏂版帴鍙ｃ�佸惎鍋滃拰绔嬪嵆瑙﹀彂琛屼负銆�
- `web-evaluation-workbench`: 澧炲姞瀹氭椂浠诲姟瀵艰埅锛屼互鍙婅繍琛岀粨鏋滅殑璇勬祴璁″垝绛涢�夈�佽�″垝鍒楀拰纭�瀹氭�ф帓搴忋��

## Impact

- Go API锛歚apps/api/server/app.go`銆乣apps/api/server/selection.go`銆丄PI handler tests銆�
- Go persistence锛歚packages/core/store/postgres_selection.go`銆乣packages/core/store/memory_selection.go` 鍙婂叾娴嬭瘯銆�
- Contracts锛歚packages/contracts/openapi.yaml` 涓庣敓鎴愪骇鐗┿��
- Web锛氳矾鐢便�佸簲鐢ㄥ３銆乣apps/web/src/api.ts`銆乣apps/web/src/types.ts`銆佽繍琛岀粨鏋滈〉銆佹柊鐨勫畾鏃朵换鍔￠〉銆佸叡浜�鎺т欢涓� E2E銆�
- Documentation and acceptance锛歚docs/development/selection-platform.md`銆乣docs/development/web-workbench.md`銆乣acceptance/registry.yaml`銆乣acceptance/traceability.yaml`銆�
