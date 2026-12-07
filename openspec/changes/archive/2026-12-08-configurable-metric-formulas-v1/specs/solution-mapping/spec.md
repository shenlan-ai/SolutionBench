## ADDED Requirements

### Requirement: 瀹屾暣杈撳嚭鏄犲皠涓庡彲閫夊��
閫氱敤 HTTP銆丱penAI Compatible 涓庨殧绂� Python 妯℃澘鐨勬柊淇�璁� SHALL 鎻愪緵 output_mapping 瀵硅薄鍙傛暟浠ユ槧灏勫�氫釜杈撳嚭瀛楁�点�傛槧灏勮〃杈惧紡鏈�灏剧殑 optional SHALL 鍙�鍦ㄥ瓧娈电己澶辨垨涓� null 鏃剁渷鐣ヨ�ュ睘鎬э紝涓嶅～鍏呴浂锛屼篃涓嶆帺鐩栧叾浠栬浆鎹㈤敊璇�銆傛棫妯℃澘瀹氫箟涓庡疄渚� SHALL 淇濇寔涓嶅彉銆�

#### Scenario: 渚涘簲鍟嗘湭杩斿洖缂撳瓨 Token
- **WHEN** Task 灏� cached_tokens 澹版槑涓哄彲閫夛紝鏄犲皠璇ヨ矾寰勫苟杩藉姞 optional锛岃�屽搷搴旀湭鎻愪緵姝ゅ瓧娈�
- **THEN** 鏍囧噯杈撳嚭涓嶅寘鍚� cached_tokens锛屽叾浠栧瓧娈典粛琚�淇濈暀锛屾寚鏍囦娇鐢ㄩ厤缃�鐨勭己澶卞�肩瓥鐣�
