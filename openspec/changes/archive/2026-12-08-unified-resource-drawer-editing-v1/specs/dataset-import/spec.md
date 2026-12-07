## ADDED Requirements

### Requirement: Preserve version numbering after scoped maintenance

鏁版嵁瀵煎叆纭�璁� SHALL 鍦ㄥ凡鏈夐潪杩炵画 DatasetVersion 缂栧彿鏃讹紝浣跨敤褰撳墠鏈�澶х増鏈�鍙峰姞涓�鐢熸垚鏂扮増鏈�锛涚┖鏁版嵁闆� SHALL 浠� 1 寮�濮嬨��

#### Scenario: Import after removing an unused earlier version
- **WHEN** 鏁版嵁闆嗕粎淇濈暀鐗堟湰 2锛岀敤鎴风‘璁や竴娆℃柊瀵煎叆
- **THEN** 鏂� DatasetVersion SHALL 浣跨敤鐗堟湰 3
- **AND** 鍘熺増鏈� 2 鐨勮韩浠姐�丆ase 鍜屽唴瀹� SHALL 淇濇寔涓嶅彉
