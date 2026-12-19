# Changelog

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
