import { build } from "esbuild";
import fs from "node:fs";
const folder = "custom_components/modern_schedule";
const version = JSON.parse(fs.readFileSync("package.json")).version;
const path = folder + "/manifest.json";
const manifest = JSON.parse(fs.readFileSync(path));
if (process.argv.includes("--sync")) {
  manifest.version = version;
  fs.writeFileSync(path, JSON.stringify(manifest, null, 2) + "\n");
  const init = folder + "/__init__.py";
  fs.writeFileSync(
    init,
    fs
      .readFileSync(init, "utf8")
      .replace(/panel.js\?v=[0-9.]+/g, "panel.js?v=" + version),
  );
  fs.writeFileSync(
    "README.md",
    fs
      .readFileSync("README.md", "utf8")
      .replace(/panel.js\?v=[0-9.]+/g, "panel.js?v=" + version)
      .replace(/releases\/download\/v[0-9.]+\//g, "releases/download/v" + version + "/")
      .replace(/Modern-Schedule v[0-9.]+ herunterladen/g, "Modern-Schedule v" + version + " herunterladen")
      .replace(/^# Modern-Schedule .+$/m, "# Modern-Schedule " + version),
  );
}
if (manifest.version !== version)
  throw Error("Manifestversion stimmt nicht überein");
for (const file of fs.readdirSync(folder + "/frontend")) {
  if (/^(native|chunk)-[A-Z0-9]+\.js$/.test(file))
    fs.unlinkSync(folder + "/frontend/" + file);
}
await build({
  entryPoints: ["src/panel.ts"],
  bundle: true,
  splitting: true,
  format: "esm",
  outdir: folder + "/frontend",
  target: "es2022",
  define: { __VERSION__: JSON.stringify(version) },
  minify: true,
});
