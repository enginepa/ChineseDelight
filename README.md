# 中餐乐事（Chinese Delight）

面向《Minecraft: Bedrock Edition》（1.26.0+）的农夫乐事（`FarmersDelight V5.0.5+`）中华料理附属 Add-On。

- **命名空间**：`chinesedelight`
- **版本**：`0.2.0`
- **引擎基线**：`min_engine_version: [1, 26, 0]`、`@minecraft/server: 2.4.0`
- **作者**：`Engine`
- **加载顺序**：请在游戏内将本附属的 **资源包置于 `FarmersDelight V5.0.5+` 主包上方**（以保证厨锅 UI 菜谱书正常追加显示；行为包加载顺序已通过 11 包 5 组乱序实机验证，任意排序均可正常运行）。

## 核心内容

- **基础作物与中间食材**：新增辣椒、大豆、大葱、红豆 4 种作物与花生掉落，配套豆腐、豆浆、酱油、红油辣酱、红酸汤底、粗陶砂锅及肉片/鱼片等中间节点。
- **60 道中式佳肴与双轨增益**：
  - **7 款中式粥品**（含潮汕海鲜砂锅粥 3D 盛宴方块）
  - **9 道 3D 多人盛宴方块**（复用 `farmersdelight:dish` 逐份取用机制）
  - **14 道碗盘硬菜**（支持潜行右键摆桌装饰交互）
  - **12 道快手主食与国民小吃**（含肉/素/甜/海鲜 4 大馅料压缩与 4 切片月饼礼盒）
  - **8 道海外中餐变式精选**
  - **双轨增益引擎**（`buffEngine.js` + `foodEffects.js`）：覆盖全部 60 道熟食，提供舒适（Comfort 60–360s）与滋养（Nourishment 120–480s）双轨效果，无额外第三方模组依赖（水产菜品内置原版鳕鱼/鲑鱼/鹦鹉螺壳回退配方）。
- **三大中式功能厨具（Blockbench 3D 模型）**：
  - **中式铁炒锅与铁锅铲**：无 GUI 投料、翻炒 2–3 次出锅，动态显示锅内食材。
  - **叠层竹蒸笼与竹盖**：最高 4 层叠放、加盖提速 2×、Actionbar 实时预览各层蒸制进度。
  - **双态中式火锅（铜锅 / 铁锅）**：支持原位切换清汤/鸳鸯锅、6 款中式汤底、竹筷捞食、6 格围炉光环及冷锅/菌汤边界机制。
- **统一像素美术资产**：5 套 Blockbench 精修 3D 厨具/礼盒 `.geo.json` 模型与贴图 + 全量 85 张农夫乐事风格 `16×16` 物品图标 + 完整中英双语翻译。

## 目录结构

```text
ChineseDelight/
├── behavior_pack/
│   ├── manifest.json
│   ├── blocks/                          # 作物、9 道 3D 盛宴、月饼礼盒与三大厨具方块
│   ├── items/                           # 食材、调料、器具与 60 道中式料理物品
│   ├── recipes/                         # 原版合成与工作台配方
│   ├── scripts/
│   │   ├── main.js
│   │   ├── data/                        # 厨锅/砧板/铁炒锅/蒸笼/火锅/摆桌/双轨增益数据表
│   │   ├── register/recipeRegister.js   # scriptevent 异常隔离注册通道
│   │   └── systems/                     # 铁炒锅、蒸笼、火锅、摆桌、花生掉落与双轨增益系统
│   └── texts/
├── resource_pack/
│   ├── manifest.json
│   ├── models/blocks/                   # Blockbench 3D 厨具与盛宴模型
│   ├── textures/                        # 85 张 16×16 物品图标与方块贴图
│   ├── particles/
│   ├── ui/cooking_pot.json              # 农夫乐事厨锅菜谱 UI 注入
│   └── texts/
├── scripts/pack.mjs                     # 纯净 .mcaddon 打包脚本
├── tests/validate.mjs                   # 自动化静态校验脚本
├── AGENTS.md
├── PROGRESS.json
├── README.md
└── CHANGELOG.md
```

## 本地校验与打包

```powershell
# 全量静态校验（JSON/UUID/脚本语法/配方ID与粒子贴图闭环）
node tests/validate.mjs

# 产出纯净发行包 dist/ChineseDelight-v0.2.0.mcaddon
node scripts/pack.mjs
```

## 分支策略与广泛生态联动（`feat/addon-compat`）

- **`master` 分支**：纯独立版，仅依赖原版 Minecraft Bedrock `1.26.0+` 与 `FarmersDelight V5.0.5+`，零外部附属前置。
- **`feat/addon-compat` 分支**：广泛联动版，在保留全量原版兜底的前提下，通过 `compatRegistry.js` + 双向 `farmersdelight:*` Tag 互通 + 厨锅原生数组 OR 匹配，软兼容 9 款 `V5.0.x (1.26.0+)` 兄弟附属（未安装对应附属时零报错）：
  - **海鲜水产**：蟹农乐事（`crabbersdelight`）、海洋乐事（`oceansdelight`）、海之乐事（`oceanic_delight`）
  - **高频蔬果油醋**：饺子乐事（`dumplings_delight`）、乡村乐事（`rusticdelight`）、玉米乐事（`corn_delight`）、凤梨乐事（`pineapple_delight`）
  - **酒水与茶饮**：饮酒作乐（`brewinandchewin`）、茶韵（`tea_aroma`）

## 许可证（License）

本项目采用 [GNU General Public License v3.0](LICENSE)（GPL-3.0）开源协议。
