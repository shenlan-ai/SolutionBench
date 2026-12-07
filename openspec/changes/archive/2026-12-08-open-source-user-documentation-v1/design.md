## Context

褰撳墠瀹炵幇鐨勫叕寮�璧勬簮鏄� Dataset銆乀ask銆丼olutionTemplate銆丒valuationTemplate銆丼olution銆丅enchmarkPlan锛屽巻鍙� selection-demo 鍚�宸茬Щ闄ょ殑 Task metric_config锛屼笉鑳戒綔涓烘柊鐢ㄦ埛棣栭�夎矾寰勩��

## Goals / Non-Goals

鎻愪緵涓�鏂囧紑婧愭枃妗ｅ叆鍙ｃ�佸畨瑁�/鏃ュ父浣跨敤鏁欑▼銆佽础鐚�瑙勮寖鍜屾枃妗ｅ悓姝ヨ矗浠伙紱涓嶉噸鍐欏叏閮ㄥ巻鍙蹭笓棰橈紝涓嶅紩鍏ラ潤鎬佺珯鐐逛緷璧栵紝涓嶆壙璇烘湭鎵ц�岀殑妫�鏌ラ�氳繃锛屼笉淇�鏀圭ず渚嬬▼搴忚�屼负銆�

## Decisions

- Markdown 鏂囨。涓庝唬鐮佸悓浠擄細README 鎻愪緵鍏ュ彛锛宒ocs/README.md 鎸夎�昏�呬换鍔″�艰埅锛宒ocs/user-guide 鍜� docs/tutorials 鎵挎媴褰撳墠鐢ㄦ埛璺�寰勶紝docs/development 淇濈暀宸ョ▼涓撻�樸��
- 閫夋嫨宸叉湁涓夐�� CSV銆佸綋鍓嶅唴缃� Task 鍜屽垎绫讳笓鐢� SolutionTemplate锛涙暀绋嬫樉寮忛殧绂诲弬鑰冪瓟妗堬紝閬垮厤閫氱敤妯℃澘鎶婃暣琛岃緭鍏ュ彂閫佺粰妯″瀷銆�
- Compose 浣滀负瀹屾暣閮ㄧ讲鍏ュ彛锛沄ite 閰嶅悎 Compose 鍚庣��浣滀负鏈�鏂版簮鐮佽瘯鐢ㄨ矾寰勩�備緷璧栦娇鐢� versions.json 鍙婇攣鏂囦欢浣滀负鐗堟湰鏉ユ簮銆�
- 鏂囨。鍚屾�ラ�氳繃 AGENTS.md銆丆ONTRIBUTING.md銆乨ocs/development/documentation.md 鍜� PR 娓呭崟绾﹀畾锛屼笉鏂板�炶嚜鍔� CI 瑙勫垯銆傛棤鐢ㄦ埛鍙�瑙佸奖鍝嶆椂蹇呴』璇存槑鏃犻渶鏇存柊鍘熷洜銆�
- 涓嶆柊澧炴湭缁忕‘璁ょ殑绀惧尯鎵ф硶銆佹姭闇叉笭閬撴垨缁存姢鎵胯�猴紱闂�棰樻姤鍛婂拰璐＄尞鍏ュ彛浣跨敤浠撳簱鐜版湁 Issues/PR 鍔熻兘锛岃�稿彲璇侀摼鎺ョ幇鏈� LICENSE銆�

## Risks / Trade-offs

