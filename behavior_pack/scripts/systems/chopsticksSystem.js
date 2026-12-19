import {
    BlockPermutation,
    Direction,
    EquipmentSlot,
    ItemStack,
    system,
    world
} from "@minecraft/server";
import { BROTH_META_BY_ID, HOTPOT_SHABU_ITEMS } from "../data/hotpotRecipes.js";
import { applyFoodBuffs } from "./buffEngine.js";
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
const SHABU_PLATE_MEATS = [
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
    stack.nameTag = `§r§f夹着${finalLabel}的竹筷`;
    stack.setLore(["§7状态：生食", "§e右键沸腾火锅 → 涮熟"]);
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

    const brothName = BROTH_META_BY_ID[finalBroth]?.label ?? "火锅";
    const dipName = DIP_SHORT_LABELS[finalDip] || "";
    stack.nameTag = dipName
        ? `§r§6夹着${finalLabel}的竹筷 §e[${dipName}]`
        : `§r§e夹着热${finalLabel}的竹筷`;

    const lore = [
        `§a汤底：${brothName}${finalOld ? " §6(浓汤老底+1)" : ""}`,
        dipName ? `§6蘸料：${dipName}` : "§7未蘸料（右键桌面蘸料碟蘸酱）",
        "§f长按右键食用 · 右键队友投喂"
    ];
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
            return "§6[蘸麻酱] 醇厚抗性！";
        }
        if (dipKey === "oil") {
            try { player.removeEffect("nausea"); } catch {}
            try { player.removeEffect("slowness"); } catch {}
            try { player.removeEffect("mining_fatigue"); } catch {}
            player.addEffect("speed", 240, { amplifier: 0, showParticles: false });
            return "§a[蘸油碟] 解腻提速！";
        }
        if (dipKey === "chili") {
            player.addEffect("strength", 200, { amplifier: 0, showParticles: false });
            player.addEffect("haste", 200, { amplifier: 0, showParticles: false });
            return "§c[蘸干碟] 暴烈提神！";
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
            showActionBar(player, `§e肉盘已满（${SHABU_PLATE_MAX_SLICES}/${SHABU_PLATE_MAX_SLICES}），持竹筷右键夹取涮锅`);
            return;
        }
        state.count += 1;
        saveBlockState(stateKey, state);
        setBlockStateSafe(block, SERVINGS_STATE, slicesToServings(state.count));
        consumeMainhand(player);
        playBlockSound(block, "random.pop", 1.15);
        showActionBar(player, `§a已加菜：${meatInfo.label}（${state.count}/${SHABU_PLATE_MAX_SLICES}）`);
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
            showActionBar(player, `§a已夹起最后一片${meatInfo.label} → 右键沸腾火锅涮熟`);
        } else {
            saveBlockState(stateKey, state);
            setBlockStateSafe(block, SERVINGS_STATE, slicesToServings(state.count));
            showActionBar(player, `§a已夹起${meatInfo.label}（盘中剩 ${state.count} 片）→ 右键沸腾火锅涮熟`);
        }
        return;
    }

    if (heldId === CHOPSTICKS_RAW) {
        showActionBar(player, "§e筷子上已经夹着生食了，去右键沸腾火锅涮熟吧！");
        return;
    }

    if (heldId === CHOPSTICKS_COOKED) {
        showActionBar(player, "§e筷子上夹着热熟食，右键蘸料碟或长按右键直接吃！");
        return;
    }

    showActionBar(player, `§e生菜盘：${meatInfo.label} ×${state.count}/${SHABU_PLATE_MAX_SLICES}｜持竹筷右键夹取，持同种食材右键加菜`);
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
            showActionBar(player, `§e已经蘸过${meta.label}了，长按右键直接开吃！`);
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
            showActionBar(player, `§6已蘸${meta.label}！蘸料见底已返还空碗，长按右键开吃`);
        } else {
            showActionBar(player, `§6已蘸${meta.label}（剩余 ${res.usesLeft}/${DIP_MAX_USES} 次）→ 长按右键开吃`);
        }
        return;
    }

    if (heldId === CHOPSTICKS_RAW) {
        showActionBar(player, "§e生食还没涮熟呢！先右键沸腾火锅涮熟再蘸料");
        return;
    }

    showActionBar(player, `§e${meta.label}（剩余 ${state.usesLeft}/${DIP_MAX_USES} 次）｜持熟食竹筷右键蘸酱`);
}

