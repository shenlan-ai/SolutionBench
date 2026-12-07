# Design

## Context

瑙� proposal.md銆俙http.config.auth` 宸叉槑纭�绉婚櫎锛孒TTP 浠嶄负鍗曟�″悓姝ヨ�锋眰銆侾ython Provider 宸查�氳繃 Unix gRPC 璋冪敤 `network_mode: none` 瀹瑰櫒锛沇orker 鍜� Runner 鍏变韩 `/run/solutionbench`銆傜幇鏈夐厤缃�涓庡崗璁�鍙�鎼哄甫闈炴寔涔呭寲鎵ц�屼笂涓嬫枃锛屾棤闇� SQL 鎴� Protobuf 杩佺Щ銆�

## Goals / Non-Goals

**Goals:** 鍦ㄧ幇鏈� Python Provider 涓婂�炲姞鍙�澶嶇敤鏈嶅姟閫傞厤绾﹀畾锛岄�氳繃 stdlib 瀹屾垚闃块噷浜� ACS3 绛惧悕锛屽苟鍏佽�稿叾浠栧崗璁�浠ｇ爜浣跨敤鍚屼竴鍙楁帶 HTTP 閫氶亾銆�

**Non-Goals:** 閫氱敤 SDK 鑷�鍔ㄥ吋瀹瑰眰銆佷换鎰� TCP銆佺洿鎺ヤ簰鑱旂綉璁块棶銆佸湪绾� pip 瀹夎�呫�佽法娆� Token 缂撳瓨銆係DK 闇�棰勮�呭苟鏀�鎸佽嚜瀹氫箟 transport锛涙湰娆￠樋閲屼簯绀轰緥浣跨敤鍏�寮� ACS3 鍗忚��鍜屾爣鍑嗗簱锛岄伩鍏嶆柊澧炰緷璧栥��

## Decisions

1. 缁熶竴鍒般�岄殧绂� Python 浠ｇ爜銆峘python-code@2`锛屽簳灞� Provider 浠嶄负 `python-code`锛屼繚鐣欏唴閮� `manifest.config.execution_mode=service-adapter` 浠ュ吋瀹瑰凡鍙戝竷鎵ц�屽櫒銆傚弬鏁颁负 `code`銆乣options`銆乣secrets`銆乣input_path`銆乣response_path`銆乣output_field`銆乣allow_network`銆乣max_requests` 鍙婅秴鏃�/鍐呭瓨/CPU銆傜綉缁滃垪琛ㄩ粯璁ょ┖锛岃〃绀烘嫆缁濇墍鏈夌綉缁滐紱Secret 榛樿�ょ┖銆傚厑璁� `run(input) -> dict` 鍜� `run(input, context)`锛屽悗鑰呭彲杩斿洖 dict 鎴� context.result锛涘叆鍙ｆ寜绛惧悕缁戝畾閫夋嫨锛岀敤鎴蜂唬鐮佺殑 TypeError 涓嶈Е鍙戠��浜屾�¤皟鐢ㄣ�傜函 dict 鍚屾椂浣滀负鏍囧噯鍜屽師濮嬭緭鍑恒�備繚鎸� `python-code@1` 鍘熷畾涔夈�傛嫆缁濋潪 grpc/unix 妯″紡鍜岄潪绌哄湪绾� dependencies銆�
2. 姣忔�� Go Provider 鎵ц�屽垱寤洪殢鏈� Unix socket 鍜岄殢鏈� bearer token锛屼綅缃�鍦ㄧ幇鏈夊叡浜� socket 鐩�褰曘�傚彧閫氳繃涓存椂 `configuration_json.adapter` 浜ょ粰璇ユ�� Python 瀛愯繘绋嬶紱涓嶅啓閰嶇疆銆佺幆澧冦�佺�佺洏鎴� gRPC 鏃ュ織銆傛墽琛岀粨鏉熷叧闂� listener銆佽繛鎺ュ拰 socket銆傛墍鏈� Secret 鍦ㄥ惎鍔ㄦ墽琛屽墠鐢� Worker Resolver 璇诲彇鑷冲唴瀛橈紝浠ｇ悊鍙�鎺ュ彈宸插０鏄庡埆鍚嶃��
3. Python `context` 鎻愪緵 `options`銆乣secret(alias)`銆乣http(method,url,headers,body)`銆乣result(output,raw_output,...)`銆侶TTP body 浣跨敤 base64 绌胯繃鏈�鍦颁唬鐞嗭紝鏀�鎸� JSON 鍜屼簩杩涘埗銆傝繑鍥炲�硅薄鎻愪緵 status銆乭eaders銆乥ody 鍜� json()锛涗唬鐮佽嚜琛屽喅瀹氫笟鍔″け璐ュ拰杞�璇�銆傚崟娆� HTTP 鏈�澶ц�锋眰/鍝嶅簲 8 MiB锛屽崟娆℃墽琛岃�锋眰棰勭畻 1鈥�100锛岄粯璁� 10锛屽彈鏁翠綋瓒呮椂鎺у埗锛屼笉闅愬紡閲嶈瘯銆�
4. 浠ｇ悊浠呭厑璁告樉寮忓０鏄庣殑绮剧‘鍩熷悕銆丠TTPS銆佸叕寮� IP锛岀�佺敤绯荤粺 Proxy銆丠TTP 閲嶅畾鍚戝拰鑷�鍔ㄩ噸璇曪紱姣忔�℃嫧鍙烽噸鏂拌В鏋愬苟閫愪竴妫�鏌� IP锛屽啀鐩存帴鎷ㄥ彿宸叉��鏌� IP锛孴LS ServerName 浠嶄娇鐢ㄥ師鍩熷悕銆傛嫆缁� URL userinfo銆侀潪 443 绔�鍙ｅ拰 Host 瑕嗙洊锛岄檷浣庡嚟璇侀敊鍙戦�庨櫓銆傜┖鍒楄〃鍜屾湭澹版槑鍩熷悕鍧囨嫆缁濄�備娇鐢� Go 鐨勭綉缁滄帶鍒惰�岄潪 Python monkeypatch锛屼繚鐣欏�瑰櫒缃戠粶闅旂�汇��
5. Go 鍦ㄦ墍鏈夊嚭鍙ｇ粺涓�閫掑綊鑴辨晱宸茬煡 Secret 鍊煎強鏁忔劅閿�銆丳ython 閫傞厤閿欒��浠呰繑鍥炲畨鍏ㄩ敊璇�淇℃伅銆俙execution.Result.MappingOutput` 鎸囧悜鏍囧噯杈撳嚭锛屼娇 Worker Mapping 涓嶈��鐢ㄥ師濮嬪搷搴斻�俻rovider_request_id銆乽sage銆乧ost 鍧囦负鍙�閫夛紱鐜�澧� Hash 鍖呭惈浠ｇ爜銆侀厤缃�涓庤繍琛岀幆澧冩寚绾逛絾涓嶅寘鍚� Secret 鏄庢枃鎴栬兘鍔� token銆�
6. 澶嶇敤 Compose 鏈嶅姟锛屾柊澧炲彲閰嶇疆鍙�璇� Secret 鐩�褰曟寕杞斤紝榛樿�ょ洰褰曚负绌恒�佷笉鍖呭惈鍑�璇併�傚疄闄呮湰鏈� Secret 浣嶄簬 `C:/Docker/solutionbench/secrets`锛屽彧鎸傝浇 Worker锛涘浘鐗囧拰缁撴灉鍦ㄥ凡鏈� C:/Docker 璇勬祴鐩�褰曪紱涓嶅垱寤哄�囦唤銆�

鑰冭檻鐨勬浛浠ｆ柟妗堬細缁� HTTP 鎭㈠�� auth 閰嶇疆浼氬弽澶嶆墿鍏呭巶鍟嗗垎鏀�锛涘紑鏀� Python 鐩磋繛浼氬墛寮卞煙鍚嶅拰 SSRF 鎺у埗锛涗负鍚勫巶鍟嗗缓绔嬫ā鏉块�犳垚鐩�褰曡啫鑳�锛涙柊寤哄伐浣滄祦 DSL 澧炲姞缁存姢闈�銆傞噰鐢ㄤ唬鐮侀�傞厤鍔犵粺涓�鑳藉姏浠ｇ悊銆�

浠ｇ悊鏄惧紡鍙�鍚�鐢� HTTP/1.1 涓旀瘡娆″缓绔嬫柊杩炴帴锛岄伩鍏� HTTP/2 鐨勯�忔槑璇锋眰閲嶅彂锛涚簿纭�娆℃暟棰勭畻涓嶅緱琚�搴曞眰 transport 閲嶈瘯缁曡繃銆備笉鏀�鎸佷粎鎺ュ彈 HTTP/2 鐨勬湇鍔°��

## Risks / Trade-offs

- [鑷�鎵樼�′唬鐮佸彲涓诲姩娉勬紡鍏惰幏鍑嗗嚟璇乚 鈫� 浠呭０鏄庡繀瑕佸嚟璇佸拰绮剧‘鍩熷悕锛屼唬鐮侀渶瑕佷俊浠伙紱鑴辨晱鏃犳硶闃绘��浠绘剰缂栫爜娉勬紡锛屼笉瀹ｇО鎭舵剰浠ｇ爜瀹夊叏娌欑�便��
- [SDK 榛樿�ょ綉缁滀笉鍙�鐢╙ 鈫� 鏄庣‘浣跨敤 context HTTP 鎴栫紪鍐� SDK transport 閫傞厤锛涙湰渚嬩粎鏍囧噯搴撱��
- [绉佺綉鏈嶅姟鎺ュ叆闄愬埗] 鈫� 姝ょ増鏈嶅姟閫傞厤浠呭叕寮� HTTPS锛涘凡鏈夐�氱敤 HTTP 缁х画鎵挎媴鍙楁樉寮忕瓥鐣ユ帶鍒剁殑绉佺綉鍚屾�ヨ皟鐢ㄣ��
- [浜旈�樿瘎娴嬩笉瓒充互閫夊瀷] 鈫� 鏄庣‘鍙傝�冧负 Agent 瑙嗚�夎浆褰曪紝鍙�鎶ュ憡鍔熻兘璇曡窇锛屼繚鐣欓�愰�樺樊寮傚拰鏈�鐭ヨ垂鐢ㄣ��

## Migration Plan

鍏堝彂甯冨吋瀹规棫鍏ュ彛鐨� Worker/Runner锛屽啀鍙戝竷 `python-code@2` 鐨� API銆傛棤闇�鏁版嵁杩佺Щ銆傞粯璁� Python revision 涓� @2锛孈1 缁х画鏄惧紡鍙�璇汇�俙service-adapter@1` 浠庡叕寮�鐩�褰曠Щ鍑猴紝浣嗛�氳繃鍘嗗彶 lookup 淇濇寔鍘熷畾涔夊拰 content_hash锛岃祫婧愮敓鍛藉懆鏈熶粛璇嗗埆鍏跺唴缃�韬�浠姐�傛棦鏈夊垹闄ゆ爣璁扮户缁�鐢熸晥锛屽凡鍒犻櫎妯℃澘鐨� HTTP 璇诲彇浠嶈繑鍥� 410锛屼笉鍊熷吋瀹硅�诲彇鎭㈠�嶈祫婧愩�傛棦鏈� Solution銆丳lan 鍜屾姤鍛婁笉淇�鏀规潵婧愬紩鐢�锛屼篃涓嶈嚜鍔ㄩ噸璺戙�傞�氳繃鍚屼竴 Compose 閲嶅缓鍙楀奖鍝嶆湇鍔★紝淇濈暀宸叉湁鏁版嵁鍗峰拰 Secret override銆�

## Design Revision

鏈�鍒濆疄鐜伴噰鐢ㄧ嫭绔� `service-adapter@1` 骞跺畬鎴愪簲棰樿瘯璺戙�傜敤鎴烽殢鍚庤�佹眰鈥滅敤闅旂�籶ython浠ｇ爜浣滀负妯℃澘鈥︹�︽敼鎴愯繖鏍封�濓紝鍥犳�ゆ湰璁捐�″彇浠ｇ嫭绔嬫ā鏉跨洰褰曠殑鍐冲畾锛岀粺涓�涓� `python-code@2`銆傜増鏈�鍗囩骇淇濈暀宸插彂甯� @1 鐨勫叆鍙ｄ笌 Hash锛涙湇鍔℃帴鍏ラ�氳繃鍚屼竴妯℃澘鐨勪唬鐮併�侀�夐」鍜岃兘鍔涘弬鏁板畬鎴愩�傚悓姝ヨˉ鍏� D095锛屾槑纭�鏇夸唬 D094 鐨勭嫭绔嬫ā鏉挎潯娆俱�傚巻鍙茶瘯璺戣瘉鎹�涓嶆敼鍐欍��
