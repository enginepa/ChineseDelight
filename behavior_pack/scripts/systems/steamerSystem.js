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
const LAYERS_STATE = "chinesedelight:layers";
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
    return { tiers: [[]] };
}

function getBlockLayers(block) {
    try {
        return block?.permutation?.getState(LAYERS_STATE) === 2 ? 2 : 1;
    } catch {
        return 1;
    }
}

function normalizeSteamerState(raw, layers) {
    let tiers;
    if (Array.isArray(raw?.tiers)) {
        tiers = raw.tiers.map((t) => (Array.isArray(t) ? t : []));
    } else if (Array.isArray(raw?.slots)) {
        tiers = [raw.slots];
    } else {
        tiers = [[]];
    }
    while (tiers.length < layers) tiers.push([]);
    if (tiers.length > layers) tiers.length = layers;
    return { tiers };
}

function loadNormalizedState(block) {
    const key = makeBlockKey("steamer", block);
    const layers = getBlockLayers(block);
    const raw = loadBlockState(key, defaultSteamerState);
    return { key, layers, state: normalizeSteamerState(raw, layers) };
}

function hasAnyItemsInState(state) {
    return (state.tiers || []).some((t) => Array.isArray(t) && t.length > 0);
}

function usedCapacity(slots) {
    return (slots || []).reduce((sum, s) => sum + (s.slotSize || 1), 0);
}

/** 扫描当前蒸笼所在的连续蒸笼塔（按半砖 1 格 2 笼累加真实层数）及底部蒸锅/热源状态 */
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

    let totalTiers = 0;
    let tierOffsetBeforeBlock = 0;
    for (let cy = baseY; cy <= topY; cy++) {
        const b = dim.getBlock({ x, y: cy, z });
        const l = getBlockLayers(b);
        if (cy < y) tierOffsetBeforeBlock += l;
        totalTiers += l;
    }

    const baseBlock = dim.getBlock({ x, y: baseY, z });
    const topBlock = dim.getBlock({ x, y: topY, z });
    const topLayers = getBlockLayers(topBlock);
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
        height: totalTiers,
        topLayers,
        hasTopLid,
        hasSteamerPot,
        potHasWater,
        potHasHeat,
        hasSteamSource,
        blockStartTier: tierOffsetBeforeBlock + 1,
        blockEndTier: tierOffsetBeforeBlock + getBlockLayers(block)
    };
}

function setSteamerStateSafe(block, stateName, value) {
    try {
        if (block.permutation.getState(stateName) !== value) {
            block.setPermutation(block.permutation.withState(stateName, value));
        }
    } catch {
        // 忽略状态设置异常
    }
}

function setSteamingVisual(block, isSteaming) {
    setSteamerStateSafe(block, STEAMING_STATE, isSteaming);
}

function setLidVisual(block, hasLid) {
    setSteamerStateSafe(block, HAS_LID_STATE, hasLid);
}

function setLayersVisual(block, layers) {
    setSteamerStateSafe(block, LAYERS_STATE, layers === 2 ? 2 : 1);
}

