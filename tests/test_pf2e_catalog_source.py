import unittest

from tools.pf2e.actualizar_catalogo_dotes import (
    build_catalog,
    make_feat_record,
    validate_catalog,
)


def feat(identifier, name, category="general", description="<p>Rule text</p>"):
    return {
        "_id": identifier,
        "name": name,
        "type": "feat",
        "system": {
            "category": category,
            "level": {"value": 1},
            "description": {"value": description},
            "prerequisites": {"value": []},
            "actionType": {"value": "passive"},
            "rules": [{"key": "FlatModifier", "selector": "athletics", "value": 1}],
            "traits": {"value": ["common"]},
        },
    }


class PF2eSourceCatalogTests(unittest.TestCase):
    def test_translation_is_used_only_when_english_source_matches(self):
        source = feat("abc123", "Natural Medicine")
        translated = {"name": "Medicina natural", "description": "<p>Texto español</p>"}
        current = make_feat_record(source, translated, True)
        stale = make_feat_record(source, translated, False)
        self.assertEqual(current["nombre"], "Medicina natural")
        self.assertTrue(current["traduccionDisponible"])
        self.assertEqual(current["documentoFuenteCompleto"]["system"]["rules"][0]["key"], "FlatModifier")
        self.assertEqual(stale["nombre"], "Natural Medicine")
        self.assertFalse(stale["traduccionDisponible"])
        self.assertEqual(stale["descripcion"], "<p>Rule text</p>")

    def test_catalog_only_includes_normal_feat_categories_and_feat_documents(self):
        documents = [
            feat("a", "Ancestry feat", "ancestry"),
            feat("b", "Class feat", "class"),
            feat("c", "Skill feat", "skill"),
            feat("d", "General feat", "general"),
            feat("e", "Archetype feat", "archetype"),
            feat("f", "Not a feat", "general"),
        ]
        documents[-1]["type"] = "action"
        catalog = build_catalog(
            documents, {}, {}, "8.7.2", "8.7.1", "pf2e-8.7.2", "", "packs/feats",
            min_expected=4,
        )
        self.assertEqual(catalog["alcance"]["total"], 4)
        self.assertEqual(
            set(catalog["alcance"]["porCategoria"]),
            {"ancestry", "class", "skill", "general"},
        )
        self.assertEqual(
            {item["nombreFuente"] for item in catalog["dotes"]},
            {"Ancestry feat", "Class feat", "Skill feat", "General feat"},
        )

    def test_duplicate_names_do_not_receive_ambiguous_translation(self):
        documents = [
            feat("abc123", "Shared Name", "general"),
            feat("def456", "Shared Name", "class"),
        ]
        translated = {
            "Shared Name": {"name": "Nombre compartido", "description": "<p>Texto</p>"}
        }
        english = {"Shared Name": {"description": "<p>Rule text</p>"}}
        catalog = build_catalog(
            documents, translated, english, "8.7.2", "8.7.1", "pf2e-8.7.2", "", "packs/feats",
            min_expected=2,
        )
        self.assertEqual(catalog["alcance"]["conTraduccionVigente"], 0)
        self.assertTrue(all(item["nombre"] == "Shared Name" for item in catalog["dotes"]))
        self.assertTrue(all(not item["traduccionDisponible"] for item in catalog["dotes"]))

    def test_changed_english_description_blocks_old_spanish_translation(self):
        source = feat("abc123", "Natural Medicine", description="<p>New source rule</p>")
        translated = {"Natural Medicine": {"name": "Medicina natural", "description": "<p>Texto antiguo</p>"}}
        english = {"Natural Medicine": {"description": "<p>Old source rule</p>"}}
        catalog = build_catalog(
            [source], translated, english, "8.7.2", "8.7.2", "pf2e-8.7.2", "", "packs/feats",
            min_expected=1,
        )
        self.assertEqual(catalog["alcance"]["conTraduccionVigente"], 0)
        self.assertEqual(catalog["dotes"][0]["nombre"], "Natural Medicine")
        self.assertEqual(catalog["dotes"][0]["traduccionEstado"], "desalineada-con-fuente")

    def test_exact_english_source_allows_translation_even_if_global_metadata_lags(self):
        source = feat("abc123", "Natural Medicine")
        translated = {"Natural Medicine": {"name": "Medicina natural", "description": "<p>Texto español</p>"}}
        english = {"Natural Medicine": {"description": "<p>Rule text</p>"}}
        catalog = build_catalog(
            [source], translated, english, "8.7.2", "8.7.1", "pf2e-8.7.2", "", "packs/feats",
            min_expected=1,
        )
        self.assertTrue(catalog["dotes"][0]["traduccionDisponible"])
        self.assertEqual(catalog["dotes"][0]["nombre"], "Medicina natural")

    def test_validation_rejects_duplicate_ids(self):
        item = {
            "pf2eId": "same",
            "categoria": "general",
            "nombreFuente": "Example",
            "descripcionFuente": "<p>Text</p>",
            "reglas": [],
        }
        catalog = {"dotes": [item, dict(item)]}
        with self.assertRaises(ValueError):
            validate_catalog(catalog, min_expected=2)

    def test_validation_rejects_missing_rule_arrays(self):
        item = {
            "pf2eId": "unique",
            "categoria": "general",
            "nombreFuente": "Example",
            "descripcionFuente": "<p>Text</p>",
        }
        with self.assertRaises(ValueError):
            validate_catalog({"dotes": [item]}, min_expected=1)


if __name__ == "__main__":
    unittest.main()
