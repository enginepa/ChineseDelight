/**
 * 食物双轨增益与附加食用效果数据表（纯数据模块，不依赖运行时 API）。
 * 键为完整物品 ID，值定义舒适（Comfort）、滋养（Nourishment）及即时触发效果。
 */
export const FOOD_EFFECTS = {
    // M1：7 款粥品
    "chinesedelight:white_porridge": { comfortSec: 60 },
    "chinesedelight:century_egg_pork_porridge": { comfortSec: 180 },
    "chinesedelight:tingzai_porridge": { comfortSec: 240 },
    "chinesedelight:chaoshan_seafood_porridge": { comfortSec: 300, nourishSec: 120 },
    "chinesedelight:laba_porridge": { comfortSec: 300, extraSaturation: 4 },
    "chinesedelight:osmanthus_red_bean_porridge": { comfortSec: 180, instantHeal: 2 },
    "chinesedelight:meiling_porridge": { comfortSec: 240, clearEffects: ["poison", "weakness"] },

    // M2：9 道 3D 盛宴分装碗
    "chinesedelight:peking_duck": { nourishSec: 420, comfortSec: 240 },
    "chinesedelight:buddha_jumps_over_the_wall": { nourishSec: 480, comfortSec: 360, instantHeal: 4 },
    "chinesedelight:chopped_chili_fish_head": { nourishSec: 360, comfortSec: 240 },
    "chinesedelight:squirrel_mandarin_fish": { nourishSec: 360, comfortSec: 240 },
    "chinesedelight:xinjiang_big_plate_chicken": { nourishSec: 360, comfortSec: 300 },
    "chinesedelight:roast_whole_lamb": { nourishSec: 420, comfortSec: 240 },
    "chinesedelight:white_cut_chicken": { nourishSec: 300, comfortSec: 240 },
    "chinesedelight:sauerkraut_fish_basin": { comfortSec: 360, nourishSec: 240 },
    "chinesedelight:steam_pot_chicken": { comfortSec: 360, nourishSec: 240, instantHeal: 2 },

    // M2：14 道碗盘硬菜
    "chinesedelight:mapo_tofu": { nourishSec: 240, comfortSec: 120 },
    "chinesedelight:kung_pao_chicken": { nourishSec: 240 },
    "chinesedelight:twice_cooked_pork": { nourishSec: 240 },
    "chinesedelight:dongpo_pork": { nourishSec: 300, comfortSec: 120 },
    "chinesedelight:guo_bao_rou": { nourishSec: 240 },
    "chinesedelight:sweet_sour_pork_ribs": { nourishSec: 240 },
    "chinesedelight:laziji": { nourishSec: 240, comfortSec: 120 },
    "chinesedelight:steamed_pork_rice_flour": { nourishSec: 300, comfortSec: 120 },
    "chinesedelight:stinky_mandarin_fish": { nourishSec: 300, comfortSec: 120 },
    "chinesedelight:three_cup_chicken": { nourishSec: 240, comfortSec: 120 },
    "chinesedelight:typhoon_shelter_crab": { nourishSec: 300 },
    "chinesedelight:braised_crayfish": { nourishSec: 240, comfortSec: 120 },
    "chinesedelight:char_siu": { nourishSec: 240 },
    "chinesedelight:hand_grabbed_mutton": { nourishSec: 300, comfortSec: 180 },

    // M2：12 道主食与小吃（含 4 馅料变体与月饼）
    "chinesedelight:roujiamo": { nourishSec: 180 },
    "chinesedelight:oil_splashed_noodles": { comfortSec: 240, nourishSec: 120 },
    "chinesedelight:taiwan_beef_noodles": { comfortSec: 300, nourishSec: 180 },
    "chinesedelight:braised_pork_rice": { nourishSec: 180, comfortSec: 120 },
    "chinesedelight:luosifen": { comfortSec: 240, nourishSec: 180 },
    "chinesedelight:oyster_omelette": { nourishSec: 180 },
    "chinesedelight:lotus_root_rib_soup": { comfortSec: 300, nourishSec: 120, instantHeal: 2 },
    "chinesedelight:cantonese_siu_mai": { nourishSec: 120 },
    "chinesedelight:goubuli_baozi_meat": { nourishSec: 180 },
    "chinesedelight:goubuli_baozi_veg": { nourishSec: 120, comfortSec: 60 },
    "chinesedelight:goubuli_baozi_sweet": { nourishSec: 120, extraSaturation: 2 },
    "chinesedelight:goubuli_baozi_seafood": { nourishSec: 180 },
    "chinesedelight:dumpling_meat": { nourishSec: 180 },
    "chinesedelight:dumpling_veg": { nourishSec: 120, comfortSec: 60 },
    "chinesedelight:dumpling_sweet": { nourishSec: 120, extraSaturation: 2 },
    "chinesedelight:dumpling_seafood": { nourishSec: 180 },
    "chinesedelight:zongzi_meat": { nourishSec: 180 },
    "chinesedelight:zongzi_veg": { nourishSec: 120, comfortSec: 60 },
    "chinesedelight:zongzi_sweet": { nourishSec: 120, extraSaturation: 2 },
    "chinesedelight:zongzi_seafood": { nourishSec: 180 },
    "chinesedelight:mooncake_sweet": { nourishSec: 120, extraSaturation: 2 },
    "chinesedelight:mooncake_meat": { nourishSec: 180 },

    // M2：8 道海外中餐
    "chinesedelight:general_tso_chicken": { nourishSec: 240 },
    "chinesedelight:arroz_chaufa": { nourishSec: 240 },
    "chinesedelight:crispy_aromatic_duck_wrap": { nourishSec: 180 },
    "chinesedelight:salt_pepper_chips": { nourishSec: 120 },
    "chinesedelight:honey_chicken": { nourishSec: 240, extraSaturation: 2 },
    "chinesedelight:dim_sim": { nourishSec: 120 },
    "chinesedelight:jajangmyeon": { nourishSec: 180, comfortSec: 120 },
    "chinesedelight:bol_renverse": { nourishSec: 240, comfortSec: 120 }
};