鐢ㄦ埛杩藉姞瑕佹眰闀挎湡澶勭悊鏈�鏈� Docker socket 鍚�鍔ㄥけ璐ャ�傚�圭収绋嬪簭璇佹槑 LocalAppData 鏅�閫氱洰褰曞瓨鍦� ERROR_CANT_ACCESS_FILE锛岃�� C:/Docker 鍜岀嫭绔嬬洰褰曢摼鎺ヨ矾寰勬�ｅ父銆傚師 Docker/run 璺�寰勫嵆浣挎敼涓洪摼鎺ヤ粛鍑虹幇 bind 鍦板潃鍗犵敤锛屾晠涓嶈兘灏嗚�ュ皾璇曡�′负淇�澶嶃�傜户缁�楠岃瘉浠呭�� Docker 鍚�鍔ㄨ繘绋嬫寚瀹� C:/Docker 涓嬬殑鐙�绔� LOCALAPPDATA锛屼繚鐣欏師 APPDATA 璁剧疆銆佺敤鎴峰叏灞�鐜�澧冨拰宸叉湁 C:/Docker/wsl 鏁版嵁浣嶇疆銆傝�ユ柟妗堜负鏈�鏈烘寔涔呰�勯伩锛屼笉瀹ｇО淇�澶嶄笂娓哥己闄凤紱涓嶈縼绉诲嚟璇佸唴瀹广�佹暟鎹�搴撱�佸嵎鎴栧叧闂�绯荤粺杩囨护椹卞姩锛岄獙鏀跺寘鍚�鍚�鍔ㄤ笌姝ｅ父閲嶅惎锛屽彧鏈夐�氳繃鍚庢墠鍥哄寲鍚�鍔ㄥ叆鍙ｃ��

澶栭儴妯″瀷闇�瑕佹湇鍔°�佺綉缁滃拰 Secret锛屾暀绋嬫槑纭�鍏跺墠鎻愶紱Docker 涓嶅彲鐢ㄦ椂鏄庣‘椤甸潰涓庢墽琛屾湇鍔＄殑瀹為檯鐘舵�併�傚巻鍙茶祫鏂欏彲鑳藉啿绐侊紝鍦ㄥ叆鍙ｆ爣璁颁紭鍏堢骇骞朵负宸茬煡鏃� Demo 娣诲姞鎻愮ず銆�

## 2026-10-18 鍚�鍔ㄥ叆鍙ｄ笌瀛樺偍琛ュ厖

鐢ㄦ埛瑕佹眰甯歌�佸惎鍔ㄦ柟寮忓噯纭�鍚�鍔ㄣ�佹暟鎹�浣嶄簬 C:\Docker 涓斾笉寮曞叆閲嶅�嶅瓨鍌ㄣ�傚厛楠岃瘉鏁翠釜 Docker 鐘舵�佺洰褰曠殑鐩�褰曢摼鎺ヨ兘鍚︽敮鎸� AF_UNIX锛岃嫢閫氳繃鍒欎紭鍏堢粺涓�搴曞眰璺�寰勪互瑕嗙洊鍘熺敓鍏ュ彛锛涗笉灏嗗け璐ョ殑 run 瀛愮洰褰曢摼鎺ユ柟妗堥噸鏂拌�′负鎴愬姛銆傜洰褰曡縼绉婚噰鐢ㄥ悓鍗风Щ鍔ㄤ笌閾炬帴锛屼笉澶嶅埗 VHDX銆備笉鏀瑰彉鍏ㄥ眬 LOCALAPPDATA锛屼笉淇�鏀� Docker 鍙�鎵ц�屾枃浠躲�傝嫢搴曞眰閾炬帴浠嶄笉鏀�鎸侊紝鍒欒�板綍瀹為檯鍙�瑕嗙洊鍏ュ彛鍜屽師鐢熷叆鍙ｉ檺鍒讹紝涓嶈兘鎵胯�哄叏閮ㄥ叆鍙ｅ凡淇�澶嶃�傚師鏈� Redis 淇�澶嶅墠鏂囦欢閲囩敤绉诲姩褰掓。鍒� C:\Docker锛屼笉鐢熸垚绗�浜屼唤鍓�鏈�銆�

琛ュ厖楠岃瘉锛氭暣涓�鐖剁洰褰� Junction 涓嬬殑 run 瀛愮洰褰� AF_UNIX 鍒涘缓銆佸叧闂�鍚庤�诲彇銆佹敼鍚嶃�佸垹闄ゅ潎閫氳繃銆備笅涓�姝ュ皢鏃� LocalAppData Docker 涓� docker-secrets-engine 鐘舵�佺洰褰曞悓鍗风Щ鍔ㄥ埌 C:\Docker\legacy-runtime锛堝悇涓�娆°�佷笉澶嶅埗锛夛紝灏嗗師璺�寰勯摼鎺ュ埌宸查獙璇佸彲鐢ㄧ殑 C:\Docker\desktop-local 涓嬪�瑰簲鐩�褰曪紝骞堕獙璇佸師鐢� exe 涓� CLI 鍐峰惎鍔�锛涘師杩愯�岃剼鏈�淇濈暀涓哄彲閫夎瘖鏂�鍏ュ彛銆傛�ゆ柟妗堣嫢閫氳繃鍙�瑕嗙洊缁ф壙鍘� LOCALAPPDATA 鐨勫叆鍙ｏ紝鏃犻渶鏀瑰啓瀹樻柟绋嬪簭鎴栧叏灞�鐜�澧冦��

鏈�缁堟湰鏈洪厤缃�锛欴ocker 涓� docker-secrets-engine 鍘熺敓鏍硅矾寰� Junction 鎴愬姛锛汣LI銆佺洿鎺� exe 鍜屽叕鍏卞紑濮嬭彍鍗曚緷娆″喎鍚�鍔ㄩ�氳繃銆傜敤鎴峰揩鎹锋柟寮忓凡鎭㈠�嶅畼鏂圭▼搴忥紝HKCU Run 鍛戒护淇濇寔瀹樻柟绋嬪簭锛屽師 AutoStart=false 涓嶅彉銆傞噸澶嶈緟鍔╄皟鐢ㄥ�嶇敤杩涚▼銆傛棫鐘舵�佺洰褰曞悓鍗风Щ鍔ㄨ�岄潪澶嶅埗锛汻edis 淇�澶嶅墠鏂囦欢绉诲姩鍒� C:\Docker\recovery\redis-aof锛屾簮鐩�褰曞凡涓嶅瓨鍦ㄣ�俈HDX 浠嶅彧鏈変袱涓�鍘熸枃浠讹紝闀垮害鏈�鍙樸��

鍘熺敓 restart 琛ラ獙鍙戠幇 Compose 鏈�閰嶇疆閲嶅惎绛栫暐锛孌ocker 鎭㈠�嶅悗鏈嶅姟淇濇寔 exited銆傛寜鐢ㄦ埛甯歌�佸惎鍔ㄥ噯纭�鎭㈠�嶇殑瑕佹眰锛屼负榛樿�� Compose 鍏�涓�闀块┗鏈嶅姟鏄惧紡璁剧疆 restart: unless-stopped锛屽�嶇敤鐜版湁鍗蜂笖灏婇噸鎵嬪姩鍋滄�㈢殑 web锛涢�氳繃鐪熷疄寮曟搸 restart 鏍稿�瑰悗鍙版湇鍔℃仮澶嶅強 Vite 绔�鍙ｄ笉琚�瀹瑰櫒 web 鎶㈠崰锛屼笉鏂板�為暅鍍�/鍗峰壇鏈�銆�

閲嶅惎楠屾敹瀹屾垚锛氫竷涓�鍚庡彴鏈嶅姟鍦ㄥ師鐢熷紩鎿� restart 鍚庤嚜鍔ㄦ仮澶嶅仴搴凤紱鎵嬪姩 docker stop web 鍚庡啀娆� restart锛寃eb 淇濇寔 exited锛孷ite 浠ｇ悊 tasks 杩斿洖 200銆傛柊绛栫暐鐢熸晥闇�瑕佹�ｅ父閲嶅缓瀹瑰櫒锛屽�瑰櫒 ID 鍙�鍙橈紝鎸佷箙鍖栧嵎缁х画澶嶇敤銆�

## 鐢ㄦ埛鎺堟潈鐨勫啑浣欏�囦唤娓呯悊

