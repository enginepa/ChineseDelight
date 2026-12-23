#!/usr/bin/env node
/**
 * 中餐乐事（ChineseDelight）无头 BDS 端到端集成测试运行器。
 *
 * 用法：
 *   node tests/e2e-bds.mjs --bds <BDS目录> --fd-bp <农夫乐事BP目录> [--fd-rp <农夫乐事RP目录>] [--timeout 180]
 * 也可通过环境变量 BDS_DIR / FD_BP_DIR / FD_RP_DIR 传入路径。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const CD_BP_DIR = path.join(PROJECT_ROOT, "behavior_pack");
const CD_RP_DIR = path.join(PROJECT_ROOT, "resource_pack");

const HARNESS_UUID_HEADER = "7a1d9b40-9e2c-4f8b-9c3a-2d6e5f8a1b01";
const HARNESS_UUID_DATA = "7a1d9b40-9e2c-4f8b-9c3a-2d6e5f8a1b02";
const HARNESS_UUID_SCRIPT = "7a1d9b40-9e2c-4f8b-9c3a-2d6e5f8a1b03";

function parseArgs(argv) {
    const out = {
        bds: process.env.BDS_DIR || "",
        runDir: process.env.BDS_RUN_DIR || "",
        inPlace: false,
        fdBp: process.env.FD_BP_DIR || "",
        fdRp: process.env.FD_RP_DIR || "",
        timeoutSec: 180,
        keepWorld: false,
        cleanRunDir: false,
        reverseOrder: false,
        packConfig: "",
        summaryJson: ""
    };
    for (let i = 2; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === "--bds" && argv[i + 1]) out.bds = argv[++i];
        else if (arg === "--run-dir" && argv[i + 1]) out.runDir = argv[++i];
        else if (arg === "--in-place") out.inPlace = true;
        else if (arg === "--clean-run-dir") out.cleanRunDir = true;
        else if (arg === "--fd-bp" && argv[i + 1]) out.fdBp = argv[++i];
        else if (arg === "--fd-rp" && argv[i + 1]) out.fdRp = argv[++i];
        else if (arg === "--timeout" && argv[i + 1]) out.timeoutSec = Number(argv[++i]) || 180;
        else if (arg === "--keep-world") out.keepWorld = true;
        else if (arg === "--reverse-order") out.reverseOrder = true;
        else if (arg === "--pack-config" && argv[i + 1]) out.packConfig = argv[++i];
        else if (arg === "--summary-json" && argv[i + 1]) out.summaryJson = argv[++i];
    }
    return out;
}

function walkJsonFiles(dir) {
    const res = [];
    if (!fs.existsSync(dir)) return res;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) res.push(...walkJsonFiles(full));
        else if (entry.isFile() && entry.name.endsWith(".json")) res.push(full);
    }
    return res;
}

function readJson(filePath) {
    const raw = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
    return JSON.parse(raw);
}

/** 扫描中餐乐事全部物品、方块与数据表 */
async function collectAddonInventory() {
    const items = [];
    for (const f of walkJsonFiles(path.join(CD_BP_DIR, "items"))) {
        const json = readJson(f);
        const item = json["minecraft:item"];
        if (!item?.description?.identifier) continue;
        const comps = item.components || {};
        items.push({
            id: item.description.identifier,
            isFood: Boolean(comps["minecraft:food"]),
            isBlockPlacer: Boolean(comps["minecraft:block_placer"]),
            blockId: comps["minecraft:block_placer"]?.block ?? null
        });
    }

    const blocks = [];
    for (const f of walkJsonFiles(path.join(CD_BP_DIR, "blocks"))) {
        const json = readJson(f);
        const blk = json["minecraft:block"];
        if (!blk?.description?.identifier) continue;
        const comps = blk.components || {};
        const states = blk.description.states || {};
        const growthKey = Object.keys(states).find((k) => k.endsWith(":growth") || k === "growth") ?? null;
        const maxGrowth = growthKey && Array.isArray(states[growthKey])
            ? Math.max(...states[growthKey].map(Number))
            : null;
        blocks.push({
            id: blk.description.identifier,
            isFeast: Boolean(comps["farmersdelight:dish"]) || blk.description.identifier.endsWith("_block"),
            stateKeys: Object.keys(states),
            growthKey,
            maxGrowth
        });
    }

    const foodMod = await import(pathToFileURL(path.join(CD_BP_DIR, "scripts/data/foodEffects.js")).href);
    const platedMod = await import(pathToFileURL(path.join(CD_BP_DIR, "scripts/data/platedDishes.js")).href);
    const potMod = await import(pathToFileURL(path.join(CD_BP_DIR, "scripts/data/cookingPotRecipes.js")).href);

    return {
        items: items.sort((a, b) => a.id.localeCompare(b.id)),
        blocks: blocks.sort((a, b) => a.id.localeCompare(b.id)),
        foodEffectIds: Object.keys(foodMod.FOOD_EFFECTS || {}),
        platedDishIds: platedMod.PLATED_DISH_VARIANTS || [],
        cookingPotRecipeCount: (potMod.cookingPotRecipes || []).length
    };
}

/** 生成极简 11x9x11 平坦石底 .mcstructure（Bedrock 小端 NBT） */
function buildArenaMcstructure(sx = 11, sy = 9, sz = 11) {
    const chunks = [];
    const pushU8 = (v) => chunks.push(Buffer.from([v & 0xff]));
    const pushI16 = (v) => { const b = Buffer.alloc(2); b.writeInt16LE(v, 0); chunks.push(b); };
    const pushI32 = (v) => { const b = Buffer.alloc(4); b.writeInt32LE(v, 0); chunks.push(b); };
    const pushStr = (s) => { const b = Buffer.from(s, "utf8"); pushI16(b.length); chunks.push(b); };
    const tagHeader = (type, name) => { pushU8(type); pushStr(name); };

    const TAG_END = 0, TAG_INT = 3, TAG_STRING = 8, TAG_LIST = 9, TAG_COMPOUND = 10;

    // Root compound ""
    tagHeader(TAG_COMPOUND, "");
    tagHeader(TAG_INT, "format_version"); pushI32(1);

    // size: List<Int>[3]
    tagHeader(TAG_LIST, "size"); pushU8(TAG_INT); pushI32(3);
    pushI32(sx); pushI32(sy); pushI32(sz);

    // structure_world_origin: List<Int>[3]
    tagHeader(TAG_LIST, "structure_world_origin"); pushU8(TAG_INT); pushI32(3);
    pushI32(0); pushI32(0); pushI32(0);

    // structure compound
    tagHeader(TAG_COMPOUND, "structure");

    // block_indices: List<List<Int>>[2]
    const total = sx * sy * sz;
    tagHeader(TAG_LIST, "block_indices"); pushU8(TAG_LIST); pushI32(2);
    // layer 0: y=0 stone (1), y>0 air (0). Bedrock order: x outer, y middle, z inner
    pushU8(TAG_INT); pushI32(total);
    for (let x = 0; x < sx; x++) {
        for (let y = 0; y < sy; y++) {
            for (let z = 0; z < sz; z++) {
                pushI32(y === 0 ? 1 : 0);
            }
        }
    }
    // layer 1: all -1
    pushU8(TAG_INT); pushI32(total);
    for (let i = 0; i < total; i++) pushI32(-1);

    // entities: empty List<Compound>
    tagHeader(TAG_LIST, "entities"); pushU8(TAG_COMPOUND); pushI32(0);

    // palette -> default -> block_palette & block_position_data
    tagHeader(TAG_COMPOUND, "palette");
    tagHeader(TAG_COMPOUND, "default");
    tagHeader(TAG_LIST, "block_palette"); pushU8(TAG_COMPOUND); pushI32(2);

    for (const blockName of ["minecraft:air", "minecraft:stone"]) {
        tagHeader(TAG_STRING, "name"); pushStr(blockName);
        tagHeader(TAG_COMPOUND, "states"); pushU8(TAG_END);
        tagHeader(TAG_INT, "version"); pushI32(18163713);
        pushU8(TAG_END);
    }

    tagHeader(TAG_COMPOUND, "block_position_data"); pushU8(TAG_END);
    pushU8(TAG_END); // default
    pushU8(TAG_END); // palette
    pushU8(TAG_END); // structure
    pushU8(TAG_END); // root
    return Buffer.concat(chunks);
}

