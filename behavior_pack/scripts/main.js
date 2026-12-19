import { registerAllRecipes } from "./register/recipeRegister.js";
import { initPeanutDrops } from "./systems/peanutDrops.js";
import { initBuffEngine } from "./systems/buffEngine.js";
import { initTableDisplay } from "./systems/tableDisplay.js";

registerAllRecipes();
initPeanutDrops();
initBuffEngine();
initTableDisplay();
