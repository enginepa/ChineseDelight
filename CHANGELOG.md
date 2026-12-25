# Changelog

## [0.7.10] - 2026-12-25

### 野生作物 2D 物品化、全食物效果重定义与全模型 Z-fighting 彻底清理（Closes #15, #18）
- **5 种野生作物新增 2D 物品形式（Closes #15）**：对齐农夫乐事主包结构，新增 `wild_chili`、`wild_peanut`、`wild_red_bean`、`wild_scallion`、`wild_soybean` 同名 2D 物品（`replace_block_item: true`），支持副手佩戴、65% 堆肥、砧板刀具切出对应种源与染料，并移除方块重复创造栏条目与补齐中英文物品本地化。
- **重定义全部食物与火锅锅底效果（Closes #18）**：解除原先刻意排除 `regeneration` / `resistance` 的限制，按菜品风味与定位重做全部 64 道菜品与 6 款火锅锅底的状态效果组合（补齐生命恢复、抗性提升、生命提升、缓降、夜视等原版 38 效白名单内增益），并同步完善《中华食谱》效果中文显示。
- **彻底修复佛跳墙及全包 17 个模型基岩版 Z-fighting**：将佛跳墙汤底与剩余菜品改为零重叠上下分层，将其余 16 个曾做过 `0.01–0.04` 微调的模型统一拉大至 `>= 0.10` 模型单位；`tests/validate.mjs` 新增近共面 Z-fighting 门禁（Gate 17，`EPS = 0.08`，含同旋转骨骼组）与 BP/RP `manifest.json` / `README.md` 版本一致性门禁（Gate 18）。

## [0.7.9] - 2026-12-24

### 手持 3D 绑定重构、火锅逻辑修复、配方归类与全模型 Z-fighting 清理（Closes #13, #14, #16, #17）
- **20 个手持 3D Attachable 升级 `1.16.0` 骨骼绑定**：将 `resource_pack/models/entity/` 下全部 20 个手持模型（厨锅、铁铲、蒸笼盖、3 种竹筷、14 道盘菜）的 `format_version` 从 `1.12.0` 升级至 `1.16.0`，使 `"binding": "q.item_slot_to_bone_name(c.item_slot)"` 真正生效并跟随 `rightItem`/`leftItem` 手部骨骼；同步将 `chinesedelight_hand_items.animation.json` 升级至 `1.10.0` 并按原版 `spyglass` 坐标系重新校准 1P/3P 握持姿态；`tests/validate.mjs` 新增 `binding => format_version >= 1.16.0` 硬门禁。
- **整理 `behavior_pack/recipes/` 分类目录并修正月饼礼盒朝向（Closes #13, #16）**：将 48 个配方文件整理至 `cookware/`、`tools/`、`hotpot/`、`ingredients/`、`raw/`、`foods/`、`furnace/` 7 个语义子目录（清空根目录与旧 `chinesedelight/` 目录）；`chinesedelight_mooncake_box.geo.json` 全部 6 个骨骼绕 Y 轴旋转 180°，放置后盒口朝向玩家视野。
- **修复火锅半熟误耗、空锅幽灵肥牛卷与原版生食缺失（Closes #14）**：
  - 持空竹筷捞食仅在锅内存在已熟食材时才消耗，全锅半熟时提示剩余煮熟秒数且不再扣除食材（保留云南菌汤未熟菌子彩蛋提示且不消耗）。
  - 移除空锅隐式扫描背包的 `takeQuickShabuSlice` 兜底逻辑，彻底消除空锅凭空无限产出“涮肥牛片”及触发火熄灭音效（`random.fizz`）的问题。
  - `HOTPOT_SHABU_ITEMS` 补齐原版生食（生兔肉、热带鱼、河豚、胡萝卜、甜菜根、鸡蛋、绯红菌、诡异菌），并新增腐肉涮煮（`minecraft:rotten_flesh` → **涮辣条**）。
- **清理全包 18 个 `.geo.json` 共面纹理交叉闪烁（Closes #17）**：消除月饼礼盒十字隔板、铜/铁火锅（单锅及 2×2/3×3 拼锅共 8 模型）隔板/汤底/锅壁、东坡肉（方块与手持）十字绑绳、佛跳墙、剁椒鱼头、烤全羊、松鼠桂鱼、夹食竹筷（生/熟）及铁铲中的同面共面重叠（Z-fighting）。

## [0.7.8] - 2026-12-24

### GitHub Issue #7–#12 批量修复、5 种野生作物地物与静态/BDS 实机验收加固
- **全包标签命名空间统一迁移至 `farmersdelight:*`（Closes #7）**：将 74 个物品 JSON 共 93 处 `chinesedelight:*` 标签（及 5 个野生作物方块标签）统一迁移为 `farmersdelight:*` 并去重，增强与农夫乐事生态及兄弟附属的配方互通。
- **月饼空盒交互、蘸料碗贴图、手持姿态、本地化与食物 Buff 清理（Closes #8）**：
  - 月饼礼盒空盒阶段（`stage >= 4`）右键可直接清除方块并返还 3 张 `minecraft:paper`；`silkTouchGuard.js` 补齐 `stage 1..4` 精准采集处理与 `block.isValid` 保护。
  - 重绘 `dipping_bowl_{chili,oil,sesame}_block.png` 碗体为浅青瓷色调，与物品栏图标保持一致。
  - 校准 `chinesedelight_hand_items.animation.json` 菜品第三人称手持位移与竹筷 1P/3P 握持姿态。
  - 修复 `zh_CN.lang` 中 `chinesedelight:itemGroup.name.seasoning=中式调料` 乱码问题。
  - 替换 Java 独有状态效果 `dolphins_grace` 为 `speed`，移除 `comfortSec`/`nourishSec` 双轨字段，仅保留 `saturationSec` + 原版 38 效白名单内的 `extraEffects` + `instantHeal`/`clearEffects`。
- **修复创造模式竹筷复制与涮锅边界（Closes #9）**：修复 `chopsticksSystem.js` 创造模式夹食返还新竹筷的问题，为 `hotpotSystem.js`、`seasoningEffectSystem.js` 补齐创造模式判定、麻酱返瓶及 `raw_pork_slice` 涮肉支持。
- **1:1 新增 5 种野生作物自然生成地物（Closes #10）**：按农夫乐事生态结构新增 `wild_chili`、`wild_peanut`、`wild_red_bean`、`wild_scallion`、`wild_soybean` 完整方块、战利品表、双层 `features` + `feature_rules`、16×16 贴图与双语本地化；移除旧 `peanutDrops.js` 割草掉落脚本。
- **补齐全部方块音效（Closes #11）**：`resource_pack/blocks.json` 覆盖全包全部 46 个方块（含 5 种新增野生作物），按材质归类为 `metal`、`wood`、`grass`、`stone` 与 `cloth`。
- **厨锅配方标签化与菜谱 UI 同步（Closes #12）**：`cookingPotRecipes.js` 将 226/308 槽位改为 `farmersdelight:*` 食材标签，拆分三杯鸡/左宗棠鸡与海鲜包子/海鲜饺子重叠配方，补回 `farmersdelight:minced_beef -> chinesedelight:raw_beef_slice` 砧板配方；`resource_pack/ui/cooking_pot.json` 同步补全全部 73 道配方展示。
- **运行期稳定性与验证门禁加固**：修复铁锅出锅重复返瓶、火锅/蒸锅未加载区块误注销与 1×1 拆分状态残留；统一冷却 Map 退出清理与 TTL 回收，移除吞掉效果异常的空 `catch`；蒸锅改为 `alpha_test` 并补齐火锅 `permutations[4..7]` 汤底槽；`tests/validate.mjs` 新增 38 效白名单、方块音效、厨锅 UI 计数、标签迁移与空 `catch` 门禁，`tests/e2e-bds.mjs` 加固 NTFS junction 安全解绑逻辑。

## [0.7.7] - 2026-12-22

### GitHub Issue #5 & #6 修复（触控长按月饼盒与菜系特色 Buff 重构）
- **修复触控长按月饼盒直接消失且不返还纸（Closes #5）**：`main.js` 中 `mooncake_box_block` 交互监听不再对 `isFirstEvent === false` 直接放行，改由 6-tick 交互冷却与全阶段拦截保护，防止触控长按交互键绕过空盒保护导致 `farmersdelight:pastry` 直接销毁方块；空盒阶段稳定保留，破坏后固定掉落 3 张纸。
- **收紧饱和效果范围并重做全食物菜系特色 Buff（Closes #6）**：
  - `buffEngine.js` 移除原“所有带舒适/滋养食物默认附赠饱和”的泛滥逻辑，改为仅对高阶 3D 盛宴及少数长流程硬菜（东坡肉、粉蒸肉、台湾牛肉面、腊八粥、莲藕排骨汤）授予显式 `saturationSec`。
  - 新增 `extraEffects` 特色增益体系：辣椒主特征菜品（麻婆豆腐、辣子鸡、回锅肉、宫保鸡丁、剁椒鱼头、麻辣小龙虾、油泼面、螺蛳粉、新疆大盘鸡、左宗棠鸡）及辣火锅底（麻辣牛油锅底、凯里红酸汤锅底）涮出的食物统一授予抗火（`fire_resistance`）；海鲜/水产类（潮汕海鲜粥、松鼠鳜鱼、酸菜鱼、臭鳜鱼、避风塘炒蟹、蚵仔煎、艇仔粥、海鲜馅包子/饺子/粽子）授予水下呼吸 / 潮涌能量 / 海豚的恩惠；其余菜品与锅底按风味区分力量、速度、急迫、伤害吸收、跳跃提升与夜视等特色效果。

## [0.7.6] - 2026-12-21

### 碰撞箱全量接入、摆盘/蘸料碟放置重构、月饼空盒与掀盖、生猪肉片及持筷免碗吃大菜
- **全量接入 `_ref/collision_boxes.json`**：按几何体标识批量同步 33 个方块（14 道摆桌菜品、11 道盛宴/月饼盒、3 款蘸料碟、生肉盘、炒锅、蒸锅、铜/铁火锅及多格组件）的 `collision_box` 与 `selection_box`，保留 5 种作物无碰撞。
- **摆盘与蘸料碟放置逻辑重构**：3 款蘸料碟改用原版 `minecraft:block_placer` 放置（天然支持替换雪、草等可替换方块）；14 道潜行摆桌菜品（`tableDisplay.js`）与生肉盘（`chopsticksSystem.js`）按 `_ref/PlaceFood.js` 模式升级，支持 `isFirstEvent` 去重、11 种草/雪/菌根可替换方块、支撑方块与砧板防冲突校验，以及摆盘后 2-tick 防误食锁。
- **月饼礼盒掀盖与空盒阶段**：为 `mooncake_box_block` 新增 `chinesedelight:lid_open` 状态与第 4 阶段空盒（`food_block_stage = 4`），首次右键仅掀盖不吃月饼；吃完最后一块保留空盒在桌面，破坏已开盒/空盒经 `mooncake_box_leftover.json` 掉落 3 张纸。
- **新增生猪肉片与二次精切链路**：新增 `chinesedelight:raw_pork_slice`（带 `farmersdelight:is_raw_porkchop` 标签，自动兼容麻婆豆腐及全部猪肉炖煮配方，并接入火锅涮煮）与砧板二次精切配方 `farmersdelight:bacon -> chinesedelight:raw_pork_slice`，避开与农夫乐事生猪排切菜冲突。
- **持筷免碗吃盛宴 & 右键投喂加固**：持空竹筷右键 10 道 3D 盛宴方块可直接夹食一份并结算饱食度与双轨增益（无需碗）；将持熟食竹筷右键投喂队友提前至 `beforeEvents.playerInteractWithEntity` 拦截自身进食，避免联机投喂被自己吃掉抢占。

## [0.7.5] - 2026-12-21

### `.local/todo.md` 反馈修复（食物增益、分组、瓷器破坏粒子、返还纸与切菜）
- **补齐 `item_catalog` 与创造物品栏分组**：新增 `behavior_pack/item_catalog/crafting_item_catalog.json` 注册 `chinesedelight:itemGroup.name.seasoning` 分组并收纳 14 款调味品/蘸料/火锅底料；将 `recipe_book`（中华食谱）移出食物栏，与 `hearth_table_center` / `hearth_table_edge` 一并归入 `items / farmersdelight:itemGroup.name.cooker`。
- **食物双轨增益生效**：在 `buffEngine.js` 中补齐 `comfortSec`（生命恢复 I，上限 120s）与 `nourishSec`（抗性提升 I，上限 120s）效果映射，并保持 `showParticles: false`。
- **移除全量瓷器破坏粒子**：从 25 个方块移除 `"texture": "particle_porcelain"` 的 `minecraft:destruction_particles` 定义，交由基岩版默认采用方块 `*` 材质贴图；同步放宽 `tests/validate.mjs` 对该字段的强制检查。
- **月饼礼盒返还纸数量修正**：配方 `"PPP"` 消耗 3 张纸，将 `main.js` 末阶段返还数量从 `1` 改为 `3`。
- **蘸料碟摆放提示与碎牛肉切菜修正**：移除 `chopsticksSystem.js` 摆放蘸料碟时的“已摆放”ActionBar 提示；移除 `cuttingBoardRecipes.js` 中不合理的 `farmersdelight:minced_beef` 切为 `chinesedelight:raw_beef_slice` 配方。

## [0.7.4] - 2026-12-21

### 全量去粒子、摆桌菜品拆分、礼盒音效与手持姿态修复
- **全量移除自定义与运行期粒子**：删除 `resource_pack/particles/` 下 6 个粒子定义与 `resource_pack/textures/particle/` 2 张贴图，清理 `hotpotSystem.js`、`steamerSystem.js`、`wokSystem.js`、`seasoningEffectSystem.js`、`cookwareUtils.js` 的全部 `spawnParticle` 调用。
- **摆桌菜品拆分为 14 个独立方块**：移除多变体 `plated_dish_display`，拆分为 `plated_dish_<name>` 共 14 个独立方块以支持原生 1:1 Pick Block 拾取，同步更新 `tableDisplay.js`、`silkTouchGuard.js`、`main.js` 与双语 `.lang`。
- **月饼礼盒音效改 `cloth`**：新增 `resource_pack/blocks.json` 配置 `"chinesedelight:mooncake_box_block": { "sound": "cloth" }`。
- **手持 `attachables` 1P/3P 动画修复**：将 `bamboo_steamer_lid`、`iron_spatula`、`wok_block` 的 `scripts.animate` 改为互斥的 `c.is_first_person` / `!c.is_first_person`，并重新校准全部工具、筷子与 14 道菜的手持位移、旋转与缩放。
- **静态校验门禁增强（`tests/validate.mjs`）**：新增 `manifest.json` 跨字段版本一致性、`permutations <= 32` 预算、`y_rotation_offset` 与手动 `cardinal_direction` 旋转冲突检测。

## [0.7.3] - 2026-12-21

### 待办第一批修复（火锅、桌子、礼盒、朝向与分组）
- **火锅 `?` 与 2×2/3×3 扶手居中修复**：合并 `pot_scale == 2 || 5` 汤底 permutation（38 → 32，覆盖全部 1..5 尺寸 × 6 种汤底）；将 `corner` 锅耳移至接缝居中位（`pot_scale == 2` 显示、`pot_scale == 5` 隐藏），并在 `edge` 正中新增 `handle` 骨骼（3×3 东西两侧中格居中显示）。
- **餐桌/围炉桌边 Z-fighting 修复**：将 `hearth_table_edge` / `hearth_table_center` 的 `trim_*` 围边从与桌面完全共面的 `y=13..15` 下移至桌面下裙边 `y=11..13`。
- **月饼礼盒开盒阶段显示修复**：拆分 `lid` 骨骼，仅在 `food_block_stage == 0` 满盒状态显示盒盖，取用后可见盒内月饼逐块减少。
- **炒锅朝向统一**：将 `wok_block.json` 的 `y_rotation_offset` 从 `180` 对齐为 `0`，消除与 permutation 旋转的叠加翻转。
- **创造物品栏分组重整**：厨具与工具并入农夫乐事 `farmersdelight:itemGroup.name.cooker` 分组；新建 `chinesedelight:itemGroup.name.seasoning`（中餐调味品）分组收纳调料、蘸料与火锅底料；菜品保持在食物分组。

## [0.7.2] - 2026-12-20

### 3×3 火锅四角汤底与鸳鸯锅双色渲染修复
- **3×3 火锅四角汤底修复**：补齐 `copper_hotpot` 与 `iron_hotpot` 的 `pot_scale == 5`（3×3 四角）× `broth_visual == 1..6` 材质 permutation，解决 3×3 大火锅四角汤底显示为黑铁/纯铜锅底的问题。
- **鸳鸯锅双侧独立显色**：优化 `hotpotSystem.js` 的 `syncHotpotVisuals`，2×2 与 3×3 鸳鸯锅东西两侧分别显示 `leftBroth` 与 `rightBroth` 汤底，1×1 鸳鸯锅优先显示最新注入的锅底。

## [0.7.1] - 2026-12-20

### 实机问题修复与静态门禁增强
- **火锅倒汤紫黑修复**：补齐 `copper_hotpot` 与 `iron_hotpot` 全部 24 组 `(pot_scale × broth_visual)` permutation 的 `"*"` 锅身材质槽，解决 Bedrock 1.26 中 `minecraft:material_instances` 整块覆盖导致的锅身缺贴图问题。
- **蒸锅高度与竹蒸笼无缝贴合**：将 `chinesedelight_steamer_pot.geo.json` 抬高至完整 16px（与碰撞箱齐平），消除上方叠放竹蒸笼的半格悬空。
- **3D 手持模型骨骼与第三人称高度修复**：恢复 `wok_hand`、`steamer_lid`、`bamboo_chopsticks`、`chopsticks_raw`、`chopsticks_cooked` 精确骨骼名以重新绑定手持动画，并校准筷子与菜盘第三人称手部高度（`y=18..19`）。
- **火锅鸳鸯切换交互优化**：持铁锭/铜锭右键火锅取消强制潜行前置，直接右键即可切换单锅/鸳鸯锅。
- **静态校验门禁增强（`tests/validate.mjs`）**：新增 permutation `minecraft:material_instances` 基础 `"*"` 槽完整性检查与 `attachables` 几何体-动画骨骼名交叉校验。

## [0.7.0] - 2026-12-20

### 原版 16×16 像素风全量重构与打包规范升级
- **全量 65 个模型与贴图严格 16×16（1:1 像素密度）重制**：
  - 彻底替换 `v0.6.0` 的 `128×128` 噪点贴图方案，全部 65 个 `.geo.json` 模型及配套贴图按 `1 模型单位 = 1 贴图像素`（16px = 1 格）重新紧凑装箱至 `32×32` 或 `64×64` 画布，对齐整数像素网格与 `0° / ±22.5° / ±45°` 原版旋转角，改用 4 阶手绘像素明暗着色，彻底融入原版 Minecraft 与农夫乐事美术风格。
  - **专项造型修复与重做**：修复铁锅铲铲头结构与骨骼绑定；修复重庆铸铁 3×3 大火锅中心子母锅隔断遮挡；重绘全部 6 张 `16×16` 原版像素风火锅汤底贴图；彻底推翻重做手把羊肉（暖木大盘 + 4 块错落带骨羊排 + 白瓷韭菜花蘸料小碗）与东坡肉（青瓷方盘 + 三层肥瘦纹理 + 十字稻草绳扎结）。
  - 清理 3 张不再使用的旧版 `128×128` 盛宴容器残留贴图（`feast_plate_4_vessel` / `feast_plate_6_vessel` / `feast_pot_4_vessel`）及其 `terrain_texture.json` 废弃索引。
- **发行包归档命名规范升级**：`scripts/pack.mjs` 统一改为 `<ModName>-v<ModVersion>-<GameVersion>.mcaddon`（本版产出 `dist/ChineseDelight-v0.7.0-1.26.0.mcaddon`），末尾明确标注 Minecraft 游戏版本而非支持包版本。

## [0.6.0] - 2026-12-20

### 新增与核心玩法重构
- **Model-First 全量 3D 模型、贴图与 3D 手持握持重构（5 批次全覆盖，零通模）**：
  - 使用 Blockbench 5.2.4 逐一建模并自检，全量替换所有共享通模与扁平贴图，实现 **100% 独立 `.geo.json` + 独立 2 次幂像素贴图**，全模型严格满足 ≤50 cubes、非负 `uv_size`、零缝隙/零悬空与基岩版 `30×30×30` 渲染边界：
    1. **核心厨具与半砖蒸笼（第 1 批）**：铁炒锅（方块+手持独立模型）、中式蒸锅、4 态离散半砖竹蒸笼（`single`/`single_lid`/`double`/`double_lid`）、铁锅铲与竹蒸笼盖 3D 手持 `attachable`。
    2. **铜/铁火锅多方块全系（第 2 批）**：老北京铜火锅与重庆铸铁火锅各拆分为 1×1 与角/边/心共 8 套独立模型与 8 张独立 `128×128` 贴图，2×2（`32×32`）与 3×3（`48×48`）严丝合缝拼接且独立绑定 `broth` 动态汤底。
    3. **围炉餐桌与涮烤配件（第 3 批）**：围炉炉膛桌、红木餐桌（N×M 无缝拼接）、桌面生肉盘（4 种肉类独立 `128×128` 贴图）、3 种独立蘸料碟（辣碟/香油蒜泥/麻酱）与 3 态竹筷（空/夹生食/夹熟食 3D 手持 `attachable` + 握持动画）。
    4. **全量 11 个 3D 盛宴方块（第 4 批）**：佛跳墙（绍兴花雕坛）、潮汕海鲜砂锅粥、云南建水汽锅鸡（中央空心汽嘴）、酸菜鱼大盆、新疆大盘鸡、中秋月饼礼盒、北京烤鸭（6 份）、烤全羊（6 份）、剁椒鱼头（双色剁椒）、松鼠桂鱼、白切鸡（含姜葱蓉小碟）全部独立重建模，彻底移除旧版 3 个盛宴通模。
    5. **全量 14 道可摆桌硬菜 3D 化 + 3D 手持（第 5 批）**：麻婆豆腐、宫保鸡丁、回锅肉、东坡肉（砂盅草绳方肉）、锅包肉、糖醋排骨、辣子鸡、粉蒸肉（荷叶小竹笼）、臭鳜鱼、三杯鸡（黑砂锅九层塔）、避风塘炒蟹、麻辣小龙虾、广式叉烧、手把羊肉全部拥有独立方块模型、独立 `128×128` 贴图与 14 套第一/第三人称 3D 手持 `attachable`，彻底移除旧版 `chinesedelight_plated_dish.geo.json` 通模。
- **中式蒸锅（`chinesedelight:steamer_pot`）与半砖式「1 格 2 笼」竹蒸笼系统重构**：
  - 使用 Blockbench 全新对齐建模中式蒸锅与叠层竹蒸笼（统一八角 14px 直径、128×128 像素贴图，严丝合缝无悬空）：蒸锅置于热源上方，持水桶加一次水即可长效产汽，空铁桶可舀出，破坏方块水消失；加热中的空蒸锅/空蒸笼提供纯氛围水蒸气粒子，无干烧惩罚。
  - **半砖式「1 格 2 笼」**：每个竹蒸笼高半格（8px），手持竹蒸笼右键已有单层蒸笼可原位合笼（`layers: 1 → 2`，动态碰撞箱与选框），4 格方块即可叠满 **8 笼**；所有放取食材、盖盖与搬运交互均限定对准**最顶层笼**。
  - **预装搬笼 & 中间破坏连锁**：潜行空手右键逐笼打包（`2 → 1 → 空气`，物品 Lore 显示内含物），放到蒸笼塔顶自动还原槽位；烹饪途中挖掉中间任意一格蒸笼时，上方所有蒸笼连锁坍塌并按实际笼数完整掉落笼体、食材与蒸笼盖。
  - **盖盖统一计时 & 揭盖 2 倍耗时**：盖上顶盖后整塔统一启动计时；中途掀盖不停止，降为 0.5x 速率（烹饪时间 x2）并从顶层冒出明显原版水蒸气粒子。
- **铜/铁火锅 2×2 / 3×3 全实体模块化拼接与防残影重做**：
  - 彻底移除旧版错位象限模型与隐形占位格（`pot_scale = 0`），改由角/边/心 3 套 16×16 模块化实体方块无缝拼合，实现真 2×2（32×32）与真 3×3（48×48）宴席大锅，所有成员格同步汤底液面、沸腾状态与连续鸳鸯隔板。
  - 升级 8 邻域 BFS 连通刷新与从格孤立自愈逻辑，彻底消除拆锅后残留隐形占位格的问题。
- **蒸笼配方去潦草化（12 种 1 步合成生坯，防潘马斯化）**：
  - 复用农夫乐事小麦面团，新增生包子（4 味）、生饺子（4 味）、生烧卖、生粽子（2 味）、生粉蒸肉共 12 种生坯，工作台 1 步无序合成（单次产 2–4 个），联动附属食材自动作为替代配方并写入图鉴标注。
  - 打通**生饺子三路复用**（蒸笼蒸饺 + 厨锅水煮 + 火锅涮饺）与**生粽子双路复用**（蒸笼 + 厨锅水煮）；白切鸡统一归口厨锅盛宴，清蒸臭鳜鱼保留生鳕鱼直蒸。
- **铁炒锅颠勺反馈**：新增 `tossing` 颠勺状态切换与 4-tick 抬锅位移动画，叠加火焰/烟雾锅气粒子与清脆音效（零实体开销）。
- **游戏内图鉴《中华食谱》（`chinesedelight:recipe_book`）**：工作台用 `书 + 大葱` 合成，基于 `@minecraft/server-ui` 2.0.0 稳定版动态渲染 6 大分章，同步显示联动前置标注；并修复 `zh_CN.lang` 中 6 处 v0.5.0 乱码词条，全面升级 `docs/` 百科至 MC百科规范。

## [0.5.1] - 2026-12-20

