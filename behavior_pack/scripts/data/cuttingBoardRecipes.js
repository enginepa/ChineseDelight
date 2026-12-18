/**
 * 中式乐事砧板配方表（纯数据模块，不依赖运行时 API）。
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
        ingredients: [{ item: "minecraft:mutton" }],
        tool: { tag: "farmersdelight:is_knife" },
        result: [{ item: "chinesedelight:raw_mutton_slice", count: 2, chance: 1.0 }],
        is_block_type: false,
        sound: "use.wood",
        exp: 0
    },
    {
        ingredients: [{ item: "minecraft:beef" }],
        tool: { tag: "farmersdelight:is_knife" },
        result: [{ item: "chinesedelight:raw_beef_slice", count: 2, chance: 1.0 }],
        is_block_type: false,
        sound: "use.wood",
        exp: 0
    },
    {
        ingredients: [{ item: "minecraft:cod" }, { item: "minecraft:salmon" }],
        tool: { tag: "farmersdelight:is_knife" },
        result: [{ item: "chinesedelight:raw_fish_slice", count: 2, chance: 1.0 }],
        is_block_type: false,
        sound: "use.wood",
        exp: 0
    }
];
