import { EquipmentSlot, system } from "@minecraft/server";
import { registerAllRecipes } from "./register/recipeRegister.js";
import { initPeanutDrops } from "./systems/peanutDrops.js";
import { initBuffEngine } from "./systems/buffEngine.js";
import { handlePlatedDishPickup, initTableDisplay } from "./systems/tableDisplay.js";
import { initWokSystem } from "./systems/wokSystem.js";
import { handleSteamerInteract, initSteamerSystem } from "./systems/steamerSystem.js";
import { initHotpotSystem } from "./systems/hotpotSystem.js";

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
                if (block.typeId === "chinesedelight:plated_dish_display") {
                    handlePlatedDishPickup(synthetic);
                } else if (block.typeId === "chinesedelight:bamboo_steamer") {
                    handleSteamerInteract(synthetic);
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
