/** Publicación idempotente: adjunta ZIP y manifiesto antes de publicar el borrador. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

function resolverRepo(context = {}, repositoryEnv = process.env.GITHUB_REPOSITORY) {
  const delContexto = context?.repo ?? {};
  const partes = String(repositoryEnv ?? "").trim().split("/");
  const owner = delContexto.owner || partes[0];
  const repo = delContexto.repo || partes[1];
  if (!owner || !repo || partes.length > 2) {
    throw new Error("No se pudo determinar el repositorio de GitHub; se esperaba context.repo o GITHUB_REPOSITORY=owner/repo.");
  }
  return { owner, repo };
}

module.exports = async function publicar({ github, context, core, root = process.cwd() }) {
  const manifestData = fs.readFileSync(path.join(root, 'module.json'));
  const manifest = JSON.parse(manifestData.toString('utf8'));
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const version = manifest.version;
  if (!/^\d+\.\d+\.\d+$/.test(version) || pkg.version !== version) throw Error('Versión inválida o distinta entre los manifiestos.');
  const tag = `v${version}`, nombre = `ecos-frontera-${version}.zip`;
  const { owner, repo } = resolverRepo(context);
  const origen = `https://github.com/${owner}/${repo}`;
  if (manifest.manifest !== `${origen}/releases/latest/download/module.json`
    || manifest.download !== `${origen}/releases/download/${tag}/${nombre}`) throw Error('El manifiesto no apunta al Release y ZIP de esta versión.');
  const data = fs.readFileSync(path.join(root, 'releases', nombre));
  const digest = `sha256:${crypto.createHash('sha256').update(data).digest('hex')}`;
  const cambios = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8');
  const bloques = cambios.split(/^## /m).slice(1);
  const bloque = bloques.find(b => b.split('\n')[0].startsWith(`${version} `) || b.split('\n')[0].trim() === version);
  if (!bloque) throw Error(`Faltan notas de ${version} en CHANGELOG.md.`);
  const instalacion = `Instalación por manifiesto: \`${manifest.manifest}\`. Foundry avisa y actualiza solo desde Módulos → Buscar actualizaciones.`;
  const body = bloque.slice(bloque.indexOf('\n') + 1).trim()
    + `\n\n${instalacion}\n\nInstalación manual: con Foundry cerrado y el mundo respaldado, reemplaza la carpeta Data/modules/ecos-frontera por la del ZIP adjunto.\n\nSHA-256 del ZIP: \`${digest.slice(7)}\`.\n\nLas pruebas automáticas no sustituyen la comprobación dentro de Foundry con los módulos de la campaña.`;
  let release;
  try {
    release = (await github.rest.repos.getReleaseByTag({ owner, repo, tag })).data;
  } catch (error) {
    if (error.status !== 404) throw error;
    release = (await github.rest.repos.createRelease({ owner, repo, tag_name: tag,
      target_commitish: context.sha, name: `Ecos de la Frontera ${version}`, body,
      draft: true, prerelease: false })).data;
  }
  const archivos = [{ name: nombre, data, type: 'application/zip' },
    { name: 'module.json', data: manifestData, type: 'application/json' }];
  for (const archivo of archivos) {
    const existente = release.assets?.find(a => a.name === archivo.name);
    const archivoDigest = `sha256:${crypto.createHash('sha256').update(archivo.data).digest('hex')}`;
    if (existente) {
      if (existente.size !== archivo.data.length || (existente.digest && existente.digest !== archivoDigest)) {
        throw Error(`El archivo ${archivo.name} de ${tag} ya existe con otro contenido. No se sobrescribe una versión publicada.`);
      }
    } else {
      await github.rest.repos.uploadReleaseAsset({ owner, repo, release_id: release.id, name: archivo.name,
        data: archivo.data, headers: { 'content-type': archivo.type, 'content-length': archivo.data.length } });
    }
  }
  if (release.draft) release = (await github.rest.repos.updateRelease({ owner, repo, release_id: release.id,
    draft: false, make_latest: 'true' })).data;
  core.notice(`Release publicado: ${release.html_url}`);
  core.setOutput('url', release.html_url);
  return release.html_url;
};

module.exports.resolverRepo = resolverRepo;