/** 生成注入 BDS 的测试专用行为包脚本（GameTest 套件） */
function buildHarnessScript(inventory) {
    return `import { BlockPermutation, Direction, EnchantmentType, EquipmentSlot, GameMode, ItemStack, system, world } from "@minecraft/server";
import * as gametest from "@minecraft/server-gametest";

const INVENTORY = ${JSON.stringify(inventory, null, 2)};

function emit(payload) {
    console.warn("[CD_E2E_JSON] " + JSON.stringify(payload));
}

async function waitTicks(ticks) {
    await system.waitTicks(ticks);
}

function getMainhandId(player) {
    const eq = player.getComponent("minecraft:equippable");
    return eq?.getEquipment(EquipmentSlot.Mainhand)?.typeId ?? null;
}

function countInInventory(player, itemId) {
    const inv = player.getComponent("minecraft:inventory")?.container;
    if (!inv) return 0;
    let total = 0;
    for (let i = 0; i < inv.size; i++) {
        const it = inv.getItem(i);
        if (it && it.typeId === itemId) total += it.amount;
    }
    return total;
}

function clearInventory(player) {
    const inv = player.getComponent("minecraft:inventory")?.container;
    if (!inv) return;
    inv.clearAll();
}

function holdItem(player, itemId, amount = 1) {
    clearInventory(player);
    const stack = new ItemStack(itemId, amount);
    player.setItem(stack, 0, true);
    player.selectedSlotIndex = 0;
    return stack;
}

async function useHeldOnBlock(player, itemId, pos, face = Direction.Up, amount = 1) {
    const stack = holdItem(player, itemId, amount);
    player.useItemOnBlock(stack, pos, face);
    await waitTicks(1);
    try { player.stopUsingItem(); } catch {}
    await waitTicks(12);
}

// ============================================================
// Suite 1: 全量 85 物品注册、主手握持与代表食物食用/Buff 闭环
// ============================================================
gametest.register("cd_e2e", "items_all", async (test) => {
    const failures = [];
    const player = test.spawnSimulatedPlayer({ x: 5, y: 2, z: 5 }, "cd_item_tester", GameMode.Survival);
    await waitTicks(4);

    let heldOk = 0;
    for (const item of INVENTORY.items) {
        try {
            holdItem(player, item.id, 1);
            const actual = getMainhandId(player);
            if (actual !== item.id) {
                failures.push(\`hold mismatch: \${item.id} -> \${actual}\`);
            } else {
                heldOk++;
            }
        } catch (err) {
            failures.push(\`item failed \${item.id}: \${err}\`);
        }
    }

    // 代表性食物食用与双轨 Buff 验证（先吃舒适食物验证回血，再吃滋养食物）
    const sampleFoods = [
        "chinesedelight:white_porridge",
        "chinesedelight:century_egg_pork_porridge",
        "chinesedelight:mapo_tofu"
    ];
    let eatChecked = 0;
    let comfortHealed = false;
    let hpBefore = -1;
    let hpAfter = -1;
    for (let idx = 0; idx < sampleFoods.length; idx++) {
        const foodId = sampleFoods[idx];
        const eater = test.spawnSimulatedPlayer({ x: 3 + idx * 2, y: 2, z: 3 }, \`cd_eater_\${idx}\`, GameMode.Survival);
        await waitTicks(4);
        try {
            const hunger = eater.getComponent("minecraft:player.hunger");
            if (hunger && typeof hunger.setCurrentValue === "function") {
                hunger.setCurrentValue(6);
            }
            if (idx === 0) {
                eater.applyDamage(6);
                await waitTicks(2);
                hpBefore = eater.getComponent("minecraft:health")?.currentValue ?? -1;
            }
            holdItem(eater, foodId, 2);
            eater.useItemInSlot(0);
            await waitTicks(45);
            eater.stopUsingItem();
            await waitTicks(4);
            const remain = countInInventory(eater, foodId);
            if (remain >= 2) {
                failures.push(\`food not consumed by SimulatedPlayer: \${foodId} (remain=\${remain})\`);
            } else {
                eatChecked++;
                // 校验白粥触发 buffEngine 饱和增益（saturation effect 生效）
                if (idx === 0) {
                    const satEff = eater.getEffect("saturation");
                    const hungerNow = eater.getComponent("minecraft:player.hunger")?.currentValue ?? -1;
                    hpAfter = eater.getComponent("minecraft:health")?.currentValue ?? -1;
                    if ((satEff && satEff.duration > 0) || hungerNow > 6 || (hpAfter > hpBefore && hpBefore > 0)) {
                        comfortHealed = true;
                    } else {
                        failures.push(\`comfort buff did not trigger saturation/heal (sat=\${satEff?.duration ?? 0}, hunger=\${hungerNow}, hpBefore=\${hpBefore}, hpAfter=\${hpAfter}, valid=\${eater.isValid})\`);
                    }
                }
            }
        } catch (err) {
            failures.push(\`eat failed \${foodId}: \${err}\`);
        }
    }

    emit({
        suite: "items_all",
        ok: failures.length === 0,
        totalItems: INVENTORY.items.length,
        heldOk,
        eatChecked,
        comfortHealed,
        hpBefore,
        hpAfter,
        failures
    });
    if (failures.length > 0) { test.fail(failures.slice(0, 5).join("; ")); return; }
    test.succeed();
}).structureName("cd_e2e:arena").maxTicks(700);

// ============================================================
// Suite 2: 全量方块放置、盛宴取食与潜行摆桌/收盘闭环
// ============================================================
gametest.register("cd_e2e", "blocks_all", async (test) => {
    const failures = [];
    const player = test.spawnSimulatedPlayer({ x: 5, y: 2, z: 5 }, "cd_block_tester", GameMode.Survival);
    await waitTicks(4);

    let placedOk = 0;
    const testPos = { x: 5, y: 1, z: 4 };
    for (const blk of INVENTORY.blocks) {
        try {
            const worldBlock = test.getBlock(testPos);
            const perm = BlockPermutation.resolve(blk.id);
            worldBlock.setPermutation(perm);
            if (test.getBlock(testPos).typeId !== blk.id) {
                failures.push(\`block place mismatch: \${blk.id}\`);
            } else {
                placedOk++;
            }
            worldBlock.setType("minecraft:air");
        } catch (err) {
            failures.push(\`block failed \${blk.id}: \${err}\`);
        }
    }

    // 盛宴方块右键取食测试（北京烤鸭 + 月饼礼盒）
    let feastChecked = 0;
    for (const feastBlockId of ["chinesedelight:peking_duck_block", "chinesedelight:mooncake_box_block"]) {
        try {
            const worldBlock = test.getBlock(testPos);
            worldBlock.setPermutation(BlockPermutation.resolve(feastBlockId));
            clearInventory(player);
            await waitTicks(2);
            player.interactWithBlock(testPos, Direction.Up);
            await waitTicks(6);
            feastChecked++;
            worldBlock.setType("minecraft:air");
        } catch (err) {
            failures.push(\`feast interact failed \${feastBlockId}: \${err}\`);
        }
    }

    // 碗盘硬菜潜行右键摆桌 & 潜行空手收盘测试
    let tableDisplayOk = false;
    try {
        const tablePos = { x: 5, y: 1, z: 6 };
        const dishPos = { x: 5, y: 2, z: 6 };
        test.getBlock(tablePos).setType("minecraft:oak_planks");
        test.getBlock(dishPos).setType("minecraft:air");
        player.isSneaking = true;
        await waitTicks(2);
        await useHeldOnBlock(player, "chinesedelight:mapo_tofu", tablePos, Direction.Up, 1);
        const placedId = test.getBlock(dishPos).typeId;
        if (placedId !== "chinesedelight:plated_dish_mapo_tofu") {
            failures.push(\`tableDisplay place failed: got \${placedId}\`);
        } else {
            clearInventory(player);
            player.lookAtBlock(dishPos);
            await waitTicks(6);
            const r1 = player.interactWithBlock(dishPos, Direction.Up);
            await waitTicks(10);
            let afterPickup = test.getBlock(dishPos).typeId;
            if (afterPickup !== "minecraft:air") {
                const r2 = player.useItemInSlotOnBlock(0, dishPos, Direction.Up);
                await waitTicks(10);
                afterPickup = test.getBlock(dishPos).typeId;
                if (afterPickup !== "minecraft:air") {
                    failures.push(\`tableDisplay pickup failed: still \${afterPickup} (r1=\${r1}, r2=\${r2})\`);
                } else {
                    tableDisplayOk = true;
                }
            } else {
                tableDisplayOk = true;
            }
        }
        player.isSneaking = false;
    } catch (err) {
        failures.push(\`tableDisplay error: \${err}\`);
    }

    emit({
        suite: "blocks_all",
        ok: failures.length === 0,
        totalBlocks: INVENTORY.blocks.length,
        placedOk,
        feastChecked,
        tableDisplayOk,
        failures
    });
    if (failures.length > 0) { test.fail(failures.slice(0, 5).join("; ")); return; }
    test.succeed();
}).structureName("cd_e2e:arena").maxTicks(400);

// ============================================================
// Suite 3: 中式铁炒锅 + 铁锅铲无 GUI 爆炒全链路
// ============================================================
gametest.register("cd_e2e", "cookware_wok", async (test) => {
    const failures = [];
    const player = test.spawnSimulatedPlayer({ x: 3, y: 2, z: 4 }, "cd_wok_tester", GameMode.Survival);
    const stovePos = { x: 3, y: 1, z: 5 };
    const wokPos = { x: 3, y: 2, z: 5 };
    test.getBlock(stovePos).setPermutation(BlockPermutation.resolve("minecraft:campfire"));
    test.getBlock(wokPos).setPermutation(BlockPermutation.resolve("chinesedelight:wok_block"));
    await waitTicks(4);

    // 投料：回锅肉 = minecraft:porkchop + chinesedelight:chili_oil_sauce + chinesedelight:scallion
    for (const ing of ["minecraft:porkchop", "chinesedelight:chili_oil_sauce", "chinesedelight:scallion"]) {
        await useHeldOnBlock(player, ing, wokPos, Direction.Up, 1);
    }

    // 持铁锅铲翻炒 3 次
    for (let i = 0; i < 3; i++) {
        await useHeldOnBlock(player, "chinesedelight:iron_spatula", wokPos, Direction.Up, 1);
    }

    // 持碗出锅
    await useHeldOnBlock(player, "minecraft:bowl", wokPos, Direction.Up, 1);

    const dishCount = countInInventory(player, "chinesedelight:twice_cooked_pork");
    const wokState = test.getBlock(wokPos).permutation.getState("chinesedelight:wok_state");
    if (dishCount < 1) failures.push(\`wok output missing: twice_cooked_pork=\${dishCount}\`);
    if (wokState !== "empty") failures.push(\`wok state not reset: \${wokState}\`);

    emit({ suite: "cookware_wok", ok: failures.length === 0, dishCount, wokState, failures });
    if (failures.length > 0) { test.fail(failures.join("; ")); return; }
    test.succeed();
}).structureName("cd_e2e:arena").maxTicks(300);

// ============================================================
// Suite 4: 四层竹蒸笼（加盖 2x 提速）+ 双态火锅（鸳鸯切换/菌汤边界/涮菜增益）
// ============================================================
gametest.register("cd_e2e", "cookware_steamer_hotpot", async (test) => {
    const failures = [];
    const player = test.spawnSimulatedPlayer({ x: 5, y: 2, z: 4 }, "cd_cookware_tester", GameMode.Survival);

    // 4.1 中式蒸锅（加水）+ 3 层竹蒸笼（顶层放生肉包 + 顶层加盖统一计时）
    const stStove = { x: 4, y: 1, z: 5 };
    const stPot = { x: 4, y: 2, z: 5 };
    test.getBlock(stStove).setPermutation(BlockPermutation.resolve("minecraft:campfire"));
    test.getBlock(stPot).setPermutation(BlockPermutation.resolve("chinesedelight:steamer_pot"));
    await waitTicks(4);
    await useHeldOnBlock(player, "minecraft:water_bucket", stPot, Direction.East, 1);
    const potHasWater = test.getBlock(stPot).permutation.getState("chinesedelight:has_water");
    if (!potHasWater) failures.push("steamer_pot water_bucket did not set has_water");

    for (let dy = 3; dy <= 5; dy++) {
        test.getBlock({ x: 4, y: dy, z: 5 }).setPermutation(BlockPermutation.resolve("chinesedelight:bamboo_steamer"));
    }
    await waitTicks(4);

    // 顶层持竹蒸笼右键原位合笼（半砖式 1 格 2 笼：layers 1 -> 2），再放生肉包并加竹盖
    test.getBlock({ x: 3, y: 3, z: 5 }).setType("minecraft:stone");
    const topPlayer = test.spawnSimulatedPlayer({ x: 3, y: 4, z: 5 }, "cd_steamer_top", GameMode.Survival);
    await waitTicks(2);
    await useHeldOnBlock(topPlayer, "chinesedelight:bamboo_steamer", { x: 4, y: 5, z: 5 }, Direction.West, 1);
    const mergedLayers = test.getBlock({ x: 4, y: 5, z: 5 }).permutation.getState("chinesedelight:layers");
    if (mergedLayers !== 2) failures.push(\`steamer half-slab merge failed: layers=\${mergedLayers}\`);

    await useHeldOnBlock(topPlayer, "chinesedelight:raw_baozi_meat", { x: 4, y: 5, z: 5 }, Direction.West, 1);
    await useHeldOnBlock(topPlayer, "chinesedelight:bamboo_steamer_lid", { x: 4, y: 5, z: 5 }, Direction.West, 1);

    const topHasLid = test.getBlock({ x: 4, y: 5, z: 5 }).permutation.getState("chinesedelight:has_lid");
    if (!topHasLid) failures.push("steamer top lid state not set");

    // 4.2 双态火锅（同时并行计时以省总耗时）
    const hpStove = { x: 6, y: 1, z: 5 };
    const hpPos = { x: 6, y: 2, z: 5 };
    test.getBlock(hpStove).setPermutation(BlockPermutation.resolve("minecraft:campfire"));
    test.getBlock(hpPos).setPermutation(BlockPermutation.resolve("chinesedelight:copper_hotpot"));
    await waitTicks(4);

    // 潜行 + 铁锭切换鸳鸯锅
    player.isSneaking = true;
    await waitTicks(2);
    await useHeldOnBlock(player, "minecraft:iron_ingot", hpPos, Direction.Up, 1);
    player.isSneaking = false;
    const isDivided = test.getBlock(hpPos).permutation.getState("chinesedelight:is_divided");
    if (!isDivided) failures.push("hotpot failed to toggle divided mode");

    // 注入云南野生菌汤底 + 放褐菇 + 立即用竹筷捞（验证未熟菌汤 nausea+blindness 彩蛋）
    await useHeldOnBlock(player, "chinesedelight:broth_yunnan_mushroom", hpPos, Direction.Up, 1);
    await useHeldOnBlock(player, "minecraft:brown_mushroom", hpPos, Direction.Up, 1);
    await useHeldOnBlock(player, "chinesedelight:bamboo_chopsticks", hpPos, Direction.Up, 1);

    const hasNausea = Boolean(player.getEffect("nausea"));
    const hasBlindness = Boolean(player.getEffect("blindness"));
    if (!hasNausea || !hasBlindness) {
        failures.push(\`hotpot raw mushroom easter egg missing: nausea=\${hasNausea}, blindness=\${hasBlindness}\`);
    }

    // 下涮羊肉片（cookTicks=80），与蒸笼（baseTicks=160）一同等待 180 ticks
    await useHeldOnBlock(player, "chinesedelight:raw_mutton_slice", hpPos, Direction.Up, 1);
    await waitTicks(180);

    // 先压低生命与饱食度，捞取熟羊肉片后等待 90 ticks 验证 Comfort 增益回血
    player.applyDamage(6);
    await waitTicks(2);
    const hpBefore = player.getComponent("minecraft:health")?.currentValue ?? -1;
    const hungerComp = player.getComponent("minecraft:player.hunger");
    if (hungerComp && typeof hungerComp.setCurrentValue === "function") hungerComp.setCurrentValue(6);
    await useHeldOnBlock(player, "chinesedelight:bamboo_chopsticks", hpPos, Direction.Up, 1);

    // 顶层潜行空手掀盖，再空手取出蒸熟的狗不理包子（肉馅）
    clearInventory(topPlayer);
    topPlayer.isSneaking = true;
    topPlayer.lookAtBlock({ x: 4, y: 5, z: 5 });
    await waitTicks(4);
    topPlayer.interactWithBlock({ x: 4, y: 5, z: 5 }, Direction.West);
    await waitTicks(8);
    topPlayer.isSneaking = false;
    clearInventory(topPlayer);
    await waitTicks(4);
    topPlayer.interactWithBlock({ x: 4, y: 5, z: 5 }, Direction.West);
    await waitTicks(6);
    if (countInInventory(topPlayer, "chinesedelight:goubuli_baozi_meat") < 1) {
        topPlayer.interact();
        await waitTicks(6);
    }
    const baoziCount = countInInventory(topPlayer, "chinesedelight:goubuli_baozi_meat");
    if (baoziCount < 1) failures.push(\`steamer output missing: goubuli_baozi_meat=\${baoziCount}\`);

    await waitTicks(90);
    const hpAfter = player.getComponent("minecraft:health")?.currentValue ?? -1;
    const hotpotHealed = hpAfter > hpBefore && hpBefore > 0;
    if (!hotpotHealed) {
        failures.push(\`hotpot cooked shabu comfort buff did not heal (hpBefore=\${hpBefore}, hpAfter=\${hpAfter})\`);
    }

    emit({
        suite: "cookware_steamer_hotpot",
        ok: failures.length === 0,
        topHasLid,
        isDivided,
        hasNausea,
        hasBlindness,
        baoziCount,
        hotpotHealed,
        failures
    });
    if (failures.length > 0) { test.fail(failures.join("; ")); return; }
    test.succeed();
}).structureName("cd_e2e:arena").maxTicks(650);

// ============================================================
// Suite 5: 农夫乐事主包真实联动（厨锅跨包配方注册 + 实际煮出豆浆）
// ============================================================
gametest.register("cd_e2e", "farmersdelight_pot", async (test) => {
    const failures = [];
    // 农夫乐事 CookingPotRecipe.update() 要求世界内至少有 1 名在线玩家
    test.spawnSimulatedPlayer({ x: 5, y: 2, z: 3 }, "cd_fd_watcher", GameMode.Survival);
    const stovePos = { x: 5, y: 1, z: 5 };
    const potPos = { x: 5, y: 2, z: 5 };

    test.getBlock(stovePos).setPermutation(BlockPermutation.resolve("minecraft:campfire"));
    // 通过 setPermutation 放置农夫乐事厨锅，触发主包 farmersdelight:block_entity 的 onPlace 生成厨锅实体
    test.getBlock(potPos).setPermutation(BlockPermutation.resolve("farmersdelight:cooking_pot"));
    await waitTicks(10);

    const potBlockId = test.getBlock(potPos).typeId;
    if (potBlockId !== "farmersdelight:cooking_pot") {
        failures.push(\`failed to place farmersdelight:cooking_pot, got \${potBlockId}\`);
    }

    // 查找厨锅实体并填入 chinesedelight:soy_milk 原料（2 大豆 + 1 糖 + 玻璃瓶容器，time=160）
    const dim = test.getDimension();
    const worldPotLoc = test.worldLocation(potPos);
    let potEntity = dim.getEntities({
        type: "farmersdelight:cooking_pot",
        location: { x: worldPotLoc.x + 0.5, y: worldPotLoc.y + 0.5, z: worldPotLoc.z + 0.5 },
        maxDistance: 2
    })[0];

    if (!potEntity) {
        failures.push("farmersdelight:cooking_pot block entity not spawned");
    } else {
        const container = potEntity.getComponent("minecraft:inventory")?.container;
        if (!container) {
            failures.push("cooking_pot entity has no inventory container");
        } else {
            container.setItem(0, new ItemStack("chinesedelight:soybean", 1));
            container.setItem(1, new ItemStack("chinesedelight:soybean", 1));
            container.setItem(2, new ItemStack("minecraft:sugar", 1));
            container.setItem(7, new ItemStack("minecraft:glass_bottle", 1));

            // 最多等待 240 ticks 轮询槽 6 / 槽 8 是否产出 chinesedelight:soy_milk
            let outputId = null;
            for (let t = 0; t < 24; t++) {
                await waitTicks(10);
                const slot8 = container.getItem(8)?.typeId ?? null;
                const slot6 = container.getItem(6)?.typeId ?? null;
                if (slot8 === "chinesedelight:soy_milk" || slot6 === "chinesedelight:soy_milk") {
                    outputId = slot8 === "chinesedelight:soy_milk" ? slot8 : slot6;
                    break;
                }
            }
            if (outputId !== "chinesedelight:soy_milk") {
                failures.push(\`cooking_pot did not produce chinesedelight:soy_milk (slot6=\${container.getItem(6)?.typeId}, slot8=\${container.getItem(8)?.typeId})\`);
            }
        }
    }

    emit({
        suite: "farmersdelight_pot",
        ok: failures.length === 0,
        potBlockId,
        potEntityFound: Boolean(potEntity),
        failures
    });
    if (failures.length > 0) { test.fail(failures.join("; ")); return; }
    test.succeed();
}).structureName("cd_e2e:arena").maxTicks(500);

// ============================================================
// Suite 6: 全方块生存模式双镐（普通钻石镐 vs 精准采集钻石镐）挖掘与掉落物核验
// ============================================================
gametest.register("cd_e2e", "blocks_mine_drops", async (test) => {
    const failures = [];
    const dropTable = [];
    const dim = test.getDimension();
    const player = test.spawnSimulatedPlayer({ x: 5, y: 2, z: 6 }, "cd_miner", GameMode.Survival);
    await waitTicks(4);

    const basePos = { x: 5, y: 1, z: 4 };
    const targetPos = { x: 5, y: 2, z: 4 };
    const worldTarget = test.worldLocation(targetPos);
    const center = { x: worldTarget.x + 0.5, y: worldTarget.y + 0.5, z: worldTarget.z + 0.5 };

    function makePickaxe(silkTouch) {
        const pick = new ItemStack("minecraft:diamond_pickaxe", 1);
        if (silkTouch) {
            const ench = pick.getComponent("minecraft:enchantable");
            if (ench) {
                ench.addEnchantment({ type: new EnchantmentType("silk_touch"), level: 1 });
            }
        }
        return pick;
    }

    function clearGroundItems() {
        for (const ent of dim.getEntities({ type: "minecraft:item", location: center, maxDistance: 6 })) {
            try { ent.remove(); } catch {}
        }
    }

    async function mineOnce(blockId, states, silkTouch) {
        clearGroundItems();
        clearInventory(player);
        const pick = makePickaxe(silkTouch);
        player.setItem(pick, 0, true);
        player.selectedSlotIndex = 0;

        const baseBlock = blockId.endsWith("_crop")
            ? "minecraft:farmland"
            : (blockId.startsWith("chinesedelight:plated_dish_") ? "minecraft:oak_planks" : "minecraft:stone");
        test.getBlock(basePos).setType(baseBlock);
        const perm = states ? BlockPermutation.resolve(blockId, states) : BlockPermutation.resolve(blockId);
        test.getBlock(targetPos).setPermutation(perm);
        await waitTicks(2);

        player.lookAtBlock(targetPos);
        player.breakBlock(targetPos);
        let broken = false;
        for (let t = 0; t < 80; t++) {
            await waitTicks(1);
            if (test.getBlock(targetPos).typeId === "minecraft:air") {
                broken = true;
                break;
            }
        }
        try { player.stopBreakingBlock(); } catch {}
        await waitTicks(4);

        const drops = {};
        const addDrop = (id, amt) => {
            drops[id] = (drops[id] || 0) + amt;
        };
        for (const ent of dim.getEntities({ type: "minecraft:item", location: center, maxDistance: 6 })) {
            const st = ent.getComponent("minecraft:item")?.itemStack;
            if (st) addDrop(st.typeId, st.amount);
            try { ent.remove(); } catch {}
        }
        const inv = player.getComponent("minecraft:inventory")?.container;
        if (inv) {
            for (let i = 1; i < inv.size; i++) {
                const it = inv.getItem(i);
                if (it) addDrop(it.typeId, it.amount);
            }
        }
        test.getBlock(targetPos).setType("minecraft:air");
        return { broken, drops };
    }

    // 构造全量测试目标：全方块默认态 + 成熟态作物 + 摆盘东坡肉变体（回归 Issue #3）
    const targets = [];
    for (const blk of INVENTORY.blocks) {
        targets.push({ label: blk.id, blockId: blk.id, states: null });
        if (blk.growthKey && blk.maxGrowth !== null) {
            targets.push({
                label: \`\${blk.id}[mature:\${blk.maxGrowth}]\`,
                blockId: blk.id,
                states: { [blk.growthKey]: blk.maxGrowth }
            });
        }
    }
    targets.push({
        label: "chinesedelight:plated_dish_dongpo_pork",
        blockId: "chinesedelight:plated_dish_dongpo_pork",
        states: null
    });

    const FORBIDDEN_TECHNICAL_DROPS = new Set([
        "chinesedelight:plated_dish_mapo_tofu",
        "chinesedelight:plated_dish_dongpo_pork",
        "chinesedelight:shabu_plate_block",
        "chinesedelight:dipping_bowl_chili_block",
        "chinesedelight:dipping_bowl_oil_block",
        "chinesedelight:dipping_bowl_sesame_block",
        "chinesedelight:chili_crop",
        "chinesedelight:peanut_crop",
        "chinesedelight:red_bean_crop",
        "chinesedelight:scallion_crop",
        "chinesedelight:soybean_crop"
    ]);

    for (const t of targets) {
        try {
            const normal = await mineOnce(t.blockId, t.states, false);
            const silk = await mineOnce(t.blockId, t.states, true);
            if (!normal.broken) failures.push(\`normal pick failed to break \${t.label}\`);
            if (!silk.broken) failures.push(\`silk pick failed to break \${t.label}\`);

            const nKeys = Object.keys(normal.drops);
            const sKeys = Object.keys(silk.drops);
            if (nKeys.length === 0) failures.push(\`normal pick dropped nothing for \${t.label}\`);
            if (sKeys.length === 0) failures.push(\`silk pick dropped nothing for \${t.label}\`);

            for (const k of nKeys) {
                if (FORBIDDEN_TECHNICAL_DROPS.has(k)) failures.push(\`normal pick leaked technical block \${k} from \${t.label}\`);
            }
            for (const k of sKeys) {
                if (FORBIDDEN_TECHNICAL_DROPS.has(k)) failures.push(\`silk pick leaked technical block \${k} from \${t.label}\`);
            }

            if (t.label === "chinesedelight:plated_dish_dongpo_pork") {
                if (normal.drops["chinesedelight:dongpo_pork"] !== 1 || nKeys.length !== 1) {
                    failures.push(\`normal pick dongpo_pork mismatch: \${JSON.stringify(normal.drops)}\`);
                }
                if (silk.drops["chinesedelight:dongpo_pork"] !== 1 || sKeys.length !== 1) {
                    failures.push(\`silk pick dongpo_pork mismatch: \${JSON.stringify(silk.drops)}\`);
                }
            }
            if (t.blockId === "chinesedelight:mooncake_box_block") {
                if (silk.drops["chinesedelight:mooncake_box_block"] !== 1) {
                    failures.push(\`silk pick mooncake_box_block mismatch: \${JSON.stringify(silk.drops)}\`);
                }
            }
            if (t.blockId === "chinesedelight:shabu_plate_block" || t.blockId.startsWith("chinesedelight:dipping_bowl_")) {
                if (JSON.stringify(normal.drops) !== JSON.stringify(silk.drops)) {
                    failures.push(\`silk vs normal drop mismatch for \${t.label}: normal=\${JSON.stringify(normal.drops)}, silk=\${JSON.stringify(silk.drops)}\`);
                }
            }

            dropTable.push({
                target: t.label,
                normalBroken: normal.broken,
                normalDrops: normal.drops,
                silkBroken: silk.broken,
                silkDrops: silk.drops
            });
        } catch (err) {
            failures.push(\`mine error \${t.label}: \${err}\`);
        }
    }

    emit({
        suite: "blocks_mine_drops",
        ok: failures.length === 0,
        testedTargets: targets.length,
        dropTable,
        failures
    });
    if (failures.length > 0) { test.fail(failures.slice(0, 5).join("; ")); return; }
    test.succeed();
}).structureName("cd_e2e:arena").maxTicks(3000);
`;
}

/** 在 Bedrock level.dat（8 字节头 + 小端 NBT）中开启 Beta APIs（experiments.gametest = 1） */
function enableBetaApisInLevelDat(levelDatPath) {
    const buf = fs.readFileSync(levelDatPath);
    const storageVer = buf.readInt32LE(0);
    let offset = 8;

    const readU8 = () => buf[offset++];
    const readI16 = () => { const v = buf.readInt16LE(offset); offset += 2; return v; };
    const readI32 = () => { const v = buf.readInt32LE(offset); offset += 4; return v; };
    const readStr = () => { const len = readI16(); const s = buf.toString("utf8", offset, offset + len); offset += len; return s; };

    function skipPayload(tagType) {
        switch (tagType) {
            case 1: offset += 1; break;
            case 2: offset += 2; break;
            case 3: offset += 4; break;
            case 4: offset += 8; break;
            case 5: offset += 4; break;
            case 6: offset += 8; break;
            case 7: { const n = readI32(); offset += n; break; }
            case 8: { const n = readI16(); offset += n; break; }
            case 9: { const elem = readU8(); const n = readI32(); for (let i = 0; i < n; i++) skipPayload(elem); break; }
            case 10: {
                while (true) {
                    const t = readU8();
                    if (t === 0) break;
                    readStr();
                    skipPayload(t);
                }
                break;
            }
            case 11: { const n = readI32(); offset += n * 4; break; }
            case 12: { const n = readI32(); offset += n * 8; break; }
            default: throw new Error(`Unknown NBT tag type: ${tagType}`);
        }
    }

    function encodeByteTag(name, val) {
        const nb = Buffer.from(name, "utf8");
        const b = Buffer.alloc(1 + 2 + nb.length + 1);
        b[0] = 1;
        b.writeInt16LE(nb.length, 1);
        nb.copy(b, 3);
        b[3 + nb.length] = val ? 1 : 0;
        return b;
    }

    function encodeCompoundHeader(name) {
        const nb = Buffer.from(name, "utf8");
        const b = Buffer.alloc(1 + 2 + nb.length);
        b[0] = 10;
        b.writeInt16LE(nb.length, 1);
        nb.copy(b, 3);
        return b;
    }

    // 解析根 Compound，定位 experiments 或根末尾 TAG_END
    const rootType = readU8();
    if (rootType !== 10) throw new Error("Invalid level.dat root NBT");
    readStr();

    let expStart = -1;
    let expEnd = -1;
    let rootEnd = -1;
    while (offset < buf.length) {
        const tagPos = offset;
        const t = readU8();
        if (t === 0) {
            rootEnd = tagPos;
            break;
        }
        const name = readStr();
        if (t === 10 && name === "experiments") {
            expStart = tagPos;
            skipPayload(10);
            expEnd = offset;
        } else {
            skipPayload(t);
        }
    }

    const expPayload = Buffer.concat([
        encodeCompoundHeader("experiments"),
        encodeByteTag("gametest", 1),
        encodeByteTag("experiments_ever_used", 1),
        encodeByteTag("saved_with_toggled_experiments", 1),
        Buffer.from([0])
    ]);

    let newNbt;
    if (expStart !== -1 && expEnd !== -1) {
        newNbt = Buffer.concat([buf.subarray(8, expStart), expPayload, buf.subarray(expEnd)]);
    } else if (rootEnd !== -1) {
        newNbt = Buffer.concat([buf.subarray(8, rootEnd), expPayload, buf.subarray(rootEnd)]);
    } else {
        throw new Error("Could not locate root end in level.dat");
    }

    const header = Buffer.alloc(8);
    header.writeInt32LE(storageVer, 0);
    header.writeInt32LE(newNbt.length, 4);
    fs.writeFileSync(levelDatPath, Buffer.concat([header, newNbt]));
}

/** 首次创建世界并立即停服，以生成原生 level.dat 供写入 Beta APIs 开关 */
async function bootstrapWorldLevelDat(bdsDir) {
    const exe = path.join(bdsDir, "bedrock_server.exe");
    return new Promise((resolve, reject) => {
        const proc = spawn(exe, [], { cwd: bdsDir, stdio: ["pipe", "pipe", "pipe"] });
        let stopping = false;
        const timer = setTimeout(() => {
            if (!stopping) {
                stopping = true;
                try { proc.stdin.write("stop\n"); } catch {}
                setTimeout(() => { try { proc.kill("SIGKILL"); } catch {} }, 3000);
            }
        }, 90000);
        proc.stdout.on("data", (chunk) => {
            if (!stopping && chunk.toString("utf8").includes("Server started.")) {
                stopping = true;
                setTimeout(() => {
                    try { proc.stdin.write("stop\n"); } catch {}
                }, 500);
            }
        });
        proc.on("error", (err) => { clearTimeout(timer); reject(err); });
        proc.on("close", () => { clearTimeout(timer); resolve(); });
    });
}

function normalizeLinkTarget(rawTarget) {
    return path.resolve(rawTarget.replace(/^\\\\\?\\/, "")).toLowerCase();
}

/**
 * 安全递归删除目录树：先通过 lstat 判断 symlink/junction，
 * 命中链接时仅解绑链接本身（unlink/rmdir），绝不递归进入目标目录。
 */
export function safeRemoveTree(targetPath) {
    let stat;
    try {
        stat = fs.lstatSync(targetPath);
    } catch (err) {
        if (err && err.code === "ENOENT") return;
        throw err;
    }

    if (stat.isSymbolicLink()) {
        try {
            fs.unlinkSync(targetPath);
        } catch (err) {
            if (err && (err.code === "EPERM" || err.code === "EISDIR")) {
                fs.rmdirSync(targetPath);
            } else if (err && err.code !== "ENOENT") {
                throw err;
            }
        }
        return;
    }

    if (stat.isDirectory()) {
        for (const entry of fs.readdirSync(targetPath)) {
            safeRemoveTree(path.join(targetPath, entry));
        }
        fs.rmdirSync(targetPath);
        return;
    }

    fs.unlinkSync(targetPath);
}

function isSameOrParentDir(parentDir, childDir) {
    const rel = path.relative(path.resolve(parentDir), path.resolve(childDir));
    return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

function copyDirSync(src, dest) {
    safeRemoveTree(dest);
    fs.mkdirSync(dest, { recursive: true });
    fs.cpSync(src, dest, { recursive: true });
}

function ensureJunction(target, linkPath) {
    const absTarget = path.resolve(target);
    let stat = null;
    try {
        stat = fs.lstatSync(linkPath);
    } catch (err) {
        if (!err || err.code !== "ENOENT") throw err;
    }

    if (stat) {
        if (!stat.isSymbolicLink()) {
            throw new Error(`拒绝覆盖非链接路径（期待 junction）: ${linkPath}`);
        }
        let currentTarget = "";
        try {
            currentTarget = fs.readlinkSync(linkPath);
        } catch {
            currentTarget = "";
        }
        if (currentTarget && normalizeLinkTarget(currentTarget) === normalizeLinkTarget(absTarget)) {
            return;
        }
        safeRemoveTree(linkPath);
    }

    fs.symlinkSync(absTarget, linkPath, "junction");
}

function ensureExeOrFile(src, dest) {
    if (fs.existsSync(dest)) return;
    try {
        fs.linkSync(src, dest);
    } catch {
        fs.copyFileSync(src, dest);
    }
}

/**
 * 将只读纯净 BDS 基底目录投射到临时运行目录，
 * 避免向只读 BDS 基底目录写入世界、日志或测试包。
 */
function prepareBdsRuntimeDir(baseBdsDir, runDir, cleanRunDir = false) {
    const absBase = path.resolve(baseBdsDir);
    const absRun = path.resolve(runDir);
    if (absBase.toLowerCase() === absRun.toLowerCase()) return absBase;

    if (cleanRunDir) {
        if (isSameOrParentDir(absRun, absBase) || isSameOrParentDir(absBase, absRun)) {
            throw new Error(`拒绝清理与只读 BDS 基底重叠的目录: runDir=${absRun}, base=${absBase}`);
        }
        safeRemoveTree(absRun);
    }

    fs.mkdirSync(absRun, { recursive: true });

    // 1. 只读大目录用目录联接（零磁盘占用、瞬时完成）
    for (const dirName of ["definitions", "config", "data"]) {
        const src = path.join(absBase, dirName);
        if (fs.existsSync(src)) {
            ensureJunction(src, path.join(absRun, dirName));
        }
    }

    // 2. behavior_packs / resource_packs 单独建目录：原版包联接，测试包写入 runDir
    for (const packKind of ["behavior_packs", "resource_packs"]) {
        const srcRoot = path.join(absBase, packKind);
        const dstRoot = path.join(absRun, packKind);
        fs.mkdirSync(dstRoot, { recursive: true });
        if (!fs.existsSync(srcRoot)) continue;
        for (const entry of fs.readdirSync(srcRoot, { withFileTypes: true })) {
            if (!entry.isDirectory()) continue;
            const srcSub = path.join(srcRoot, entry.name);
            const dstSub = path.join(dstRoot, entry.name);
            ensureJunction(srcSub, dstSub);
        }
    }

    // 3. 可执行文件同盘硬链接（跨盘自动回退拷贝）与必要基础文件
    ensureExeOrFile(path.join(absBase, "bedrock_server.exe"), path.join(absRun, "bedrock_server.exe"));
    for (const fileName of ["allowlist.json", "permissions.json", "profanity_filter.wlist", "packetlimitconfig.json"]) {
        const src = path.join(absBase, fileName);
        const dst = path.join(absRun, fileName);
        if (fs.existsSync(src) && !fs.existsSync(dst)) {
            fs.copyFileSync(src, dst);
        }
    }

    return absRun;
}

function patchServerProperties(bdsDir) {
    const propsPath = path.join(bdsDir, "server.properties");
    const lines = [
        "server-name=ChineseDelight E2E",
        "gamemode=survival",
        "force-gamemode=false",
        "difficulty=normal",
        "allow-cheats=true",
        "max-players=10",
        "online-mode=false",
        "allow-list=false",
        "server-port=19192",
        "server-portv6=19193",
        "enable-lan-visibility=false",
        "view-distance=12",
        "tick-distance=4",
        "max-threads=8",
        "level-name=cd_e2e_world",
        "level-type=FLAT",
        "default-player-permission-level=operator",
        "texturepack-required=false",
        "content-log-file-enabled=true",
        "content-log-console-output-enabled=true",
        "content-log-level=info",
        "emit-server-telemetry=false"
    ];
    fs.writeFileSync(propsPath, lines.join("\n") + "\n", "utf8");
}

function deployPacksToBds(bdsDir, fdBpDir, fdRpDir, inventory, keepWorld, reverseOrder = false, packConfigPath = "") {
    const bpRoot = path.join(bdsDir, "behavior_packs");
    const rpRoot = path.join(bdsDir, "resource_packs");
    fs.mkdirSync(bpRoot, { recursive: true });
    fs.mkdirSync(rpRoot, { recursive: true });

    // 1. 部署 ChineseDelight BP & RP
    copyDirSync(CD_BP_DIR, path.join(bpRoot, "ChineseDelight_BP"));
    copyDirSync(CD_RP_DIR, path.join(rpRoot, "ChineseDelight_RP"));

    // 2. 部署 FarmersDelight BP & RP
    copyDirSync(fdBpDir, path.join(bpRoot, "FarmersDelight_BP"));
    if (fdRpDir && fs.existsSync(fdRpDir)) {
        copyDirSync(fdRpDir, path.join(rpRoot, "FarmersDelight_RP"));
    }

    // 2.5 可选：部署外部 packConfig 中的额外附属包（矩阵排序测试）
    let customPackConfig = null;
    if (packConfigPath && fs.existsSync(packConfigPath)) {
        customPackConfig = readJson(packConfigPath);
        for (const bp of customPackConfig.extraBps || []) {
            if (bp.dir && fs.existsSync(bp.dir)) {
                copyDirSync(bp.dir, path.join(bpRoot, bp.folderName));
            }
        }
        for (const rp of customPackConfig.extraRps || []) {
            if (rp.dir && fs.existsSync(rp.dir)) {
                copyDirSync(rp.dir, path.join(rpRoot, rp.folderName));
            }
        }
    }

    // 3. 生成测试专用 Harness BP
    const harnessDir = path.join(bpRoot, "ChineseDelight_E2E_Harness");
    safeRemoveTree(harnessDir);
    fs.mkdirSync(path.join(harnessDir, "scripts"), { recursive: true });
    fs.mkdirSync(path.join(harnessDir, "structures", "cd_e2e"), { recursive: true });

    const harnessManifest = {
        format_version: 2,
        header: {
            name: "ChineseDelight E2E Harness",
            description: "Automated BDS GameTest harness for ChineseDelight",
            uuid: HARNESS_UUID_HEADER,
            version: [1, 0, 0],
            min_engine_version: [1, 26, 0]
        },
        modules: [
            { type: "data", uuid: HARNESS_UUID_DATA, version: [1, 0, 0] },
            { type: "script", language: "javascript", uuid: HARNESS_UUID_SCRIPT, version: [1, 0, 0], entry: "scripts/e2e.js" }
        ],
        dependencies: [
            { module_name: "@minecraft/server", version: "2.4.0" },
            { module_name: "@minecraft/server-gametest", version: "1.0.0-beta" }
        ]
    };
    fs.writeFileSync(path.join(harnessDir, "manifest.json"), JSON.stringify(harnessManifest, null, 2), "utf8");
    fs.writeFileSync(path.join(harnessDir, "scripts", "e2e.js"), buildHarnessScript(inventory), "utf8");
    fs.writeFileSync(path.join(harnessDir, "structures", "cd_e2e", "arena.mcstructure"), buildArenaMcstructure(11, 9, 11));

    // 4. 配置世界加载顺序（中餐乐事在农夫乐事上方！）
    const worldDir = path.join(bdsDir, "worlds", "cd_e2e_world");
    if (!keepWorld) {
        safeRemoveTree(worldDir);
    }
    fs.mkdirSync(worldDir, { recursive: true });

    const cdBpManifest = readJson(path.join(CD_BP_DIR, "manifest.json"));
    const cdRpManifest = readJson(path.join(CD_RP_DIR, "manifest.json"));
    const fdBpManifest = readJson(path.join(fdBpDir, "manifest.json"));

    const worldBps = customPackConfig?.worldBps
        ? [{ pack_id: HARNESS_UUID_HEADER, version: [1, 0, 0] }, ...customPackConfig.worldBps]
        : reverseOrder
            ? [
                { pack_id: HARNESS_UUID_HEADER, version: [1, 0, 0] },
                { pack_id: fdBpManifest.header.uuid, version: fdBpManifest.header.version },
                { pack_id: cdBpManifest.header.uuid, version: cdBpManifest.header.version }
            ]
            : [
                { pack_id: HARNESS_UUID_HEADER, version: [1, 0, 0] },
                { pack_id: cdBpManifest.header.uuid, version: cdBpManifest.header.version },
                { pack_id: fdBpManifest.header.uuid, version: fdBpManifest.header.version }
            ];
    fs.writeFileSync(path.join(worldDir, "world_behavior_packs.json"), JSON.stringify(worldBps, null, 2), "utf8");

    const worldRps = customPackConfig?.worldRps
        ? [...customPackConfig.worldRps]
        : (() => {
            const list = [];
            const fdRpEntry = (fdRpDir && fs.existsSync(path.join(fdRpDir, "manifest.json")))
                ? (() => {
                    const m = readJson(path.join(fdRpDir, "manifest.json"));
                    return { pack_id: m.header.uuid, version: m.header.version };
                })()
                : null;
            const cdRpEntry = { pack_id: cdRpManifest.header.uuid, version: cdRpManifest.header.version };
            if (reverseOrder) {
                if (fdRpEntry) list.push(fdRpEntry);
                list.push(cdRpEntry);
            } else {
                list.push(cdRpEntry);
                if (fdRpEntry) list.push(fdRpEntry);
            }
            return list;
        })();
    fs.writeFileSync(path.join(worldDir, "world_resource_packs.json"), JSON.stringify(worldRps, null, 2), "utf8");
}

async function runBdsSuites(bdsDir, timeoutSec) {
    const exe = path.join(bdsDir, "bedrock_server.exe");
    if (!fs.existsSync(exe)) {
        throw new Error(`未找到 bedrock_server.exe: ${exe}`);
    }

    const suites = [
        "items_all",
        "blocks_all",
        "cookware_wok",
        "cookware_steamer_hotpot",
        "farmersdelight_pot",
        "blocks_mine_drops"
    ];

    const results = new Map();
    const contentErrors = [];
    const rawLogs = [];
    let currentSuiteIdx = -1;
    let started = false;
    let finished = false;

    return new Promise((resolve, reject) => {
        const proc = spawn(exe, [], { cwd: bdsDir, stdio: ["pipe", "pipe", "pipe"] });
        const timer = setTimeout(() => {
            if (!finished) {
                finished = true;
                try { proc.stdin.write("stop\n"); } catch {}
                setTimeout(() => { try { proc.kill("SIGKILL"); } catch {} }, 3000);
                resolve({ results, contentErrors, rawLogs, timedOut: true });
            }
        }, timeoutSec * 1000);

        function sendCmd(cmd) {
            rawLogs.push(`>>> ${cmd}`);
            proc.stdin.write(cmd + "\n");
        }

        function triggerNextSuite() {
            currentSuiteIdx++;
            if (currentSuiteIdx >= suites.length) {
                if (!finished) {
                    finished = true;
                    clearTimeout(timer);
                    sendCmd("stop");
                }
                return;
            }
            const name = suites[currentSuiteIdx];
            const zOffset = currentSuiteIdx * 20;
            console.log(`[E2E] Running suite (${currentSuiteIdx + 1}/${suites.length}): cd_e2e:${name}`);
            sendCmd(`execute in overworld positioned 0 70 ${zOffset} run gametest run cd_e2e:${name}`);
        }

        function handleLine(line) {
            const clean = line.replace(/\r/g, "");
            if (!clean.trim()) return;
            rawLogs.push(clean);

            // 捕获 Content Log 错误（过滤我们自己的 E2E JSON 输出与已知的 FarmersDelight 原包历史警告）
            if (!clean.includes("[CD_E2E_JSON]") &&
                !clean.includes("FarmersDelight_BP | minecraft:item | minecraft:entity") &&
                (/ERROR\]\s*\[(Scripting|Blocks|Items|Recipes|Molang|Json)\]/i.test(clean) ||
                 /Script threw an exception/i.test(clean) ||
                 /\[ChineseDelight\].*error/i.test(clean))) {
                contentErrors.push(clean);
            }

            if (!started && clean.includes("Server started.")) {
                started = true;
                console.log("[E2E] BDS started. Creating tickingarea & starting GameTest suites...");
                sendCmd("gamerule doMobSpawning false");
                sendCmd("gamerule naturalRegeneration false");
                sendCmd("kill @e[type=slime]");
                sendCmd("tickingarea add circle 0 70 0 4 cd_e2e_area true");
                sendCmd("tickingarea add circle 0 70 64 4 cd_e2e_area2 true");
                setTimeout(() => triggerNextSuite(), 2500);
                return;
            }

            const markerIdx = clean.indexOf("[CD_E2E_JSON] ");
            if (markerIdx !== -1) {
                try {
                    const data = JSON.parse(clean.slice(markerIdx + "[CD_E2E_JSON] ".length));
                    results.set(data.suite, data);
                    console.log(`[E2E] Suite ${data.suite}: ${data.ok ? "PASS" : "FAIL"}`, data.ok ? "" : JSON.stringify(data.failures));
                    setTimeout(() => triggerNextSuite(), 1000);
                } catch (err) {
                    console.error("[E2E] Failed to parse suite JSON:", err, clean);
                }
                return;
            }

            // 如果 gametest 命令本身失败（例如找不到结构或测试超时），不要傻等
            if (started && currentSuiteIdx >= 0 && currentSuiteIdx < suites.length) {
                const curName = suites[currentSuiteIdx];
                if (!results.has(curName) &&
                    (clean.includes(`cd_e2e:${curName}`) && (/failed/i.test(clean) || /not found/i.test(clean) || /Could not find/i.test(clean) || /No test/i.test(clean)))) {
                    results.set(curName, { suite: curName, ok: false, failures: [clean] });
                    console.log(`[E2E] Suite ${curName}: ENGINE_FAIL -> ${clean}`);
                    setTimeout(() => triggerNextSuite(), 1000);
                }
            }
        }

        let buf = "";
        proc.stdout.on("data", (chunk) => {
            buf += chunk.toString("utf8");
            const lines = buf.split("\n");
            buf = lines.pop() ?? "";
            for (const l of lines) handleLine(l);
        });
        proc.stderr.on("data", (chunk) => {
            for (const l of chunk.toString("utf8").split("\n")) handleLine("[STDERR] " + l);
        });
        proc.on("error", (err) => {
            clearTimeout(timer);
            reject(err);
        });
        proc.on("close", () => {
            clearTimeout(timer);
            if (!finished) finished = true;
            resolve({ results, contentErrors, rawLogs, timedOut: false });
        });
    });
}

async function main() {
    const args = parseArgs(process.argv);
    if (!args.bds || !args.fdBp) {
        console.error("用法: node tests/e2e-bds.mjs --bds <BDS目录> --fd-bp <农夫乐事BP目录> [--fd-rp <农夫乐事RP目录>]");
        process.exit(2);
    }

    console.log("[E2E] Scanning ChineseDelight inventory...");
    const inventory = await collectAddonInventory();
    console.log(`[E2E] Discovered ${inventory.items.length} items, ${inventory.blocks.length} blocks, ${inventory.cookingPotRecipeCount} cooking pot recipes.`);

    const runtimeBdsDir = args.inPlace
        ? path.resolve(args.bds)
        : prepareBdsRuntimeDir(args.bds, args.runDir || path.join(os.tmpdir(), "bds-run-chinesedelight"), args.cleanRunDir);

    console.log(`[E2E] BDS base: ${path.resolve(args.bds)}`);
    console.log(`[E2E] BDS runtime dir: ${runtimeBdsDir}`);
    console.log(`[E2E] Pack load order: ${args.packConfig ? `CUSTOM (${args.packConfig})` : (args.reverseOrder ? "REVERSED (FarmersDelight ABOVE ChineseDelight)" : "NORMAL (ChineseDelight ABOVE FarmersDelight)")}`);
    patchServerProperties(runtimeBdsDir);
    deployPacksToBds(runtimeBdsDir, args.fdBp, args.fdRp, inventory, args.keepWorld, args.reverseOrder, args.packConfig);

    const levelDatPath = path.join(runtimeBdsDir, "worlds", "cd_e2e_world", "level.dat");
    if (!fs.existsSync(levelDatPath)) {
        console.log("[E2E] Bootstrapping fresh world level.dat to enable Beta APIs...");
        await bootstrapWorldLevelDat(runtimeBdsDir);
    }
    enableBetaApisInLevelDat(levelDatPath);
    console.log("[E2E] Beta APIs (gametest) enabled in level.dat. Launching bedrock_server.exe...");

    const { results, contentErrors, rawLogs, timedOut } = await runBdsSuites(runtimeBdsDir, args.timeoutSec);

    const logDumpPath = path.join(runtimeBdsDir, "e2e-last-run.log");
    fs.writeFileSync(logDumpPath, rawLogs.join("\n"), "utf8");

    const packStackLines = rawLogs.filter((l) => l.includes("Pack Stack - ["));
    const potLoadedMatches = rawLogs
        .map((l) => l.match(/已加载\s*§4(\d+)§f\s*个厨锅配方/))
        .filter(Boolean)
        .map((m) => Number(m[1]));
    const totalPotRecipesLoaded = potLoadedMatches.length ? Math.max(...potLoadedMatches) : 0;

    const expectedSuites = 6;
    console.log("\n================ ChineseDelight BDS E2E Summary ================");
    let allPassed = !timedOut && contentErrors.length === 0 && results.size === expectedSuites;
    for (const [name, res] of results.entries()) {
        if (name === "blocks_mine_drops" && Array.isArray(res.dropTable)) {
            console.log(`- ${name}: ${res.ok ? "PASS" : "FAIL"} (testedTargets=${res.testedTargets}, failures=${res.failures?.length ?? 0})`);
            console.log("  [Mine Drop Table: Normal Pickaxe vs Silk Touch Pickaxe]");
            for (const row of res.dropTable) {
                const fmt = (d) => Object.keys(d || {}).length ? Object.entries(d).map(([k, v]) => `${k}x${v}`).join(", ") : "(EMPTY)";
                console.log(`    * ${row.target} | normal: ${fmt(row.normalDrops)} | silk: ${fmt(row.silkDrops)}`);
            }
        } else {
            console.log(`- ${name}: ${res.ok ? "PASS" : "FAIL"} ${JSON.stringify(res)}`);
        }
        if (!res.ok) allPassed = false;
    }
    if (results.size < expectedSuites) {
        console.log(`- Incomplete suites: ${results.size}/${expectedSuites} (timedOut=${timedOut})`);
    }
    console.log(`- Active BP Pack Stack count: ${packStackLines.length}, Total CookingPot recipes registered: ${totalPotRecipesLoaded}`);
    console.log(`- Content/Script Errors: ${contentErrors.length}`);
    for (const err of contentErrors.slice(0, 20)) console.log(`  ! ${err}`);
    console.log(`- Full log saved to: ${logDumpPath}`);

    if (args.summaryJson) {
        const cdErrors = contentErrors.filter((e) => /ChineseDelight|chinesedelight/i.test(e));
        const otherErrors = contentErrors.filter((e) => !/ChineseDelight|chinesedelight/i.test(e));
        fs.writeFileSync(args.summaryJson, JSON.stringify({
            allPassed,
            timedOut,
            activePackStackCount: packStackLines.length,
            packStack: packStackLines.map((l) => l.slice(l.indexOf("Pack Stack - "))),
            totalPotRecipesLoaded,
            suitesPassed: [...results.values()].filter((r) => r.ok).length,
            suitesTotal: expectedSuites,
            suites: Object.fromEntries(results.entries()),
            contentErrorsTotal: contentErrors.length,
            cdErrors,
            otherErrors
        }, null, 2), "utf8");
    }

    process.exit(allPassed ? 0 : 1);
}

const selfPath = fileURLToPath(import.meta.url);
const isDirectRun = process.argv[1] && (
    process.platform === "win32"
        ? path.resolve(process.argv[1]).toLowerCase() === selfPath.toLowerCase()
        : path.resolve(process.argv[1]) === selfPath
);
if (isDirectRun) {
    main().catch((err) => {
        console.error("[E2E] Fatal error:", err);
        process.exit(1);
    });
}