/** 潜行右键摆生肉盘；右键桌面摆蘸料碟 */
function handleTablewarePlacement(event) {
    const player = event.player;
    const block = event.block;
    const heldId = event.itemStack?.typeId;
    if (!player || !block || !heldId || event.blockFace !== Direction.Up) return;

    // A. 潜行右键顶面摆放生肉盘
    const meatInfo = SHABU_PLATE_BY_ITEM.get(heldId);
    if (meatInfo && player.isSneaking && block.typeId !== SHABU_PLATE_BLOCK) {
        const dim = block.dimension;
        const targetLoc = { x: block.location.x, y: block.location.y + 1, z: block.location.z };
        const above = dim.getBlock(targetLoc);
        if (!above || above.typeId !== "minecraft:air") return;

        event.cancel = true;
        system.run(() => {
            try {
                const target = dim.getBlock(targetLoc);
                if (!target || target.typeId !== "minecraft:air") return;
                const perm = BlockPermutation.resolve(SHABU_PLATE_BLOCK, {
                    [MEAT_TYPE_STATE]: meatInfo.type,
                    [SERVINGS_STATE]: 1,
                    [CARDINAL_STATE]: readCardinalFacing(player)
                });
                target.setPermutation(perm);
                const stateKey = makeBlockKey("shabu_plate", target);
                saveBlockState(stateKey, { meatType: meatInfo.type, count: 1 });
                consumeMainhand(player);
                playBlockSound(target, "use.wood", 1.1);
                showActionBar(player, `§a已摆盘：${meatInfo.label}（1/${SHABU_PLATE_MAX_SLICES}）｜右键继续加菜，竹筷夹取`);
            } catch (err) {
                console.warn(`[ChineseDelight] place shabu plate failed: ${err}`);
            }
        });
        return;
    }

    // B. 右键顶面摆放蘸料碟（无需潜行）
    const dipBlockId = DIP_ITEM_TO_BLOCK.get(heldId);
    if (dipBlockId && !AVOID_PLACE_ON_TOP.has(block.typeId)) {
        const dim = block.dimension;
        const targetLoc = { x: block.location.x, y: block.location.y + 1, z: block.location.z };
        const above = dim.getBlock(targetLoc);
        if (!above || above.typeId !== "minecraft:air") return;

        event.cancel = true;
        const meta = DIP_BLOCK_TO_META.get(dipBlockId);
        system.run(() => {
            try {
                const target = dim.getBlock(targetLoc);
                if (!target || target.typeId !== "minecraft:air") return;
                const perm = BlockPermutation.resolve(dipBlockId, { [DIP_LEVEL_STATE]: 3 });
                target.setPermutation(perm);
                const stateKey = makeBlockKey("dip_bowl", target);
                saveBlockState(stateKey, { usesLeft: DIP_MAX_USES });
                consumeMainhand(player);
                playBlockSound(target, "use.stone", 1.2);
                showActionBar(player, `§a已摆上${meta?.label ?? "蘸料碟"}（可蘸 ${DIP_MAX_USES} 次）`);
            } catch (err) {
                console.warn(`[ChineseDelight] place dipping bowl failed: ${err}`);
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

    const oldTag = data.oldBroth ? " §6(浓汤老底+1)" : "";
    const dipSuffix = dipTag ? ` ${dipTag}` : "";
    showActionBar(player, `§a真香！吃了${data.meatLabel}（${brothMeta?.label ?? "火锅"}）${oldTag}${dipSuffix}`);
}

/** 持夹熟食竹筷右键队友：直接投喂队友并还原为空竹筷 */
function handleCookedChopsticksFeed(event) {
    const player = event.player;
    const target = event.target;
    const stack = event.itemStack;
    if (!player || !target || stack?.typeId !== CHOPSTICKS_COOKED) return;
    if (target.typeId !== "minecraft:player") return;

    const data = readChopsticksData(stack);
    const totalNutrition = (data.nutrition || 6) + (data.oldBroth ? 1 : 0);
    addPlayerHunger(target, totalNutrition);

    const brothMeta = BROTH_META_BY_ID[data.brothId];
    if (brothMeta) applyFoodBuffs(target, brothMeta);
    const dipTag = data.dipId ? applyDippingBonusById(target, data.dipId) : null;

    replaceMainhandChopsticks(player, new ItemStack(CHOPSTICKS_EMPTY, 1));
    try { target.dimension.playSound("random.eat", target.location, { volume: 0.9, pitch: 1.1 }); } catch {}

    const dipSuffix = dipTag ? ` ${dipTag}` : "";
    showActionBar(target, `§a队友喂了你一口热腾腾的${data.meatLabel}${dipSuffix}`);
    showActionBar(player, `§a已用筷子投喂 ${target.name}：${data.meatLabel}${dipSuffix}`);
}

export function initChopsticksSystem() {
    world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
        try { handleTablewarePlacement(ev); } catch (err) { console.warn(`[ChineseDelight] tableware placement error: ${err}`); }
    });
    world.afterEvents.playerBreakBlock.subscribe((ev) => {
        try { handleTablewareBreak(ev); } catch (err) { console.warn(`[ChineseDelight] tableware break error: ${err}`); }
    });
    world.afterEvents.itemCompleteUse.subscribe((ev) => {
        try { handleCookedChopsticksEat(ev); } catch (err) { console.warn(`[ChineseDelight] cooked chopsticks eat error: ${err}`); }
    });
    world.afterEvents.playerInteractWithEntity.subscribe((ev) => {
        try { handleCookedChopsticksFeed(ev); } catch (err) { console.warn(`[ChineseDelight] cooked chopsticks feed error: ${err}`); }
    });
}
