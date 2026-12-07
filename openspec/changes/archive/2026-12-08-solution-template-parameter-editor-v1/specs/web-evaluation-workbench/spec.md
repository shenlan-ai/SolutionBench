## ADDED Requirements

### Requirement: Complete solution template parameter editing

Web SHALL 鍦ㄦ柟妗堟ā鏉垮垱寤哄拰缂栬緫鎶藉眽涓�鎻愪緵閫愬弬鏁扮紪杈戯紝鏀�鎸佸悕绉般�佺被鍨嬨�佸繀濉�銆佽�存槑銆侀粯璁ゅ�笺�侀珮绾у垎缁勫強鍏ㄩ儴鐜版湁绾︽潫锛屽苟鏀�鎸佸�炲垹銆佹帓搴忓強瀹屾暣 JSON 鍒囨崲銆俷ame SHALL 淇濇寔涓嶅彲缂栬緫鐨勭郴缁熼�栧弬鏁般��

#### Scenario: Edit a parameter and save a revision
- **WHEN** 鐢ㄦ埛淇�鏀规櫘閫氬弬鏁扮殑鍚嶇О銆佺被鍨嬨�佸繀濉�銆佽�存槑銆侀粯璁ゅ�兼垨閫傜敤绾︽潫鍚庝繚瀛�
- **THEN** 鎻愪氦鐨勬柊妯℃澘 SHALL 瀹屾暣鍖呭惈淇�鏀癸紝鏃х増鏈� SHALL 淇濇寔涓嶅彉
- **AND** 鍚堟硶 Manifest 鐨勫尮閰嶅崰浣嶇�� SHALL 闅忓弬鏁版敼鍚嶆洿鏂�

#### Scenario: Preserve invalid drafts and falsy defaults
- **WHEN** 榛樿�ゅ�间负 0銆乫alse銆佺┖涓层�佺┖鍒楄〃鎴栫┖瀵硅薄锛屾垨 JSON/鏁板瓧缂栬緫灏氭湭鏈夋晥
- **THEN** 鍚堟硶榛樿�ゅ�� SHALL 鎸夊師绫诲瀷淇濆瓨锛屾棤鏁堣崏绋� SHALL 闃绘��淇濆瓨骞朵繚鐣欒緭鍏�
- **AND** JSON 涓庤〃鍗曞垏鎹� SHALL NOT 闈欓粯娓呯┖鏈�鐭ュ瓧娈垫垨鏃犳晥婧愮爜

#### Scenario: Keep the name system field fixed
- **WHEN** 鐢ㄦ埛鎵撳紑鍒涘缓銆佺紪杈戞垨 JSON 妯″紡
- **THEN** name SHALL 浣嶄簬绗�涓�椤逛笖涓嶅彲缂栬緫銆佸垹闄ゆ垨绉诲姩锛汚PI 瑙勮寖鍖� SHALL 缁х画鐢熸晥

### Requirement: Increment default solution template revision

缂栬緫妯℃澘 SHALL 榛樿�ら�夋嫨閫掑�炰笖鏈�鍗犵敤鐨勭増鏈�锛屽苟鍏佽�哥敤鎴锋槑纭�濉�鍐欏叾浠栨柊鐗堟湰銆傚垱寤烘柟妗� SHALL 鏄庣‘閫夋嫨妯℃澘鐗堟湰銆�

#### Scenario: Revise a numeric version
- **WHEN** 缂栬緫鐗堟湰 2 涓� 3 鏈�鍗犵敤
- **THEN** 榛樿�ょ増鏈� SHALL 涓� 3锛屼繚瀛� SHALL 鍒涘缓鏂扮増鏈�
- **AND** 鐗堟湰 2 鐨勫畾涔夈�佸凡鏈夋柟妗堜笌璁″垝 SHALL 淇濇寔涓嶅彉骞朵粛鍙�閫夌敤

#### Scenario: Handle version collisions
- **WHEN** 鎺ㄥ�肩殑鏂扮増鏈�宸茶��鍚� ID 鍗犵敤
- **THEN** 榛樿�ょ増鏈� SHALL 缁х画閫掑�炶嚦鏈�鍗犵敤鍊�
- **AND** 鎵嬪姩鎻愪氦鍗犵敤鐗堟湰 SHALL 杩斿洖閿欒��骞朵繚鐣欒崏绋�
