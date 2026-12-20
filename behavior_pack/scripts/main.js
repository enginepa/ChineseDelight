import { EquipmentSlot, ItemStack, system, world } from "@minecraft/server";
import { registerAllRecipes } from "./register/recipeRegister.js";
import { initPeanutDrops } from "./systems/peanutDrops.js";
import { initBuffEngine } from "./systems/buffEngine.js";
import { PLATED_DISH_ITEM_BY_BLOCK } from "./data/platedDishes.js";
import { handlePlatedDishPickup, initTableDisplay } from "./systems/tableDisplay.js";
import { initWokSystem } from "./systems/wokSystem.js";
import { handleSteamerInteract, handleSteamerPotInteract, initSteamerSystem } from "./systems/steamerSystem.js";
import { initHotpotSystem } from "./systems/hotpotSystem.js";
import { initHearthTableSystem } from "./systems/hearthTableSystem.js";
import { initSeasoningEffectSystem } from "./systems/seasoningEffectSystem.js";
import { initGuideBookSystem } from "./systems/guideBookSystem.js";
import { initSilkTouchGuard } from "./systems/silkTouchGuard.js";
import {
    DIP_BLOCK_TO_META,
    SHABU_PLATE_BLOCK,
    handleDippingBowlInteract,
    handleShabuPlateInteract,
    initChopsticksSystem
} from "./systems/chopsticksSystem.js";

/** 注册自定义交互标记组件，确保厨具与摆桌方块在 1.26+ 可响应空手及手持物品右键交互 */
system.beforeEvents.startup.subscribe(({ blockComponentRegistry }) => {
    blockComponentRegistry.registerCustomComponent("chinesedelight:interact", {
        onPlayerInteract(ev) {
            const player = ev?.player;
            const block = ev?.block;
            if (!player || !block) return;
            const itemStack = player.getComponent("minecraft:equippable")?.getEquipment(EquipmentSlot.Mainhand);
            const synthetic = { block, player, blockFace: ev.face, itemStack };
            try {
                if (PLATED_DISH_ITEM_BY_BLOCK[block.typeId]) {
                    handlePlatedDishPickup(synthetic);
                } else if (block.typeId === "chinesedelight:bamboo_steamer") {
                    handleSteamerInteract(synthetic);
                } else if (block.typeId === "chinesedelight:steamer_pot") {
                    handleSteamerPotInteract(synthetic);
                } else if (block.typeId === SHABU_PLATE_BLOCK) {
                    handleShabuPlateInteract(synthetic);
                } else if (DIP_BLOCK_TO_META.has(block.typeId)) {
                    handleDippingBowlInteract(synthetic);
                }
            } catch (err) {
                console.warn(`[ChineseDelight] custom interact dispatch error: ${err}`);
            }
        }
    });
});

registerAllRecipes();
initPeanutDrops();
initBuffEngine();
initTableDisplay();
initWokSystem();
initSteamerSystem();
initHotpotSystem();
initHearthTableSystem();
initSeasoningEffectSystem();
initChopsticksSystem();
initGuideBookSystem();
initSilkTouchGuard();

/** 月饼礼盒吃完或切完最后一片后返还 1 张纸 */
world.beforeEvents.playerInteractWithBlock.subscribe((event) => {
    try {
        const block = event.block;
        if (!block || block.typeId !== "chinesedelight:mooncake_box_block") return;
        const stage = block.permutation.getState("farmersdelight:food_block_stage");
        if (stage !== 3) return;
        const dim = block.dimension;
        const loc = { x: block.location.x, y: block.location.y, z: block.location.z };
        system.runTimeout(() => {
            try {
                const after = dim.getBlock(loc);
                if (!after || after.typeId === "minecraft:air") {
                    dim.spawnItem(new ItemStack("minecraft:paper", 1), { x: loc.x + 0.5, y: loc.y + 0.25, z: loc.z + 0.5 });
                }
            } catch {}
        }, 1);
    } catch {}
});
