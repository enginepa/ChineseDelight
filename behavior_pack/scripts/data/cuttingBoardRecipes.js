/**
 * 砧板配方列表（通过 scriptevent farmersdelight:cutting_board_recipe 注册）
 *
 * 注意：
 * - `is_block_type: false` 时，须在 resource_pack/particles/ 提供同 ID 的展示粒子 `<ns>:<item>`
 * - `is_block_type: true` 时由主包实体主手渲染方块，无需物品粒子
 *
 * 示例：
 * {
 *   ingredients: { item: "chinesedelight:example_ingredient" },
 *   tool: { tag: "farmersdelight:is_knife" },
 *   result: [{ item: "chinesedelight:example_slice", count: 2, chance: 1.0 }],
 *   is_block_type: false,
 *   sound: "use.wood",
 *   exp: 0
 * }
 */
export const cuttingBoardRecipes = [];
