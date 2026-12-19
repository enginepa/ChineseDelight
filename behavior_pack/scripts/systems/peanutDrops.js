import { GameMode, ItemStack, world } from "@minecraft/server";

/** 生存模式割草可获得的全部 5 种中餐作物初始种源 */
const CROP_SEED_POOL = [
    "chinesedelight:chili_seeds",
    "chinesedelight:scallion",
    "chinesedelight:soybean",
    "chinesedelight:red_bean",
    "chinesedelight:peanut",
];

/** 破坏草丛/蕨时触发中餐作物种源掉落的总概率（约每 8 棵草掉落 1 份随机种源） */
const CROP_DROP_CHANCE = 0.125;

/** 可兼产中餐作物种源的原版草丛类方块 */
const CROP_SOURCE_BLOCKS = new Set([
    "minecraft:short_grass",
    "minecraft:tall_grass",
    "minecraft:fern",
    "minecraft:large_fern",
]);

/** 安全读取被破坏方块的 ID */
function readBrokenBlockId(event) {
    try {
        const id = event?.brokenBlockPermutation?.type?.id;
        return typeof id === "string" ? id : undefined;
    } catch {
        return undefined;
    }
}

/** 安全判断玩家是否处于非创造模式（创造模式不产出种源） */
function isNonCreativePlayer(player) {
    try {
        const mode = player?.getGameMode?.();
        if (mode === undefined || mode === null) return false;
        return mode !== GameMode.Creative;
    } catch {
        return false;
    }
}

/** 以固定概率在方块中心随机生成 1 份中餐作物种源 */
function spawnCropSeedDrop(event) {
    const block = event?.block;
    const dimension = event?.dimension ?? block?.dimension;
    if (!block || !dimension) return;
    if (Math.random() >= CROP_DROP_CHANCE) return;

    const itemId = CROP_SEED_POOL[Math.floor(Math.random() * CROP_SEED_POOL.length)];
    const location = {
        x: block.location.x + 0.5,
        y: block.location.y + 0.5,
        z: block.location.z + 0.5,
    };
    dimension.spawnItem(new ItemStack(itemId, 1), location);
}

/**
 * 注册草丛兼产全部 5 种中餐作物种源逻辑。
 * 玩家在非创造模式破坏矮草、高草、蕨、大型蕨时，按 12.5% 概率额外随机掉落 1 份种源
 * （辣椒种子 / 大葱 / 大豆 / 红豆 / 花生）。
 */
export function initCropDrops() {
    world.afterEvents.playerBreakBlock.subscribe((event) => {
        try {
            const blockId = readBrokenBlockId(event);
            if (!blockId || !CROP_SOURCE_BLOCKS.has(blockId)) return;
            if (!isNonCreativePlayer(event?.player)) return;
            spawnCropSeedDrop(event);
        } catch (err) {
            console.warn(`[ChineseDelight] crop seed drop failed: ${err}`);
        }
    });
}

/** 向后兼容导出别名 */
export const initPeanutDrops = initCropDrops;
