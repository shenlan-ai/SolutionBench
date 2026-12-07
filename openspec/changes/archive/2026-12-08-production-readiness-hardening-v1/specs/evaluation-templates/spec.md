# Spec Delta

## MODIFIED Requirements

### Requirement: Supported evaluation method kinds

绯荤粺 SHALL 鍖哄垎纭�瀹氭�у唴缃�銆佹�ц兘涓庢垚鏈�銆丩LM Judge銆佷汉宸ヨ瘎瀹″拰闅旂�� Python Metric Plugin 鏂规硶绫诲瀷锛涙墽琛屽墠 SHALL 鏍￠獙閮ㄧ讲鏄�鍚﹀叿澶囧�瑰簲鎵ц�屽櫒銆�

#### Scenario: Built-in method is selected

- **WHEN** binding 閫夋嫨鍐呯疆纭�瀹氭�ф柟娉�
- **THEN** 绯荤粺 SHALL 璋冪敤鍐呯疆瀹炵幇锛屼笉鍔犺浇鐢ㄦ埛浠ｇ爜

#### Scenario: Python plugin is selected

- **WHEN** binding 閫夋嫨 Python Metric Plugin 涓旀墽琛屽櫒鍙�鐢�
- **THEN** 绯荤粺 SHALL 鍦ㄩ殧绂� Runner 鎵ц�屽浐瀹氱増鏈�锛屼娇鐢ㄥ０鏄庝緷璧栧拰璧勬簮闄愬埗锛岀�佹��涓绘満鏂囦欢璁块棶

#### Scenario: Judge method is selected

- **WHEN** binding 閫夋嫨 LLM Judge 涓旀墽琛屽櫒鍙�鐢�
- **THEN** 绯荤粺 SHALL 鍒嗗紑淇濈暀 prompt銆乺ubric 鍙傛暟銆丣udge Solution 鐗堟湰銆侀噰鏍枫�佸叡璇嗐�佸師濮嬭緭鍑哄拰閿欒��

#### Scenario: Human review method is selected

- **WHEN** binding 閫夋嫨浜哄伐璇勫��
- **THEN** 绯荤粺 SHALL 鍒涘缓鍏宠仈缁撴灉鐨勮瘎瀹℃祦绋嬶紝骞跺皢鍐冲畾鍜屼徊瑁佷笌鑷�鍔ㄦ寚鏍囧垎寮�淇濆瓨
