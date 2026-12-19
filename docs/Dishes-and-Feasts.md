# 全量菜品、3D 盛宴与双轨增益

[← 返回 Wiki 首页](Home.md)

## 10 道独立 3D 多人盛宴（v0.3.0 专属建模）

所有多人盛宴均可直接放置在桌面上，使用对应餐具（碗）右键逐份取食，模型会随剩余份数实时递减：

| 盛宴名称 | 方块 ID | 份数 | 专属 3D 器皿与造型 |
| --- | --- | --- | --- |
| 北京烤鸭 | `chinesedelight:peking_duck_block` | 6 份 | 雕漆描金大托盘 · 整鸭、片皮鸭肉、春饼叠、甜面酱与葱丝黄瓜 |
| 烤全羊 | `chinesedelight:roast_whole_lamb_block` | 6 份 | 雕漆描金大托盘 · 孜然脆皮整羊、四肢带骨、双味蘸料碟与红绸结 |
| 剁椒鱼头 | `chinesedelight:chopped_chili_fish_head_block` | 4 份 | 青花瓷大圆盘 · 对半大鱼头、红青双色剁椒、蒜蓉与葱花 |
| 松鼠桂鱼 | `chinesedelight:squirrel_mandarin_fish_block` | 4 份 | 青花瓷大圆盘 · 昂首鱼头、高翘鱼尾、花刀鱼瓣、糖醋红汁与青豆松子 |
| 白切鸡 | `chinesedelight:white_cut_chicken_block` | 4 份 | 青花瓷大圆盘 · 黄皮白肉切块、姜葱蓉蘸料碟与香菜 |
| 新疆大盘鸡 | `chinesedelight:xinjiang_big_plate_chicken_block` | 4 份 | 青花瓷大圆盘 · 底层宽拉条皮带面、酱红鸡块、土豆块与青红椒 |
| 佛跳墙 | `chinesedelight:buddha_jumps_over_the_wall_block` | 4 份 | 绍兴釉面高身酒坛 · 金汤、鲍鱼、海参、花菇、鹌鹑蛋与荷叶边 |
| 酸菜鱼 | `chinesedelight:sauerkraut_fish_basin_block` | 4 份 | 深蓝釉白边大瓷盆 · 金黄酸汤、雪白鱼片、酸菜、干辣椒与金菊瓣 |
| 汽锅鸡 | `chinesedelight:steam_pot_chicken_block` | 4 份 | 建水紫陶汽锅（中空蒸汽嘴）· 清亮鸡汤、鸡块、野菌、红枣与枸杞 |
| 潮汕海鲜砂锅粥 | `chinesedelight:chaoshan_seafood_porridge_block` | 4 份 | 广式双耳砂锅 · 绵密白粥、基围虾、红膏蟹钳、花甲与芹菜碎 |

> 此外，**月饼礼盒（`chinesedelight:mooncake_box_block`）** 同样采用独立 3D 模型，支持 4 份切片取食。

## 14 道潜行摆桌硬菜（v0.3.0 青花瓷盘立体展示）

手持以下任意碗盘硬菜，**潜行 + 右键**放置到桌面即可摆盘展示；空手或再次交互即可完整收回：

- 麻婆豆腐（`chinesedelight:mapo_tofu`）
- 宫保鸡丁（`chinesedelight:kung_pao_chicken`）
- 回锅肉（`chinesedelight:twice_cooked_pork`）
- 东坡肉（`chinesedelight:dongpo_pork`）
- 锅包肉（`chinesedelight:guo_bao_rou`）
- 糖醋排骨（`chinesedelight:sweet_sour_pork_ribs`）
- 辣子鸡（`chinesedelight:laziji`）
- 粉蒸肉（`chinesedelight:steamed_pork_rice_flour`）
- 臭鳜鱼（`chinesedelight:stinky_mandarin_fish`）
- 三杯鸡（`chinesedelight:three_cup_chicken`）
- 避风塘炒蟹（`chinesedelight:typhoon_shelter_crab`）
- 油焖大虾（`chinesedelight:braised_crayfish`）
- 广式叉烧（`chinesedelight:char_siu`）
- 手抓羊肉（`chinesedelight:hand_grabbed_mutton`）

## 全量食物双轨增益表（共 60 种）

- **舒适（Comfort）**：持续抵御寒冷/饥饿类负面状态并提升自然回复体验。
- **滋养（Nourishment）**：大幅延缓饱食度与饱和度消耗，适合长途探索与战斗。

