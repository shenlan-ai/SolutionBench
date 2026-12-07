## ADDED Requirements

### Requirement: Inline field lists preserve responsive editing

鍔ㄦ�佸瓧娈电紪杈� SHALL 澶嶇敤鍏变韩HeroUI涓夊垪鍒楄〃锛屼繚鐣欒��涔夋爣棰樸�侀棶鍙枫�侀敭鐩樼劍鐐瑰強鎸夐挳鍒嗘�ュ熀绾裤�傚�嶆潅鍊� SHALL 鍦ㄦ墍灞炶�屼笅鏂瑰叏瀹界紪杈戯紝SHALL NOT 鍥犲祵濂楀帇缂╄嚦涓嶅彲鎿嶄綔鐨勭獎鍒椼��

#### Scenario: Edit a nested list on a narrow viewport
- **WHEN** 涓�鑻辨枃鐣岄潰鍦�1440/960/620/375/320px缂栬緫闀垮悕绉般�佸�嶆潅瀵硅薄鍙婃暟缁�
- **THEN** 鍚嶇О銆佸�间笌鍒犻櫎 SHALL 鍙�璇诲彲杈撅紝鏃犻〉闈㈡í鍚戞孩鍑猴紱灏捐�屽拰閿�鐩樻柊澧� SHALL 鍙�鐢�
- **AND** JSON銆侀敊璇�鑱氱劍銆佸彇娑堛�佹帓搴忓拰reduced motion SHALL 淇濇寔鍙�鐢�
