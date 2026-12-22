/**
 * 食物双轨增益与菜系特色效果数据表（纯数据模块，不依赖运行时 API）。
 * 原则：
 * - saturationSec（饱和）仅保留给高阶 3D 盛宴与长流程复杂硬菜；
 * - 辣椒主特征菜品授予 fire_resistance（抗火）；
 * - 海鲜/水产菜品授予 water_breathing / conduit_power / dolphins_grace 等水系增益；
 * - 其余菜品按工艺与风味配置 strength / speed / haste / absorption / jump_boost / clearEffects。
 */
export const FOOD_EFFECTS = {
    // M1：7 款粥品
    "chinesedelight:white_porridge": { comfortSec: 60 },
    "chinesedelight:century_egg_pork_porridge": { comfortSec: 120, extraEffects: [{ id: "haste", sec: 45 }] },
    "chinesedelight:tingzai_porridge": { comfortSec: 150, extraEffects: [{ id: "water_breathing", sec: 60 }] },
    "chinesedelight:chaoshan_seafood_porridge": { comfortSec: 180, nourishSec: 120, saturationSec: 3, extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "conduit_power", sec: 45 }] },
    "chinesedelight:laba_porridge": { comfortSec: 180, saturationSec: 3, extraEffects: [{ id: "absorption", sec: 60 }] },
    "chinesedelight:osmanthus_red_bean_porridge": { comfortSec: 120, instantHeal: 2, extraEffects: [{ id: "jump_boost", sec: 60 }] },
    "chinesedelight:meiling_porridge": { comfortSec: 150, clearEffects: ["poison", "weakness", "nausea"] },

    // M2：9 道 3D 盛宴分装碗（高阶长流程，保留饱和 + 特色效果）
    "chinesedelight:peking_duck": { nourishSec: 180, comfortSec: 120, saturationSec: 4, extraEffects: [{ id: "speed", sec: 90 }, { id: "haste", sec: 60 }] },
    "chinesedelight:buddha_jumps_over_the_wall": { nourishSec: 240, comfortSec: 180, saturationSec: 5, instantHeal: 4, extraEffects: [{ id: "absorption", sec: 120, amplifier: 1 }] },
    "chinesedelight:chopped_chili_fish_head": { nourishSec: 180, comfortSec: 120, saturationSec: 3, extraEffects: [{ id: "fire_resistance", sec: 120 }, { id: "water_breathing", sec: 60 }] },
    "chinesedelight:squirrel_mandarin_fish": { nourishSec: 180, comfortSec: 120, saturationSec: 3, extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "dolphins_grace", sec: 45 }] },
    "chinesedelight:xinjiang_big_plate_chicken": { nourishSec: 180, comfortSec: 120, saturationSec: 4, extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "haste", sec: 90 }] },
    "chinesedelight:roast_whole_lamb": { nourishSec: 240, comfortSec: 120, saturationSec: 5, extraEffects: [{ id: "strength", sec: 90 }] },
    "chinesedelight:white_cut_chicken": { nourishSec: 150, comfortSec: 120, saturationSec: 3, extraEffects: [{ id: "speed", sec: 90 }] },
    "chinesedelight:sauerkraut_fish_basin": { comfortSec: 180, nourishSec: 120, saturationSec: 3, extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "conduit_power", sec: 45 }] },
    "chinesedelight:steam_pot_chicken": { comfortSec: 180, nourishSec: 120, saturationSec: 3, instantHeal: 2, extraEffects: [{ id: "absorption", sec: 90 }] },

    // M2：14 道碗盘硬菜（仅长流程硬菜给饱和，其余以特色效果为主）
    "chinesedelight:mapo_tofu": { nourishSec: 120, comfortSec: 60, extraEffects: [{ id: "fire_resistance", sec: 90 }] },
    "chinesedelight:kung_pao_chicken": { nourishSec: 120, extraEffects: [{ id: "fire_resistance", sec: 60 }, { id: "haste", sec: 60 }] },
    "chinesedelight:twice_cooked_pork": { nourishSec: 120, extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "strength", sec: 45 }] },
    "chinesedelight:dongpo_pork": { nourishSec: 180, comfortSec: 120, saturationSec: 3, extraEffects: [{ id: "strength", sec: 60 }] },
    "chinesedelight:guo_bao_rou": { nourishSec: 120, extraEffects: [{ id: "speed", sec: 60 }] },
    "chinesedelight:sweet_sour_pork_ribs": { nourishSec: 120, extraEffects: [{ id: "haste", sec: 60 }] },
    "chinesedelight:laziji": { nourishSec: 120, comfortSec: 60, extraEffects: [{ id: "fire_resistance", sec: 120 }] },
    "chinesedelight:steamed_pork_rice_flour": { nourishSec: 180, comfortSec: 120, saturationSec: 3, extraEffects: [{ id: "absorption", sec: 60 }] },
    "chinesedelight:stinky_mandarin_fish": { nourishSec: 150, comfortSec: 90, extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "strength", sec: 45 }] },
    "chinesedelight:three_cup_chicken": { nourishSec: 120, comfortSec: 60, extraEffects: [{ id: "haste", sec: 75 }] },
    "chinesedelight:typhoon_shelter_crab": { nourishSec: 150, extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "haste", sec: 60 }] },
    "chinesedelight:braised_crayfish": { nourishSec: 120, comfortSec: 60, extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "water_breathing", sec: 60 }] },
    "chinesedelight:char_siu": { nourishSec: 120, extraEffects: [{ id: "strength", sec: 45 }] },
    "chinesedelight:hand_grabbed_mutton": { nourishSec: 150, comfortSec: 90, extraEffects: [{ id: "strength", sec: 60 }] },

    // M2：主食与小吃（普通主食不给饱和，突出风味特色）
    "chinesedelight:roujiamo": { nourishSec: 90, extraEffects: [{ id: "haste", sec: 45 }] },
    "chinesedelight:oil_splashed_noodles": { comfortSec: 120, extraEffects: [{ id: "fire_resistance", sec: 90 }] },
    "chinesedelight:taiwan_beef_noodles": { comfortSec: 150, nourishSec: 120, saturationSec: 2, extraEffects: [{ id: "strength", sec: 60 }] },
    "chinesedelight:braised_pork_rice": { nourishSec: 90, comfortSec: 60 },
    "chinesedelight:luosifen": { comfortSec: 120, extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "speed", sec: 45 }] },
    "chinesedelight:oyster_omelette": { nourishSec: 90, extraEffects: [{ id: "water_breathing", sec: 60 }] },
    "chinesedelight:lotus_root_rib_soup": { comfortSec: 180, nourishSec: 90, saturationSec: 2, instantHeal: 2, extraEffects: [{ id: "absorption", sec: 60 }] },
    "chinesedelight:cantonese_siu_mai": { nourishSec: 60, extraEffects: [{ id: "haste", sec: 30 }] },
    "chinesedelight:goubuli_baozi_meat": { nourishSec: 90 },
    "chinesedelight:goubuli_baozi_veg": { comfortSec: 60, extraEffects: [{ id: "speed", sec: 30 }] },
    "chinesedelight:goubuli_baozi_sweet": { comfortSec: 60, extraEffects: [{ id: "jump_boost", sec: 30 }] },
    "chinesedelight:goubuli_baozi_seafood": { nourishSec: 90, extraEffects: [{ id: "water_breathing", sec: 45 }] },
    "chinesedelight:dumpling_meat": { nourishSec: 90 },
    "chinesedelight:dumpling_veg": { comfortSec: 60, extraEffects: [{ id: "speed", sec: 30 }] },
    "chinesedelight:dumpling_sweet": { comfortSec: 60, extraEffects: [{ id: "jump_boost", sec: 30 }] },
    "chinesedelight:dumpling_seafood": { nourishSec: 90, extraEffects: [{ id: "water_breathing", sec: 45 }] },
    "chinesedelight:zongzi_meat": { nourishSec: 90 },
    "chinesedelight:zongzi_veg": { comfortSec: 60, extraEffects: [{ id: "speed", sec: 30 }] },
    "chinesedelight:zongzi_sweet": { comfortSec: 60, extraEffects: [{ id: "jump_boost", sec: 30 }] },
    "chinesedelight:zongzi_seafood": { nourishSec: 90, extraEffects: [{ id: "water_breathing", sec: 45 }] },
    "chinesedelight:mooncake_sweet": { comfortSec: 60, extraEffects: [{ id: "jump_boost", sec: 45 }] },
    "chinesedelight:mooncake_meat": { nourishSec: 90, extraEffects: [{ id: "haste", sec: 30 }] },

    // M2：8 道海外中餐
    "chinesedelight:general_tso_chicken": { nourishSec: 120, extraEffects: [{ id: "fire_resistance", sec: 60 }, { id: "strength", sec: 45 }] },
    "chinesedelight:arroz_chaufa": { nourishSec: 120, extraEffects: [{ id: "haste", sec: 60 }] },
    "chinesedelight:crispy_aromatic_duck_wrap": { nourishSec: 90, extraEffects: [{ id: "speed", sec: 60 }] },
    "chinesedelight:salt_pepper_chips": { extraEffects: [{ id: "speed", sec: 45 }] },
    "chinesedelight:honey_chicken": { nourishSec: 120, extraEffects: [{ id: "speed", sec: 60 }] },
    "chinesedelight:dim_sim": { nourishSec: 60, extraEffects: [{ id: "haste", sec: 30 }] },
    "chinesedelight:jajangmyeon": { nourishSec: 90, comfortSec: 60, extraEffects: [{ id: "haste", sec: 45 }] },
    "chinesedelight:bol_renverse": { nourishSec: 120, comfortSec: 60, extraEffects: [{ id: "strength", sec: 45 }] }
};
