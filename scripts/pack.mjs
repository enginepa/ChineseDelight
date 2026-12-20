import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const bpManifestPath = path.join(rootDir, "behavior_pack", "manifest.json");
const bpManifest = JSON.parse(fs.readFileSync(bpManifestPath, "utf8"));
const version = (bpManifest.header?.version ?? [0, 1, 0]).join(".");
const gameVersion = (bpManifest.header?.min_engine_version ?? [1, 26, 0]).join(".");

// Run validation first
execFileSync(process.execPath, [path.join(rootDir, "tests", "validate.mjs")], {
    stdio: "inherit",
});

const distDir = path.join(rootDir, "dist");
fs.mkdirSync(distDir, { recursive: true });
const outFile = path.join(distDir, `ChineseDelight-v${version}-${gameVersion}.mcaddon`);
if (fs.existsSync(outFile)) fs.unlinkSync(outFile);

// Use .NET ZipFile with forward slashes strictly packaging behavior_pack and resource_pack
const psScript = `
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = '${rootDir.replace(/'/g, "''")}'
$outFile = '${outFile.replace(/'/g, "''")}'
$zip = [System.IO.Compression.ZipFile]::Open($outFile, [System.IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($pack in @('behavior_pack', 'resource_pack')) {
        $packDir = Join-Path $root $pack
        Get-ChildItem -Path $packDir -Recurse -File | ForEach-Object {
            $rel = $_.FullName.Substring($root.Length + 1).Replace('\\', '/')
            [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
        }
    }
} finally {
    $zip.Dispose()
}
`;

execFileSync("powershell", ["-NoProfile", "-Command", psScript], { stdio: "inherit" });
console.log(`Packed clean archive: ${path.relative(rootDir, outFile)}`);
