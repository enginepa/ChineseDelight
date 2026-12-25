/**
 * 食物饱和与菜系特色效果数据表（纯数据模块，不依赖运行时 API）。
 * 原则：
 * - 不人为排除任何原版合法状态效果（生命恢复 regeneration、抗性提升 resistance、生命提升 health_boost、缓降 slow_falling、夜视 night_vision 等均按菜品风味与定位自然分配）；
 * - 全部效果 ID 严格取自 MCBE 1.26+ 38 项合法状态效果白名单；
 * - 温补粥汤/滋养炖品偏向 regeneration / health_boost / absorption / 净化；厚重硬菜与肉食偏向 resistance / strength；
 *   香辣川湘菜偏向 fire_resistance / strength / speed；海鲜水产偏向 water_breathing / conduit_power / night_vision；
 *   轻盈点心/甜品/禽类偏向 speed / jump_boost / slow_falling / haste；高阶长流程大菜附带 saturationSec（饱和）。
 */
export const FOOD_EFFECTS = {
    // M1：7 款粥品（温补养胃，侧重恢复、净化与轻盈增益）
    "chinesedelight:white_porridge": { instantHeal: 1, clearEffects: ["nausea"], extraEffects: [{ id: "regeneration", sec: 10 }] },
    "chinesedelight:century_egg_pork_porridge": { extraEffects: [{ id: "haste", sec: 60 }, { id: "regeneration", sec: 12 }] },
    "chinesedelight:tingzai_porridge": { extraEffects: [{ id: "water_breathing", sec: 60 }, { id: "night_vision", sec: 45 }] },
    "chinesedelight:chaoshan_seafood_porridge": { saturationSec: 3, extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "conduit_power", sec: 45 }, { id: "regeneration", sec: 15 }] },
    "chinesedelight:laba_porridge": { saturationSec: 3, extraEffects: [{ id: "resistance", sec: 60 }, { id: "absorption", sec: 60 }, { id: "regeneration", sec: 15 }] },
    "chinesedelight:osmanthus_red_bean_porridge": { instantHeal: 2, extraEffects: [{ id: "slow_falling", sec: 45 }, { id: "jump_boost", sec: 60 }, { id: "regeneration", sec: 12 }] },
    "chinesedelight:meiling_porridge": { instantHeal: 2, clearEffects: ["poison", "weakness", "nausea"], extraEffects: [{ id: "regeneration", sec: 20 }] },

    // M2：9 道 3D 盛宴分装碗（高阶长流程，饱和 + 多维特色组合增益）
    "chinesedelight:peking_duck": { saturationSec: 4, extraEffects: [{ id: "speed", sec: 90 }, { id: "slow_falling", sec: 60 }, { id: "haste", sec: 60 }] },
    "chinesedelight:buddha_jumps_over_the_wall": { saturationSec: 5, instantHeal: 4, extraEffects: [{ id: "regeneration", sec: 30, amplifier: 1 }, { id: "resistance", sec: 120 }, { id: "absorption", sec: 120, amplifier: 1 }, { id: "strength", sec: 90 }, { id: "water_breathing", sec: 90 }] },
    "chinesedelight:chopped_chili_fish_head": { saturationSec: 3, extraEffects: [{ id: "fire_resistance", sec: 120 }, { id: "water_breathing", sec: 60 }, { id: "night_vision", sec: 90 }] },
    "chinesedelight:squirrel_mandarin_fish": { saturationSec: 3, extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "speed", sec: 60 }, { id: "jump_boost", sec: 60 }] },
    "chinesedelight:xinjiang_big_plate_chicken": { saturationSec: 4, extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "resistance", sec: 60 }, { id: "haste", sec: 90 }] },
    "chinesedelight:roast_whole_lamb": { saturationSec: 5, extraEffects: [{ id: "strength", sec: 120 }, { id: "resistance", sec: 90 }, { id: "fire_resistance", sec: 60 }] },
    "chinesedelight:white_cut_chicken": { saturationSec: 3, extraEffects: [{ id: "speed", sec: 90 }, { id: "regeneration", sec: 20 }, { id: "slow_falling", sec: 45 }] },
    "chinesedelight:sauerkraut_fish_basin": { saturationSec: 3, extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "conduit_power", sec: 60 }, { id: "resistance", sec: 60 }] },
    "chinesedelight:steam_pot_chicken": { saturationSec: 3, instantHeal: 2, extraEffects: [{ id: "health_boost", sec: 90 }, { id: "regeneration", sec: 25 }, { id: "absorption", sec: 90 }] },

    // M2：14 道碗盘硬菜（依荤素/辣度/水产/温补区分效果）
    "chinesedelight:mapo_tofu": { extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "haste", sec: 45 }] },
    "chinesedelight:kung_pao_chicken": { extraEffects: [{ id: "fire_resistance", sec: 60 }, { id: "haste", sec: 60 }, { id: "speed", sec: 45 }] },
    "chinesedelight:twice_cooked_pork": { extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "strength", sec: 60 }] },
    "chinesedelight:dongpo_pork": { saturationSec: 3, extraEffects: [{ id: "resistance", sec: 90 }, { id: "strength", sec: 60 }, { id: "absorption", sec: 60 }] },
    "chinesedelight:guo_bao_rou": { extraEffects: [{ id: "speed", sec: 60 }, { id: "jump_boost", sec: 45 }] },
    "chinesedelight:sweet_sour_pork_ribs": { extraEffects: [{ id: "haste", sec: 60 }, { id: "resistance", sec: 45 }] },
    "chinesedelight:laziji": { extraEffects: [{ id: "fire_resistance", sec: 120 }, { id: "speed", sec: 60 }] },
    "chinesedelight:steamed_pork_rice_flour": { saturationSec: 3, extraEffects: [{ id: "resistance", sec: 75 }, { id: "absorption", sec: 60 }, { id: "regeneration", sec: 15 }] },
    "chinesedelight:stinky_mandarin_fish": { extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "strength", sec: 60 }, { id: "night_vision", sec: 60 }] },
    "chinesedelight:three_cup_chicken": { extraEffects: [{ id: "haste", sec: 75 }, { id: "night_vision", sec: 60 }] },
    "chinesedelight:typhoon_shelter_crab": { extraEffects: [{ id: "water_breathing", sec: 90 }, { id: "resistance", sec: 60 }, { id: "haste", sec: 60 }] },
    "chinesedelight:braised_crayfish": { extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "water_breathing", sec: 60 }] },
    "chinesedelight:char_siu": { extraEffects: [{ id: "strength", sec: 60 }, { id: "regeneration", sec: 12 }] },
    "chinesedelight:hand_grabbed_mutton": { extraEffects: [{ id: "strength", sec: 60 }, { id: "resistance", sec: 60 }] },

    // M2：主食与小吃（差异化风味增益，不千篇一律）
    "chinesedelight:roujiamo": { extraEffects: [{ id: "resistance", sec: 45 }, { id: "haste", sec: 45 }] },
    "chinesedelight:oil_splashed_noodles": { extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "speed", sec: 45 }] },
    "chinesedelight:taiwan_beef_noodles": { saturationSec: 2, extraEffects: [{ id: "strength", sec: 60 }, { id: "resistance", sec: 60 }, { id: "regeneration", sec: 12 }] },
    "chinesedelight:braised_pork_rice": { extraEffects: [{ id: "strength", sec: 45 }, { id: "resistance", sec: 45 }] },
    "chinesedelight:luosifen": { extraEffects: [{ id: "fire_resistance", sec: 90 }, { id: "speed", sec: 60 }, { id: "night_vision", sec: 45 }] },
    "chinesedelight:oyster_omelette": { extraEffects: [{ id: "water_breathing", sec: 60 }, { id: "regeneration", sec: 10 }] },
    "chinesedelight:lotus_root_rib_soup": { saturationSec: 2, instantHeal: 2, extraEffects: [{ id: "regeneration", sec: 20 }, { id: "health_boost", sec: 60 }, { id: "absorption", sec: 60 }] },
    "chinesedelight:cantonese_siu_mai": { extraEffects: [{ id: "haste", sec: 45 }, { id: "speed", sec: 30 }] },
    "chinesedelight:goubuli_baozi_meat": { extraEffects: [{ id: "resistance", sec: 35 }, { id: "haste", sec: 30 }] },
    "chinesedelight:goubuli_baozi_veg": { extraEffects: [{ id: "regeneration", sec: 10 }, { id: "speed", sec: 30 }] },
    "chinesedelight:goubuli_baozi_sweet": { extraEffects: [{ id: "jump_boost", sec: 40 }, { id: "slow_falling", sec: 25 }] },
    "chinesedelight:goubuli_baozi_seafood": { extraEffects: [{ id: "water_breathing", sec: 45 }, { id: "night_vision", sec: 30 }] },
    "chinesedelight:dumpling_meat": { extraEffects: [{ id: "strength", sec: 30 }, { id: "haste", sec: 30 }] },
    "chinesedelight:dumpling_veg": { extraEffects: [{ id: "regeneration", sec: 10 }, { id: "speed", sec: 30 }] },
    "chinesedelight:dumpling_sweet": { extraEffects: [{ id: "jump_boost", sec: 40 }, { id: "slow_falling", sec: 25 }] },
    "chinesedelight:dumpling_seafood": { extraEffects: [{ id: "water_breathing", sec: 45 }, { id: "conduit_power", sec: 20 }] },
    "chinesedelight:zongzi_meat": { extraEffects: [{ id: "resistance", sec: 45 }, { id: "strength", sec: 30 }] },
    "chinesedelight:zongzi_veg": { extraEffects: [{ id: "regeneration", sec: 12 }, { id: "speed", sec: 30 }] },
    "chinesedelight:zongzi_sweet": { extraEffects: [{ id: "jump_boost", sec: 40 }, { id: "absorption", sec: 30 }] },
    "chinesedelight:zongzi_seafood": { extraEffects: [{ id: "water_breathing", sec: 60 }, { id: "night_vision", sec: 30 }] },
    "chinesedelight:mooncake_sweet": { extraEffects: [{ id: "night_vision", sec: 60 }, { id: "slow_falling", sec: 30 }] },
    "chinesedelight:mooncake_meat": { extraEffects: [{ id: "resistance", sec: 45 }, { id: "haste", sec: 30 }] },

    // M2：8 道海外中餐
    "chinesedelight:general_tso_chicken": { extraEffects: [{ id: "fire_resistance", sec: 60 }, { id: "strength", sec: 45 }] },
    "chinesedelight:arroz_chaufa": { extraEffects: [{ id: "haste", sec: 60 }, { id: "speed", sec: 45 }] },
    "chinesedelight:crispy_aromatic_duck_wrap": { extraEffects: [{ id: "speed", sec: 60 }, { id: "slow_falling", sec: 45 }] },
    "chinesedelight:salt_pepper_chips": { extraEffects: [{ id: "speed", sec: 45 }, { id: "jump_boost", sec: 30 }] },
    "chinesedelight:honey_chicken": { extraEffects: [{ id: "regeneration", sec: 15 }, { id: "speed", sec: 60 }] },
    "chinesedelight:dim_sim": { extraEffects: [{ id: "haste", sec: 45 }, { id: "resistance", sec: 30 }] },
    "chinesedelight:jajangmyeon": { extraEffects: [{ id: "night_vision", sec: 60 }, { id: "haste", sec: 45 }] },
    "chinesedelight:bol_renverse": { extraEffects: [{ id: "strength", sec: 45 }, { id: "resistance", sec: 45 }] }
};
