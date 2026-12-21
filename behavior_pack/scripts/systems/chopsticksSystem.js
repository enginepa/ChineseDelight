import {
    BlockPermutation,
    Direction,
    EquipmentSlot,
    ItemStack,
    system,
    world
} from "@minecraft/server";
import { BROTH_META_BY_ID, HOTPOT_SHABU_ITEMS } from "../data/hotpotRecipes.js";
import { FOOD_EFFECTS } from "../data/foodEffects.js";
import { applyFoodBuffs } from "./buffEngine.js";
import { isReplaceableBlock } from "./tableDisplay.js";
import {
    consumeMainhand,
    deleteBlockState,
    isCreative,
    loadBlockState,
    makeBlockKey,
    playBlockSound,
    saveBlockState,
    showActionBar
} from "./cookwareUtils.js";

export const CHOPSTICKS_EMPTY = "chinesedelight:bamboo_chopsticks";
export const CHOPSTICKS_RAW = "chinesedelight:chopsticks_raw";
export const CHOPSTICKS_COOKED = "chinesedelight:chopsticks_cooked";
export const SHABU_PLATE_BLOCK = "chinesedelight:shabu_plate_block";

export const DIP_MAX_USES = 16;
export const SHABU_PLATE_MAX_SLICES = 8;

const CARDINAL_STATE = "minecraft:cardinal_direction";
const MEAT_TYPE_STATE = "chinesedelight:meat_type";
const SERVINGS_STATE = "chinesedelight:servings";
const DIP_LEVEL_STATE = "chinesedelight:dip_level";

/** 4 种可摆盘的生涮菜（索引对应 chinesedelight:meat_type 0..3） */
export const SHABU_PLATE_MEATS = [
    { type: 0, itemId: "chinesedelight:raw_beef_slice", label: "肥牛卷", nutrition: 6 },
    { type: 1, itemId: "chinesedelight:raw_mutton_slice", label: "羊肉片", nutrition: 6 },
    { type: 2, itemId: "chinesedelight:raw_fish_slice", label: "鱼片", nutrition: 5 },
    { type: 3, itemId: "chinesedelight:tofu_cube", label: "嫩豆腐", nutrition: 5 }
];

const SHABU_PLATE_BY_ITEM = new Map(SHABU_PLATE_MEATS.map((m) => [m.itemId, m]));

const DIP_ITEM_TO_BLOCK = new Map([
    ["chinesedelight:dipping_bowl_sesame", "chinesedelight:dipping_bowl_sesame_block"],
    ["chinesedelight:dipping_bowl_oil", "chinesedelight:dipping_bowl_oil_block"],
    ["chinesedelight:dipping_bowl_chili", "chinesedelight:dipping_bowl_chili_block"]
]);

export const DIP_BLOCK_TO_META = new Map([
    ["chinesedelight:dipping_bowl_sesame_block", { key: "sesame", itemId: "chinesedelight:dipping_bowl_sesame", label: "麻酱碟", shortLabel: "麻酱" }],
    ["chinesedelight:dipping_bowl_oil_block", { key: "oil", itemId: "chinesedelight:dipping_bowl_oil", label: "香油蒜泥碟", shortLabel: "油碟" }],
    ["chinesedelight:dipping_bowl_chili_block", { key: "chili", itemId: "chinesedelight:dipping_bowl_chili", label: "辣椒干碟", shortLabel: "干碟" }]
]);

const DIP_SHORT_LABELS = {
    sesame: "麻酱",
    oil: "香油蒜泥",
    chili: "辣椒干碟"
};

/** 避免在厨具方块正上方误摆蘸料碟 */
const AVOID_PLACE_ON_TOP = new Set([
    "chinesedelight:copper_hotpot",
    "chinesedelight:iron_hotpot",
    "chinesedelight:wok",
    "chinesedelight:bamboo_steamer",
    "chinesedelight:shabu_plate_block",
    "chinesedelight:dipping_bowl_sesame_block",
    "chinesedelight:dipping_bowl_oil_block",
    "chinesedelight:dipping_bowl_chili_block"
]);

const lastInteractTick = new Map();

function readCardinalFacing(player) {
    try {
        const view = player.getViewDirection();
        if (!view) return "north";
        if (Math.abs(view.x) >= Math.abs(view.z)) return view.x >= 0 ? "east" : "west";
        return view.z >= 0 ? "south" : "north";
    } catch {
        return "north";
    }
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

function slicesToServings(count) {
    if (count >= 7) return 4;
    if (count >= 5) return 3;
    if (count >= 3) return 2;
    return 1;
}

function usesToDipLevel(uses) {
    if (uses >= 11) return 3;
    if (uses >= 5) return 2;
    return 1;
}

function giveOrDropStack(player, stack) {
    try {
        const inv = player.getComponent("minecraft:inventory")?.container;
        if (inv) {
            const leftover = inv.addItem(stack);
            if (!leftover) return;
            player.dimension.spawnItem(leftover, player.location);
            return;
        }
        player.dimension.spawnItem(stack, player.location);
    } catch (err) {
        console.warn(`[ChineseDelight] giveOrDropStack failed: ${err}`);
    }
}

/** 替换玩家主手筷子（若主手堆叠 > 1 则扣 1 并把新筷子塞入背包） */
export function replaceMainhandChopsticks(player, newStack) {
    try {
        const eq = player.getComponent("minecraft:equippable");
        if (!eq) return;
        const held = eq.getEquipment(EquipmentSlot.Mainhand);
        if (!held || held.amount <= 1) {
            eq.setEquipment(EquipmentSlot.Mainhand, newStack);
            return;
        }
        held.amount -= 1;
        eq.setEquipment(EquipmentSlot.Mainhand, held);
        giveOrDropStack(player, newStack);
    } catch (err) {
        console.warn(`[ChineseDelight] replaceMainhandChopsticks failed: ${err}`);
    }
}

/** 构造“夹着生食的竹筷” ItemStack */
export function makeRawChopsticks(meatId, label, nutrition) {
    const stack = new ItemStack(CHOPSTICKS_RAW, 1);
    const meta = HOTPOT_SHABU_ITEMS[meatId];
    const finalLabel = label || meta?.label || "涮菜";
    const finalNutrition = Number.isFinite(nutrition) ? nutrition : (meta?.nutrition ?? 6);
    stack.setDynamicProperty("cd:meat_id", meatId || "chinesedelight:raw_beef_slice");
    stack.setDynamicProperty("cd:meat_label", finalLabel);
    stack.setDynamicProperty("cd:nutrition", finalNutrition);
    stack.nameTag = `§r§f竹筷（生${finalLabel}）`;
    stack.setLore(["§7生食"]);
    return stack;
}

/** 构造“夹着熟食的竹筷” ItemStack */
export function makeCookedChopsticks({ meatId, label, nutrition, brothId, oldBroth = 0, dipId = "" }) {
    const stack = new ItemStack(CHOPSTICKS_COOKED, 1);
    const meta = HOTPOT_SHABU_ITEMS[meatId];
    const finalLabel = label || meta?.label || "涮肉";
    const finalNutrition = Number.isFinite(nutrition) ? nutrition : (meta?.nutrition ?? 6);
    const finalBroth = brothId || "clear";
    const finalOld = oldBroth ? 1 : 0;
    const finalDip = dipId || "";

    stack.setDynamicProperty("cd:meat_id", meatId || "chinesedelight:raw_beef_slice");
    stack.setDynamicProperty("cd:meat_label", finalLabel);
    stack.setDynamicProperty("cd:nutrition", finalNutrition);
    stack.setDynamicProperty("cd:broth_id", finalBroth);
    stack.setDynamicProperty("cd:old_broth", finalOld);
    stack.setDynamicProperty("cd:dip_id", finalDip);

    const brothName = BROTH_META_BY_ID[finalBroth]?.label ?? "清汤";
    const dipName = DIP_SHORT_LABELS[finalDip] || "";
    stack.nameTag = dipName
        ? `§r§e竹筷（熟${finalLabel}·${dipName}）`
        : `§r§f竹筷（熟${finalLabel}）`;

    const lore = [`§7${brothName}${finalOld ? " · 浓汤老底" : ""}`];
    if (dipName) lore.push(`§6蘸料：${dipName}`);
    stack.setLore(lore);
    return stack;
}

/** 读取筷子上的动态属性 */
export function readChopsticksData(itemStack) {
    const meatId = String(itemStack?.getDynamicProperty("cd:meat_id") || "chinesedelight:raw_beef_slice");
    const meatLabel = String(itemStack?.getDynamicProperty("cd:meat_label") || HOTPOT_SHABU_ITEMS[meatId]?.label || "涮肉");
    const rawNutrition = itemStack?.getDynamicProperty("cd:nutrition");
    const nutrition = typeof rawNutrition === "number" && Number.isFinite(rawNutrition) ? rawNutrition : 6;
    const brothId = String(itemStack?.getDynamicProperty("cd:broth_id") || "clear");
    const oldBroth = Number(itemStack?.getDynamicProperty("cd:old_broth") || 0) ? 1 : 0;
    const dipId = String(itemStack?.getDynamicProperty("cd:dip_id") || "");
    return { meatId, meatLabel, nutrition, brothId, oldBroth, dipId };
}

/** 按蘸料键施加蘸料 Buff */
export function applyDippingBonusById(player, dipKey) {
    if (!player || !dipKey) return null;
    try {
        if (dipKey === "sesame") {
            player.addEffect("resistance", 300, { amplifier: 0, showParticles: false });
            player.addEffect("saturation", 20, { amplifier: 0, showParticles: false });
            return "§6麻酱 · 抗性提升";
        }
        if (dipKey === "oil") {
            try { player.removeEffect("nausea"); } catch {}
            try { player.removeEffect("slowness"); } catch {}
            try { player.removeEffect("mining_fatigue"); } catch {}
            player.addEffect("speed", 240, { amplifier: 0, showParticles: false });
            return "§a油碟 · 速度提升";
        }
        if (dipKey === "chili") {
            player.addEffect("strength", 200, { amplifier: 0, showParticles: false });
            player.addEffect("haste", 200, { amplifier: 0, showParticles: false });
            return "§c干碟 · 力量与急迫";
        }
    } catch {
        // 忽略蘸料效果异常
    }
    return null;
}

function addPlayerHunger(player, amount) {
    if (!player || amount <= 0) return;
    try {
        const hunger = player.getComponent("minecraft:player.hunger");
        if (hunger && typeof hunger.setCurrentValue === "function") {
            hunger.setCurrentValue(Math.min(hunger.effectiveMax ?? 20, hunger.currentValue + amount));
        } else {
            player.addEffect("saturation", Math.max(2, Math.floor(amount / 2)), { amplifier: 0, showParticles: false });
        }
    } catch {
        // 忽略饱食度回退异常
    }
}

/** 消耗指定蘸料碟方块 1 次蘸取，并在见底时返还空碗 */
function consumeDipBowlBlockOnce(block, meta) {
    const stateKey = makeBlockKey("dip_bowl", block);
    const state = loadBlockState(stateKey, () => ({ usesLeft: DIP_MAX_USES }));
    const nextUses = Math.max(0, (Number(state.usesLeft) || DIP_MAX_USES) - 1);

    if (nextUses <= 0) {
        const dropLoc = block.center();
        const dim = block.dimension;
        block.setType("minecraft:air");
        deleteBlockState(stateKey);
        try { dim.spawnItem(new ItemStack("minecraft:bowl", 1), dropLoc); } catch {}
        return { usesLeft: 0, depleted: true, label: meta.label };
    }

    saveBlockState(stateKey, { usesLeft: nextUses });
    setBlockStateSafe(block, DIP_LEVEL_STATE, usesToDipLevel(nextUses));
    return { usesLeft: nextUses, depleted: false, label: meta.label };
}

/** 搜索玩家附近桌面蘸料碟（默认半径 2.5 格），自动蘸取 1 次并触发增益（用于烤肉片零副手联动） */
export function tryConsumeNearbyDipBowl(player, radius = 2.5) {
    if (!player) return null;
    try {
        const dim = player.dimension;
        const loc = player.location;
        const bx = Math.floor(loc.x);
        const by = Math.floor(loc.y);
        const bz = Math.floor(loc.z);
        const rCeil = Math.ceil(radius);
        const rSq = radius * radius;

        let bestBlock = null;
        let bestMeta = null;
        let bestDistSq = Infinity;

        for (let dy = -1; dy <= 2; dy++) {
            for (let dx = -rCeil; dx <= rCeil; dx++) {
                for (let dz = -rCeil; dz <= rCeil; dz++) {
                    const block = dim.getBlock({ x: bx + dx, y: by + dy, z: bz + dz });
                    if (!block) continue;
                    const meta = DIP_BLOCK_TO_META.get(block.typeId);
                    if (!meta) continue;
                    const cx = block.location.x + 0.5 - loc.x;
                    const cy = block.location.y + 0.5 - loc.y;
                    const cz = block.location.z + 0.5 - loc.z;
                    const dSq = cx * cx + cy * cy + cz * cz;
                    if (dSq <= rSq && dSq < bestDistSq) {
                        bestDistSq = dSq;
                        bestBlock = block;
                        bestMeta = meta;
                    }
                }
            }
        }

        if (!bestBlock || !bestMeta) return null;
        const res = consumeDipBowlBlockOnce(bestBlock, bestMeta);
        playBlockSound(bestBlock, "random.splash", 1.45);
        const tag = applyDippingBonusById(player, bestMeta.key);
        return res.depleted ? `${tag} §7(蘸料碟见底)` : tag;
    } catch {
        return null;
    }
}

/** 处理桌面生肉盘方块交互（加菜 / 竹筷夹取） */
export function handleShabuPlateInteract(event) {
    const block = event?.block;
    const player = event?.player;
    if (!block || !player || block.typeId !== SHABU_PLATE_BLOCK) return;

    const now = system.currentTick;
    const cdKey = `plate|${player.id}|${block.location.x},${block.location.y},${block.location.z}`;
    if ((lastInteractTick.get(cdKey) ?? -10) + 4 > now) return;
    lastInteractTick.set(cdKey, now);

    const stateKey = makeBlockKey("shabu_plate", block);
    const permMeatType = block.permutation.getState(MEAT_TYPE_STATE) ?? 0;
    const state = loadBlockState(stateKey, () => ({ meatType: permMeatType, count: 1 }));
    const meatInfo = SHABU_PLATE_MEATS[state.meatType] ?? SHABU_PLATE_MEATS[0];
    const heldId = event.itemStack?.typeId ?? null;

    // 1. 手持同种生肉：加菜（最多 8 片）
    if (heldId === meatInfo.itemId) {
        if (state.count >= SHABU_PLATE_MAX_SLICES) {
            showActionBar(player, `§7肉盘已满（${SHABU_PLATE_MAX_SLICES}/${SHABU_PLATE_MAX_SLICES}）`);
            return;
        }
        state.count += 1;
        saveBlockState(stateKey, state);
        setBlockStateSafe(block, SERVINGS_STATE, slicesToServings(state.count));
        consumeMainhand(player);
        playBlockSound(block, "random.pop", 1.15);
        showActionBar(player, `§f${meatInfo.label}（${state.count}/${SHABU_PLATE_MAX_SLICES}）`);
        return;
    }

    // 2. 手持空竹筷：夹取 1 片生肉 → 转为夹生肉竹筷
    if (heldId === CHOPSTICKS_EMPTY) {
        const rawStick = makeRawChopsticks(meatInfo.itemId, meatInfo.label, meatInfo.nutrition);
        replaceMainhandChopsticks(player, rawStick);
        state.count -= 1;
        playBlockSound(block, "random.pop", 1.3);
        if (state.count <= 0) {
            block.setType("minecraft:air");
            deleteBlockState(stateKey);
            showActionBar(player, `§f夹起：${meatInfo.label}`);
        } else {
            saveBlockState(stateKey, state);
            setBlockStateSafe(block, SERVINGS_STATE, slicesToServings(state.count));
            showActionBar(player, `§f夹起：${meatInfo.label}（剩 ${state.count}）`);
        }
        return;
    }

    if (heldId === CHOPSTICKS_RAW || heldId === CHOPSTICKS_COOKED) {
        return;
    }

    showActionBar(player, `§7${meatInfo.label}（${state.count}/${SHABU_PLATE_MAX_SLICES}）`);
}

/** 处理桌面蘸料碟方块交互（熟食竹筷蘸酱，每碟 16 次） */
export function handleDippingBowlInteract(event) {
    const block = event?.block;
    const player = event?.player;
    if (!block || !player) return;
    const meta = DIP_BLOCK_TO_META.get(block.typeId);
    if (!meta) return;

    const now = system.currentTick;
    const cdKey = `dip|${player.id}|${block.location.x},${block.location.y},${block.location.z}`;
    if ((lastInteractTick.get(cdKey) ?? -10) + 4 > now) return;
    lastInteractTick.set(cdKey, now);

    const held = event.itemStack;
    const heldId = held?.typeId ?? null;
    const stateKey = makeBlockKey("dip_bowl", block);
    const state = loadBlockState(stateKey, () => ({ usesLeft: DIP_MAX_USES }));

    if (heldId === CHOPSTICKS_COOKED) {
        const data = readChopsticksData(held);
        if (data.dipId === meta.key) {
            return;
        }
        const dippedStick = makeCookedChopsticks({
            meatId: data.meatId,
            label: data.meatLabel,
            nutrition: data.nutrition,
            brothId: data.brothId,
            oldBroth: data.oldBroth,
            dipId: meta.key
        });
        replaceMainhandChopsticks(player, dippedStick);
        const res = consumeDipBowlBlockOnce(block, meta);
        playBlockSound(block, "random.splash", 1.4);
        if (res.depleted) {
            showActionBar(player, `§6已蘸${meta.shortLabel}（蘸料已空）`);
        } else {
            showActionBar(player, `§6已蘸${meta.shortLabel}（${res.usesLeft}/${DIP_MAX_USES}）`);
        }
        return;
    }

    if (heldId === CHOPSTICKS_RAW) {
        showActionBar(player, "§7需先涮熟");
        return;
    }

    showActionBar(player, `§7${meta.label}（${state.usesLeft}/${DIP_MAX_USES}）`);
}

/** 持空竹筷免碗直接食用的 10 道 3D 盛宴方块配置 */
const FEAST_CHOPSTICKS_META = new Map([
    ["chinesedelight:buddha_jumps_over_the_wall_block", { servings: 4, itemId: "chinesedelight:buddha_jumps_over_the_wall", nutrition: 12, label: "佛跳墙" }],
    ["chinesedelight:chaoshan_seafood_porridge_block", { servings: 4, itemId: "chinesedelight:chaoshan_seafood_porridge", nutrition: 10, label: "潮汕砂锅海鲜粥" }],
    ["chinesedelight:chopped_chili_fish_head_block", { servings: 4, itemId: "chinesedelight:chopped_chili_fish_head", nutrition: 10, label: "剁椒鱼头" }],
    ["chinesedelight:peking_duck_block", { servings: 6, itemId: "chinesedelight:peking_duck", nutrition: 10, label: "北京烤鸭" }],
    ["chinesedelight:roast_whole_lamb_block", { servings: 6, itemId: "chinesedelight:roast_whole_lamb", nutrition: 12, label: "烤全羊" }],
    ["chinesedelight:sauerkraut_fish_basin_block", { servings: 4, itemId: "chinesedelight:sauerkraut_fish_basin", nutrition: 10, label: "酸菜鱼" }],
    ["chinesedelight:squirrel_mandarin_fish_block", { servings: 4, itemId: "chinesedelight:squirrel_mandarin_fish", nutrition: 10, label: "松鼠鳜鱼" }],
    ["chinesedelight:steam_pot_chicken_block", { servings: 4, itemId: "chinesedelight:steam_pot_chicken", nutrition: 10, label: "汽锅鸡" }],
    ["chinesedelight:white_cut_chicken_block", { servings: 4, itemId: "chinesedelight:white_cut_chicken", nutrition: 9, label: "白切鸡" }],
    ["chinesedelight:xinjiang_big_plate_chicken_block", { servings: 4, itemId: "chinesedelight:xinjiang_big_plate_chicken", nutrition: 10, label: "新疆大盘鸡" }]
]);

const FOOD_BLOCK_STAGE_STATE = "farmersdelight:food_block_stage";

/** 潜行右键摆生肉盘；持空竹筷免碗直接吃盛宴（蘸料碟已改为原版 minecraft:block_placer 放置） */
function handleTablewarePlacement(event) {
    const player = event.player;
    const block = event.block;
    const heldId = event.itemStack?.typeId;
    if (!player || !block || !heldId || !event.isFirstEvent) return;

    // A. 持空竹筷右键盛宴方块：无需碗直接夹吃一份
    if (heldId === CHOPSTICKS_EMPTY && !player.isSneaking) {
        const feast = FEAST_CHOPSTICKS_META.get(block.typeId);
        if (feast) {
            const stage = block.permutation.getState(FOOD_BLOCK_STAGE_STATE);
            if (typeof stage === "number" && stage < feast.servings) {
                event.cancel = true;
                const dim = block.dimension;
                const loc = { x: block.location.x, y: block.location.y, z: block.location.z };
                system.run(() => {
                    try {
                        const target = dim.getBlock(loc);
                        if (!target || target.typeId !== block.typeId) return;
                        const curStage = target.permutation.getState(FOOD_BLOCK_STAGE_STATE);
                        if (typeof curStage !== "number" || curStage >= feast.servings) return;
                        target.setPermutation(target.permutation.withState(FOOD_BLOCK_STAGE_STATE, curStage + 1));
                        addPlayerHunger(player, feast.nutrition);
                        const effectCfg = FOOD_EFFECTS[feast.itemId];
                        if (effectCfg) applyFoodBuffs(player, effectCfg);
                        try { dim.playSound("random.eat", player.location, { volume: 0.9, pitch: 1.05 }); } catch {}
                        const left = feast.servings - (curStage + 1);
                        showActionBar(player, left > 0 ? `§f夹食：${feast.label}（剩 ${left} 份）` : `§7${feast.label}已见底`);
                    } catch (err) {
                        console.warn(`[ChineseDelight] chopsticks feast eat failed: ${err}`);
                    }
                });
                return;
            }
        }
    }

    // B. 潜行右键顶面或草/雪等可替换方块摆放生肉盘
    const meatInfo = SHABU_PLATE_BY_ITEM.get(heldId);
    if (meatInfo && player.isSneaking && block.typeId !== SHABU_PLATE_BLOCK && block.typeId !== "farmersdelight:cutting_board") {
        const dim = block.dimension;
        let targetLoc;
        let targetBlock;
        if (isReplaceableBlock(block)) {
            targetBlock = block;
            targetLoc = { x: block.location.x, y: block.location.y, z: block.location.z };
        } else {
            if (event.blockFace !== Direction.Up) return;
            targetLoc = { x: block.location.x, y: block.location.y + 1, z: block.location.z };
            targetBlock = dim.getBlock(targetLoc);
        }
        if (!targetBlock || !isReplaceableBlock(targetBlock)) return;
        const below = dim.getBlock({ x: targetLoc.x, y: targetLoc.y - 1, z: targetLoc.z });
        if (!below || below.isAir || isReplaceableBlock(below) || below.typeId === "farmersdelight:cutting_board") return;

        const facing = readCardinalFacing(player);
        event.cancel = true;
        system.run(() => {
            try {
                const target = dim.getBlock(targetLoc);
                if (!target || !isReplaceableBlock(target)) return;
                const perm = BlockPermutation.resolve(SHABU_PLATE_BLOCK, {
                    [MEAT_TYPE_STATE]: meatInfo.type,
                    [SERVINGS_STATE]: 1,
                    [CARDINAL_STATE]: facing
                });
                target.setPermutation(perm);
                const stateKey = makeBlockKey("shabu_plate", target);
                saveBlockState(stateKey, { meatType: meatInfo.type, count: 1 });
                consumeMainhand(player);
                playBlockSound(target, "use.wood", 1.1);
                showActionBar(player, `§f摆盘：${meatInfo.label}（1/${SHABU_PLATE_MAX_SLICES}）`);
            } catch (err) {
                console.warn(`[ChineseDelight] place shabu plate failed: ${err}`);
            }
        });
    }
}

/** 破坏肉盘或蘸料碟时精准返还剩余食材或碗 */
function handleTablewareBreak(event) {
    const perm = event.brokenBlockPermutation;
    const block = event.block;
    if (!perm || !block) return;
    const typeId = perm.type.id;

    if (typeId === SHABU_PLATE_BLOCK) {
        const stateKey = makeBlockKey("shabu_plate", block);
        const permMeatType = perm.getState(MEAT_TYPE_STATE) ?? 0;
        const state = loadBlockState(stateKey, () => ({ meatType: permMeatType, count: 1 }));
        const meatInfo = SHABU_PLATE_MEATS[state.meatType] ?? SHABU_PLATE_MEATS[0];
        const count = Math.max(1, Number(state.count) || 1);
        deleteBlockState(stateKey);
        if (!isCreative(event.player)) {
            try { block.dimension.spawnItem(new ItemStack(meatInfo.itemId, count), block.center()); } catch {}
        }
        return;
    }

    const dipMeta = DIP_BLOCK_TO_META.get(typeId);
    if (dipMeta) {
        const stateKey = makeBlockKey("dip_bowl", block);
        const state = loadBlockState(stateKey, () => ({ usesLeft: DIP_MAX_USES }));
        const usesLeft = Number(state.usesLeft) || 0;
        deleteBlockState(stateKey);
        if (!isCreative(event.player)) {
            const dropId = usesLeft >= DIP_MAX_USES ? dipMeta.itemId : "minecraft:bowl";
            try { block.dimension.spawnItem(new ItemStack(dropId, 1), block.center()); } catch {}
        }
    }
}

/** 食用夹熟食竹筷：结算剩余饱食度 + 汤底 Buff + 蘸料 Buff（物品本身通过 using_converts_to 自动还原为空竹筷） */
function handleCookedChopsticksEat(event) {
    const player = event.source;
    const stack = event.itemStack;
    if (!player || stack?.typeId !== CHOPSTICKS_COOKED) return;

    const data = readChopsticksData(stack);
    const totalNutrition = (data.nutrition || 6) + (data.oldBroth ? 1 : 0);
    // chopsticks_cooked.json 自带 nutrition: 2，这里补足剩余差值
    addPlayerHunger(player, Math.max(0, totalNutrition - 2));

    const brothMeta = BROTH_META_BY_ID[data.brothId];
    if (brothMeta) applyFoodBuffs(player, brothMeta);
    const dipTag = data.dipId ? applyDippingBonusById(player, data.dipId) : null;

    // 创造模式 using_converts_to 不会消耗物品，手动还原为空竹筷避免手感卡死
    if (isCreative(player)) {
        replaceMainhandChopsticks(player, new ItemStack(CHOPSTICKS_EMPTY, 1));
    }

    if (dipTag) {
        showActionBar(player, dipTag);
    } else if (data.oldBroth) {
        showActionBar(player, "§6浓汤老底 +1");
    }
}

/** 持夹熟食竹筷右键队友：在 beforeEvents 拦截自身进食并直接投喂队友，还原为空竹筷 */
function handleCookedChopsticksFeed(event) {
    const player = event.player;
    const target = event.target;
    const stack = event.itemStack;
    if (!player || !target || stack?.typeId !== CHOPSTICKS_COOKED) return;
    if (target.typeId !== "minecraft:player") return;

    const data = readChopsticksData(stack);
    event.cancel = true;

    system.run(() => {
        try {
            const totalNutrition = (data.nutrition || 6) + (data.oldBroth ? 1 : 0);
            addPlayerHunger(target, totalNutrition);

            const brothMeta = BROTH_META_BY_ID[data.brothId];
            if (brothMeta) applyFoodBuffs(target, brothMeta);
            const dipTag = data.dipId ? applyDippingBonusById(target, data.dipId) : null;

            replaceMainhandChopsticks(player, new ItemStack(CHOPSTICKS_EMPTY, 1));
            try { target.dimension.playSound("random.eat", target.location, { volume: 0.9, pitch: 1.1 }); } catch {}

            const dipSuffix = dipTag ? ` ${dipTag}` : "";
            showActionBar(target, `§f${player.name} 投喂了${data.meatLabel}${dipSuffix}`);
            showActionBar(player, `§f已投喂 ${target.name}：${data.meatLabel}`);
        } catch (err) {
            console.warn(`[ChineseDelight] cooked chopsticks feed run error: ${err}`);
        }
    });
}

/** 兼容创造模式中键复制（Pick Block）直接放置生肉盘或蘸料碟，自动补齐状态防止空壳 */
function handleDirectTablewarePlace(event) {
    const block = event.block;
    if (!block) return;
    if (block.typeId === SHABU_PLATE_BLOCK) {
        const stateKey = makeBlockKey("shabu_plate", block);
        const meatType = block.permutation.getState(MEAT_TYPE_STATE) ?? 0;
        const servings = block.permutation.getState(SERVINGS_STATE) ?? 1;
        saveBlockState(stateKey, { meatType, count: Math.min(SHABU_PLATE_MAX_SLICES, Math.max(1, servings * 2 - 1)) });
        return;
    }
    if (DIP_BLOCK_TO_META.has(block.typeId)) {
        const stateKey = makeBlockKey("dip_bowl", block);
        setBlockStateSafe(block, DIP_LEVEL_STATE, 3);
        saveBlockState(stateKey, { usesLeft: DIP_MAX_USES });
    }
}

export function initChopsticksSystem() {
    world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
        try { handleTablewarePlacement(ev); } catch (err) { console.warn(`[ChineseDelight] tableware placement error: ${err}`); }
    });
    world.afterEvents.playerPlaceBlock.subscribe((ev) => {
        try { handleDirectTablewarePlace(ev); } catch (err) { console.warn(`[ChineseDelight] direct tableware place error: ${err}`); }
    });
    world.afterEvents.playerBreakBlock.subscribe((ev) => {
        try { handleTablewareBreak(ev); } catch (err) { console.warn(`[ChineseDelight] tableware break error: ${err}`); }
    });
    world.afterEvents.itemCompleteUse.subscribe((ev) => {
        try { handleCookedChopsticksEat(ev); } catch (err) { console.warn(`[ChineseDelight] cooked chopsticks eat error: ${err}`); }
    });
    world.beforeEvents.playerInteractWithEntity.subscribe((ev) => {
        try { handleCookedChopsticksFeed(ev); } catch (err) { console.warn(`[ChineseDelight] cooked chopsticks feed error: ${err}`); }
    });
}
