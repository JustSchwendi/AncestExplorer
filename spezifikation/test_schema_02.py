"""Synthetische Schema-Prüfung; benötigt jsonschema mit referencing."""
import copy
import json
import unittest
from pathlib import Path

from jsonschema import Draft202012Validator
from referencing import Registry, Resource

ROOT = Path(__file__).resolve().parent.parent


def load(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


CORE = load("spezifikation/core-0.2.schema.json")
EXT = load("spezifikation/research-extension.schema.json")
OLD = load("spezifikation/core.schema.json")
REGISTRY = Registry().with_resources([(CORE["$id"], Resource.from_contents(CORE)),
                                      (EXT["$id"], Resource.from_contents(EXT))])
VALIDATOR = Draft202012Validator(CORE, registry=REGISTRY, format_checker=Draft202012Validator.FORMAT_CHECKER)


class ResearchSchemaTest(unittest.TestCase):
    def setUp(self):
        self.sample = load("beispiele/fall.json")
        self.sample["version"] = "0.2.0"

    def test_existing_snapshot_and_uncertain_evidence(self):
        self.sample["claims"][0]["evidence"][0]["stance"] = "unspecified"
        self.sample["claims"][0]["extensions"] = {
            "org.ancestexplorer.research": {"version": "0.1.0", "data": {
                "sourceRecord": {"system": "test-project", "recordType": "aussagen", "key": "A0001", "originalStatus": "Belegt"},
                "sourceClaim": {"originalValue": "P0002", "dateOriginal": "28.?.1888"}
            }}
        }
        self.assertEqual(list(VALIDATOR.iter_errors(self.sample)), [])

    def test_invalid_extension_and_hash_rejected(self):
        self.sample["entities"][0]["extensions"] = {
            "org.ancestexplorer.research": {"version": "0.1.0", "data": {
                "assetDetails": {"sha256": "incorrect"}
            }}
        }
        self.assertTrue(list(VALIDATOR.iter_errors(self.sample)))
        self.sample["entities"][0]["extensions"]["org.ancestexplorer.research"]["data"] = {"unknown": True}
        self.assertTrue(list(VALIDATOR.iter_errors(self.sample)))

    def test_unrelated_extension_survives(self):
        self.assertEqual(list(VALIDATOR.iter_errors(self.sample)), [])

    def test_synthetic_research_import(self):
        example = load("beispiele/forschungsimport-0.2.json")
        self.assertEqual(list(VALIDATOR.iter_errors(example)), [])
        entities = {entity["id"]: entity for entity in example["entities"]}
        citations = {citation["id"]: citation for citation in example["citations"]}
        activities = {activity["id"] for activity in example["activities"]}
        for citation in citations.values():
            self.assertEqual(entities[citation["source"]]["kind"], "source")
            self.assertEqual(entities[citation["asset"]]["kind"], "asset")
        for claim in example["claims"]:
            self.assertIn(claim["subject"], entities)
            self.assertIn(claim["value"]["target"], entities)
            self.assertIn(claim["activity"], activities)
            for evidence in claim["evidence"]:
                self.assertIn(evidence["citation"], citations)

    def test_version_boundaries(self):
        self.assertTrue(list(Draft202012Validator(OLD).iter_errors(self.sample)))
        self.sample["version"] = "0.1.0"
        self.assertTrue(list(VALIDATOR.iter_errors(self.sample)))
        self.assertEqual(list(Draft202012Validator(OLD).iter_errors(self.sample)), [])


if __name__ == "__main__":
    Draft202012Validator.check_schema(CORE)
    Draft202012Validator.check_schema(EXT)
    unittest.main()
