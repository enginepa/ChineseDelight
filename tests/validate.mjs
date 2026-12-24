import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const bpDir = path.join(rootDir, "behavior_pack");
const rpDir = path.join(rootDir, "resource_pack");

const NAMESPACE = "chinesedelight";
const errors = [];
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function walk(dir, filter) {
    const out = [];
    if (!fs.existsSync(dir)) return out;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...walk(full, filter));
        else if (filter(full)) out.push(full);
    }
    return out;
}

function readUtf8NoBom(filePath) {
    const buf = fs.readFileSync(filePath);
    if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
        errors.push(`UTF-8 BOM detected: ${path.relative(rootDir, filePath)}`);
    }
    return buf.toString("utf8");
}

// 1. Validate all JSON files (UTF-8 no BOM + JSON.parse)
const jsonFiles = [
    ...walk(bpDir, (f) => f.endsWith(".json")),
    ...walk(rpDir, (f) => f.endsWith(".json")),
];
const parsedJson = new Map();
for (const file of jsonFiles) {
    try {
        const text = readUtf8NoBom(file);
        parsedJson.set(file, JSON.parse(text));
    } catch (err) {
        errors.push(`Invalid JSON (${path.relative(rootDir, file)}): ${err.message}`);
    }
}

// 2. Validate manifests, UUID uniqueness, and BP <-> RP mutual dependency
const bpManifest = parsedJson.get(path.join(bpDir, "manifest.json"));
const rpManifest = parsedJson.get(path.join(rpDir, "manifest.json"));

if (!bpManifest || !rpManifest) {
    errors.push("Missing behavior_pack/manifest.json or resource_pack/manifest.json");
} else {
    const uuids = new Map();
    const recordUuid = (value, label) => {
        if (typeof value !== "string" || !uuidPattern.test(value)) {
            errors.push(`Invalid lowercase UUID at ${label}: ${value}`);
            return;
        }
        if (uuids.has(value)) {
            errors.push(`Duplicate UUID ${value}: ${uuids.get(value)} and ${label}`);
        } else {
            uuids.set(value, label);
        }
    };

    recordUuid(bpManifest.header?.uuid, "BP.header.uuid");
    for (const [i, m] of (bpManifest.modules ?? []).entries()) {
        recordUuid(m.uuid, `BP.modules[${i}].uuid`);
    }
    recordUuid(rpManifest.header?.uuid, "RP.header.uuid");
    for (const [i, m] of (rpManifest.modules ?? []).entries()) {
        recordUuid(m.uuid, `RP.modules[${i}].uuid`);
    }

    if (bpManifest.format_version !== 2) errors.push("BP manifest format_version must be 2");
    if (rpManifest.format_version !== 2) errors.push("RP manifest format_version must be 2");
    if (rpManifest.header?.pack_scope !== "world") {
        errors.push("RP manifest header.pack_scope must be 'world'");
    }

    const bpDependsOnRp = (bpManifest.dependencies ?? []).some((d) => d.uuid === rpManifest.header?.uuid);
    const rpDependsOnBp = (rpManifest.dependencies ?? []).some((d) => d.uuid === bpManifest.header?.uuid);
    if (!bpDependsOnRp) errors.push("BP manifest dependencies missing RP header.uuid");
    if (!rpDependsOnBp) errors.push("RP manifest dependencies missing BP header.uuid");

    const verStr = (v) => (Array.isArray(v) ? v.join(".") : String(v ?? ""));
    const bpVer = verStr(bpManifest.header?.version);
    const rpVer = verStr(rpManifest.header?.version);
    if (bpVer !== rpVer) {
        errors.push(`BP/RP manifest header.version mismatch: BP=${bpVer}, RP=${rpVer}`);
    }
    for (const [i, m] of (bpManifest.modules ?? []).entries()) {
        if (verStr(m.version) !== bpVer) {
            errors.push(`BP.modules[${i}].version (${verStr(m.version)}) must match BP.header.version (${bpVer})`);
        }
    }
    for (const [i, m] of (rpManifest.modules ?? []).entries()) {
        if (verStr(m.version) !== rpVer) {
            errors.push(`RP.modules[${i}].version (${verStr(m.version)}) must match RP.header.version (${rpVer})`);
        }
    }
    for (const [i, d] of (bpManifest.dependencies ?? []).entries()) {
        if (d.uuid === rpManifest.header?.uuid && verStr(d.version) !== rpVer) {
            errors.push(`BP.dependencies[${i}].version (${verStr(d.version)}) must match RP.header.version (${rpVer})`);
        }
    }
    for (const [i, d] of (rpManifest.dependencies ?? []).entries()) {
        if (d.uuid === bpManifest.header?.uuid && verStr(d.version) !== bpVer) {
            errors.push(`RP.dependencies[${i}].version (${verStr(d.version)}) must match BP.header.version (${bpVer})`);
        }
    }
}

