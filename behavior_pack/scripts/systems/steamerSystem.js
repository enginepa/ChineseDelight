import { Direction, ItemStack, system, world } from "@minecraft/server";
import { MAX_STEAMER_LAYERS, MAX_STEAMER_SLOTS_PER_LAYER, STEAMER_RECIPES } from "../data/steamerRecipes.js";
import {
    consumeMainhand,
    deleteBlockState,
    giveOrDropItem,
    hasHeatSourceBelow,
    listTrackedBlocks,
    loadBlockState,
    makeBlockKey,
    parseTrackedEntry,
    playBlockSound,
    registerTrackedBlock,
    saveBlockState,
    showActionBar,
    spawnBlockParticle,
    unregisterTrackedBlock
} from "./cookwareUtils.js";

const STEAMER_BLOCK_ID = "chinesedelight:bamboo_steamer";
const STEAMER_LID_ID = "chinesedelight:bamboo_steamer_lid";
const HAS_LID_STATE = "chinesedelight:has_lid";
const STEAMING_STATE = "chinesedelight:steaming";
const STEAMER_INDEX_KEY = "chinesedelight:steamer_index";
const TICK_INTERVAL = 20;

const lastInteractTick = new Map();

function defaultSteamerState() {
    return { slots: [] };
}

function usedCapacity(state) {
    return (state.slots || []).reduce((sum, s) => sum + (s.slotSize || 1), 0);
}

/** 扫描当前蒸笼所在的连续蒸笼塔，返回 { baseBlock, topBlock, height, hasTopLid, hasHeat } */
function inspectSteamerTower(block) {
    const dim = block.dimension;
    const { x, y, z } = block.location;
    let baseY = y;
    while (baseY > -64) {
        const below = dim.getBlock({ x, y: baseY - 1, z });
        if (!below || below.typeId !== STEAMER_BLOCK_ID) break;
        baseY -= 1;
    }
    let topY = y;
    while (topY < 319) {
        const above = dim.getBlock({ x, y: topY + 1, z });
        if (!above || above.typeId !== STEAMER_BLOCK_ID) break;
        topY += 1;
    }
    const baseBlock = dim.getBlock({ x, y: baseY, z });
    const topBlock = dim.getBlock({ x, y: topY, z });
    const height = topY - baseY + 1;
    const hasTopLid = Boolean(topBlock?.permutation?.getState(HAS_LID_STATE));
    const hasHeat = hasHeatSourceBelow(baseBlock);
    return { baseBlock, topBlock, height, hasTopLid, hasHeat, layerIndex: y - baseY + 1 };
}

function setSteamingVisual(block, isSteaming) {
    try {
        if (block.permutation.getState(STEAMING_STATE) !== isSteaming) {
            block.setPermutation(block.permutation.withState(STEAMING_STATE, isSteaming));
        }
    } catch {
        // 忽略状态设置异常
    }
}

function setLidVisual(block, hasLid) {
    try {
        if (block.permutation.getState(HAS_LID_STATE) !== hasLid) {
            block.setPermutation(block.permutation.withState(HAS_LID_STATE, hasLid));
        }
    } catch {
        // 忽略状态设置异常
    }
}

/** 阻止第 5 层堆叠（校验有效上限 4 层） */
function handleSteamerPlaceLimit(event) {
    const heldId = event.itemStack?.typeId;
    if (heldId !== STEAMER_BLOCK_ID) return;
    if (event.blockFace !== Direction.Up) return;
    const target = event.block;
    if (!target || target.typeId !== STEAMER_BLOCK_ID) return;

    const tower = inspectSteamerTower(target);
    if (tower.height >= MAX_STEAMER_LAYERS) {
        event.cancel = true;
        system.run(() => {
            showActionBar(event.player, `§c叠层竹蒸笼最多叠加 ${MAX_STEAMER_LAYERS} 层`);
        });
    }
}

export function handleSteamerInteract(event) {
    const block = event.block;
    const player = event.player;
    if (!block || !player || block.typeId !== STEAMER_BLOCK_ID) return;

    const now = system.currentTick;
    const cdKey = `${player.id}|${block.location.x},${block.location.y},${block.location.z}`;
    if ((lastInteractTick.get(cdKey) ?? -10) + 4 > now) return;
    lastInteractTick.set(cdKey, now);

    const heldId = event.itemStack?.typeId ?? null;
    const hasLid = Boolean(block.permutation.getState(HAS_LID_STATE));

    // 若手持竹蒸笼自身且向上堆叠，交由原版放置 + beforeEvents 上限拦截处理
    if (heldId === STEAMER_BLOCK_ID) return;

    // 1. 持竹盖加盖
    if (heldId === STEAMER_LID_ID) {
        if (hasLid) {
            showActionBar(player, "§7这层竹蒸笼已经有盖子了");
            return;
        }
        setLidVisual(block, true);
        consumeMainhand(player);
        playBlockSound(block, "use.wood", 1.15);
        showActionBar(player, "§a已盖上竹盖（顶层加盖享 2x 蒸制提速）");
        return;
    }

    // 2. 潜行空手：优先掀开竹盖，否则取出已熟或未熟食材
    const stateKey = makeBlockKey("steamer", block);
    const state = loadBlockState(stateKey, defaultSteamerState);

    if (player.isSneaking && !heldId) {
        if (hasLid) {
            setLidVisual(block, false);
            giveOrDropItem(player, STEAMER_LID_ID, 1);
            playBlockSound(block, "use.wood", 0.9);
            showActionBar(player, "§e已掀开竹盖");
            return;
        }
        if (state.slots.length === 0) {
            showActionBar(player, "§7该层竹蒸笼为空");
            return;
        }
        for (const s of state.slots) {
            giveOrDropItem(player, s.done ? s.result : s.input, 1);
        }
        deleteBlockState(stateKey);
        unregisterTrackedBlock(STEAMER_INDEX_KEY, block);
        setSteamingVisual(block, false);
        playBlockSound(block, "random.pop", 1.0);
        showActionBar(player, "§e已清空本层蒸笼");
        return;
    }

    // 3. 空手右键：优先取出已蒸熟成品
    if (!heldId) {
        const doneSlots = state.slots.filter((s) => s.done);
        if (doneSlots.length > 0) {
            for (const s of doneSlots) {
                giveOrDropItem(player, s.result, 1);
            }
            state.slots = state.slots.filter((s) => !s.done);
            if (state.slots.length === 0) {
                deleteBlockState(stateKey);
                unregisterTrackedBlock(STEAMER_INDEX_KEY, block);
                setSteamingVisual(block, false);
            } else {
                saveBlockState(stateKey, state);
            }
            playBlockSound(block, "random.pop", 1.2);
            showActionBar(player, `§a已取出 ${doneSlots.length} 份蒸点`);
            return;
        }
        const tower = inspectSteamerTower(block);
        showActionBar(player, formatSteamerHud(state, tower));
        return;
    }

    // 4. 放料进笼
    const recipe = STEAMER_RECIPES[heldId];
    if (!recipe) {
        showActionBar(player, "§7无法入笼（可蒸：生猪排/卷心菜/红豆/生鱼片/小麦面团/鸡蛋/花生/竹子/海带/豆腐/生鳕鱼/生鸡肉）");
        return;
    }
    const used = usedCapacity(state);
    if (used + recipe.slotSize > MAX_STEAMER_SLOTS_PER_LAYER) {
        showActionBar(player, `§c本层蒸格空间不足（已占 ${used}/${MAX_STEAMER_SLOTS_PER_LAYER} 槽）`);
        return;
    }
    state.slots.push({
        input: heldId,
        result: recipe.result,
        label: recipe.label,
        slotSize: recipe.slotSize,
        progress: 0,
        target: recipe.baseTicks,
        done: false
    });
    consumeMainhand(player);
    saveBlockState(stateKey, state);
    registerTrackedBlock(STEAMER_INDEX_KEY, block);
    playBlockSound(block, "use.bamboo_wood", 1.1);
    const tower = inspectSteamerTower(block);
    showActionBar(player, `§a已放入 ${recipe.label}（${usedCapacity(state)}/${MAX_STEAMER_SLOTS_PER_LAYER} 槽${tower.hasTopLid ? " · 2x 加速" : ""}）`);
}

function handleSteamerBreak(event) {
    const perm = event.brokenBlockPermutation;
    if (!perm || perm.type.id !== STEAMER_BLOCK_ID) return;
    const block = event.block;
    const dropLoc = block.center();
    if (perm.getState(HAS_LID_STATE) === true) {
        try {
            block.dimension.spawnItem(new ItemStack(STEAMER_LID_ID, 1), dropLoc);
        } catch {
            // 忽略掉落异常
        }
    }
    const stateKey = makeBlockKey("steamer", block);
    const state = loadBlockState(stateKey, defaultSteamerState);
    for (const s of state.slots || []) {
        try {
            block.dimension.spawnItem(new ItemStack(s.done ? s.result : s.input, 1), dropLoc);
        } catch {
            // 忽略掉落异常
        }
    }
    deleteBlockState(stateKey);
    unregisterTrackedBlock(STEAMER_INDEX_KEY, block);
}

function formatSteamerHud(state, tower) {
    const header = `§e竹蒸笼[${tower.layerIndex}/${tower.height}层]${tower.hasTopLid ? " §b[2x加盖]" : ""}${tower.hasHeat ? " §6[加热中]" : " §c[无热源]"}`;
    if (!state.slots || state.slots.length === 0) return `${header} §7· 空笼`;
    const parts = state.slots.map((s) => {
        if (s.done) return `§a${s.label}(熟)`;
        const pct = Math.min(99, Math.floor((s.progress / Math.max(1, s.target)) * 100));
        return `§f${s.label}(${pct}%)`;
    });
    return `${header} §7· ${parts.join(" ")}`;
}

/** 每 20 tick 推进全部活跃竹蒸笼进度，并为指向笼体的玩家刷新 ActionBar */
function tickSteamers() {
    const tracked = listTrackedBlocks(STEAMER_INDEX_KEY);
    for (const entry of tracked) {
        const pos = parseTrackedEntry(entry);
        if (!pos) continue;
        let block;
        try {
            block = pos.dimension.getBlock(pos.location);
        } catch {
            continue;
        }
        if (!block || block.typeId !== STEAMER_BLOCK_ID) {
            unregisterTrackedBlock(STEAMER_INDEX_KEY, { dimension: pos.dimension, location: pos.location });
            continue;
        }
        const stateKey = makeBlockKey("steamer", block);
        const state = loadBlockState(stateKey, defaultSteamerState);
        if (!state.slots || state.slots.length === 0) {
            setSteamingVisual(block, false);
            unregisterTrackedBlock(STEAMER_INDEX_KEY, block);
            continue;
        }
        const tower = inspectSteamerTower(block);
        const canSteam = tower.hasHeat && tower.height <= MAX_STEAMER_LAYERS;
        const pending = state.slots.some((s) => !s.done);
        setSteamingVisual(block, canSteam && pending);

        if (canSteam && pending) {
            const step = tower.hasTopLid ? TICK_INTERVAL * 2 : TICK_INTERVAL;
            let changed = false;
            for (const s of state.slots) {
                if (s.done) continue;
                s.progress = Math.min(s.target, (s.progress || 0) + step);
                if (s.progress >= s.target) {
                    s.done = true;
                    playBlockSound(block, "random.levelup", 1.4);
                }
                changed = true;
            }
            if (changed) saveBlockState(stateKey, state);
            if (Math.random() < 0.45) {
                spawnBlockParticle(block, "minecraft:campfire_smoke_particle", 0.9);
            }
        }
    }

    // 准星指向笼体时实时预览内部物品与进度
    try {
        for (const player of world.getAllPlayers()) {
            if (!player || !player.isValid) continue;
            const hit = player.getBlockFromViewDirection({ maxDistance: 6 });
            if (!hit?.block || hit.block.typeId !== STEAMER_BLOCK_ID) continue;
            const stateKey = makeBlockKey("steamer", hit.block);
            const state = loadBlockState(stateKey, defaultSteamerState);
            const tower = inspectSteamerTower(hit.block);
            showActionBar(player, formatSteamerHud(state, tower));
        }
    } catch {
        // 忽略玩家轮询异常
    }
}

/** 初始化叠层竹蒸笼系统 */
export function initSteamerSystem() {
    world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
        try {
            handleSteamerPlaceLimit(ev);
        } catch (err) {
            console.warn(`[ChineseDelight] steamer place limit error: ${err}`);
        }
    });
    world.afterEvents.playerInteractWithBlock.subscribe((ev) => {
        try {
            handleSteamerInteract(ev);
        } catch (err) {
            console.warn(`[ChineseDelight] steamer interact error: ${err}`);
        }
    });
    world.afterEvents.playerBreakBlock.subscribe((ev) => {
        try {
            handleSteamerBreak(ev);
        } catch (err) {
            console.warn(`[ChineseDelight] steamer break error: ${err}`);
        }
    });
    world.afterEvents.worldLoad.subscribe(() => {
        system.runInterval(() => {
            try {
                tickSteamers();
            } catch (err) {
                console.warn(`[ChineseDelight] steamer tick error: ${err}`);
            }
        }, TICK_INTERVAL);
    });
}
