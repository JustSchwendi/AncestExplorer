// Fachliche Projektionen für den privaten, nur lesenden Forschungsmodus.
function fanParents(id) {
  if(!id) return []
  const ids=[...new Set(people[id].links.filter(l=>l.up && l.claim.status==="verified" && (!geo.bio || l.claim.predicate==="genealogy.biological_parent_of")).map(l=>l.id))]
  return ids.length<=2?ids:[]
}
const empty=text=>`<p class="missing">${text}</p>`
const directory=body=>`<div class="scroll"><div class="directory">${body}</div></div>`
const entityName=id=>html(research.entities.get(id).label)
function valueText(v) {
  if(v.target) return entityName(v.target)
  if(v.date) return html(v.date.original)
  if(v.text) return html(v.text)
  return `${v.lon}°, ${v.lat}°`
}
function claimRow(c) {
  return `<button class="event" data-claim="${c.id}"><span class="medal">${icon(c.value.target?"net":"file",17)}</span>
    <span><b>${predicateName(c.predicate)}</b> <em>${statusText[c.status]}</em>
    <small>${entityName(c.subject)} → ${valueText(c.value)}</small></span>${icon("right",16)}</button>`
}
function citationRow(id,stance) {
  const c=research.citations.get(id)
  return `<button class="row" data-citation="${id}">${icon("book",18)}<span><b>${entityName(c.source)}</b>
    <small>${html(c.locator)} · ${html(c.kind)}</small></span>${stance?`<em>${stanceText[stance]}</em>`:""}${icon("right",16)}</button>`
}
function claimDialog(id) {
  const c=research.claims.get(id)
  const {sourceRecord:r,sourceClaim:o}=researchData(c)
  const fields=[["Ursprünglicher Status",r?.originalStatus],["Originaltyp",r?.originalType],["Originalwert",o?.originalValue],
    ["Originaldatum",o?.dateOriginal],["Originalort",o?.placeOriginal],["Heutiger Ort",o?.placeCurrent],
    ["Originalrolle",o?.roleOriginal],["Gültigkeit",c.valid?.original],["Begründung",c.reason]]
  const involved=[...new Set([c.subject,c.value.target])].filter(k=>people[k])
  show(predicateName(c.predicate),`<div class="summary"><b>${entityName(c.subject)} → ${valueText(c.value)}</b>
    <small>${statusText[c.status]} · ${c.predicate}${research.replaced.has(id)?" · ersetzt":""}</small></div>
    ${c.predicate==="genealogy.parent_of"?'<p>Die Elternrolle ist nicht näher bestimmt. Die biologische Abstammung bleibt offen.</p>':""}
    <dl>${fields.filter(([,v])=>v).map(([k,v])=>`<dt>${k}</dt><dd>${html(v)}</dd>`).join("")}</dl>
    <h3>Fundstellen</h3>${c.evidence.map(e=>citationRow(e.citation,e.stance)).join("")||empty("Keine Fundstelle zugeordnet.")}
    ${c.evidence.length>1?`<p class="note">Beleggruppen · ${new Set(c.evidence.map(e=>research.citations.get(e.citation).group)).size}</p>`:""}
    ${involved.map(k=>personRow(k)).join("")}`)
}
function citationDialog(id) {
  const c=research.citations.get(id), d=researchData(c).citationDetails
  const refs=research.doc.claims.filter(a=>a.evidence.some(e=>e.citation===id))
  show("Fundstelle",`<h3>${entityName(c.source)}</h3>
    <div class="record"><small>${html(c.kind)} · ${html(c.locator)}</small><p>${c.excerpt?html(c.excerpt):"Kein Auszug hinterlegt."}</p></div>
    ${d?.note?`<p>${html(d.note)}</p>`:""}
    ${d?.translation?`<h3>Übersetzung</h3><p>${html(d.translation)}</p>`:""}
    <p class="note">${[d?.archive,d?.signature].filter(Boolean).map(html).join(" · ")}</p>
    <p class="note">${c.asset?entityName(c.asset)+" · Datei nicht geöffnet":"Kein Medienobjekt verknüpft"}</p>
    <h3>Aussagen</h3>${refs.map(a=>`<small>${stanceText[a.evidence.find(e=>e.citation===id).stance]}${research.replaced.has(a.id)?" · ersetzt":""}</small>${claimRow(a)}`).join("")||empty("Keine Aussage zugeordnet.")}`)
}
function researchSources() {
  const {doc}=research
  const sources=doc.entities.filter(e=>e.kind==="source")
  const used=new Set(doc.citations.map(c=>c.source))
  show("Quellen im Projekt",`<p class="note">${sources.length} Quellen · ${doc.citations.length} Fundstellen · ${new Set(doc.citations.map(c=>c.group)).size} Beleggruppen</p>
    ${doc.citations.map(c=>citationRow(c.id)).join("")||empty("Keine Fundstellen vorhanden.")}
    ${sources.filter(s=>!used.has(s.id)).map(s=>`<p>${html(s.label)}<small>Ohne Fundstelle</small></p>`).join("")}`)
}

