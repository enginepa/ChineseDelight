# 中餐乐事（Chinese Delight）

面向《Minecraft: Bedrock Edition》（1.26.0+）的农夫乐事（`FarmersDelight V5.0.5+`）附属 Add-On。

- **命名空间**：`chinesedelight`
- **版本**：`0.1.0`（初始化骨架）
- **引擎基线**：`min_engine_version: [1, 26, 0]`、`@minecraft/server: 2.4.0`
- **作者**：`Engine`
- **加载顺序**：请在游戏内将本附属的 **行为包与资源包置于农夫乐事主包上方加载**。

## 目录结构

```text
ChineseDelight/
├── behavior_pack/
│   ├── manifest.json
│   ├── scripts/
│   │   ├── main.js
│   │   ├── data/
│   │   │   ├── cookingPotRecipes.js     # 厨锅配方（scriptevent farmersdelight:cooking_pot_recipe）
│   │   │   ├── cuttingBoardRecipes.js   # 砧板配方（scriptevent farmersdelight:cutting_board_recipe）
│   │   │   └── cookRecipes.js           # 煎锅/炉灶配方（scriptevent farmersdelight:cook）
│   │   └── register/
│   │       └── recipeRegister.js
│   └── texts/
├── resource_pack/
│   ├── manifest.json
│   ├── textures/
│   │   ├── item_texture.json
│   │   └── terrain_texture.json
│   └── texts/
├── scripts/
│   └── pack.mjs                         # 纯净 .mcaddon 打包脚本
├── tests/
│   └── validate.mjs                     # 自动化校验脚本（JSON/UUID/JS/配方与资产闭环）
├── AGENTS.md
├── PROGRESS.json
├── README.md
└── CHANGELOG.md
```

## 后续扩展约定

1. 新增食材/菜品时在 `behavior_pack/items/` 与 `resource_pack/textures/items/chinesedelight/` 落盘，并在 `item_texture.json` 注册贴图短名；可复用主包创造栏分组（如 `farmersdelight:itemGroup.name.miscFood`）。
2. 新增厨锅配方后，同步创建 `resource_pack/ui/cooking_pot.json` 注入菜谱界面（主包模板原生支持 `$cell0`–`$cell5` 共 6 槽）。
3. 新增煎锅/炉灶输入物品时，补齐 `resource_pack/particles/skillet/skillet_<name>.particles.json` 与 `stove/stove_<name>.particles.json`。
4. 新增非方块砧板输入物品时，补齐 `<ns>:<name>` 展示粒子文件。

## 本地校验与打包

```powershell
# 全量静态校验（JSON/UUID/脚本语法/配方ID与粒子贴图闭环）
node tests/validate.mjs

# 产出纯净发行包 dist/ChineseDelight-v<version>.mcaddon
node scripts/pack.mjs
```
