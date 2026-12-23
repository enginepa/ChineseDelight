#!/usr/bin/env node
/**
 * 中餐乐事（ChineseDelight）全附属 + 多加载顺序矩阵自动化测试脚本。
 *
 * 用法：
 *   node tests/e2e-compat-matrix.mjs --bds <BDS目录> --fd-bp <农夫乐事BP> --fd-rp <农夫乐事RP> --compat-dir <兄弟附属.mcaddon目录> [--work-dir <临时解压目录>]
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { safeRemoveTree } from "./e2e-bds.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const CD_BP_DIR = path.join(PROJECT_ROOT, "behavior_pack");
const CD_RP_DIR = path.join(PROJECT_ROOT, "resource_pack");

function parseArgs(argv) {
    const out = {
        bds: process.env.BDS_DIR || "",
        fdBp: process.env.FD_BP_DIR || "",
        fdRp: process.env.FD_RP_DIR || "",
        compatDir: process.env.COMPAT_DIR || "",
        workDir: path.join(os.tmpdir(), "cd-compat-matrix"),
        timeoutSec: 180,
        staticOnly: false
    };
    for (let i = 2; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === "--bds" && argv[i + 1]) out.bds = argv[++i];
        else if (arg === "--fd-bp" && argv[i + 1]) out.fdBp = argv[++i];
        else if (arg === "--fd-rp" && argv[i + 1]) out.fdRp = argv[++i];
        else if (arg === "--compat-dir" && argv[i + 1]) out.compatDir = argv[++i];
        else if (arg === "--work-dir" && argv[i + 1]) out.workDir = argv[++i];
        else if (arg === "--timeout" && argv[i + 1]) out.timeoutSec = Number(argv[++i]) || 180;
        else if (arg === "--static-only") out.staticOnly = true;
    }
    return out;
}

function readJson(filePath) {
    const raw = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
    return JSON.parse(raw);
}

function extractArchive(archivePath, destDir) {
    safeRemoveTree(destDir);
    fs.mkdirSync(destDir, { recursive: true });
    execFileSync("tar", ["-xf", archivePath, "-C", destDir], { stdio: "pipe" });
    // 若内部嵌套 .mcpack，继续解压
    for (const entry of fs.readdirSync(destDir, { withFileTypes: true })) {
        if (entry.isFile() && /\.(mcpack|zip)$/i.test(entry.name)) {
            const subArchive = path.join(destDir, entry.name);
            const subDir = path.join(destDir, entry.name.replace(/\.(mcpack|zip)$/i, ""));
            fs.mkdirSync(subDir, { recursive: true });
            execFileSync("tar", ["-xf", subArchive, "-C", subDir], { stdio: "pipe" });
        }
    }
}

function findManifests(rootDir) {
    const found = [];
    const stack = [rootDir];
    while (stack.length) {
        const cur = stack.pop();
        for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
            const full = path.join(cur, entry.name);
            if (entry.isDirectory()) {
                stack.push(full);
            } else if (entry.isFile() && entry.name === "manifest.json") {
                found.push(cur);
            }
        }
    }
    return found;
}

function classifyPack(packDir, slug) {
    const manifest = readJson(path.join(packDir, "manifest.json"));
    const moduleTypes = new Set((manifest.modules || []).map((m) => m.type));
    const kind = moduleTypes.has("resources") ? "RP" : "BP";
    return {
        slug,
        kind,
        dir: packDir,
        folderName: `Compat_${slug}_${kind}`,
        name: manifest.header?.name || slug,
        uuid: manifest.header.uuid,
        version: manifest.header.version,
        minEngineVersion: manifest.header?.min_engine_version || null,
        hasScript: moduleTypes.has("script")
    };
}

function walkRelFiles(rootDir, base = "") {
    const res = [];
    if (!fs.existsSync(rootDir)) return res;
    for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
        const full = path.join(rootDir, entry.name);
        const rel = base ? `${base}/${entry.name}` : entry.name;
        if (entry.isDirectory()) res.push(...walkRelFiles(full, rel));
        else if (entry.isFile()) res.push(rel.replace(/\\/g, "/"));
    }
    return res;
}

/** 静态全量 11 包冲突与覆盖矩阵分析（覆盖全部 11! 排序等价类） */
function runStaticConflictAudit(allBps, allRps) {
    const analyzeGroup = (packs, label) => {
        const fileOwners = new Map();
        const itemIds = new Map();
        const blockIds = new Map();
        const recipeIds = new Map();

        for (const p of packs) {
            const files = walkRelFiles(p.dir);
            for (const rel of files) {
                if (rel === "manifest.json" || rel === "pack_icon.png" || rel.startsWith("texts/")) continue;
                if (!fileOwners.has(rel)) fileOwners.set(rel, []);
                fileOwners.get(rel).push(p.slug);

                if (label === "BP" && rel.endsWith(".json")) {
                    try {
                        const json = readJson(path.join(p.dir, rel));
                        const itemId = json?.["minecraft:item"]?.description?.identifier;
                        if (itemId) {
                            if (!itemIds.has(itemId)) itemIds.set(itemId, []);
                            itemIds.get(itemId).push(p.slug);
                        }
                        const blockId = json?.["minecraft:block"]?.description?.identifier;
                        if (blockId) {
                            if (!blockIds.has(blockId)) blockIds.set(blockId, []);
                            blockIds.get(blockId).push(p.slug);
                        }
                        const rObj = json?.["minecraft:recipe_shaped"] || json?.["minecraft:recipe_shapeless"] || json?.["minecraft:recipe_furnace"];
                        const recipeId = rObj?.description?.identifier;
                        if (recipeId) {
                            if (!recipeIds.has(recipeId)) recipeIds.set(recipeId, []);
                            recipeIds.get(recipeId).push(p.slug);
                        }
                    } catch {
                        // 忽略带注释的非标准 JSON
                    }
                }
            }
        }

        const collisions = [];
        for (const [rel, owners] of fileOwners.entries()) {
            if (owners.length > 1 && owners.includes("chinesedelight")) {
                collisions.push({ file: rel, owners });
            }
        }
        const dupItems = [...itemIds.entries()].filter(([, o]) => o.length > 1 && o.includes("chinesedelight"));
        const dupBlocks = [...blockIds.entries()].filter(([, o]) => o.length > 1 && o.includes("chinesedelight"));
        const dupRecipes = [...recipeIds.entries()].filter(([, o]) => o.length > 1 && o.includes("chinesedelight"));

        return { collisions, dupItems, dupBlocks, dupRecipes };
    };

    const bpAudit = analyzeGroup(allBps, "BP");
    const rpAudit = analyzeGroup(allRps, "RP");
    return { bpAudit, rpAudit };
}

