/**
 * 中式铁炒锅无 GUI 爆炒配方表（纯数据模块，不依赖运行时 API）。
 * 规则：锅内放入 2-6 种原料，持铁锅铲翻炒 stirCount 次（2 或 3 次）后出锅。
 * 支持精确物品 ID 或分类通配（raw_pork / raw_chicken / raw_beef / raw_mutton / raw_fish / rice）。
 */
export const WOK_INGREDIENT_GROUPS = {
    raw_pork: ["minecraft:porkchop", "farmersdelight:bacon"],
    raw_chicken: ["minecraft:chicken", "farmersdelight:chicken_cuts"],
    raw_beef: ["minecraft:beef", "chinesedelight:raw_beef_slice", "farmersdelight:minced_beef"],
    raw_mutton: ["minecraft:mutton", "chinesedelight:raw_mutton_slice", "farmersdelight:mutton_chops"],
    raw_fish: ["minecraft:cod", "minecraft:salmon", "chinesedelight:raw_fish_slice"],
    rice: ["farmersdelight:rice", "minecraft:wheat"]
};

export const WOK_RECIPES = [
    {
        id: "chinesedelight:mapo_tofu",
        label: "麻婆豆腐",
        ingredients: ["chinesedelight:tofu", "#raw_pork", "chinesedelight:chili_oil_sauce", "chinesedelight:scallion"],
        stirCount: 2,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:kung_pao_chicken",
        label: "宫保鸡丁",
        ingredients: ["#raw_chicken", "chinesedelight:peanut", "chinesedelight:chili_pepper", "chinesedelight:scallion", "chinesedelight:soy_sauce"],
        stirCount: 3,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:twice_cooked_pork",
        label: "回锅肉",
        ingredients: ["#raw_pork", "chinesedelight:chili_oil_sauce", "chinesedelight:scallion"],
        stirCount: 3,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:guo_bao_rou",
        label: "锅包肉",
        ingredients: ["#raw_pork", "minecraft:wheat", "minecraft:sugar", "minecraft:carrot"],
        stirCount: 3,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:laziji",
        label: "辣子鸡",
        ingredients: ["#raw_chicken", "chinesedelight:chili_pepper", "chinesedelight:chili_pepper", "chinesedelight:peanut"],
        stirCount: 3,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:three_cup_chicken",
        label: "三杯鸡",
        ingredients: ["#raw_chicken", "chinesedelight:soy_sauce", "minecraft:sugar", "chinesedelight:scallion"],
        stirCount: 2,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:typhoon_shelter_crab",
        label: "避风塘炒蟹",
        ingredients: ["minecraft:nautilus_shell", "chinesedelight:chili_pepper", "chinesedelight:scallion", "chinesedelight:peanut"],
        stirCount: 3,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:braised_crayfish",
        label: "油焖大虾",
        ingredients: ["minecraft:salmon", "chinesedelight:chili_oil_sauce", "chinesedelight:chili_pepper", "chinesedelight:scallion"],
        stirCount: 3,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:general_tso_chicken",
        label: "左宗棠鸡",
        ingredients: ["#raw_chicken", "chinesedelight:chili_pepper", "minecraft:sugar", "chinesedelight:soy_sauce"],
        stirCount: 3,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:arroz_chaufa",
        label: "秘鲁炒饭",
        ingredients: ["#rice", "#raw_chicken", "minecraft:egg", "chinesedelight:scallion", "chinesedelight:soy_sauce"],
        stirCount: 2,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:salt_pepper_chips",
        label: "英式椒盐薯条",
        ingredients: ["minecraft:potato", "minecraft:potato", "chinesedelight:chili_pepper", "chinesedelight:scallion"],
        stirCount: 2,
        container: null,
        count: 2
    },
    {
        id: "chinesedelight:honey_chicken",
        label: "澳式蜂蜜鸡",
        ingredients: ["#raw_chicken", "minecraft:honey_bottle", "minecraft:wheat", "chinesedelight:soy_sauce"],
        stirCount: 2,
        container: "minecraft:bowl",
        count: 1
    }
];
