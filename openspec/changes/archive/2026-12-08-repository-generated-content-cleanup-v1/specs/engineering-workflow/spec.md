## MODIFIED Requirements

### Requirement: 瑙勮寖涓庨獙鏀跺叿鏈夋潈濞佹潵婧�
Every user-requested repository change SHALL be proposed through OpenSpec before implementation, active criteria SHALL be versioned in the Acceptance Registry when externally visible behavior changes, and traceability SHALL reference only existing specifications and implementation paths.

#### Scenario: 琛屼负鍙樻洿鍏堜簬瀹炵幇
- **WHEN** a behavior-changing implementation is proposed
- **THEN** the corresponding OpenSpec change exists before implementation is accepted

#### Scenario: 淇�鏀瑰厛浜庡疄鐜�
- **WHEN** a user requests an implementation, configuration, UI, style, copy, or documentation change
- **THEN** a corresponding OpenSpec change SHALL exist or be updated before repository edits are made

#### Scenario: 鍓嶇��瑙嗚�変慨鏀逛篃杩涘叆 OpenSpec
- **WHEN** a request only changes frontend layout, visual style, component choice, responsive behavior, or language rendering
- **THEN** it SHALL still create or update an OpenSpec change and reference the frontend regression guardrails

#### Scenario: 楠屾敹寮曠敤瀹屾暣
- **WHEN** an active or proposed acceptance criterion is reviewed
- **THEN** its verification command, traceability entry, and specification references resolve to existing repository artifacts

#### Scenario: 娓呯悊鐢熸垚鍐呭�瑰悗淇濇寔寮曠敤瀹屾暣
- **WHEN** 鏈�娆′粨搴撴竻鐞嗙Щ闄ゆ棤寮曠敤鐨勪复鏃舵埅鍥俱�佸懡浠ゅ揩鐓у拰鍙�鍐嶇敓鎴愮紦瀛�
- **THEN** 褰撳墠瑙勬牸銆侀獙鏀惰拷婧�銆佸巻鍙茶瘉鎹�鍙婃渶鏂拌�捐�＄�� SHALL 淇濇寔瀛樺湪涓斿唴瀹逛竴鑷�
- **AND** 娓呯悊璁板綍 SHALL 鍖呭惈鍏蜂綋鍒犻櫎璺�寰勪笌楠岃瘉缁撴灉锛屽畬鏁� verify SHALL 鎴愬姛
