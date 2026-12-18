# Changelog

## [0.1.0] - 2026-12-19

### Added
- 初始化中餐乐事（`chinesedelight`）Add-On 基础骨架，对齐 `FarmersDelight V5.0.5`（`min_engine_version: [1, 26, 0]`、`@minecraft/server: 2.4.0`、`pack_scope: "world"`、`capabilities: ["pbr"]`）。
- 接入原生 `world.afterEvents.worldLoad` + `scriptevent` 三类配方注册通道（支持单条异常隔离与 `system.sendScriptEvent` 优先派发）。
- 新增 `tests/validate.mjs` 全量自动化校验脚本（JSON UTF-8 无 BOM、UUID 唯一性与双向依赖、脚本语法、乐事配方字段及 `chinesedelight:*` ID/粒子/贴图闭环校验）。
- 新增 `scripts/pack.mjs` 纯净 `.mcaddon` 打包脚本、项目级 `AGENTS.md`、`PROGRESS.json` 与 `.githooks/pre-commit` 提交前门禁。
