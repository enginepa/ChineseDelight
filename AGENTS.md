# 中餐乐事（Chinese Delight）项目开发协定

本项目为《Minecraft: Bedrock Edition》（`1.26.0+`）的 `FarmersDelight V5.0.5+` 附属 Add-On，继承上级工作区 `AGENTS.md` 与 `Delight/AGENTS.md` 的全部规范。按需启用技能：`farmersdelight-addon`、`mcbe-creator-docs`、`mcbe-addon-pitfalls`、`mcbe-vanilla`、`mcbe-bds-e2e`、`blockbench-mcp-modeling`、`mcbe-pixel-icons`。

## 1. 架构边界与技术约束

- **命名空间与署名**：全小写 `chinesedelight:<id>`，零覆写原版与主包资产；原创内容作者为 `Engine`，许可协议 `GPL-3.0`（参考第三方附属时保留原作者声明与致谢）。
- **清单与脚本基线**：`min_engine_version: [1, 26, 0]`、`@minecraft/server: 2.4.0`、`@minecraft/server-ui: 2.0.0`、RP `pack_scope: "world"` 与 `capabilities: ["pbr"]`；不硬编码主包 UUID，置于主包上方加载。
- **主包复用契约**：
  - 厨锅、砧板、煎锅/炉灶配方通过 `world.afterEvents.worldLoad` + `system.runTimeout(..., 1)` 派发 `farmersdelight:*` scriptevent 注册；厨锅键名必须使用 `identifer`（无第二个 `i`）。
  - 厨锅菜谱 UI（`resource_pack/ui/cooking_pot.json`）复用主包 `cooking_pot.cooking_pot_recipe_cell`（原生支持 `$cell0`–`$cell5` 共 6 槽）。
  - 3D 盛宴方块与切片饼糕复用主包 `farmersdelight:dish` 与 `farmersdelight:pastry` 组件。
  - 双轨增益（Comfort 舒适 / Nourishment 滋养）由本包 `@minecraft/server` 定时循环模拟实现（主包无原生效果 ID）。
- **独立运行与软兼容**：默认单包独立运行（仅需原版 `1.26.0+` + `FarmersDelight V5.0.5+`），通过 `behavior_pack/scripts/data/compatRegistry.js` 软兼容社区乐事附属（未安装时走原版/主包兜底），并由 `tests/validate.mjs` 校验外部物品 ID 白名单。
- **纯数据模块约束**：`behavior_pack/scripts/data/*.js` 严禁在顶层导入 `@minecraft/server` 或其他游戏运行时模块，确保 Node 侧校验脚本可直接静态加载。
- **模型与交互约束**：
  - 按状态显隐的分层部件（如容器底与可消耗食材）采用零体积重叠拆层；确需相交的轴对齐立方体，非共面间距须 `>= 0.10` 模型单位。
  - 手持 3D 模型中任意骨骼使用 `binding` 时，文件 `format_version` 须 `>= "1.16.0"`。
  - 交互前置状态不满足时显式提前返回，禁止绕过容器状态直接读取玩家背包的隐式回退逻辑。
  - 变更版本号时同步更新 `behavior_pack/manifest.json`、`resource_pack/manifest.json` 与 `README.md`。

## 2. 目录分层

- `behavior_pack/`、`resource_pack/`：运行时 Add-On 资产。
- `tests/validate.mjs`：全量静态验收脚本（UTF-8 无 BOM、UUID 互引、JS 语法、配方字段与 `chinesedelight:*` ID/粒子/贴图闭环）。
- `tests/e2e-bds.mjs`、`tests/e2e-compat-matrix.mjs`：无头 BDS 端到端与多包加载顺序矩阵脚本。
- `scripts/pack.mjs`：纯净 `.mcaddon` 打包脚本（输出至 `dist/`，正斜杠路径，排除 `.local/` 与 `tests/`）。
- `docs/`、`README.md`、`CHANGELOG.md`：对外文档与变更记录。
- `.local/`（不入库）：本机内部过程资料与合规基线（如 `compliance-baseline.md`、`todo.md`）。

## 3. 验证、打包与协作边界

- **验收命令**：`node tests/validate.mjs`（必须返回退出码 `0`）。
- **打包命令**：`node scripts/pack.mjs`（先自动运行校验，再按 `<ModName>-v<ModVersion>-<GameVersion>.mcaddon` 输出至 `dist/`，末尾为 `min_engine_version`）。
- **Git 钩子现状**：本仓已启用 `core.hooksPath = .githooks`；`.githooks/pre-commit` 会拦截 `.local/`、反斜杠本机路径（正则仅覆盖 `Users|Project|AppSuite|Temp|Docs` 五个顶层目录）与疑似密钥并执行 `node tests/validate.mjs`，且暂未覆盖正斜杠盘符路径（`<盘符>:/...`），提交前仍需人工复核。
- **Worker 派单边界**：委派批量实现任务时，须显式限定文件白名单并禁止 Worker 执行 `git commit`、`git push` 或修改 `.local/`；结束后由主模型审查 `git diff` 并运行 `node tests/validate.mjs` 验收。