function setPotWaterVisual(block, hasWater) {
    setSteamerStateSafe(block, HAS_WATER_STATE, hasWater);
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

function parseCarriedSlots(payload) {
    try {
        const slots = JSON.parse(payload);
        if (!Array.isArray(slots) || slots.length === 0) return null;
        return slots.map((s) => ({
            input: s.input,
            result: s.result,
            label: s.label,
            slotSize: s.slotSize || 1,
            progress: s.done ? s.target : 0,
            target: s.target || 160,
            done: Boolean(s.done),
            started: false
        }));
    } catch {
        return null;
    }
}

/** 盖上顶盖后，整座蒸笼塔的所有待蒸层同步启动计时 */
function startTowerCooking(tower) {
    const dim = tower.baseBlock.dimension;
    const { x, z } = tower.baseBlock.location;
    let startedTiers = 0;
    for (let y = tower.baseY; y <= tower.topY; y++) {
        const layerBlock = dim.getBlock({ x, y, z });
        if (!layerBlock || layerBlock.typeId !== STEAMER_BLOCK_ID) continue;
        const { key, state } = loadNormalizedState(layerBlock);
        let blockTouched = false;
        for (const tierSlots of state.tiers) {
            if (!tierSlots || tierSlots.length === 0) continue;
            let tierTouched = false;
            for (const s of tierSlots) {
                if (!s.done && !s.started) {
                    s.started = true;
                    tierTouched = true;
                }
            }
            if (tierTouched) {
                blockTouched = true;
                startedTiers += 1;
            }
        }
        if (blockTouched) {
            saveBlockState(key, state);
            registerTrackedBlock(STEAMER_INDEX_KEY, layerBlock);
        }
    }
    return startedTiers;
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

/** 半砖式 1 格 2 笼堆叠拦截：layers=1 时原地合体为 layers=2；超过 8 层时拦截；缓存搬笼数据 */
function handleSteamerBeforeInteract(event) {
    const held = event.itemStack;
    if (!held || held.typeId !== STEAMER_BLOCK_ID) return;

    let payload = null;
    try {
        const raw = held.getDynamicProperty(PAYLOAD_PROP);
        if (typeof raw === "string" && raw.length > 2) {
            payload = raw;
            pendingCarriedSteamer.set(event.player.id, { payload: raw, tick: system.currentTick });
        }
    } catch {
        // 忽略动态属性读取异常
    }

    const target = event.block;
    if (!target || target.typeId !== STEAMER_BLOCK_ID) return;

    const tower = inspectSteamerTower(target);
    const targetLayers = getBlockLayers(target);
    const targetHasLid = Boolean(target.permutation.getState(HAS_LID_STATE));

    // 对着顶层（或任意 layers=1 蒸笼顶面）继续叠笼
    const isTopMerge = targetLayers === 1 && (event.blockFace === Direction.Up || !event.player.isSneaking);
    if (isTopMerge) {
        event.cancel = true;
        const player = event.player;
        const dim = target.dimension;
        const loc = { ...target.location };
        const carriedPayload = payload;
        system.run(() => {
            const b = dim.getBlock(loc);
            if (!b || b.typeId !== STEAMER_BLOCK_ID) return;
            const curTower = inspectSteamerTower(b);
            if (curTower.height >= MAX_STEAMER_LAYERS) {
                showActionBar(player, `§c叠层竹蒸笼最多叠加 ${MAX_STEAMER_LAYERS} 层（4 格高）`);
                return;
            }
            if (b.permutation.getState(HAS_LID_STATE) === true) {
                showActionBar(player, "§e请先潜行空手掀开竹盖再叠放蒸笼");
                return;
            }
            if (getBlockLayers(b) !== 1) return;

            const cdKey = `merge|${player.id}|${loc.x},${loc.y},${loc.z}`;
            const now = system.currentTick;
            if ((lastInteractTick.get(cdKey) ?? -10) + 4 > now) return;
            lastInteractTick.set(cdKey, now);

            const { key, state } = loadNormalizedState(b);
            setLayersVisual(b, 2);
            const restored = carriedPayload ? parseCarriedSlots(carriedPayload) : null;
            state.tiers = [state.tiers[0] || [], restored || []];
            if (hasAnyItemsInState(state)) {
                saveBlockState(key, state);
                registerTrackedBlock(STEAMER_INDEX_KEY, b);
            }
            pendingCarriedSteamer.delete(player.id);
            consumeMainhand(player);
            playBlockSound(b, "use.bamboo_wood", 1.15);
            if (restored) {
                showActionBar(player, `§a已叠放预装蒸笼（含 ${restored.length} 份食材 · 当前共 ${curTower.height + 1} 层）`);
            } else {
                showActionBar(player, `§a已叠放第 ${curTower.height + 1} 层竹蒸笼（1 格双笼）`);
            }
        });
        return;
    }

    if (event.blockFace !== Direction.Up) return;
    if (targetHasLid) {
        event.cancel = true;
        system.run(() => {
            showActionBar(event.player, "§e请先潜行空手掀开竹盖再叠放蒸笼");
        });
        return;
    }
    if (tower.height >= MAX_STEAMER_LAYERS) {
        event.cancel = true;
        system.run(() => {
            showActionBar(event.player, `§c叠层竹蒸笼最多叠加 ${MAX_STEAMER_LAYERS} 层（4 格高）`);
        });
    }
}

/** 放置蒸锅时重置水位；放置竹蒸笼时强制重置为单半砖（layers=1）并还原搬笼食材 */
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

    // 防止创造模式中键复制残留双层/盖子/冒烟状态
    setLayersVisual(block, 1);
    setLidVisual(block, false);
    setSteamingVisual(block, false);

    const cached = pendingCarriedSteamer.get(player.id);
    if (!cached) return;
    pendingCarriedSteamer.delete(player.id);
    if (system.currentTick - cached.tick > 3) return;

    const restored = parseCarriedSlots(cached.payload);
    if (!restored) return;
    const key = makeBlockKey("steamer", block);
    saveBlockState(key, { tiers: [restored] });
    registerTrackedBlock(STEAMER_INDEX_KEY, block);
    playBlockSound(block, "use.bamboo_wood", 1.15);
    showActionBar(player, `§a已放下预装蒸笼（含 ${restored.length} 份食材，盖上顶盖即可统一开蒸）`);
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
    const { key: stateKey, layers, state } = loadNormalizedState(block);
    const topTierIdx = layers - 1;
    const topSlots = state.tiers[topTierIdx];

    // 仅允许对准最顶层蒸笼方块进行放取/盖盖/搬运操作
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

    // 2. 潜行空手：优先掀盖；无盖时逐层打包搬起（layers=2 仅搬走上层降为 1，layers=1 整格搬走）
    if (player.isSneaking && !heldId) {
        if (hasLid) {
            setLidVisual(block, false);
            giveOrDropItem(player, STEAMER_LID_ID, 1);
            playBlockSound(block, "use.wood", 0.9);
            showActionBar(player, "§e已掀开竹盖（未熟食材转为 2x 耗时慢蒸并冒蒸汽）");
            return;
        }
        if (topSlots.length === 0) {
            showActionBar(player, "§7顶层竹蒸笼为空");
            return;
        }
        const packed = new ItemStack(STEAMER_BLOCK_ID, 1);
        try {
            packed.setDynamicProperty(PAYLOAD_PROP, JSON.stringify(topSlots));
            packed.setLore(buildPayloadLore(topSlots));
        } catch {
            for (const s of topSlots) {
                giveOrDropItem(player, s.done ? s.result : s.input, 1);
            }
            state.tiers[topTierIdx] = [];
            if (hasAnyItemsInState(state)) {
                saveBlockState(stateKey, state);
            } else {
                deleteBlockState(stateKey);
                unregisterTrackedBlock(STEAMER_INDEX_KEY, block);
                setSteamingVisual(block, false);
            }
            showActionBar(player, "§e已清空顶层蒸笼");
            return;
        }
        const count = topSlots.length;
        if (layers === 2) {
            state.tiers = [state.tiers[0] || []];
            setLayersVisual(block, 1);
            if (hasAnyItemsInState(state)) {
                saveBlockState(stateKey, state);
            } else {
                deleteBlockState(stateKey);
                unregisterTrackedBlock(STEAMER_INDEX_KEY, block);
                setSteamingVisual(block, false);
            }
        } else {
            deleteBlockState(stateKey);
            unregisterTrackedBlock(STEAMER_INDEX_KEY, block);
            block.setType("minecraft:air");
        }
        giveItemStackOrDrop(player, packed);
        playBlockSound(block, "use.bamboo_wood", 0.95);
        showActionBar(player, `§b已搬起装料蒸笼（含 ${count} 份食材），可直接摆上蒸笼塔`);
        return;
    }

    // 3. 非潜行空手：优先取出已熟成品，否则展示本层状态
    if (!heldId) {
        if (hasLid) {
            showActionBar(player, "§e请先潜行空手掀开竹盖再取菜");
            return;
        }
        const doneItems = topSlots.filter((s) => s.done);
        if (doneItems.length > 0) {
            for (const item of doneItems) {
                giveOrDropItem(player, item.result, 1);
            }
            state.tiers[topTierIdx] = topSlots.filter((s) => !s.done);
            if (hasAnyItemsInState(state)) {
                saveBlockState(stateKey, state);
            } else {
                deleteBlockState(stateKey);
                unregisterTrackedBlock(STEAMER_INDEX_KEY, block);
                setSteamingVisual(block, false);
            }
            playBlockSound(block, "random.pop", 1.15);
            showActionBar(player, `§a出笼！取出 ${doneItems.length} 份热腾腾的蒸菜`);
            return;
        }
        showActionBar(player, formatSteamerHud(state, layers, tower));
        return;
    }

    // 4. 手持生坯入笼（仅顶层无盖时允许放入）
    if (hasLid) {
        showActionBar(player, "§e请先潜行空手掀开竹盖再放入生坯");
        return;
    }
    const recipe = STEAMER_RECIPES[heldId];
    if (!recipe) {
        showActionBar(player, "§7无法入笼（请先合成生包子/生饺子/生烧卖/生粽子/生粉蒸肉，或放入生鳕鱼）");
        return;
    }
    const used = usedCapacity(topSlots);
    if (used + recipe.slotSize > MAX_STEAMER_SLOTS_PER_LAYER) {
        showActionBar(player, `§c顶层蒸格空间不足（已占 ${used}/${MAX_STEAMER_SLOTS_PER_LAYER} 槽）`);
        return;
    }
    topSlots.push({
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
        `§a已放入 ${recipe.label}（${usedCapacity(topSlots)}/${MAX_STEAMER_SLOTS_PER_LAYER} 槽 · 盖上竹盖统一开蒸）`
    );
}

/** 清理单个蒸笼方块的存储数据并掉落所有食材、盖子与额外蒸笼物品 */
function dropSteamerBlockContents(dim, loc, layers, hasLid, dropSteamerItemsCount) {
    const dropLoc = { x: loc.x + 0.5, y: loc.y + 0.5, z: loc.z + 0.5 };
    if (dropSteamerItemsCount > 0) {
        try {
            dim.spawnItem(new ItemStack(STEAMER_BLOCK_ID, dropSteamerItemsCount), dropLoc);
        } catch {}
    }
    if (hasLid) {
        try {
            dim.spawnItem(new ItemStack(STEAMER_LID_ID, 1), dropLoc);
        } catch {}
    }
    const fakeBlock = { dimension: dim, location: loc };
    const stateKey = makeBlockKey("steamer", fakeBlock);
    const raw = loadBlockState(stateKey, defaultSteamerState);
    const norm = normalizeSteamerState(raw, layers);
    for (const tierSlots of norm.tiers) {
        for (const s of tierSlots || []) {
            try {
                dim.spawnItem(new ItemStack(s.done ? s.result : s.input, 1), dropLoc);
            } catch {}
        }
    }
    deleteBlockState(stateKey);
    unregisterTrackedBlock(STEAMER_INDEX_KEY, fakeBlock);
}

/** 破坏蒸笼时掉落本格全部食材（双笼补掉第 2 个蒸笼），并连锁破坏上方悬空蒸笼防止浮空 */
function handleSteamerBreak(event) {
    const perm = event.brokenBlockPermutation;
    if (!perm) return;
    const block = event.block;
    const dim = block.dimension;
    const loc = { ...block.location };

    if (perm.type.id === STEAMER_POT_ID) {
        unregisterTrackedBlock(STEAMER_POT_INDEX_KEY, block);
        return;
    }
    if (perm.type.id !== STEAMER_BLOCK_ID) return;

    const brokenLayers = perm.getState(LAYERS_STATE) === 2 ? 2 : 1;
    const brokenHasLid = perm.getState(HAS_LID_STATE) === true;
    // 方块自身 loot table 会掉落 1 个 bamboo_steamer，若为双笼需补掉 1 个
    dropSteamerBlockContents(dim, loc, brokenLayers, brokenHasLid, brokenLayers > 1 ? 1 : 0);

    // 连锁破坏上方连续蒸笼，杜绝烹饪中挖掉中间层导致上半截浮空
    system.run(() => {
        for (let cy = loc.y + 1; cy < 319; cy++) {
            const above = dim.getBlock({ x: loc.x, y: cy, z: loc.z });
            if (!above || above.typeId !== STEAMER_BLOCK_ID) break;
            const l = getBlockLayers(above);
            const lid = above.permutation.getState(HAS_LID_STATE) === true;
            dropSteamerBlockContents(dim, { x: loc.x, y: cy, z: loc.z }, l, lid, l);
            try {
                above.setType("minecraft:air");
            } catch {}
        }
    });
}

function formatSteamerHud(state, layers, tower) {
    const statusTag = !tower.hasSteamerPot
        ? " §c[需架在蒸锅上]"
        : !tower.potHasWater
            ? " §c[蒸锅无水]"
            : !tower.potHasHeat
                ? " §c[无热源]"
                : tower.hasTopLid
                    ? " §b[加盖蒸制中]"
                    : " §6[开盖·2x耗时]";
    const layerLabel = layers === 2
        ? `${tower.blockStartTier}-${tower.blockEndTier}/${tower.height}层`
        : `${tower.blockStartTier}/${tower.height}层`;
    const header = `§e竹蒸笼[${layerLabel}]${statusTag}`;
    const topSlots = state.tiers[layers - 1] || [];
    if (topSlots.length === 0) return `${header} §7· 顶层空笼`;
    const parts = topSlots.map((s) => {
        if (s.done) return `§a${s.label}(熟)`;
        if (!s.started) return `§7${s.label}(待盖盖)`;
        const pct = Math.min(99, Math.floor((s.progress / Math.max(1, s.target)) * 100));
        return `§f${s.label}(${pct}%)`;
    });
    return `${header} §7· ${parts.join(" ")}`;
}

/** 揭盖时从顶层冒出明显的原版水蒸气粒子 */
function spawnOpenLidSteam(topBlock, topLayers) {
    try {
        const dim = topBlock.dimension;
        const c = topBlock.center();
        const y = topBlock.location.y + (topLayers === 2 ? 0.95 : 0.55);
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
        const { key: stateKey, state } = loadNormalizedState(block);
        if (!hasAnyItemsInState(state)) {
            setSteamingVisual(block, false);
            unregisterTrackedBlock(STEAMER_INDEX_KEY, block);
            continue;
        }
        const tower = inspectSteamerTower(block);
        const towerKey = `${pos.dimension.id}|${tower.baseBlock.location.x},${tower.baseY},${tower.baseBlock.location.z}`;

        if (tower.hasSteamSource && tower.hasTopLid && tower.height <= MAX_STEAMER_LAYERS) {
            let syncChanged = false;
            for (const tierSlots of state.tiers) {
                for (const s of tierSlots) {
                    if (!s.done && !s.started) {
                        s.started = true;
                        syncChanged = true;
                    }
                }
            }
            if (syncChanged) saveBlockState(stateKey, state);
        }

        const activePending = state.tiers.some((t) => t.some((s) => !s.done && s.started));
        const canSteam = tower.hasSteamSource && tower.height <= MAX_STEAMER_LAYERS && activePending;
        setSteamingVisual(block, canSteam);

        if (canSteam) {
            const step = tower.hasTopLid ? TICK_INTERVAL : Math.max(1, Math.floor(TICK_INTERVAL / 2));
            let changed = false;
            for (const tierSlots of state.tiers) {
                for (const s of tierSlots) {
                    if (s.done || !s.started) continue;
                    s.progress = Math.min(s.target, (s.progress || 0) + step);
                    if (s.progress >= s.target) {
                        s.done = true;
                        playBlockSound(block, "random.levelup", 1.4);
                    }
                    changed = true;
                }
            }
            if (changed) saveBlockState(stateKey, state);

            if (!towerParticleDone.has(towerKey) && tower.topBlock) {
                towerParticleDone.add(towerKey);
                if (!tower.hasTopLid) {
                    spawnOpenLidSteam(tower.topBlock, tower.topLayers);
                } else if (Math.random() < 0.28) {
                    spawnBlockParticle(tower.topBlock, "minecraft:campfire_smoke_particle", tower.topLayers === 2 ? 1.0 : 0.6);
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
                spawnBlockParticle(tower.topBlock, "minecraft:basic_smoke_particle", tower.topLayers === 2 ? 0.95 : 0.55);
            }
        } else if (Math.random() < 0.3) {
            spawnBlockParticle(pot, "minecraft:basic_smoke_particle", 0.95);
        }
    }

    // 准星指向蒸笼或蒸锅时实时预览状态
    try {
        for (const player of world.getAllPlayers()) {
            if (!player || !player.isValid) continue;
            const hit = player.getBlockFromViewDirection({ maxDistance: 6 });
            if (!hit?.block) continue;
            if (hit.block.typeId === STEAMER_BLOCK_ID) {
                const { layers, state } = loadNormalizedState(hit.block);
                const tower = inspectSteamerTower(hit.block);
                showActionBar(player, formatSteamerHud(state, layers, tower));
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
