"""Erzeugt den separaten 0.2-Schemaentwurf aus dem unveränderten 0.1-Vertrag."""
import copy
import json
from pathlib import Path

base = Path(__file__).resolve().parent
schema = json.loads((base / "core.schema.json").read_text(encoding="utf-8"))
schema = copy.deepcopy(schema)
schema["$id"] = "https://example.org/ancestexplorer/0.2.0/core.schema.json"
schema["title"] = "AncestExplorer · Snapshot 0.2.0 (draft)"
schema["properties"]["version"]["const"] = "0.2.0"
schema["$defs"]["extensions"]["properties"] = {
    "org.ancestexplorer.research": {"$ref": "research-extension.schema.json"}
}
stance = schema["$defs"]["claim"]["properties"]["evidence"]["items"]["properties"]["stance"]["enum"]
stance.append("unspecified")
(base / "core-0.2.schema.json").write_text(json.dumps(schema, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
