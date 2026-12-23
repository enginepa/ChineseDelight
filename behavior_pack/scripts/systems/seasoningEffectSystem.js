import { EquipmentSlot, world } from "@minecraft/server";
import { giveOrDropItem, isCreative, showActionBar } from "./cookwareUtils.js";
import { tryConsumeNearbyDipBowl } from "./chopsticksSystem.js";

const CHOKED_CURE_DRINKS = new Set([
    "chinesedelight:soy_milk",
    "chinesedelight:plum_juice",
    "minecraft:milk_bucket",
    "minecraft:potion"
]);

const DIPPABLE_MEATS = new Set([
    "chinesedelight:roasted_beef_slice",
    "chinesedelight:roasted_mutton_slice",
    "chinesedelight:roasted_fish_slice",
    "chinesedelight:sesame_bbq_wrap"
]);

const CHOPSTICKS_ID = "chinesedelight:bamboo_chopsticks";
const FEEDABLE_OFFHAND = new Map([
    ["chinesedelight:roasted_beef_slice", { nutrition: 5, label: "烤肥牛片" }],
    ["chinesedelight:roasted_mutton_slice", { nutrition: 4, label: "烤羊肉片" }],
    ["chinesedelight:roasted_fish_slice", { nutrition: 4, label: "烤鱼片" }],
    ["chinesedelight:sesame_paste_shaobing", { nutrition: 7, label: "麻酱烧饼" }],
    ["chinesedelight:sesame_bbq_wrap", { nutrition: 10, label: "麻酱烤肉卷饼" }],
    ["chinesedelight:sesame_paste", { nutrition: 2, label: "纯麻酱", prank: true, remainder: "minecraft:glass_bottle" }]
]);

function removeEffectsWithWarn(entity, effectIds, context) {
    for (const id of effectIds) {
        try {
            entity.removeEffect(id);
        } catch (err) {
            console.warn(`[ChineseDelight] ${context} removeEffect failed for '${id}': ${err}`);
        }
    }
}

/** 若玩家副手端着灵魂蘸料碗，吃涮肉/烤肉片时自动触发蘸料增益 */
export function applyOffhandDippingBonus(player) {
    try {
        const eq = player.getComponent("minecraft:equippable");
        const off = eq?.getEquipment(EquipmentSlot.Offhand);
        if (!off) return null;
        if (off.typeId === "chinesedelight:dipping_bowl_sesame") {
            player.addEffect("resistance", 300, { amplifier: 0, showParticles: false });
            player.addEffect("saturation", 20, { amplifier: 0, showParticles: false });
            return "§6[蘸麻酱] 醇厚抗性！";
        }
        if (off.typeId === "chinesedelight:dipping_bowl_oil") {
            removeEffectsWithWarn(player, ["nausea", "slowness", "mining_fatigue"], "offhand_oil_dip");
            player.addEffect("speed", 240, { amplifier: 0, showParticles: false });
            return "§a[蘸油碟] 解腻提速！";
        }
        if (off.typeId === "chinesedelight:dipping_bowl_chili") {
            player.addEffect("strength", 200, { amplifier: 0, showParticles: false });
            player.addEffect("haste", 200, { amplifier: 0, showParticles: false });
            return "§c[蘸干碟] 暴烈提神！";
        }
    } catch (err) {
        console.warn(`[ChineseDelight] applyOffhandDippingBonus failed: ${err}`);
    }
    return null;
}

function handleItemCompleteUse(event) {
    const player = event.source;
    const itemId = event.itemStack?.typeId;
    if (!player || !itemId) return;

    // 0. 吃烤肉片/烤肉卷饼时优先自动蘸取附近桌面蘸料碟（零副手），否则兼容副手蘸料碗
    if (DIPPABLE_MEATS.has(itemId)) {
        const dipTag = tryConsumeNearbyDipBowl(player, 2.5) || applyOffhandDippingBonus(player);
        if (dipTag) showActionBar(player, dipTag);
        return;
    }

    // 1. 冰镇酸梅汤：清负面 + 提速 + 回血
    if (itemId === "chinesedelight:plum_juice") {
        try {
            removeEffectsWithWarn(player, ["nausea", "slowness", "mining_fatigue"], "plum_juice");
            player.addEffect("speed", 300, { amplifier: 0, showParticles: false });
            player.addEffect("regeneration", 80, { amplifier: 0, showParticles: false });
            showActionBar(player, "§d冰镇酸梅汤解腻醒神！");
        } catch (err) {
            console.warn(`[ChineseDelight] plum_juice effect failed: ${err}`);
        }
        return;
    }

    // 2. 喝豆浆/水/牛奶解“纯麻酱干噎”
    if (CHOKED_CURE_DRINKS.has(itemId)) {
        try {
            const hasSlow = player.getEffect("slowness");
            const hasFatigue = player.getEffect("mining_fatigue");
            if (hasSlow && hasFatigue) {
                player.removeEffect("slowness");
                player.removeEffect("mining_fatigue");
                player.addEffect("regeneration", 80, { amplifier: 0, showParticles: false });
                showActionBar(player, "§a咕咚一口顺下去了！舒坦");
            }
        } catch (err) {
            console.warn(`[ChineseDelight] choked cure drink effect failed: ${err}`);
        }
        return;
    }

    // 3. 生吃纯麻酱：干噎住
    if (itemId === "chinesedelight:sesame_paste") {
        try {
            player.addEffect("slowness", 100, { amplifier: 1, showParticles: true });
            player.addEffect("mining_fatigue", 100, { amplifier: 1, showParticles: false });
            showActionBar(player, "§e一口纯麻酱糊住上颚了！快喝口豆浆/酸梅汤/水顺顺");
        } catch (err) {
            console.warn(`[ChineseDelight] sesame_paste effect failed: ${err}`);
        }
        return;
    }

    // 4. 直接喝辣椒油：嘴里喷火 + 冲刺
    if (itemId === "chinesedelight:chili_oil_sauce") {
        try {
            player.addEffect("speed", 80, { amplifier: 1, showParticles: true });
            try { player.applyDamage(1); } catch (err) { console.warn(`[ChineseDelight] chili_oil_sauce damage failed: ${err}`); }
            showActionBar(player, "§c嘶哈！直接干辣椒油，辣得原地窜出去！");
        } catch (err) {
            console.warn(`[ChineseDelight] chili_oil_sauce effect failed: ${err}`);
        }
        return;
    }

    // 5. 直接喝香油：滑溜溜
    if (itemId === "chinesedelight:sesame_oil") {
        try {
            player.addEffect("speed", 80, { amplifier: 0, showParticles: false });
            player.addEffect("nausea", 45, { amplifier: 0, showParticles: false });
            showActionBar(player, "§6满嘴香油滑溜溜的，稍微有点腻");
        } catch (err) {
            console.warn(`[ChineseDelight] sesame_oil effect failed: ${err}`);
        }
        return;
    }

    // 6. 直接喝酱油：齁咸
    if (itemId === "chinesedelight:soy_sauce") {
        try {
            player.addEffect("nausea", 60, { amplifier: 0, showParticles: true });
            player.addEffect("weakness", 60, { amplifier: 0, showParticles: false });
            showActionBar(player, "§7直接干喝酱油太齁咸了……");
        } catch (err) {
            console.warn(`[ChineseDelight] soy_sauce effect failed: ${err}`);
        }
        return;
    }

    // 7. 生嚼大葱：口气熏天
    if (itemId === "chinesedelight:scallion") {
        try {
            const nearby = player.dimension.getPlayers({ location: player.location, maxDistance: 3.5 });
            let hitOther = false;
            for (const other of nearby) {
                if (!other || other.id === player.id || !other.isValid) continue;
                other.addEffect("nausea", 60, { amplifier: 0, showParticles: true });
                showActionBar(other, "§2好冲的生葱味！被旁边人熏到了");
                hitOther = true;
            }
            if (hitOther) showActionBar(player, "§2嚼了口生大葱，方圆三格寸草不生");
        } catch (err) {
            console.warn(`[ChineseDelight] scallion breath effect failed: ${err}`);
        }
    }
}

/** 筷子社交投喂：主手竹筷 + 副手美食/纯麻酱，右键队友投喂或整活 */
function handleChopsticksFeed(event) {
    const player = event.player;
    const target = event.target;
    if (!player || !player.isValid || !target || !target.isValid || event.itemStack?.typeId !== CHOPSTICKS_ID) return;
    if (target.typeId !== "minecraft:player") return;

    const eq = player.getComponent("minecraft:equippable");
    const off = eq?.getEquipment(EquipmentSlot.Offhand);
    if (!off) return;
    const meta = FEEDABLE_OFFHAND.get(off.typeId);
    if (!meta) return;

    // 生存模式消耗 1 份副手食物，瓶装酱料返还空玻璃瓶
    if (!isCreative(player)) {
        if (off.amount > 1) {
            off.amount -= 1;
            eq.setEquipment(EquipmentSlot.Offhand, off);
        } else {
            eq.setEquipment(EquipmentSlot.Offhand, undefined);
        }
        if (meta.remainder) {
            giveOrDropItem(player, meta.remainder, 1);
        }
    }

    if (meta.prank) {
        try {
            target.addEffect("slowness", 80, { amplifier: 1, showParticles: true });
            target.addEffect("mining_fatigue", 80, { amplifier: 1, showParticles: false });
            showActionBar(target, "§e被队友用筷子偷偷塞了一口纯麻酱！快喝水顺顺");
            showActionBar(player, `§6成功给 ${target.name} 塞了一筷子纯麻酱`);
        } catch (err) {
            console.warn(`[ChineseDelight] chopsticks feed prank effect failed: ${err}`);
        }
    } else {
        try {
            const hunger = target.getComponent("minecraft:player.hunger");
            if (hunger && typeof hunger.setCurrentValue === "function") {
                hunger.setCurrentValue(Math.min(hunger.effectiveMax ?? 20, hunger.currentValue + meta.nutrition));
            } else {
                target.addEffect("saturation", 20, { amplifier: 0, showParticles: false });
            }
            showActionBar(target, `§a队友用筷子喂了你一口 ${meta.label}`);
            showActionBar(player, `§a已用筷子投喂 ${target.name}：${meta.label}`);
        } catch (err) {
            console.warn(`[ChineseDelight] chopsticks feed hunger failed: ${err}`);
        }
    }
}

export function initSeasoningEffectSystem() {
    world.afterEvents.itemCompleteUse.subscribe((ev) => {
        try { handleItemCompleteUse(ev); } catch (err) { console.warn(`[ChineseDelight] seasoning effect error: ${err}`); }
    });
    world.afterEvents.playerInteractWithEntity.subscribe((ev) => {
        try { handleChopsticksFeed(ev); } catch (err) { console.warn(`[ChineseDelight] chopsticks feed error: ${err}`); }
    });
}