function eventRow(e) {
  const dates=e.dates.map(c=>`${valueText(c.value)} · ${statusText[c.status]}`).join(" / ")
  return `<button class="event" data-occurrence="${e.role.id}"><span class="medal">${icon("clock",17)}</span>
    <span><b>${e.type}</b> <em>${statusText[e.role.status]}</em><small>${html(e.event.label)}</small>
    <small>${dates||"Datum offen"}</small></span>${icon("right",16)}</button>`
}
function eventDialog(role) {
  const id=research.claims.get(role).value.target
  const facts=research.related.get(id)
  const persons=[...new Set(facts.filter(c=>roles[c.predicate] && c.status!=="refuted").map(c=>c.subject))]
  show(entityName(id),facts.map(claimRow).join("")+persons.map(k=>personRow(k)).join(""))
}
function linkDialog(other) {
  const links=people[state.id].links.filter(l=>l.id===other)
  if(links.length===1) return claimDialog(links[0].claim.id)
  show("Verbindungen",links.map(l=>claimRow(l.claim)).join(""))
}
function researchDetails(panel,p) {
  let body
  if(state.tab==="Familie") body=p.links.map(l=>personRow(l.id,`${l.label} · ${statusText[l.claim.status]}`)).join("")||empty("Keine direkten Personenverbindungen.")
  else if(state.tab==="Belege") body=p.citations.map(id=>citationRow(id)).join("")||empty("Keine Fundstellen zugeordnet.")
  else body=`${p.aliases.length?`<p class="note">Auch bekannt als ${p.aliases.map(html).join(" · ")}</p>`:""}
    <h2>Lebensereignisse</h2>${p.events.map(eventRow).join("")||empty("Keine Ereignisse erfasst.")}
    <h2>Aussagen</h2>${p.direct.map(claimRow).join("")||empty("Keine Aussagen zugeordnet.")}`
  panel.innerHTML=`<div class="profile">${tool("closePanel","close","Personendetails schließen")}${tool("foldPanel","fold","Personenkarte nach rechts einklappen")}
    <div class="bust">${laurel()}${portrait(p.id)}</div><h1>${p.name}</h1><p>${p.life}</p>
    <button class="photo-info" data-action="settings">${icon("info",14)} ${pictures.has(p.id)?"Eigenes Bild":photoFor(p.id).n!=null?"Beispielbild":"Bild hinzufügen"}</button></div>
    <div class="tabs">${["Überblick","Familie","Belege"].map(t=>`<button data-tab="${t}" aria-pressed="${state.tab===t}">${t}${t==="Belege"?`<sup>${p.citations.length}</sup>`:""}</button>`).join("")}</div>
    <section class="content">${body}</section><footer><button class="primary" data-action="story">${icon("book")} Lebensgeschichte</button></footer>`
}
function researchStory() {
  const p=people[state.id]
  show("Lebensgeschichte",`<article>${portrait(p.id)}<h3>${p.name}</h3><small>${p.life}</small>
    ${p.chapters.length?`<button class="primary" data-action="startStory">${icon("play",17)} Zeitreise starten</button>${voiceButton()}`:
      empty("Keine eindeutig datierten, geprüften Ereignisse.")}
    ${p.chapters.map(c=>`<p><small>${c.date}</small>${c.event.type} · ${c.text} <button class="citation" data-occurrence="${c.key}">Aussagen</button></p>`).join("")}
    </article>${p.events.filter(e=>e.year===null).map(eventRow).join("")}`)
}
function researchTicks() {
  const n=Math.min(6,lastYear()-firstYear())
  return Array.from({length:n+1},(_,i)=>{
    const y=firstYear()+Math.round(i*(lastYear()-firstYear())/(n||1))
    return `<span style="left:${percent(y)}%">${y}</span>`
  }).join("")
}
function researchLines(p) {
  const ids=new Set([p.id,...p.links.map(l=>l.id)])
  const rows=[...ids].map(id=>{
    const person=people[id]
    const events=person.events.map(eventRow).join("")
    return `<section>${personRow(id)}${events||empty("Keine Ereignisse erfasst.")}</section>`
  }).join("")
  if(state.list || research.min===null) return directory(rows)
  const bars=[...ids].map(id=>{
    const q=people[id],start=q.birthYear,end=q.deathYear
    const bar=start!=null && end!=null && start<end ? `<i style="left:${percent(start)}%;width:${percent(end)-percent(start)}%"></i>`:""
    return `<div class="lifeline ${id===p.id?"active":""}">${lifelinePerson(id)}
      <div class="bar">${bar}${q.chapters.map(c=>`<button title="${c.event.type} · ${c.date}" style="left:${percent(c.event.year)}%" data-occurrence="${c.key}"></button>`).join("")}</div></div>`
  }).join("")
  return `<div class="scroll"><div class="lifelines">${bars}<div class="axis">${researchTicks()}</div></div>
    <div class="directory">${rows}</div></div>`
}
function researchPlaces() {
  const rows=[]
  for(const id of placeIds()) {
    const p=people[id]
    const records=[]
    for(const c of p.direct) if(c.predicate==="residence.at" && c.subject===id && c.status!=="refuted") {
      const [start,end]=residenceYears(c)
      if(placeVisible(start,end)) records.push([c,c.valid?.original])
    }
    for(const e of p.events) if(placeVisible(e.year)) {
      for(const c of e.places) records.push([c,e.dates.map(d=>d.value.date.original).join(" / ")])
    }
    if(!records.length) continue
    rows.push(personRow(id))
    for(const [c,date] of records) {
      const coords=research.related.get(c.value.target).filter(f=>f.predicate==="place.position" && f.subject===c.value.target && f.status!=="refuted")
      rows.push(`<small>${html(date||"Datierung offen")}</small>`+claimRow(c)+(coords.map(claimRow).join("")||empty("Keine Koordinaten erfasst.")))
    }
  }
  return directory(`<h2>Ortsangaben</h2>${rows.join("")||empty("Keine Ortsbelege für diese Auswahl.")}<p class="note">Lokale Ortsliste · Kein Kartenmaterial geladen</p>`)
}