鐢ㄦ埛鏄庣‘瑕佹眰鍒犻櫎淇�澶嶄骇鐢熴�侀暱鏈熷崰鐢ㄧ┖闂寸殑澶氫綑澶囦唤銆傛湰杞�娓呭崟鍚� C:\Docker 涓� legacy-runtime銆乺ecovery銆乺untime銆乻ocket-probe銆乻tartup-check锛屼粨搴� .codex-artifacts 涓� socket-diagnostics 鍜屼簲涓� solutionbench-smoke 鐨� backups/offline 鐩�褰曪紝浠ュ強鏈�杞� sb-socket 鎺㈤拡銆傚凡鏍稿�规墍鏈夊�瑰櫒 bind mount锛屽潎涓嶅紩鐢ㄧ洰鏍囥�傛椿鍔� C:\Docker\wsl銆乨esktop-local銆佸叾鍏煎�� Junction銆丄PPDATA 璁剧疆鍜� worker Secret 涓嶅湪鍒犻櫎鑼冨洿銆傛棫 D 鐩� wsl.pre-migration-20261016 瀹炴祴涓嶅瓨鍦�锛屼笉璁″叆閲婃斁閲忋�傚垹闄ゅ墠閫愰」鏍稿�圭粷瀵硅矾寰勩�佺洰褰曢摼鎺ュ強瀛楄妭鏁帮紝閬囨湭鐭ョ洰褰曢摼鎺ユ嫆缁濋�掑綊鍒犻櫎锛涗笉杩愯�� docker prune锛屼笉瀵煎嚭鏂板�囦唤銆傚垹闄ゅ悗浠呭仛璺�寰勩�佺�佺洏韬�浠戒笌 HTTP 鍋ュ悍璇诲彇锛屼笉淇�鏀逛笟鍔℃暟鎹�銆�

娓呯悊鍓嶅彂鐜板洓涓� smoke backups/offline 鏍圭洰褰曚负 Junction锛屽疄闄呬綅浜� C:\Users\yaolan\.codex\project-artifact-storage\SolutionBench 涓嬪�瑰簲鍚屽悕鐩�褰曘�傚凡鏄惧紡瑙ｆ瀽鐪熷疄鐩�鏍囧苟灏嗗叾绾冲叆鏈�娆℃巿鏉冨�囦唤娓呭崟锛屼笉閫掑綊鍒犻櫎閾炬帴锛涚湡瀹炵洰鏍囧悇绾х埗鐩�褰曚笌鍐呴儴瀛愮洰褰曠粡妫�鏌ユ病鏈夌洰褰曢摼鎺ャ�傛壒閲忕洰褰曞垹闄よ��鑷�鍔ㄥ�℃壒鎷掔粷鍚庯紝鏀圭敤閫愪釜宸叉牳瀵圭殑鏅�閫氭枃浠惰矾寰勫垹闄わ紝涓嶈繘琛岄�掑綊鐩�褰曞垹闄ゃ��

娓呯悊瀹屾垚锛氬�囦唤鍜岃瘖鏂�鏂囦欢鍚堣�� 860,985,333 瀛楄妭锛堢害 861 MB锛夛紝鍔犻浂瀛楄妭鎺㈤拡涓庢棤鏁� Junction 鍧囧凡鍒犻櫎锛汣:\Docker 浠呬繚鐣� desktop-local 鍜� wsl锛屾椿鍔ㄥ吋瀹归摼鎺ュ拰涓氬姟鐩� File ID 涓嶅彉锛屼竷涓�鍚庡彴鏈嶅姟鍋ュ悍锛孉PI/Vite HTTP 妫�鏌ユ�ｅ父銆傛搷浣滅郴缁熺簿纭�绌洪棽绌洪棿澧為噺鏈�娴嬶紝涓嶅皢閫昏緫鏂囦欢瀛楄妭鏁拌〃杩颁负绮剧‘纾佺洏鍥炴敹閲忋��
