## ADDED Requirements

### Requirement: Unchanged revisions SHALL remain unavailable

宸叉湁璇勬祴妯℃澘杩涘叆缂栬緫鐘舵�佹椂锛岀郴缁� MUST 灏嗗綋鍓嶅彲缂栬緫閰嶇疆涓庡垵濮嬮厤缃�姣旇緝銆傝嫢浜岃�呮病鏈夊疄闄呭樊寮傦紝`淇濆瓨鏂扮増鏈琡 MUST disabled锛涗骇鐢熷疄闄呭樊寮傚悗 MUST enabled锛涙仮澶嶅埌鍒濆�嬮厤缃�鍚� MUST disabled again銆�

#### Scenario: Existing template opens clean

- **WHEN** a user opens an existing evaluation template and does not change any configuration
- **THEN** the `淇濆瓨鏂扮増鏈琡 action is disabled

#### Scenario: Change and revert configuration

- **WHEN** a user edits a configuration field and then restores its original value
- **THEN** the action becomes enabled after the edit and disabled after the restore

#### Scenario: Formatting does not create a semantic edit

- **WHEN** a user changes only JSON whitespace or object key ordering without changing configuration meaning
- **THEN** the action remains disabled

### Requirement: New template creation remains available

鏂板缓璇勬祴妯℃澘鏃讹紝绯荤粺 MUST 缁х画鏍规嵁蹇呭～瀛楁�垫牎楠屼繚瀛樻寜閽�锛涜�ヨ�勫垯涓嶅簲瑕佹眰涓嶅瓨鍦ㄧ殑鍒濆�嬬増鏈�宸�寮傘��

#### Scenario: New template required fields

- **WHEN** a user creates a new template and fills all required fields
- **THEN** the save action is enabled

