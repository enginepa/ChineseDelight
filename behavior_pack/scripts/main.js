import { registerAllRecipes } from "./register/recipeRegister.js";
import { initPeanutDrops } from "./systems/peanutDrops.js";
import { initBuffEngine } from "./systems/buffEngine.js";

registerAllRecipes();
initPeanutDrops();
initBuffEngine();
