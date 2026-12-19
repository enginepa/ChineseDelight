/**
 * 叠层竹蒸笼配方表（纯数据模块，不依赖运行时 API）。
 * v0.6.0 规则：
 * - 需架在盛水的中式蒸锅（chinesedelight:steamer_pot，下方接热源）上方，最多叠放 8 层。
 * - 每层最多 4 槽小点心（slotSize: 1）或 1 槽大菜（slotSize: 4）。
 * - 整塔放入食材并盖上顶盖后统一启动计时；baseTicks 为加盖正常蒸制刻数，中途揭盖后烹饪时间 x2（0.5x 速率）并冒明显水蒸气。
 */
export const STEAMER_RECIPES = {
    // 4 槽小点心（1 步工作台合成生坯 → 入笼蒸熟）
    "chinesedelight:raw_baozi_meat": { result: "chinesedelight:goubuli_baozi_meat", label: "狗不理包子（肉馅）", slotSize: 1, baseTicks: 160 },
    "chinesedelight:raw_baozi_veg": { result: "chinesedelight:goubuli_baozi_veg", label: "狗不理包子（素馅）", slotSize: 1, baseTicks: 160 },
    "chinesedelight:raw_baozi_sweet": { result: "chinesedelight:goubuli_baozi_sweet", label: "狗不理包子（甜馅）", slotSize: 1, baseTicks: 160 },
    "chinesedelight:raw_baozi_seafood": { result: "chinesedelight:goubuli_baozi_seafood", label: "狗不理包子（海鲜馅）", slotSize: 1, baseTicks: 160 },

    "chinesedelight:raw_dumpling_meat": { result: "chinesedelight:dumpling_meat", label: "猪肉蒸饺", slotSize: 1, baseTicks: 140 },
    "chinesedelight:raw_dumpling_veg": { result: "chinesedelight:dumpling_veg", label: "素馅蒸饺", slotSize: 1, baseTicks: 140 },
    "chinesedelight:raw_dumpling_sweet": { result: "chinesedelight:dumpling_sweet", label: "甜馅蒸饺", slotSize: 1, baseTicks: 140 },
    "chinesedelight:raw_dumpling_seafood": { result: "chinesedelight:dumpling_seafood", label: "海鲜蒸饺", slotSize: 1, baseTicks: 140 },

    "chinesedelight:raw_siu_mai": { result: "chinesedelight:cantonese_siu_mai", label: "广式烧卖", slotSize: 1, baseTicks: 140 },

    "chinesedelight:raw_zongzi_meat": { result: "chinesedelight:zongzi_meat", label: "鲜肉粽", slotSize: 1, baseTicks: 200 },
    "chinesedelight:raw_zongzi_veg": { result: "chinesedelight:zongzi_veg", label: "素馅粽", slotSize: 1, baseTicks: 200 },

    // 1 槽大菜（占满整层 4 槽）
    "chinesedelight:raw_steamed_pork_rice_flour": { result: "chinesedelight:steamed_pork_rice_flour", label: "粉蒸肉", slotSize: 4, baseTicks: 240 },
    "minecraft:cod": { result: "chinesedelight:stinky_mandarin_fish", label: "清蒸臭鳜鱼", slotSize: 4, baseTicks: 240 }
};

/** 供《中华食谱》展示的生坯 1 步合成与可选联动配方说明 */
export const STEAMER_RAW_CRAFT_GUIDE = [
    { raw: "生肉包 ×2", base: "小麦面团 + 生猪排", compat: [] },
    { raw: "生素包 ×2", base: "小麦面团 + 卷心菜", compat: ["安装 饺子乐事：可用大白菜"] },
    { raw: "生甜包 ×2", base: "小麦面团 + 红豆", compat: [] },
    { raw: "生海鲜包 ×2", base: "小麦面团 + 生鱼类", compat: ["安装 蟹农乐事：可用生蛤蜊肉/生螃蟹", "安装 海洋乐事：可用鱿鱼须", "安装 乡村乐事：可用生鱿鱼"] },
    { raw: "生肉饺 ×4", base: "小麦面团 + 生猪排 + 大葱（可蒸/煮/涮）", compat: [] },
    { raw: "生素饺 ×4", base: "小麦面团 + 鸡蛋（可蒸/煮/涮）", compat: ["安装 饺子乐事：可用韭菜"] },
    { raw: "生甜饺 ×4", base: "小麦面团 + 花生（可蒸/煮/涮）", compat: [] },
    { raw: "生海鲜饺 ×4", base: "小麦面团 + 生鲑鱼（可蒸/煮/涮）", compat: ["安装 蟹农乐事：可用生虾/生小龙虾", "安装 海之乐事：可用鲜虾"] },
    { raw: "生烧卖 ×2", base: "小麦面团 + 稻米 + 生猪排", compat: [] },
    { raw: "生肉粽 ×2", base: "竹子 + 稻米 + 生猪排（可蒸/煮）", compat: ["安装 茶韵乐事：可用竹叶"] },
    { raw: "生素粽 ×2", base: "海带 + 稻米 + 红豆（可蒸/煮）", compat: ["安装 茶韵乐事：可用竹叶"] },
    { raw: "生粉蒸肉 ×1", base: "碗 + 生猪排 + 稻米", compat: [] }
];

export const MAX_STEAMER_LAYERS = 8;
export const MAX_STEAMER_SLOTS_PER_LAYER = 4;
