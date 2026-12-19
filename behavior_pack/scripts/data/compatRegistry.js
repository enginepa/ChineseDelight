/**
 * 广泛生态联动注册表（feat/addon-compat 分支单一事实源）。
 * 所有命名空间、物品 ID 与共享 Tag 均从「我要玩乐事」群 V5.0.x (1.26.0+) 附属实包解包核验。
 * 架构原则：所有引用均为软兼容（字符串/Tag 匹配），未安装对应附属时自动走原版/农夫乐事兜底，零报错。
 */
export const COMPAT_ADDONS = {
    crabbersdelight: {
        name: "蟹农乐事 (Crabber's Delight)",
        version: "V5.0.0-26.0+",
        namespace: "crabbersdelight",
        tags: [
            "farmersdelight:raw_seafood",
            "farmersdelight:cooked_seafood",
            "farmersdelight:raw_calamari",
            "farmersdelight:clam",
            "farmersdelight:frog_leg"
        ],
        items: [
            "crabbersdelight:raw_crab",
            "crabbersdelight:cooked_crab",
            "crabbersdelight:crab_legs",
            "crabbersdelight:raw_clawster",
            "crabbersdelight:raw_shrimp",
            "crabbersdelight:raw_clam_meat",
            "crabbersdelight:clam",
            "crabbersdelight:raw_squid_tentacles",
            "crabbersdelight:raw_glow_squid_tentacles",
            "crabbersdelight:raw_frog_leg"
        ]
    },
    oceansdelight: {
        name: "海洋乐事 (Ocean's Delight)",
        version: "V5.0.0-1.26.0+",
        namespace: "oceansdelight",
        tags: ["farmersdelight:raw_calamari"],
        items: [
            "oceansdelight:tentacles",
            "oceansdelight:cut_tentacles",
            "oceansdelight:fugu_slice",
            "oceansdelight:guardian_tail",
            "oceansdelight:elder_guardian_slice"
        ]
    },
    oceanic_delight: {
        name: "海之乐事 (Oceanic Delight)",
        version: "V5.0.4-1.26.0+",
        namespace: "oceanic_delight",
        tags: [
            "farmersdelight:raw_shrimp",
            "farmersdelight:raw_shrimp_slices",
            "farmersdelight:raw_calamari"
        ],
        items: [
            "oceanic_delight:shrimp",
            "oceanic_delight:shrimp_slices",
            "oceanic_delight:squid_tentacles",
            "oceanic_delight:glow_squid_tentacles",
            "oceanic_delight:salmon_eggs"
        ]
    },
    dumplings_delight: {
        name: "饺子乐事 (Dumplings Delight)",
        version: "V5.0.2-1.26.0+",
        namespace: "dumplings_delight",
        tags: [
            "farmersdelight:is_greenonion",
            "farmersdelight:is_chinese_cabbage",
            "farmersdelight:is_garlic",
            "farmersdelight:is_garlic_clove",
            "farmersdelight:is_garlic_chive",
            "farmersdelight:is_eggplant",
            "farmersdelight:raw_calamari"
        ],
        items: [
            "dumplings_delight:greenonion",
            "dumplings_delight:chinese_cabbage",
            "dumplings_delight:chinese_cabbage_leaf",
            "dumplings_delight:garlic",
            "dumplings_delight:garlic_clove",
            "dumplings_delight:garlic_chive",
            "dumplings_delight:eggplant",
            "dumplings_delight:vinegar",
            "dumplings_delight:calamari"
        ]
    },
    rusticdelight: {
        name: "乡村乐事 (Rustic Delight)",
        version: "V5.0.0-26.0+",
        namespace: "rusticdelight",
        tags: [
            "farmersdelight:bell_pepper",
            "farmersdelight:potato_slices",
            "farmersdelight:raw_calamari",
            "farmersdelight:seafood"
        ],
        items: [
            "rusticdelight:bell_pepper_green",
            "rusticdelight:bell_pepper_red",
            "rusticdelight:bell_pepper_yellow",
            "rusticdelight:cooking_oil",
            "rusticdelight:potato_slices",
            "rusticdelight:calamari",
            "rusticdelight:calamari_slice"
        ]
    },
    corn_delight: {
        name: "玉米乐事 (Corn Delight)",
        version: "V5.0.2-26.0+",
        namespace: "corn_delight",
        tags: ["farmersdelight:is_corn"],
        items: ["corn_delight:corn"]
    },
    pineapple_delight: {
        name: "凤梨乐事 (Pineapple Delight)",
        version: "V5.0.5-1.26.0+",
        namespace: "pineapple_delight",
        tags: ["farmersdelight:is_pineapple"],
        items: ["pineapple_delight:pineapple", "pineapple_delight:pineapple_side"]
    },
    brewinandchewin: {
        name: "饮酒作乐 (Brewin' and Chewin')",
        version: "V5.0.1-26.0+",
        namespace: "brewinandchewin",
        tags: ["brewinandchewin:alcoholic_beverage"],
        items: ["brewinandchewin:rice_wine", "brewinandchewin:kimchi"]
    },
    tea_aroma: {
        name: "茶韵 (Tea Aroma)",
        version: "v5.0.4-26.0+",
        namespace: "tea_aroma",
        tags: [],
        items: [
            "tea_aroma:bamboo_leaves",
            "tea_aroma:green_tea_leaves",
            "tea_aroma:black_tea_leaves"
        ]
    }
};

export const COMPAT_NAMESPACES = new Set(Object.keys(COMPAT_ADDONS));
