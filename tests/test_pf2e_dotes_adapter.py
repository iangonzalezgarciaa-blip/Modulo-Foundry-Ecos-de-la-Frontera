"""Pruebas unitarias del adaptador PF2e → D&D 5e (sin leer packs privados de Paizo)."""
import importlib
import pathlib
import sys
import tempfile
import os
import types
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "pf2e"))
# leveldb solo necesita cramjam al leer packs reales; las pruebas de conversión no leen LevelDB.
sys.modules.setdefault("cramjam", types.ModuleType("cramjam"))
C = importlib.import_module("convertir_dotes")


class Versiones(unittest.TestCase):
    def test_conversor_entrega_json_v3(self):
        self.assertEqual(C.VERSION, 3)


class SalidaFoundry(unittest.TestCase):
    def test_crea_el_directorio_que_el_importador_lee(self):
        with tempfile.TemporaryDirectory() as temporal:
            destino = C.carpeta_salida(temporal)
            self.assertEqual(destino, os.path.join(temporal, "ecos-pf2e"))
            self.assertTrue(os.path.isdir(destino))


class EspeciesYLinajes(unittest.TestCase):
    def test_firbolg_es_especie_dnd_y_no_se_duplica_en_el_compendio(self):
        self.assertIn("firbolg", C.DND_RAZAS)
        self.assertEqual(C.ESPECIE_DND_POR_LINAJE["firbolg"], "Firbolg")
        ancestry = {"_id": "pf2e-firbolg", "name": "Firbolg", "system": {}}
        self.assertIsNone(C.raza(ancestry, {}, {}, {}, set()))

    def test_herencia_personalizada_firbolg_conserva_su_especie(self):
        source = {
            "_id": "pf2e-firbolg-heritage",
            "name": "Firbolg Heritage",
            "system": {
                "ancestry": {"slug": "firbolg", "name": "Firbolg"},
                "description": {"value": "A custom Firbolg heritage."},
            },
        }
        item = C.herencia(source, {}, set())
        meta = item["flags"]["ecos-frontera"]["pf2e"]
        self.assertTrue(meta["ascendenciaDnd"])
        self.assertEqual(meta["especieDnd"], "Firbolg")
        self.assertEqual(item["system"]["requirements"], "Firbolg")

    def test_plant_empathy_y_battle_medicine_tienen_integracion_de_ecos(self):
        plant = {
            "_id": C.ID_DOTE_EMPATIAVEGETAL_PF2E,
            "name": "Plant Empathy",
            "system": {
                "category": "class", "traits": {"value": ["druid"], "rarity": "common"},
                "level": {"value": 1}, "actionType": {"value": "passive"},
                "rules": [], "description": {"value": "You can communicate simply with plants and fungi and use Diplomacy to make requests."},
            },
        }
        empatia, reason = C.dote(plant, {}, set())
        self.assertIsNone(reason)
        meta = empatia["flags"]["ecos-frontera"]["pf2e"]
        self.assertEqual(meta["adaptacion"]["accionEcos"], "empatia-vegetal")
        self.assertEqual(meta["adaptacion"]["estado"], "automatica")
        self.assertTrue(any("Empatía vegetal" in x for x in meta["adaptacion"]["automaticos"]))

        battle = {
            "_id": C.ID_DOTE_MEDICINA_BATALLA_PF2E,
            "name": "Battle Medicine",
            "system": {
                "category": "skill", "traits": {"value": ["general", "healing", "skill"], "rarity": "common"},
                "level": {"value": 1}, "actionType": {"value": "action"}, "actions": {"value": "1"},
                "prerequisites": {"value": [{"value": "trained in Medicine"}]},
                "rules": [], "description": {"value": "You can patch up wounds, even in combat."},
            },
        }
        medicina, reason = C.dote(battle, {}, {"healer"})
        self.assertIsNone(reason, "Battle Medicine no es un sinónimo de la dote Healer de D&D")
        meta = medicina["flags"]["ecos-frontera"]["pf2e"]
        self.assertEqual(meta["adaptacion"]["accionEcos"], "medicina-batalla")
        self.assertEqual(meta["adaptacion"]["estado"], "automatica")
        self.assertEqual(medicina["system"]["activities"], {})
        descripcion = medicina["system"]["description"]["value"]
        self.assertIn("CD 12", descripcion)
        self.assertIn("1d6 + tu bonificador de competencia", descripcion)
        self.assertIn("Descanso Largo", descripcion)
        self.assertIn("reemplaza los dados, grados de éxito", descripcion)
        self.assertNotIn("24 horas de tiempo de juego", descripcion)

    def test_no_duplica_una_especie_que_ya_esta_en_compendios_dnd(self):
        ancestry = {"_id": "pf2e-warforged", "name": "Warforged", "system": {}}
        self.assertIsNone(C.raza(ancestry, {}, {}, {}, {"warforged"}))

    def test_herencia_automaton_se_presenta_como_forjado_de_guerra(self):
        source = {
            "_id": "pf2e-automaton-heritage",
            "name": "Automaton Heritage",
            "system": {
                "ancestry": {"slug": "automaton", "name": "Automaton"},
                "description": {"value": "You have an integrated tool."},
            },
        }
        item = C.herencia(source, {}, set())
        meta = item["flags"]["ecos-frontera"]["pf2e"]
        self.assertTrue(meta["ascendenciaDnd"])
        self.assertEqual(meta["especieDnd"], "Forjado de guerra")
        self.assertEqual(item["system"]["requirements"], "Forjado de guerra")
        self.assertIn("Forjado de guerra", item["system"]["description"]["value"])

    def test_herencia_desconocida_y_versatil_no_se_presentan_como_universales(self):
        desconocida = {
            "_id": "pf2e-unknown-heritage",
            "name": "Unknown Heritage",
            "system": {
                "ancestry": {"slug": "custom-ancestry", "name": "Custom Ancestry"},
                "description": {"value": "A custom lineage benefit."},
            },
        }
        versatil = {
            "_id": "pf2e-versatile-heritage",
            "name": "Versatile Heritage",
            "system": {"ancestry": {}, "description": {"value": "A versatile benefit."}},
        }
        a = C.herencia(desconocida, {}, set())
        b = C.herencia(versatil, {}, set())
        self.assertFalse(a["flags"]["ecos-frontera"]["pf2e"]["ascendenciaDnd"])
        self.assertIn("requiere compatibilidad del DM", a["system"]["requirements"])
        self.assertFalse(b["flags"]["ecos-frontera"]["pf2e"]["ascendenciaDnd"])
        self.assertIn("permiso del DM", b["system"]["requirements"])

    def test_dotes_de_ascendencia_se_presentan_como_especie_linaje_en_dnd(self):
        source = {
            "_id": "pf2e-elf-ancestry-feat",
            "name": "Elf Lore",
            "img": "icons/svg/book.svg",
            "system": {
                "category": "ancestry",
                "traits": {"value": ["elf"], "rarity": "common"},
                "level": {"value": 1},
                "actionType": {"value": "passive"},
                "rules": [],
                "description": {"value": "You are trained in one skill."},
            },
        }
        item, reason = C.dote(source, {}, set())
        self.assertIsNone(reason)
        self.assertIn("De especie/linaje", item["system"]["description"]["value"])
        self.assertEqual(item["flags"]["ecos-frontera"]["pf2e"]["categoria"], "ancestry")


class ActivacionYUsos(unittest.TestCase):
    def test_acciones_pf2e_no_se_convierten_en_accion_adicional(self):
        for n, esperado in (("1", "action"), ("2", "special"), ("3", "special")):
            with self.subTest(acciones=n):
                a = C.activacion({"actionType": {"value": "action"}, "actions": {"value": n}})
                self.assertEqual(a["type"], esperado)
                if n in ("2", "3"):
                    self.assertIn("rediseñar", a["condition"])
        self.assertEqual(C.activacion({"actionType": {"value": "reaction"}})["type"], "reaction")
        self.assertIn("desencadenante", C.activacion({"actionType": {"value": "reaction"}})["condition"])
        self.assertEqual(C.activacion({"actionType": {"value": "free"}})["type"], "special")
        self.assertEqual(C.activacion({"actionType": {"value": "unknown"}})["type"], "special")
        self.assertEqual(C.activacion({"actionType": {"value": "action"}})["type"], "special")
        self.assertIsNone(C.activacion({"actionType": {"value": "passive"}}))

    def test_frecuencias_no_fingen_descanso_corto(self):
        usos, _, manual = C.usos({"frequency": {"max": 1, "per": "PT10M"}})
        self.assertTrue(manual)
        self.assertEqual(usos["recovery"], [])
        usos, _, manual = C.usos({"frequency": {"max": 2, "per": "PT1H"}})
        self.assertTrue(manual)
        self.assertEqual(usos["recovery"], [])
        usos, _, manual = C.usos({"frequency": {"max": 1, "per": "P1D"}})
        self.assertFalse(manual)
        self.assertEqual(usos["recovery"][0]["period"], "lr")



class CalidadTexto(unittest.TestCase):
    def test_nivelar_no_duplica_intervalo_de_diez_minutos(self):
        texto = C.nivelar("Puedes usarlo una vez cada 10 minutos.")
        self.assertEqual(texto.count("no equivale a un Descanso Corto"), 1)
        self.assertEqual(texto.count("de tiempo de juego"), 1)

    def test_nivelar_no_duplica_anotacion_de_prueba_plana(self):
        texto = C.nivelar("Debes superar una prueba plana CD 15.")
        self.assertEqual(texto.count("prueba plana de PF2e"), 1)
        self.assertNotIn("prueba plana de PF2e (requiere una regla propia de Ecos)", texto)

    def test_nivelar_limpia_la_repeticion_prueba_de_prueba(self):
        texto = C.nivelar("Intenta una prueba de prueba de Persuasión.")
        self.assertIn("una prueba de Persuasión", texto)
        self.assertNotIn("prueba de prueba", texto.lower())

    def test_nivelar_limpia_la_repeticion_de_dano_de_veneno(self):
        texto = C.nivelar("Inflige 3d6 de daño de veneno daño.")
        self.assertIn("daño de veneno", texto.lower())
        self.assertNotIn("daño de veneno daño", texto.lower())


class RuleElements(unittest.TestCase):
    def test_flat_modifier_pasivo_y_sin_tipo_se_convierte_a_active_effect(self):
        reglas = [{"key": "FlatModifier", "selector": ["athletics-check"], "value": 2, "type": "untyped"}]
        cambios, automaticos, pendientes = C.traducir_reglas_dnd5e(reglas, pasiva=True)
        self.assertEqual(cambios, [{
            "key": "system.skills.ath.bonuses.check", "mode": 2, "value": "+2", "priority": 20
        }])
        self.assertTrue(automaticos)
        self.assertEqual(pendientes, [])

    def test_no_convierte_predicados_tipos_dinamicos_o_selectores_desconocidos(self):
        casos = [
            {"key": "FlatModifier", "selector": ["athletics-check"], "value": 2, "type": "circumstance"},
            {"key": "FlatModifier", "selector": ["athletics-check"], "value": 2, "type": "untyped", "predicate": ["self:condition:foo"]},
            {"key": "FlatModifier", "selector": ["athletics-check"], "value": "@actor.level", "type": "untyped"},
            {"key": "FlatModifier", "selector": ["spell-dc"], "value": 2, "type": "untyped"},
            {"key": "RollOption", "option": "foo"},
        ]
        for rule in casos:
            with self.subTest(rule=rule):
                cambios, _, pendientes = C.traducir_reglas_dnd5e([rule], pasiva=True)
                self.assertEqual(cambios, [])
                self.assertTrue(pendientes)

    def test_modificadores_de_una_dote_activa_no_quedan_permanentes(self):
        rule = {"key": "FlatModifier", "selector": ["athletics-check"], "value": 2, "type": "untyped"}
        cambios, _, pendientes = C.traducir_reglas_dnd5e([rule], pasiva=False)
        self.assertEqual(cambios, [])
        self.assertTrue(pendientes)

    def test_dote_pasiva_genera_efecto_transferible_en_dnd5e(self):
        source = {
            "_id": "pf2e-feat-test",
            "name": "Test of Athletics",
            "img": "icons/svg/book.svg",
            "system": {
                "category": "general",
                "traits": {"value": [], "rarity": "common"},
                "level": {"value": 1},
                "actionType": {"value": "passive"},
                "rules": [{"key": "FlatModifier", "selector": ["athletics-check"], "value": 2, "type": "untyped"}],
                "description": {"value": "You gain a +2 bonus to Athletics checks."},
            },
        }
        item, reason = C.dote(source, {}, set())
        self.assertIsNone(reason)
        self.assertEqual(item["flags"]["ecos-frontera"]["pf2e"]["adaptacion"]["estado"], "automatica")
        self.assertEqual(len(item["effects"]), 1)
        self.assertTrue(item["effects"][0]["transfer"])
        self.assertEqual(item["effects"][0]["changes"][0]["key"], "system.skills.ath.bonuses.check")
        audit = item["flags"]["ecos-frontera"]["pf2e"]["adaptacion"]
        self.assertEqual(audit["accionFuente"], "passive")
        self.assertEqual(audit["reglasFuente"], source["system"]["rules"])

    def test_rasgo_flourish_se_marca_pendiente_y_no_se_anuncia_como_auto(self):
        source = {
            "_id": "pf2e-flourish-test",
            "name": "Test Flourish",
            "img": "icons/svg/book.svg",
            "system": {
                "category": "class",
                "traits": {"value": ["fighter", "flourish"], "rarity": "common"},
                "level": {"value": 1},
                "actionType": {"value": "action"},
                "actions": {"value": "1"},
                "rules": [],
                "description": {"value": "Use this flourish."},
            },
        }
        item, reason = C.dote(source, {}, set())
        self.assertIsNone(reason)
        adaptation = item["flags"]["ecos-frontera"]["pf2e"]["adaptacion"]
        self.assertEqual(adaptation["estado"], "manual")
        self.assertTrue(any("Floritura" in x for x in adaptation["pendientes"]))

    def test_dote_activa_usa_action_dnd_y_deja_recuperacion_de_10_min_manual(self):
        source = {
            "_id": "pf2e-feat-active-test",
            "name": "Test Active Feat",
            "img": "icons/svg/book.svg",
            "system": {
                "category": "general",
                "traits": {"value": [], "rarity": "common"},
                "level": {"value": 1},
                "actionType": {"value": "action"},
                "actions": {"value": "1"},
                "frequency": {"max": 1, "per": "PT10M"},
                "rules": [],
                "description": {"value": "Use this feat."},
            },
        }
        item, reason = C.dote(source, {}, set())
        self.assertIsNone(reason)
        activity = next(iter(item["system"]["activities"].values()))
        self.assertEqual(activity["activation"]["type"], "action")
        self.assertEqual(item["system"]["uses"]["recovery"], [])
        self.assertEqual(item["flags"]["ecos-frontera"]["pf2e"]["adaptacion"]["estado"], "manual")


class TextAndPrerequisites(unittest.TestCase):
    def test_rangos_master_legendary_no_inventan_niveles_7_15(self):
        req, txt = C.requisitos(
            [{"value": "master in Athletics"}, {"value": "legendary in Acrobatics"}],
            ["Maestro en Atletismo", "Legendario en Acrobacias"],
        )
        self.assertEqual([p["rango"] for p in req["pericias"]], [3, 4])
        self.assertIn("pericia en Atletismo", " ".join(txt))
        self.assertIn("pericia en Acrobacias", " ".join(txt))
        self.assertNotIn("nivel 7", " ".join(txt))
        self.assertNotIn("nivel 15", " ".join(txt))

    def test_diplomacy_is_marked_as_an_approximate_prerequisite(self):
        req, txt = C.requisitos(
            [{"value": "trained in Diplomacy"}],
            ["Competente en Diplomacia"],
        )
        self.assertEqual(req["pericias"][0]["skill"], "per")
        self.assertTrue(req["pericias"][0]["aproximada"])
        self.assertIn("equivalencia aproximada", " ".join(txt))

    def test_lore_y_crafting_quedan_para_confirmacion_del_dm(self):
        req, txt = C.requisitos(
            [{"value": "trained in Lore"}],
            ["Competente en Lore"],
        )
        self.assertEqual(req["pericias"], [])
        self.assertTrue(req["otros"])
        self.assertTrue(txt)

    def test_estados_numericos_pf2e_no_se_transforman_en_desventaja_o_condicion_dnd(self):
        texto = C.nivelar("Torpe 1, Debilitado 2, Indispuesto 1 y Drenado 1.")
        for nombre in ("Torpe de PF2e 1", "Debilitado de PF2e 2", "Indispuesto de PF2e 1", "Drenado de PF2e 1"):
            self.assertIn(nombre, texto)
        self.assertNotIn("con desventaja", texto)
        self.assertNotIn("Envenenado", texto)

    def test_descripcion_con_reglas_exclusivas_pf2e_marca_revision_manual(self):
        pendientes = C.detectar_mecanicas_textuales_pf2e(
            "Éxito crítico: el objetivo queda Torpe 1. Resistencia 5 al daño."
        )
        self.assertTrue(any("Grados de éxito" in x for x in pendientes))
        self.assertTrue(any("Estado PF2e" in x for x in pendientes))
        self.assertTrue(any("Resistencia plana PF2e" in x for x in pendientes))
        extra = C.detectar_mecanicas_textuales_pf2e("Puntos de foco y Mantener un conjuro.")
        self.assertTrue(any("Recurso de foco" in x for x in extra))
        self.assertTrue(any("Mantener un conjuro" in x for x in extra))
        reglas_pendientes = C.detectar_mecanicas_textuales_pf2e(
            "Prueba plana CD 5. CD de clase. Especialización crítica. Bonificador +2 de PF2e por circunstancia. Dar un Paso."
        )
        for etiqueta in ("Prueba plana", "CD de clase", "Especialización crítica", "Bonificador tipado", "Acción de movimiento"):
            self.assertTrue(any(etiqueta in x for x in reglas_pendientes), etiqueta)

    def test_bonificadores_tipados_pf2e_no_pierden_su_tipo_en_la_redaccion(self):
        texto = C.nivelar("Bonificador +2 por circunstancia a Atletismo.")
        self.assertIn("de PF2e por circunstancia", texto)
        self.assertIn("la acumulación debe adaptarse a D&amp;D", texto)

    def test_alzar_escudo_no_duplica_el_bonificador_nativo_de_dnd(self):
        texto = C.nivelar("Alzar un escudo.")
        self.assertIn("no sumes otro +2", texto)


class SegundaPasada(unittest.TestCase):
    def test_detecta_mecanicas_pf2e_que_no_deben_pasar_por_reglas_nativas_dnd(self):
        texto = (
            "El penalizador por ataques múltiples se aplica tras cada Strike. "
            "El personaje queda Desprevenido y Moribundo 1. "
            "Sufre daño persistente y usa una actividad de exploración."
        )
        codigos = {x["codigo"] for x in C.detectar_mecanicas_pf2e(texto)}
        for codigo in ("ataque_multiple", "desprevenido", "moribundo", "daño_persistente", "actividad_exploracion"):
            self.assertIn(codigo, codigos)

    def test_detecta_habilidades_pf2e_sin_equivalencia_directa(self):
        pendientes = C.detectar_mecanicas_textuales_pf2e("Sociedad, Ocultismo, Artesanía y Thievery.")
        self.assertTrue(any("Habilidad PF2e sin equivalencia" in x for x in pendientes))

    def test_una_dote_de_dos_acciones_no_se_registra_como_una_accion_dnd(self):
        source = {
            "_id": "pf2e-two-action-test", "name": "Two Action Feat",
            "img": "icons/svg/book.svg",
            "system": {
                "category": "general",
                "traits": {"value": [], "rarity": "common"},
                "level": {"value": 1},
                "actionType": {"value": "action"},
                "actions": {"value": "2"},
                "rules": [],
                "description": {"value": "Make a special attack."},
            },
        }
        item, reason = C.dote(source, {}, set())
        self.assertIsNone(reason)
        actividad = next(iter(item["system"]["activities"].values()))
        self.assertEqual(actividad["activation"]["type"], "special")
        adaptation = item["flags"]["ecos-frontera"]["pf2e"]["adaptacion"]
        self.assertNotEqual(adaptation["estado"], "automatica")
        self.assertTrue(any("2 acciones PF2e" in x for x in adaptation["pendientes"]))

    def test_todos_los_documentos_declaran_revision_individual_pendiente(self):
        source = {
            "_id": "pf2e-audit-test", "name": "Simple Passive Feat",
            "img": "icons/svg/book.svg",
            "system": {
                "category": "general", "traits": {"value": [], "rarity": "common"},
                "level": {"value": 1}, "actionType": {"value": "passive"},
                "rules": [{"key": "FlatModifier", "selector": ["athletics-check"], "value": 1, "type": "untyped"}],
                "description": {"value": "You gain a +1 bonus to Athletics checks."},
            },
        }
        item, reason = C.dote(source, {}, set())
        self.assertIsNone(reason)
        adaptation = item["flags"]["ecos-frontera"]["pf2e"]["adaptacion"]
        self.assertEqual(adaptation["estado"], "automatica")
        self.assertEqual(adaptation["revisionIndividual"], "pendiente")
        self.assertEqual(adaptation["compatibilidadDnd"], "no-verificada")
        self.assertIn("no certifica la compatibilidad completa", item["system"]["description"]["value"])

    def test_reporte_individual_no_contiene_descripcion_licenciada(self):
        source = {
            "_id": "pf2e-audit-report", "name": "Simple Passive Feat",
            "img": "icons/svg/book.svg",
            "system": {
                "category": "general", "traits": {"value": [], "rarity": "common"},
                "level": {"value": 1}, "actionType": {"value": "passive"},
                "rules": [{"key": "FlatModifier", "selector": ["athletics-check"], "value": 1, "type": "untyped"}],
                "description": {"value": "Texto con licencia que no se incluye en el informe."},
            },
        }
        item, reason = C.dote(source, {}, set())
        self.assertIsNone(reason)
        informe = C.resumen_revision_individual([item])
        self.assertEqual(informe["total"], 1)
        self.assertEqual(informe["pendientesRevisionIndividual"], 1)
        self.assertNotIn("Texto con licencia", str(informe))
        self.assertEqual(informe["dotes"][0]["revisionIndividual"], "pendiente")


if __name__ == "__main__":
    unittest.main()