// 3. Index all local item, block, and particle identifiers
const definedIds = new Set();
for (const file of walk(path.join(bpDir, "items"), (f) => f.endsWith(".json"))) {
    const id = parsedJson.get(file)?.["minecraft:item"]?.description?.identifier;
    if (typeof id === "string") definedIds.add(id);
}
for (const file of walk(path.join(bpDir, "blocks"), (f) => f.endsWith(".json"))) {
    const id = parsedJson.get(file)?.["minecraft:block"]?.description?.identifier;
    if (typeof id === "string") definedIds.add(id);
}

const definedParticles = new Set();
for (const file of walk(path.join(rpDir, "particles"), (f) => f.endsWith(".json"))) {
    const id = parsedJson.get(file)?.particle_effect?.description?.identifier;
    if (typeof id === "string") definedParticles.add(id);
}

function assertLocalIdExists(id, context) {
    if (typeof id !== "string" || !id.startsWith(`${NAMESPACE}:`)) return;
    if (!definedIds.has(id)) {
        errors.push(`${context} references undefined local ID '${id}' (missing in behavior_pack/items or blocks)`);
    }
}

// 4. Validate texture atlas references point to real files
function checkTextureAtlas(atlasRelPath) {
    const fullPath = path.join(rpDir, atlasRelPath);
    const data = parsedJson.get(fullPath)?.texture_data;
    if (!data || typeof data !== "object") return;
    for (const [key, entry] of Object.entries(data)) {
        const raw = entry?.textures;
        const list = Array.isArray(raw) ? raw : typeof raw === "string" ? [raw] : [];
        for (const item of list) {
            const rel = typeof item === "string" ? item : item?.path;
            if (typeof rel !== "string") continue;
            const png = path.join(rpDir, `${rel}.png`);
            const tga = path.join(rpDir, `${rel}.tga`);
            if (!fs.existsSync(png) && !fs.existsSync(tga)) {
                errors.push(`${atlasRelPath}[${key}] references missing texture '${rel}.png'`);
            }
        }
    }
}
checkTextureAtlas("textures/item_texture.json");
checkTextureAtlas("textures/terrain_texture.json");

// 5. Syntax-check all JS scripts
const jsFiles = walk(path.join(bpDir, "scripts"), (f) => f.endsWith(".js"));
for (const file of jsFiles) {
    readUtf8NoBom(file);
    try {
        execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
    } catch (err) {
        errors.push(`JS syntax error (${path.relative(rootDir, file)}): ${err.stderr?.toString() || err.message}`);
    }
}

// 6. Validate Farmer's Delight recipe data modules + ID/particle closure
const { cookingPotRecipes } = await import(
    pathToFileURL(path.join(bpDir, "scripts/data/cookingPotRecipes.js")).href
);
const { cuttingBoardRecipes } = await import(
    pathToFileURL(path.join(bpDir, "scripts/data/cuttingBoardRecipes.js")).href
);
const { cookRecipes } = await import(
    pathToFileURL(path.join(bpDir, "scripts/data/cookRecipes.js")).href
);

for (const [i, r] of cookingPotRecipes.entries()) {
    const label = `cookingPotRecipes[${i}]`;
    if ("identifier" in r && !("identifer" in r)) {
        errors.push(`${label} uses 'identifier'; Farmer's Delight expects 'identifer'`);
    }
    if (typeof r.identifer !== "string" || !r.identifer) {
        errors.push(`${label} missing string 'identifer'`);
    }
    if (r.type !== "farmersdelight:cooking") {
        errors.push(`${label} type must be 'farmersdelight:cooking'`);
    }
    if (!Array.isArray(r.tags) || !r.tags.includes("cooking_pot")) {
        errors.push(`${label} tags must include 'cooking_pot'`);
    }
    if (!Array.isArray(r.ingredients) || r.ingredients.length === 0 || r.ingredients.length > 6) {
        errors.push(`${label} ingredients must have 1..6 entries`);
    } else {
        for (const ing of r.ingredients) {
            const choices = Array.isArray(ing) ? ing : [ing];
            for (const c of choices) {
                if (c?.item) assertLocalIdExists(c.item, `${label}.ingredients`);
            }
        }
    }
    if (r.container?.item) assertLocalIdExists(r.container.item, `${label}.container`);
    if (!r.result?.item) {
        errors.push(`${label} missing result.item`);
    } else {
        assertLocalIdExists(r.result.item, `${label}.result`);
    }
    if (typeof r.result?.count === "number" && r.result.count > 1 && r.result.amount !== r.result.count) {
        errors.push(`${label} multi-output recipe should set result.amount equal to result.count`);
    }
}

for (const [i, r] of cuttingBoardRecipes.entries()) {
    const label = `cuttingBoardRecipes[${i}]`;
    if (!r.ingredients) {
        errors.push(`${label} missing ingredients`);
    } else {
        const ings = Array.isArray(r.ingredients) ? r.ingredients : [r.ingredients];
        for (const ing of ings) {
            if (ing?.item) {
                assertLocalIdExists(ing.item, `${label}.ingredients`);
            }
        }
    }
    if (!r.tool || (!r.tool.tag && !r.tool.item)) {
        errors.push(`${label} missing tool.tag or tool.item`);
    }
    if (!Array.isArray(r.result) || r.result.length === 0) {
        errors.push(`${label} missing non-empty result array`);
    } else {
        for (const res of r.result) {
            if (res?.item) assertLocalIdExists(res.item, `${label}.result`);
        }
    }
}

