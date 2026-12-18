import { system, world } from "@minecraft/server";
import { cookingPotRecipes } from "../data/cookingPotRecipes.js";
import { cuttingBoardRecipes } from "../data/cuttingBoardRecipes.js";
import { cookRecipes } from "../data/cookRecipes.js";

function dispatchRecipes(dimension, eventId, list) {
    for (let i = 0; i < list.length; i++) {
        const recipe = list[i];
        try {
            const payload = JSON.stringify(recipe);
            if (typeof system.sendScriptEvent === "function") {
                system.sendScriptEvent(eventId, payload);
            } else {
                dimension.runCommand(`scriptevent ${eventId} ${payload}`);
            }
        } catch (err) {
            console.warn(`[ChineseDelight] Failed to register ${eventId}[${i}]: ${err}`);
        }
    }
}

export function registerAllRecipes() {
    world.afterEvents.worldLoad.subscribe(() => {
        system.runTimeout(() => {
            const overworld = world.getDimension("overworld");
            dispatchRecipes(overworld, "farmersdelight:cooking_pot_recipe", cookingPotRecipes);
            dispatchRecipes(overworld, "farmersdelight:cutting_board_recipe", cuttingBoardRecipes);
            dispatchRecipes(overworld, "farmersdelight:cook", cookRecipes);
        }, 1);
    });
}
