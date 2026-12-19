import { system, world } from "@minecraft/server";

const TABLE_IDS = new Set([
    "chinesedelight:hearth_table_edge",
    "chinesedelight:hearth_table_center"
]);

const CARDINALS = [
    { state: "chinesedelight:conn_n", dx: 0, dz: -1 },
    { state: "chinesedelight:conn_s", dx: 0, dz: 1 },
    { state: "chinesedelight:conn_e", dx: 1, dz: 0 },
    { state: "chinesedelight:conn_w", dx: -1, dz: 0 }
];

function isTableBlock(block) {
    return Boolean(block && TABLE_IDS.has(block.typeId));
}

function updateTableConnections(dim, x, y, z) {
    try {
        const block = dim.getBlock({ x, y, z });
        if (!isTableBlock(block)) return;
        let perm = block.permutation;
        let changed = false;
        for (const { state, dx, dz } of CARDINALS) {
            const nb = dim.getBlock({ x: x + dx, y, z: z + dz });
            const connected = isTableBlock(nb);
            if (perm.getState(state) !== connected) {
                perm = perm.withState(state, connected);
                changed = true;
            }
        }
        if (changed) block.setPermutation(perm);
    } catch {
        // 忽略未加载区块或状态异常
    }
}

function refreshNeighborhood(dim, loc) {
    updateTableConnections(dim, loc.x, loc.y, loc.z);
    for (const { dx, dz } of CARDINALS) {
        updateTableConnections(dim, loc.x + dx, loc.y, loc.z + dz);
    }
}

export function initHearthTableSystem() {
    world.afterEvents.playerPlaceBlock.subscribe((ev) => {
        if (!isTableBlock(ev.block)) return;
        const dim = ev.block.dimension;
        const loc = { ...ev.block.location };
        system.run(() => refreshNeighborhood(dim, loc));
    });

    world.afterEvents.playerBreakBlock.subscribe((ev) => {
        const brokenId = ev.brokenBlockPermutation?.type?.id;
        if (!TABLE_IDS.has(brokenId)) return;
        const dim = ev.block.dimension;
        const loc = { ...ev.block.location };
        system.run(() => refreshNeighborhood(dim, loc));
    });
}
