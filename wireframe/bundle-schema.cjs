// node wireframe/bundle-schema.cjs — lokale Schemas auch unter file:// verfügbar machen.
const fs = require("node:fs")
const path = require("node:path")
const read = file => JSON.parse(fs.readFileSync(path.join(__dirname, "../spezifikation", file)))
const schemas = [read("core-0.2.schema.json"), read("research-extension.schema.json")]
fs.writeFileSync(path.join(__dirname, "schemas.js"),
  "// Generiert mit bundle-schema.cjs aus spezifikation/.\nconst snapshotSchemas = " + JSON.stringify(schemas) + "\n")
