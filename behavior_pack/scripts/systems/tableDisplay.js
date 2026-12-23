import {
    BlockPermutation,
    Direction,
    EquipmentSlot,
    GameMode,
    ItemStack,
    system,
    world
} from "@minecraft/server";
import { PLATED_DISH_BLOCK_BY_ITEM, PLATED_DISH_ITEM_BY_BLOCK } from "../data/platedDishes.js";
import { createCooldownMap, pruneCooldownMap } from "./cookwareUtils.js";

/** 朝向状态名 */
const CARDINAL_STATE = "minecraft:cardinal_direction";
/** 摆桌音效 ID */
const PLACE_SOUND_ID = "use.wood";
/** 水平四朝向（与 PlaceFood.js 一致） */
const CARDINAL_DIRECTIONS = ["south", "west", "north", "east"];
/** 允许直接替换摆放的草/雪/菌根方块 */
export const REPLACEABLE_BLOCKS = new Set([
    "minecraft:short_grass",
    "minecraft:short_dry_grass",
    "minecraft:tall_grass",
    "minecraft:tall_dry_grass",
    "minecraft:fern",
    "minecraft:large_fern",
    "minecraft:deadbush",
    "minecraft:snow_layer",
    "minecraft:nether_sprouts",
    "minecraft:crimson_roots",
    "minecraft:warped_roots"
]);
/** 潜行摆盘后 2 tick 防误食锁（统一受 playerLeave 与 TTL 管理） */
const foodPlacedTicks = createCooldownMap();

/** 判断目标格是否可被摆盘替换（空气或草/雪等可替换植被） */
export function isReplaceableBlock(block) {
    if (!block) return false;
    return block.isAir || REPLACEABLE_BLOCKS.has(block.typeId);
}

/** 安全判断玩家是否处于创造模式（读取失败时按非创造处理，避免刷物品） */
function isCreativePlayer(player) {
    try {
        return player.getGameMode() === GameMode.Creative;
    } catch {
        return false;
    }
}

/** 依据玩家水平朝向角推导方块四朝向，保证摆桌菜品朝向稳定可预期 */
function readCardinalFacing(player) {
    try {
        const yRot = ((player.getRotation().y % 360) + 360) % 360;
        return CARDINAL_DIRECTIONS[Math.floor(((yRot + 45) % 360) / 90)] ?? "north";
    } catch {
        return "north";
    }
}

/** 扣除主手 1 个摆桌菜品（仅在主手仍是同一菜品时生效） */
function consumeHeldDish(player, dishId) {
    try {
        const equippable = player.getComponent("minecraft:equippable");
        if (!equippable) return;
        const held = equippable.getEquipment(EquipmentSlot.Mainhand);
        if (!held || held.typeId !== dishId) return;
        if (held.amount > 1) {
            held.amount -= 1;
            equippable.setEquipment(EquipmentSlot.Mainhand, held);
        } else {
            equippable.setEquipment(EquipmentSlot.Mainhand, undefined);
        }
    } catch (err) {
        console.warn(`[ChineseDelight] failed to consume plated dish: ${err}`);
    }
}

/** 播放摆桌音效 */
function playPlaceSound(dimension, location) {
    try {
        dimension.playSound(PLACE_SOUND_ID, location);
    } catch {
        // 忽略音效播放异常
    }
}

/** 潜行右键已摆桌菜品时收纳为掉落物，实现无损收盘 */
export function handlePlatedDishPickup(event) {
    const player = event?.player;
    if (!player || !player.isSneaking) return;
    if (event.itemStack !== undefined) return;

    const block = event.block;
    if (!block) return;

    const itemId = PLATED_DISH_ITEM_BY_BLOCK[block.typeId];
    if (typeof itemId !== "string") return;

    const dimension = block.dimension;
    const dropLocation = {
        x: block.location.x + 0.5,
        y: block.location.y + 0.25,
        z: block.location.z + 0.5
    };

    block.setType("minecraft:air");
    dimension.spawnItem(new ItemStack(itemId, 1), dropLocation);
}

