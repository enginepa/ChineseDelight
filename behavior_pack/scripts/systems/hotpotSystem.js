import { EquipmentSlot, ItemStack, system, world } from "@minecraft/server";
import {
    BROTH_META_BY_ID,
    HOTPOT_AURA_INTERVAL,
    HOTPOT_AURA_RADIUS,
    HOTPOT_BROTHS,
    HOTPOT_MAX_SLOTS,
    HOTPOT_SHABU_ITEMS
} from "../data/hotpotRecipes.js";
import {
    CHOPSTICKS_COOKED,
    CHOPSTICKS_RAW,
    makeCookedChopsticks,
    readChopsticksData,
    replaceMainhandChopsticks
} from "./chopsticksSystem.js";
import {
    checkAndSetCooldown,
    consumeMainhand,
    createCooldownMap,
    deleteBlockState,
    giveOrDropItem,
    hasHeatSourceBelow,
    isCreative,
    listTrackedBlocks,
    loadBlockState,
    makeBlockKey,
    parseTrackedEntry,
    playBlockSound,
    registerTrackedBlock,
    saveBlockState,
    showActionBar,
    unregisterTrackedBlock
} from "./cookwareUtils.js";

const HOTPOT_BLOCK_IDS = new Set(["chinesedelight:copper_hotpot", "chinesedelight:iron_hotpot"]);
const CHOPSTICKS_ID = "chinesedelight:bamboo_chopsticks";
const DIVIDED_STATE = "chinesedelight:is_divided";
const BOILING_STATE = "chinesedelight:boiling";
const BROTH_VISUAL_STATE = "chinesedelight:broth_visual";
const POT_SCALE_STATE = "chinesedelight:pot_scale";
const HOTPOT_INDEX_KEY = "chinesedelight:hotpot_index";
const DIVIDER_ITEMS = new Set(["minecraft:iron_ingot", "minecraft:copper_ingot"]);
const QUICK_SHABU_SLICES = new Set([
    "chinesedelight:raw_mutton_slice",
    "chinesedelight:raw_beef_slice",
    "chinesedelight:raw_pork_slice",
    "chinesedelight:raw_fish_slice",
    "farmersdelight:cod_slice",
    "farmersdelight:salmon_slice",
    "farmersdelight:mutton_chops",
    "farmersdelight:bacon"
]);

const BROTH_VISUAL_INDEX = {
    clear: 1,
    spicy_butter: 2,
    kaili_sour: 3,
    shunde_porridge: 4,
    yunnan_mushroom: 5,
    sauerkraut_pork: 6
};


const OLD_BROTH_THRESHOLD = 16;
const lastInteractTick = createCooldownMap();

/** 判定火锅方块是否为主格（1x1、2x2 西北角、3x3 中心格），跳过全部从格 */
function isMasterHotpotBlock(block) {
    if (!block || !HOTPOT_BLOCK_IDS.has(block.typeId)) return false;
    const scale = block.permutation.getState(POT_SCALE_STATE) ?? 1;
    if (scale === 1 || scale === 3) return true;
    if (scale === 2) {
        return block.permutation.getState("minecraft:cardinal_direction") === "north";
    }
    return false;
}

/** 降级为多方块从格时清理其追踪索引并弹出残留食材，防止孤立动态属性与跨簇篡改 */
function demoteSlaveHotpot(block) {
    unregisterTrackedBlock(HOTPOT_INDEX_KEY, block);
    const key = makeBlockKey("hotpot", block);
    const st = loadBlockState(key, defaultHotpotState);
    if (Array.isArray(st.items) && st.items.length > 0) {
        const dropLoc = block.center();
        for (const it of st.items) {
            try { block.dimension.spawnItem(new ItemStack(it.itemId, 1), dropLoc); } catch (err) { console.warn(`[ChineseDelight] hotpot drop slave item failed: ${err}`); }
        }
    }
    if (hasAnyBroth(st) || (Array.isArray(st.items) && st.items.length > 0) || (st.shabuCount || 0) > 0) {
        deleteBlockState(key);
    }
}

function defaultHotpotState() {
    return {
        leftBroth: null,
        rightBroth: null,
        items: [],
        shabuCount: 0
    };
}

function setBlockStateSafe(block, stateName, value) {
    try {
        if (block.permutation.getState(stateName) !== value) {
            block.setPermutation(block.permutation.withState(stateName, value));
        }
    } catch {
        // 忽略状态写入异常
    }
}

function setBlockStatesSafe(block, updates) {
    try {
        let perm = block.permutation;
        let changed = false;
        for (const [k, v] of Object.entries(updates)) {
            if (perm.getState(k) !== v) {
                perm = perm.withState(k, v);
                changed = true;
            }
        }
        if (changed) block.setPermutation(perm);
    } catch {
        // 忽略状态写入异常
    }
}

function getClusterBlocks(masterBlock) {
    const out = [masterBlock];
    try {
        const scale = masterBlock.permutation.getState(POT_SCALE_STATE) ?? 1;
        if (scale !== 2 && scale !== 3) return out;
        const dim = masterBlock.dimension;
        const { x, y, z } = masterBlock.location;
        const offsets = scale === 3
            ? [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]
            : [[1,0],[0,1],[1,1]];
        for (const [dx, dz] of offsets) {
            const nb = dim.getBlock({ x: x + dx, y, z: z + dz });
            if (nb && nb.typeId === masterBlock.typeId) out.push(nb);
        }
    } catch {
        // 忽略区块读取异常
    }
    return out;
}

function syncHotpotVisuals(block, state, boiling) {
    const leftIdx = state.leftBroth ? (BROTH_VISUAL_INDEX[state.leftBroth] ?? 1) : 0;
    const rightIdx = state.rightBroth ? (BROTH_VISUAL_INDEX[state.rightBroth] ?? 1) : 0;
    const divided = Boolean(block.permutation.getState(DIVIDED_STATE));
    const scale = block.permutation.getState(POT_SCALE_STATE) ?? 1;
    const mx = block.location.x;

    for (const member of getClusterBlocks(block)) {
        let visualIdx = leftIdx || rightIdx;
        if (divided) {
            if (scale === 2) {
                // 2x2：西半侧(dx=0)显示左锅底，东半侧(dx=1)显示右锅底
                visualIdx = member.location.x === mx ? leftIdx : rightIdx;
            } else if (scale === 3) {
                // 3x3：西列(dx=-1)显示左锅底，东列(dx=+1)显示右锅底，中列显示主锅底
                const dx = member.location.x - mx;
                visualIdx = dx < 0 ? leftIdx : dx > 0 ? rightIdx : (leftIdx || rightIdx);
            } else {
                // 1x1 单格鸳鸯锅：优先显示最新注入的右锅底，便于视觉反馈
                visualIdx = rightIdx || leftIdx;
            }
        }
        setBlockStatesSafe(member, {
            [BOILING_STATE]: boiling,
            [BROTH_VISUAL_STATE]: visualIdx,
            [DIVIDED_STATE]: divided
        });
    }
}

function hasAnyBroth(state) {
    return Boolean(state.leftBroth || state.rightBroth);
}

function brothLabel(brothId) {
    return brothId ? (BROTH_META_BY_ID[brothId]?.label ?? brothId) : "空锅";
}

function isSamePot(dim, x, y, z, typeId) {
    try {
        const b = dim.getBlock({ x, y, z });
        return Boolean(b && b.typeId === typeId);
    } catch {
        return false;
    }
}

function isSquareFull(dim, x0, y, z0, size, typeId) {
    for (let dx = 0; dx < size; dx++) {
        for (let dz = 0; dz < size; dz++) {
            if (!isSamePot(dim, x0 + dx, y, z0 + dz, typeId)) return false;
        }
    }
    return true;
}

