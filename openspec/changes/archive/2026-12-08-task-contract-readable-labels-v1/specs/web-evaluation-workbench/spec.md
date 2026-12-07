## ADDED Requirements

### Requirement: Readable task reference and attachment schema labels

浠诲姟璇︽儏銆佸垱寤轰笌缂栬緫 SHALL 灏嗗弬鑰� Schema 鏄剧ず涓衡�滃弬鑰冭緭鍑虹粨鏋勨�濓紝灏嗚祫浜� Schema 鏄剧ず涓衡�滆祫婧愰檮浠剁粨鏋勨�濓紱鑻辨枃 SHALL 鍒嗗埆鏄剧ず鈥淩eference output schema鈥濆拰鈥淎ttachment schema鈥濄�傝�存槑 SHALL 鍖哄垎缁撴瀯瀹氫箟鍜屽疄闄呮牱鏈�鏁版嵁锛屽苟涓惧嚭鏍囧噯绛旀�堝拰濯掍綋闄勪欢绀轰緥銆傚悕绉拌皟鏁� SHALL 淇濈暀鐜版湁浠诲姟瀛楁�典笌瀹屾暣 JSON 缂栬緫鍏煎�规�с��

#### Scenario: 闃呰�讳换鍔¤�︽儏
- **WHEN** 鐢ㄦ埛鎵撳紑浠诲姟鐨勬暟鎹�濂戠害
- **THEN** 涓や釜缁撴瀯 SHALL 浣跨敤娓呮櫚鍚嶇О锛屽苟璇存槑鍙傝�冭緭鍑虹敤浜庤瘎娴嬪�圭収銆佽祫婧愰檮浠跺寘鎷�鍥剧墖涓庨煶棰�

#### Scenario: 鍒涘缓鎴栫紪杈戜换鍔�
- **WHEN** 鐢ㄦ埛浣跨敤瀛楁�佃〃鍗曟垨瀹屾暣 JSON 缂栬緫浠诲姟
- **THEN** 瀛楁�佃〃鍗� SHALL 浣跨敤鐩稿悓鍚嶇О鍜岀敤閫旇�存槑锛屽畬鏁� JSON SHALL 缁х画淇濈暀 `reference_schema`銆乣asset_schema` 鍜屽師鏈夊祵濂楃害鏉�

#### Scenario: 鍒囨崲璇�瑷�涓庢墜鏈洪槄璇�
- **WHEN** 鐢ㄦ埛鍒囨崲涓�鑻辨枃鎴栧湪鎵嬫満瀹藉害闃呰�讳换鍔�
- **THEN** 鏍囬�樺拰璇存槑 SHALL 浣跨敤褰撳墠璇�瑷�涓斾笉閫犳垚椤甸潰妯�鍚戞孩鍑�
