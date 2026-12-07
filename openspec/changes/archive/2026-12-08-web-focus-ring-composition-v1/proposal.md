# Proposal

## Why

澶嶅悎鎼滅储妗嗗湪鑾峰緱鐒︾偣鏃讹紝澶栧眰 `SearchField.Group`銆佸唴閮ㄦ枃鏈�杈撳叆鍜屾竻闄ゆ寜閽�鍙�鑳藉悓鏃跺尮閰嶅叏灞� `:focus-visible` / `input:focus` 瑙勫垯锛屼骇鐢熶竴濂楀�栧眰鍦嗚�掔劍鐐圭幆鍜屽唴閮ㄧ煩褰㈣疆寤撱�傝疆寤撹��瀹瑰櫒瑁佸垏鍚庤〃鐜颁负钃濊壊绔栫嚎锛岀敤鎴蜂細璇�璁や负鎺т欢鍑虹幇棰濆�栬竟妗嗘垨閫変腑鎬併��

## What Changes

- 缁熶竴澶嶅悎鎺т欢鐨勭劍鐐硅矗浠伙細`LibrarySearchField` 鍜� `LibrarySelect` 鍙�鍦ㄦ渶澶栧眰鍙�瑙佹帶浠惰竟鐣岀粯鍒剁劍鐐圭幆銆�
- 鍙栨秷鎼滅储杈撳叆妗嗗唴閮ㄥ厓绱犮�佹悳绱㈠浘鏍囧拰 Select 鍊煎唴閮ㄧ殑鐙�绔� outline銆乥order 鍜� focus box-shadow銆�
- 娓呴櫎鎸夐挳涓嶅啀缁樺埗绗�浜屽�楃煩褰㈣疆寤擄紱閿�鐩樼劍鐐圭敱澶栧眰鎼滅储妗嗙殑鍗曚竴鐒︾偣鐜�琛ㄨ揪銆�
- 澧炲姞榧犳爣鐐瑰嚮銆侀敭鐩� Tab 鍜屾竻闄ゆ寜閽�鑱氱劍鐨勮法椤甸潰鍥炲綊娴嬭瘯锛岄樆姝㈠祵濂楃劍鐐圭嚎鍐嶆�″嚭鐜般��

## Capabilities

### Modified Capabilities

- `frontend-regression-guardrails`: 鏂板�炲�嶅悎鎺т欢鍗曚竴鐒︾偣鐜�鍜屽唴閮ㄧ劍鐐硅疆寤撴竻鐞嗙害鏉熴��
- `frontend-visual-system`: 鏄庣‘鍏变韩 SearchField銆丼elect 鍜屾寜閽�鐨勭劍鐐瑰眰绾с��

## Impact

涓昏�佸奖鍝� `apps/web/src/theme.css`銆乣apps/web/e2e/workspace.spec.ts`銆乣scripts/check-web-design-system.mjs`銆乣docs/development/web-workbench.md` 鍜� `docs/design/frontend-visual-system.md`锛涗笉鏀瑰彉鎼滅储銆佺瓫閫夈�佹竻闄ゆ垨閿�鐩樻搷浣滆�屼负銆�
