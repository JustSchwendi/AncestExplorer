// Nur die Schlüsselwörter der beiden gebündelten 0.2-Schemata. Keine externen $refs.
class SnapshotError extends Error {}
function requireField(ok, path, message="Ungültiger Wert") {
  if(!ok) throw new SnapshotError(`${path} · ${message}`)
}
function calendarDate(s) {
  if(!/^\d{4}-\d\d-\d\d$/.test(s)) return false
  const d=new Date(s+"T00:00:00Z")
  return !isNaN(d) && d.toISOString().slice(0,10)===s
}
function checkShape(value,schema=snapshotSchemas[0],path="Snapshot") {
  const [core,extension]=snapshotSchemas
  if(schema.$ref) {
    const target=schema.$ref==="research-extension.schema.json" ? extension : core.$defs[schema.$ref.split("/").pop()]
    return checkShape(value,target,path)
  }
  if(schema.oneOf) {
    // Die vier Wertformen haben disjunkte Pflichtfelder und verbieten Zusatzfelder.
    const variant=schema.oneOf.find(s=>s.required.some(k=>Object.hasOwn(value??{},k)))
    requireField(variant,path,"Genau ein Ziel, Text, Datum oder Koordinatenpaar erwartet")
    return checkShape(value,variant,path)
  }
  if(schema.anyOf) {
    if(schema.anyOf[0].enum.includes(value)) return
    return checkShape(value,schema.anyOf[1],path)
  }
  const type=Array.isArray(value)?"array":value===null?"null":typeof value
  if(schema.type) requireField(schema.type==="integer"?Number.isInteger(value):schema.type===type,path,"Falscher Datentyp")
  if(schema.enum) requireField(schema.enum.includes(value),path,"Unbekannter Wert")
  if("const" in schema) requireField(value===schema.const,path,"Erwartet wird Version "+schema.const)
  if(schema.pattern) requireField(new RegExp(schema.pattern).test(value),path,"Ungültiges Format")
  if(schema.minLength) requireField(value.length>=schema.minLength,path,"Leerer Eintrag")
  if(schema.minimum!=null) requireField(value>=schema.minimum && value<=schema.maximum,path,"Koordinate außerhalb des Bereichs")
  if(schema.format==="date") requireField(calendarDate(value),path,"Ungültiges Datum")
  if(schema.format==="date-time") requireField(calendarDate(value.slice(0,10)) &&
    /^.{10}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/i.test(value),path,"Zeitstempel mit Zeitzone erwartet")
  if(schema.items) {
    value.forEach((v,i)=>checkShape(v,schema.items,`${path}[${i}]`))
    if(schema.uniqueItems) requireField(new Set(value).size===value.length,path,"Doppelter Eintrag")
  }
  if(schema.properties) {
    for(const key of schema.required||[]) requireField(Object.hasOwn(value,key),path+"."+key,"Pflichtfeld fehlt")
    for(const [key,v] of Object.entries(value)) {
      if(schema.propertyNames) checkShape(key,schema.propertyNames,path)
      const rule=Object.hasOwn(schema.properties,key)?schema.properties[key]:schema.additionalProperties
      requireField(rule,path,"Unerwartetes Feld")
      checkShape(v,rule,path+"."+key)
    }
  }
}

