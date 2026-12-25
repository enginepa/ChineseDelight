import { world } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
import { cookingPotRecipes } from "../data/cookingPotRecipes.js";
import { WOK_RECIPES } from "../data/wokRecipes.js";
import { MAX_STEAMER_LAYERS, STEAMER_RAW_CRAFT_GUIDE, STEAMER_RECIPES } from "../data/steamerRecipes.js";
import { BROTH_META_BY_ID, HOTPOT_SHABU_ITEMS } from "../data/hotpotRecipes.js";
import { COMPAT_ADDONS } from "../data/compatRegistry.js";

const GUIDE_BOOK_ID = "chinesedelight:recipe_book";

const DISPLAY_NAMES = {
    "#raw_pork": "生猪肉类",
    "#raw_chicken": "生鸡肉类",
    "#raw_beef": "生牛肉类",
    "#raw_mutton": "生羊肉类",
    "#raw_fish": "生鱼类",
    "#egg": "鸡蛋",
    "#scallion": "大葱",
    "#rice": "稻米/小麦",
    "#potato": "马铃薯/土豆片",
    "#crab": "蟹类(或鹦鹉螺壳)",
    "#shrimp": "虾类(或生鲑鱼)",
    "#bell_pepper": "甜椒",
    "#pineapple": "菠萝/菠萝片",
    "#vinegar": "醋",
    "#rice_wine": "米酒",
    "chinesedelight:tofu": "豆腐",
    "chinesedelight:tofu_cube": "豆腐丁",
    "chinesedelight:chili_pepper": "辣椒",
    "chinesedelight:chili_oil_sauce": "红油辣酱",
    "chinesedelight:soy_sauce": "酱油",
    "chinesedelight:scallion": "大葱",
    "chinesedelight:peanut": "花生",
    "chinesedelight:red_bean": "红豆",
    "chinesedelight:soybean": "大豆",
    "chinesedelight:raw_fish_slice": "生鱼片",
    "chinesedelight:raw_beef_slice": "生牛肉片",
    "chinesedelight:raw_mutton_slice": "生羊肉片",
    "chinesedelight:raw_baozi_meat": "生肉包",
    "chinesedelight:raw_baozi_veg": "生素包",
    "chinesedelight:raw_baozi_sweet": "生甜包",
    "chinesedelight:raw_baozi_seafood": "生海鲜包",
    "chinesedelight:raw_dumpling_meat": "生肉饺",
    "chinesedelight:raw_dumpling_veg": "生素饺",
    "chinesedelight:raw_dumpling_sweet": "生甜饺",
    "chinesedelight:raw_dumpling_seafood": "生海鲜饺",
    "chinesedelight:raw_siu_mai": "生烧卖",
    "chinesedelight:raw_zongzi_meat": "生肉粽",
    "chinesedelight:raw_zongzi_veg": "生素粽",
    "chinesedelight:raw_steamed_pork_rice_flour": "生粉蒸肉",
    "minecraft:bowl": "碗",
    "minecraft:wheat": "小麦",
    "minecraft:sugar": "糖",
    "minecraft:carrot": "胡萝卜",
    "minecraft:honey_bottle": "蜂蜜瓶",
    "minecraft:porkchop": "生猪排",
    "minecraft:chicken": "生鸡肉",
    "minecraft:cod": "生鳕鱼",
    "minecraft:salmon": "生鲑鱼",
    "minecraft:egg": "鸡蛋",
    "minecraft:kelp": "海带",
    "minecraft:bamboo": "竹子",
    "farmersdelight:cabbage": "卷心菜",
    "farmersdelight:wheat_dough": "小麦面团",
    "dumplings_delight:chinese_cabbage": "大白菜",
    "dumplings_delight:garlic_chive": "韭菜",
    "crabbersdelight:raw_clam_meat": "生蛤蜊肉",
    "crabbersdelight:raw_crab": "生螃蟹",
    "crabbersdelight:raw_shrimp": "生虾",
    "crabbersdelight:raw_clawster": "生小龙虾",
    "oceansdelight:tentacles": "鱿鱼须",
    "oceanic_delight:shrimp": "鲜虾",
    "rusticdelight:calamari": "生鱿鱼",
    "tea_aroma:bamboo_leaves": "竹叶"
};

const EFFECT_NAMES = {
    absorption: "伤害吸收",
    blindness: "失明",
    conduit_power: "潮涌能量",
    fire_resistance: "抗火",
    haste: "急迫",
    health_boost: "生命提升",
    invisibility: "隐身",
    jump_boost: "跳跃提升",
    mining_fatigue: "挖掘疲劳",
    nausea: "反胃",
    night_vision: "夜视",
    poison: "中毒",
    regeneration: "生命恢复",
    resistance: "抗性提升",
    saturation: "饱和",
    slow_falling: "缓降",
    slowness: "缓慢",
    speed: "速度",
    strength: "力量",
    water_breathing: "水下呼吸",
    weakness: "虚弱"
};

