import { world } from "@minecraft/server";
import { FOOD_EFFECTS } from "../data/foodEffects.js";

export function applyFoodBuffs(player, config) {
    if (!player || !player.isValid || !config) return;
    const baseSec = Math.max(
        typeof config.comfortSec === "number" ? config.comfortSec : 0,
        typeof config.nourishSec === "number" ? config.nourishSec : 0
    );
    let satTicks = 0;
    if (baseSec > 0) satTicks = Math.max(20, Math.round((baseSec / 6) * 20));
    else if (typeof config.extraSaturation === "number" && config.extraSaturation > 0) satTicks = Math.max(20, Math.round(config.extraSaturation * 10));
    if (satTicks > 0) {
        try { player.addEffect("saturation", satTicks, { amplifier: 0, showParticles: false }); } catch {}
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
            try { player.removeEffect(effectId); } catch {}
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