/** 潜行右键方块顶面或草/雪等可替换方块时，把碗盘硬菜摆成装饰方块 */
function handlePlatedDishPlacement(event) {
    const player = event?.player;
    if (!player || !event.isFirstEvent || !player.isSneaking) return;

    const dishId = event.itemStack?.typeId;
    if (typeof dishId !== "string") return;
    const targetBlockId = PLATED_DISH_BLOCK_BY_ITEM[dishId];
    if (typeof targetBlockId !== "string") return;

    const block = event.block;
    if (!block || block.typeId === "farmersdelight:cutting_board") return;

    const dimension = block.dimension;
    let targetLocation;
    let targetBlock;

    if (isReplaceableBlock(block)) {
        targetBlock = block;
        targetLocation = { x: block.location.x, y: block.location.y, z: block.location.z };
    } else {
        if (event.blockFace !== Direction.Up) return;
        targetLocation = { x: block.location.x, y: block.location.y + 1, z: block.location.z };
        targetBlock = dimension.getBlock(targetLocation);
    }

    if (!targetBlock || !isReplaceableBlock(targetBlock)) return;

    const belowBlock = dimension.getBlock({
        x: targetLocation.x,
        y: targetLocation.y - 1,
        z: targetLocation.z
    });
    if (!belowBlock || belowBlock.isAir || isReplaceableBlock(belowBlock) || belowBlock.typeId === "farmersdelight:cutting_board") {
        return;
    }

    const facing = readCardinalFacing(player);
    pruneCooldownMap(foodPlacedTicks, system.currentTick, 40);
    foodPlacedTicks.set(player.id, system.currentTick);
    event.cancel = true;

    system.run(() => {
        try {
            if (!player.isValid) return;
            const target = dimension.getBlock(targetLocation);
            if (!target || !isReplaceableBlock(target)) return;

            const permutation = BlockPermutation.resolve(targetBlockId, {
                [CARDINAL_STATE]: facing
            });
            target.setPermutation(permutation);

            if (!isCreativePlayer(player)) {
                consumeHeldDish(player, dishId);
            }
            playPlaceSound(dimension, targetLocation);
        } catch (err) {
            console.warn(`[ChineseDelight] failed to place plated dish: ${err}`);
        }
    });
}

/** 潜行摆盘后 2 tick 内拦截同物品食用，避免摆盘瞬间误食 */
function handlePlacedDishEatGuard(event) {
    const player = event?.source;
    const dishId = event?.itemStack?.typeId;
    if (!player || typeof dishId !== "string" || !PLATED_DISH_BLOCK_BY_ITEM[dishId]) return;
    const placedTick = foodPlacedTicks.get(player.id);
    if (placedTick === undefined) return;
    if (system.currentTick - placedTick <= 2) {
        event.cancel = true;
        return;
    }
    foodPlacedTicks.delete(player.id);
}

/**
 * 初始化潜行右键摆桌 / 收盘装饰系统。
 */
export function initTableDisplay() {
    world.beforeEvents.playerInteractWithBlock.subscribe((event) => {
        try {
            handlePlatedDishPlacement(event);
        } catch (err) {
            console.warn(`[ChineseDelight] plated dish placement error: ${err}`);
        }
    });

    world.beforeEvents.itemUse.subscribe((event) => {
        try {
            handlePlacedDishEatGuard(event);
        } catch (err) {
            console.warn(`[ChineseDelight] plated dish eat guard error: ${err}`);
        }
    });

    world.afterEvents.playerInteractWithBlock.subscribe((event) => {
        try {
            handlePlatedDishPickup(event);
        } catch (err) {
            console.warn(`[ChineseDelight] plated dish pickup error: ${err}`);
        }
    });
}
