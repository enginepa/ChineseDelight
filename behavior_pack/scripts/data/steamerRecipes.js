/**
 * 叠层竹蒸笼配方表（纯数据模块，不依赖运行时 API）。
 * 规则：每层最多 4 槽小点心（slotSize: 1）或 1 槽大菜（slotSize: 4）。
 * baseTicks 为无盖蒸制基础刻数；顶层加盖（has_lid: true）后整塔提速 2x。
 */
export const STEAMER_RECIPES = {
    // 4 槽小点心（每槽 1 个原料 → 1 个蒸点成品）
    "minecraft:porkchop": { result: "chinesedelight:goubuli_baozi_meat", label: "狗不理包子（肉馅）", slotSize: 1, baseTicks: 240 },
    "farmersdelight:cabbage": { result: "chinesedelight:goubuli_baozi_veg", label: "狗不理包子（素馅）", slotSize: 1, baseTicks: 240 },
    "chinesedelight:red_bean": { result: "chinesedelight:goubuli_baozi_sweet", label: "狗不理包子（甜馅）", slotSize: 1, baseTicks: 240 },
    "chinesedelight:raw_fish_slice": { result: "chinesedelight:goubuli_baozi_seafood", label: "狗不理包子（海鲜馅）", slotSize: 1, baseTicks: 240 },
    "farmersdelight:wheat_dough": { result: "chinesedelight:cantonese_siu_mai", label: "广式烧卖", slotSize: 1, baseTicks: 200 },
    "minecraft:kelp": { result: "chinesedelight:zongzi_veg", label: "粽子（素馅）", slotSize: 1, baseTicks: 260 },
    "minecraft:bamboo": { result: "chinesedelight:zongzi_meat", label: "粽子（鲜肉）", slotSize: 1, baseTicks: 260 },
    "minecraft:egg": { result: "chinesedelight:dumpling_veg", label: "蒸饺（素馅）", slotSize: 1, baseTicks: 200 },
    "chinesedelight:peanut": { result: "chinesedelight:dumpling_sweet", label: "蒸饺（甜馅）", slotSize: 1, baseTicks: 200 },
    "minecraft:salmon": { result: "chinesedelight:dumpling_seafood", label: "蒸饺（海鲜馅）", slotSize: 1, baseTicks: 220 },

    // 1 槽大菜（占满整层 4 槽）
    "chinesedelight:tofu": { result: "chinesedelight:steamed_pork_rice_flour", label: "粉蒸肉", slotSize: 4, baseTicks: 360 },
    "minecraft:cod": { result: "chinesedelight:stinky_mandarin_fish", label: "清蒸臭鳜鱼", slotSize: 4, baseTicks: 360 },
    "minecraft:chicken": { result: "chinesedelight:white_cut_chicken", label: "白切鸡", slotSize: 4, baseTicks: 320 }
};

export const MAX_STEAMER_LAYERS = 4;
export const MAX_STEAMER_SLOTS_PER_LAYER = 4;
