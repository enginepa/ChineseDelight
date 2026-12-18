import { GameMode, ItemStack, world } from "@minecraft/server";

/** 草丛/村庄兼产花生的掉落物品 ID */
const PEANUT_ITEM_ID = "chinesedelight:peanut";
/** 花生兼产概率 */
const PEANUT_DROP_CHANCE = 0.08;

/** 可兼产花生的原版草丛类方块 */
const PEANUT_SOURCE_BLOCKS = new Set([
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

/** 安全判断玩家是否处于非创造模式（创造模式不产出花生） */
function isNonCreativePlayer(player) {
    try {
        const mode = player?.getGameMode?.();
        if (mode === undefined || mode === null) return false;
        return mode !== GameMode.Creative;
    } catch {
        return false;
    }
}

/** 以固定概率在方块中心生成花生掉落物 */
function spawnPeanutDrop(event) {
    const block = event?.block;
    const dimension = event?.dimension ?? block?.dimension;
    if (!block || !dimension) return;
    if (Math.random() >= PEANUT_DROP_CHANCE) return;

    const location = {
        x: block.location.x + 0.5,
        y: block.location.y + 0.5,
        z: block.location.z + 0.5,
    };
    dimension.spawnItem(new ItemStack(PEANUT_ITEM_ID, 1), location);
}

/**
 * 注册草丛兼产花生逻辑。
 * 玩家破坏矮草、高草、蕨、大型蕨时，按 0.08 概率额外掉落 1 个花生。
 */
export function initPeanutDrops() {
    world.afterEvents.playerBreakBlock.subscribe((event) => {
        try {
            const blockId = readBrokenBlockId(event);
            if (!blockId || !PEANUT_SOURCE_BLOCKS.has(blockId)) return;
            if (!isNonCreativePlayer(event?.player)) return;
            spawnPeanutDrop(event);
        } catch (err) {
            console.warn(`[ChineseDelight] peanut drop failed: ${err}`);
        }
    });
}
