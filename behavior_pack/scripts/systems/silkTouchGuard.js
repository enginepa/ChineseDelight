import { ItemStack, system, world } from "@minecraft/server";
import { PLATED_DISH_ITEM_BY_BLOCK } from "../data/platedDishes.js";
import {
    DIP_BLOCK_TO_META,
    DIP_MAX_USES,
    SHABU_PLATE_BLOCK,
    SHABU_PLATE_MEATS
} from "./chopsticksSystem.js";
import {
    deleteBlockState,
    isCreative,
    loadBlockState,
    makeBlockKey
} from "./cookwareUtils.js";

const MOONCAKE_BOX_BLOCK_ID = "chinesedelight:mooncake_box_block";

const CROP_BLOCK_IDS = new Set([
    "chinesedelight:chili_crop",
    "chinesedelight:peanut_crop",
    "chinesedelight:red_bean_crop",
    "chinesedelight:scallion_crop",
    "chinesedelight:soybean_crop"
]);

function hasSilkTouch(itemStack) {
    try {
        return Boolean(itemStack?.getComponent("minecraft:enchantable")?.hasEnchantment("silk_touch"));
    } catch {
        return false;
    }
}

/**
 * 统一拦截精准采集挖掘技术方块与作物时的原版方块本体掉落：
 * 1. 摆桌硬菜（plated_dish_display）→ 精准返还对应 dish_variant 菜品；
 * 2. 桌面生肉盘（shabu_plate_block）→ 仅返还剩余生肉片，杜绝本体泄漏与双掉落；
 * 3. 桌面蘸料碟（dipping_bowl_*_block）→ 仅返还完整蘸料碟或空碗，杜绝本体泄漏与双掉落；
 * 4. 月饼礼盒（mooncake_box_block，未动过且非刀具）→ 返还礼盒本体，防止被农夫乐事 pastry 逻辑吞成空掉落；
 * 5. 五种中式作物（*_crop）→ 走正常掉落表返还种子/作物，防止掉落技术方块本体。
 */
function handleSilkTouchBreak(event) {
    const player = event?.player;
    const block = event?.block;
    const stack = event?.itemStack;
    if (!player || !block || !stack) return;
    if (isCreative(player)) return;
    if (!hasSilkTouch(stack)) return;

    const typeId = block.typeId;
    const dim = block.dimension;
    const dropLoc = {
        x: block.location.x + 0.5,
        y: block.location.y + 0.25,
        z: block.location.z + 0.5
    };

    // 1. 摆桌菜品装饰方块
    const dishId = PLATED_DISH_ITEM_BY_BLOCK[typeId];
    if (typeof dishId === "string") {
        event.cancel = true;
        system.run(() => {
            try {
                if (!block.isValid || block.typeId !== typeId) return;
                block.setType("minecraft:air");
                dim.spawnItem(new ItemStack(dishId, 1), dropLoc);
            } catch (err) {
                console.warn(`[ChineseDelight] silk touch plated dish break failed: ${err}`);
            }
        });
        return;
    }

    // 2. 桌面生肉盘方块
    if (typeId === SHABU_PLATE_BLOCK) {
        const permMeatType = block.permutation.getState("chinesedelight:meat_type") ?? 0;
        const stateKey = makeBlockKey("shabu_plate", block);
        event.cancel = true;
        system.run(() => {
            try {
                if (!block.isValid || block.typeId !== SHABU_PLATE_BLOCK) return;
                const state = loadBlockState(stateKey, () => ({ meatType: permMeatType, count: 1 }));
                const meatInfo = SHABU_PLATE_MEATS[state.meatType] ?? SHABU_PLATE_MEATS[0];
                const count = Math.max(1, Number(state.count) || 1);
                deleteBlockState(stateKey);
                block.setType("minecraft:air");
                dim.spawnItem(new ItemStack(meatInfo.itemId, count), dropLoc);
            } catch (err) {
                console.warn(`[ChineseDelight] silk touch shabu plate break failed: ${err}`);
            }
        });
        return;
    }

    // 3. 桌面蘸料碟方块
    const dipMeta = DIP_BLOCK_TO_META.get(typeId);
    if (dipMeta) {
        const stateKey = makeBlockKey("dip_bowl", block);
        event.cancel = true;
        system.run(() => {
            try {
                if (!block.isValid || block.typeId !== typeId) return;
                const state = loadBlockState(stateKey, () => ({ usesLeft: DIP_MAX_USES }));
                const usesLeft = Number(state.usesLeft) || 0;
                deleteBlockState(stateKey);
                block.setType("minecraft:air");
                const dropId = usesLeft >= DIP_MAX_USES ? dipMeta.itemId : "minecraft:bowl";
                dim.spawnItem(new ItemStack(dropId, 1), dropLoc);
            } catch (err) {
                console.warn(`[ChineseDelight] silk touch dipping bowl break failed: ${err}`);
            }
        });
        return;
    }

    // 4. 月饼礼盒（主动接管全部阶段精准采集，防止落入 FD pastry 逻辑吞成空掉落或双倍掉落）
    if (typeId === MOONCAKE_BOX_BLOCK_ID) {
        const stage = block.permutation.getState("farmersdelight:food_block_stage") ?? 0;
        const isKnife = Boolean(stack.hasTag("farmersdelight:is_knife"));
        if (stage === 0 && !isKnife) {
            event.cancel = true;
            system.run(() => {
                try {
                    if (!block.isValid || block.typeId !== MOONCAKE_BOX_BLOCK_ID) return;
                    block.setType("minecraft:air");
                    dim.spawnItem(new ItemStack(MOONCAKE_BOX_BLOCK_ID, 1), dropLoc);
                } catch (err) {
                    console.warn(`[ChineseDelight] silk touch mooncake box break failed: ${err}`);
                }
            });
        } else if (stage >= 1 && stage <= 3 && !isKnife) {
            const remaining = 4 - stage;
            event.cancel = true;
            system.run(() => {
                try {
                    if (!block.isValid || block.typeId !== MOONCAKE_BOX_BLOCK_ID) return;
                    block.setType("minecraft:air");
                    dim.spawnItem(new ItemStack("chinesedelight:mooncake_sweet", remaining), dropLoc);
                } catch (err) {
                    console.warn(`[ChineseDelight] silk touch mooncake box leftover break failed: ${err}`);
                }
            });
        } else if (stage >= 4) {
            event.cancel = true;
            system.run(() => {
                try {
                    if (!block.isValid || block.typeId !== MOONCAKE_BOX_BLOCK_ID) return;
                    block.setType("minecraft:air");
                    dim.spawnItem(new ItemStack("minecraft:paper", 3), dropLoc);
                } catch (err) {
                    console.warn(`[ChineseDelight] silk touch empty mooncake box break failed: ${err}`);
                }
            });
        }
        return;
    }

    // 5. 五种中式作物方块
    if (CROP_BLOCK_IDS.has(typeId)) {
        const perm = block.permutation;
        event.cancel = true;
        system.run(() => {
            try {
                if (!block.isValid || block.typeId !== typeId) return;
                block.setType("minecraft:air");
                const loots = world.getLootTableManager().generateLootFromBlockPermutation(perm);
                if (loots) {
                    for (const lootStack of loots) {
                        dim.spawnItem(lootStack, dropLoc);
                    }
                }
            } catch (err) {
                console.warn(`[ChineseDelight] silk touch crop break failed: ${err}`);
            }
        });
    }
}

export function initSilkTouchGuard() {
    world.beforeEvents.playerBreakBlock.subscribe((event) => {
        try {
            handleSilkTouchBreak(event);
        } catch (err) {
            console.warn(`[ChineseDelight] silk touch guard error: ${err}`);
        }
    });
}