for (const [i, r] of cookRecipes.entries()) {
    const label = `cookRecipes[${i}]`;
    if (typeof r.id !== "string" || !r.id) {
        errors.push(`${label} missing string id`);
    } else if (!r.id.startsWith("#")) {
        assertLocalIdExists(r.id, `${label}.id`);
        if (r.id.startsWith(`${NAMESPACE}:`)) {
            const shortName = r.id.slice(`${NAMESPACE}:`.length);
            const skilletParticle = `${NAMESPACE}:skillet_${shortName}`;
            const stoveParticle = `${NAMESPACE}:stove_${shortName}`;
            if (!definedParticles.has(skilletParticle)) {
                errors.push(`${label} missing skillet particle '${skilletParticle}'`);
            }
            if (!definedParticles.has(stoveParticle)) {
                errors.push(`${label} missing stove particle '${stoveParticle}'`);
            }
        }
    }
    if (typeof r.result !== "string" || !r.result) {
        errors.push(`${label} missing string result`);
    } else {
        assertLocalIdExists(r.result, `${label}.result`);
    }
}

// 7. Validate compatRegistry & custom cookware tables (wok / steamer / hotpot)
const { COMPAT_ADDONS } = await import(
    pathToFileURL(path.join(bpDir, "scripts/data/compatRegistry.js")).href
);
const { WOK_INGREDIENT_GROUPS, WOK_RECIPES } = await import(
    pathToFileURL(path.join(bpDir, "scripts/data/wokRecipes.js")).href
);
const { STEAMER_RECIPES } = await import(
    pathToFileURL(path.join(bpDir, "scripts/data/steamerRecipes.js")).href
);
const { HOTPOT_SHABU_ITEMS } = await import(
    pathToFileURL(path.join(bpDir, "scripts/data/hotpotRecipes.js")).href
);

const coreNamespaces = new Set(["minecraft", "farmersdelight", NAMESPACE]);
const verifiedCompatItems = new Set(
    Object.values(COMPAT_ADDONS).flatMap((a) => a.items ?? [])
);

function assertExternalCompatItemVerified(id, context) {
    if (typeof id !== "string" || !id.includes(":")) return;
    const ns = id.split(":")[0];
    if (coreNamespaces.has(ns)) return;
    if (!verifiedCompatItems.has(id)) {
        errors.push(`${context} references unverified external item '${id}' (not in compatRegistry.js)`);
    }
}

for (const [i, r] of cookingPotRecipes.entries()) {
    for (const ing of r.ingredients ?? []) {
        const choices = Array.isArray(ing) ? ing : [ing];
        for (const c of choices) {
            if (c?.item) assertExternalCompatItemVerified(c.item, `cookingPotRecipes[${i}]`);
        }
    }
}

for (const [grp, list] of Object.entries(WOK_INGREDIENT_GROUPS)) {
    for (const itemId of list) {
        assertLocalIdExists(itemId, `WOK_INGREDIENT_GROUPS.${grp}`);
        assertExternalCompatItemVerified(itemId, `WOK_INGREDIENT_GROUPS.${grp}`);
    }
}

for (const [i, r] of WOK_RECIPES.entries()) {
    assertLocalIdExists(r.id, `WOK_RECIPES[${i}].id`);
    for (const ing of r.ingredients ?? []) {
        if (ing.startsWith("#")) {
            const grp = ing.slice(1);
            if (!WOK_INGREDIENT_GROUPS[grp]) {
                errors.push(`WOK_RECIPES[${i}] references unknown group '${ing}'`);
            }
        } else {
            assertLocalIdExists(ing, `WOK_RECIPES[${i}].ingredients`);
            assertExternalCompatItemVerified(ing, `WOK_RECIPES[${i}].ingredients`);
        }
    }
}

for (const [inputId, meta] of Object.entries(STEAMER_RECIPES)) {
    assertLocalIdExists(inputId, `STEAMER_RECIPES[${inputId}]`);
    assertExternalCompatItemVerified(inputId, `STEAMER_RECIPES[${inputId}]`);
    assertLocalIdExists(meta.result, `STEAMER_RECIPES[${inputId}].result`);
}

for (const inputId of Object.keys(HOTPOT_SHABU_ITEMS)) {
    assertLocalIdExists(inputId, `HOTPOT_SHABU_ITEMS[${inputId}]`);
    assertExternalCompatItemVerified(inputId, `HOTPOT_SHABU_ITEMS[${inputId}]`);
}

