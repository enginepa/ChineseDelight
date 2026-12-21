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

/** 月饼礼盒交互：先掀盖再食用/切取，吃完最后一块后保留空盒（破坏空盒返还 3 张纸） */
world.beforeEvents.playerInteractWithBlock.subscribe((event) => {
    try {
        const block = event.block;
        const player = event.player;
        if (!block || !player || !event.isFirstEvent) return;
        if (block.typeId !== "chinesedelight:mooncake_box_block") return;

        const lidOpen = block.permutation.getState("chinesedelight:lid_open");
        const stage = block.permutation.getState("farmersdelight:food_block_stage");
        const dim = block.dimension;
        const loc = { x: block.location.x, y: block.location.y, z: block.location.z };

        // 1. 盖子未掀开：仅掀开盖子，不吃掉月饼
        if (!lidOpen) {
            event.cancel = true;
            system.run(() => {
                try {
                    const target = dim.getBlock(loc);
                    if (!target || target.typeId !== "chinesedelight:mooncake_box_block") return;
                    target.setPermutation(target.permutation.withState("chinesedelight:lid_open", true));
                    try { dim.playSound("dig.cloth", loc); } catch {}
                } catch {}
            });
            return;
        }

        // 2. 空盒阶段：拦截继续食用，保持空盒在桌上（破坏掉落 3 张纸）
        if (typeof stage === "number" && stage >= 4) {
            event.cancel = true;
            return;
        }

        // 3. 最后一块月饼（stage === 3）：切取/取走后切到空盒阶段（stage = 4）而非直接消失
        if (stage === 3) {
            event.cancel = true;
            const held = event.itemStack;
            const isKnife = Boolean(held && held.hasTag && held.hasTag("farmersdelight:is_knife"));
            system.run(() => {
                try {
                    const target = dim.getBlock(loc);
                    if (!target || target.typeId !== "chinesedelight:mooncake_box_block") return;
                    target.setPermutation(target.permutation.withState("farmersdelight:food_block_stage", 4));
                    if (isKnife) {
                        dim.spawnItem(new ItemStack("chinesedelight:mooncake_sweet", 1), {
                            x: loc.x + 0.5,
                            y: loc.y + 0.35,
                            z: loc.z + 0.5
                        });
                        try { dim.playSound("dig.cloth", loc); } catch {}
                    } else {
                        const hunger = player.getComponent("minecraft:player.hunger");
                        if (hunger && typeof hunger.setCurrentValue === "function") {
                            hunger.setCurrentValue(Math.min(hunger.effectiveMax ?? 20, hunger.currentValue + 6));
                        }
                        try { player.addEffect("saturation", 40, { amplifier: 0, showParticles: false }); } catch {}
                        try { dim.playSound("random.eat", player.location, { volume: 0.9, pitch: 1.0 }); } catch {}
                    }
                } catch {}
            });
        }
    } catch {}
});
