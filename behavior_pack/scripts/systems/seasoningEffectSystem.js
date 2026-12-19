import { world } from "@minecraft/server";
import { showActionBar } from "./cookwareUtils.js";

const CHOKED_CURE_DRINKS = new Set([
    "chinesedelight:soy_milk",
    "minecraft:milk_bucket",
    "minecraft:potion"
]);

function handleItemCompleteUse(event) {
    const player = event.source;
    const itemId = event.itemStack?.typeId;
    if (!player || !itemId) return;

    // 1. 喝豆浆/水/牛奶解“纯麻酱干噎”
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
        } catch {
            // 忽略效果异常
        }
        return;
    }

    // 2. 生吃纯麻酱：干噎住（缓慢 + 挖掘疲劳）
    if (itemId === "chinesedelight:sesame_paste") {
        try {
            player.addEffect("slowness", 100, { amplifier: 1, showParticles: true });
            player.addEffect("mining_fatigue", 100, { amplifier: 1, showParticles: false });
            showActionBar(player, "§e一口纯麻酱糊住上颚了！快喝口豆浆/牛奶/水顺顺");
        } catch {}
        return;
    }

    // 3. 直接喝辣椒油：嘴里喷火 + 原地窜出去
    if (itemId === "chinesedelight:chili_oil_sauce") {
        try {
            player.addEffect("speed", 80, { amplifier: 1, showParticles: true });
            const head = player.getHeadLocation();
            const view = player.getViewDirection();
            player.dimension.spawnParticle("minecraft:basic_flame_particle", {
                x: head.x + view.x * 0.6,
                y: head.y - 0.1,
                z: head.z + view.z * 0.6
            });
            try { player.applyDamage(1); } catch {}
            showActionBar(player, "§c嘶哈！直接干辣椒油，辣得原地窜出去！");
        } catch {}
        return;
    }

    // 4. 直接喝香油：滑溜溜（短暂速度 + 微微反胃）
    if (itemId === "chinesedelight:sesame_oil") {
        try {
            player.addEffect("speed", 80, { amplifier: 0, showParticles: false });
            player.addEffect("nausea", 45, { amplifier: 0, showParticles: false });
            showActionBar(player, "§6满嘴香油滑溜溜的，稍微有点腻");
        } catch {}
        return;
    }

    // 5. 直接喝酱油：齁咸
    if (itemId === "chinesedelight:soy_sauce") {
        try {
            player.addEffect("nausea", 60, { amplifier: 0, showParticles: true });
            player.addEffect("weakness", 60, { amplifier: 0, showParticles: false });
            showActionBar(player, "§7直接干喝酱油太齁咸了……");
        } catch {}
        return;
    }

    // 6. 生嚼大葱：口气熏天（熏倒 3 格内其他玩家）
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
        } catch {}
    }
}

export function initSeasoningEffectSystem() {
    world.afterEvents.itemCompleteUse.subscribe((ev) => {
        try {
            handleItemCompleteUse(ev);
        } catch (err) {
            console.warn(`[ChineseDelight] seasoning effect error: ${err}`);
        }
    });
}