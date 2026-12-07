## ADDED Requirements

### Requirement: OpenAI 鍘熸枃杈撳叆妯℃澘淇�璁�

鍐呯疆 openai-compatible-chat SHALL 鎻愪緵鏂颁慨璁�锛屾毚闇� user_content_format 鐨� json/text 閫夐」锛涢粯璁� SHALL 涓� json锛宼ext SHALL 鍘熸牱浣跨敤 input_path 閫変腑鐨勫瓧绗︿覆銆傚凡鍙戝竷鏃фā鏉垮唴瀹逛笌 Hash SHALL 淇濇寔涓嶅彉銆�

#### Scenario: 妯℃澘鍙傛暟鍙戠幇涓庡疄渚嬪寲
- **WHEN** 鐢ㄦ埛璇诲彇鏂颁慨璁㈠苟閫夋嫨 text
- **THEN** 瑙ｆ瀽鍚庣殑鏂规�� SHALL 鍥哄寲 user_content_format銆佹ā鍨嬨�佺郴缁熸彁绀鸿瘝銆佸搷搴旀牸寮忎笌 Secret 寮曠敤
- **AND** 鍙傛暟鍊间笉鍦ㄩ�夐」涓� SHALL 鍦ㄥ疄渚嬪寲鏃惰��鎷掔粷

#### Scenario: 鍘嗗彶淇�璁�淇濇寔鍏煎��
- **WHEN** 鐢ㄦ埛璇诲彇鏃фā鏉夸慨璁㈡垨鏈�閫夋嫨 text
- **THEN** 鏃т慨璁㈠唴瀹� SHALL 淇濇寔涓嶅彉锛岄粯璁よ緭鍏� SHALL 浠嶆寜 JSON 搴忓垪鍖�
