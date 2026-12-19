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
const STEAMER_POT_ID = "chinesedelight:steamer_pot";
const STEAMER_LID_ID = "chinesedelight:bamboo_steamer_lid";
const HAS_LID_STATE = "chinesedelight:has_lid";
const STEAMING_STATE = "chinesedelight:steaming";
const HAS_WATER_STATE = "chinesedelight:has_water";
const STEAMER_INDEX_KEY = "chinesedelight:steamer_index";
const STEAMER_POT_INDEX_KEY = "chinesedelight:steamer_pot_index";
const PAYLOAD_PROP = "chinesedelight:steamer_payload";
const TICK_INTERVAL = 20;

const lastInteractTick = new Map();
const pendingCarriedSteamer = new Map();

function defaultSteamerState() {
    return { slots: [] };
}

function usedCapacity(state) {
    return (state.slots || []).reduce((sum, s) => sum + (s.slotSize || 1), 0);
}

/** 扫描当前蒸笼所在的连续蒸笼塔及底部蒸锅/热源状态 */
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

    const belowBase = dim.getBlock({ x, y: baseY - 1, z });
    const hasSteamerPot = belowBase?.typeId === STEAMER_POT_ID;
    const potHasWater = hasSteamerPot && Boolean(belowBase.permutation.getState(HAS_WATER_STATE));
    const potHasHeat = hasSteamerPot && hasHeatSourceBelow(belowBase);
    const hasSteamSource = hasSteamerPot && potHasWater && potHasHeat;

    return {
        baseBlock,
        topBlock,
        baseY,
        topY,
        height,
        hasTopLid,
        hasSteamerPot,
        potHasWater,
        potHasHeat,
        hasSteamSource,
        layerIndex: y - baseY + 1
    };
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

function setPotWaterVisual(block, hasWater) {
    try {
        if (block.permutation.getState(HAS_WATER_STATE) !== hasWater) {
            block.setPermutation(block.permutation.withState(HAS_WATER_STATE, hasWater));
        }
    } catch {
        // 忽略状态设置异常
    }
}

function giveItemStackOrDrop(player, stack) {
    try {
        const inv = player.getComponent("minecraft:inventory")?.container;
        if (inv) {
            const leftover = inv.addItem(stack);
            if (!leftover) return;
            player.dimension.spawnItem(leftover, player.location);
            return;
        }
        player.dimension.spawnItem(stack, player.location);
    } catch {
        // 忽略物品发放异常
    }
}

function buildPayloadLore(slots) {
    const counts = new Map();
    for (const s of slots) {
        const name = s.done ? `${s.label}(熟)` : s.label;
        counts.set(name, (counts.get(name) || 0) + 1);
    }
    const summary = [...counts.entries()].map(([k, v]) => (v > 1 ? `${k}×${v}` : k)).join("、");
    return [`§7内含：${summary}`, "§8放置后自动还原笼内食材"];
}

/** 盖上顶盖后，整座蒸笼塔的所有待蒸层同步启动计时 */
function startTowerCooking(tower) {
    const dim = tower.baseBlock.dimension;
    const { x, z } = tower.baseBlock.location;
    let startedLayers = 0;
    for (let y = tower.baseY; y <= tower.topY; y++) {
        const layerBlock = dim.getBlock({ x, y, z });
        if (!layerBlock || layerBlock.typeId !== STEAMER_BLOCK_ID) continue;
        const key = makeBlockKey("steamer", layerBlock);
        const st = loadBlockState(key, defaultSteamerState);
        if (!st.slots || st.slots.length === 0) continue;
        let touched = false;
        for (const s of st.slots) {
            if (!s.done && !s.started) {
                s.started = true;
                touched = true;
            }
        }
        if (touched) {
            saveBlockState(key, st);
            registerTrackedBlock(STEAMER_INDEX_KEY, layerBlock);
            startedLayers += 1;
        }
    }
    return startedLayers;
}

function steamRequirementHint(tower) {
    if (!tower.hasSteamerPot) return "§c需架在中式蒸锅上方（下接热源）";
    if (!tower.potHasWater) return "§c底部蒸锅未加水（持水桶右键蒸锅）";
    if (!tower.potHasHeat) return "§c底部蒸锅下方无热源";
    return null;
}

/** 处理中式蒸锅加水/舀水交互 */
export function handleSteamerPotInteract(event) {
    const block = event.block;
    const player = event.player;
    if (!block || !player || block.typeId !== STEAMER_POT_ID) return;

    const now = system.currentTick;
    const cdKey = `pot|${player.id}|${block.location.x},${block.location.y},${block.location.z}`;
    if ((lastInteractTick.get(cdKey) ?? -10) + 4 > now) return;
    lastInteractTick.set(cdKey, now);

    const heldId = event.itemStack?.typeId ?? null;
    if (heldId === STEAMER_BLOCK_ID) return;

    const hasWater = Boolean(block.permutation.getState(HAS_WATER_STATE));

    if (heldId === "minecraft:water_bucket") {
        if (hasWater) {
            showActionBar(player, "§7蒸锅里已经有水了");
            return;
        }
        setPotWaterVisual(block, true);
        consumeMainhand(player, "minecraft:bucket");
        registerTrackedBlock(STEAMER_POT_INDEX_KEY, block);
        playBlockSound(block, "bucket.empty_water", 1.0);
        showActionBar(player, "§b已向蒸锅加水（长效产汽，空铁桶可舀出）");
        return;
    }

    if (heldId === "minecraft:bucket") {
        if (!hasWater) {
            showActionBar(player, "§7蒸锅是空的");
            return;
        }
        setPotWaterVisual(block, false);
        consumeMainhand(player, "minecraft:water_bucket");
        unregisterTrackedBlock(STEAMER_POT_INDEX_KEY, block);
        playBlockSound(block, "bucket.fill_water", 1.0);
        showActionBar(player, "§e已从蒸锅舀出清水");
        return;
    }

    const hasHeat = hasHeatSourceBelow(block);
    showActionBar(
        player,
        `§e中式蒸锅${hasWater ? " §b[有水]" : " §7[无水·水桶右键加水]"}${hasHeat ? " §6[加热中]" : " §c[无热源]"}`
    );
}

/** 拦截超过 8 层的蒸笼堆叠，并缓存手持预装蒸笼的搬运数据 */
function handleSteamerBeforeInteract(event) {
    const held = event.itemStack;
    if (!held || held.typeId !== STEAMER_BLOCK_ID) return;

    try {
        const payload = held.getDynamicProperty(PAYLOAD_PROP);
        if (typeof payload === "string" && payload.length > 2) {
            pendingCarriedSteamer.set(event.player.id, { payload, tick: system.currentTick });
        }
    } catch {
        // 忽略动态属性读取异常
    }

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

/** 放置蒸锅时重置水位（防创造模式中键复制），放置预装搬运的蒸笼时自动还原笼内食材 */
function handleSteamerPlace(event) {
    const block = event.block;
    const player = event.player;
    if (!block || !player) return;
    if (block.typeId === STEAMER_POT_ID) {
        setPotWaterVisual(block, false);
        unregisterTrackedBlock(STEAMER_POT_INDEX_KEY, block);
        return;
    }
    if (block.typeId !== STEAMER_BLOCK_ID) return;
    const cached = pendingCarriedSteamer.get(player.id);
    if (!cached) return;
    pendingCarriedSteamer.delete(player.id);
    if (system.currentTick - cached.tick > 3) return;

    try {
        const slots = JSON.parse(cached.payload);
        if (!Array.isArray(slots) || slots.length === 0) return;
        const normalized = slots.map((s) => ({
            input: s.input,
            result: s.result,
            label: s.label,
            slotSize: s.slotSize || 1,
            progress: s.done ? s.target : 0,
            target: s.target || 160,
            done: Boolean(s.done),
            started: false
        }));
        const key = makeBlockKey("steamer", block);
        saveBlockState(key, { slots: normalized });
        registerTrackedBlock(STEAMER_INDEX_KEY, block);
        playBlockSound(block, "use.bamboo_wood", 1.15);
        showActionBar(player, `§a已放下预装蒸笼（含 ${normalized.length} 份食材，盖上顶盖即可统一开蒸）`);
    } catch {
        // 忽略解析异常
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
    if (heldId === STEAMER_BLOCK_ID) return;

    const tower = inspectSteamerTower(block);
    const hasLid = Boolean(block.permutation.getState(HAS_LID_STATE));
    const stateKey = makeBlockKey("steamer", block);
    const state = loadBlockState(stateKey, defaultSteamerState);

    // 仅允许对准最顶层蒸笼进行放取/盖盖/搬运操作
    if (block.location.y !== tower.topY) {
        showActionBar(player, `§e请对准最顶层蒸笼操作（当前共 ${tower.height} 层）`);
        return;
    }

    // 1. 持竹盖加盖 → 整塔统一启动计时
    if (heldId === STEAMER_LID_ID) {
        if (hasLid) {
            showActionBar(player, "§7顶层竹蒸笼已经有盖子了");
            return;
        }
        setLidVisual(block, true);
        consumeMainhand(player);
        playBlockSound(block, "use.wood", 1.15);
        if (tower.hasSteamSource) {
            const count = startTowerCooking({ ...tower, hasTopLid: true });
            showActionBar(
                player,
                count > 0
                    ? `§a已盖上竹盖，整塔 ${tower.height} 层统一开蒸！`
                    : "§a已盖上竹盖（放入生坯后盖盖即可开蒸）"
            );
        } else {
            showActionBar(player, `§e已盖上竹盖 · ${steamRequirementHint(tower)}`);
        }
        return;
    }

    // 2. 潜行空手：优先掀盖；无盖且有食材时打包搬起整层蒸笼
    if (player.isSneaking && !heldId) {
        if (hasLid) {
            setLidVisual(block, false);
            giveOrDropItem(player, STEAMER_LID_ID, 1);
            playBlockSound(block, "use.wood", 0.9);
            showActionBar(player, "§e已掀开竹盖（未熟食材转为 2x 耗时慢蒸并冒蒸汽）");
            return;
        }
        if (state.slots.length === 0) {
            showActionBar(player, "§7顶层竹蒸笼为空");
            return;
        }
        const packed = new ItemStack(STEAMER_BLOCK_ID, 1);
        try {
            packed.setDynamicProperty(PAYLOAD_PROP, JSON.stringify(state.slots));
            packed.setLore(buildPayloadLore(state.slots));
        } catch {
            // 若动态属性写入失败则退化为取出食材
            for (const s of state.slots) {
                giveOrDropItem(player, s.done ? s.result : s.input, 1);
            }
            deleteBlockState(stateKey);
            unregisterTrackedBlock(STEAMER_INDEX_KEY, block);
            setSteamingVisual(block, false);
            showActionBar(player, "§e已清空本层蒸笼");
            return;
        }
        const count = state.slots.length;
        deleteBlockState(stateKey);
        unregisterTrackedBlock(STEAMER_INDEX_KEY, block);
        block.setType("minecraft:air");
        giveItemStackOrDrop(player, packed);
        playBlockSound(block, "use.bamboo_wood", 0.95);
        showActionBar(player, `§b已搬起装料蒸笼（含 ${count} 份食材），可直接摆上蒸笼塔`);
        return;
    }

    // 3. 空手右键：优先取出已蒸熟成品
    if (!heldId) {
        if (hasLid) {
            showActionBar(player, formatSteamerHud(state, tower));
            return;
        }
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
        showActionBar(player, formatSteamerHud(state, tower));
        return;
    }

    // 4. 放料进笼（需先掀开顶盖）
    if (hasLid) {
        showActionBar(player, "§e请先潜行空手掀开竹盖再放入生坯");
        return;
    }
    const recipe = STEAMER_RECIPES[heldId];
    if (!recipe) {
        showActionBar(player, "§7无法入笼（请先合成生包子/生饺子/生烧卖/生粽子/生粉蒸肉，或放入生鳕鱼）");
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
        done: false,
        started: false
    });
    consumeMainhand(player);
    saveBlockState(stateKey, state);
    registerTrackedBlock(STEAMER_INDEX_KEY, block);
    playBlockSound(block, "use.bamboo_wood", 1.1);
    showActionBar(
        player,
        `§a已放入 ${recipe.label}（${usedCapacity(state)}/${MAX_STEAMER_SLOTS_PER_LAYER} 槽 · 盖上竹盖统一开蒸）`
    );
}

function handleSteamerBreak(event) {
    const perm = event.brokenBlockPermutation;
    if (!perm) return;
    if (perm.type.id === STEAMER_POT_ID) {
        unregisterTrackedBlock(STEAMER_POT_INDEX_KEY, event.block);
        return;
    }
    if (perm.type.id !== STEAMER_BLOCK_ID) return;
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
    const statusTag = !tower.hasSteamerPot
        ? " §c[需架在蒸锅上]"
        : !tower.potHasWater
            ? " §c[蒸锅无水]"
            : !tower.potHasHeat
                ? " §c[无热源]"
                : tower.hasTopLid
                    ? " §b[加盖蒸制中]"
                    : " §6[开盖·2x耗时]";
    const header = `§e竹蒸笼[${tower.layerIndex}/${tower.height}层]${statusTag}`;
    if (!state.slots || state.slots.length === 0) return `${header} §7· 空笼`;
    const parts = state.slots.map((s) => {
        if (s.done) return `§a${s.label}(熟)`;
        if (!s.started) return `§7${s.label}(待盖盖)`;
        const pct = Math.min(99, Math.floor((s.progress / Math.max(1, s.target)) * 100));
        return `§f${s.label}(${pct}%)`;
    });
    return `${header} §7· ${parts.join(" ")}`;
}

/** 揭盖时从顶层冒出明显的原版水蒸气粒子 */
function spawnOpenLidSteam(topBlock) {
    try {
        const dim = topBlock.dimension;
        const c = topBlock.center();
        const y = topBlock.location.y + 0.85;
        dim.spawnParticle("minecraft:campfire_smoke_particle", { x: c.x, y, z: c.z });
        dim.spawnParticle("minecraft:campfire_smoke_particle", { x: c.x + 0.16, y: y + 0.08, z: c.z - 0.14 });
        dim.spawnParticle("minecraft:basic_smoke_particle", { x: c.x - 0.15, y, z: c.z + 0.15 });
        dim.spawnParticle("minecraft:basic_smoke_particle", { x: c.x + 0.12, y: y + 0.12, z: c.z + 0.12 });
    } catch {
        // 忽略粒子异常
    }
}

/** 每 20 tick 推进全部活跃竹蒸笼进度，处理纯氛围空蒸与玩家准星 HUD */
function tickSteamers() {
    const tracked = listTrackedBlocks(STEAMER_INDEX_KEY);
    const towerParticleDone = new Set();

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
        const towerKey = `${pos.dimension.id}|${tower.baseBlock.location.x},${tower.baseY},${tower.baseBlock.location.z}`;

        // 若已具备蒸汽源且盖着顶盖，确保整塔所有待蒸槽位已启动
        if (tower.hasSteamSource && tower.hasTopLid && tower.height <= MAX_STEAMER_LAYERS) {
            let syncChanged = false;
            for (const s of state.slots) {
                if (!s.done && !s.started) {
                    s.started = true;
                    syncChanged = true;
                }
            }
            if (syncChanged) saveBlockState(stateKey, state);
        }

        const activePending = state.slots.some((s) => !s.done && s.started);
        const canSteam = tower.hasSteamSource && tower.height <= MAX_STEAMER_LAYERS && activePending;
        setSteamingVisual(block, canSteam);

        if (canSteam) {
            // 盖盖为 1x 标准速度；中途揭盖烹饪时间 x2（即 0.5x 速率）
            const step = tower.hasTopLid ? TICK_INTERVAL : Math.max(1, Math.floor(TICK_INTERVAL / 2));
            let changed = false;
            for (const s of state.slots) {
                if (s.done || !s.started) continue;
                s.progress = Math.min(s.target, (s.progress || 0) + step);
                if (s.progress >= s.target) {
                    s.done = true;
                    playBlockSound(block, "random.levelup", 1.4);
                }
                changed = true;
            }
            if (changed) saveBlockState(stateKey, state);

            if (!towerParticleDone.has(towerKey) && tower.topBlock) {
                towerParticleDone.add(towerKey);
                if (!tower.hasTopLid) {
                    spawnOpenLidSteam(tower.topBlock);
                } else if (Math.random() < 0.28) {
                    spawnBlockParticle(tower.topBlock, "minecraft:campfire_smoke_particle", 0.95);
                }
            }
        }
    }

    // 纯氛围空蒸：有水且加热中的蒸锅，偶尔从顶部冒出淡淡水蒸气（无损坏惩罚）
    const trackedPots = listTrackedBlocks(STEAMER_POT_INDEX_KEY);
    for (const entry of trackedPots) {
        const pos = parseTrackedEntry(entry);
        if (!pos) continue;
        let pot;
        try {
            pot = pos.dimension.getBlock(pos.location);
        } catch {
            continue;
        }
        if (!pot || pot.typeId !== STEAMER_POT_ID || !pot.permutation.getState(HAS_WATER_STATE)) {
            unregisterTrackedBlock(STEAMER_POT_INDEX_KEY, { dimension: pos.dimension, location: pos.location });
            continue;
        }
        if (!hasHeatSourceBelow(pot)) continue;
        const above = pos.dimension.getBlock({ x: pos.location.x, y: pos.location.y + 1, z: pos.location.z });
        if (above && above.typeId === STEAMER_BLOCK_ID) {
            const tower = inspectSteamerTower(above);
            const towerKey = `${pos.dimension.id}|${tower.baseBlock.location.x},${tower.baseY},${tower.baseBlock.location.z}`;
            if (towerParticleDone.has(towerKey)) continue;
            if (Math.random() < (tower.hasTopLid ? 0.18 : 0.35)) {
                spawnBlockParticle(tower.topBlock, "minecraft:basic_smoke_particle", 0.9);
            }
        } else if (Math.random() < 0.3) {
            spawnBlockParticle(pot, "minecraft:basic_smoke_particle", 0.8);
        }
    }

    // 准星指向蒸笼或蒸锅时实时预览状态
    try {
        for (const player of world.getAllPlayers()) {
            if (!player || !player.isValid) continue;
            const hit = player.getBlockFromViewDirection({ maxDistance: 6 });
            if (!hit?.block) continue;
            if (hit.block.typeId === STEAMER_BLOCK_ID) {
                const stateKey = makeBlockKey("steamer", hit.block);
                const state = loadBlockState(stateKey, defaultSteamerState);
                const tower = inspectSteamerTower(hit.block);
                showActionBar(player, formatSteamerHud(state, tower));
            } else if (hit.block.typeId === STEAMER_POT_ID) {
                const hasWater = Boolean(hit.block.permutation.getState(HAS_WATER_STATE));
                const hasHeat = hasHeatSourceBelow(hit.block);
                showActionBar(
                    player,
                    `§e中式蒸锅${hasWater ? " §b[有水]" : " §7[无水·水桶右键加水]"}${hasHeat ? " §6[加热中]" : " §c[无热源]"}`
                );
            }
        }
    } catch {
        // 忽略玩家轮询异常
    }
}

/** 初始化叠层竹蒸笼与中式蒸锅系统 */
export function initSteamerSystem() {
    world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
        try {
            handleSteamerBeforeInteract(ev);
        } catch (err) {
            console.warn(`[ChineseDelight] steamer before interact error: ${err}`);
        }
    });
    world.afterEvents.playerPlaceBlock.subscribe((ev) => {
        try {
            handleSteamerPlace(ev);
        } catch (err) {
            console.warn(`[ChineseDelight] steamer place restore error: ${err}`);
        }
    });
    world.afterEvents.playerInteractWithBlock.subscribe((ev) => {
        try {
            if (ev.block?.typeId === STEAMER_BLOCK_ID) {
                handleSteamerInteract(ev);
            } else if (ev.block?.typeId === STEAMER_POT_ID) {
                handleSteamerPotInteract(ev);
            }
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
