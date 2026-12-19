import { ItemStack, system, world } from "@minecraft/server";
import {
    BROTH_META_BY_ID,
    HOTPOT_AURA_INTERVAL,
    HOTPOT_AURA_RADIUS,
    HOTPOT_BROTHS,
    HOTPOT_MAX_SLOTS,
    HOTPOT_SHABU_ITEMS
} from "../data/hotpotRecipes.js";
import { applyFoodBuffs } from "./buffEngine.js";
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

const HOTPOT_BLOCK_IDS = new Set(["chinesedelight:copper_hotpot", "chinesedelight:iron_hotpot"]);
const CHOPSTICKS_ID = "chinesedelight:bamboo_chopsticks";
const DIVIDED_STATE = "chinesedelight:is_divided";
const BOILING_STATE = "chinesedelight:boiling";
const HOTPOT_INDEX_KEY = "chinesedelight:hotpot_index";
const DIVIDER_ITEMS = new Set(["minecraft:iron_ingot", "minecraft:copper_ingot"]);

const lastInteractTick = new Map();

function defaultHotpotState() {
    return {
        leftBroth: null,
        rightBroth: null,
        items: []
    };
}

function setHotpotBoiling(block, boiling) {
    try {
        if (block.permutation.getState(BOILING_STATE) !== boiling) {
            block.setPermutation(block.permutation.withState(BOILING_STATE, boiling));
        }
    } catch {
        // 忽略状态写入异常
    }
}

function setHotpotDivided(block, divided) {
    try {
        if (block.permutation.getState(DIVIDED_STATE) !== divided) {
            block.setPermutation(block.permutation.withState(DIVIDED_STATE, divided));
        }
    } catch {
        // 忽略状态写入异常
    }
}

function hasAnyBroth(state) {
    return Boolean(state.leftBroth || state.rightBroth);
}

function brothLabel(brothId) {
    return brothId ? (BROTH_META_BY_ID[brothId]?.label ?? brothId) : "空锅";
}

function feedPlayerFromHotpot(player, nutrition) {
    try {
        const hunger = player.getComponent("minecraft:player.hunger");
        if (hunger && typeof hunger.setCurrentValue === "function") {
            hunger.setCurrentValue(Math.min(hunger.effectiveMax ?? 20, hunger.currentValue + nutrition));
        } else {
            player.addEffect("saturation", Math.max(2, Math.floor(nutrition / 2)), { amplifier: 0, showParticles: false });
        }
    } catch {
        try {
            player.addEffect("saturation", 3, { amplifier: 0, showParticles: false });
        } catch {
            // 忽略回退异常
        }
    }
}

function formatHotpotHud(block, state, boiling) {
    const divided = Boolean(block.permutation.getState(DIVIDED_STATE));
    const potName = block.typeId === "chinesedelight:copper_hotpot" ? "铜火锅" : "铁火锅";
    const modeTag = divided ? "鸳鸯锅" : "单锅";
    const brothDesc = divided
        ? `左:${brothLabel(state.leftBroth)} / 右:${brothLabel(state.rightBroth)}`
        : brothLabel(state.leftBroth);
    const heatTag = boiling ? "§6[沸腾]" : "§7[冷锅]";
    const now = system.currentTick;
    const readyCount = (state.items || []).filter((it) => now >= it.readyTick).length;
    return `§e${potName}(${modeTag}) ${heatTag} §f${brothDesc} §7| 食材 ${state.items.length}/${HOTPOT_MAX_SLOTS}（熟 ${readyCount}）`;
}

function handleHotpotInteract(event) {
    const block = event.block;
    const player = event.player;
    if (!block || !player || !HOTPOT_BLOCK_IDS.has(block.typeId)) return;

    const now = system.currentTick;
    const cdKey = `${player.id}|${block.location.x},${block.location.y},${block.location.z}`;
    if ((lastInteractTick.get(cdKey) ?? -10) + 4 > now) return;
    lastInteractTick.set(cdKey, now);

    const stateKey = makeBlockKey("hotpot", block);
    const state = loadBlockState(stateKey, defaultHotpotState);
    const heldId = event.itemStack?.typeId ?? null;
    const divided = Boolean(block.permutation.getState(DIVIDED_STATE));
    const hasHeat = hasHeatSourceBelow(block);
    const boiling = hasHeat && hasAnyBroth(state);
    setHotpotBoiling(block, boiling);

    // 1. 持铁锭/铜锭潜行右键：原位切换单锅 / 鸳鸯锅
    if (player.isSneaking && heldId && DIVIDER_ITEMS.has(heldId)) {
        const nextDivided = !divided;
        setHotpotDivided(block, nextDivided);
        if (!nextDivided) {
            state.rightBroth = null;
        }
        saveBlockState(stateKey, state);
        registerTrackedBlock(HOTPOT_INDEX_KEY, block);
        playBlockSound(block, "random.anvil_land", 1.5);
        showActionBar(player, nextDivided ? "§a已切换为鸳鸯锅（可分别注入左右双汤底）" : "§e已切换为单锅模式");
        return;
    }

    // 2. 注入汤底
    if (heldId && HOTPOT_BROTHS[heldId]) {
        const broth = HOTPOT_BROTHS[heldId];
        if (!divided) {
            state.leftBroth = broth.id;
        } else if (!state.leftBroth) {
            state.leftBroth = broth.id;
        } else if (!state.rightBroth) {
            state.rightBroth = broth.id;
        } else {
            // 鸳鸯锅已满时轮换覆盖右侧，便于更换口味
            state.rightBroth = broth.id;
        }
        consumeMainhand(player, broth.returnItem);
        saveBlockState(stateKey, state);
        registerTrackedBlock(HOTPOT_INDEX_KEY, block);
        setHotpotBoiling(block, hasHeat);
        playBlockSound(block, "bucket.empty_water", 1.1);
        showActionBar(player, `§a已注入 ${broth.label}`);
        return;
    }

    // 3. 持竹筷捞食（含云南菌汤未熟彩蛋 & 冷锅 50% 恶心边界）
    if (heldId === CHOPSTICKS_ID) {
        if (!state.items || state.items.length === 0) {
            showActionBar(player, "§7锅里还没有涮菜，右键放入肉片/豆腐/蔬菜/蘑菇");
            return;
        }
        // 优先捞已熟食材，否则捞最早下锅的食材
        let idx = state.items.findIndex((it) => now >= it.readyTick);
        if (idx === -1) idx = 0;
        const picked = state.items.splice(idx, 1)[0];
        saveBlockState(stateKey, state);

        const cooked = now >= picked.readyTick;
        const brothMeta = BROTH_META_BY_ID[picked.brothId] ?? BROTH_META_BY_ID[state.leftBroth];

        // 边界 1：冷锅强行捞食 -> 50% 概率施加 5 秒 nausea 并提示重新生火
        if (!hasHeat) {
            playBlockSound(block, "random.eat", 0.8);
            if (Math.random() < 0.5) {
                try {
                    player.addEffect("nausea", 100, { amplifier: 0, showParticles: true });
                } catch {
                    // 忽略效果异常
                }
                showActionBar(player, "§c锅底已熄火！强行吃冷锅菜引起反胃，请重新生火");
            } else {
                feedPlayerFromHotpot(player, Math.max(2, Math.floor((picked.nutrition || 4) / 2)));
                showActionBar(player, "§e冷锅勉强吃下，建议重新点旺锅底热源");
            }
            return;
        }

        // 边界 2：云南野生菌汤底未满熟化时间即捞食蘑菇 -> 5 秒 nausea + blindness 彩蛋
        if (picked.brothId === "yunnan_mushroom" && picked.isMushroom && !cooked) {
            playBlockSound(block, "random.burp", 0.7);
            try {
                player.addEffect("nausea", 100, { amplifier: 0, showParticles: true });
                player.addEffect("blindness", 100, { amplifier: 0, showParticles: false });
            } catch {
                // 忽略效果异常
            }
            showActionBar(player, "§d菌子还没煮熟就捞！眼前开始出现小人了……");
            return;
        }

        // 正常捞食：未熟只给少量饱食，熟透给满额饱食 + 汤底双轨增益
        playBlockSound(block, "random.eat", 1.1);
        if (!cooked) {
            feedPlayerFromHotpot(player, Math.max(2, Math.floor((picked.nutrition || 4) / 2)));
            showActionBar(player, `§e捞出半熟的 ${picked.label}（再涮一会儿更香）`);
            return;
        }

        feedPlayerFromHotpot(player, picked.nutrition || 5);
        if (brothMeta) {
            applyFoodBuffs(player, brothMeta);
        }
        showActionBar(player, `§a捞食热腾腾的 ${picked.label}（${brothMeta?.label ?? "火锅"}）`);
        return;
    }

    // 4. 潜行空手：清空锅内食材并归还
    if (player.isSneaking && !heldId) {
        if (state.items.length === 0) {
            showActionBar(player, formatHotpotHud(block, state, boiling));
            return;
        }
        for (const it of state.items) {
            giveOrDropItem(player, it.itemId, 1);
        }
        state.items = [];
        saveBlockState(stateKey, state);
        playBlockSound(block, "random.pop", 0.9);
        showActionBar(player, "§e已捞清锅内全部食材");
        return;
    }

    // 5. 下菜涮煮
    if (heldId && HOTPOT_SHABU_ITEMS[heldId]) {
        if (!hasAnyBroth(state)) {
            showActionBar(player, "§c请先向火锅注入汤底（或白米粥）再下菜");
            return;
        }
        if (state.items.length >= HOTPOT_MAX_SLOTS) {
            showActionBar(player, `§c火锅最多同时涮 ${HOTPOT_MAX_SLOTS} 份食材，请用竹筷捞食`);
            return;
        }
        const meta = HOTPOT_SHABU_ITEMS[heldId];
        let targetBroth = state.leftBroth || state.rightBroth;
        if (divided && state.leftBroth && state.rightBroth) {
            targetBroth = state.items.length % 2 === 0 ? state.leftBroth : state.rightBroth;
        }
        state.items.push({
            itemId: heldId,
            label: meta.label,
            nutrition: meta.nutrition,
            isMushroom: meta.isMushroom,
            brothId: targetBroth,
            readyTick: now + meta.cookTicks
        });
        consumeMainhand(player);
        saveBlockState(stateKey, state);
        registerTrackedBlock(HOTPOT_INDEX_KEY, block);
        playBlockSound(block, "random.splash", 1.2);
        showActionBar(player, `§a已下锅：${meta.label}（${brothLabel(targetBroth)} · ${state.items.length}/${HOTPOT_MAX_SLOTS}）`);
        return;
    }

    // 6. 其他点击：展示当前状态
    showActionBar(player, formatHotpotHud(block, state, boiling));
}

function handleHotpotBreak(event) {
    const perm = event.brokenBlockPermutation;
    if (!perm || !HOTPOT_BLOCK_IDS.has(perm.type.id)) return;
    const block = event.block;
    const stateKey = makeBlockKey("hotpot", block);
    const state = loadBlockState(stateKey, defaultHotpotState);
    const dropLoc = block.center();
    for (const it of state.items || []) {
        try {
            block.dimension.spawnItem(new ItemStack(it.itemId, 1), dropLoc);
        } catch {
            // 忽略掉落异常
        }
    }
    deleteBlockState(stateKey);
    unregisterTrackedBlock(HOTPOT_INDEX_KEY, block);
}

/** 每 80 tick（4 秒）检查沸腾火锅：同步沸腾状态、播蒸汽粒子、向周围 6 格玩家施加生命恢复 I（5 秒） */
function tickHotpotAura() {
    const tracked = listTrackedBlocks(HOTPOT_INDEX_KEY);
    for (const entry of tracked) {
        const pos = parseTrackedEntry(entry);
        if (!pos) continue;
        let block;
        try {
            block = pos.dimension.getBlock(pos.location);
        } catch {
            continue;
        }
        if (!block || !HOTPOT_BLOCK_IDS.has(block.typeId)) {
            unregisterTrackedBlock(HOTPOT_INDEX_KEY, { dimension: pos.dimension, location: pos.location });
            continue;
        }
        const stateKey = makeBlockKey("hotpot", block);
        const state = loadBlockState(stateKey, defaultHotpotState);
        const boiling = hasHeatSourceBelow(block) && hasAnyBroth(state);
        setHotpotBoiling(block, boiling);
        if (!boiling) continue;

        spawnBlockParticle(block, "minecraft:campfire_smoke_particle", 0.85);
        try {
            const players = pos.dimension.getPlayers({
                location: block.center(),
                maxDistance: HOTPOT_AURA_RADIUS
            });
            for (const p of players) {
                if (!p || !p.isValid) continue;
                p.addEffect("regeneration", 100, { amplifier: 0, showParticles: false });
            }
        } catch {
            // 忽略围炉光环异常
        }
    }
}

/** 初始化双态中式火锅系统 */
export function initHotpotSystem() {
    world.afterEvents.playerInteractWithBlock.subscribe((ev) => {
        try {
            handleHotpotInteract(ev);
        } catch (err) {
            console.warn(`[ChineseDelight] hotpot interact error: ${err}`);
        }
    });
    world.afterEvents.playerBreakBlock.subscribe((ev) => {
        try {
            handleHotpotBreak(ev);
        } catch (err) {
            console.warn(`[ChineseDelight] hotpot break error: ${err}`);
        }
    });
    world.afterEvents.worldLoad.subscribe(() => {
        system.runInterval(() => {
            try {
                tickHotpotAura();
            } catch (err) {
                console.warn(`[ChineseDelight] hotpot aura tick error: ${err}`);
            }
        }, HOTPOT_AURA_INTERVAL);
    });
}
