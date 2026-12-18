/**
 * 中式乐事厨锅配方表（纯数据模块，不依赖运行时 API）。
 * 注意：农夫乐事主包字段名固定为 identifer（缺少第二个 i）。
 */
export const cookingPotRecipes = [
    {
        identifer: "chinesedelight:soy_milk",
        type: "farmersdelight:cooking",
        tags: ["cooking_pot"],
        ingredients: [
            { item: "chinesedelight:soybean" },
            { item: "chinesedelight:soybean" },
            { item: "minecraft:sugar" }
        ],
        container: { item: "minecraft:glass_bottle" },
        result: { item: "chinesedelight:soy_milk", count: 1, amount: 1 },
        time: 160,
        experience: 0.5
    },
    {
        identifer: "chinesedelight:tofu",
        type: "farmersdelight:cooking",
        tags: ["cooking_pot"],
        ingredients: [
            { item: "chinesedelight:soy_milk" },
            { item: "chinesedelight:soy_milk" }
        ],
        result: { item: "chinesedelight:tofu", count: 2, amount: 2 },
        time: 160,
        experience: 0.5
    },
    {
        identifer: "chinesedelight:soy_sauce",
        type: "farmersdelight:cooking",
        tags: ["cooking_pot"],
        ingredients: [
            { item: "chinesedelight:soybean" },
            { item: "chinesedelight:soybean" },
            { item: "minecraft:wheat" },
            { item: "minecraft:sugar" }
        ],
        container: { item: "minecraft:glass_bottle" },
        result: { item: "chinesedelight:soy_sauce", count: 2, amount: 2 },
        time: 200,
        experience: 0.8
    },
    {
        identifer: "chinesedelight:chili_oil_sauce",
        type: "farmersdelight:cooking",
        tags: ["cooking_pot"],
        ingredients: [
            { item: "chinesedelight:chili_pepper" },
            { item: "chinesedelight:chili_pepper" },
            { item: "chinesedelight:chili_pepper" },
            { item: "chinesedelight:scallion" },
            { item: "chinesedelight:peanut" }
        ],
        container: { item: "minecraft:glass_bottle" },
        result: { item: "chinesedelight:chili_oil_sauce", count: 2, amount: 2 },
        time: 200,
        experience: 1.0
    },
    {
        identifer: "chinesedelight:red_sour_soup_base",
        type: "farmersdelight:cooking",
        tags: ["cooking_pot"],
        ingredients: [
            { tag: "farmersdelight:is_tomato" },
            { tag: "farmersdelight:is_tomato" },
            { item: "chinesedelight:chili_pepper" },
            { item: "chinesedelight:chili_pepper" },
            { item: "chinesedelight:scallion" }
        ],
        container: { item: "minecraft:bowl" },
        result: { item: "chinesedelight:red_sour_soup_base", count: 2, amount: 2 },
        time: 200,
        experience: 1.0
    },
    {
        identifer: "chinesedelight:white_porridge",
        type: "farmersdelight:cooking",
        tags: ["cooking_pot"],
        ingredients: [
            { tag: "farmersdelight:is_rice" },
            { tag: "farmersdelight:is_rice" }
        ],
        container: { item: "minecraft:bowl" },
        result: { item: "chinesedelight:white_porridge", count: 1, amount: 1 },
        time: 160,
        experience: 0.5
    },
    {
        identifer: "chinesedelight:century_egg_pork_porridge",
        type: "farmersdelight:cooking",
        tags: ["cooking_pot"],
        ingredients: [
            { tag: "farmersdelight:is_rice" },
            { tag: "farmersdelight:is_raw_porkchop" },
            { item: "minecraft:egg" },
            { item: "chinesedelight:scallion" }
        ],
        container: { item: "minecraft:bowl" },
        result: { item: "chinesedelight:century_egg_pork_porridge", count: 1, amount: 1 },
        time: 200,
        experience: 1.0
    },
    {
        identifer: "chinesedelight:tingzai_porridge",
        type: "farmersdelight:cooking",
        tags: ["cooking_pot"],
        ingredients: [
            { tag: "farmersdelight:is_rice" },
            { item: "chinesedelight:raw_fish_slice" },
            { item: "chinesedelight:peanut" },
            { item: "chinesedelight:scallion" },
            { item: "minecraft:egg" }
        ],
        container: { item: "minecraft:bowl" },
        result: { item: "chinesedelight:tingzai_porridge", count: 1, amount: 1 },
        time: 200,
        experience: 1.2
    },
    {
        identifer: "chinesedelight:chaoshan_seafood_porridge_block",
        type: "farmersdelight:cooking",
        tags: ["cooking_pot"],
        ingredients: [
            { tag: "farmersdelight:is_rice" },
            { tag: "farmersdelight:is_rice" },
            { item: "chinesedelight:raw_fish_slice" },
            { item: "minecraft:cod" },
            { item: "minecraft:salmon" },
            { item: "chinesedelight:scallion" }
        ],
        container: { item: "chinesedelight:clay_pot" },
        result: { item: "chinesedelight:chaoshan_seafood_porridge_block", count: 1, amount: 1 },
        time: 260,
        experience: 2.0
    },
    {
        identifer: "chinesedelight:laba_porridge",
        type: "farmersdelight:cooking",
        tags: ["cooking_pot"],
        ingredients: [
            { tag: "farmersdelight:is_rice" },
            { item: "chinesedelight:red_bean" },
            { item: "chinesedelight:soybean" },
            { item: "chinesedelight:peanut" },
            { item: "minecraft:sugar" }
        ],
        container: { item: "minecraft:bowl" },
        result: { item: "chinesedelight:laba_porridge", count: 1, amount: 1 },
        time: 200,
        experience: 1.2
    },
    {
        identifer: "chinesedelight:osmanthus_red_bean_porridge",
        type: "farmersdelight:cooking",
        tags: ["cooking_pot"],
        ingredients: [
            { tag: "farmersdelight:is_rice" },
            { item: "chinesedelight:red_bean" },
            { item: "chinesedelight:red_bean" },
            { item: "minecraft:sugar" },
            { item: "minecraft:dandelion" }
        ],
        container: { item: "minecraft:bowl" },
        result: { item: "chinesedelight:osmanthus_red_bean_porridge", count: 1, amount: 1 },
        time: 200,
        experience: 1.0
    },
    {
        identifer: "chinesedelight:meiling_porridge",
        type: "farmersdelight:cooking",
        tags: ["cooking_pot"],
        ingredients: [
            { tag: "farmersdelight:is_rice" },
            { item: "chinesedelight:soy_milk" },
            { item: "minecraft:potato" },
            { item: "minecraft:sugar" }
        ],
        container: { item: "minecraft:bowl" },
        result: { item: "chinesedelight:meiling_porridge", count: 1, amount: 1 },
        time: 200,
        experience: 1.0
    }
];
