import { ItemStack, system, world } from "@minecraft/server";
import { WOK_INGREDIENT_GROUPS, WOK_RECIPES } from "../data/wokRecipes.js";
import {
    consumeMainhand,
    deleteBlockState,
    giveOrDropItem,
    hasHeatSourceBelow,
    loadBlockState,
    makeBlockKey,
    playBlockSound,
    saveBlockState,
    showActionBar,
    spawnBlockParticle
} from "./cookwareUtils.js";

const WOK_BLOCK_ID = "chinesedelight:wok_block";
const SPATULA_ID = "chinesedelight:iron_spatula";
const WOK_STATE_PROP = "chinesedelight:wok_state";
const MAX_WOK_SLOTS = 6;
const BOTTLE_SEASONINGS = new Set(["chinesedelight:soy_sauce", "chinesedelight:chili_oil_sauce", "chinesedelight:soy_milk"]);

/** 防止单次右键重复触发的冷却表 */
const lastInteractTick = new Map();

function defaultWokState() {
    return { items: [], stirs: 0, readyId: null, readyCount: 0, readyContainer: null, readyLabel: "" };
}

function ingredientMatches(itemId, req) {
    if (!req.startsWith("#")) return itemId === req;
    const group = WOK_INGREDIENT_GROUPS[req.slice(1)];
    return Array.isArray(group) && group.includes(itemId);
}

/** 精确多重集匹配（顺序无关，支持分组通配） */
function matchWokRecipe(items) {
    for (const recipe of WOK_RECIPES) {
        if (recipe.ingredients.length !== items.length) continue;
        const pool = [...items];
        let ok = true;
        for (const req of recipe.ingredients) {
            const idx = pool.findIndex((it) => ingredientMatches(it, req));
            if (idx === -1) {
                ok = false;
                break;
            }
            pool.splice(idx, 1);
        }
        if (ok) return recipe;
    }
    return null;
}

function setWokVisualState(block, targetState) {
    try {
        const target = typeof targetState === "boolean" ? (targetState ? "cooking" : "empty") : targetState;
        if (block.permutation.getState(WOK_STATE_PROP) !== target) {
            block.setPermutation(block.permutation.withState(WOK_STATE_PROP, target));
        }
    } catch {
        // 忽略方块状态切换异常
    }
}

/** 触发铁锅颠勺短时位移动画与锅气火焰粒子（零实体开销） */
function playWokTossFeedback(block, stirStep) {
    const dim = block.dimension;
    const loc = { x: block.location.x, y: block.location.y, z: block.location.z };
    setWokVisualState(block, "tossing");
    playBlockSound(block, "random.fizz", 1.0 + stirStep * 0.15);
    playBlockSound(block, "use.copper", 1.3 + stirStep * 0.08);
    spawnBlockParticle(block, "minecraft:basic_smoke_particle", 0.6);
    spawnBlockParticle(block, "minecraft:basic_flame_particle", 0.5);
    try {
        const c = block.center();
        dim.spawnParticle("minecraft:basic_flame_particle", { x: c.x + 0.18, y: loc.y + 0.52, z: c.z - 0.14 });
        dim.spawnParticle("minecraft:basic_smoke_particle", { x: c.x - 0.16, y: loc.y + 0.68, z: c.z + 0.16 });
    } catch {
        // 忽略粒子异常
    }
    system.runTimeout(() => {
        try {
            const cur = dim.getBlock(loc);
            if (!cur || cur.typeId !== WOK_BLOCK_ID) return;
            if (cur.permutation.getState(WOK_STATE_PROP) === "tossing") {
                setWokVisualState(cur, "cooking");
            }
        } catch {
            // 忽略区块卸载异常
        }
    }, 4);
}

