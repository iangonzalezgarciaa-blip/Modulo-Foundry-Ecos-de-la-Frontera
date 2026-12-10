const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

function parseVersion(value) {
  const match = String(value ?? "").match(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/);
  if (!match) throw new Error("Versión semántica inválida: " + value);
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]) };
}

function compareVersions(a, b) {
  const x = typeof a === "string" ? parseVersion(a) : a;
  const y = typeof b === "string" ? parseVersion(b) : b;
  for (const key of ["major", "minor", "patch"]) {
    if (x[key] !== y[key]) return x[key] < y[key] ? -1 : 1;
  }
  return 0;
}

function formatVersion(v) {
  return v.major + "." + v.minor + "." + v.patch;
}

function incrementPatch(value) {
  const v = typeof value === "string" ? parseVersion(value) : value;
  return formatVersion({ ...v, patch: v.patch + 1 });
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), relativePath), "utf8"));
}

function writeJson(relativePath, value) {
  fs.writeFileSync(path.join(process.cwd(), relativePath), JSON.stringify(value, null, 2) + "\n");
}

function replaceVersionInHeading(relativePath, version) {
  const absolute = path.join(process.cwd(), relativePath);
  if (!fs.existsSync(absolute)) return;
  const text = fs.readFileSync(absolute, "utf8");
  const index = text.indexOf("\n");
  if (index < 0) return;
  const firstLine = text.slice(0, index).replace(/\b\d+\.\d+\.\d+\b/g, version);
  fs.writeFileSync(absolute, firstLine + text.slice(index));
}

function addChangelogEntry(version, head, subject) {
  const file = path.join(process.cwd(), "CHANGELOG.md");
  let content = fs.readFileSync(file, "utf8");
  const exists = new RegExp("^##\\s+" + version.replace(/\./g, "\\.") + "(?:\\s|$)", "m").test(content);
  if (exists) return;
  const date = new Date().toISOString().slice(0, 10);
  const entry = [
    "## " + version + " — " + date,
    "",
    "- Actualización automática de Ecos desde main (" + head.slice(0, 7) + "): " + subject + ". Consulta los commits incluidos para el detalle de los cambios.",
    ""
  ].join("\n");
  fs.writeFileSync(file, entry + content);
}

function emit(values) {
  const output = process.env.GITHUB_OUTPUT;
  if (output) fs.appendFileSync(output, Object.entries(values).map(([k, v]) => k + "=" + v).join("\n") + "\n");
  process.stdout.write(JSON.stringify(values) + "\n");
}

function main() {
  const head = git("rev-parse", "HEAD");
  const tags = git("tag", "--list", "v[0-9]*")
    .split(/\r?\n/).map(x => x.trim()).filter(Boolean)
    .map(tag => ({ tag, version: tag.slice(1) }))
    .filter(x => /^\d+\.\d+\.\d+$/.test(x.version))
    .sort((a, b) => compareVersions(b.version, a.version));
  const latest = tags[0] ?? null;
  const latestSha = latest ? git("rev-list", "-n", "1", latest.tag) : null;

  const manifest = readJson("module.json");
  const pkg = readJson("package.json");
  const currentModule = parseVersion(manifest.version);
  const currentPackage = parseVersion(pkg.version);
  const currentHighest = compareVersions(currentModule, currentPackage) >= 0 ? currentModule : currentPackage;

  if (latest && head === latestSha
      && compareVersions(currentModule, latest.version) === 0
      && compareVersions(currentPackage, latest.version) === 0) {
    emit({ release: "false", version: latest.version, sha: head, reason: "HEAD ya tiene una release publicada." });
    return;
  }

  let version;
  if (latest && compareVersions(currentHighest, latest.version) > 0) {
    // Conserva un incremento manual si cualquiera de los manifiestos ya está por delante del último tag.
    version = formatVersion(currentHighest);
  } else if (latest) {
    version = incrementPatch(latest.version);
  } else {
    version = formatVersion(currentHighest);
  }

  manifest.version = version;
  const origin = String(manifest.url ?? "").replace(/\/+$/, "");
  if (!origin) throw new Error("module.json necesita un campo url para preparar el manifiesto de actualización.");
  manifest.manifest = origin + "/releases/latest/download/module.json";
  manifest.download = origin + "/releases/download/v" + version + "/ecos-frontera-" + version + ".zip";
  pkg.version = version;

  const baseline = readJson("tools/text-baseline.json");
  baseline.versionActual = version;

  writeJson("module.json", manifest);
  writeJson("package.json", pkg);
  writeJson("tools/text-baseline.json", baseline);
  addChangelogEntry(version, head, git("log", "-1", "--pretty=%s"));
  replaceVersionInHeading("docs/COBERTURA_CATALOGO.md", version);
  replaceVersionInHeading("docs/PRUEBAS_REALES_3.4.md", version);

  emit({ release: "true", version, sha: head, reason: latest ? "Nuevo commit en main." : "Primera publicación etiquetada." });
}

if (require.main === module) main();

module.exports = { parseVersion, compareVersions, formatVersion, incrementPatch };
