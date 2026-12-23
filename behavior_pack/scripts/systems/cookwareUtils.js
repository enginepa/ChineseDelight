import { EquipmentSlot, GameMode, ItemStack, system, world } from "@minecraft/server";

/** 原版与农夫乐事常见热源方块 ID 集合（补充 tag 判定） */
const HEAT_BLOCK_IDS = new Set([
    "minecraft:campfire",
    "minecraft:soul_campfire",
    "minecraft:fire",
    "minecraft:soul_fire",
    "minecraft:lava",
    "minecraft:flowing_lava",
    "minecraft:magma",
    "minecraft:lit_furnace",
    "minecraft:lit_smoker",
    "minecraft:lit_blast_furnace",
    "farmersdelight:stove",
    "chinesedelight:hearth_table_center"
]);

/** 常见导热方块 ID（其下方再有一格热源时视为有热源） */
const HEAT_CONDUCTOR_IDS = new Set([
    "minecraft:hopper",
    "minecraft:iron_bars",
    "minecraft:iron_trapdoor"
]);

/** 将方块位置格式化为稳定的世界动态属性键 */
export function makeBlockKey(prefix, block) {
    const dim = block.dimension.id.replace("minecraft:", "");
    const { x, y, z } = block.location;
    return `chinesedelight:${prefix}:${dim}:${x},${y},${z}`;
}

/** 从世界动态属性安全读取 JSON 状态 */
export function loadBlockState(key, fallback) {
    try {
        const raw = world.getDynamicProperty(key);
        if (typeof raw !== "string" || !raw) return fallback();
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : fallback();
    } catch {
        return fallback();
    }
}

/** 将 JSON 状态安全写入世界动态属性 */
export function saveBlockState(key, state) {
    try {
        world.setDynamicProperty(key, JSON.stringify(state));
    } catch (err) {
        console.warn(`[ChineseDelight] saveBlockState(${key}) failed: ${err}`);
    }
}

/** 清理世界动态属性 */
export function deleteBlockState(key) {
    try {
        world.setDynamicProperty(key, undefined);
    } catch {
        // 忽略清理异常
    }
}

/** 判断单个方块是否为有效开启状态的热源 */
function isActiveHeatBlock(block) {
    if (!block) return false;
    try {
        const id = block.typeId;
        if (id === "minecraft:campfire" || id === "minecraft:soul_campfire") {
            const extinguished = block.permutation.getState("extinguished");
            return extinguished !== true;
        }
        if (id === "farmersdelight:stove") {
            const lit = block.permutation.getState("farmersdelight:is_working");
            return lit !== false;
        }
        if (HEAT_BLOCK_IDS.has(id)) return true;
        if (block.hasTag("farmersdelight:heat_source")) return true;
    } catch {
        return false;
    }
    return false;
}

/** 判断单个方块是否为导热方块 */
function isHeatConductor(block) {
    if (!block) return false;
    try {
        if (HEAT_CONDUCTOR_IDS.has(block.typeId)) return true;
        return block.hasTag("farmersdelight:heat_conductors");
    } catch {
        return false;
    }
}

/** 检查指定方块下方是否存在有效热源（支持 1 格导热层穿透） */
export function hasHeatSourceBelow(block) {
    if (!block) return false;
    try {
        const dim = block.dimension;
        const { x, y, z } = block.location;
        const below = dim.getBlock({ x, y: y - 1, z });
        if (isActiveHeatBlock(below)) return true;
        if (isHeatConductor(below)) {
            const below2 = dim.getBlock({ x, y: y - 2, z });
            return isActiveHeatBlock(below2);
        }
    } catch {
        return false;
    }
    return false;
}

/** 判断玩家是否处于创造模式 */
export function isCreative(player) {
    try {
        return player.getGameMode() === GameMode.Creative;
    } catch {
        return false;
    }
}

/** 统一运行时冷却/暂存 Map 清理（监听 playerLeave + 过期 tick 淘汰） */
const managedCooldownMaps = new Set();
let cooldownCleanupSubscribed = false;
const COOLDOWN_TTL_TICKS = 200;
const COOLDOWN_PRUNE_THRESHOLD = 64;

function ensureCooldownCleanupSubscribed() {
    if (cooldownCleanupSubscribed) return;
    cooldownCleanupSubscribed = true;
    world.afterEvents.playerLeave.subscribe((ev) => {
        const pid = ev?.playerId;
        if (!pid) return;
        const prefix = `${pid}|`;
        const infix = `|${pid}|`;
        for (const map of managedCooldownMaps) {
            for (const key of map.keys()) {
                if (key === pid || (typeof key === "string" && (key.startsWith(prefix) || key.includes(infix)))) {
                    map.delete(key);
                }
            }
        }
    });
}

/** 创建受统一 playerLeave 与过期 tick 淘汰管理的 Map */
export function createCooldownMap() {
    ensureCooldownCleanupSubscribed();
    const map = new Map();
    managedCooldownMaps.add(map);
    return map;
}

/** 超过阈值时淘汰过期 tick 记录（支持值为数字 tick 或 { tick } 对象） */
export function pruneCooldownMap(map, now = system.currentTick, maxAgeTicks = COOLDOWN_TTL_TICKS) {
    if (map.size < COOLDOWN_PRUNE_THRESHOLD) return;
    for (const [k, v] of map.entries()) {
        const tick = typeof v === "number" ? v : v?.tick;
        if (typeof tick === "number" && now - tick > maxAgeTicks) {
            map.delete(k);
        }
    }
}

/** 判断是否在冷却内；未冷却则写入当前 tick 并返回 true */
export function checkAndSetCooldown(map, key, cooldownTicks = 4) {
    const now = system.currentTick;
    pruneCooldownMap(map, now);
    if ((map.get(key) ?? -(cooldownTicks + 10)) + cooldownTicks > now) return false;
    map.set(key, now);
    return true;
}

/** 扣除玩家主手 1 个物品（创造模式不扣除），可选复核物品 ID 与返还容器 */
export function consumeMainhand(player, returnItemId = null, expectedTypeId = null) {
    if (!player || !player.isValid || isCreative(player)) return false;
    try {
        const eq = player.getComponent("minecraft:equippable");
        if (!eq) return false;
        const held = eq.getEquipment(EquipmentSlot.Mainhand);
        if (!held) return false;
        if (expectedTypeId && held.typeId !== expectedTypeId) return false;
        if (held.amount > 1) {
            held.amount -= 1;
            eq.setEquipment(EquipmentSlot.Mainhand, held);
        } else {
            eq.setEquipment(EquipmentSlot.Mainhand, undefined);
        }
        if (returnItemId) {
            giveOrDropItem(player, returnItemId, 1);
        }
        return true;
    } catch (err) {
        console.warn(`[ChineseDelight] consumeMainhand failed: ${err}`);
        return false;
    }
}

/** 优先塞入玩家背包，背包满则掉落在玩家脚下 */
export function giveOrDropItem(player, itemId, count = 1) {
    if (!player || !itemId || count <= 0) return;
    try {
        const stack = new ItemStack(itemId, count);
        const inv = player.getComponent("minecraft:inventory")?.container;
        if (inv) {
            const leftover = inv.addItem(stack);
            if (!leftover) return;
            player.dimension.spawnItem(leftover, player.location);
            return;
        }
        player.dimension.spawnItem(stack, player.location);
    } catch (err) {
        console.warn(`[ChineseDelight] giveOrDropItem(${itemId}) failed: ${err}`);
    }
}

/** 安全设置玩家 ActionBar 提示 */
export function showActionBar(player, text) {
    try {
        player.onScreenDisplay.setActionBar(text);
    } catch {
        // 忽略 HUD 异常
    }
}

/** 安全播放方块处音效 */
export function playBlockSound(block, soundId, pitch = 1.0) {
    try {
        block.dimension.playSound(soundId, block.center(), { pitch, volume: 0.8 });
    } catch {
        // 忽略音效异常
    }
}

/** 粒子已全量移除，保留空函数以兼容既有调用 */
export function spawnBlockParticle() {
}

/** 从动态属性索引表维护活跃功能方块坐标列表，供低频轮询使用 */
export function registerTrackedBlock(indexKey, block) {
    const dim = block.dimension.id;
    const { x, y, z } = block.location;
    const entry = `${dim}|${x}|${y}|${z}`;
    const list = loadBlockState(indexKey, () => []);
    if (!Array.isArray(list)) {
        saveBlockState(indexKey, [entry]);
        return;
    }
    if (!list.includes(entry)) {
        list.push(entry);
        saveBlockState(indexKey, list);
    }
}

/** 从活跃功能方块索引表移除坐标 */
export function unregisterTrackedBlock(indexKey, block) {
    const dim = block.dimension.id;
    const { x, y, z } = block.location;
    const entry = `${dim}|${x}|${y}|${z}`;
    const list = loadBlockState(indexKey, () => []);
    if (!Array.isArray(list)) return;
    const next = list.filter((e) => e !== entry);
    if (next.length !== list.length) {
        saveBlockState(indexKey, next);
    }
}

/** 读取已登记的活跃功能方块坐标数组 */
export function listTrackedBlocks(indexKey) {
    const list = loadBlockState(indexKey, () => []);
    return Array.isArray(list) ? list : [];
}

/** 将索引条解析为 { dimension, location } */
export function parseTrackedEntry(entry) {
    const parts = entry.split("|");
    if (parts.length !== 4) return null;
    try {
        const dimension = world.getDimension(parts[0]);
        return {
            dimension,
            location: { x: Number(parts[1]), y: Number(parts[2]), z: Number(parts[3]) }
        };
    } catch {
        return null;
    }
}