function handleWokInteract(event) {
    const block = event.block;
    const player = event.player;
    if (!block || !player || block.typeId !== WOK_BLOCK_ID) return;

    const now = system.currentTick;
    const cdKey = `${player.id}|${block.location.x},${block.location.y},${block.location.z}`;
    if ((lastInteractTick.get(cdKey) ?? -10) + 4 > now) return;
    lastInteractTick.set(cdKey, now);

    const stateKey = makeBlockKey("wok", block);
    const state = loadBlockState(stateKey, defaultWokState);
    const heldId = event.itemStack?.typeId ?? null;

    // 1. 成品已就绪：出锅
    if (state.readyId) {
        if (state.readyContainer && heldId !== state.readyContainer) {
            showActionBar(player, `§6${state.readyLabel} 已炒好，请持碗出锅`);
            return;
        }
        if (state.readyContainer) consumeMainhand(player);
        giveOrDropItem(player, state.readyId, state.readyCount || 1);
        deleteBlockState(stateKey);
        setWokVisualState(block, false);
        playBlockSound(block, "random.pop", 1.1);
        showActionBar(player, `§a已出锅：${state.readyLabel}`);
        return;
    }

    // 2. 潜行空手：取出锅内全部原料
    if (player.isSneaking && !heldId) {
        if (state.items.length === 0) {
            showActionBar(player, "§7铁炒锅为空");
            return;
        }
        for (const itemId of state.items) {
            giveOrDropItem(player, itemId, 1);
        }
        deleteBlockState(stateKey);
        setWokVisualState(block, false);
        playBlockSound(block, "random.pop", 0.9);
        showActionBar(player, "§e已清空锅内食材");
        return;
    }

    // 3. 持铁锅铲翻炒
    if (heldId === SPATULA_ID) {
        if (state.items.length === 0) {
            showActionBar(player, "§7锅里还没有食材");
            return;
        }
        if (!hasHeatSourceBelow(block)) {
            showActionBar(player, "§c锅底没有热源，无法爆炒");
            return;
        }
        const recipe = matchWokRecipe(state.items);
        if (!recipe) {
            showActionBar(player, `§e当前 ${state.items.length} 种食材未匹配炒锅菜谱（可潜行空手取出）`);
            return;
        }
        state.stirs = (state.stirs || 0) + 1;
        playWokTossFeedback(block, state.stirs);

        if (state.stirs >= recipe.stirCount) {
            const bottleCount = (state.items || []).filter(id => BOTTLE_SEASONINGS.has(id)).length;
            if (bottleCount > 0) giveOrDropItem(player, "minecraft:glass_bottle", bottleCount);
            state.items = [];
            state.stirs = 0;
            state.readyId = recipe.id;
            state.readyCount = recipe.count;
            state.readyContainer = recipe.container;
            state.readyLabel = recipe.label;
            saveBlockState(stateKey, state);
            spawnBlockParticle(block, "minecraft:campfire_smoke_particle", 0.75);
            showActionBar(player, `§a颠勺爆炒完成！${recipe.label}（${recipe.container ? "持碗出锅" : "空手出锅"}）`);
        } else {
            saveBlockState(stateKey, state);
            showActionBar(player, `§6颠勺翻炒中（${state.stirs}/${recipe.stirCount}）· ${recipe.label}`);
        }
        return;
    }

    // 4. 投料（无 GUI）
    if (!heldId) {
        if (state.items.length === 0) {
            showActionBar(player, "§7手持食材右键下锅，再用铁锅铲翻炒");
        } else {
            const matched = matchWokRecipe(state.items);
            const hint = matched ? `可爆炒：${matched.label}（需锅铲翻炒 ${matched.stirCount} 次）` : "继续加料或潜行空手清空";
            showActionBar(player, `§e锅内 ${state.items.length}/${MAX_WOK_SLOTS} 料 · ${hint}`);
        }
        return;
    }

    if (heldId === "minecraft:bowl") {
        showActionBar(player, "§7请先用铁锅铲将食材翻炒熟后再盛出");
        return;
    }

    if (state.items.length >= MAX_WOK_SLOTS) {
        showActionBar(player, "§c铁炒锅已满（最多 6 份食材）");
        return;
    }

    state.items.push(heldId);
    state.stirs = 0;
    const returnContainer = heldId === "minecraft:honey_bottle" || heldId === "chinesedelight:soy_sauce" || heldId === "chinesedelight:chili_oil_sauce"
        ? "minecraft:glass_bottle"
        : null;
    consumeMainhand(player, returnContainer);
    saveBlockState(stateKey, state);
    setWokVisualState(block, true);
    playBlockSound(block, "item.book.page_turn", 1.2);
    const matched = matchWokRecipe(state.items);
    if (matched) {
        showActionBar(player, `§a已下锅（${state.items.length}/${MAX_WOK_SLOTS}）· 已凑齐 ${matched.label}，请用铁锅铲翻炒`);
    } else {
        showActionBar(player, `§e已下锅（${state.items.length}/${MAX_WOK_SLOTS}）`);
    }
}

function handleWokBreak(event) {
    const perm = event.brokenBlockPermutation;
    if (!perm || perm.type.id !== WOK_BLOCK_ID) return;
    const block = event.block;
    const stateKey = makeBlockKey("wok", block);
    const state = loadBlockState(stateKey, defaultWokState);
    const dropLoc = block.center();
    if (state.readyId) {
        try {
            block.dimension.spawnItem(new ItemStack(state.readyId, state.readyCount || 1), dropLoc);
        } catch {
            // 忽略掉落异常
        }
    } else if (Array.isArray(state.items)) {
        for (const itemId of state.items) {
            try {
                block.dimension.spawnItem(new ItemStack(itemId, 1), dropLoc);
            } catch {
                // 忽略掉落异常
            }
        }
    }
    deleteBlockState(stateKey);
}

/** 初始化中式铁炒锅交互系统 */
export function initWokSystem() {
    world.afterEvents.playerInteractWithBlock.subscribe((ev) => {
        try {
            handleWokInteract(ev);
        } catch (err) {
            console.warn(`[ChineseDelight] wok interact error: ${err}`);
        }
    });
    world.afterEvents.playerBreakBlock.subscribe((ev) => {
        try {
            handleWokBreak(ev);
        } catch (err) {
            console.warn(`[ChineseDelight] wok break error: ${err}`);
        }
    });
}
