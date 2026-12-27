// Alle Projektionen verwenden dieselben Personen-IDs. Keine eigene Speicherung.
const views = {
  tree: ["Stammbaum", treeView],
  net: ["Netzwerk", networkView],
  lines: ["Lebenslinien", linesView],
  pin: ["Karte", mapView],
  fan: ["Ahnenfächer", fanView]
}
function portrait(id) {
  const photo=photoFor(id)
  if(photo.url) return `<img class="photo supplied" src="${photo.url}" alt="Eigenes Porträt" title="${photo.hint}">`
  if(photo.n==null) return `<span class="photo blank" title="${photo.hint}">${icon("person",26)}</span>`
  const n=photo.n
  const centers = [112,316,522,725,925]
  const rows = [111,316,521,725,930,1122,1300,1456]
  const d = n<25 ? 184 : n<30 ? 170 : 145
  const x = (centers[n%5]-d/2)/(1024-d)*100
  const y = (rows[Math.floor(n/5)]-d/2)/(1536-d)*100
  return `<span role="img" aria-label="Beispielbild" title="${photo.hint}" class="photo mock" data-sample="${n}" style="background-size:${1024/d*100}% auto;background-position:${x}% ${y}%"></span>`
}
function personRow(id, label="") {
  const p = people[id]
  return `<button class="row" data-person="${id}">${portrait(id)}<span><b>${p.name}</b><small>${years(p)}</small></span><em>${label}</em>${icon("right",16)}</button>`
}
function personList(ids) {
  return `<div class="scroll"><div class="directory">${[...new Set(ids)].map(id=>personRow(id,people[id].job)).join("")}</div></div>`
}
function familyMembers() {
  const f = families[state.family]
  return [...(state.parents ? f.parents.flatMap(parentsOf) : []), ...f.parents, ...(state.children ? f.children : [])]
}
function at(x,y) {return `left:${x}px;top:${y}px`}
function nodeCard(id,x,y,large=false,lowerRow=false,side="right") {
  const p = people[id]
  const add=state.view==="tree" && !research && guideActive ? `<div class="tree-add ${side==="left"?"out-left":"out-right"}" style="${at(x,y)}" aria-label="Person zu ${html(p.name)} hinzufügen"><button data-add-person="${html(id)}" data-relation="parent" title="Elternteil hinzufügen" aria-label="Elternteil von ${html(p.name)} hinzufügen">+</button><button data-add-person="${html(id)}" data-relation="relative" title="Verwandte hinzufügen" aria-label="Verwandte zu ${html(p.name)} hinzufügen">+</button><button data-add-person="${html(id)}" data-relation="child" title="Kind hinzufügen" aria-label="Kind von ${html(p.name)} hinzufügen">+</button></div>` : ""
  return `<button data-person="${id}" aria-pressed="${state.id===id}" class="node ${lowerRow?"bottom-node":""} ${large?"large":""} ${state.id===id?"selected":""}" style="${at(x,y)}">
    <span class="likeness">${portrait(id)}<span class="age" hidden></span></span>
    <span><b>${research?p.name:p.name.replace(" ","<br>")}</b><small>${years(p)}</small></span></button>${add}`
}
function canvas(w,h,html) {
  return `<div class="diagram" style="width:${w}px;height:${h}px">${html}</div>`
}
// Auch eine Verzweigung ohne Personenkarte erhält eine ID. So endet die
// Hervorhebung genau an der Abzweigung und springt nicht zu allen Geschwistern.
function edge(from,to,path,social=false) {
  // Die Grundlinie bleibt beim Einzeichnen sichtbar. Bei der Patenschaft
  // das Strichmuster erhalten, auch wenn sie gerade hervorgehoben ist.
  const base=social?"":`<path d="${path}"/>`
  const style=social?'class="social"':'class="overlay" pathLength="1"'
  return `${base}<path data-from="${from}" data-to="${to}" ${style} d="${path}"/>`
}
function treeView() {
  const f = families[state.family]
  const showParents = state.parents && f.parents.some(id=>parentsOf(id).length)
  const showChildren = state.children && f.children.length
  const narrow = phone.matches
  const center = narrow ? 220 : 506
  const offset = narrow ? 112 : 254
  const middle = showParents ? (narrow ? 275 : 258) : 84
  const bottom = middle + (narrow ? 216 : 194)
  const height = showChildren ? bottom+74 : middle+86
  let cards="", paths=""
  function couple(ids,x,y,gap,large=false) {
    if(ids.length===1) { cards += nodeCard(ids[0],x,y,large); return }
    cards += nodeCard(ids[0],x-gap,y,large,false,"left") + nodeCard(ids[1],x+gap,y,large,false,"right")
    const join = "pair-"+ids[0]
    paths += edge(ids[0],join,`M${x-gap} ${y}H${x}`)
    paths += edge(join,ids[1],`M${x} ${y}H${x+gap}`)
    const wedding = Object.values(families).find(family=>family.parents===ids)?.wedding
    if(wedding) cards += `<button class="union ${large?"major":""}" style="${at(x,y)}" data-wedding="${ids[0]}" data-wedding-with="${ids[1]}" title="Heirat · ${wedding}">${icon("rings",large?23:19)}${large?year(wedding):""}</button>`
    else cards += `<span class="union" style="${at(x,y)}" aria-label="Familienverbindung">·</span>`
  }
  couple(f.parents, center, middle, offset, true)
  if (showParents) f.parents.forEach((id,i)=>{
    const x = f.parents.length===1 ? center : center + (i===0 ? -offset : offset)
    if(!parentsOf(id).length) return
    couple(parentsOf(id),x,63,narrow ? 58 : 128)
    paths += edge("pair-"+parentsOf(id)[0],id,`M${x} 63V${middle}`)
    const key = familyKey(parentFamily(id))
    if (parentsOf(id).some(k=>parentsOf(k).length))
      cards += `<button data-family="${key}" class="expand" style="${at(x,22)}" title="Vorfahren von ${people[id].name} anzeigen">${icon("plus",16)}</button>`
  })
  if(showChildren) {
    const gap = Math.min(narrow?148:302, (narrow?330:770)/Math.max(1,f.children.length-1))
    paths += edge("pair-"+f.parents[0],"siblings",`M${center} ${middle}V${middle+100}`)
    f.children.forEach((id,i)=>{
      const x = center+(i-(f.children.length-1)/2)*gap
      const d = Math.sign(x-center)
      paths += edge("siblings",id,d ? `M${center} ${middle+100}H${x-d*12}q${d*12} 0 ${d*12} 12V${bottom}` : `M${center} ${middle+100}V${bottom}`)
      cards += nodeCard(id,x,bottom,false,true)
    })
    if(f.children.length>1) cards += `<button class="collapse" style="${at(center,middle+100)}" data-toggle="children" aria-expanded="true" title="Kinder ausblenden">${icon("minus",15)}</button>`
  } else if (f.children.length) {
    cards += `<button class="restore-children" style="${at(center,middle+(narrow?106:86))}" data-toggle="children" aria-expanded="false">${icon("plus",15)} ${f.children.length} ${f.children.length===1?"Kind":"Kinder"}</button>`
  }
  return canvas(center*2,height+(!showChildren && f.children.length?55:0),`<svg class="edges" aria-hidden="true" width="100%" height="100%">${paths}</svg>${cards}`)
}

function relationships(id) {
  if(research) return people[id].links
  const links = []
  function add(ids,label,social=false) {ids.forEach(k=>links.push({id:k,label,social}))}
  add(parentsOf(id),"Elternteil")
  for(const f of ownFamilies(id)) {
    const partner=f.parents.find(k=>k!==id)
    if(partner) add([partner],f.wedding?"Ehe":f.relationship==="affair"?"Affäre":"Partnerschaft")
  }
  add(childrenOf(id),"Kind")
  const siblings=parentFamily(id)?.children.filter(k=>k!==id)||[]
  add(siblings,"Geschwister")
  add([...new Set(parentsOf(id).flatMap(childrenOf))].filter(k=>k!==id && !siblings.includes(k)),"Halbgeschwister")
  if(baptisms[id]) add([baptisms[id].godparent],"Patin",true)
  add(godchildren(id),"Patenkind",true)
  return links
}
function networkView() {
  const links = relationships(state.id)
  if(phone.matches) return `<div class="scroll"><div class="directory">
    ${personRow(state.id,"Fokus")}
    ${links.map(r=>`<button class="mobile-edge" data-why="${r.id}">${icon("net",16)}${r.label} · Warum verbunden?</button>${personRow(r.id)}`).join("")}</div></div>`
  let edges="", nodes=nodeCard(state.id,500,266,true)
  links.forEach(({id,label,social},i)=>{
    const side = i%2 ? 1 : -1
    const count = side===1?Math.floor(links.length/2):Math.ceil(links.length/2)
    const x = 500 + side*375, y = 266+(Math.floor(i/2)-(count-1)/2)*186
    edges += edge(state.id,id,`M500 266L${x} ${y}`,social)
    nodes += nodeCard(id,x,y,false,y>400)+`<button class="link-label" style="${at(500+side*195,266+(y-266)*.52)}" data-why="${id}">${label}</button>`
  })
  return canvas(1000,532,`<svg class="edges" width="100%" height="100%">${edges}</svg>${nodes}`)
}

function lifelinePerson(id) {
  const p=people[id]
  return `<button data-person="${id}">${portrait(id)}<span class="line-person">${p.name}<small>${years(p)}<span class="age" hidden></span></small></span></button>`
}
function linesView() {
  const ids = [...new Set([state.id,...familyMembers()])]
  return `<div class="scroll"><div class="lifelines">${ids.map(id=>{
    const p = people[id]
    return `<div class="lifeline ${state.id===id?"active":""}">${lifelinePerson(id)}
      <div class="bar">${p.birth && p.death?`<i style="left:${percent(year(p.birth))}%;width:${percent(year(p.death))-percent(year(p.birth))}%"></i>`:""}
        ${eventsFor(id).map((e,i)=>`<button title="${e.type} · ${e.alternative?e.date+" / "+e.alternative+" · strittig":e.date}" style="left:${percent(year(e.date))}%" data-event="${id}-${i}" class="${e.icon} ${e.alternative?"disputed":""}"></button>`).join("")}</div></div>`
  }).join("")}<div class="axis">${ticks()}</div>
  <div class="legend">○ Geburt　 ◇ Ereignis　 ● Tod</div></div></div>`
}

function mapView() {
  return `<div class="map-layout ${state.radar?"with-radar":""}"><div class="map-frame"><div id="geo-map" aria-label="Interaktive Karte. Ziehen zum Verschieben, Mausrad oder Plus und Minus zum Zoomen."></div><div class="map-attribution-note">Natural Earth · Schematische Demo · Ortspositionen ungefähr</div><div id="map-error" class="map-error" role="status" hidden></div></div>${state.radar?`<div id="map-chart">${mapTreemap(mapEntries())}</div>`:""}</div>`
}

// Rechteckflächen entsprechen der Zahl unterschiedlicher Personen mit Ortsbeleg.
function mapTreemap(entries) {
  const groups=Object.entries(places).map(([id,p],i)=>({id,name:p.name,count:new Set(entries.filter(r=>r.e.place===id).map(r=>r.id)).size,color:["#b56539","#617f76","#94764b","#7a7891","#788d53"][i%5]})).filter(g=>g.count).sort((a,b)=>b.count-a.count)
  const boxes=[]
  function split(items,x,y,w,h) {
    if(items.length===1) {boxes.push({...items[0],x,y,w,h}); return}
    const total=items.reduce((sum,g)=>sum+g.count,0)
    let n=1,acc=items[0].count
    while(n<items.length-1 && acc+items[n].count<=total/2) acc+=items[n++].count
    const part=acc/total
    if(w>=h) {split(items.slice(0,n),x,y,w*part,h);split(items.slice(n),x+w*part,y,w*(1-part),h)}
    else {split(items.slice(0,n),x,y,w,h*part);split(items.slice(n),x,y+h*part,w,h*(1-part))}
  }
  const chartWidth=348,chartHeight=385
  if(groups.length) split(groups,0,0,chartWidth,chartHeight)
  const tiles=boxes.map(g=>`<button class="treemap-tile" data-place="${g.id}" style="left:${g.x/chartWidth*100}%;top:${g.y/chartHeight*100}%;width:${g.w/chartWidth*100}%;height:${g.h/chartHeight*100}%;background:${g.color}" aria-label="${html(g.name)}: ${g.count} ${g.count===1?"Person":"Personen"} mit Ortsbeleg"><b>${html(g.name)}</b><span>${g.count} ${g.count===1?"Person":"Personen"}</span></button>`).join("")
  return `<aside class="map-treemap" aria-label="Ortsverteilung"><h2>Wer war wo?</h2><p>${geo.ignoreTimeline?"Alle Jahre":`Im Jahr ${state.year}`}</p><div class="treemap-chart">${tiles||'<p class="treemap-empty">Keine Ortsbelege für diese Auswahl.</p>'}</div><small>Fläche: Personen mit Ortsbeleg. Ein Ereignis belegt keinen dauerhaften Wohnsitz. Ort auswählen für Details.</small></aside>`
}

function mapBackground() { return `<defs><pattern id="plots" patternUnits="userSpaceOnUse" width="65" height="55" patternTransform="rotate(32)"><path d="M0 0H65V55H0ZM14 0V55M36 0V55" fill="none" stroke="#9e8f60" opacity=".23"/></pattern></defs>
    <rect width="100%" height="100%" fill="url(#plots)"/>
    <path fill="#b9c499" d="M0 0H90Q185 45 110 174T186 277L276 345 180 400 0 460ZM850 0H920V268Q822 235 786 149T850 0M289 290Q425 266 434 324T271 399Z"/>
    <path stroke="#a9c5c6" stroke-width="15" fill="none" d="M120 0Q256 211 514 65T920 91"/>
    <path fill="#b5cfd0" stroke="#90b5b4" stroke-width="3" d="M381 550Q421 303 555 333T511 399L481 550"/>
    <g stroke="#c3a778" fill="none" stroke-width="3"><path d="M0 112L184 102 282 134 455 158 490 257 620 314 920 348M51 0L184 102 227 276 224 433 365 411 490 257 654 150 920 171M0 499L224 433 272 550M184 102L326 0M455 158L443 0M620 314L812 550"/></g>` }
