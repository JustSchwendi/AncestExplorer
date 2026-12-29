// Inhalte werden beim Übergang in HTML kodiert. Attribute für Navigation enthalten
// ausschließlich geprüfte UUIDs, interne Schlüssel oder numerische Indizes.
const html=value=>String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))
const statusText={unverified:"Ungeprüft",supported:"Gestützt",verified:"Geprüft",disputed:"Strittig",refuted:"Widerlegt"}
const stanceText={supports:"Stützend",contradicts:"Widersprechend",context:"Kontext",unspecified:"Rolle unbestimmt"}
const predicateName=p=>parentTypes[p]||roles[p]||({
  "person.name":"Name","research.source_statement":"Quellaussage","event.date":"Datierung",
  "event.place":"Ereignisort","place.position":"Koordinaten","residence.at":"Wohnort",
  "genealogy.partner_of":"Partnerschaft","family.member":"Familienzugehörigkeit"
})[p]||p

function residenceYears(c) {
  const d=c.valid
  if(c.status!=="verified" || !d?.earliest || !d.latest ||
    !["day","month","year","range"].includes(d.precision)) return []
  return [Number(d.earliest.slice(0,4)),Number(d.latest.slice(0,4))]
}
function projectSnapshot(doc) {
  const entities=validateSnapshot(doc)
  const persons=Object.create(null)
  const byId=list=>new Map(list.map(obj=>[obj.id,obj]))
  const citations=byId(doc.citations), claims=byId(doc.claims)
  const replaced=new Set(doc.claims.map(c=>c.supersedes).filter(Boolean))
  const related=new Map()
  for(const entity of entities.values()) {
    related.set(entity.id,[])
    if(entity.kind==="person") persons[entity.id]={
      id:entity.id,name:html(entity.label),label:entity.label,aliases:entity.aliases||[],links:[],events:[],job:""
    }
  }
  for(const c of doc.claims) {
    if(replaced.has(c.id)) continue
    related.get(c.subject).push(c)
    if(c.value.target && c.value.target!==c.subject) related.get(c.value.target).push(c)
  }
  const years=[]
  const kin=new Map()
  const active=c=>c.status!=="refuted"
  const oneVerified=list=>list.length===1 && list[0].status==="verified"?list[0]:null
  for(const p of Object.values(persons)) {
    // Gruppiert mehrere Aussagen derselben Richtung, ohne ihren Status oder
    // ihre Fundstellen zu verlieren. Keine Orts- oder Patenpfade im Stammbaum.
    const family={parents:new Map(),children:new Map(),partners:new Map()}
    kin.set(p.id,family)
    const direct=related.get(p.id)
    p.direct=direct
    const relevant=new Set(direct)
    for(const c of direct.filter(active)) {
      const other=c.subject===p.id?c.value.target:c.subject
      if(persons[other] && other!==p.id) {
        const parent=!!parentTypes[c.predicate]
        const label=parent && c.subject===p.id?"Kind":predicateName(c.predicate)
        const link={id:other,label,claim:c,parent,up:parent && other===c.subject}
        p.links.push(link)
        const group=parent?(link.up?family.parents:family.children):
          c.predicate==="genealogy.partner_of"?family.partners:null
        if(group) {
          if(!group.has(other)) group.set(other,[])
          group.get(other).push(link)
        }
      }
      if(c.predicate==="residence.at") years.push(...residenceYears(c))
      if(!roles[c.predicate]) continue
      const event=entities.get(other)
      const facts=related.get(other).filter(f=>f.subject===other)
      facts.forEach(f=>relevant.add(f))
      const dates=facts.filter(f=>active(f)&&f.predicate==="event.date")
      const places=facts.filter(f=>active(f)&&f.predicate==="event.place")
      const date=oneVerified(dates)?.value.date
      const certain=c.status==="verified" && date?.earliest && date.latest &&
        ["day","month","year"].includes(date.precision) && date.earliest.slice(0,4)===date.latest.slice(0,4)
      const y=certain?Number(date.earliest.slice(0,4)):null
      const day=certain && date.precision==="day" && date.earliest===date.latest?date.earliest:null
      if(y!==null) years.push(y)
      p.events.push({role:c,event,dates,places,year:y,day,type:roles[c.predicate]})
    }
    p.events.sort((a,b)=>(a.year??Infinity)-(b.year??Infinity)||(a.day||"").localeCompare(b.day||""))
    p.claims=[...relevant]
    p.citations=[...new Set(p.claims.flatMap(c=>c.evidence.map(e=>e.citation)))]
    for(const [role,key] of [["event.born","birth"],["event.died","death"]]) {
      const matches=p.events.filter(e=>e.role.predicate===role)
      if(matches.length!==1) continue
      const e=matches[0]
      if(key==="birth" && e.role.status==="verified") p.birthplace=oneVerified(e.places)?.value.target
      p[key+"Year"]=e.year
      if(e.day) p[key]=e.day.split("-").reverse().join(".")
    }
    p.life=p.birthYear==null && p.deathYear==null?"Lebensdaten offen":`${p.birthYear??"?"} – ${p.deathYear??"?"}`
    p.chapters=p.events.flatMap((e,index)=>{
      if(e.year===null) return []
      const date=html(e.dates[0].value.date.original)
      return [{id:p.id,index,key:e.role.id,actors:[p.id],date,
        text:`${p.name} · ${html(e.event.label)}`,
        event:{type:e.type,year:e.year,date:e.day?.split("-").reverse().join("."),icon:"clock",book:"Aussagen"}}]
    })
  }
  const min=years.reduce((a,b)=>Math.min(a,b),Infinity)
  const max=years.reduce((a,b)=>Math.max(a,b),-Infinity)
  return {doc,entities,persons,kin,hasBirthPlaces:Object.values(persons).some(p=>p.birthplace),claims,citations,related,replaced,first:Object.keys(persons)[0]??null,
    min:years.length?min:null,max:years.length?max:null}
}
