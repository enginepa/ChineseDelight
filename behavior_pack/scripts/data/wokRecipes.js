/**
 * 中式铁炒锅无 GUI 爆炒配方表（纯数据模块，不依赖运行时 API）。
 * 规则：锅内放入 2-6 种原料，持铁锅铲翻炒 stirCount 次（2 或 3 次）后出锅。
 * feat/addon-compat 分支：分类通配组已软兼容 9 个社区 V5.0.x (1.26.0+) 兄弟附属真实食材，未安装时自动兜底。
 */
export const WOK_INGREDIENT_GROUPS = {
    egg: ["minecraft:egg", "minecraft:brown_egg", "minecraft:blue_egg"],
    raw_pork: ["minecraft:porkchop", "farmersdelight:bacon"],
    raw_chicken: ["minecraft:chicken", "farmersdelight:chicken_cuts"],
    raw_beef: ["minecraft:beef", "chinesedelight:raw_beef_slice", "farmersdelight:minced_beef"],
    raw_mutton: ["minecraft:mutton", "chinesedelight:raw_mutton_slice", "farmersdelight:mutton_chops"],
    raw_fish: ["minecraft:cod", "minecraft:salmon", "chinesedelight:raw_fish_slice", "farmersdelight:cod_slice", "farmersdelight:salmon_slice"],
    rice: ["farmersdelight:rice", "minecraft:wheat"],
    scallion: ["chinesedelight:scallion", "dumplings_delight:greenonion"],
    crab: [
        "crabbersdelight:raw_crab",
        "crabbersdelight:cooked_crab",
        "crabbersdelight:crab_legs",
        "minecraft:nautilus_shell"
    ],
    shrimp_crayfish: [
        "crabbersdelight:raw_clawster",
        "crabbersdelight:raw_shrimp",
        "oceanic_delight:shrimp",
        "oceanic_delight:shrimp_slices",
        "minecraft:salmon"
    ],
    bell_pepper: [
        "rusticdelight:bell_pepper_green",
        "rusticdelight:bell_pepper_red",
        "rusticdelight:bell_pepper_yellow"
    ],
    potato: ["minecraft:potato", "rusticdelight:potato_slices"],
    pineapple: ["pineapple_delight:pineapple", "pineapple_delight:pineapple_side"],
    vinegar: ["dumplings_delight:vinegar"]
};

export const WOK_RECIPES = [
    {
        id: "chinesedelight:mapo_tofu",
        label: "麻婆豆腐",
        ingredients: ["chinesedelight:tofu", "#raw_pork", "chinesedelight:chili_oil_sauce", "#scallion"],
        stirCount: 2,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:kung_pao_chicken",
        label: "宫保鸡丁",
        ingredients: ["#raw_chicken", "chinesedelight:peanut", "chinesedelight:chili_pepper", "#scallion", "chinesedelight:soy_sauce"],
        stirCount: 3,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:twice_cooked_pork",
        label: "回锅肉",
        ingredients: ["#raw_pork", "chinesedelight:chili_oil_sauce", "#scallion"],
        stirCount: 3,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:twice_cooked_pork",
        label: "回锅肉（青椒增香版）",
        ingredients: ["#raw_pork", "chinesedelight:chili_oil_sauce", "#bell_pepper", "#scallion"],
        stirCount: 2,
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
        id: "chinesedelight:guo_bao_rou",
        label: "锅包肉（菠萝咕咾版）",
        ingredients: ["#raw_pork", "minecraft:wheat", "minecraft:sugar", "#pineapple"],
        stirCount: 2,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:guo_bao_rou",
        label: "锅包肉（陈醋正宗版）",
        ingredients: ["#raw_pork", "minecraft:wheat", "minecraft:sugar", "#vinegar"],
        stirCount: 2,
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
        ingredients: ["#raw_chicken", "chinesedelight:soy_sauce", "minecraft:sugar", "#scallion"],
        stirCount: 2,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:three_cup_chicken",
        label: "三杯鸡（米酒正宗版）",
        ingredients: ["#raw_chicken", "chinesedelight:soy_sauce", "brewinandchewin:rice_wine", "#scallion"],
        stirCount: 1,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:typhoon_shelter_crab",
        label: "避风塘炒蟹",
        ingredients: ["#crab", "chinesedelight:chili_pepper", "#scallion", "chinesedelight:peanut"],
        stirCount: 3,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:braised_crayfish",
        label: "油焖大虾",
        ingredients: ["#shrimp_crayfish", "chinesedelight:chili_oil_sauce", "chinesedelight:chili_pepper", "#scallion"],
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
        ingredients: ["#rice", "#raw_chicken", "#egg", "#scallion", "chinesedelight:soy_sauce"],
        stirCount: 2,
        container: "minecraft:bowl",
        count: 1
    },
    {
        id: "chinesedelight:salt_pepper_chips",
        label: "英式椒盐薯条",
        ingredients: ["#potato", "#potato", "chinesedelight:chili_pepper", "#scallion"],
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
