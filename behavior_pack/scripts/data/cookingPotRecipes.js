/**
 * 厨锅配方列表（通过 scriptevent farmersdelight:cooking_pot_recipe 注册）
 *
 * 注意：
 * - 字段名必须使用主包既有的 `identifer`（少第二个 i），切勿写成 `identifier`
 * - 务必包含 `tags: ["cooking_pot"]` 与 `type: "farmersdelight:cooking"`
 * - result / container / ingredients 中引用的物品必须真实存在，否则主包 CookingPotRecipe 抛错会触发 `/reload`
 * - 多份产出时同时填写 `result.count` 与 `result.amount`
 *
 * 示例：
 * {
 *   identifer: "chinesedelight:example_soup",
 *   type: "farmersdelight:cooking",
 *   tags: ["cooking_pot"],
 *   priority: 0,
 *   time: 200,
 *   experience: 1.0,
 *   container: { item: "minecraft:bowl" },
 *   ingredients: [
 *     { item: "minecraft:porkchop" },
 *     [{ tag: "farmersdelight:is_cabbage" }, { item: "minecraft:carrot" }]
 *   ],
 *   result: { item: "chinesedelight:example_soup", count: 1, amount: 1 }
 * }
 */
export const cookingPotRecipes = [];
