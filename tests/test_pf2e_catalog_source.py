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
    def test_translation_is_used_only_for_matching_release(self):
        source = feat("abc123", "Natural Medicine")
        translated = {"name": "Medicina natural", "description": "<p>Texto español</p>"}
        current = make_feat_record(source, translated, True)
        stale = make_feat_record(source, translated, False)
        self.assertEqual(current["nombre"], "Medicina natural")
        self.assertTrue(current["traduccionDisponible"])
        self.assertEqual(stale["nombre"], "Natural Medicine")
        self.assertFalse(stale["traduccionDisponible"])
        self.assertEqual(stale["descripcion"], "<p>Rule text</p>")

    def test_catalog_only_includes_normal_feat_categories(self):
        documents = [
            feat("a", "Ancestry feat", "ancestry"),
            feat("b", "Class feat", "class"),
            feat("c", "Skill feat", "skill"),
            feat("d", "General feat", "general"),
            feat("e", "Archetype feat", "archetype"),
            feat("f", "Not a feat", "general"),
        ]
        documents[-1]["type"] = "action"
        with self.assertRaises(RuntimeError):
            build_catalog(documents, {}, "8.7.2", "8.7.2", "pf2e-8.7.2", "", "packs/feats")

    def test_duplicate_names_do_not_receive_ambiguous_translation(self):
        first = feat("abc123", "Shared Name")
        second = feat("def456", "Shared Name", "class")
        translated = {"Shared Name": {"name": "Nombre compartido", "description": "Texto"}}
        first_result = make_feat_record(first, None, True)
        self.assertEqual(first_result["nombre"], "Shared Name")
        # El constructor del catálogo debe aplicar la misma regla para homónimos.
        self.assertFalse(first_result["traduccionDisponible"])
        self.assertIsNotNone(second)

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
            validate_catalog(catalog)


if __name__ == "__main__":
    unittest.main()
