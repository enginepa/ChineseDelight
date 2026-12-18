import { system, world } from "@minecraft/server";
import { FOOD_EFFECTS } from "../data/foodEffects.js";

/** 舒适（Comfort）到期刻数动态属性键 */
export const COMFORT_UNTIL_KEY = "chinesedelight:comfort_until";
/** 滋养（Nourishment）到期刻数动态属性键 */
export const NOURISH_UNTIL_KEY = "chinesedelight:nourish_until";
/** 双轨增益轮询周期（80 tick = 4 秒） */
export const BUFF_TICK_INTERVAL = 80;

/** 记录滋养状态下的饱食与饱和度下限，用于阻止饥饿消耗 */
const nourishFloorByPlayer = new Map();

/** 安全读取玩家动态属性数值 */
function readNumericProp(player, key) {
    try {
        const raw = player.getDynamicProperty(key);
        return typeof raw === "number" && Number.isFinite(raw) ? raw : 0;
    } catch {
        return 0;
    }
}

/** 安全写入玩家动态属性数值 */
function writeNumericProp(player, key, value) {
    try {
        player.setDynamicProperty(key, value);
    } catch {
        // 忽略瞬时实体状态异常
    }
}

/**
 * 为玩家施加食物双轨增益与即时效果，并通过 ActionBar 给出简短反馈。
 */
export function applyFoodBuffs(player, config) {
    if (!player || !player.isValid || !config) return;

    const now = system.currentTick;
    const notices = [];

    if (typeof config.comfortSec === "number" && config.comfortSec > 0) {
        const prev = readNumericProp(player, COMFORT_UNTIL_KEY);
        const next = Math.max(prev, now + Math.floor(config.comfortSec * 20));
        writeNumericProp(player, COMFORT_UNTIL_KEY, next);
        notices.push(`§6舒适 §f+${config.comfortSec}s`);
    }

    if (typeof config.nourishSec === "number" && config.nourishSec > 0) {
        const prev = readNumericProp(player, NOURISH_UNTIL_KEY);
        const next = Math.max(prev, now + Math.floor(config.nourishSec * 20));
        writeNumericProp(player, NOURISH_UNTIL_KEY, next);
        notices.push(`§a滋养 §f+${config.nourishSec}s`);
    }

    if (typeof config.instantHeal === "number" && config.instantHeal > 0) {
        try {
            const health = player.getComponent("minecraft:health");
            if (health && health.currentValue > 0 && health.currentValue < health.effectiveMax) {
                health.setCurrentValue(Math.min(health.effectiveMax, health.currentValue + config.instantHeal));
            }
            notices.push(`§d生命 §f+${config.instantHeal}`);
        } catch {
            // 忽略生命组件异常
        }
    }

    if (typeof config.extraSaturation === "number" && config.extraSaturation > 0) {
        try {
            const sat = player.getComponent("minecraft:player.saturation");
            if (sat && typeof sat.setCurrentValue === "function") {
                const target = Math.min(sat.effectiveMax ?? 20, (sat.currentValue ?? 0) + config.extraSaturation);
                sat.setCurrentValue(target);
            } else {
                player.addEffect("saturation", 4, { amplifier: 0, showParticles: false });
            }
            notices.push(`§e饱腹 §f+${config.extraSaturation}`);
        } catch {
            try {
                player.addEffect("saturation", 4, { amplifier: 0, showParticles: false });
            } catch {
                // 忽略回退异常
            }
        }
    }

    if (Array.isArray(config.clearEffects) && config.clearEffects.length > 0) {
        let cleared = false;
        for (const effectId of config.clearEffects) {
            try {
                if (player.removeEffect(effectId)) {
                    cleared = true;
                }
            } catch {
                // 忽略不存在或不可移除状态
            }
        }
        if (cleared) {
            notices.push("§b净化异常");
        }
    }

    if (notices.length > 0) {
        try {
            player.onScreenDisplay.setActionBar(notices.join(" §7| "));
        } catch {
            // 忽略 HUD 显示异常
        }
    }
}

/** 处理单名玩家的舒适增益（每 4 秒无视饥饿回复 1 点生命） */
function tickComfort(player, now) {
    const comfortUntil = readNumericProp(player, COMFORT_UNTIL_KEY);
    if (comfortUntil <= 0) return;

    if (comfortUntil <= now) {
        writeNumericProp(player, COMFORT_UNTIL_KEY, 0);
        return;
    }

    const health = player.getComponent("minecraft:health");
    if (health && health.currentValue > 0 && health.currentValue < health.effectiveMax) {
        health.setCurrentValue(Math.min(health.effectiveMax, health.currentValue + 1));
    }
}

/** 处理单名玩家的滋养增益（抑制饥饿度与饱和度下降） */
function tickNourishment(player, now) {
    const nourishUntil = readNumericProp(player, NOURISH_UNTIL_KEY);
    if (nourishUntil <= 0) return;

    const pid = player.id;
    if (nourishUntil <= now) {
        writeNumericProp(player, NOURISH_UNTIL_KEY, 0);
        nourishFloorByPlayer.delete(pid);
        return;
    }

    const exhaustion = player.getComponent("minecraft:player.exhaustion");
    const hunger = player.getComponent("minecraft:player.hunger");
    const saturation = player.getComponent("minecraft:player.saturation");

    if (exhaustion && typeof exhaustion.setCurrentValue === "function") {
        exhaustion.setCurrentValue(0);
    }

    if (hunger || saturation) {
        const floor = nourishFloorByPlayer.get(pid) ?? {
            hunger: hunger?.currentValue ?? 0,
            saturation: saturation?.currentValue ?? 0
        };

        if (hunger && typeof hunger.setCurrentValue === "function") {
            if (hunger.currentValue < floor.hunger) {
                hunger.setCurrentValue(Math.min(hunger.effectiveMax ?? 20, floor.hunger));
            } else {
                floor.hunger = hunger.currentValue;
            }
        }

        if (saturation && typeof saturation.setCurrentValue === "function") {
            if (saturation.currentValue < floor.saturation) {
                saturation.setCurrentValue(Math.min(saturation.effectiveMax ?? 20, floor.saturation));
            } else {
                floor.saturation = saturation.currentValue;
            }
        }

        nourishFloorByPlayer.set(pid, floor);
        return;
    }

    // 兼容回退：若玩家饥饿/饱和组件不可用，使用极短隐形饱和效果
    player.addEffect("saturation", 2, { amplifier: 0, showParticles: false });
}

/** 启动双轨增益定时轮询 */
function startBuffLoop() {
    system.runInterval(() => {
        const now = system.currentTick;
        let players = [];
        try {
            players = world.getAllPlayers();
        } catch {
            return;
        }

        for (const player of players) {
            if (!player || !player.isValid) continue;
            try {
                tickComfort(player, now);
                tickNourishment(player, now);
            } catch (err) {
                console.warn(`[ChineseDelight] buff tick failed for player: ${err}`);
            }
        }
    }, BUFF_TICK_INTERVAL);
}

/**
 * 初始化中式食物双轨增益引擎（Comfort 舒适 / Nourishment 滋养）。
 */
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

    world.afterEvents.worldLoad.subscribe(() => {
        try {
            startBuffLoop();
        } catch (err) {
            console.warn(`[ChineseDelight] failed to start buff loop: ${err}`);
        }
    });
}