### 模型重做与实机体验修复
- **老北京铜火锅 & 重庆铸铁火锅模型重做**：全面替换简陋方盒造型，升级为八角圆润紫铜锅（带镂空炭炉底座、标志性高耸锥形铜烟囱、锤纹紫铜/亮黄铜贴图与双耳）与厚重八角黑铸铁老灶锅（带四只矮铁脚、铆钉双耳、太极 S 形阶梯鸳鸯隔板与哑光铸铁贴图）。
- **2×2 火锅四象限零漂移架构**：为铜/铁火锅新建 1/4 象限拼接模型（`copper_hotpot_q` / `iron_hotpot_q`），4 格各自严格在 `[-8, +8]` 内旋转拼接成直径近 2 格的宴席大锅，彻底消除 2×2 时的位置漂移与越界风险。
- **围炉餐桌桌腿镜像修复与无缝桌面连接**：修正 Bedrock 几何 X 轴左右镜像导致的桌腿与雕花边沿错位问题，全部外角桌腿与边沿现在严格按多方块外轮廓生成；重绘无边框无缝红木木纹桌面并配合外沿 3D 攒边金线收口，拼成任意 `N×M` 或 L 型大桌都能连成一整块无缝桌面。
- **创造模式中键复制防护与文案精简**：新放置的火锅自动重置汤底/沸腾/隐形从格状态，直接放置的肉盘与蘸料碟自动初始化状态，创造模式食用熟食筷子后自动还原为空竹筷；精简筷子命名、Lore 与 ActionBar 提示为克制的原版/乐事风格。

## [0.5.0] - 2026-12-19

### 新增与交互重做
- **零副手「筷子状态机」涮火锅仪式**：彻底告别基岩版副手操作痛点，改为单手主手连贯闭环：
  1. **桌面生肉盘摆盘**：手持生肥牛片、生羊肉片、生鱼片或豆腐块，潜行右键桌面摆出 3D 生肉盘（每盘最多叠放 8 片，4 层视觉随剩余片数实时递减）；持空竹筷右键夹取 1 片，竹筷切换为「夹生食竹筷」。
  2. **沸腾火锅现涮**：持「夹生食竹筷」右键沸腾的铜/铁火锅，七上八下瞬间涮熟并转为「夹熟食竹筷」（记录食材、汤底与浓汤老底加成，并动态更新物品名称与 Lore）；原有“直接下菜→空竹筷捞起”同样捞到筷子上，方便先蘸料再吃。
  3. **桌面 3D 蘸料碟（每碟 16 次）**：手持麻酱蘸料碗、香油蒜泥碟或辣椒干碟右键桌面直接摆放 3D 蘸料碟（液面分 3 档递减）；持「夹熟食竹筷」右键蘸酱，每碟支持 16 次蘸取，见底自动消失并返还木碗；吃烤肉片或麻酱烤肉卷饼时也会自动联动周围 2.5 格内的桌面蘸料碟。
  4. **入口食用与联机投喂**：长按右键直接吃掉筷子上的熟食（`0.8s` 食用后自动还原为空竹筷并结算饱食度、锅底与蘸料 Buff），或右键队友直接投喂。
- **修复重庆铸铁火锅与老北京铜火锅放大显示问号**：收紧 `2×2` 与 `3×3` 状态的 `minecraft:transformation` 缩放与平移参数，确保全部几何顶点严格落在基岩版 `30×30×30`（`[-15, +15]`）客户端渲染上限内，并在 `tests/validate.mjs` 新增变换后几何边界静态门禁。

## [0.4.5] - 2026-12-19

### 调整与文档同步
- **香油与麻酱配方调整**：将香油配方改为 `花生 ×3 + 玻璃瓶`，麻酱配方改为 `花生 ×2 + 大豆 + 玻璃瓶`，移除原先借用的小麦种子（不新增多余作物，复用已有油料作物）。
- **百科文档与进度同步**：修正 `docs/Crops-and-Ingredients.md` 中过时的砧板切片配方表（对齐农夫乐事粗切件二次精切），补齐 `docs/Dishes-and-Feasts.md` 中 v0.4 新增的 13 种饼类、烤肉片、蘸料与饮品清单并统一 `docs/Home.md` 菜品总数；同步更新 `PROGRESS.json` 里程碑记录。

## [0.4.4] - 2026-12-19

### 修复与兼容优化
- **工作台容器返还修复**：将 13 条消耗玻璃瓶或木碗的配方改为有序多产物，合成时正确返还空玻璃瓶或木碗；精简厨锅鸡蛋配方冗余项，统一通过原版鸡蛋标签兼容全系列鸡蛋。
- **全作物生存获取**：非创造模式割矮草、高草、蕨或大型蕨时，按 12.5% 概率随机掉落全部 5 种中餐作物初始种源（辣椒种子、大葱、大豆、红豆、花生），不覆盖原版战利品表，旧存档立即可用。
- **乐事生态标签与砧板兼容**：全面对齐 74+ 项生态通用标签（作物、豆制品、酱料、面点、汤底与肉片等）；消除砧板与农夫乐事主包的生肉切片冲突，支持主包肉片直接接入火锅、铁炒锅与竹蒸笼。
- **本地化与资源规范**：修复 v0.4 新增 13 项物品的译名键格式、移除英文译名多余括号并清理行为包冗余方块译名；补齐行为包与资源包图标，移除 1 张未引用的冗余方块贴图。

## [0.4.3] - 2026-12-19

### 新增与优化
- **花生改为可种植 4 阶段农作物**：`chinesedelight:peanut` 支持直接种植在耕地与沃土耕地上，新增 `peanut_crop` 方块、4 阶段生长贴图与收获掉落表（成熟收 2–4 个）；保留 8% 割草掉落作为生存初始种源。
- **瓶装图标重绘**：`麻酱`、`香油`、`冰镇酸梅汤` 换用原版瘦长玻璃瓶比例的高清像素图标。

## [0.4.2] - 2026-12-19

### 新增与视觉重做
- **围炉餐桌（N×M 自由拼桌）**：新增可独立合成的「红木餐桌」与「围炉炉膛桌」，自动拼接边角雕花与外角桌腿。
- **铜/铁火锅重做**：改为低沿宽口造型，支持 `1×1 / 2×2 / 3×3` 自动缩放、6 种汤底贴图、沸腾气泡/蒸汽粒子、“浓汤老底”增益、副手/背包竹筷快涮与联机喂食。
- **新增 13 种食物与调料**：麻酱、香油、麻酱烧饼、酱香饼、葱花饼、烤肥牛片、烤羊肉片、烤鱼片、麻酱蘸料碗、香油蒜泥碟、辣椒干碟、麻酱烤肉卷饼、冰镇酸梅汤；所有生/熟肉片食用耗时减半（`0.8s`），副手蘸料碟与烤肉/火锅联动。
- **渲染与校验修复**：补齐炒锅贴图比例、清理全模型反向 UV、新增 7 种破坏粒子、修复火锅混用 `render_method` 警告与 15 条配方格式问题；通过 BDS `1.26.71.1` 单测与 12 附属混测（0 报错 0 警告）。

## [0.3.2] - 2026-12-19

### 修复
- 修复酱油、辣椒油等 20 条多份厨锅配方因 `count: 2` 导致放入/取出刷物品的严重漏洞（统一改为 `amount: 2, count: 1`）
- 为酱油、红油辣椒酱、豆浆补充 `farmersdelight:remainder` 组件与工作台/炒锅空瓶返还
- 修复烤全羊吃完不返还碗、月饼礼盒用完不返还纸的问题
- 全仓鸡蛋配方（厨锅、工作台、铁炒锅、竹蒸笼）统一兼容棕色蛋与蓝色蛋
- 修复中式铁炒锅锅把朝向相反问题，并修正 5 处方块模型的微负 Y 坐标

## [0.3.1] - 2026-12-19

### 修复与调整
- **原版生肉厨锅配方修复**：为所有使用生猪肉、生鸡肉、生牛肉、生羊肉的厨锅配方补齐原版生肉物品匹配，解决原版生肉无法下锅的问题。
- **本地化警告与译名规范**：移除 `zh_CN.lang` 与 `en_US.lang` 中所有 `#` 注释行以消除基岩版解析警告（Fixes #1）；统一盛宴方块与分装译名为 `盘装/碗装` 风格并去除粽子、饺子、包子名称中的括号。
- **食物增益简化为原版饱和**：移除自定义舒适/滋养脚本轮询与 ActionBar 刷屏提示，改为直接施加原版 `饱和` 状态效果（保留美龄粥净化与汤品即时回血）。
- **厨锅菜谱 UI 修复**：将 7 处静态卷心菜贴图替换为农夫乐事原生的 `@is_cabbage_anim` 轮播动画。
- **竹蒸笼投料提示**：手持不支持物品右键竹蒸笼时给出可蒸原料提示。

## [0.3.0] - 2026-12-19

### Added
- **10 道多人盛宴专属 3D 模型与 128×128 像素贴图**：全部升级为基于 Blockbench 雕刻的独立 3D 模型与单模型 `bone_visibility` 逐份递减架构，覆盖北京烤鸭、烤全羊、剁椒鱼头、松鼠桂鱼、白切鸡、新疆大盘鸡、佛跳墙（绍兴酒坛）、酸菜鱼（深蓝大瓷盆）、汽锅鸡（建水紫陶中空蒸汽嘴）与潮汕海鲜砂锅粥（广式双耳砂锅）。
- **玩家向 Wiki 百科（`docs/`）**：新增 `docs/Home.md`、`docs/Crops-and-Ingredients.md`、`docs/Cookware-Guide.md`、`docs/Dishes-and-Feasts.md` 与 `docs/Addon-Compatibility.md`，完整收录农作物、三大厨具机制、全量菜品双轨增益表与 9 款乐事附属联动指南。

### Changed
- **共享餐具模板与桌摆展示升级**：重构 `chinesedelight_feast_plate_4`、`chinesedelight_feast_plate_6`、`chinesedelight_feast_pot_4` 与 `chinesedelight_plated_dish` 为 128×128 器皿贴图 + `"vessel"` / `"*"` 双材质槽架构；全部 14 道潜行摆桌硬菜同步升级为立体青花瓷盘与多层菜丘造型。
- **盛宴方块状态精简**：10 个盛宴方块由多模型切换迁移为单模型 `bone_visibility`，精简 permutation 数量并移除冗余旧模型 `chaoshan_seafood_porridge.geo.json`。


## [0.2.0] - 2026-12-19

