/**
 * 中式乐事砧板配方表（纯数据模块，不依赖运行时 API）。
 * 肉类与鱼类基于农夫乐事粗切件二次精切为火锅/烧烤薄片，避免与农夫乐事原版砧板配方冲突。
 */
export const cuttingBoardRecipes = [
    {
        ingredients: [{ item: "chinesedelight:tofu" }],
        tool: { tag: "farmersdelight:is_knife" },
        result: [{ item: "chinesedelight:tofu_cube", count: 2, chance: 1.0 }],
        is_block_type: false,
        sound: "use.wood",
        exp: 0
    },
    {
        ingredients: [{ item: "farmersdelight:mutton_chops" }],
        tool: { tag: "farmersdelight:is_knife" },
        result: [{ item: "chinesedelight:raw_mutton_slice", count: 1, chance: 1.0 }],
        is_block_type: false,
        sound: "use.wood",
        exp: 0
    },
    {
        ingredients: [{ item: "farmersdelight:minced_beef" }],
        tool: { tag: "farmersdelight:is_knife" },
        result: [{ item: "chinesedelight:raw_beef_slice", count: 1, chance: 1.0 }],
        is_block_type: false,
        sound: "use.wood",
        exp: 0
    },
    {
        ingredients: [{ item: "farmersdelight:bacon" }],
        tool: { tag: "farmersdelight:is_knife" },
        result: [{ item: "chinesedelight:raw_pork_slice", count: 1, chance: 1.0 }],
        is_block_type: false,
        sound: "use.wood",
        exp: 0
    },
    {
        ingredients: [{ item: "farmersdelight:cod_slice" }, { item: "farmersdelight:salmon_slice" }],
        tool: { tag: "farmersdelight:is_knife" },
        result: [{ item: "chinesedelight:raw_fish_slice", count: 1, chance: 1.0 }],
        is_block_type: false,
        sound: "use.wood",
        exp: 0
    }
];
