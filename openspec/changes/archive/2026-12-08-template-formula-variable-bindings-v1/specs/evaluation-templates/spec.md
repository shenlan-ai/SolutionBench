## ADDED Requirements

### Requirement: Template owned formula variables

妯℃澘 SHALL 瀹氫箟鎸囨爣鍏�寮忋�佸紓甯哥瓥鐣ュ強鍏�寮忓彉閲忥紝鍙橀噺鍚� SHALL 鍞�涓�涓斾负鏈夋晥鏍囪瘑绗︺�傚叕寮� SHALL 鍙�寮曠敤宸插０鏄庡彉閲忥紱妯℃澘鍙橀噺 SHALL 涓嶇粦瀹氬叿浣� Task 鐨勮繍琛岃矾寰勩�傛寚鏍囧脊绐� SHALL 鍦ㄥ叕寮忓墠浠ュ叡浜�鍒楄〃缂栬緫鍙橀噺锛屽簳閮ㄥ姞鍙锋柊澧炪�佸叚鐐规嫋鍔ㄦ帓搴忥紝鍙橀噺鍒楄〃绗�浜屽垪 SHALL 鏍囦负鈥滆�存槑鈥濆苟缂栬緫鍙橀噺鐢ㄩ�斿強缁戝畾鎸囧紩锛屼笉瑕佹眰濉�鍐欏彉閲忓�硷紱璇存槑鍦ㄨ�″垝鏄犲皠澶勪娇鐢ㄩ棶鍙锋彁绀恒��

#### Scenario: Reusable formula is authored

- **WHEN** 瀹氫箟鍙橀噺 prediction銆乪xpected 鍜屽叕寮� `rate(equal([prediction], [expected]))`
- **THEN** 妯℃澘 SHALL 淇濆瓨杩欎簺瀹氫箟骞跺厑璁哥敤鍙橀噺鏍蜂緥璇曠畻锛屼笉闇�瑕侀�夋嫨浠诲姟瀛楁��

#### Scenario: Undeclared variable is rejected

- **WHEN** 鍏�寮忓紩鐢ㄦ湭澹版槑鍙橀噺銆佸彉閲忛噸澶嶆垨鍚嶇О闈炴硶
- **THEN** 淇濆瓨鍜岄�勮�� SHALL 鎷掔粷骞惰繑鍥炲叿浣撻敊璇�

#### Scenario: Existing template is edited

- **WHEN** 鎵撳紑鏃� v1/v2 鎸囨爣杩涜�岀紪杈�
- **THEN** 缂栬緫鍣� SHALL 灏嗗師瀛楁�靛紩鐢ㄨ浆鎹�涓虹嫭绔嬪彉閲忥紝淇濈暀鍏�寮忚��涔夊拰瀛楃�︿覆瀛楅潰閲忥紝鏂扮増鏈�淇濆瓨 SHALL 涓嶆敼鍐欐棫妯℃澘鎴栬繍琛�

#### Scenario: Variable descriptions guide mapping

- **WHEN** 浣滆�呭湪鍙橀噺鍒楄〃绗�浜屽垪濉�鍐欒�存槑骞朵繚瀛樻ā鏉挎柊淇�璁�
- **THEN** 涓�鏂囪〃澶� SHALL 涓衡�滆�存槑鈥濄�佽嫳鏂囦负鈥淒escription鈥濓紝鍐呭�� SHALL 淇濆瓨涓哄彉閲� description锛屼娇鐢ㄦā鏉跨殑璁″垝 SHALL 鍦ㄥ彉閲忔梺鎻愪緵璇ヨ�存槑鐨勯棶鍙峰府鍔�
