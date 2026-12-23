/**
 * 食物饱和与菜系特色效果数据表（纯数据模块，不依赖运行时 API）。
 * 原则：
 * - 移除 regeneration/resistance 双轨增益，仅保留 saturationSec（饱和）、extraEffects（特色效果）、instantHeal 与 clearEffects；
 * - saturationSec（饱和）仅保留给高阶 3D 盛宴与长流程复杂硬菜；
 * - 全部效果 ID 严格取自 MCBE 1.26+ 38 项合法状态效果白名单；
 * - 辣椒主特征菜品授予 fire_resistance（抗火），海鲜/水产菜品授予 water_breathing / conduit_power 等水系增益。
 */
export const FOOD_EFFECTS = {
    // M1：7 款粥品
    "chinesedelight:white_porridge": { instantHeal: 1, clearEffects: ["nausea"] },
    "chinesedelight:century_egg_pork_porridge": { extraEffects: [{ id: "haste", sec: 45 }] },
    "chinesedelight:tingzai_porridge": { extraEffects: [{ id: "water_breathing", sec: 60 }] },
    "chinesedelight:chaoshan_seafood_porridge": { saturationSec: 3, extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "conduit_power", sec: 45 }] },
    "chinesedelight:laba_porridge": { saturationSec: 3, extraEffects: [{ id: "absorption", sec: 60 }, { id: "speed", sec: 45 }] },
    "chinesedelight:osmanthus_red_bean_porridge": { instantHeal: 2, extraEffects: [{ id: "jump_boost", sec: 60 }] },
    "chinesedelight:meiling_porridge": { clearEffects: ["poison", "weakness", "nausea"] },

    // M2：9 道 3D 盛宴分装碗（高阶长流程，保留饱和 + 多项特色效果）
    "chinesedelight:peking_duck": { saturationSec: 4, extraEffects: [{ id: "speed", sec: 90 }, { id: "haste", sec: 60 }] },
    "chinesedelight:buddha_jumps_over_the_wall": { saturationSec: 5, instantHeal: 4, extraEffects: [{ id: "absorption", sec: 120, amplifier: 1 }, { id: "strength", sec: 90 }, { id: "water_breathing", sec: 90 }] },
    "chinesedelight:chopped_chili_fish_head": { saturationSec: 3, extraEffects: [{ id: "fire_resistance", sec: 120 }, { id: "water_breathing", sec: 60 }] },
    "chinesedelight:squirrel_mandarin_fish": { saturationSec: 3, extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "speed", sec: 60 }] },
    "chinesedelight:xinjiang_big_plate_chicken": { saturationSec: 4, extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "haste", sec: 90 }] },
    "chinesedelight:roast_whole_lamb": { saturationSec: 5, extraEffects: [{ id: "strength", sec: 90 }, { id: "fire_resistance", sec: 60 }] },
    "chinesedelight:white_cut_chicken": { saturationSec: 3, extraEffects: [{ id: "speed", sec: 90 }, { id: "jump_boost", sec: 45 }] },
    "chinesedelight:sauerkraut_fish_basin": { saturationSec: 3, extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "conduit_power", sec: 45 }] },
    "chinesedelight:steam_pot_chicken": { saturationSec: 3, instantHeal: 2, extraEffects: [{ id: "absorption", sec: 90 }, { id: "speed", sec: 60 }] },

    // M2：14 道碗盘硬菜（仅长流程硬菜给饱和，其余以特色效果为主）
    "chinesedelight:mapo_tofu": { extraEffects: [{ id: "fire_resistance", sec: 90 }] },
    "chinesedelight:kung_pao_chicken": { extraEffects: [{ id: "fire_resistance", sec: 60 }, { id: "haste", sec: 60 }] },
    "chinesedelight:twice_cooked_pork": { extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "strength", sec: 45 }] },
    "chinesedelight:dongpo_pork": { saturationSec: 3, extraEffects: [{ id: "strength", sec: 60 }, { id: "absorption", sec: 60 }] },
    "chinesedelight:guo_bao_rou": { extraEffects: [{ id: "speed", sec: 60 }] },
    "chinesedelight:sweet_sour_pork_ribs": { extraEffects: [{ id: "haste", sec: 60 }] },
    "chinesedelight:laziji": { extraEffects: [{ id: "fire_resistance", sec: 120 }] },
    "chinesedelight:steamed_pork_rice_flour": { saturationSec: 3, extraEffects: [{ id: "absorption", sec: 60 }, { id: "haste", sec: 45 }] },
    "chinesedelight:stinky_mandarin_fish": { extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "strength", sec: 45 }] },
    "chinesedelight:three_cup_chicken": { extraEffects: [{ id: "haste", sec: 75 }] },
    "chinesedelight:typhoon_shelter_crab": { extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "haste", sec: 60 }] },
    "chinesedelight:braised_crayfish": { extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "water_breathing", sec: 60 }] },
    "chinesedelight:char_siu": { extraEffects: [{ id: "strength", sec: 45 }] },
    "chinesedelight:hand_grabbed_mutton": { extraEffects: [{ id: "strength", sec: 60 }] },

    // M2：主食与小吃（普通主食不给饱和，突出风味特色）
    "chinesedelight:roujiamo": { extraEffects: [{ id: "haste", sec: 45 }] },
    "chinesedelight:oil_splashed_noodles": { extraEffects: [{ id: "fire_resistance", sec: 90 }] },
    "chinesedelight:taiwan_beef_noodles": { saturationSec: 2, extraEffects: [{ id: "strength", sec: 60 }, { id: "haste", sec: 45 }] },
    "chinesedelight:braised_pork_rice": { extraEffects: [{ id: "strength", sec: 45 }] },
    "chinesedelight:luosifen": { extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "speed", sec: 45 }] },
    "chinesedelight:oyster_omelette": { extraEffects: [{ id: "water_breathing", sec: 60 }] },
    "chinesedelight:lotus_root_rib_soup": { saturationSec: 2, instantHeal: 2, extraEffects: [{ id: "absorption", sec: 60 }, { id: "jump_boost", sec: 45 }] },
    "chinesedelight:cantonese_siu_mai": { extraEffects: [{ id: "haste", sec: 30 }] },
    "chinesedelight:goubuli_baozi_meat": { extraEffects: [{ id: "haste", sec: 30 }] },
    "chinesedelight:goubuli_baozi_veg": { extraEffects: [{ id: "speed", sec: 30 }] },
    "chinesedelight:goubuli_baozi_sweet": { extraEffects: [{ id: "jump_boost", sec: 30 }] },
    "chinesedelight:goubuli_baozi_seafood": { extraEffects: [{ id: "water_breathing", sec: 45 }] },
    "chinesedelight:dumpling_meat": { extraEffects: [{ id: "haste", sec: 30 }] },
    "chinesedelight:dumpling_veg": { extraEffects: [{ id: "speed", sec: 30 }] },
    "chinesedelight:dumpling_sweet": { extraEffects: [{ id: "jump_boost", sec: 30 }] },
    "chinesedelight:dumpling_seafood": { extraEffects: [{ id: "water_breathing", sec: 45 }] },
    "chinesedelight:zongzi_meat": { extraEffects: [{ id: "haste", sec: 30 }] },
    "chinesedelight:zongzi_veg": { extraEffects: [{ id: "speed", sec: 30 }] },
    "chinesedelight:zongzi_sweet": { extraEffects: [{ id: "jump_boost", sec: 30 }] },
    "chinesedelight:zongzi_seafood": { extraEffects: [{ id: "water_breathing", sec: 45 }] },
    "chinesedelight:mooncake_sweet": { extraEffects: [{ id: "jump_boost", sec: 45 }] },
    "chinesedelight:mooncake_meat": { extraEffects: [{ id: "haste", sec: 30 }] },

    // M2：8 道海外中餐
    "chinesedelight:general_tso_chicken": { extraEffects: [{ id: "fire_resistance", sec: 60 }, { id: "strength", sec: 45 }] },
    "chinesedelight:arroz_chaufa": { extraEffects: [{ id: "haste", sec: 60 }] },
    "chinesedelight:crispy_aromatic_duck_wrap": { extraEffects: [{ id: "speed", sec: 60 }] },
    "chinesedelight:salt_pepper_chips": { extraEffects: [{ id: "speed", sec: 45 }] },
    "chinesedelight:honey_chicken": { extraEffects: [{ id: "speed", sec: 60 }] },
    "chinesedelight:dim_sim": { extraEffects: [{ id: "haste", sec: 30 }] },
    "chinesedelight:jajangmyeon": { extraEffects: [{ id: "haste", sec: 45 }] },
    "chinesedelight:bol_renverse": { extraEffects: [{ id: "strength", sec: 45 }] }
};
