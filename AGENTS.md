# 中餐乐事（Chinese Delight）项目开发协定

本项目为《Minecraft: Bedrock Edition》（`1.26.0+`）的 `FarmersDelight V5.0.5+` 附属 Add-On，继承上级 `../../AGENTS.md` 与 `../AGENTS.md` 的全部规范，并按需加载祖先技能目录 `../../.agents/skills/`（`mcbe-addon-pitfalls`、`mcbe-bds-e2e`、`mcbe-creator-docs`、`blockbench-mcp-modeling`）与 `../.agents/skills/`（`farmersdelight-addon`）。

## 1. 架构边界与技术白名单
- **命名空间**：全小写 `chinesedelight:<id>`，零覆写原版与主包资产。
- **清单与脚本基线**：`format_version: 2`、`min_engine_version: [1, 26, 0]`、`@minecraft/server: 2.4.0`、RP `pack_scope: "world"`、`capabilities: ["pbr"]`；BP/RP 双向互引，不硬编码主包 UUID。
- **主包复用契约**：
  - 厨锅、砧板、煎锅/炉灶配方通过 `world.afterEvents.worldLoad` + `system.runTimeout(..., 1)` 派发 `farmersdelight:*` scriptevent 注册；厨锅键名必须使用 `identifer`（无第二个 `i`）。
  - 厨锅菜谱 UI（`resource_pack/ui/cooking_pot.json`）复用主包 `cooking_pot.cooking_pot_recipe_cell`（原生支持 `$cell0`–`$cell5` 共 6 槽）。
  - 3D 盛宴方块与切片饼糕优先复用主包 `farmersdelight:dish` 与 `farmersdelight:pastry` 组件。
  - 双轨增益（Comfort 舒适 / Nourishment 滋养）由本包 `@minecraft/server: 2.4.0` 定时循环模拟实现（主包无原生效果 ID）。
- **统一主干分支（`master`）**：原 `feat/addon-compat` 已合并入 `master`，默认单包纯独立运行（仅需原版 `1.26.0+` + `FarmersDelight V5.0.5+`），同时通过 `behavior_pack/scripts/data/compatRegistry.js` 软兼容 9 款社区 `V5.0.x (1.26.0+)` 乐事附属，未安装时自动走原版/主包兜底，并由 `tests/validate.mjs` 对外部物品 ID 执行白名单门禁校验。
- **纯数据模块约束**：`behavior_pack/scripts/data/*.js` 严禁在顶层导入 `@minecraft/server` 或其他游戏运行时模块，以确保 Node 侧校验脚本可直接静态加载。

## 2. 目录与文档分层
- `behavior_pack/`、`resource_pack/`：运行时 Add-On 资产。
- `tests/validate.mjs`：全量自动化校验脚本（JSON UTF-8 无 BOM、UUID 互引、JS 语法、配方字段与 `chinesedelight:*` ID/粒子/贴图闭环校验）。
- `scripts/pack.mjs`：纯净 `.mcaddon` 打包脚本（输出至 `dist/`，正斜杠路径，排除 `.local/` 与 `tests/`）。
- `.local/`（不入库）：`SPEC.md`（全量架构与冻结 ID 表）、`compliance-baseline.md`（合规基线）及过程计划。
- `PROGRESS.json`：里程碑进度跟踪，单次会话聚焦当前 `active_milestone`。

## 3. 验收、打包与 Git 纪律
- **默认验收命令**：`node tests/validate.mjs`（必须返回退出码 `0`）。
- **纯净打包命令**：`node scripts/pack.mjs`（按 `<ModName>-v<ModVersion>-<GameVersion>.mcaddon` 产出，如 `dist/ChineseDelight-v0.7.0-1.26.0.mcaddon`，末尾为游戏版本 `min_engine_version` 而非支持包版本）。
- **Git 提交前门禁**：仓库已配置 `.githooks/pre-commit`，自动拦截 `.local/`、本机绝对路径与疑似密钥，并执行 `node tests/validate.mjs`。
- **Worker 派单边界**：使用 OpenCode 批量落盘 JSON/贴图索引/配方数据或脚本样板时，严格限定文件白名单与 `.local/SPEC.md` 冻结 ID，禁止 Worker 执行 `git commit` 或触碰 `.local/`，退出后由主模型审查 `git diff` 并运行 `node tests/validate.mjs` 验收。
