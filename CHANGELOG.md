# Changelog

## [0.1.0-compat] - 2026-12-19 (`feat/addon-compat` 分支)

### Added
- **广泛生态软兼容分支策略**：保留 `master` 主分支的纯独立性（仅依赖原版 + 农夫乐事），在 `feat/addon-compat` 分支实装对「我要玩乐事」群内 9 款 `V5.0.x (1.26.0+)` 兄弟附属的全面软联动（未安装对应附属时自动走原版/农夫乐事兜底，零报错）：
  - **海鲜三联**：`CrabbersDelight`（蟹农乐事）、`OceansDelight`（海洋乐事）、`Oceanic Delight`（海之乐事）全面接管 8 道海鲜菜、佛跳墙、潮汕砂锅粥、竹蒸笼直蒸海鲜及鸳鸯火锅海鲜涮品。
  - **蔬果油醋互通**：`Dumplings Delight`（饺子乐事，大葱/大白菜/韭菜/茄子/陈醋）、`RusticDelight`（乡村乐事，青红黄椒/食用油/土豆片）、`CornDelight`（玉米乐事）、`Pineapple Delight`（凤梨乐事）实现双向 Tag 互通与高产联动配方。
  - **酒茶联动**：`Brewin'AndChewin'`（饮酒作乐，米酒/泡菜）接入东坡肉、三杯鸡与酸菜鱼高产配方；`TeaAroma`（茶韵，竹叶）接入真竹叶包粽子。
- **联动单一事实源与自动化校验**：新增 `behavior_pack/scripts/data/compatRegistry.js`，并在 `tests/validate.mjs` 中新增全厨具与外部物品 ID 白名单校验。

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
