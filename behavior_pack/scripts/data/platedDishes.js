/**
 * 摆桌碗盘硬菜变体数据表（纯数据模块，不依赖运行时 API）。
 * 数组下标与方块状态 `chinesedelight:dish_variant` 一一对应，禁止调整既有顺序。
 */
export const PLATED_DISH_VARIANTS = [
    "chinesedelight:mapo_tofu",
    "chinesedelight:kung_pao_chicken",
    "chinesedelight:twice_cooked_pork",
    "chinesedelight:dongpo_pork",
    "chinesedelight:guo_bao_rou",
    "chinesedelight:sweet_sour_pork_ribs",
    "chinesedelight:laziji",
    "chinesedelight:steamed_pork_rice_flour",
    "chinesedelight:stinky_mandarin_fish",
    "chinesedelight:three_cup_chicken",
    "chinesedelight:typhoon_shelter_crab",
    "chinesedelight:braised_crayfish",
    "chinesedelight:char_siu",
    "chinesedelight:hand_grabbed_mutton"
];

/** 物品完整 ID → `chinesedelight:dish_variant` 索引 的只读映射 */
export const PLATED_DISH_INDEX_BY_ID = Object.freeze(
    PLATED_DISH_VARIANTS.reduce((map, itemId, index) => {
        map[itemId] = index;
        return map;
    }, {})
);
