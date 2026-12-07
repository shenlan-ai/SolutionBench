## ADDED Requirements

### Requirement: Table content SHALL be centered

鎵�鏈夊墠绔�琛ㄦ牸 MUST 灏嗚〃澶村拰姣忎釜鍗曞厓鏍肩殑鍐呭�规按骞冲眳涓�锛屽寘鎷�璧勬簮琛ㄣ�佸彲缂栬緫瀛楁�靛垪琛ㄣ�佺粨鏋�/璇勫�¤〃銆佹暟鎹�闆嗛�勮�堣〃鍙婇�夋嫨銆佹嫋鍔ㄣ�佺紪杈戙�佸垹闄ょ瓑鍗曞厓鏍兼搷浣滄帶浠躲��

#### Scenario: Shared resource table

- **WHEN** a resource catalog renders its header and rows
- **THEN** every header and cell has centered text/content alignment

#### Scenario: Editable list controls

- **WHEN** an editable list renders fields with drag, edit, delete, and add-row controls
- **THEN** the controls and cell contents are centered while editors remain usable

#### Scenario: Native data tables

- **WHEN** result, review, or dataset preview tables render
- **THEN** their headers and cells are centered without causing viewport overflow

