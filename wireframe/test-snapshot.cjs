// Ohne Browser und ohne zusätzliche Pakete.
const fs=require("node:fs")
const path=require("node:path")
const vm=require("node:vm")
const assert=require("node:assert/strict")
const sample=require("../beispiele/forschungsimport-0.2.json")
const two={...require("../beispiele/fall.json"),version:"0.2.0"}
const {projectSnapshot,snapshotSchemas}=vm.runInNewContext(
  ["schemas.js","snapshot.js","projection.js"].map(f=>fs.readFileSync(path.join(__dirname,f),"utf8")).join("\n")+
  "\n;({projectSnapshot,snapshotSchemas})")
assert.equal(JSON.stringify(snapshotSchemas),JSON.stringify([
  require("../spezifikation/core-0.2.schema.json"),require("../spezifikation/research-extension.schema.json")
]))
const model=projectSnapshot(sample)
const [child,parent]=Object.values(model.persons)
assert.equal(child.links[0].id,parent.id)
assert.equal(parent.links[0].id,child.id)
assert.ok(child.links[0].up && !parent.links[0].up)
assert.equal(child.links[0].claim.status,"unverified")
assert.equal(child.links[0].claim.evidence[0].stance,"unspecified")
assert.equal(child.citations[0],sample.citations[0].id)
assert.equal(child.events.length,0)
assert.equal(child.birthYear,undefined)
assert.equal(model.min,null)
const t=projectSnapshot(two)
const [a,b]=Object.values(t.persons)
assert.equal(a.chapters.length,0)
assert.equal(a.events[0].dates.length,2)
assert.equal(b.chapters[0].event.year,1884)
assert.equal(b.birthYear,undefined)
const ext="org.ancestexplorer.research"
let failures=0
function invalid(edit,pattern,base=sample) {
  const d=structuredClone(base)
  edit(d,d.claims[0])
  assert.throws(()=>projectSnapshot(d),pattern)
  failures++
}
invalid(d=>d.version="0.1.0",/version/)
invalid(d=>d.entities=null,/entities/)
invalid(d=>d.entities[1].id=d.claims[0].id,/Doppelte ID/)
invalid(d=>d.entities[0].id="a",/Format/)
invalid(d=>d.entities[0].visibility="unknown",/visibility/)
invalid(d=>d.citations[0].source=d.entities[0].id,/source/)
invalid(d=>d.citations[0].asset=d.entities[0].id,/asset/)
invalid((d,c)=>c.subject=d.project,/subject/)
invalid((d,c)=>c.activity=d.project,/activity/)
invalid((d,c)=>c.value.target=d.project,/target/)
invalid((d,c)=>c.value.target=d.entities[2].id,/Zieltyp/)
invalid((d,c)=>c.value.target=c.subject,/Selbstelternschaft/)
invalid((d,c)=>c.value.text="test",/Unerwartetes Feld/)
invalid((d,c)=>c.recorded="2001-02-29T13:15:00Z",/Zeitstempel/)
invalid((d,c)=>c.evidence[0].citation=d.project,/citation/)
invalid((d,c)=>c.evidence[0].stance="unknown",/stance/)
invalid((d,c)=>c.evidence.push(c.evidence[0]),/Doppelte Fundstelle/)
invalid((d,c)=>c.status="verified",/Beleg/)
invalid((d,c)=>c.status="refuted",/Beleg/)
invalid((d,c)=>c.derivedFrom=[c.id],/Zyklus/)
invalid((d,c)=>c.supersedes=c.id,/Zyklus/)
invalid((d,c)=>c.valid={original:"?",precision:"range",earliest:"1862-01-02",latest:"1862-01-01"},/Datumsgrenzen/)
invalid(d=>d.claims.at(-1).value.date.latest="1880-01-01",/Datumsgrenzen/,two)
invalid(d=>d.entities[0].extensions=d.claims[0].extensions,/falschen Objekt/)
invalid(d=>d.entities[3].extensions[ext].data.assetDetails.sha256="123",/sha256/)
invalid(d=>d.entities[3].extensions[ext].data.assetDetails.paths=["..\\file"],/Medienpfad/)
invalid((d,c)=>{
  c.predicate="genealogy.biological_parent_of"
  c.status="verified"
  c.evidence[0].stance="supports"
  d.claims.push({...c,id:sample.citations[0].group,subject:c.value.target,value:{target:c.subject}})
},/Zyklus/)
const revision=structuredClone(sample)
revision.claims.push({...sample.claims[0],id:sample.citations[0].group,supersedes:sample.claims[0].id,
  predicate:"research.source_statement",value:{text:"Geburt 1888?"}})
const revised=projectSnapshot(revision)
assert.equal(revised.persons[child.id].links.length,0)
assert.equal(revised.persons[parent.id].chapters.length,0)
assert.equal(revised.claims.size,2)
console.log("Schemaabgleich, beide Projektionen, Ablösung und "+failures+" Negativfälle OK")