// Eine Linie pro direktem Gegenüber. Mehrere Aussagen bleiben einzeln abrufbar.
function researchGraph(p,tree) {
  const groups=new Map()
  for(const link of p.links) {
    if(tree && !link.parent && link.claim.predicate!=="genealogy.partner_of") continue
    if(!groups.has(link.id)) groups.set(link.id,[])
    groups.get(link.id).push(link)
  }
  const links=[...groups.values()]
  const eventLinks=tree?"":p.events.map(eventRow).join("")
  if(state.list || links.length>6 || (!tree && (phone.matches || eventLinks))) {
    return directory(personRow(p.id,"Fokus")+links.map(group=>group.map(l=>claimRow(l.claim)).join("")+personRow(group[0].id)).join("")+
      eventLinks+(!links.length && !eventLinks?empty("Keine passenden Verbindungen erfasst."):""))
  }
  const top=links.filter(g=>g[0].up),bottom=links.filter(g=>!g[0].up)
  if(tree && links.some(g=>!g[0].parent)) return directory(personRow(p.id,"Fokus")+links.map(g=>g.map(l=>claimRow(l.claim)).join("")+personRow(g[0].id)).join(""))
  const cols=Math.max(top.length,bottom.length,1)
  const w=tree?Math.max(phone.matches?345:650,cols*(phone.matches?176:280)):1040
  const pitch=phone.matches?280:232
  const y=tree?(top.length?pitch+88:88):280
  const h=tree?y+92+(bottom.length?pitch:0):560
  let paths="",cards=nodeCard(p.id,w/2,y,true)
  links.forEach((g,i)=>{
    const l=g[0], row=l.up?top:bottom, side=i%2?1:-1
    const x=tree?w*(row.indexOf(g)+.5)/row.length:w/2+side*390
    const cy=tree?y+(l.up?-pitch:pitch):y+(Math.floor(i/2)-(Math.floor((links.length+(i%2?0:1))/2)-1)/2)*185
    const mid=(y+cy)/2
    const path=tree?`M${w/2} ${y} V${y+(cy-y)*.4}H${x}V${cy}`:`M${w/2} ${y}L${x} ${cy}`
    paths+=edge(p.id,l.id,path,g.some(r=>r.claim.status!=="verified"))
    const caption=g.length===1?`${l.label}<small>${statusText[l.claim.status]}</small>`:`${g.length} Aussagen`
    cards+=nodeCard(l.id,x,cy,false,cy>y)+`<button class="link-label" style="${at(tree?x:w/2+side*200,tree?y+(cy-y)*.62:mid)}" data-why="${l.id}">${caption}</button>`
  })
  return canvas(w,h,`<svg class="edges" width="100%" height="100%">${paths}</svg>${cards}`)
}
function renderResearch() {
  const p=people[state.id],view=state.view
  const hint=({fan:"Nur geprüfte Elternrollen · Bei mehr als zwei Eltern bleibt der Zweig offen.",
    net:"Direkte Verbindungen und Ereignisrollen",tree:"Direkte Eltern-, Kind- und Partnerangaben"})[view]
  $("#toolbar").innerHTML=`<div class="title">${stack.length?tool("back","back","Zurück"):""}
    <button data-action="search">${p?.name||"Keine Personen"}${icon("down",18)}</button></div>
    ${p && view==="pin"?'<div class="options"></div>':p?`<div class="options">${view==="fan" && !state.list && research.hasBirthPlaces?fanTools():""}<div class="control segmented">
    <button data-action="graph" aria-pressed="${!state.list}" title="${views[view][0]}">${icon(view,19)}</button>
    <button data-action="list" aria-pressed="${state.list}" title="Als Liste anzeigen">${icon("list",19)}</button></div></div>`:""}
    ${hint && p?`<small>${hint}</small>`:""}`
  $("#view").innerHTML=!p?directory(empty("Dieser Snapshot enthält keine Personen. Fundstellen sind über Quellen erreichbar.")):
    view==="pin"?researchPlaces():view==="lines"?researchLines(p):
    view==="fan"?(state.list?personList(ancestors(state.id,geo.fanDepth)):fanView()):researchGraph(p,view==="tree")
}
