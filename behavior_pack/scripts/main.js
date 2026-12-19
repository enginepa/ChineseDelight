import { registerAllRecipes } from "./register/recipeRegister.js";
import { initPeanutDrops } from "./systems/peanutDrops.js";
import { initBuffEngine } from "./systems/buffEngine.js";
import { initTableDisplay } from "./systems/tableDisplay.js";
import { initWokSystem } from "./systems/wokSystem.js";
import { initSteamerSystem } from "./systems/steamerSystem.js";
import { initHotpotSystem } from "./systems/hotpotSystem.js";

registerAllRecipes();
initPeanutDrops();
initBuffEngine();
initTableDisplay();
initWokSystem();
initSteamerSystem();
initHotpotSystem();
