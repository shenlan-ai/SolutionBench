## ADDED Requirements

### Requirement: Idempotency binds request identity
鍚屼竴骞傜瓑閿� SHALL 浠呭�嶇敤鐩稿悓璁″垝韬�浠界殑鎵ц�岋紱涓嶅悓璁″垝澶嶇敤 key SHALL 杩斿洖 conflict锛屼簨鍔″唴妫�鏌� SHALL 浣跨敤鐩稿悓瑙勫垯銆�
#### Scenario: Reuse key across plans
- **WHEN** Plan B 浣跨敤 Plan A 宸蹭娇鐢ㄧ殑 key
- **THEN** 绯荤粺 SHALL 杩斿洖 conflict锛屼笉杩斿洖 A 鐨勬墽琛�

### Requirement: Shared method capabilities
API 涓� Worker SHALL 鎸夋柟娉曚娇鐢ㄥ悓涓�鑳藉姏閰嶇疆锛涢儴缃叉墽琛屽櫒 SHALL 鍙�澹版槑瀹為檯鏀�鎸佺殑鏂规硶锛岀己灏戦厤缃� SHALL 淇濈暀鎵ц�屽墠涓嶅彲鐢ㄩ敊璇�銆�
#### Scenario: Enabled external method
- **WHEN** 宸查厤缃�鏀�鎸佺粦瀹氱殑鏂规硶鎵ц�屽櫒
- **THEN** API SHALL 鍏佽�歌皟搴︿笖 Worker SHALL 杩愯�岃�ユ柟娉�

