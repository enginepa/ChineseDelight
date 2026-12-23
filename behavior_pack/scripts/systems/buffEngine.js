import { world } from "@minecraft/server";
import { FOOD_EFFECTS } from "../data/foodEffects.js";

export function applyFoodBuffs(player, config) {
    if (!player || !player.isValid || !config) return;
    const comfortSec = typeof config.comfortSec === "number" && config.comfortSec > 0 ? config.comfortSec : 0;
    const nourishSec = typeof config.nourishSec === "number" && config.nourishSec > 0 ? config.nourishSec : 0;

    if (comfortSec > 0) {
        const regenTicks = Math.min(2400, Math.max(100, Math.round(comfortSec * 20)));
        try { player.addEffect("regeneration", regenTicks, { amplifier: 0, showParticles: false }); } catch (err) { console.warn(`[ChineseDelight] effect 'regeneration' failed: ${err}`); }
    }
    if (nourishSec > 0) {
        const resTicks = Math.min(2400, Math.max(100, Math.round(nourishSec * 20)));
        try { player.addEffect("resistance", resTicks, { amplifier: 0, showParticles: false }); } catch (err) { console.warn(`[ChineseDelight] effect 'resistance' failed: ${err}`); }
    }

    // 饱和效果仅授予显式声明 saturationSec 的高阶/长流程大菜，避免普通食物泛滥
    if (typeof config.saturationSec === "number" && config.saturationSec > 0) {
        const satTicks = Math.min(200, Math.max(20, Math.round(config.saturationSec * 20)));
        try { player.addEffect("saturation", satTicks, { amplifier: 0, showParticles: false }); } catch (err) { console.warn(`[ChineseDelight] effect 'saturation' failed: ${err}`); }
    }

    // 特色菜系主题增益（抗火、水下呼吸、力量、速度、急迫、夜视、伤害吸收等）
    if (Array.isArray(config.extraEffects) && config.extraEffects.length > 0) {
        for (const eff of config.extraEffects) {
            if (!eff || typeof eff.id !== "string" || typeof eff.sec !== "number" || eff.sec <= 0) continue;
            const ticks = Math.min(3600, Math.max(20, Math.round(eff.sec * 20)));
            const amplifier = typeof eff.amplifier === "number" && eff.amplifier >= 0 ? eff.amplifier : 0;
            try { player.addEffect(eff.id, ticks, { amplifier, showParticles: false }); } catch (err) { console.warn(`[ChineseDelight] effect '${eff.id}' failed: ${err}`); }
        }
    }

    if (typeof config.instantHeal === "number" && config.instantHeal > 0) {
        try {
            const health = player.getComponent("minecraft:health");
            if (health && health.currentValue > 0 && health.currentValue < health.effectiveMax) {
                health.setCurrentValue(Math.min(health.effectiveMax, health.currentValue + config.instantHeal));
            }
        } catch {}
    }
    if (Array.isArray(config.clearEffects) && config.clearEffects.length > 0) {
        for (const effectId of config.clearEffects) {
            try { player.removeEffect(effectId); } catch (err) { console.warn(`[ChineseDelight] effect '${effectId}' failed: ${err}`); }
        }
    }
}

export function initBuffEngine() {
    world.afterEvents.itemCompleteUse.subscribe((ev) => {
        try {
            const typeId = ev?.itemStack?.typeId;
            if (!typeId) return;
            const config = FOOD_EFFECTS[typeId];
            if (!config) return;
            applyFoodBuffs(ev.source, config);
        } catch (err) {
            console.warn(`[ChineseDelight] itemCompleteUse buff error: ${err}`);
        }
    });
}
