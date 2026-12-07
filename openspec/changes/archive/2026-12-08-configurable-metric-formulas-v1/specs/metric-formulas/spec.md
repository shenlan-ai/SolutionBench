## ADDED Requirements

### Requirement: 鍙楅檺瀛楁�靛叕寮�
绯荤粺 SHALL 鏀�鎸佺増鏈�鍥哄畾鐨勫叕寮忥紝缁戝畾 input銆乤nswer銆乷utput銆乺ecord銆乸arams 涓�鐨勫瓧娈点�俽ecord SHALL 鍙�鍏�寮�鎵ц�岃�楁椂銆佹帓闃熻�楁椂銆佹�昏�楁椂銆佺姸鎬併�侀敊璇�绫诲瀷銆侀敊璇�娑堟伅涓庤秴鏃躲�俆oken 涓庤垂鐢� SHALL 閫氳繃浠诲姟杈撳嚭璇诲彇銆傞潪娉曡矾寰勩�佸嚱鏁颁笌瓒呴檺杈撳叆 SHALL 琚�鎷掔粷銆�

#### Scenario: 浣跨敤杈撳嚭璁＄畻璐圭敤
- **WHEN** 鐢ㄦ埛缁戝畾 output.total_tokens 骞堕厤缃�涔樹互鍗曚环鐨勫叕寮�
- **THEN** 璁＄畻浣跨敤璇ヨ緭鍑哄�硷紝缂哄け鏃舵墽琛屾樉寮� missing 绛栫暐鑰屼笉榛樿�よˉ闆�

### Requirement: 鍗曚緥璁＄畻涓庤仛鍚堝垎绂�
绯荤粺 SHALL 鏀�鎸� mean銆乻um銆乧ount銆乺ate銆乸ercentile銆乺atio-of-sums 鍙婂垎绫诲畯鑱氬悎锛岃�板綍鏈夋晥鍏�寮忋�佹牱鏈�瑕嗙洊鍜岃�＄畻閿欒��銆傞�勮�� SHALL 浣跨敤鍚屼竴鎵ц�屽櫒涓斾笉璋冪敤鏂规�堟湇鍔°��

#### Scenario: OCR 閿欒��鐜�
- **WHEN** 涓や釜鏍锋湰閿欒��鏁板垎鍒�涓� 1 鍜� 2锛屽弬鑰冮暱搴﹀垎鍒�涓� 2 鍜� 10
- **THEN** ratio-of-sums 寰楀埌 3/12 鑰岄潪涓や釜閿欒��鐜囩殑骞冲潎鍊�

#### Scenario: 缂哄け鍊�
- **WHEN** 蹇呴渶瀛楁�典笉瀛樺湪涓旂瓥鐣ヤ负 skip
- **THEN** 璇ユ牱鏈�涓嶈繘鍏ヨ仛鍚堝垎姣嶅苟鍦ㄨ�嗙洊淇℃伅涓�璁板綍鍘熷洜
