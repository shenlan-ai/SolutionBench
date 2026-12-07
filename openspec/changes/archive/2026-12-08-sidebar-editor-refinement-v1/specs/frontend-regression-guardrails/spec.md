## MODIFIED Requirements

### Requirement: Visual redesign preserves interaction baselines

鍏ㄧ珯瑙嗚�夋敼鐗� SHALL 淇濈暀鐜版湁 HeroUI 鎺т欢銆佽〃鏍间紭鍏堢洰褰曘�佸彸渚� Drawer 璺�鐢便�佸弻璇�銆佺敤鎴锋暟鎹�鍘熸枃鍜屽搷搴斿紡鏃犳孩鍑哄熀绾裤�傚彸渚х紪杈戞娊灞� SHALL 棰濆�栦繚鎸佺粺涓�鐨勬爣棰�/璇存槑/姝ｆ枃/鍥哄畾鎿嶄綔鏍忕粨鏋勩�佹竻妤氱殑鍖哄潡鑺傚�忓拰楂樼骇鍐呭�规姌鍙犲叆鍙ｃ��

#### Scenario: Open and close a redesigned drawer

- **WHEN** 鐢ㄦ埛浠庝换涓�璧勬簮鐩�褰曟墦寮�璇︽儏鎴栧垱寤� Drawer
- **THEN** 璇︽儏 SHALL 浠嶅湪鍙充晶 Drawer 涓�娓叉煋
- **AND** 鍏抽棴 SHALL 杩斿洖瀵瑰簲鐩�褰� URL
- **AND** 鍏抽棴 chrome銆佹爣棰樸�佹�ｆ枃鍜屽簳閮ㄦ搷浣� SHALL 涓嶉噸鍙�

#### Scenario: Inspect an editor drawer

- **WHEN** 鐢ㄦ埛缂栬緫浠诲姟銆佹柟妗堛�佹ā鏉裤�佹暟鎹�闆嗘垨璁″垝
- **THEN** 澶撮儴 SHALL 璇存槑缂栬緫瀵硅薄鍜屼繚瀛樼粨鏋滐紝鍖哄潡 SHALL 浣跨敤缁熶竴闂磋窛鍜屽眰绾э紝澶嶆潅楂樼骇璁剧疆 SHALL 涓嶆姠鍗犻�栧睆
- **AND** 搴曢儴鍥哄畾鎿嶄綔 SHALL 鍦ㄦ�岄潰涓庣獎灞忓彲瑙佸苟淇濈暀閿�鐩樼劍鐐�

#### Scenario: Responsive visual evidence

- **WHEN** 瑙嗚�夊洖褰掑湪 1440銆�960銆�620銆�375 鎴� 320px 杩愯��
- **THEN** 椤甸潰鏍囬�樸�佷富瀛楁�点�佽〃鏍肩瓫閫夈�丏rawer 鍏抽棴鍖哄拰涓绘搷浣� SHALL 鍙�瑙佷笖鍙�杈�
- **AND** 620px 浠ヤ笅琛ㄦ牸 SHALL 闅愯棌娆¤�佸垪锛孌rawer SHALL 濉�婊″彲鐢ㄨ�嗗彛
- **AND** document scroll width SHALL 涓嶈秴杩� viewport width