// 8. Validate block geometries, square power-of-2 block textures, and destruction particles
function isPow2(n) {
    return Number.isInteger(n) && n > 0 && (n & (n - 1)) === 0;
}
function readPngDims(pngPath) {
    const b = fs.readFileSync(pngPath);
    if (b.length < 24 || b[0] !== 0x89 || b[1] !== 0x50 || b[2] !== 0x4e || b[3] !== 0x47) return null;
    return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

const terrainData = parsedJson.get(path.join(rpDir, "textures/terrain_texture.json"))?.texture_data ?? {};
const terrainPngDims = new Map();
for (const [key, entry] of Object.entries(terrainData)) {
    const raw = entry?.textures;
    const list = Array.isArray(raw) ? raw : typeof raw === "string" ? [raw] : [];
    for (const item of list) {
        const rel = typeof item === "string" ? item : item?.path;
        if (typeof rel !== "string") continue;
        const png = path.join(rpDir, `${rel}.png`);
        if (!fs.existsSync(png)) continue;
        const dims = readPngDims(png);
        if (!dims) {
            errors.push(`Invalid PNG header for terrain texture '${key}': ${rel}.png`);
            continue;
        }
        terrainPngDims.set(key, dims);
        if (dims.w !== dims.h || !isPow2(dims.w)) {
            errors.push(`Block texture '${key}' (${rel}.png) must be square power-of-2, got ${dims.w}x${dims.h}`);
        }
    }
}

function rotateGeoPoint([x, y, z], [px, py, pz], [rx, ry, rz]) {
    let vx = x - px, vy = y - py, vz = z - pz;
    const rad = (d) => (d * Math.PI) / 180;
    const cx = Math.cos(rad(rx)), sx = Math.sin(rad(rx));
    const cy = Math.cos(rad(ry)), sy = Math.sin(rad(ry));
    const cz = Math.cos(rad(rz)), sz = Math.sin(rad(rz));
    let y1 = vy * cx - vz * sx, z1 = vy * sx + vz * cx; vy = y1; vz = z1;
    let x2 = vx * cy + vz * sy, z2 = -vx * sy + vz * cy; vx = x2; vz = z2;
    let x3 = vx * cz - vy * sz, y3 = vx * sz + vy * cz; vx = x3; vy = y3;
    return [vx + px, vy + py, vz + pz];
}

const geoBoundsById = new Map();
for (const geoFile of walk(path.join(rpDir, "models/blocks"), (f) => f.endsWith(".geo.json"))) {
    const rel = path.relative(rootDir, geoFile);
    const geoJson = parsedJson.get(geoFile);
    for (const g of geoJson?.["minecraft:geometry"] ?? []) {
        const d = g?.description ?? {};
        if (d.texture_width !== d.texture_height || !isPow2(d.texture_width)) {
            errors.push(`${rel}: texture_width/texture_height must be square power-of-2, got ${d.texture_width}x${d.texture_height}`);
        }
        const min = [Infinity, Infinity, Infinity];
        const max = [-Infinity, -Infinity, -Infinity];
        for (const bone of g?.bones ?? []) {
            for (const cube of bone?.cubes ?? []) {
                if (Array.isArray(cube?.origin) && Array.isArray(cube?.size)) {
                    const [ox, oy, oz] = cube.origin;
                    const [sx, sy, sz] = cube.size;
                    const inf = cube.inflate ?? 0;
                    const rot = cube.rotation ?? [0, 0, 0];
                    const piv = cube.pivot ?? bone.pivot ?? [0, 0, 0];
                    for (const dx of [0, 1]) {
                        for (const dy of [0, 1]) {
                            for (const dz of [0, 1]) {
                                const pt = rotateGeoPoint(
                                    [ox - inf + dx * (sx + 2 * inf), oy - inf + dy * (sy + 2 * inf), oz - inf + dz * (sz + 2 * inf)],
                                    piv,
                                    rot
                                );
                                for (let a = 0; a < 3; a++) {
                                    min[a] = Math.min(min[a], pt[a]);
                                    max[a] = Math.max(max[a], pt[a]);
                                }
                            }
                        }
                    }
                }
                if (cube?.uv && !Array.isArray(cube.uv)) {
                    for (const [face, fv] of Object.entries(cube.uv)) {
                        const uv = fv?.uv;
                        const sz = fv?.uv_size;
                        if (!Array.isArray(uv) || !Array.isArray(sz)) continue;
                        if (sz[0] < 0 || sz[1] < 0) {
                            errors.push(`${rel} (${bone.name}.${face}): negative uv_size [${sz[0]}, ${sz[1]}] is forbidden`);
                            break;
                        }
                        if (uv[0] < -0.01 || uv[1] < -0.01 || uv[0] + sz[0] > d.texture_width + 0.01 || uv[1] + sz[1] > d.texture_height + 0.01) {
                            errors.push(`${rel} (${bone.name}.${face}): UV out of bounds [${uv[0]},${uv[1]}]+[${sz[0]},${sz[1]}] for ${d.texture_width}x${d.texture_height}`);
                            break;
                        }
                    }
                }
            }
        }
        if (d.identifier && Number.isFinite(min[0])) {
            geoBoundsById.set(d.identifier, { min, max });
        }
    }
}

for (const bpFile of walk(path.join(bpDir, "blocks"), (f) => f.endsWith(".json"))) {
    const rel = path.relative(rootDir, bpFile).replace(/\\/g, "/");
    const j = parsedJson.get(bpFile);
    const blk = j?.["minecraft:block"];
    const baseGeo = blk?.components?.["minecraft:geometry"];
    const baseGeoId = typeof baseGeo === "string" ? baseGeo : baseGeo?.identifier;
    const checkTransformBounds = (geoId, transform, label) => {
        if (!geoId || geoId.startsWith("geometry.minecraft.") || geoId.startsWith("minecraft:geometry.")) return;
        const gb = geoBoundsById.get(geoId);
        if (!gb) {
            errors.push(`${rel} (${label}): geometry '${geoId}' not found in resource_pack/models/blocks/*.geo.json`);
            return;
        }
        const sc = transform?.scale ?? [1, 1, 1];
        const tr = (transform?.translation ?? [0, 0, 0]).map((v) => v * 16);
        const tmin = [0, 1, 2].map((a) => gb.min[a] * sc[a] + tr[a]);
        const tmax = [0, 1, 2].map((a) => gb.max[a] * sc[a] + tr[a]);
        const span = [0, 1, 2].map((a) => tmax[a] - tmin[a]);
        if (
            span.some((s) => s > 30.001) ||
            tmin[0] < -15.001 || tmax[0] > 15.001 ||
            tmin[2] < -15.001 || tmax[2] > 15.001 ||
            tmin[1] < -7.001 || tmax[1] > 23.001
        ) {
            errors.push(`${rel} (${label}): transformed geometry exceeds Bedrock 30x30x30 bounds (min=[${tmin.map((v)=>v.toFixed(2))}], max=[${tmax.map((v)=>v.toFixed(2))}])`);
        }
    };
    checkTransformBounds(baseGeoId, blk?.components?.["minecraft:transformation"], "base");
    const baseMatKeys = Object.keys(blk?.components?.["minecraft:material_instances"] ?? {});
    const perms = blk?.permutations ?? [];
    if (perms.length > 32) {
        errors.push(`${rel}: permutations count (${perms.length}) exceeds budget of 32 (merge identical material/condition states)`);
    }
    const yRotOffset = blk?.description?.traits?.["minecraft:placement_direction"]?.y_rotation_offset ?? 0;
    const hasManualCardinalRot = perms.some(
        (p) => typeof p?.condition === "string" && p.condition.includes("cardinal_direction") && p?.components?.["minecraft:transformation"]?.rotation
    );
    if (yRotOffset !== 0 && hasManualCardinalRot) {
        errors.push(`${rel}: y_rotation_offset (${yRotOffset}) conflicts with manual cardinal_direction rotation permutations (must be 0)`);
    }
    for (const perm of perms) {
        const pg = perm?.components?.["minecraft:geometry"];
        const pgId = typeof pg === "string" ? pg : (pg?.identifier ?? baseGeoId);
        if (perm?.components?.["minecraft:transformation"] || pg) {
            checkTransformBounds(pgId, perm?.components?.["minecraft:transformation"], perm.condition ?? "permutation");
        }
        const pMat = perm?.components?.["minecraft:material_instances"];
        if (pMat && baseMatKeys.includes("*") && !Object.prototype.hasOwnProperty.call(pMat, "*")) {
            errors.push(`${rel} (${perm.condition ?? "permutation"}): minecraft:material_instances overrides base without '*' slot (Bedrock replaces entire component)`);
        }
    }
    if (rel.includes("/crops/")) continue;
    const dp = blk?.components?.["minecraft:destruction_particles"];
    if (dp?.texture) {
        const dims = terrainPngDims.get(dp.texture);
        if (!dims) {
            errors.push(`${rel}: destruction_particles texture '${dp.texture}' not found in terrain_texture.json`);
        } else if (dims.w !== 16 || dims.h !== 16) {
            errors.push(`${rel}: destruction_particles texture '${dp.texture}' should be 16x16, got ${dims.w}x${dims.h}`);
        }
    }
}

// 9. Validate Bedrock recipe schema (no multi-type shapeless array, 1.20+ unlock required)
for (const rf of walk(path.join(bpDir, "recipes"), (f) => f.endsWith(".json"))) {
    const rel = path.relative(rootDir, rf);
    const j = parsedJson.get(rf);
    const fv = parseFloat(j?.format_version ?? "0");
    if (j?.["minecraft:recipe_shapeless"]) {
        const r = j["minecraft:recipe_shapeless"];
        if (Array.isArray(r.result)) errors.push(`${rel}: recipe_shapeless cannot use result array`);
        if (fv >= 1.2 && !r.unlock) errors.push(`${rel}: 1.20+ recipe_shapeless requires unlock`);
    }
    if (j?.["minecraft:recipe_shaped"]) {
        const r = j["minecraft:recipe_shaped"];
        if (fv >= 1.2 && !r.unlock) errors.push(`${rel}: 1.20+ recipe_shaped requires unlock`);
    }
}

// 10. Validate attachables <-> entity geometry <-> animation bone bindings
const entityGeoBones = new Map();
for (const geoFile of [
    ...walk(path.join(rpDir, "models/entity"), (f) => f.endsWith(".geo.json")),
    ...walk(path.join(rpDir, "models/blocks"), (f) => f.endsWith(".geo.json")),
]) {
    const geoJson = parsedJson.get(geoFile);
    for (const g of geoJson?.["minecraft:geometry"] ?? []) {
        const id = g?.description?.identifier;
        if (!id) continue;
        const bones = new Set((g.bones ?? []).map((b) => b?.name).filter(Boolean));
        entityGeoBones.set(id, bones);
    }
}

const animationBones = new Map();
for (const animFile of walk(path.join(rpDir, "animations"), (f) => f.endsWith(".json"))) {
    const animJson = parsedJson.get(animFile);
    for (const [animId, animDef] of Object.entries(animJson?.animations ?? {})) {
        const bones = new Set(Object.keys(animDef?.bones ?? {}));
        animationBones.set(animId, bones);
    }
}

for (const attFile of walk(path.join(rpDir, "attachables"), (f) => f.endsWith(".json"))) {
    const rel = path.relative(rootDir, attFile).replace(/\\/g, "/");
    const desc = parsedJson.get(attFile)?.["minecraft:attachable"]?.description;
    if (!desc) continue;
    const boundGeoIds = Object.values(desc.geometry ?? {}).filter((v) => typeof v === "string");
    const unionBones = new Set();
    for (const gid of boundGeoIds) {
        const bset = entityGeoBones.get(gid);
        if (!bset) {
            errors.push(`${rel}: attachable geometry '${gid}' not found in resource_pack/models/`);
        } else {
            for (const b of bset) unionBones.add(b);
        }
    }
    for (const [alias, animId] of Object.entries(desc.animations ?? {})) {
        if (typeof animId !== "string" || !animId.startsWith("animation.")) continue;
        const reqBones = animationBones.get(animId);
        if (!reqBones) {
            errors.push(`${rel}: attachable animation '${alias}' -> '${animId}' not found in resource_pack/animations/`);
            continue;
        }
        if (boundGeoIds.length > 0) {
            for (const boneName of reqBones) {
                if (!unionBones.has(boneName)) {
                    errors.push(`${rel}: animation '${animId}' targets bone '${boneName}', missing from bound geometry [${boundGeoIds.join(", ")}]`);
                }
            }
        }
    }
}

// 11. Validate all status effect IDs against official Minecraft Bedrock Edition 1.26+ whitelist (38 effects)
const BEDROCK_EFFECT_IDS = new Set([
    "absorption", "bad_omen", "blindness", "breath_of_the_nautilus", "conduit_power",
    "darkness", "fatal_poison", "fire_resistance", "freezing", "haste",
    "health_boost", "hunger", "infested", "instant_damage", "instant_health",
    "invisibility", "jump_boost", "levitation", "mining_fatigue", "nausea",
    "night_vision", "oozing", "poison", "raid_omen", "regeneration",
    "resistance", "saturation", "slow_falling", "slowness", "speed",
    "strength", "trial_omen", "village_hero", "water_breathing", "weakness",
    "weaving", "wind_charged", "wither",
]);

function checkEffectId(rawId, sourceLabel) {
    if (typeof rawId !== "string" || !rawId.trim()) {
        errors.push(`${sourceLabel}: invalid empty status effect ID`);
        return;
    }
    const shortId = rawId.startsWith("minecraft:") ? rawId.slice("minecraft:".length) : rawId;
    if (!BEDROCK_EFFECT_IDS.has(shortId)) {
        errors.push(`${sourceLabel}: unknown/non-Bedrock status effect '${rawId}' (not in MCBE 1.26 38-effect whitelist)`);
    }
}

const { FOOD_EFFECTS } = await import(pathToFileURL(path.join(bpDir, "scripts/data/foodEffects.js")).href);
for (const [foodId, cfg] of Object.entries(FOOD_EFFECTS)) {
    for (const eff of cfg.extraEffects ?? []) {
        checkEffectId(eff?.id, `foodEffects.js[${foodId}].extraEffects`);
    }
    for (const effId of cfg.clearEffects ?? []) {
        checkEffectId(effId, `foodEffects.js[${foodId}].clearEffects`);
    }
}

const { HOTPOT_BROTHS } = await import(pathToFileURL(path.join(bpDir, "scripts/data/hotpotRecipes.js")).href);
for (const [brothId, cfg] of Object.entries(HOTPOT_BROTHS)) {
    for (const eff of cfg.extraEffects ?? []) {
        checkEffectId(eff?.id, `hotpotRecipes.js[${brothId}].extraEffects`);
    }
    for (const effId of cfg.clearEffects ?? []) {
        checkEffectId(effId, `hotpotRecipes.js[${brothId}].clearEffects`);
    }
}

const effectCallRe = /\b(?:addEffect|removeEffect|getEffect)\s*\(\s*["']([^"']+)["']/g;
for (const jsFile of jsFiles) {
    const rel = path.relative(rootDir, jsFile).replace(/\\/g, "/");
    const src = fs.readFileSync(jsFile, "utf8");
    let m;
    while ((m = effectCallRe.exec(src)) !== null) {
        checkEffectId(m[1], `${rel} (${m[0]})`);
    }
    // Ban silent empty catch around effect calls
    if (/(?:addEffect|removeEffect|getEffect)[\s\S]{0,220}catch\s*(?:\([^)]*\))?\s*\{\s*\}/.test(src)) {
        errors.push(`${rel}: silent empty catch {} swallowing addEffect/removeEffect/getEffect error`);
    }
}

// 12. Validate resource_pack/blocks.json covers every BP block with a sound entry
const rpBlocksJson = parsedJson.get(path.join(rpDir, "blocks.json")) ?? {};
for (const bpFile of walk(path.join(bpDir, "blocks"), (f) => f.endsWith(".json"))) {
    const rel = path.relative(rootDir, bpFile).replace(/\\/g, "/");
    const blockId = parsedJson.get(bpFile)?.["minecraft:block"]?.description?.identifier;
    if (!blockId) continue;
    const rpEntry = rpBlocksJson[blockId];
    if (!rpEntry || typeof rpEntry.sound !== "string" || !rpEntry.sound.trim()) {
        errors.push(`${rel}: block '${blockId}' missing 'sound' entry in resource_pack/blocks.json`);
    }
}

// 13. Validate resource_pack/ui/cooking_pot.json recipe count matches cookingPotRecipes
const cookingPotUi = parsedJson.get(path.join(rpDir, "ui/cooking_pot.json")) ?? {};
let uiPotRecipeCount = 0;
for (const [k, v] of Object.entries(cookingPotUi)) {
    if (!k.startsWith("chinesedelight_recipe_part_") || !Array.isArray(v?.controls)) continue;
    for (const ctrl of v.controls) {
        if (Object.keys(ctrl).some((ck) => ck.endsWith("@cooking_pot.cooking_pot_recipe"))) {
            uiPotRecipeCount++;
        }
    }
}
if (uiPotRecipeCount !== cookingPotRecipes.length) {
    errors.push(`resource_pack/ui/cooking_pot.json: UI recipe count (${uiPotRecipeCount}) !== cookingPotRecipes.length (${cookingPotRecipes.length})`);
}

// 14. Enforce Issue #7: zero chinesedelight:* tags in items/blocks/scripts
for (const itemFile of walk(path.join(bpDir, "items"), (f) => f.endsWith(".json"))) {
    const rel = path.relative(rootDir, itemFile).replace(/\\/g, "/");
    const tags = parsedJson.get(itemFile)?.["minecraft:item"]?.components?.["minecraft:tags"]?.tags ?? [];
    for (const t of tags) {
        if (typeof t === "string" && t.startsWith("chinesedelight:")) {
            errors.push(`${rel}: forbidden chinesedelight:* tag '${t}' (must use farmersdelight:*)`);
        }
    }
}
for (const bpFile of walk(path.join(bpDir, "blocks"), (f) => f.endsWith(".json"))) {
    const rel = path.relative(rootDir, bpFile).replace(/\\/g, "/");
    const comps = parsedJson.get(bpFile)?.["minecraft:block"]?.components ?? {};
    for (const k of Object.keys(comps)) {
        if (k.startsWith("tag:chinesedelight:")) {
            errors.push(`${rel}: forbidden block tag '${k}' (must use farmersdelight:*)`);
        }
    }
}

// 15. Enforce Issue #8-5: no comfortSec / nourishSec legacy fields in foodEffects / hotpotRecipes
for (const [foodId, cfg] of Object.entries(FOOD_EFFECTS)) {
    if ("comfortSec" in cfg || "nourishSec" in cfg) {
        errors.push(`foodEffects.js[${foodId}]: legacy comfortSec/nourishSec field must be removed`);
    }
}
for (const [brothId, cfg] of Object.entries(HOTPOT_BROTHS)) {
    if ("comfortSec" in cfg || "nourishSec" in cfg) {
        errors.push(`hotpotRecipes.js[${brothId}]: legacy comfortSec/nourishSec field must be removed`);
    }
}

// 16. Enforce 1.16.0+ format_version on any .geo.json bone using "binding"
function parseSemver(v) {
    return String(v ?? "0.0.0").split(".").map((n) => parseInt(n, 10) || 0);
}
function isSemverAtLeast(v, minTuple) {
    const a = parseSemver(v);
    for (let i = 0; i < 3; i++) {
        if ((a[i] ?? 0) !== (minTuple[i] ?? 0)) return (a[i] ?? 0) > (minTuple[i] ?? 0);
    }
    return true;
}
for (const geoFile of walk(path.join(rpDir, "models"), (f) => f.endsWith(".geo.json"))) {
    const rel = path.relative(rootDir, geoFile).replace(/\\/g, "/");
    const data = parsedJson.get(geoFile);
    if (!data) continue;
    const geos = Array.isArray(data["minecraft:geometry"]) ? data["minecraft:geometry"] : [];
    const hasBinding = geos.some((g) => (g.bones ?? []).some((b) => typeof b.binding === "string" && b.binding.trim()));
    if (hasBinding && !isSemverAtLeast(data.format_version, [1, 16, 0])) {
        errors.push(`${rel}: bone uses "binding" but format_version is "${data.format_version}" (must be >= "1.16.0")`);
    }
}

// 17. Prevent Bedrock Z-fighting: fail if intersecting axis-aligned cubes have near-coplanar faces (< 0.08 model units)
const Z_FIGHT_EPS = 0.08;
for (const geoFile of walk(path.join(rpDir, "models"), (f) => f.endsWith(".geo.json"))) {
    const rel = path.relative(rootDir, geoFile).replace(/\\/g, "/");
    const data = parsedJson.get(geoFile);
    if (!data) continue;
    const geos = Array.isArray(data["minecraft:geometry"]) ? data["minecraft:geometry"] : [];
    for (const g of geos) {
        const groups = new Map();
        for (const b of g.bones ?? []) {
            const rot = (b.rotation ?? [0, 0, 0]).join(",");
            const piv = rot === "0,0,0" ? "0,0,0" : (b.pivot ?? [0, 0, 0]).join(",");
            const key = `${rot}|${piv}`;
            if (!groups.has(key)) groups.set(key, []);
            (b.cubes ?? []).forEach((c, idx) => {
                if (Array.isArray(c.rotation) && c.rotation.some((v) => v !== 0)) return;
                if (!Array.isArray(c.origin) || !Array.isArray(c.size)) return;
                const [ox, oy, oz] = c.origin;
                const [sx, sy, sz] = c.size;
                const inf = c.inflate ?? 0;
                groups.get(key).push({
                    bone: b.name,
                    idx,
                    box: [ox - inf, ox + sx + inf, oy - inf, oy + sy + inf, oz - inf, oz + sz + inf],
                });
            });
        }
        for (const cubes of groups.values()) {
            for (let i = 0; i < cubes.length; i++) {
                for (let j = i + 1; j < cubes.length; j++) {
                    const a = cubes[i];
                    const b = cubes[j];
                    // Mutually exclusive liquid-level bones in dipping_bowl
                    if (rel.includes("dipping_bowl") && a.bone.startsWith("dip_") && b.bone.startsWith("dip_") && a.bone !== b.bone) {
                        continue;
                    }
                    const [ax0, ax1, ay0, ay1, az0, az1] = a.box;
                    const [bx0, bx1, by0, by1, bz0, bz1] = b.box;
                    const ox = Math.min(ax1, bx1) - Math.max(ax0, bx0);
                    const oy = Math.min(ay1, by1) - Math.max(ay0, by0);
                    const oz = Math.min(az1, bz1) - Math.max(az0, bz0);
                    if (ox > 0.001 && oy > 0.001 && oz > 0.001) {
                        const nearFaces = [
                            ["x0", Math.abs(ax0 - bx0)],
                            ["x1", Math.abs(ax1 - bx1)],
                            ["y0", Math.abs(ay0 - by0)],
                            ["y1", Math.abs(ay1 - by1)],
                            ["z0", Math.abs(az0 - bz0)],
                            ["z1", Math.abs(az1 - bz1)],
                        ].filter(([, d]) => d < Z_FIGHT_EPS);
                        if (nearFaces.length > 0) {
                            const detail = nearFaces.map(([k, d]) => `${k}=${d.toFixed(3)}`).join(",");
                            errors.push(`${rel}: Z-fighting risk between ${a.bone}[${a.idx}] and ${b.bone}[${b.idx}] (${detail} < ${Z_FIGHT_EPS})`);
                        }
                    }
                }
            }
        }
    }
}

// 18. Enforce version consistency across BP/RP manifest.json and README.md
const bpManifestForVer = parsedJson.get(path.join(bpDir, "manifest.json"));
const rpManifestForVer = parsedJson.get(path.join(rpDir, "manifest.json"));
const bpVerArr = bpManifestForVer?.header?.version;
const rpVerArr = rpManifestForVer?.header?.version;
if (Array.isArray(bpVerArr) && Array.isArray(rpVerArr)) {
    const bpVerStr = bpVerArr.join(".");
    const rpVerStr = rpVerArr.join(".");
    if (bpVerStr !== rpVerStr) {
        errors.push(`manifest version mismatch: BP header.version (${bpVerStr}) !== RP header.version (${rpVerStr})`);
    }
    const readmePath = path.join(rootDir, "README.md");
    if (fs.existsSync(readmePath)) {
        const readmeText = fs.readFileSync(readmePath, "utf8");
        const verMatch = readmeText.match(/当前版本[：*`:\s]+v?(\d+\.\d+\.\d+)/);
        if (!verMatch) {
            errors.push(`README.md: missing version declaration matching "当前版本 ... vX.Y.Z"`);
        } else if (verMatch[1] !== bpVerStr) {
            errors.push(`README.md: declared version (v${verMatch[1]}) !== manifest header.version (v${bpVerStr})`);
        }
    }
}

if (errors.length > 0) {
    console.error("Validation FAILED:");
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
}

console.log(
    `Validation OK: ${jsonFiles.length} JSON files, ${jsFiles.length} JS scripts, ` +
    `definedIds=${definedIds.size}, particles=${definedParticles.size}, ` +
    `recipes(pot=${cookingPotRecipes.length}, board=${cuttingBoardRecipes.length}, cook=${cookRecipes.length})`
);
