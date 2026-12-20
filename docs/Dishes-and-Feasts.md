# 全量菜品、3D 盛宴与数值表

[← 返回百科首页](Home.md)

> **增益说明**：表中的 **舒适（Comfort）** 与 **滋养（Nourishment）** 由中餐乐事脚本引擎提供，映射为原版无粒子饱和持续恢复与实用增益，不刷屏提示。饱食度按 Minecraft 饥饿值单位计（1 点 = 半个鸡腿，20 点 = 满饥饿值）。

## 1. 10 道独立 3D 多人盛宴与月饼礼盒

所有多人盛宴均在农夫乐事 **厨锅** 中烹制成型，可直接摆放在桌面或地面，手持 **碗** 右键逐份取食，3D 模型会随剩余份数实时递减：

| 盛宴方块名称 | 方块 ID | 取食成品 | 可分份数 | 3D 器皿与造型 |
| --- | --- | --- | --- | --- |
| **北京烤鸭** | `chinesedelight:peking_duck_block` | 盘装北京烤鸭 | 6 份 | 雕漆描金大托盘 · 整鸭、片皮鸭肉、春饼叠、甜面酱与葱丝黄瓜 |
| **烤全羊** | `chinesedelight:roast_whole_lamb_block` | 盘装烤全羊 | 6 份 | 雕漆描金大托盘 · 孜然脆皮整羊、四肢带骨、双味蘸料碟与红绸结 |
| **剁椒鱼头** | `chinesedelight:chopped_chili_fish_head_block` | 盘装剁椒鱼头 | 4 份 | 青花瓷大圆盘 · 对半大鱼头、红青双色剁椒、蒜蓉与葱花 |
| **松鼠鳜鱼** | `chinesedelight:squirrel_mandarin_fish_block` | 盘装松鼠鳜鱼 | 4 份 | 青花瓷大圆盘 · 昂首鱼头、高翘鱼尾、花刀鱼瓣、糖醋红汁与青豆松子 |
| **白切鸡** | `chinesedelight:white_cut_chicken_block` | 盘装白切鸡 | 4 份 | 青花瓷大圆盘 · 黄皮白肉切块、姜葱蓉蘸料碟与香菜 |
| **新疆大盘鸡** | `chinesedelight:xinjiang_big_plate_chicken_block` | 盘装新疆大盘鸡 | 4 份 | 青花瓷大圆盘 · 底层宽拉条皮带面、酱红鸡块、土豆块与青红椒 |
| **佛跳墙** | `chinesedelight:buddha_jumps_over_the_wall_block` | 碗装佛跳墙 | 4 份 | 绍兴釉面高身酒坛 · 金汤、鲍鱼、海参、花菇、鹌鹑蛋与荷叶边 |
| **酸菜鱼** | `chinesedelight:sauerkraut_fish_basin_block` | 盘装酸菜鱼 | 4 份 | 深蓝釉白边大瓷盆 · 金黄酸汤、雪白鱼片、酸菜、干辣椒与金菊瓣 |
| **云南汽锅鸡** | `chinesedelight:steam_pot_chicken_block` | 碗装云南汽锅鸡 | 4 份 | 建水紫陶汽锅（中空蒸汽嘴）· 清亮鸡汤、鸡块、野菌、红枣与枸杞 |
| **潮汕海鲜砂锅粥** | `chinesedelight:chaoshan_seafood_porridge_block` | 碗装潮汕海鲜砂锅粥 | 4 份 | 广式双耳砂锅 · 绵密白粥、基围虾、红膏蟹钳、花甲与芹菜碎 |
| **中秋月饼礼盒** | `chinesedelight:mooncake_box_block` | 广式甜月饼 | 4 份 | 工作台（小麦 + 鸡蛋 + 红豆 + 糖 + 纸）合成，放置后可切分出 4 份月饼 |

## 2. 14 道独立 3D 潜行摆桌与 3D 手持硬菜

手持以下任意一道碗盘硬菜均以**独立 3D 立体器皿与菜肴模型**握持在手中；**潜行 + 右键** 即可按各自专属 3D 器皿（青花深碗、砂盅、荷叶小竹笼、黑砂锅、瓷盘/木盘等）摆放在桌面（`chinesedelight:plated_dish_display`），空手再次右键即可收回：

麻婆豆腐、宫保鸡丁、回锅肉、东坡肉、锅包肉、糖醋排骨、辣子鸡、粉蒸肉、臭鳜鱼、三杯鸡、避风塘炒蟹、油焖大虾、广式叉烧、手抓羊肉。

## 3. 全量菜品数值与增益总表

### 中式粥品（7 种）

| 中文名 | 英文名 | 物品 ID | 饱食度 / 饱和系数 | 制作途径 | 食用增益与特殊效果 |
| --- | --- | --- | --- | --- | --- |
| 白米粥 | White Congee | `chinesedelight:white_porridge` | `5` / `0.5` | 厨锅 | 舒适 60 秒（也可直接倒入火锅作毋米粥底） |
| 皮蛋瘦肉粥 | Century Egg & Pork Congee | `chinesedelight:century_egg_pork_porridge` | `9` / `0.7` | 厨锅 | 舒适 180 秒 |
| 艇仔粥 | Tingzai Congee | `chinesedelight:tingzai_porridge` | `10` / `0.75` | 厨锅 | 舒适 240 秒 · 快食 `1.0s` |
| 碗装潮汕海鲜砂锅粥 | Chaoshan Seafood Congee | `chinesedelight:chaoshan_seafood_porridge` | `12` / `0.85` | 盛宴分装 | 舒适 300 秒 + 滋养 120 秒 |
| 腊八粥 | Laba Porridge | `chinesedelight:laba_porridge` | `11` / `0.9` | 厨锅 | 舒适 300 秒 · 额外饱和 `+4` |
| 桂花红豆粥 | Osmanthus Red Bean Porridge | `chinesedelight:osmanthus_red_bean_porridge` | `8` / `0.7` | 厨锅 | 舒适 180 秒 · 立即回血 `+2` |
| 美龄粥 | Meiling Porridge | `chinesedelight:meiling_porridge` | `9` / `0.75` | 厨锅 | 舒适 240 秒 · 清除中毒与虚弱 |

### 3D 多人盛宴分装（9 种，潮汕海鲜砂锅粥见上方粥品）

| 中文名 | 英文名 | 物品 ID | 饱食度 / 饱和系数 | 制作途径 | 食用增益与特殊效果 |
| --- | --- | --- | --- | --- | --- |
| 碗装佛跳墙 | Buddha Jumps Over the Wall | `chinesedelight:buddha_jumps_over_the_wall` | `14` / `0.95` | 盛宴分装 | 滋养 480 秒 + 舒适 360 秒 · 立即回血 `+4` |
| 盘装烤全羊 | Roast Whole Lamb Serving | `chinesedelight:roast_whole_lamb` | `13` / `0.9` | 盛宴分装 | 滋养 420 秒 + 舒适 240 秒 |
| 盘装北京烤鸭 | Peking Duck Serving | `chinesedelight:peking_duck` | `12` / `0.85` | 盛宴分装 | 滋养 420 秒 + 舒适 240 秒 |
| 碗装云南汽锅鸡 | Yunnan Steam Pot Chicken | `chinesedelight:steam_pot_chicken` | `12` / `0.9` | 盛宴分装 | 舒适 360 秒 + 滋养 240 秒 · 立即回血 `+2` |
| 盘装新疆大盘鸡 | Xinjiang Big Plate Chicken Serving | `chinesedelight:xinjiang_big_plate_chicken` | `12` / `0.85` | 盛宴分装 | 滋养 360 秒 + 舒适 300 秒 |
| 盘装剁椒鱼头 | Chopped Chili Fish Head Serving | `chinesedelight:chopped_chili_fish_head` | `11` / `0.8` | 盛宴分装 | 滋养 360 秒 + 舒适 240 秒 |
| 盘装松鼠鳜鱼 | Squirrel-Shaped Mandarin Fish Serving | `chinesedelight:squirrel_mandarin_fish` | `11` / `0.85` | 盛宴分装 | 滋养 360 秒 + 舒适 240 秒 |
| 盘装酸菜鱼 | Sauerkraut Fish Serving | `chinesedelight:sauerkraut_fish_basin` | `11` / `0.85` | 盛宴分装 | 舒适 360 秒 + 滋养 240 秒 |
| 盘装白切鸡 | White Cut Chicken Serving | `chinesedelight:white_cut_chicken` | `10` / `0.8` | 盛宴分装 / 叠层竹蒸笼 | 滋养 300 秒 + 舒适 240 秒 |

### 碗盘硬菜（14 种，均支持潜行摆桌）

| 中文名 | 英文名 | 物品 ID | 饱食度 / 饱和系数 | 制作途径 | 食用增益 |
| --- | --- | --- | --- | --- | --- |
| 手抓羊肉 | Hand-Grabbed Mutton | `chinesedelight:hand_grabbed_mutton` | `13` / `0.9` | 厨锅 | 滋养 300 秒 + 舒适 180 秒 |
| 东坡肉 | Dongpo Pork | `chinesedelight:dongpo_pork` | `12` / `0.9` | 厨锅 | 滋养 300 秒 + 舒适 120 秒 |
| 粉蒸肉 | Steamed Pork with Rice Flour | `chinesedelight:steamed_pork_rice_flour` | `12` / `0.85` | 厨锅 / 叠层竹蒸笼 | 滋养 300 秒 + 舒适 120 秒 |
| 避风塘炒蟹 | Typhoon Shelter Crab | `chinesedelight:typhoon_shelter_crab` | `12` / `0.85` | 厨锅 / 中式铁炒锅 | 滋养 300 秒 |
| 广式叉烧 | Cantonese Char Siu | `chinesedelight:char_siu` | `12` / `0.85` | 厨锅 | 滋养 240 秒 |
| 臭鳜鱼 | Stinky Mandarin Fish | `chinesedelight:stinky_mandarin_fish` | `11` / `0.85` | 厨锅 / 叠层竹蒸笼 | 滋养 300 秒 + 舒适 120 秒 |
| 油焖大虾 | Braised Crayfish | `chinesedelight:braised_crayfish` | `11` / `0.8` | 厨锅 / 中式铁炒锅 | 滋养 240 秒 + 舒适 120 秒 |
| 三杯鸡 | Three-Cup Chicken | `chinesedelight:three_cup_chicken` | `11` / `0.8` | 厨锅 / 中式铁炒锅 | 滋养 240 秒 + 舒适 120 秒 |
| 回锅肉 | Twice-Cooked Pork | `chinesedelight:twice_cooked_pork` | `11` / `0.85` | 厨锅 / 中式铁炒锅 | 滋养 240 秒 |
| 糖醋排骨 | Sweet and Sour Pork Ribs | `chinesedelight:sweet_sour_pork_ribs` | `11` / `0.85` | 厨锅 | 滋养 240 秒 |
| 锅包肉 | Guo Bao Rou | `chinesedelight:guo_bao_rou` | `11` / `0.8` | 厨锅 / 中式铁炒锅 | 滋养 240 秒 |
| 麻婆豆腐 | Mapo Tofu | `chinesedelight:mapo_tofu` | `10` / `0.75` | 厨锅 / 中式铁炒锅 | 滋养 240 秒 + 舒适 120 秒 |
| 辣子鸡 | Chongqing Laziji | `chinesedelight:laziji` | `10` / `0.75` | 厨锅 / 中式铁炒锅 | 滋养 240 秒 + 舒适 120 秒 |
| 宫保鸡丁 | Kung Pao Chicken | `chinesedelight:kung_pao_chicken` | `10` / `0.8` | 厨锅 / 中式铁炒锅 | 滋养 240 秒 |

### 主食、面点与节日小吃（22 种）

| 中文名 | 英文名 | 物品 ID | 饱食度 / 饱和系数 | 制作途径 | 食用增益与特殊效果 |
| --- | --- | --- | --- | --- | --- |
| 台湾牛肉面 | Taiwanese Beef Noodle Soup | `chinesedelight:taiwan_beef_noodles` | `12` / `0.85` | 厨锅 | 舒适 300 秒 + 滋养 180 秒 |
| 螺蛳粉 | Luosifen | `chinesedelight:luosifen` | `11` / `0.8` | 厨锅 | 舒适 240 秒 + 滋养 180 秒 |
| 莲藕排骨汤 | Lotus Root & Pork Rib Soup | `chinesedelight:lotus_root_rib_soup` | `10` / `0.8` | 厨锅 | 舒适 300 秒 + 滋养 120 秒 · 立即回血 `+2` |
| 油泼面 | Oil-Splashed Noodles | `chinesedelight:oil_splashed_noodles` | `10` / `0.75` | 厨锅 | 舒适 240 秒 + 滋养 120 秒 |
| 卤肉饭 | Braised Pork Rice | `chinesedelight:braised_pork_rice` | `10` / `0.8` | 厨锅 | 滋养 180 秒 + 舒适 120 秒 |
| 腊汁肉夹馍 | Roujiamo | `chinesedelight:roujiamo` | `9` / `0.7` | 工作台（面包 + 熟猪排 + 酱油 + 大葱） | 滋养 180 秒 |
| 海蛎煎 | Oyster Omelette | `chinesedelight:oyster_omelette` | `9` / `0.75` | 厨锅 | 滋养 180 秒 |
| 狗不理肉包 | Meat Goubuli Baozi | `chinesedelight:goubuli_baozi_meat` | `8` / `0.7` | 厨锅 / 叠层竹蒸笼 | 滋养 180 秒 |
| 狗不理海鲜包 | Seafood Goubuli Baozi | `chinesedelight:goubuli_baozi_seafood` | `8` / `0.75` | 厨锅 / 叠层竹蒸笼 | 滋养 180 秒 |
| 鲜肉粽 | Meat Zongzi | `chinesedelight:zongzi_meat` | `8` / `0.75` | 厨锅 / 叠层竹蒸笼 | 滋养 180 秒 |
| 海鲜粽 | Seafood Zongzi | `chinesedelight:zongzi_seafood` | `8` / `0.8` | 厨锅 | 滋养 180 秒 |
| 狗不理甜包 | Sweet Goubuli Baozi | `chinesedelight:goubuli_baozi_sweet` | `7` / `0.6` | 厨锅 / 叠层竹蒸笼 | 滋养 120 秒 · 额外饱和 `+2` |
| 广式烧卖 | Cantonese Siu Mai | `chinesedelight:cantonese_siu_mai` | `7` / `0.65` | 厨锅 / 叠层竹蒸笼 | 滋养 120 秒 |
| 鲜肉饺子 | Meat Dumplings | `chinesedelight:dumpling_meat` | `7` / `0.65` | 厨锅 | 滋养 180 秒 |
| 海鲜饺子 | Seafood Dumplings | `chinesedelight:dumpling_seafood` | `7` / `0.7` | 厨锅 / 叠层竹蒸笼 | 滋养 180 秒 |
| 苏式鲜肉月饼 | Savory Pork Mooncake | `chinesedelight:mooncake_meat` | `7` / `0.7` | 工作台（小麦 + 鸡蛋 + 熟猪排 + 酱油） | 滋养 180 秒 |
| 豆沙甜粽 | Sweet Zongzi | `chinesedelight:zongzi_sweet` | `7` / `0.65` | 厨锅 | 滋养 120 秒 · 额外饱和 `+2` |
| 五谷素粽 | Veggie Zongzi | `chinesedelight:zongzi_veg` | `7` / `0.65` | 厨锅 / 叠层竹蒸笼 | 滋养 120 秒 + 舒适 60 秒 |
| 狗不理素包 | Veggie Goubuli Baozi | `chinesedelight:goubuli_baozi_veg` | `6` / `0.6` | 厨锅 / 叠层竹蒸笼 | 滋养 120 秒 + 舒适 60 秒 |
| 素馅饺子 | Veggie Dumplings | `chinesedelight:dumpling_veg` | `6` / `0.6` | 厨锅 / 叠层竹蒸笼 | 滋养 120 秒 + 舒适 60 秒 |
| 甜馅饺子 | Sweet Dumplings | `chinesedelight:dumpling_sweet` | `6` / `0.55` | 厨锅 / 叠层竹蒸笼 | 滋养 120 秒 · 额外饱和 `+2` |
| 广式甜月饼 | Sweet Mooncake | `chinesedelight:mooncake_sweet` | `6` / `0.6` | 中秋月饼礼盒切分 | 滋养 120 秒 · 额外饱和 `+2` |

### 海外中餐精选（8 种）

| 中文名 | 英文名 | 物品 ID | 饱食度 / 饱和系数 | 制作途径 | 食用增益与特殊效果 |
| --- | --- | --- | --- | --- | --- |
| 毛里求斯反扣饭 | Bol Renverse | `chinesedelight:bol_renverse` | `11` / `0.85` | 厨锅 | 滋养 240 秒 + 舒适 120 秒 |
| 左宗棠鸡 | General Tso's Chicken | `chinesedelight:general_tso_chicken` | `11` / `0.8` | 厨锅 / 中式铁炒锅 | 滋养 240 秒 |
| 韩式炸酱面 | Jajangmyeon | `chinesedelight:jajangmyeon` | `10` / `0.8` | 厨锅 | 滋养 180 秒 + 舒适 120 秒 |
| 秘鲁炒饭 | Arroz Chaufa | `chinesedelight:arroz_chaufa` | `10` / `0.8` | 厨锅 / 中式铁炒锅 | 滋养 240 秒 |
| 澳式蜂蜜鸡 | Honey Chicken | `chinesedelight:honey_chicken` | `10` / `0.75` | 厨锅 / 中式铁炒锅 | 滋养 240 秒 · 额外饱和 `+2` |
| 英式脆香鸭卷 | Crispy Aromatic Duck Wrap | `chinesedelight:crispy_aromatic_duck_wrap` | `9` / `0.75` | 工作台（盘装北京烤鸭 + 大葱 + 小麦，产出 ×2） | 滋养 180 秒 |
| 澳式大号点心 | Dim Sim | `chinesedelight:dim_sim` | `7` / `0.65` | 厨锅 | 滋养 120 秒 |
| 英式椒盐薯条 | Salt and Pepper Chips | `chinesedelight:salt_pepper_chips` | `7` / `0.6` | 厨锅 / 中式铁炒锅 | 滋养 120 秒 |

> **注**：农作物（5 种）、基础调味料与生切片（10 种）、饼类/烤肉片/饮品（8 种）及夹熟食竹筷（1 种）的详细数值与配方见 [农作物、调味料与基础食材](Crops-and-Ingredients.md) 与 [厨具、火锅与围炉餐桌指南](Cookware-Guide.md)，全包可食用物品总计 **84 种**。