function main() {
    const args = parseArgs(process.argv);
    if (!args.compatDir || !fs.existsSync(args.compatDir)) {
        console.error("缺少有效的 --compat-dir 目录");
        process.exit(2);
    }

    fs.mkdirSync(args.workDir, { recursive: true });
    const unpackedRoot = path.join(args.workDir, "unpacked");
    const archives = fs.readdirSync(args.compatDir)
        .filter((f) => /\.mcaddon$/i.test(f))
        .sort();

    console.log(`[Matrix] Unpacking ${archives.length} sibling .mcaddon archives...`);
    const siblingBps = [];
    const siblingRps = [];
    for (const file of archives) {
        const slug = file.replace(/\.mcaddon$/i, "");
        const dest = path.join(unpackedRoot, slug);
        extractArchive(path.join(args.compatDir, file), dest);
        const dirs = findManifests(dest);
        for (const d of dirs) {
            const pack = classifyPack(d, slug);
            if (pack.kind === "BP") siblingBps.push(pack);
            else siblingRps.push(pack);
        }
    }

    const cdBp = classifyPack(CD_BP_DIR, "chinesedelight");
    const cdRp = classifyPack(CD_RP_DIR, "chinesedelight");
    const fdBp = classifyPack(args.fdBp, "farmersdelight");
    const fdRp = classifyPack(args.fdRp, "farmersdelight");

    const allBps = [cdBp, fdBp, ...siblingBps];
    const allRps = [cdRp, fdRp, ...siblingRps];
    console.log(`[Matrix] Loaded packs: ${allBps.length} BPs, ${allRps.length} RPs (CD + FD + ${siblingBps.length} sibling BPs / ${siblingRps.length} sibling RPs).`);

    // 1. 静态全量冲突分析
    const staticAudit = runStaticConflictAudit(allBps, allRps);
    console.log("\n=== Static 11-Pack Conflict Audit (ChineseDelight vs All) ===");
    console.log(`- BP file collisions involving CD: ${staticAudit.bpAudit.collisions.length}`);
    for (const c of staticAudit.bpAudit.collisions) console.log(`  * BP ${c.file} -> [${c.owners.join(", ")}]`);
    console.log(`- BP duplicate IDs involving CD: items=${staticAudit.bpAudit.dupItems.length}, blocks=${staticAudit.bpAudit.dupBlocks.length}, recipes=${staticAudit.bpAudit.dupRecipes.length}`);
    console.log(`- RP file collisions involving CD: ${staticAudit.rpAudit.collisions.length}`);
    for (const c of staticAudit.rpAudit.collisions) console.log(`  * RP ${c.file} -> [${c.owners.join(", ")}]`);

    if (args.staticOnly) {
        process.exit(0);
    }

    if (!args.bds || !args.fdBp || !args.fdRp) {
        console.error("运行实机 BDS 矩阵需要 --bds --fd-bp --fd-rp");
        process.exit(2);
    }

    // 2. 构造 5 组代表性加载顺序（覆盖 CD/FD/9附属 全部相对上下位置与交错关系）
    const sibBpRev = [...siblingBps].reverse();
    const sibRpRev = [...siblingRps].reverse();
    const midBpA = siblingBps.slice(0, 4);
    const midBpB = siblingBps.slice(4, 7);
    const midBpC = siblingBps.slice(7);
    const midRpA = siblingRps.slice(0, 4);
    const midRpB = siblingRps.slice(4, 7);
    const midRpC = siblingRps.slice(7);

    const scenarios = [
        {
            name: "S1_cd_top_fd_bottom",
            desc: "标准推荐序：ChineseDelight 置顶 -> 9 附属 -> FarmersDelight 置底",
            bps: [cdBp, ...siblingBps, fdBp],
            rps: [cdRp, ...siblingRps, fdRp]
        },
        {
            name: "S2_fd_top_cd_bottom",
            desc: "完全倒序：FarmersDelight 置顶 -> 9 附属 -> ChineseDelight 置底",
            bps: [fdBp, ...siblingBps, cdBp],
            rps: [fdRp, ...siblingRps, cdRp]
        },
        {
            name: "S3_siblings_top_cd_mid_fd_bottom",
            desc: "兄弟附属置顶 -> ChineseDelight 中间 -> FarmersDelight 置底",
            bps: [...siblingBps, cdBp, fdBp],
            rps: [...siblingRps, cdRp, fdRp]
        },
        {
            name: "S4_fd_top_cd_mid_siblings_rev",
            desc: "FarmersDelight 置顶 -> ChineseDelight 中间 -> 9 附属倒序置底",
            bps: [fdBp, cdBp, ...sibBpRev],
            rps: [fdRp, cdRp, ...sibRpRev]
        },
        {
            name: "S5_interleaved_mix",
            desc: "交错乱序：4 附属 -> FD -> 3 附属 -> CD -> 2 附属",
            bps: [...midBpA, fdBp, ...midBpB, cdBp, ...midBpC],
            rps: [...midRpA, fdRp, ...midRpB, cdRp, ...midRpC]
        }
    ];

    const extraBps = siblingBps.map((p) => ({ folderName: p.folderName, dir: p.dir }));
    const extraRps = siblingRps.map((p) => ({ folderName: p.folderName, dir: p.dir }));

    const matrixResults = [];
    for (let i = 0; i < scenarios.length; i++) {
        const sc = scenarios[i];
        console.log(`\n[Matrix] (${i + 1}/${scenarios.length}) Running ${sc.name}: ${sc.desc}`);
        const cfgPath = path.join(args.workDir, `pack-config-${sc.name}.json`);
        const sumPath = path.join(args.workDir, `summary-${sc.name}.json`);
        fs.writeFileSync(cfgPath, JSON.stringify({
            extraBps,
            extraRps,
            worldBps: sc.bps.map((p) => ({ pack_id: p.uuid, version: p.version })),
            worldRps: sc.rps.map((p) => ({ pack_id: p.uuid, version: p.version }))
        }, null, 2), "utf8");

        const proc = spawnSync(process.execPath, [
            path.join(__dirname, "e2e-bds.mjs"),
            "--bds", args.bds,
            "--run-dir", path.join(args.workDir, "bds-run"),
            "--fd-bp", args.fdBp,
            "--fd-rp", args.fdRp,
            "--timeout", String(args.timeoutSec),
            "--pack-config", cfgPath,
            "--summary-json", sumPath
        ], { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 });

        if (!fs.existsSync(sumPath)) {
            console.error(`[Matrix] ${sc.name} did not produce summary JSON (status=${proc.status}, err=${proc.error?.message || "none"})`);
            if (proc.stderr) console.error(proc.stderr.slice(-800));
            if (proc.stdout) console.error(proc.stdout.slice(-800));
        }

        let summary = null;
        if (fs.existsSync(sumPath)) {
            summary = readJson(sumPath);
        }
        const expectedSuites = summary?.suitesTotal ?? 6;
        const cdOk = Boolean(summary && summary.suitesPassed === expectedSuites && summary.cdErrors.length === 0 && !summary.timedOut);
        matrixResults.push({
            scenario: sc.name,
            desc: sc.desc,
            exitCode: proc.status,
            activePackStackCount: summary?.activePackStackCount ?? 0,
            totalPotRecipesLoaded: summary?.totalPotRecipesLoaded ?? 0,
            suitesPassed: summary?.suitesPassed ?? 0,
            suitesTotal: expectedSuites,
            cdErrorsCount: summary?.cdErrors?.length ?? -1,
            otherErrorsCount: summary?.otherErrors?.length ?? -1,
            cdOk,
            cdErrors: summary?.cdErrors || [],
            otherErrorsSample: (summary?.otherErrors || []).slice(0, 5)
        });
        console.log(`[Matrix] ${sc.name} => packs=${summary?.activePackStackCount ?? 0}, potRecipes=${summary?.totalPotRecipesLoaded ?? 0}, suites=${summary?.suitesPassed ?? 0}/5, cdErrors=${summary?.cdErrors?.length ?? "?"}, otherAddonErrors=${summary?.otherErrors?.length ?? "?"}, cdOk=${cdOk}`);
    }

    const reportPath = path.join(args.workDir, "matrix-report.json");
    fs.writeFileSync(reportPath, JSON.stringify({ staticAudit, matrixResults }, null, 2), "utf8");

    console.log("\n================ 11-Pack Load-Order Matrix Summary ================");
    for (const r of matrixResults) {
        console.log(`- ${r.scenario}: ${r.cdOk ? "PASS" : "FAIL"} | suites=${r.suitesPassed}/5 | cdErrors=${r.cdErrorsCount} | otherErrors=${r.otherErrorsCount}`);
        if (r.cdErrors.length) {
            for (const e of r.cdErrors.slice(0, 5)) console.log(`    [CD_ERR] ${e}`);
        }
        if (r.otherErrorsSample.length) {
            for (const e of r.otherErrorsSample.slice(0, 3)) console.log(`    [OTHER]  ${e}`);
        }
    }
    console.log(`Full JSON report: ${reportPath}`);

    const allCdOk = matrixResults.every((r) => r.cdOk);
    process.exit(allCdOk ? 0 : 1);
}

main();
