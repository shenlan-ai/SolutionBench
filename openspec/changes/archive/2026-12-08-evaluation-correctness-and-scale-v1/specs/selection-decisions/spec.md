## ADDED Requirements

### Requirement: Evidence identity and missing objectives
绯荤粺 SHALL 鎸夋寚鏍囧悕銆佺増鏈�鍜屽垏鐗囩簿纭�鍖归厤绾︽潫璇佹嵁锛屾墽琛屾瘡鏉＄害鏉熺殑鏈�灏忔牱鏈�鏁帮紱姝т箟鎴栫己澶辫瘉鎹� SHALL 鏄惧紡涓嶅彲鐢�锛岀己澶辩洰鏍� SHALL 涓嶈��褰撴垚闆跺弬涓庢帹鑽愩��
#### Scenario: Slice fails despite global success
- **WHEN** 鎸囧畾鍒囩墖鏈�杈炬爣鑰屽叏灞�杈炬爣
- **THEN** 鍊欓�� SHALL 鏈�閫氳繃璇ュ垏鐗囩害鏉�
#### Scenario: Missing or ambiguous objective
- **WHEN** 鐩�鏍囩己澶辨垨鏈�鎸囧畾鐗堟湰涓斿瓨鍦ㄥ�氫釜鐗堟湰
- **THEN** 鍊欓�� SHALL 璁板綍鍘熷洜骞朵笉鍙備笌鎺ㄨ崘

### Requirement: Metric-aware confidence intervals
鎶ュ憡鍜屽喅绛� SHALL 浣跨敤涓庤仛鍚堟寚鏍囩浉鍚岀殑缁熻�″彛寰勶紱涓嶆敮鎸佺殑缁熻�￠噺 SHALL 鏄庣‘涓嶅彲鐢ㄣ��
#### Scenario: Ratio metrics use paired contributions
- **WHEN** WER 鎴� CER 鐨� Case 闀垮害涓嶅悓
- **THEN** 鍖洪棿 SHALL 閲嶉噰鏍锋垚瀵圭殑閿欒��鏁颁笌鍙傝�冮暱搴﹀悗璁＄畻姣旂巼锛屼笉鑳借�＄畻閿欒��鏁板潎鍊肩殑鍖洪棿