/** 8 邻域 BFS 扫描整片相连同类火锅，优先合并 3x3、其次 2x2，其余全部还原 1x1，杜绝隐形占位格残留 */
function refreshHotpotCluster(dim, cx, y, cz, typeId) {
    const keyOf = (x, z) => `${x},${z}`;
    const visited = new Set();
    const cells = [];
    const queue = [];

    // 起点与 8 邻域入队（支持拆掉中心或边缘一格后仍能扫到整片相邻火锅）
    for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
            const nx = cx + dx;
            const nz = cz + dz;
            const k = keyOf(nx, nz);
            if (visited.has(k)) continue;
            if (isSamePot(dim, nx, y, nz, typeId)) {
                visited.add(k);
                queue.push({ x: nx, z: nz });
            }
        }
    }

    const MAX_SCAN = 64;
    while (queue.length > 0 && cells.length < MAX_SCAN) {
        const cur = queue.shift();
        cells.push(cur);
        for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
                if (dx === 0 && dz === 0) continue;
                const nx = cur.x + dx;
                const nz = cur.z + dz;
                const k = keyOf(nx, nz);
                if (visited.has(k)) continue;
                if (isSamePot(dim, nx, y, nz, typeId)) {
                    visited.add(k);
                    queue.push({ x: nx, z: nz });
                }
            }
        }
    }

    if (cells.length === 0) return;

    // 稳定按 (x, z) 升序排序，保证多方块划分确定且不抖动
    cells.sort((a, b) => (a.x - b.x) || (a.z - b.z));
    const cellSet = new Set(cells.map((c) => keyOf(c.x, c.z)));
    const assigned = new Set();

    const hasSquare = (ox, oz, size) => {
        for (let dx = 0; dx < size; dx++) {
            for (let dz = 0; dz < size; dz++) {
                const k = keyOf(ox + dx, oz + dz);
                if (!cellSet.has(k) || assigned.has(k)) return false;
            }
        }
        return true;
    };

    // 优先检测 3x3：中心格 pot_scale=3，四边 pot_scale=4，四角 pot_scale=5（全实体拼合 48x48，无隐形格）
    const DIR_STATE = "minecraft:cardinal_direction";
    const CELL_3X3 = [
        [0, 0, 5, "north"], [1, 0, 4, "north"], [2, 0, 5, "east"],
        [0, 1, 4, "west"],  [1, 1, 3, "north"], [2, 1, 4, "east"],
        [0, 2, 5, "west"],  [1, 2, 4, "south"], [2, 2, 5, "south"]
    ];
    for (const c of cells) {
        if (!hasSquare(c.x, c.z, 3)) continue;
        for (const [dx, dz, sc, dir] of CELL_3X3) {
            const bx = c.x + dx;
            const bz = c.z + dz;
            assigned.add(keyOf(bx, bz));
            const b = dim.getBlock({ x: bx, y, z: bz });
            if (b) {
                setBlockStatesSafe(b, { [POT_SCALE_STATE]: sc, [DIR_STATE]: dir });
                if (sc !== 3) demoteSlaveHotpot(b);
            }
        }
        const center = dim.getBlock({ x: c.x + 1, y, z: c.z + 1 });
        if (center) {
            const st = loadBlockState(makeBlockKey("hotpot", center), defaultHotpotState);
            syncHotpotVisuals(center, st, hasClusterHeatSource(center) && hasAnyBroth(st));
        }
    }

    // 其次检测 2x2：四角无缝拼合 pot_scale=2（32x32 全实体，西北角为主格）
    const CELL_2X2 = [
        [0, 0, "north"], [1, 0, "east"],
        [0, 1, "west"],  [1, 1, "south"]
    ];
    for (const c of cells) {
        if (!hasSquare(c.x, c.z, 2)) continue;
        for (const [dx, dz, dir] of CELL_2X2) {
            const bx = c.x + dx;
            const bz = c.z + dz;
            assigned.add(keyOf(bx, bz));
            const b = dim.getBlock({ x: bx, y, z: bz });
            if (b) {
                setBlockStatesSafe(b, { [POT_SCALE_STATE]: 2, [DIR_STATE]: dir });
                if (dir !== "north") demoteSlaveHotpot(b);
            }
        }
        const master = dim.getBlock({ x: c.x, y, z: c.z });
        if (master) {
            const st = loadBlockState(makeBlockKey("hotpot", master), defaultHotpotState);
            syncHotpotVisuals(master, st, hasClusterHeatSource(master) && hasAnyBroth(st));
        }
    }

    // 剩余未归属的全部恢复为 1x1（空锅同步重置鸳鸯隔板，杜绝幽灵隔板）
    for (const c of cells) {
        if (assigned.has(keyOf(c.x, c.z))) continue;
        const b = dim.getBlock({ x: c.x, y, z: c.z });
        if (b) {
            setBlockStateSafe(b, POT_SCALE_STATE, 1);
            const st = loadBlockState(makeBlockKey("hotpot", b), defaultHotpotState);
            if (!hasAnyBroth(st) && (!st.items || st.items.length === 0)) {
                setBlockStateSafe(b, DIVIDED_STATE, false);
            }
            syncHotpotVisuals(b, st, hasHeatSourceBelow(b) && hasAnyBroth(st));
        }
    }
}

/** 若玩家点击的是 2x2 / 3x3 从格，路由到所属主锅方块；若孤立则自动自愈回 1x1 */
function resolveMasterHotpot(block) {
    try {
        const scale = block.permutation.getState(POT_SCALE_STATE) ?? 1;
        if (scale === 1 || scale === 3) return block;
        const dir = block.permutation.getState("minecraft:cardinal_direction") ?? "north";
        const dim = block.dimension;
        const { x, y, z } = block.location;

        if (scale === 2) {
            if (dir === "north") return block;
            const off = dir === "east" ? [-1, 0] : dir === "south" ? [-1, -1] : [0, -1];
            const nb = dim.getBlock({ x: x + off[0], y, z: z + off[1] });
            if (nb && nb.typeId === block.typeId && nb.permutation.getState(POT_SCALE_STATE) === 2
                && nb.permutation.getState("minecraft:cardinal_direction") === "north") {
                return nb;
            }
            setBlockStateSafe(block, POT_SCALE_STATE, 1);
            return block;
        }

        if (scale === 4 || scale === 5) {
            const offMap4 = { north: [0, 1], east: [-1, 0], south: [0, -1], west: [1, 0] };
            const offMap5 = { north: [1, 1], east: [-1, 1], south: [-1, -1], west: [1, -1] };
            const off = (scale === 4 ? offMap4 : offMap5)[dir];
            if (off) {
                const nb = dim.getBlock({ x: x + off[0], y, z: z + off[1] });
                if (nb && nb.typeId === block.typeId && nb.permutation.getState(POT_SCALE_STATE) === 3) {
                    return nb;
                }
            }
            setBlockStateSafe(block, POT_SCALE_STATE, 1);
            return block;
        }
    } catch {
        // 忽略查找异常
    }
    return block;
}

/** 检查簇下任意格是否存在热源（支持 2x2 / 3x3 中心或边缘炉膛供热） */
function hasClusterHeatSource(masterBlock) {
    if (hasHeatSourceBelow(masterBlock)) return true;
    const scale = masterBlock.permutation.getState(POT_SCALE_STATE) ?? 1;
    if (scale <= 1) return false;
    const dim = masterBlock.dimension;
    const { x, y, z } = masterBlock.location;
    const offsets = scale === 3
        ? [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]
        : [[1,0],[0,1],[1,1]];
    for (const [dx, dz] of offsets) {
        const nb = dim.getBlock({ x: x + dx, y, z: z + dz });
        if (nb && hasHeatSourceBelow(nb)) return true;
    }
    return false;
}

/** 尝试消耗玩家副手或背包中的 1 片生肉卷（创造模式不消耗，用于筷子直接涮肉吃） */
function takeQuickShabuSlice(player) {
    try {
        const creative = isCreative(player);
        const eq = player.getComponent("minecraft:equippable");
        const off = eq?.getEquipment(EquipmentSlot.Offhand);
        if (off && QUICK_SHABU_SLICES.has(off.typeId)) {
            const id = off.typeId;
            if (!creative) {
                if (off.amount > 1) {
                    off.amount -= 1;
                    eq.setEquipment(EquipmentSlot.Offhand, off);
                } else {
                    eq.setEquipment(EquipmentSlot.Offhand, undefined);
                }
            }
            return id;
        }
        const inv = player.getComponent("minecraft:inventory")?.container;
        if (!inv) return null;
        for (let i = 0; i < inv.size; i++) {
            const item = inv.getItem(i);
            if (item && QUICK_SHABU_SLICES.has(item.typeId)) {
                const id = item.typeId;
                if (!creative) {
                    if (item.amount > 1) {
                        item.amount -= 1;
                        inv.setItem(i, item);
                    } else {
                        inv.setItem(i, undefined);
                    }
                }
                return id;
            }
        }
    } catch (err) {
        console.warn(`[ChineseDelight] takeQuickShabuSlice failed: ${err}`);
    }
    return null;
}

function feedPlayerFromHotpot(player, nutrition) {
    try {
        const hunger = player.getComponent("minecraft:player.hunger");
        if (hunger && typeof hunger.setCurrentValue === "function") {
            hunger.setCurrentValue(Math.min(hunger.effectiveMax ?? 20, hunger.currentValue + nutrition));
        } else {
            player.addEffect("saturation", Math.max(2, Math.floor(nutrition / 2)), { amplifier: 0, showParticles: false });
        }
    } catch (err) {
        console.warn(`[ChineseDelight] feedPlayerFromHotpot hunger failed: ${err}`);
        try {
            player.addEffect("saturation", 3, { amplifier: 0, showParticles: false });
        } catch (err2) {
            console.warn(`[ChineseDelight] feedPlayerFromHotpot saturation fallback failed: ${err2}`);
        }
    }
}

function formatHotpotHud(block, state, boiling) {
    const divided = Boolean(block.permutation.getState(DIVIDED_STATE));
    const scale = block.permutation.getState(POT_SCALE_STATE) ?? 1;
    const sizeTag = scale === 3 ? "3×3宴席" : (scale === 2 ? "2×2大" : "");
    const potName = block.typeId === "chinesedelight:copper_hotpot" ? `${sizeTag}铜火锅` : `${sizeTag}铁火锅`;
    const modeTag = divided ? "鸳鸯锅" : "单锅";
    const brothDesc = divided
        ? `左:${brothLabel(state.leftBroth)} / 右:${brothLabel(state.rightBroth)}`
        : brothLabel(state.leftBroth);
    const oldTag = (state.shabuCount || 0) >= OLD_BROTH_THRESHOLD ? "§6[浓汤老底]" : "";
    const heatTag = boiling ? "§6[沸腾]" : "§7[冷锅]";
    const now = system.currentTick;
    const readyCount = (state.items || []).filter((it) => now >= it.readyTick).length;
    return `§e${potName}(${modeTag}) ${heatTag}${oldTag} §f${brothDesc} §7| 食材 ${state.items.length}/${HOTPOT_MAX_SLOTS}（熟 ${readyCount}）`;
}

function handleHotpotInteract(event) {
    const rawBlock = event.block;
    const player = event.player;
    if (!rawBlock || !player || !HOTPOT_BLOCK_IDS.has(rawBlock.typeId)) return;

    const block = resolveMasterHotpot(rawBlock);
    const now = system.currentTick;
    const cdKey = `${player.id}|${block.location.x},${block.location.y},${block.location.z}`;
    if (!checkAndSetCooldown(lastInteractTick, cdKey, 4)) return;

    const stateKey = makeBlockKey("hotpot", block);
    const state = loadBlockState(stateKey, defaultHotpotState);
    const heldId = event.itemStack?.typeId ?? null;
    const divided = Boolean(block.permutation.getState(DIVIDED_STATE));
    const hasHeat = hasClusterHeatSource(block);
    const boiling = hasHeat && hasAnyBroth(state);
    syncHotpotVisuals(block, state, boiling);

    // 1. 持铁锭/铜锭右键（潜行与否皆可）：原位切换单锅 / 鸳鸯锅
    if (heldId && DIVIDER_ITEMS.has(heldId)) {
        const nextDivided = !divided;
        setBlockStateSafe(block, DIVIDED_STATE, nextDivided);
        if (!nextDivided) state.rightBroth = null;
        saveBlockState(stateKey, state);
        registerTrackedBlock(HOTPOT_INDEX_KEY, block);
        syncHotpotVisuals(block, state, hasHeat && hasAnyBroth(state));
        playBlockSound(block, "random.anvil_land", 1.5);
        showActionBar(player, nextDivided ? "§e切换为鸳鸯锅" : "§e切换为单锅");
        return;
    }

    // 2. 注入汤底
    if (heldId && HOTPOT_BROTHS[heldId]) {
        const broth = HOTPOT_BROTHS[heldId];
        if (!divided) {
            state.leftBroth = broth.id;
        } else if (!state.leftBroth) {
            state.leftBroth = broth.id;
        } else {
            state.rightBroth = broth.id;
        }
        state.shabuCount = 0;
        consumeMainhand(player, broth.returnItem);
        saveBlockState(stateKey, state);
        registerTrackedBlock(HOTPOT_INDEX_KEY, block);
        syncHotpotVisuals(block, state, hasHeat);
        playBlockSound(block, "bucket.empty_water", 1.1);
        showActionBar(player, `§f已注入${broth.label}`);
        return;
    }

    // 3A. 持“夹生食竹筷”右键沸腾火锅：涮熟 → 转为“夹熟食竹筷”
    if (heldId === CHOPSTICKS_RAW) {
        if (!boiling) {
            showActionBar(player, "§7需先注入汤底并加热");
            return;
        }
        const data = readChopsticksData(event.itemStack);
        let brothId = state.leftBroth || state.rightBroth;
        if (divided && state.leftBroth && state.rightBroth) {
            brothId = ((state.shabuCount || 0) % 2 === 0) ? state.leftBroth : state.rightBroth;
        }
        state.shabuCount = (state.shabuCount || 0) + 1;
        const oldBroth = state.shabuCount >= OLD_BROTH_THRESHOLD ? 1 : 0;
        saveBlockState(stateKey, state);

        const cookedStick = makeCookedChopsticks({
            meatId: data.meatId,
            label: data.meatLabel,
            nutrition: data.nutrition,
            brothId,
            oldBroth,
            dipId: ""
        });
        replaceMainhandChopsticks(player, cookedStick);
        playBlockSound(block, "random.fizz", 1.25);
        showActionBar(player, `§f已涮熟：${data.meatLabel}（${brothLabel(brothId)}）`);
        return;
    }

    // 3B. 持“夹熟食竹筷”再点火锅
    if (heldId === CHOPSTICKS_COOKED) {
        return;
    }

    // 3C. 持空竹筷捞食 / 兜底从背包夹肉卷现涮
    if (heldId === CHOPSTICKS_ID) {
        if (!state.items || state.items.length === 0) {
            if (boiling) {
                const sliceId = takeQuickShabuSlice(player);
                if (sliceId && HOTPOT_SHABU_ITEMS[sliceId]) {
                    const meta = HOTPOT_SHABU_ITEMS[sliceId];
                    const brothId = state.leftBroth || state.rightBroth;
                    state.shabuCount = (state.shabuCount || 0) + 1;
                    const oldBroth = state.shabuCount >= OLD_BROTH_THRESHOLD ? 1 : 0;
                    saveBlockState(stateKey, state);
                    const cookedStick = makeCookedChopsticks({
                        meatId: sliceId,
                        label: meta.label,
                        nutrition: meta.nutrition || 6,
                        brothId,
                        oldBroth,
                        dipId: ""
                    });
                    replaceMainhandChopsticks(player, cookedStick);
                    playBlockSound(block, "random.fizz", 1.25);
                    showActionBar(player, `§f已涮熟：${meta.label}（${brothLabel(brothId)}）`);
                    return;
                }
            }
            showActionBar(player, "§7锅内暂无食材");
            return;
        }

        let idx = state.items.findIndex((it) => now >= it.readyTick);
        if (idx === -1) idx = 0;
        const picked = state.items.splice(idx, 1)[0];
        const cooked = now >= picked.readyTick;
        if (cooked && hasHeat) state.shabuCount = (state.shabuCount || 0) + 1;
        saveBlockState(stateKey, state);

        const brothId = picked.brothId || state.leftBroth || state.rightBroth;

        if (!hasHeat) {
            playBlockSound(block, "random.eat", 0.8);
            if (Math.random() < 0.5) {
                try { player.addEffect("nausea", 100, { amplifier: 0, showParticles: true }); } catch (err) { console.warn(`[ChineseDelight] cold hotpot nausea failed: ${err}`); }
                showActionBar(player, "§c锅底已凉");
            } else {
                feedPlayerFromHotpot(player, Math.max(2, Math.floor((picked.nutrition || 4) / 2)));
            }
            return;
        }

        if (picked.brothId === "yunnan_mushroom" && picked.isMushroom && !cooked) {
            playBlockSound(block, "random.burp", 0.7);
            try {
                player.addEffect("nausea", 100, { amplifier: 0, showParticles: true });
                player.addEffect("blindness", 100, { amplifier: 0, showParticles: false });
            } catch (err) {
                console.warn(`[ChineseDelight] raw mushroom effect failed: ${err}`);
            }
            showActionBar(player, "§d菌子尚未煮熟");
            return;
        }

        if (!cooked) {
            playBlockSound(block, "random.eat", 1.0);
            feedPlayerFromHotpot(player, Math.max(2, Math.floor((picked.nutrition || 4) / 2)));
            showActionBar(player, `§e半熟：${picked.label}`);
            return;
        }

        const oldBroth = (state.shabuCount || 0) >= OLD_BROTH_THRESHOLD ? 1 : 0;
        const cookedStick = makeCookedChopsticks({
            meatId: picked.itemId,
            label: picked.label,
            nutrition: picked.nutrition || 5,
            brothId,
            oldBroth,
            dipId: ""
        });
        replaceMainhandChopsticks(player, cookedStick);
        playBlockSound(block, "random.splash", 1.3);
        showActionBar(player, `§f捞起：${picked.label}（${brothLabel(brothId)}）`);
        return;
    }

    // 4. 潜行空手：清空锅内食材并归还
    if (player.isSneaking && !heldId) {
        if (state.items.length === 0) {
            showActionBar(player, formatHotpotHud(block, state, boiling));
            return;
        }
        for (const it of state.items) giveOrDropItem(player, it.itemId, 1);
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
    const dim = block.dimension;
    const loc = { ...block.location };
    const typeId = perm.type.id;

    const stateKey = makeBlockKey("hotpot", block);
    const state = loadBlockState(stateKey, defaultHotpotState);
    const dropLoc = block.center();
    for (const it of state.items || []) {
        try { dim.spawnItem(new ItemStack(it.itemId, 1), dropLoc); } catch {}
    }
    deleteBlockState(stateKey);
    unregisterTrackedBlock(HOTPOT_INDEX_KEY, block);

    system.run(() => refreshHotpotCluster(dim, loc.x, loc.y, loc.z, typeId));
}

/** 沸腾视觉状态同步（已全量移除粒子，40 tick 低频兜底） */
function tickHotpotBubbles() {
    const tracked = listTrackedBlocks(HOTPOT_INDEX_KEY);
    for (const entry of tracked) {
        const pos = parseTrackedEntry(entry);
        if (!pos) continue;
        let block;
        try { block = pos.dimension.getBlock(pos.location); } catch { continue; }
        if (!block) continue;
        if (!HOTPOT_BLOCK_IDS.has(block.typeId)) {
            unregisterTrackedBlock(HOTPOT_INDEX_KEY, { dimension: pos.dimension, location: pos.location });
            continue;
        }
        if (!isMasterHotpotBlock(block)) continue;

        const stateKey = makeBlockKey("hotpot", block);
        const state = loadBlockState(stateKey, defaultHotpotState);
        const boiling = hasClusterHeatSource(block) && hasAnyBroth(state);
        syncHotpotVisuals(block, state, boiling);
    }
}

/** 每 80 tick（4 秒）向沸腾火锅周围 6 格玩家施加生命恢复 I（5 秒） */
function tickHotpotAura() {
    const tracked = listTrackedBlocks(HOTPOT_INDEX_KEY);
    for (const entry of tracked) {
        const pos = parseTrackedEntry(entry);
        if (!pos) continue;
        let block;
        try { block = pos.dimension.getBlock(pos.location); } catch { continue; }
        if (!block) continue;
        if (!HOTPOT_BLOCK_IDS.has(block.typeId)) {
            unregisterTrackedBlock(HOTPOT_INDEX_KEY, { dimension: pos.dimension, location: pos.location });
            continue;
        }
        if (!isMasterHotpotBlock(block)) continue;
        const stateKey = makeBlockKey("hotpot", block);
        const state = loadBlockState(stateKey, defaultHotpotState);
        const boiling = hasClusterHeatSource(block) && hasAnyBroth(state);
        if (!boiling) continue;

        try {
            const players = pos.dimension.getPlayers({
                location: block.center(),
                maxDistance: HOTPOT_AURA_RADIUS
            });
            for (const p of players) {
                if (!p || !p.isValid) continue;
                try {
                    p.addEffect("regeneration", 100, { amplifier: 0, showParticles: false });
                } catch (err) {
                    console.warn(`[ChineseDelight] hotpot aura regeneration failed: ${err}`);
                }
            }
        } catch (err) {
            console.warn(`[ChineseDelight] hotpot aura tick query failed: ${err}`);
        }
    }
}

/** 初始化双态中式火锅系统 */
export function initHotpotSystem() {
    world.afterEvents.playerPlaceBlock.subscribe((ev) => {
        if (!ev.block || !HOTPOT_BLOCK_IDS.has(ev.block.typeId)) return;
        const dim = ev.block.dimension;
        const loc = { ...ev.block.location };
        const typeId = ev.block.typeId;
        system.run(() => {
            try {
                const placed = dim.getBlock(loc);
                if (placed && placed.typeId === typeId) {
                    // 防止创造模式中键复制（带状态 NBT）导致新放的空锅残留汤底/沸腾/隐形状态
                    setBlockStateSafe(placed, BOILING_STATE, false);
                    setBlockStateSafe(placed, BROTH_VISUAL_STATE, 0);
                    setBlockStateSafe(placed, DIVIDED_STATE, false);
                    setBlockStateSafe(placed, POT_SCALE_STATE, 1);
                }
            } catch {}
            refreshHotpotCluster(dim, loc.x, loc.y, loc.z, typeId);
        });
    });
    world.afterEvents.playerInteractWithBlock.subscribe((ev) => {
        try { handleHotpotInteract(ev); } catch (err) { console.warn(`[ChineseDelight] hotpot interact error: ${err}`); }
    });
    world.afterEvents.playerBreakBlock.subscribe((ev) => {
        try { handleHotpotBreak(ev); } catch (err) { console.warn(`[ChineseDelight] hotpot break error: ${err}`); }
    });
    world.afterEvents.worldLoad.subscribe(() => {
        system.runInterval(() => {
            try { tickHotpotBubbles(); } catch (err) { console.warn(`[ChineseDelight] hotpot bubble tick error: ${err}`); }
        }, 40);
        system.runInterval(() => {
            try { tickHotpotAura(); } catch (err) { console.warn(`[ChineseDelight] hotpot aura tick error: ${err}`); }
        }, HOTPOT_AURA_INTERVAL);
    });
}