function formatBuffSummary(cfg) {
    const parts = [];
    if (cfg.saturationSec) parts.push(`饱和 ${cfg.saturationSec}s`);
    if (cfg.instantHeal) parts.push(`回血 +${cfg.instantHeal}`);
    if (Array.isArray(cfg.extraEffects)) {
        for (const e of cfg.extraEffects) {
            parts.push(`${EFFECT_NAMES[e.id] ?? e.id} ${e.sec}s`);
        }
    }
    if (Array.isArray(cfg.clearEffects) && cfg.clearEffects.length > 0) {
        parts.push(`净化 ${cfg.clearEffects.map((id) => EFFECT_NAMES[id] ?? id).join("/")}`);
    }
    return parts.join(" · ") || "基础饱食";
}

function labelOf(id) {
    if (DISPLAY_NAMES[id]) return DISPLAY_NAMES[id];
    const colon = id.indexOf(":");
    return colon >= 0 ? id.slice(colon + 1) : id;
}

function buildIntroBody() {
    return [
        "§6【5 分钟开局路线】§r",
        "1. §f野生采集种源§r：在自然群系中采集野生辣椒、大葱、大豆、红豆、花生获取种源，种在耕地或沃土上培育繁殖。",
        "2. §f基础调味§r：用农夫乐事厨锅制作豆浆、豆腐、酱油、红油辣酱、红酸汤底；工作台制作麻酱（花生×2+大豆+玻璃瓶）、香油（花生×3+玻璃瓶）与冰镇酸梅汤。",
        "3. §f解腻联动§r：直接吃麻酱/香油会触发趣味效果，喝冰镇酸梅汤、豆浆或牛奶可解腻；特色菜品提供饱和与多种主题效果。",
        "4. §f砧板精切§r：豆腐→豆腐丁×2；农夫乐事生羊排/牛肉末/培根/鱼片→生肉片/生鱼片（食用耗时仅 0.8 秒）。",
        "",
        "§6【厨具与家具速查】§r",
        "• 中式铁炒锅：铁锭×5 + 木棍×1｜铁锅铲：铁锭×2 + 木棍×2（翻炒带颠勺动画与锅气火焰）",
        "• 中式蒸锅：铁锭×7 + 竹子×1（水桶加水长效产汽，空桶可舀出）",
        `• 叠层竹蒸笼：竹子×8（口字形，最多叠 ${MAX_STEAMER_LAYERS} 层）｜竹盖：竹子×4（倒T）`,
        "• 铜火锅：铜锭×7｜铁火锅：铁锭×7 + 碗×1｜竹筷：竹子×2",
        "• 围炉炉膛桌：木板 + 石砖 + 营火｜红木餐桌：木板 + 木棍",
        "",
        `§e提示：§r${cookingPotRecipes.length} 道厨锅菜谱可直接打开农夫乐事厨锅查看（请确保本包资源包排在农夫乐事主包上方）。`
    ].join("\n");
}

function buildWokBody() {
    const lines = [
        "§6【操作方法】§r",
        "将铁炒锅放在热源上方 → 手持原料右键投料（2–6 种） → 持§e铁锅铲§r右键翻炒出锅（需碗菜品请背包备好空碗）。",
        "",
        `§6【全量爆炒配方（共 ${WOK_RECIPES.length} 条）】§r`
    ];
    for (const r of WOK_RECIPES) {
        const ings = r.ingredients.map(labelOf).join(" + ");
        const tail = r.container ? `需${labelOf(r.container)}` : "无需容器";
        const countText = r.count && r.count > 1 ? ` ×${r.count}` : "";
        lines.push(`• §e${r.label}${countText}§r（翻炒 ${r.stirCount} 次｜${tail}）\n  原料：${ings}`);
    }
    return lines.join("\n");
}

function buildSteamerBody() {
    const entries = Object.entries(STEAMER_RECIPES);
    const snacks = entries.filter(([, v]) => (v.slotSize ?? 1) === 1);
    const bigs = entries.filter(([, v]) => (v.slotSize ?? 1) > 1);
    const lines = [
        "§6【操作方法（v0.6.0 蒸锅 + 8 层叠笼）】§r",
        "1. §f搭蒸锅底座§r：热源上放§e中式蒸锅§r，持水桶右键加一次水即可长效产汽（空铁桶可舀出，挖掉水消失）。",
        `2. §f叠笼与预装搬运§r：蒸锅上方最多叠 §e${MAX_STEAMER_LAYERS} 层§r竹蒸笼，所有放取、盖盖与搬运均需对准§e最顶层§r。可先在地面装好生坯，再§e潜行+空手右键§r打包整层搬上蒸笼塔！`,
        "3. §f盖盖统一开蒸§r：整塔摆好后盖上顶盖统一开始计时；中途掀盖不停止，改为 §e2x 耗时§r 慢蒸并冒明显水蒸气。",
        "",
        `§6【蒸笼小点心（每层 4 槽，共 ${snacks.length} 条）】§r`
    ];
    for (const [inputId, r] of snacks) {
        const sec = Math.round((r.baseTicks ?? 160) / 20);
        lines.push(`• ${labelOf(inputId)} → §e${r.label}§r（加盖 ${sec}秒 / 开盖 ${sec * 2}秒）`);
    }
    lines.push("", `§6【整层大菜（占满 4 槽，共 ${bigs.length} 条）】§r`);
    for (const [inputId, r] of bigs) {
        const sec = Math.round((r.baseTicks ?? 240) / 20);
        lines.push(`• ${labelOf(inputId)} → §e${r.label}§r（加盖 ${sec}秒 / 开盖 ${sec * 2}秒）`);
    }
    lines.push("", "§6【1 步工作台生坯合成与联动替代】§r");
    for (const g of STEAMER_RAW_CRAFT_GUIDE) {
        const compatText = g.compat.length > 0 ? `\n  §b联动：${g.compat.join("；")}§r` : "";
        lines.push(`• §e${g.raw}§r：${g.base}${compatText}`);
    }
    return lines.join("\n");
}

function buildHotpotBody() {
    const broths = Object.values(BROTH_META_BY_ID);
    const shabus = Object.entries(HOTPOT_SHABU_ITEMS);
    const lines = [
        "§6【零副手竹筷涮锅全流程】§r",
        "1. §f摆生肉盘§r：持生牛肉片/羊肉片/鱼片/豆腐，§e潜行+右键§r桌面摆出 3D 生肉盘（最多叠 8 片）。",
        "2. §f夹肉现涮§r：持空§e竹筷§r点生肉盘夹起生肉，再点沸腾火锅瞬间涮熟；也可直接下锅煮熟再用竹筷捞起。",
        "3. §f桌面蘸料§r：右键桌面摆出 3D 麻酱/香油蒜泥/辣椒干碟（每碟共享 16 次），持夹熟食竹筷点一下蘸酱！",
        "4. §f开吃/投喂§r：长按右键吃掉（0.8 秒还原空筷），或直接右键队友投喂。",
        "",
        "§6【机关与彩蛋】§r",
        "• 持铁锭/铜锭 §e右键§r火锅（潜行与否皆可）：原位切换单锅 / 鸳鸯锅。",
        "• 放在拼接好的围炉炉膛桌/红木餐桌上自动按 §e1×1 / 2×2 / 3×3§r 缩放。",
        "• 单锅累计涮满 16 次触发§e浓汤老底§r（营养 +1）；云南菌汤涮蘑菇需煮满 8 秒，提前捞吃会触发 5 秒反胃与失明！",
        "",
        `§6【${broths.length} 种风味锅底】§r`
    ];
    for (const b of broths) {
        lines.push(`• §e${b.label}§r（${formatBuffSummary(b)}）`);
    }
    const cdShabu = shabus.filter(([id]) => id.startsWith("chinesedelight:"));
    const baseShabu = shabus.filter(([id]) => id.startsWith("minecraft:") || id.startsWith("farmersdelight:"));
    const compatShabu = shabus.filter(([id]) => !id.startsWith("chinesedelight:") && !id.startsWith("minecraft:") && !id.startsWith("farmersdelight:"));
    lines.push(
        "",
        `§6【可涮煮食材（共 ${shabus.length} 种）】§r`,
        `• 本包（${cdShabu.length}）：${cdShabu.map(([, v]) => `${v.label}(${(v.cookTicks / 20).toFixed(1)}s)`).join("、")}`,
        `• 原版/主包（${baseShabu.length}）：${baseShabu.map(([, v]) => `${v.label}(${(v.cookTicks / 20).toFixed(1)}s)`).join("、")}`,
        `• 联动附属（${compatShabu.length}）：${compatShabu.map(([, v]) => v.label).join("、")}`
    );
    return lines.join("\n");
}

function buildFeastsBody() {
    return [
        "§6【10 道独立 3D 多人盛宴】§r",
        "在农夫乐事厨锅中烹制成型，摆上桌面后手持§e碗§r右键逐份取食：",
        "• §e6 份大宴§r：北京烤鸭、烤全羊",
        "• §e4 份名菜§r：佛跳墙、剁椒鱼头、松鼠鳜鱼、白切鸡、新疆大盘鸡、酸菜鱼、云南汽锅鸡、潮汕海鲜砂锅粥",
        "• §e节日礼盒§r：中秋月饼礼盒（工作台合成，放置后切出 4 份广式甜月饼，变成空盒后右键清空并获得 3 张纸）",
        "",
        "§6【14 道潜行摆桌硬菜】§r",
        "手持任意一道硬菜 §e潜行+右键§r桌面即可青花瓷盘立体展示，§e潜行+空手右键§r收回：",
        "麻婆豆腐、宫保鸡丁、回锅肉、东坡肉、锅包肉、糖醋排骨、辣子鸡、粉蒸肉、臭鳜鱼、三杯鸡、避风塘炒蟹、油焖大虾、广式叉烧、手抓羊肉。",
        "",
        "§6【N×M 自由拼桌】§r",
        "红木餐桌与围炉炉膛桌支持任意 N×M 无缝拼接，自动匹配外角桌腿与雕花边沿；烤肉片与麻酱烤肉卷饼食用时会自动蘸取周围 2.5 格内的桌面 3D 蘸料碟。"
    ].join("\n");
}

function buildCompatBody() {
    const addons = Object.values(COMPAT_ADDONS);
    const lines = [
        "§6【单包独立 + 自动软联动】§r",
        "不强制依赖任何其他乐事附属；未安装时自动使用原版或农夫乐事食材兜底，零报错。",
        "",
        `§6【已支持 ${addons.length} 款社区乐事附属】§r`
    ];
    for (const a of addons) {
        lines.push(`• §e${a.name}§r（${a.version}）`);
    }
    lines.push("", "§e提示：§r只需将中餐乐事资源包排在农夫乐事主包上方，与上述 9 款附属无硬性先后顺序要求。");
    return lines.join("\n");
}

async function openChapter(player, title, body) {
    try {
        const form = new ActionFormData()
            .title(title)
            .body(body)
            .button("← 返回食谱目录");
        const res = await form.show(player);
        if (!res.canceled && res.selection === 0) {
            await openMainMenu(player);
        }
    } catch (err) {
        console.warn(`[ChineseDelight] guide book chapter error: ${err}`);
    }
}

async function openMainMenu(player) {
    try {
        const form = new ActionFormData()
            .title("§4§l中华食谱 §r§8· 中餐乐事图鉴")
            .body("欢迎翻阅《中华食谱》！本图鉴直接同步自当前版本的全部厨具与菜谱数据，点选下方章节查看详细玩法与配方：")
            .button("新手开局、农作物与调味", "textures/items/chinesedelight/chili_pepper")
            .button(`中式铁炒锅菜谱（${WOK_RECIPES.length} 条）`, "textures/items/chinesedelight/iron_spatula")
            .button(`叠层竹蒸笼菜谱（${Object.keys(STEAMER_RECIPES).length} 条）`, "textures/items/chinesedelight/goubuli_baozi_meat")
            .button("铜/铁火锅、底料与竹筷指南", "textures/items/chinesedelight/bamboo_chopsticks")
            .button("3D 盛宴、摆桌硬菜与拼桌", "textures/items/chinesedelight/peking_duck")
            .button(`可选附属软联动（${Object.keys(COMPAT_ADDONS).length} 款）`, "textures/items/chinesedelight/soy_sauce");

        const res = await form.show(player);
        if (res.canceled || res.selection === undefined) return;
        switch (res.selection) {
            case 0: await openChapter(player, "新手开局、农作物与调味", buildIntroBody()); break;
            case 1: await openChapter(player, "中式铁炒锅爆炒菜谱", buildWokBody()); break;
            case 2: await openChapter(player, "叠层竹蒸笼蒸制菜谱", buildSteamerBody()); break;
            case 3: await openChapter(player, "铜/铁火锅与零副手竹筷指南", buildHotpotBody()); break;
            case 4: await openChapter(player, "3D 盛宴、摆桌硬菜与围炉拼桌", buildFeastsBody()); break;
            case 5: await openChapter(player, "可选附属软联动一览", buildCompatBody()); break;
        }
    } catch (err) {
        console.warn(`[ChineseDelight] guide book menu error: ${err}`);
    }
}

export function initGuideBookSystem() {
    world.afterEvents.itemUse.subscribe((ev) => {
        try {
            if (!ev?.source || ev.itemStack?.typeId !== GUIDE_BOOK_ID) return;
            openMainMenu(ev.source);
        } catch (err) {
            console.warn(`[ChineseDelight] guide book itemUse error: ${err}`);
        }
    });
}
