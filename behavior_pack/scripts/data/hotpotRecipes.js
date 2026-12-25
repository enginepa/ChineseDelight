/**
 * 双态中式火锅汤底与涮菜数据表（纯数据模块，不依赖运行时 API）。
 * 严禁将 6x6 汤底组合写入方块 permutation，全部通过 DynamicProperties 动态存取。
 */
export const HOTPOT_BROTHS = {
    "chinesedelight:broth_clear": {
        id: "clear",
        label: "清汤锅底",
        returnItem: "minecraft:bowl",
        clearEffects: ["nausea"],
        extraEffects: [{ id: "regeneration", sec: 12 }, { id: "speed", sec: 30 }]
    },
    "chinesedelight:broth_spicy_butter": {
        id: "spicy_butter",
        label: "麻辣牛油锅底",
        returnItem: "minecraft:bowl",
        saturationSec: 1,
        extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "strength", sec: 30 }]
    },
    "chinesedelight:broth_kaili_sour": {
        id: "kaili_sour",
        label: "凯里红酸汤锅底",
        returnItem: "minecraft:bowl",
        extraEffects: [{ id: "fire_resistance", sec: 60 }, { id: "speed", sec: 45 }]
    },
    "chinesedelight:broth_shunde_porridge": {
        id: "shunde_porridge",
        label: "顺德毋米粥底",
        returnItem: "minecraft:bowl",
        instantHeal: 1,
        extraEffects: [{ id: "regeneration", sec: 15 }, { id: "absorption", sec: 45 }]
    },
    "chinesedelight:white_porridge": {
        id: "shunde_porridge",
        label: "顺德毋米粥底",
        returnItem: "minecraft:bowl",
        instantHeal: 1,
        extraEffects: [{ id: "regeneration", sec: 15 }, { id: "absorption", sec: 45 }]
    },
    "chinesedelight:broth_yunnan_mushroom": {
        id: "yunnan_mushroom",
        label: "云南野生菌汤底",
        returnItem: "minecraft:bowl",
        instantHeal: 2,
        extraEffects: [{ id: "night_vision", sec: 60 }, { id: "regeneration", sec: 12 }, { id: "haste", sec: 30 }]
    },
    "chinesedelight:broth_sauerkraut_pork": {
        id: "sauerkraut_pork",
        label: "东北酸菜白肉锅底",
        returnItem: "minecraft:bowl",
        extraEffects: [{ id: "resistance", sec: 60 }, { id: "strength", sec: 45 }]
    }
};

export const BROTH_META_BY_ID = Object.values(HOTPOT_BROTHS).reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
}, {});

/** 可下火锅涮煮的食材映射：cookTicks 为熟化刻数，nutrition 为捞食回复饥饿值，isMushroom 触发云南菌汤边界 */
export const HOTPOT_SHABU_ITEMS = {
    "chinesedelight:raw_mutton_slice": { label: "涮羊肉片", cookTicks: 80, nutrition: 6, isMushroom: false },
    "chinesedelight:raw_beef_slice": { label: "涮肥牛片", cookTicks: 80, nutrition: 6, isMushroom: false },
    "chinesedelight:raw_pork_slice": { label: "涮猪肉片", cookTicks: 80, nutrition: 6, isMushroom: false },
    "chinesedelight:raw_fish_slice": { label: "涮鱼片", cookTicks: 70, nutrition: 5, isMushroom: false },
    "chinesedelight:raw_dumpling_meat": { label: "涮肉饺", cookTicks: 90, nutrition: 7, isMushroom: false },
    "chinesedelight:raw_dumpling_veg": { label: "涮素饺", cookTicks: 85, nutrition: 6, isMushroom: false },
    "chinesedelight:raw_dumpling_sweet": { label: "涮甜饺", cookTicks: 85, nutrition: 6, isMushroom: false },
    "chinesedelight:raw_dumpling_seafood": { label: "涮海鲜饺", cookTicks: 90, nutrition: 7, isMushroom: false },
    "farmersdelight:cod_slice": { label: "涮鳕鱼片", cookTicks: 75, nutrition: 5, isMushroom: false },
    "farmersdelight:salmon_slice": { label: "涮鲑鱼片", cookTicks: 75, nutrition: 5, isMushroom: false },
    "farmersdelight:minced_beef": { label: "涮牛肉糜", cookTicks: 85, nutrition: 6, isMushroom: false },
    "farmersdelight:mutton_chops": { label: "涮羊排", cookTicks: 85, nutrition: 6, isMushroom: false },
    "farmersdelight:bacon": { label: "涮培根", cookTicks: 80, nutrition: 5, isMushroom: false },
    "farmersdelight:chicken_cuts": { label: "涮鸡肉丁", cookTicks: 80, nutrition: 5, isMushroom: false },
    "chinesedelight:tofu_cube": { label: "涮豆腐块", cookTicks: 60, nutrition: 4, isMushroom: false },
    "chinesedelight:tofu": { label: "涮嫩豆腐", cookTicks: 70, nutrition: 5, isMushroom: false },
    "minecraft:porkchop": { label: "涮五花肉", cookTicks: 100, nutrition: 6, isMushroom: false },
    "minecraft:beef": { label: "涮牛肉", cookTicks: 100, nutrition: 6, isMushroom: false },
    "minecraft:mutton": { label: "涮羊肉", cookTicks: 100, nutrition: 6, isMushroom: false },
    "minecraft:chicken": { label: "涮鸡肉", cookTicks: 100, nutrition: 5, isMushroom: false },
    "minecraft:rabbit": { label: "涮兔肉", cookTicks: 90, nutrition: 5, isMushroom: false },
    "minecraft:cod": { label: "涮鳕鱼", cookTicks: 80, nutrition: 5, isMushroom: false },
    "minecraft:salmon": { label: "涮鲑鱼", cookTicks: 80, nutrition: 5, isMushroom: false },
    "minecraft:tropical_fish": { label: "涮热带鱼", cookTicks: 70, nutrition: 4, isMushroom: false },
    "minecraft:pufferfish": { label: "涮河豚", cookTicks: 90, nutrition: 5, isMushroom: false },
    "minecraft:nautilus_shell": { label: "涮贝类海鲜", cookTicks: 100, nutrition: 7, isMushroom: false },
    "minecraft:kelp": { label: "涮海带结", cookTicks: 60, nutrition: 4, isMushroom: false },
    "minecraft:potato": { label: "涮土豆片", cookTicks: 80, nutrition: 4, isMushroom: false },
    "minecraft:carrot": { label: "涮胡萝卜", cookTicks: 60, nutrition: 4, isMushroom: false },
    "minecraft:beetroot": { label: "涮甜菜根", cookTicks: 70, nutrition: 4, isMushroom: false },
    "minecraft:egg": { label: "涮鸡蛋", cookTicks: 70, nutrition: 4, isMushroom: false },
    "minecraft:rotten_flesh": { label: "涮辣条", cookTicks: 80, nutrition: 4, isMushroom: false },
    "farmersdelight:cabbage": { label: "涮卷心菜", cookTicks: 60, nutrition: 4, isMushroom: false },
    "chinesedelight:scallion": { label: "涮大葱段", cookTicks: 50, nutrition: 3, isMushroom: false },
    "minecraft:brown_mushroom": { label: "野生褐菇", cookTicks: 160, nutrition: 6, isMushroom: true },
    "minecraft:red_mushroom": { label: "野生红伞菇", cookTicks: 160, nutrition: 7, isMushroom: true },
    "minecraft:crimson_fungus": { label: "涮绯红菌", cookTicks: 160, nutrition: 6, isMushroom: true },
    "minecraft:warped_fungus": { label: "涮诡异菌", cookTicks: 160, nutrition: 6, isMushroom: true },

    // === 兄弟附属软联动涮菜（feat/addon-compat） ===
    "crabbersdelight:raw_crab": { label: "涮大闸蟹", cookTicks: 110, nutrition: 7, isMushroom: false },
    "crabbersdelight:raw_clawster": { label: "涮小龙虾", cookTicks: 100, nutrition: 7, isMushroom: false },
    "crabbersdelight:raw_shrimp": { label: "涮基围虾", cookTicks: 70, nutrition: 6, isMushroom: false },
    "crabbersdelight:raw_clam_meat": { label: "涮蛤蜊肉", cookTicks: 60, nutrition: 5, isMushroom: false },
    "crabbersdelight:raw_squid_tentacles": { label: "涮鱿鱼须", cookTicks: 75, nutrition: 6, isMushroom: false },
    "crabbersdelight:raw_frog_leg": { label: "涮牛蛙腿", cookTicks: 90, nutrition: 7, isMushroom: false },
    "oceanic_delight:shrimp": { label: "涮鲜虾", cookTicks: 70, nutrition: 6, isMushroom: false },
    "oceanic_delight:shrimp_slices": { label: "涮虾滑片", cookTicks: 60, nutrition: 5, isMushroom: false },
    "oceanic_delight:squid_tentacles": { label: "涮鱿鱼须", cookTicks: 75, nutrition: 6, isMushroom: false },
    "oceansdelight:tentacles": { label: "涮大鱿鱼须", cookTicks: 80, nutrition: 6, isMushroom: false },
    "oceansdelight:fugu_slice": { label: "涮河豚鱼片", cookTicks: 70, nutrition: 6, isMushroom: false },
    "rusticdelight:calamari": { label: "涮小管鱿鱼", cookTicks: 75, nutrition: 6, isMushroom: false },
    "rusticdelight:potato_slices": { label: "涮脆土豆片", cookTicks: 60, nutrition: 4, isMushroom: false },
    "rusticdelight:bell_pepper_green": { label: "涮青椒段", cookTicks: 55, nutrition: 4, isMushroom: false },
    "rusticdelight:bell_pepper_red": { label: "涮红椒段", cookTicks: 55, nutrition: 4, isMushroom: false },
    "dumplings_delight:chinese_cabbage": { label: "涮大白菜", cookTicks: 60, nutrition: 4, isMushroom: false },
    "dumplings_delight:chinese_cabbage_leaf": { label: "涮娃娃菜叶", cookTicks: 50, nutrition: 4, isMushroom: false },
    "dumplings_delight:greenonion": { label: "涮大葱段", cookTicks: 50, nutrition: 3, isMushroom: false },
    "dumplings_delight:garlic_chive": { label: "涮韭菜段", cookTicks: 50, nutrition: 4, isMushroom: false },
    "dumplings_delight:eggplant": { label: "涮茄子片", cookTicks: 70, nutrition: 5, isMushroom: false },
    "corn_delight:corn": { label: "涮甜玉米段", cookTicks: 80, nutrition: 5, isMushroom: false },
    "brewinandchewin:kimchi": { label: "涮泡菜", cookTicks: 55, nutrition: 5, isMushroom: false }
};

export const HOTPOT_MAX_SLOTS = 6;
export const HOTPOT_AURA_RADIUS = 6;
export const HOTPOT_AURA_INTERVAL = 80;