const researchData=obj=>obj.extensions?.["org.ancestexplorer.research"]?.data || {}
const parentTypes={
  "genealogy.parent_of":"Elternteil",
  "genealogy.recorded_parent_of":"Eingetragenes Elternteil",
  "genealogy.biological_parent_of":"Biologisches Elternteil",
  "genealogy.adoptive_parent_of":"Adoptivelternteil"
}
const roles={
  "event.born":"Geburt", "event.died":"Tod", "event.baptized":"Taufe",
  "event.spouse":"Ehepartnerrolle", "event.godparent":"Patenschaft", "event.witness":"Zeugenschaft"
}
const signatures={
  "person.name":["person","text"], "genealogy.partner_of":["person","person"],
  "family.member":["person","family"], "event.date":["event","date"], "event.place":["event","place"],
  "place.name":["place","text"], "place.position":["place","lon"], "place.part_of":["place","place"],
  "residence.at":["person","place building"], "building.located_in":["building","place"],
  "group.member":["person","group organization"], "property.owns":["person","property"],
  "story.mentions":["story","*"], "case.concerns":["case","*"], "research.source_statement":["person","text"]
}
function checkExtension(obj,type,path) {
  const data=researchData(obj)
  const permitted={sourceRecord:["entity","claim","citation","activity"],sourceClaim:["claim"],
    researchActivity:["activity"],citationDetails:["citation"],assetDetails:["asset"],researchCase:["case"]}
  for(const key of Object.keys(data)) {
    requireField(permitted[key].includes(type)|| (type==="entity" && permitted[key].includes(obj.kind)),path,key+" am falschen Objekt")
  }
  for(const p of data.assetDetails?.paths||[]) {
    requireField(!/[:\x00-\x1f]/.test(p) && p.split(/[\\/]/).every(part=>part.trim() && !/^\.+$/.test(part.trim())),path,"Unsicherer Medienpfad")
  }
}
function checkCycles(edges,field) {
  // Iterativer Abbau der Kanten, auch für lange Revisionsketten.
  const counts=new Map(), next=new Map()
  for(const [a,b] of edges) {
    if(!next.has(a)) next.set(a,[])
    next.get(a).push(b)
    if(!counts.has(a)) counts.set(a,0)
    counts.set(b,(counts.get(b)||0)+1)
  }
  const queue=[...counts.keys()].filter(k=>!counts.get(k))
  for(const id of queue) for(const to of next.get(id)||[]) {
    counts.set(to,counts.get(to)-1)
    if(!counts.get(to)) queue.push(to)
  }
  requireField(queue.length===counts.size,field,"Zyklus erkannt")
}
function validateSnapshot(doc) {
  checkShape(doc)
  requireField(!doc.extensions?.["org.ancestexplorer.research"],"extensions","Forschungserweiterung am Projekt")
  const ids=new Map([[doc.project,"project"]])
  const entities=new Map()
  for(const [list,type] of Object.entries({entities:"entity",claims:"claim",citations:"citation",activities:"activity"})) {
    doc[list].forEach((obj,i)=>{
      const path=`${list}[${i}]`
      requireField(!ids.has(obj.id),path+".id","Doppelte ID")
      ids.set(obj.id,type)
      if(type==="entity") entities.set(obj.id,obj)
      checkExtension(obj,type,path)
    })
  }
  const ref=(id,type,path)=>requireField(ids.get(id)===type,path,"Verweis fehlt oder hat falschen Typ")
  doc.citations.forEach(({source,asset},i)=>{
    requireField(entities.get(source)?.kind==="source",`citations[${i}].source`,"Quelle fehlt")
    if(asset) requireField(entities.get(asset)?.kind==="asset",`citations[${i}].asset`,"Medienobjekt fehlt")
  })
  const revisions=[], derivations=[], biological=[]
  doc.claims.forEach((c,i)=>{
    const path=`claims[${i}].`
    const {id,subject,predicate:p,value:v,evidence,status}=c
    ref(subject,"entity",path+"subject")
    ref(c.activity,"activity",path+"activity")
    if(v.target) ref(v.target,"entity",path+"value.target")
    const rule=parentTypes[p]?["person","person"]:roles[p]?["person","event"]:signatures[p]
    if(rule) {
      requireField(entities.get(subject).kind===rule[0],path+"subject","Unpassender Subjekttyp")
      requireField(v.target ? rule[1]==="*"||rule[1].split(" ").includes(entities.get(v.target).kind) :
        Object.hasOwn(v,rule[1]),path+"value","Unpassender Wert oder Zieltyp")
    }
    if(parentTypes[p]) requireField(subject!==v.target,path+"value.target","Selbstelternschaft")
    if(p==="genealogy.biological_parent_of" && status==="verified") biological.push([subject,v.target])
    for(const d of [v.date,c.valid]) if(d?.earliest && d.latest)
      requireField(d.earliest<=d.latest,path+(d===c.valid?"valid":"value.date"),"Vertauschte Datumsgrenzen")
    const seen=new Set()
    evidence.forEach(({citation},j)=>{
      ref(citation,"citation",path+`evidence[${j}].citation`)
      requireField(!seen.has(citation),path+"evidence","Doppelte Fundstelle")
      seen.add(citation)
    })
    if(status==="verified"||status==="refuted") {
      const expected=status==="verified"?"supports":"contradicts"
      requireField(c.reason?.trim() && evidence.some(e=>e.stance===expected),path+"status","Begründung oder passender Beleg fehlt")
    }
    if(c.supersedes) {
      ref(c.supersedes,"claim",path+"supersedes")
      revisions.push([id,c.supersedes])
    }
    for(const base of c.derivedFrom||[]) {
      ref(base,"claim",path+"derivedFrom")
      derivations.push([id,base])
    }
  })
  checkCycles(revisions,"supersedes")
  checkCycles(derivations,"derivedFrom")
  checkCycles(biological,"Biologische Abstammung")
  return entities
}
