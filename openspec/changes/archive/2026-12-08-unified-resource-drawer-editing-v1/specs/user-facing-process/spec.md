## ADDED Requirements

### Requirement: Editable dataset metadata
Dataset SHALL 鍏佽�哥紪杈� name 涓� description锛屾洿鏂� SHALL 淇濇寔绋冲畾韬�浠藉拰鎵�鏈変笉鍙�鍙� DatasetVersion 涓嶅彉銆�

#### Scenario: Update dataset metadata
- **WHEN** 鐢ㄦ埛鎻愪氦鏈夋晥鍚嶇О涓庤�存槑
- **THEN** 绯荤粺 SHALL 骞傜瓑淇濆瓨骞惰繑鍥炲悓 ID Dataset锛岀増鏈�銆丆ase 涓庡唴瀹� Hash SHALL 涓嶅彉

#### Scenario: Reject invalid metadata
- **WHEN** 鍚嶇О涓虹┖鎴栬祫婧愪笉瀛樺湪
- **THEN** 绯荤粺 SHALL 鎷掔粷涓斾笉淇�鏀瑰叾浠栬祫婧�

#### Scenario: Change dataset content
- **WHEN** 鐢ㄦ埛闇�瑕佷慨鏀规暟鎹�鍐呭��
- **THEN** 绯荤粺 SHALL 閫氳繃瀵煎叆纭�璁や骇鐢熸柊鐨勪笉鍙�鍙� DatasetVersion锛屼笉瑕嗙洊鏃х増鏈�
