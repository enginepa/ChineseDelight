/**
 * 煎锅 / 炉灶烧炼配方列表（通过 scriptevent farmersdelight:cook 注册）
 *
 * 注意：
 * - `id` 为输入物品 ID，或以 `#` 开头表示物品标签
 * - 新输入物品须在 resource_pack/particles/skillet/ 与 stove/ 提供：
 *   - `<ns>:skillet_<name>`
 *   - `<ns>:stove_<name>`
 *
 * 示例：
 * {
 *   id: "chinesedelight:raw_dumpling",
 *   result: "chinesedelight:fried_dumpling",
 *   time: 200,
 *   exp: 0.35,
 *   count: 1
 * }
 */
export const cookRecipes = [];