| 菜品名称 | 物品 ID | 增益与特殊效果 |
| --- | --- | --- |
| 白米粥 | `chinesedelight:white_porridge` | 舒适 60s |
| 皮蛋瘦肉粥 | `chinesedelight:century_egg_pork_porridge` | 舒适 180s |
| 艇仔粥 | `chinesedelight:tingzai_porridge` | 舒适 240s |
| 潮汕海鲜砂锅粥 | `chinesedelight:chaoshan_seafood_porridge` | 舒适 300s · 滋养 120s |
| 腊八粥 | `chinesedelight:laba_porridge` | 舒适 300s · 额外饱和 +4 |
| 桂花红豆粥 | `chinesedelight:osmanthus_red_bean_porridge` | 舒适 180s · 立即回血 +2 |
| 美龄粥 | `chinesedelight:meiling_porridge` | 舒适 240s · 清除 poison/weakness |
| 北京烤鸭（份） | `chinesedelight:peking_duck` | 舒适 240s · 滋养 420s |
| 佛跳墙（碗） | `chinesedelight:buddha_jumps_over_the_wall` | 舒适 360s · 滋养 480s · 立即回血 +4 |
| 剁椒鱼头（份） | `chinesedelight:chopped_chili_fish_head` | 舒适 240s · 滋养 360s |
| 松鼠鳜鱼（份） | `chinesedelight:squirrel_mandarin_fish` | 舒适 240s · 滋养 360s |
| 新疆大盘鸡（份） | `chinesedelight:xinjiang_big_plate_chicken` | 舒适 300s · 滋养 360s |
| 烤全羊（份） | `chinesedelight:roast_whole_lamb` | 舒适 240s · 滋养 420s |
| 白切鸡（份） | `chinesedelight:white_cut_chicken` | 舒适 240s · 滋养 300s |
| 酸菜鱼（份） | `chinesedelight:sauerkraut_fish_basin` | 舒适 360s · 滋养 240s |
| 云南汽锅鸡（碗） | `chinesedelight:steam_pot_chicken` | 舒适 360s · 滋养 240s · 立即回血 +2 |
| 麻婆豆腐 | `chinesedelight:mapo_tofu` | 舒适 120s · 滋养 240s |
| 宫保鸡丁 | `chinesedelight:kung_pao_chicken` | 滋养 240s |
| 回锅肉 | `chinesedelight:twice_cooked_pork` | 滋养 240s |
| 东坡肉 | `chinesedelight:dongpo_pork` | 舒适 120s · 滋养 300s |
| 锅包肉 | `chinesedelight:guo_bao_rou` | 滋养 240s |
| 糖醋排骨 | `chinesedelight:sweet_sour_pork_ribs` | 滋养 240s |
| 辣子鸡 | `chinesedelight:laziji` | 舒适 120s · 滋养 240s |
| 粉蒸肉 | `chinesedelight:steamed_pork_rice_flour` | 舒适 120s · 滋养 300s |
| 臭鳜鱼 | `chinesedelight:stinky_mandarin_fish` | 舒适 120s · 滋养 300s |
| 三杯鸡 | `chinesedelight:three_cup_chicken` | 舒适 120s · 滋养 240s |
| 避风塘炒蟹 | `chinesedelight:typhoon_shelter_crab` | 滋养 300s |
| 油焖大虾 | `chinesedelight:braised_crayfish` | 舒适 120s · 滋养 240s |
| 广式叉烧 | `chinesedelight:char_siu` | 滋养 240s |
| 手抓羊肉 | `chinesedelight:hand_grabbed_mutton` | 舒适 180s · 滋养 300s |
| 腊汁肉夹馍 | `chinesedelight:roujiamo` | 滋养 180s |
| 油泼面 | `chinesedelight:oil_splashed_noodles` | 舒适 240s · 滋养 120s |
| 台湾牛肉面 | `chinesedelight:taiwan_beef_noodles` | 舒适 300s · 滋养 180s |
| 卤肉饭 | `chinesedelight:braised_pork_rice` | 舒适 120s · 滋养 180s |
| 螺蛳粉 | `chinesedelight:luosifen` | 舒适 240s · 滋养 180s |
| 海蛎煎 | `chinesedelight:oyster_omelette` | 滋养 180s |
| 莲藕排骨汤 | `chinesedelight:lotus_root_rib_soup` | 舒适 300s · 滋养 120s · 立即回血 +2 |
| 广式烧卖 | `chinesedelight:cantonese_siu_mai` | 滋养 120s |
| 狗不理包子（肉馅） | `chinesedelight:goubuli_baozi_meat` | 滋养 180s |
| 狗不理包子（素馅） | `chinesedelight:goubuli_baozi_veg` | 舒适 60s · 滋养 120s |
| 狗不理包子（甜馅） | `chinesedelight:goubuli_baozi_sweet` | 滋养 120s · 额外饱和 +2 |
| 狗不理包子（海鲜馅） | `chinesedelight:goubuli_baozi_seafood` | 滋养 180s |
| 饺子（肉馅） | `chinesedelight:dumpling_meat` | 滋养 180s |
| 饺子（素馅） | `chinesedelight:dumpling_veg` | 舒适 60s · 滋养 120s |
| 饺子（甜馅） | `chinesedelight:dumpling_sweet` | 滋养 120s · 额外饱和 +2 |
| 饺子（海鲜馅） | `chinesedelight:dumpling_seafood` | 滋养 180s |
| 粽子（鲜肉） | `chinesedelight:zongzi_meat` | 滋养 180s |
| 粽子（五谷素馅） | `chinesedelight:zongzi_veg` | 舒适 60s · 滋养 120s |
| 粽子（豆沙甜粽） | `chinesedelight:zongzi_sweet` | 滋养 120s · 额外饱和 +2 |
| 粽子（海鲜） | `chinesedelight:zongzi_seafood` | 滋养 180s |
| 广式甜月饼 | `chinesedelight:mooncake_sweet` | 滋养 120s · 额外饱和 +2 |
| 苏式鲜肉月饼 | `chinesedelight:mooncake_meat` | 滋养 180s |
| 左宗棠鸡 | `chinesedelight:general_tso_chicken` | 滋养 240s |
| 秘鲁炒饭 | `chinesedelight:arroz_chaufa` | 滋养 240s |
| 英式脆香鸭卷 | `chinesedelight:crispy_aromatic_duck_wrap` | 滋养 180s |
| 英式椒盐薯条 | `chinesedelight:salt_pepper_chips` | 滋养 120s |
| 澳式蜂蜜鸡 | `chinesedelight:honey_chicken` | 滋养 240s · 额外饱和 +2 |
| 澳式大号点心 | `chinesedelight:dim_sim` | 滋养 120s |
| 韩式炸酱面 | `chinesedelight:jajangmyeon` | 舒适 120s · 滋养 180s |
| 毛里求斯反扣饭 | `chinesedelight:bol_renverse` | 舒适 120s · 滋养 240s |