### Added
- **9 款兄弟附属软兼容体系（`feat/addon-compat`）**：保留纯原版 + `FarmersDelight V5.0.5+` 兜底，无前置硬依赖、未安装时零报错，实装对 9 款 `V5.0.x (1.26.0+)` 乐事兄弟附属的双向软联动：
  - **海鲜三联**：`CrabbersDelight`（蟹农乐事）、`OceansDelight`（海洋乐事）、`Oceanic Delight`（海之乐事）接入海鲜菜、佛跳墙、潮汕砂锅粥、竹蒸笼海鲜点心及鸳鸯火锅涮品。
  - **蔬果油醋互通**：`Dumplings Delight`（饺子乐事）、`RusticDelight`（乡村乐事）、`CornDelight`（玉米乐事）、`Pineapple Delight`（凤梨乐事）实现双向 Tag 互通与正宗配料提速配方。
  - **酒茶联动**：`Brewin'AndChewin'`（饮酒作乐，米酒/泡菜）与 `TeaAroma`（茶韵，竹叶）接入厨锅/铁炒锅/蒸笼联动。
- **无头 BDS 端到端与 11 包多排序矩阵测试基建**：新增 `tests/e2e-bds.mjs`（85 物品握持与食用/双轨 Buff、20 方块放置、盛宴取食、摆桌/收盘、铁炒锅、叠层蒸笼、双态火锅及农夫乐事厨锅全链路实机验证）与 `tests/e2e-compat-matrix.mjs`（11 包静态冲突分析 + 5 组典型加载顺序实机矩阵回归）。
- **联动单一事实源与静态校验**：新增 `behavior_pack/scripts/data/compatRegistry.js`，并在 `tests/validate.mjs` 扩展外部物品白名单与全厨具校验。

### Changed
- **兼容数值平衡与防刷菜加固**：
  - 厨锅（`cookingPotRecipes.js`）与铁炒锅（`wokRecipes.js`）正宗配料联动配方统一收口为 `count: 1`，将正宗调料/配菜的收益调整为缩短烹饪时间、提升经验或减少翻炒次数（避免单份主肉凭空翻倍产出）。
  - 竹蒸笼（`steamerRecipes.js`）修正 `tea_aroma:bamboo_leaves` 为 `竹叶素粽`（杜绝树叶直接变肉粽）；`raw_crab` / `raw_clawster` 蒸笼单格直蒸改为海鲜蒸点（不再绕过多原料硬菜配方直接白嫖避风塘炒蟹与油焖大虾）。
  - 双态火锅（`hotpotRecipes.js`）将蟹/小龙虾涮菜饱食度上限对齐基础天花板 `7`。

### Fixed
- 修复 `tableDisplay.js` 与 `steamerSystem.js` 误订阅不存在的 `world.beforeEvents.itemUseOn` 导致脚本加载异常的问题，迁移至 `playerInteractWithBlock` + `event.player`。
- 补齐 4 个作物方块基础 `minecraft:material_instances` 定义，消除 BDS Content Log 报错。
- 修复 `bamboo_chopsticks.json` 合成产出 `count: 2` 与 `max_stack_size: 1` 冲突的问题。
- 修复 `iron_spatula`、`wok_block`、`iron_hotpot` 与原版工作台合成表冲突的问题。
- 在 `main.js` 正式注册 `chinesedelight:interact` 自定义方块组件并绑定至 5 个厨具/摆桌方块。

## [0.1.0] - 2026-12-19

### Added
- **M0 基建与自动化校验**：初始化 `chinesedelight` Add-On 骨架，对齐 `FarmersDelight V5.0.5+`（`min_engine_version: [1, 26, 0]`、`@minecraft/server: 2.4.0`），接入 `world.afterEvents.worldLoad` + `scriptevent` 异常隔离注册通道、全量静态校验 `tests/validate.mjs` 与纯净打包脚本 `scripts/pack.mjs`。
- **M1 作物、中间食材、双轨增益与 7 款粥品**：实装辣椒、大豆、大葱、红豆 4 种作物与花生掉落，豆腐/豆浆/酱油/红油辣酱/红酸汤底/粗陶砂锅中间节点，Script API 舒适/滋养双轨增益引擎，以及 7 款中式粥品与首批厨锅 UI 注入。
- **M2 43 道核心名菜与 9 道 3D 盛宴**：实装 9 道多人 3D 盛宴方块、14 道可潜行摆桌的碗盘硬菜、12 道主食/小吃（含 4 大馅料标签压缩与月饼礼盒）及 8 道海外中餐变式精选。
- **M3 三大中式功能厨具**：实装中式铁炒锅与铁锅铲、4 层叠放竹蒸笼与竹盖、铜/铁双态火锅（清汤/鸳鸯原位切换、6 汤底、竹筷捞食与 6 格围炉光环）。
- **M4 3D 精修模型、全量像素图标与发行收口**：
  - 通过 Blockbench 升级 5 套旗舰 3D 模型与贴图（铁炒锅、竹蒸笼、铜火锅、铁火锅、月饼礼盒）。
  - 升级全量 85 张 `16×16` 物品图标为农夫乐事统一像素风格。
  - 完成 8 道水产菜品原版回退配方验证与 60 道熟食双轨增益/饱食度梯度审计，产出纯净发行包 `dist/ChineseDelight-v0.1.0.mcaddon`。
