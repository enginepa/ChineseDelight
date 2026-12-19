/**
 * 双态中式火锅汤底与涮菜数据表（纯数据模块，不依赖运行时 API）。
 * 严禁将 6x6 汤底组合写入方块 permutation，全部通过 DynamicProperties 动态存取。
 */
export const HOTPOT_BROTHS = {
    "chinesedelight:broth_clear": {
        id: "clear",
        label: "清汤锅底",
        returnItem: "minecraft:bowl",
        comfortSec: 120,
        nourishSec: 60
    },
    "chinesedelight:broth_spicy_butter": {
        id: "spicy_butter",
        label: "麻辣牛油锅底",
        returnItem: "minecraft:bowl",
        comfortSec: 120,
        nourishSec: 180
    },
    "chinesedelight:broth_kaili_sour": {
        id: "kaili_sour",
        label: "凯里红酸汤锅底",
        returnItem: "minecraft:bowl",
        comfortSec: 180,
        nourishSec: 120
    },
    "chinesedelight:broth_shunde_porridge": {
        id: "shunde_porridge",
        label: "顺德毋米粥底",
        returnItem: "minecraft:bowl",
        comfortSec: 240,
        nourishSec: 90
    },
    "chinesedelight:white_porridge": {
        id: "shunde_porridge",
        label: "顺德毋米粥底",
        returnItem: "minecraft:bowl",
        comfortSec: 240,
        nourishSec: 90
    },
    "chinesedelight:broth_yunnan_mushroom": {
        id: "yunnan_mushroom",
        label: "云南野生菌汤底",
        returnItem: "minecraft:bowl",
        comfortSec: 240,
        nourishSec: 180,
        instantHeal: 2
    },
    "chinesedelight:broth_sauerkraut_pork": {
        id: "sauerkraut_pork",
        label: "东北酸菜白肉锅底",
        returnItem: "minecraft:bowl",
        comfortSec: 180,
        nourishSec: 180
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
    "chinesedelight:raw_fish_slice": { label: "涮鱼片", cookTicks: 70, nutrition: 5, isMushroom: false },
    "chinesedelight:tofu_cube": { label: "涮豆腐块", cookTicks: 60, nutrition: 4, isMushroom: false },
    "chinesedelight:tofu": { label: "涮嫩豆腐", cookTicks: 70, nutrition: 5, isMushroom: false },
    "minecraft:porkchop": { label: "涮五花肉", cookTicks: 100, nutrition: 6, isMushroom: false },
    "minecraft:beef": { label: "涮牛肉", cookTicks: 100, nutrition: 6, isMushroom: false },
    "minecraft:mutton": { label: "涮羊肉", cookTicks: 100, nutrition: 6, isMushroom: false },
    "minecraft:chicken": { label: "涮鸡肉", cookTicks: 100, nutrition: 5, isMushroom: false },
    "minecraft:cod": { label: "涮鳕鱼", cookTicks: 80, nutrition: 5, isMushroom: false },
    "minecraft:salmon": { label: "涮鲑鱼", cookTicks: 80, nutrition: 5, isMushroom: false },
    "minecraft:nautilus_shell": { label: "涮贝类海鲜", cookTicks: 100, nutrition: 7, isMushroom: false },
    "minecraft:kelp": { label: "涮海带结", cookTicks: 60, nutrition: 4, isMushroom: false },
    "minecraft:potato": { label: "涮土豆片", cookTicks: 80, nutrition: 4, isMushroom: false },
    "farmersdelight:cabbage": { label: "涮卷心菜", cookTicks: 60, nutrition: 4, isMushroom: false },
    "chinesedelight:scallion": { label: "涮大葱段", cookTicks: 50, nutrition: 3, isMushroom: false },
    "minecraft:brown_mushroom": { label: "野生褐菇", cookTicks: 160, nutrition: 6, isMushroom: true },
    "minecraft:red_mushroom": { label: "野生红伞菇", cookTicks: 160, nutrition: 7, isMushroom: true }
};

export const HOTPOT_MAX_SLOTS = 6;
export const HOTPOT_AURA_RADIUS = 6;
export const HOTPOT_AURA_INTERVAL = 80;
