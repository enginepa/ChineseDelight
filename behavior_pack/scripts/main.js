import { EquipmentSlot, ItemStack, system, world } from "@minecraft/server";
import { registerAllRecipes } from "./register/recipeRegister.js";
import { applyFoodBuffs, initBuffEngine } from "./systems/buffEngine.js";
import { createCooldownMap, giveOrDropItem, pruneCooldownMap } from "./systems/cookwareUtils.js";
import { FOOD_EFFECTS } from "./data/foodEffects.js";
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

/** 月饼礼盒交互冷却（防止触控长按触发 isFirstEvent=false 绕过拦截或连吃多块） */
const mooncakeInteractCooldown = createCooldownMap();

/** 月饼礼盒交互：先掀盖再食用/切取，吃完最后一块后保留空盒（右键空盒清空并获得 3 张纸） */
world.beforeEvents.playerInteractWithBlock.subscribe((event) => {
    try {
        const block = event.block;
        const player = event.player;
        if (!block || !player) return;
        if (block.typeId !== "chinesedelight:mooncake_box_block") return;

        const lidOpen = block.permutation.getState("chinesedelight:lid_open");
        const stage = block.permutation.getState("farmersdelight:food_block_stage");
        const dim = block.dimension;
        const loc = { x: block.location.x, y: block.location.y, z: block.location.z };
        const now = system.currentTick;
        pruneCooldownMap(mooncakeInteractCooldown, now);
        const cdKey = `${player.id}|${loc.x},${loc.y},${loc.z}`;
        const onCooldown = (mooncakeInteractCooldown.get(cdKey) ?? -20) + 6 > now;

        // 1. 盖子未掀开：无论是否长按（isFirstEvent=false）都必须拦截，避免农夫乐事 pastry 抢跑
        if (!lidOpen) {
            event.cancel = true;
            if (onCooldown) return;
            mooncakeInteractCooldown.set(cdKey, now);
            system.run(() => {
                try {
                    const target = dim.getBlock(loc);
                    if (!target || target.typeId !== "chinesedelight:mooncake_box_block") return;
                    target.setPermutation(target.permutation.withState("chinesedelight:lid_open", true));
                    try { dim.playSound("dig.cloth", loc); } catch (err) { console.warn(`[ChineseDelight] mooncake lid sound failed: ${err}`); }
                } catch (err) {
                    console.warn(`[ChineseDelight] mooncake open lid failed: ${err}`);
                }
            });
            return;
        }

        // 2. 空盒阶段：始终拦截（含触控长按），首次点击直接清空方块并给予/掉落 3 张纸
        if (typeof stage === "number" && stage >= 4) {
            event.cancel = true;
            if (!event.isFirstEvent || onCooldown) return;
            mooncakeInteractCooldown.set(cdKey, now);
            system.run(() => {
                try {
                    const target = dim.getBlock(loc);
                    if (!target || target.typeId !== "chinesedelight:mooncake_box_block") return;
                    const curStage = target.permutation.getState("farmersdelight:food_block_stage");
                    if (typeof curStage !== "number" || curStage < 4) return;
                    target.setType("minecraft:air");
                    if (player.isValid) {
                        giveOrDropItem(player, "minecraft:paper", 3);
                    } else {
                        dim.spawnItem(new ItemStack("minecraft:paper", 3), {
                            x: loc.x + 0.5,
                            y: loc.y + 0.35,
                            z: loc.z + 0.5
                        });
                    }
                    try { dim.playSound("dig.cloth", loc); } catch (err) { console.warn(`[ChineseDelight] mooncake empty sound failed: ${err}`); }
                } catch (err) {
                    console.warn(`[ChineseDelight] mooncake clear empty box failed: ${err}`);
                }
            });
            return;
        }

        // 3. 触控长按去重：冷却期内或长按续帧一律拦截，防止瞬间吃穿整盒并绕过第 3 阶段保护
        if (!event.isFirstEvent || onCooldown) {
            event.cancel = true;
            return;
        }

        // 4. 最后一块月饼（stage === 3）：切取/取走后切到空盒阶段（stage = 4）而非直接消失
        if (stage === 3) {
            event.cancel = true;
            mooncakeInteractCooldown.set(cdKey, now);
            const held = event.itemStack;
            const isKnife = Boolean(held && held.hasTag && held.hasTag("farmersdelight:is_knife"));
            system.run(() => {
                try {
                    if (!player.isValid) return;
                    const target = dim.getBlock(loc);
                    if (!target || target.typeId !== "chinesedelight:mooncake_box_block") return;
                    const curStage = target.permutation.getState("farmersdelight:food_block_stage");
                    if (curStage !== 3) return;
                    target.setPermutation(target.permutation.withState("farmersdelight:food_block_stage", 4));
                    if (isKnife) {
                        dim.spawnItem(new ItemStack("chinesedelight:mooncake_sweet", 1), {
                            x: loc.x + 0.5,
                            y: loc.y + 0.35,
                            z: loc.z + 0.5
                        });
                        try { dim.playSound("dig.cloth", loc); } catch (err) { console.warn(`[ChineseDelight] mooncake cut sound failed: ${err}`); }
                    } else {
                        const hunger = player.getComponent("minecraft:player.hunger");
                        if (hunger && typeof hunger.setCurrentValue === "function") {
                            hunger.setCurrentValue(Math.min(hunger.effectiveMax ?? 20, hunger.currentValue + 6));
                        }
                        applyFoodBuffs(player, FOOD_EFFECTS["chinesedelight:mooncake_sweet"]);
                        try { dim.playSound("random.eat", player.location, { volume: 0.9, pitch: 1.0 }); } catch (err) { console.warn(`[ChineseDelight] mooncake eat sound failed: ${err}`); }
                    }
                } catch (err) {
                    console.warn(`[ChineseDelight] mooncake last slice failed: ${err}`);
                }
            });
            return;
        }

        // 5. stage 0..2 正常交给 farmersdelight:pastry 处理，同时写入冷却防止长按连发
        mooncakeInteractCooldown.set(cdKey, now);
    } catch (err) {
        console.warn(`[ChineseDelight] mooncake interact error: ${err}`);
    }
});
