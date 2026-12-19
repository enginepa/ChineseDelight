import {
    BlockPermutation,
    Direction,
    EquipmentSlot,
    GameMode,
    ItemStack,
    system,
    world
} from "@minecraft/server";
import { PLATED_DISH_INDEX_BY_ID, PLATED_DISH_VARIANTS } from "../data/platedDishes.js";

/** 通用摆桌装饰方块 ID */
const DISPLAY_BLOCK_ID = "chinesedelight:plated_dish_display";
/** 菜品变体状态名 */
const DISH_VARIANT_STATE = "chinesedelight:dish_variant";
/** 朝向状态名 */
const CARDINAL_STATE = "minecraft:cardinal_direction";
/** 摆桌音效 ID */
const PLACE_SOUND_ID = "use.wood";
/** 无视线向量时的兜底朝向 */
const DEFAULT_FACING = "north";

/** 安全判断玩家是否处于创造模式（读取失败时按非创造处理，避免刷物品） */
function isCreativePlayer(player) {
    try {
        return player.getGameMode() === GameMode.Creative;
    } catch {
        return false;
    }
}

/** 依据玩家视线方向推导方块四朝向，保证摆桌菜品朝向稳定可预期 */
function readCardinalFacing(player) {
    try {
        const view = player.getViewDirection();
        if (!view) return DEFAULT_FACING;
        const absX = Math.abs(view.x);
        const absZ = Math.abs(view.z);
        if (absX >= absZ) return view.x >= 0 ? "east" : "west";
        return view.z >= 0 ? "south" : "north";
    } catch {
        return DEFAULT_FACING;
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

/** 读取方块上方一格（安全返回 undefined） */
function readBlockAbove(block) {
    try {
        return block.dimension.getBlock({
            x: block.location.x,
            y: block.location.y + 1,
            z: block.location.z
        });
    } catch {
        return undefined;
    }
}

/** 潜行右键已摆桌菜品时收纳为掉落物，实现无损收盘 */
export function handlePlatedDishPickup(event) {
    const player = event?.player;
    if (!player || !player.isSneaking) return;
    if (event.itemStack !== undefined) return;

    const block = event.block;
    if (!block || block.typeId !== DISPLAY_BLOCK_ID) return;

    const variant = block.permutation.getState(DISH_VARIANT_STATE);
    const itemId = PLATED_DISH_VARIANTS[variant];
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

/** 潜行右键方块顶面时把碗盘硬菜摆成装饰方块 */
function handlePlatedDishPlacement(event) {
    const player = event?.player;
    if (!player || !player.isSneaking) return;
    if (event.blockFace !== Direction.Up) return;

    const dishId = event.itemStack?.typeId;
    if (typeof dishId !== "string") return;
    const variantIndex = PLATED_DISH_INDEX_BY_ID[dishId];
    if (typeof variantIndex !== "number") return;

    const block = event.block;
    if (!block) return;
    const above = readBlockAbove(block);
    if (!above || above.typeId !== "minecraft:air") return;

    const dimension = above.dimension;
    const targetLocation = {
        x: above.location.x,
        y: above.location.y,
        z: above.location.z
    };

    event.cancel = true;

    system.run(() => {
        try {
            const target = dimension.getBlock(targetLocation);
            if (!target || target.typeId !== "minecraft:air") return;

            const permutation = BlockPermutation.resolve(DISPLAY_BLOCK_ID, {
                [DISH_VARIANT_STATE]: variantIndex,
                [CARDINAL_STATE]: readCardinalFacing(player)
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

    world.afterEvents.playerInteractWithBlock.subscribe((event) => {
        try {
            handlePlatedDishPickup(event);
        } catch (err) {
            console.warn(`[ChineseDelight] plated dish pickup error: ${err}`);
        }
    });
}
