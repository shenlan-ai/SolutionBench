## ADDED Requirements

### Requirement: Compose 鏈嶅姟鍦ㄥ紩鎿庨噸鍚�鍚庢仮澶�
榛樿�� Compose 鐨勯暱椹绘湇鍔� SHALL 浣跨敤 `restart: unless-stopped`锛屽湪 Docker 寮曟搸閲嶅惎鍚庢仮澶嶅凡鏈夊�瑰櫒锛屽�嶇敤鍘熸湁鏁版嵁鍗凤紱鎵嬪姩鍋滄�㈢殑鏈嶅姟 SHALL 淇濇寔鍋滄��锛屼笉鏂板�為暅鍍忔垨鏁版嵁鍗峰壇鏈�銆�

#### Scenario: 鏃ュ父閲嶅惎 Docker
- **WHEN** 鐢ㄦ埛閲嶅惎姝ｅ湪杩愯�岀殑 Docker 寮曟搸
- **THEN** 涔嬪墠杩愯�岀殑 Compose 鏈嶅姟 SHALL 鑷�鍔ㄦ仮澶嶏紝渚濊禆灏辩华鍚庡仴搴锋��鏌ラ�氳繃锛屼笖涓嶈�佹眰閲嶆柊鍒涘缓鏁版嵁鍗枫��

#### Scenario: 鐢ㄦ埛涓诲姩鍋滄�㈠�瑰櫒鍓嶇��
- **WHEN** 鐢ㄦ埛涓轰娇鐢� Vite 涓诲姩鍋滄�� Compose web 鍚庨噸鍚� Docker
- **THEN** web 瀹瑰櫒 SHALL 淇濇寔鍋滄��锛岄伩鍏嶆姠鍗� Vite 浣跨敤鐨勭��鍙ｃ��
