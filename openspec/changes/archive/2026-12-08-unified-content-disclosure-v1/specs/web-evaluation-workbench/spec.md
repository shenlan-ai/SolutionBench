## ADDED Requirements

### Requirement: Shared content disclosure preserves editing

璧勬簮鏍囪瘑銆侀厤缃�銆佸弬鏁扮害鏉熴�丣SON銆佹柟娉�/鎸囨爣銆佺粨鏋滆�＄畻鏄庣粏鍙婂瓧娈佃�︽儏 SHALL 浣跨敤缁熶竴鍐呭�规姌鍙犳柟寮忥紝骞朵繚鐣欏師鏈夐粯璁ゅ紑鍏炽�佺嫭绔嬪睍寮�涓庤崏绋裤��

#### Scenario: Close and reopen an edited section
- **WHEN** 鐢ㄦ埛淇�鏀硅緭鍏ュ苟鎶樺彔鍚庨噸鏂板睍寮�
- **THEN** 杈撳叆銆丣SON鍘熸枃銆佸叕寮忔牱渚嬩笌椤哄簭 SHALL 淇濇寔锛屽彇娑堢紪杈� SHALL 闆跺啓鍏�

#### Scenario: Locate a hidden validation error
- **WHEN** 鐢ㄦ埛鏀惰捣鍚�鏃犳晥杈撳叆鐨勫唴瀹癸紝鎴栦繚瀛�/鍒囨�ュ彂鐜伴殣钘忛敊璇�
- **THEN** 閿欒�� SHALL 淇濈暀涓斿彲瑙侊紝鐩稿叧闃舵�靛強鎶樺彔绁栧厛 SHALL 灞曞紑骞跺厑璁歌仛鐒︿慨姝ｏ紱SHALL NOT 鎻愪氦鏃ф湁鏁堝��

#### Scenario: Preserve default grouping
- **WHEN** 鎵撳紑鍘熼粯璁ゅ叧闂�鐨勯珮绾х粍鎴栭粯璁ゅ睍寮�鐨勫瓧娈电粍
- **THEN** 榛樿�ょ瓥鐣� SHALL 淇濇寔锛岀敤鎴锋樉寮忔姌鍙犵姸鎬� SHALL 涓嶈��鏅�閫氶噸娓叉煋閲嶇疆
