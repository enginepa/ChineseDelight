import { GameMode, ItemStack, system, world } from "@minecraft/server";
import { giveOrDropItem, playBlockSound, showActionBar } from "./cookwareUtils.js";

const CENTER_ID = "chinesedelight:hearth_table_center";
const EDGE_ID = "chinesedelight:hearth_table_edge";

const REPLACEABLE = new Set([
    "minecraft:air",
    "minecraft:cave_air",
    "minecraft:short_grass",
    "minecraft:tall_grass",
    "minecraft:fern",
    "minecraft:large_fern",
    "minecraft:snow_layer"
]);

const OFFSETS = [
    [-1, -1], [0, -1], [1, -1],
    [-1,  0],          [1,  0],
    [-1,  1], [0,  1], [1,  1]
];

function isCreative(player) {
    try { return player?.getGameMode() === GameMode.Creative; } catch { return false; }
}

/** 放置中心炉台时自动铺设周围 8 格红木桌面形成 3x3 多方块围炉桌 */
function handleCenterPlace(event) {
    const block = event.block;
    if (!block || block.typeId !== CENTER_ID) return;
    const dim = block.dimension;
    const { x, y, z } = block.location;
    const player = event.player;

    // 校验 3x3 周边 8 格是否空旷
    for (const [dx, dz] of OFFSETS) {
        const nb = dim.getBlock({ x: x + dx, y, z: z + dz });
        if (!nb || !REPLACEABLE.has(nb.typeId)) {
            block.setType("minecraft:air");
            if (player && !isCreative(player)) {
                giveOrDropItem(player, CENTER_ID, 1);
            }
            if (player) showActionBar(player, "§c中式围炉桌需要周围 3×3 平坦空地");
            return;
        }
    }

    for (const [dx, dz] of OFFSETS) {
        const nb = dim.getBlock({ x: x + dx, y, z: z + dz });
        nb?.setType(EDGE_ID);
    }
    playBlockSound(block, "use.wood", 0.9);
    if (player) showActionBar(player, "§a已搭建 3×3 中式围炉火锅桌（中心自带热源，外圈可摆菜）");
}

/** 破坏中心或任意一格边台时联动拆解整套 3x3 围炉桌 */
function handleTableBreak(event) {
    const brokenId = event.brokenBlockPermutation?.type?.id;
    if (brokenId !== CENTER_ID && brokenId !== EDGE_ID) return;

    const block = event.block;
    const dim = block.dimension;
    const { x, y, z } = block.location;
    const player = event.player;

    let cx = x, cz = z;
    if (brokenId === EDGE_ID) {
        let found = false;
        for (const [dx, dz] of OFFSETS) {
            const nb = dim.getBlock({ x: x + dx, y, z: z + dz });
            if (nb && nb.typeId === CENTER_ID) {
                cx = x + dx;
                cz = z + dz;
                found = true;
                break;
            }
        }
        if (!found) return;
    }

    system.run(() => {
        try {
            // 清理中心与全部 8 个边台
            const cBlock = dim.getBlock({ x: cx, y, z: cz });
            if (cBlock && cBlock.typeId === CENTER_ID) cBlock.setType("minecraft:air");
            for (const [dx, dz] of OFFSETS) {
                const nb = dim.getBlock({ x: cx + dx, y, z: cz + dz });
                if (nb && nb.typeId === EDGE_ID) nb.setType("minecraft:air");
            }
            // 若玩家挖的是边台（边台掉落表为空），非创造模式在中心返还 1 个围炉桌主块
            if (brokenId === EDGE_ID && !isCreative(player)) {
                dim.spawnItem(new ItemStack(CENTER_ID, 1), { x: cx + 0.5, y: y + 0.5, z: cz + 0.5 });
            }
        } catch (err) {
            console.warn(`[ChineseDelight] hearth table teardown error: ${err}`);
        }
    });
}

export function initHearthTableSystem() {
    world.afterEvents.playerPlaceBlock.subscribe((ev) => {
        try { handleCenterPlace(ev); } catch (err) { console.warn(`[ChineseDelight] hearth place err: ${err}`); }
    });
    world.afterEvents.playerBreakBlock.subscribe((ev) => {
        try { handleTableBreak(ev); } catch (err) { console.warn(`[ChineseDelight] hearth break err: ${err}`); }
    });
}
