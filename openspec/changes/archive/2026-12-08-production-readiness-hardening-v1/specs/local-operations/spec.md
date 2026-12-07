# Spec Delta

## ADDED Requirements

### Requirement: Release verification covers real runtime dependencies
鍙戝竷楠屾敹 SHALL 鍖呭惈 Runner 闀滃儚鍙婅�嗙洊 PostgreSQL銆丷edis銆丮inIO銆丄PI銆乄orker銆乄eb 鐨勭湡瀹� Compose smoke锛涙湭鎵ц�岀殑澶栭儴闆嗘垚妫�鏌� SHALL 鏄庣‘鎶ュ憡銆�

#### Scenario: Release image matrix
- **WHEN** 鏋勫缓鍙戝竷 tag
- **THEN** API銆乄orker銆乄eb 涓� `runner-code` 闀滃儚 SHALL 浣跨敤鍚屼竴鐗堟湰鏋勫缓

#### Scenario: External integration is unavailable
- **WHEN** PostgreSQL 鎴� MinIO 闆嗘垚鐜�澧冨彉閲忔湭閰嶇疆
- **THEN** 楠屾敹鎶ュ憡 SHALL 灏嗗�瑰簲妫�鏌ユ爣璁颁负璺宠繃锛屼笉寰楀�ｇО瀹屾暣闆嗘垚瑕嗙洊

### Requirement: Local deployment and recovery preserve the trust boundary
榛樿�ゅ�夸富绔�鍙� SHALL 浠呯洃鍚�鍥炵幆鍦板潃锛屾祻瑙堝櫒鏋勫缓 SHALL 涓嶅寘鍚� API Token锛涚�荤嚎鍗囩骇 SHALL 浣跨敤澹版槑鐨勯暅鍍忛泦鍚堣�屼笉杩涜�岃仈缃戞瀯寤猴紝鎭㈠�� SHALL 鍋滄�㈠啓鍏ヨ�呭苟鏍稿�硅縼绉汇�佸�硅薄鍜岃�板綍瀹屾暣鎬с��

#### Scenario: 绂荤嚎鍗囩骇
- **WHEN** 鐢ㄦ埛鍔犺浇瀹屾暣绂荤嚎闀滃儚闆嗗悎骞跺崌绾�
- **THEN** 閮ㄧ讲 SHALL 浣跨敤宸插姞杞界増鏈�涓斾笉鎵ц�屾瀯寤烘垨鎷夊彇

#### Scenario: 鎭㈠�嶉獙鏀�
- **WHEN** 澶囦唤鎭㈠�嶆垚鍔�
- **THEN** 鍏冩暟鎹�鍙婂�硅薄 Hash SHALL 涓庡�囦唤鐩哥�︼紝鐗堟湰鍜岃縼绉荤姸鎬� SHALL 琚�鏍稿��

