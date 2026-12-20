/**
 * 摆桌碗盘硬菜数据表（纯数据模块，不依赖运行时 API）。
 * 每道硬菜对应独立方块 `chinesedelight:plated_dish_<name>`，支持原生 1:1 拾取与独立掉落。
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

/** 菜品物品 ID → 独立摆桌方块 ID 映射 */
export const PLATED_DISH_BLOCK_BY_ITEM = Object.freeze(
    PLATED_DISH_VARIANTS.reduce((map, itemId) => {
        const shortName = itemId.slice("chinesedelight:".length);
        map[itemId] = `chinesedelight:plated_dish_${shortName}`;
        return map;
    }, {})
);

/** 独立摆桌方块 ID → 菜品物品 ID 映射 */
export const PLATED_DISH_ITEM_BY_BLOCK = Object.freeze(
    Object.fromEntries(
        Object.entries(PLATED_DISH_BLOCK_BY_ITEM).map(([itemId, blockId]) => [blockId, itemId])
    )
);

/** 保留旧索引映射以兼容历史调用 */
export const PLATED_DISH_INDEX_BY_ID = Object.freeze(
    PLATED_DISH_VARIANTS.reduce((map, itemId, index) => {
        map[itemId] = index;
        return map;
    }, {})
);
