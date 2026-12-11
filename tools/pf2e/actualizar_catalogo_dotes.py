#!/usr/bin/env python3
"""Descarga y construye un catálogo auditable de dotes PF2e desde fuentes públicas.

No requiere una instalación local de Foundry. Conserva el texto y los Rule Elements
originales, enlaza traducciones españolas solo cuando corresponden a la misma versión
estable de PF2e y deja explícito cuándo falta una traducción.
"""
from __future__ import annotations

import hashlib
import io
import json
import os
import re
import sys
import urllib.error
import urllib.request
import zipfile
from collections import Counter
from datetime import datetime, timezone
from pathlib import PurePosixPath
from typing import Any

API_RELEASES = "https://api.github.com/repos/foundryvtt/pf2e/releases?per_page=100"
API_MANIFEST = "https://raw.githubusercontent.com/allnnde/pf2e-esp-translation/main/src/pack-extractor/pf2e-source.json"
ES_TRANSLATION = "https://raw.githubusercontent.com/allnnde/pf2e-esp-translation/main/translation/es/compendium/pf2e.feats-srd.json"
EN_TRANSLATION = "https://raw.githubusercontent.com/allnnde/pf2e-esp-translation/main/translation/en/compendium/feats.json"
OUTPUT = "docs/auditorias/pf2e-dotes-fuente.json"
INCLUDED_CATEGORIES = {"ancestry", "class", "skill", "general"}
VERSION_PATTERN = re.compile(r"^pf2e-(\d+)\.(\d+)\.(\d+)$")
MIN_EXPECTED_FEATS = 2500
USER_AGENT = "Ecos-de-la-Frontera-PF2e-Catalog/1.0"


def fetch_bytes(url: str, token: str | None = None) -> bytes:
    headers = {"User-Agent": USER_AGENT, "Accept": "application/vnd.github+json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(request, timeout=180) as response:
        return response.read()


def fetch_json(url: str, token: str | None = None) -> Any:
    return json.loads(fetch_bytes(url, token).decode("utf-8-sig"))


def latest_stable_release(releases: list[dict[str, Any]]) -> dict[str, Any]:
    candidates = []
    for release in releases:
        match = VERSION_PATTERN.fullmatch(str(release.get("tag_name", "")))
        if release.get("draft") or release.get("prerelease") or not match:
            continue
        candidates.append((tuple(int(part) for part in match.groups()), release))
    if not candidates:
        raise RuntimeError("GitHub no publicó una versión estable pf2e-X.Y.Z.")
    return max(candidates, key=lambda entry: entry[0])[1]


def find_release_asset(release: dict[str, Any], name: str) -> dict[str, Any]:
    asset = next((item for item in release.get("assets", []) if item.get("name") == name), None)
    if not asset or not asset.get("browser_download_url"):
        raise RuntimeError(f"La versión {release.get('tag_name')} no contiene {name}.")
    return asset


def locate_pack_json(zip_bytes: bytes, pack_path: str) -> list[dict[str, Any]]:
    expected = str(PurePosixPath(pack_path + ".json"))
    with zipfile.ZipFile(io.BytesIO(zip_bytes)) as archive:
        names = {name.lstrip("./"): name for name in archive.namelist() if not name.endswith("/")}
        member = names.get(expected)
        if member is None:
            # Algunas herramientas de empaquetado añaden una carpeta raíz al ZIP.
            matches = [original for normalized, original in names.items()
                       if normalized.endswith("/" + expected)]
            if len(matches) != 1:
                raise RuntimeError(f"No se encontró un único archivo {expected} en json-assets.zip.")
            member = matches[0]
        content = archive.read(member)
    data = json.loads(content.decode("utf-8-sig"))
    if not isinstance(data, list):
        raise RuntimeError(f"{member} no contiene una lista de documentos.")
    return data


def normalize_source_description(value: str) -> str:
    """Normaliza espacios y formato junto a etiquetas sin unir palabras distintas."""
    text = re.sub(r">\s+<", "><", str(value or ""))
    text = re.sub(r">\s+", ">", text)
    text = re.sub(r"\s+<", "<", text)
    return re.sub(r"\s+", " ", text).strip()


def select_feat_pack(
    zip_bytes: bytes,
    manifest: dict[str, Any],
    min_expected: int = MIN_EXPECTED_FEATS,
) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    """Find the main feat pack from its actual documents, not a versioned name."""
    packs = [
        item for item in manifest.get("packs", [])
        if isinstance(item, dict) and item.get("path")
    ]
    preferred = [
        item for item in packs
        if "feat" in f"{item.get('name', '')} {item.get('path', '')}".casefold()
    ]
    ordered = preferred + [item for item in packs if item not in preferred]
    evaluated: list[tuple[int, dict[str, Any], list[dict[str, Any]]]] = []
    errors: list[str] = []

    for pack in ordered:
        try:
            documents = locate_pack_json(zip_bytes, str(pack["path"]))
        except (RuntimeError, KeyError, ValueError, UnicodeDecodeError) as error:
            errors.append(f"{pack.get('name', '?')} ({pack.get('path')}): {error}")
            continue

        count = sum(
            1 for document in documents
            if document.get("type") == "feat"
            and (document.get("system") or {}).get("category") in INCLUDED_CATEGORIES
        )
        if count >= min_expected:
            evaluated.append((count, pack, documents))

    if not evaluated:
        details = "; ".join(errors[:8])
        raise RuntimeError(
            "No se encontró un compendio con al menos "
            f"{min_expected} dotes normales. Paquetes candidatos examinados: "
            f"{len(ordered)}. {details}"
        )

    highest = max(entry[0] for entry in evaluated)
    winners = [entry for entry in evaluated if entry[0] == highest]
    if len(winners) != 1:
        names = ", ".join(
            f"{entry[1].get('name')} ({entry[1].get('path')}): {entry[0]}"
            for entry in winners
        )
        raise RuntimeError(f"Selección ambigua de compendio de dotes: {names}.")
    _, pack, documents = winners[0]
    return pack, documents


def make_feat_record(
    document: dict[str, Any],
    translation: dict[str, Any] | None,
    translation_verified: bool,
) -> dict[str, Any]:
    system = document.get("system") or {}
    source_name = str(document.get("name") or "").strip()
    translated_name = str((translation or {}).get("name") or "").strip()
    translated_description = str((translation or {}).get("description") or "").strip()
    use_translation = bool(
        translation_verified and translated_name and translated_description
    )
    description_source = str((system.get("description") or {}).get("value") or "")
    translated_prerequisites = (translation or {}).get("prerequisites")
    return {
        "pf2eId": document.get("_id"),
        "nombre": translated_name if use_translation else source_name,
        "nombreFuente": source_name,
        "categoria": system.get("category"),
        "nivel": (system.get("level") or {}).get("value"),
        "rasgos": (system.get("traits") or {}).get("value", []),
        "descripcion": translated_description if use_translation else description_source,
        "descripcionFuente": description_source,
        "prerrequisitos": translated_prerequisites if use_translation and translated_prerequisites is not None
            else (system.get("prerequisites") or {}).get("value", []),
        "prerrequisitosFuente": (system.get("prerequisites") or {}).get("value", []),
        "activacion": {
            "tipo": (system.get("actionType") or {}).get("value"),
            "acciones": (system.get("actions") or {}).get("value"),
            "frecuencia": system.get("frequency"),
        },
        "reglas": system.get("rules") or [],
        "efectoPropio": system.get("selfEffect"),
        "documentoFuenteCompleto": document,
        "publicacion": system.get("publication") or {},
        "traduccionDisponible": use_translation,
        "traduccionEstado": "verificada-con-fuente" if use_translation else (
            "desalineada-con-fuente" if translation else "sin-traduccion"
        ),
    }


def build_catalog(
    source_documents: list[dict[str, Any]],
    translated_entries: dict[str, Any],
    english_entries: dict[str, Any],
    source_version: str,
    translated_version: str,
    source_tag: str,
    source_published_at: str,
    pack_path: str,
    min_expected: int = MIN_EXPECTED_FEATS,
) -> dict[str, Any]:
    selected = []
    for document in source_documents:
        if document.get("type") != "feat":
            continue
        category = (document.get("system") or {}).get("category")
        if category in INCLUDED_CATEGORIES:
            selected.append(document)

    if len(selected) < min_expected:
        raise RuntimeError(
            f"Inventario incompleto: solo {len(selected)} dotes en categorías normales "
            f"(mínimo de seguridad: {min_expected})."
        )

    name_counts = Counter(str(doc.get("name") or "").strip() for doc in selected)
    version_matches = bool(source_version and translated_version == source_version)
    feats = []
    for document in sorted(selected, key=lambda item: (
        (item.get("system") or {}).get("category") or "",
        str(item.get("name") or "").casefold(),
        str(item.get("_id") or ""),
    )):
        name = str(document.get("name") or "").strip()
        # La traducción Babele se indexa por nombre inglés. Si hay homónimos, no
        # adivinamos a qué documento corresponde: se conserva el original inglés.
        translation = translated_entries.get(name) if name_counts[name] == 1 else None
        english_reference = english_entries.get(name) if name_counts[name] == 1 else None
        source_description = str(((document.get("system") or {}).get("description") or {}).get("value") or "")
        english_description = str((english_reference or {}).get("description") or "")
        translation_verified = bool(
            translation and english_reference
            and normalize_source_description(english_description)
            == normalize_source_description(source_description)
        )
        record = make_feat_record(document, translation, translation_verified)
        if not record["pf2eId"] or not record["nombreFuente"] or not record["descripcionFuente"]:
            raise RuntimeError(f"Dote fuente incompleta: {name or document.get('_id')}.")
        feats.append(record)

    counts = Counter(item["categoria"] for item in feats)
    translated_count = sum(1 for item in feats if item["traduccionDisponible"])
    ids = [item["pf2eId"] for item in feats]
    if len(ids) != len(set(ids)):
        raise RuntimeError("El catálogo contiene identificadores PF2e duplicados.")

    return {
        "schemaVersion": 1,
        "fuente": {
            "sistema": "Pathfinder Second Edition",
            "version": source_version,
            "tag": source_tag,
            "publicado": source_published_at,
            "repositorio": "https://github.com/foundryvtt/pf2e",
            "pack": pack_path,
            "licenciasPorDote": True,
            "notaIntegridad": "Cada registro incluye documentoFuenteCompleto sin recortar, además de campos normalizados para búsqueda y lectura.",
        },
        "traduccion": {
            "repositorio": "https://github.com/allnnde/pf2e-esp-translation",
            "archivo": "translation/es/compendium/pf2e.feats-srd.json",
            "versionFuente": translated_version or None,
            "versionCoincide": version_matches,
            "criterioEmparejamiento": "Nombre inglés único y coincidencia del texto fuente inglés (ignorando solo espacios) contra la versión actual; homónimos o textos distintos quedan en inglés.",
        },
        "alcance": {
            "categoriasIncluidas": sorted(INCLUDED_CATEGORIES),
            "categoriasExcluidas": ["archetype", "miscellaneous", "mythic"],
            "total": len(feats),
            "porCategoria": dict(sorted(counts.items())),
            "conTraduccionVigente": translated_count,
            "sinTraduccionVigente": len(feats) - translated_count,
        },
        "dotes": feats,
    }


def validate_catalog(catalog: dict[str, Any], min_expected: int = MIN_EXPECTED_FEATS) -> None:
    feats = catalog.get("dotes")
    if not isinstance(feats, list) or len(feats) < min_expected:
        raise ValueError("El catálogo generado no supera el mínimo de seguridad.")
    ids = [feat.get("pf2eId") for feat in feats]
    if any(not value for value in ids) or len(ids) != len(set(ids)):
        raise ValueError("Hay IDs ausentes o duplicados.")
    for feat in feats:
        if feat.get("categoria") not in INCLUDED_CATEGORIES:
            raise ValueError(f"Categoría fuera de alcance: {feat.get('categoria')}")
        if not feat.get("nombreFuente") or not feat.get("descripcionFuente"):
            raise ValueError(f"Documento incompleto: {feat.get('pf2eId')}")
        if not isinstance(feat.get("reglas"), list):
            raise ValueError(f"Rule Elements no es una lista: {feat.get('pf2eId')}")


def main() -> None:
    token = os.environ.get("GITHUB_TOKEN")
    releases = fetch_json(API_RELEASES, token)
    release = latest_stable_release(releases)
    version = release["tag_name"][5:]
    zip_asset = find_release_asset(release, "json-assets.zip")
    manifest_asset = find_release_asset(release, "system.json")

    zip_bytes = fetch_bytes(zip_asset["browser_download_url"], token)
    expected_digest = str(zip_asset.get("digest") or "")
    if expected_digest.startswith("sha256:"):
        actual_digest = hashlib.sha256(zip_bytes).hexdigest()
        if actual_digest.lower() != expected_digest.split(":", 1)[1].lower():
            raise RuntimeError("La huella SHA-256 de json-assets.zip no coincide con GitHub.")

    manifest = json.loads(fetch_bytes(manifest_asset["browser_download_url"], token).decode("utf-8-sig"))
    if manifest.get("id") != "pf2e" or manifest.get("version") != version:
        raise RuntimeError("El manifiesto no corresponde a la versión PF2e elegida.")
    pack, source_documents = select_feat_pack(zip_bytes, manifest)

    translation_meta = fetch_json(API_MANIFEST)
    translated_version = str(translation_meta.get("version") or "")
    translation_file = fetch_json(ES_TRANSLATION)
    translated_entries = translation_file.get("entries") or {}
    english_file = fetch_json(EN_TRANSLATION)
    english_entries = english_file.get("entries") or {}
    if not isinstance(translated_entries, dict) or not isinstance(english_entries, dict):
        raise RuntimeError("Los JSON de traducción no contienen mapas de entradas válidos.")

    catalog = build_catalog(
        source_documents,
        translated_entries,
        english_entries,
        version,
        translated_version,
        release["tag_name"],
        release.get("published_at") or "",
        pack["path"],
    )
    validate_catalog(catalog)

    os.makedirs(os.path.dirname(OUTPUT), exist_ok=True)
    with open(OUTPUT, "w", encoding="utf-8", newline="\n") as file:
        json.dump(catalog, file, ensure_ascii=False, indent=2)
        file.write("\n")

    print(
        f"Catálogo actualizado: PF2e {version}; {catalog['alcance']['total']} dotes; "
        f"{catalog['alcance']['conTraduccionVigente']} traducciones españolas vigentes; "
        f"archivo {OUTPUT}."
    )


if __name__ == "__main__":
    main()
