// Ortsbezug = Geburtsort. Derselbe Ort hat auf Fächer und Karte dieselbe Farbe.
const originColors = {
  jois:"#287566", bruck:"#87578a", wien:"#32649b", neusiedl:"#b8561d", eisenstadt:"#96671e", muenchen:"#466b8b", linz:"#6f758f", gaenserndorf:"#687c38", moedling:"#9c5e70", guessing:"#a75340", graz:"#4e8060", leibnitz:"#a47a33"
}
const rings = ["Eltern","Großeltern","Urgroßeltern","4. Generation","5. Generation","6. Generation","7. Generation","8. Generation"]
const ringColors = ["#f1c7a6","#cdd8b9","#bfd2dd","#e8bcaf","#e4d59e","#c2d7cc","#cfc3da","#e5c7a6"]
const birthPlace=id=>people[id]?.birthplace
const birthYear=id=>research?people[id].birthYear:year(people[id].birth)
const birthPlaceName=key=>research?entityName(key):places[key].name
const fanSplit = () => state.view==="fan" && !state.list && state.split

function fanTools() {
  const paths=`<button class="control" data-action="paths" aria-pressed="${state.paths}" title="Pfade zu den Geburtsorten ein- oder ausblenden">${icon("pin",18)}Ortspfade</button>`
  return research?paths:paths+`<button class="control" data-action="split" aria-pressed="${state.split}" title="Fächer und Karte gemeinsam anzeigen">${icon("split",18)}Mit Karte</button>`
}

// Eine feste Position pro Abstammungspfad, auch bei unbekannten Eltern.
// Mehrere Vorkommen derselben Person zählen am Ortsmarker nur einmal.
function fanData() {
  const slots=[], groups=new Map()
  function descend(child,level,a,b) {
    if(level===geo.fanDepth) return
    const parents=child?parentsOf(child):[]
    for(let i=0;i<2;i++) {
      const id=parents[i], start=i===0?a:(a+b)/2, end=i===0?(a+b)/2:b
      const slot={id,child,level,start,end,angle:(start+end)/2}
      slots.push(slot)
      if(fanVisible(id)) {
        const key=people[id].birthplace
        if(!groups.has(key)) groups.set(key,{key,ids:new Set(),slots:[]})
        const group=groups.get(key)
        group.ids.add(id)
        group.slots.push(slot)
        slot.key=key
      }
      descend(id,level+1,start,end)
    }
  }
  descend(state.id,0,Math.PI,2*Math.PI)
  const origins=[...groups.values()]
  for(const g of origins) {
    g.angle=g.slots.reduce((sum,s)=>sum+s.angle,0)/g.slots.length
    g.ids=[...g.ids].sort((a,b)=>(birthYear(a)??Infinity)-(birthYear(b)??Infinity))
  }
  origins.sort((a,b)=>a.angle-b.angle)
  return {slots,origins}
}

// Die fünf Orte der Demo passen in versetzte Positionen außerhalb des Halbkreises.
function labelPositions(groups) {
  const positions = [
    [],
    [[550,42]],
    [[232,106],[868,106]],
    [[133,198],[550,42],[967,198]],
    [[112,235],[353,67],[747,67],[988,235]],
    [[125,235],[252,97],[550,42],[848,97],[975,235]]
  ]
  return new Map(groups.map((g,i)=>[g.key,positions[groups.length][i]]))
}
function originStyle(key) {
  return `--tone:${originColors[key] || "#82572d"}`
}
// Große Winkelsprünge entlang der Außenkante führen, statt quer über andere Zweige.
function branchPath(point,angle,radius,tx,ty) {
  const [cx,cy]=point(0,0)
  const end=Math.atan2(ty-cy,tx-cx)+2*Math.PI
  const delta=end-angle
  const start=point(radius,angle)
  if(Math.abs(delta)<.52) {
    return `M${start} C${point(radius+60,angle)} ${tx} ${ty+64} ${tx} ${ty}`
  }
  const bend=445+(radius%15)
  const join=angle+Math.sign(delta)*.15
  return `M${start} C${point(radius+45,angle)} ${point(bend,angle)} ${point(bend,join)}
    A${bend} ${bend} 0 0 ${delta>0?1:0} ${point(bend,end-Math.sign(delta)*.09)} Q${point(bend,end)} ${tx} ${ty}`
}
function fanView() {
  const {slots,origins}=fanData()
  const depth=geo.fanDepth
  const compactOrigins=state.paths && origins.length>5
  const paths=state.paths && origins.length>0 && !compactOrigins
  // Außenradius konstant halten. Die ersten drei Ringe behalten Platz für Namen.
  const pitch=depth<=4?318/depth:60
  const radius=i=>112+Math.min(i,3)*pitch+(i>3?(i-3)*(318-3*pitch)/(depth-3):0)
  const w=paths?1100:960, cx=w/2, cy=paths?548:456
  const point=(r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)]
  const anchors=paths?labelPositions(origins):null
  let shapes="", labels="", links="", dots=""
  for(const slot of slots) {
    const {id,key,level,start,end,angle}=slot
    const r=radius(level), R=radius(level+1)
    const path=`M${point(r,start)}L${point(R,start)}A${R} ${R} 0 0 1 ${point(R,end)}L${point(r,end)}A${r} ${r} 0 0 0 ${point(r,start)}`
    const [x,y]=point((R+r)/2,angle)
    const color=id?ringColors[level]:"#e9e3d8"
    const tag=key?`data-geo="${key}" style="${originStyle(key)}"`:""
    const dense=level>=3
    const p=people[id]
    const title=id?`${p.name} · ${years(p)}${key?" · "+birthPlaceName(key):""}`:""
    const action=dense && id?`data-person="${id}" role="button" tabindex="0" aria-label="${title}"`:""
    shapes+=`<path class="slice" ${action} ${tag} fill="${color}" stroke="#fffbf3" stroke-width="${level>=6?1:2.5}" d="${path}"/>`
    if(!id) {
      if(!dense) labels+=`<span class="sector unknown" style="${at(x,y)}">Unbekannt</span>`
      continue
    }
    if(!dense) {
      labels+=`<button class="sector" data-geo="${key||""}" data-person="${id}" style="${at(x,y)};--fill:${color};${originStyle(key)}"
        title="${title}">${p.name.replace(" ","<br>")}<small>${years(p)}</small></button>`
    } else if(level<5) {
      const initials=(p.label??p.name).trim().split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]||"").join("")
      labels+=`<span class="fan-initials" data-geo="${key||""}" style="${at(x,y)}">${html(initials)}</span>`
    }
    if(!paths) continue
    if(!key) continue
    const [tx,ty]=moved("fan-"+key,...anchors.get(key))
    const [sx,sy]=point(R,angle)
    links+=`<path class="origin-link" data-angle="${angle}" data-radius="${R}" ${tag} d="${branchPath(point,angle,R,tx,ty)}"/>`
    dots+=`<circle class="origin-dot" ${tag} cx="${sx}" cy="${sy}" r="6" />`
  }
  if(paths) for(const {key,ids} of origins) {
    const [x,y]=anchors.get(key), [tx,ty]=moved("fan-"+key,x,y)
    labels+=`<button class="origin-label" data-move="fan-${key}" data-x="${x}" data-y="${y}" title="Ziehen zum Verschieben" data-geo="${key}" data-origin="${key}" aria-pressed="false"
      style="${at(tx,ty)};${originStyle(key)}">${icon("pin",19)}${birthPlaceName(key)}<b>${ids.length}</b></button>`
  }
  const p=people[state.id]
  const svg=`<svg width="${w}" height="${cy+3}" class="fan-art">${shapes}${links}${dots}</svg>`
  const focus=`<div class="fan-root" data-geo="${fanVisible(state.id)?p.birthplace:""}" style="top:${cy-106}px;${originStyle(p.birthplace)}"><button class="fan-focus" data-action="search" title="Person suchen" aria-label="Person suchen · aktuell ${html(p.name)}">${portrait(state.id)}<span>${html(p.name)}</span><small>${fanVisible(state.id)?html(birthPlaceName(p.birthplace)):""}</small></button></div>`
  const legend=`<div class="legend">${rings.slice(0,depth).map((s,i)=>`<span style="--key:${ringColors[i]}" title="${s}">${depth>4?i+1:s}</span>`).join("")}</div>`
  const picker=compactOrigins?`<div class="fan-places">${origins.map(({key,ids})=>`<button data-geo="${key}" data-origin="${key}" aria-pressed="false">${birthPlaceName(key)} · ${ids.length}</button>`).join("")}</div>`:""
  return `<div class="fan-stage ${paths?"routed":""} ${depth>=5?"dense":depth===2?"spacious":""}">
    ${canvas(w,cy+100,svg+labels+focus+legend)}${picker}<div class="fan-info" role="status" hidden></div></div>
    ${state.split?originMap(origins):""}`
}

// Eine Kante verbindet zwei verschiedene Geburtsorte von Elternteil und Kind.
// Mehrfach genutzte Ortsverbindungen werden nur einmal gezeichnet.
function originMap(origins) {
  const home=fanVisible(state.id)?people[state.id].birthplace:null
  const keys=new Set([...origins.map(g=>g.key),home].filter(Boolean))
  const edges=new Map()
  for(const group of origins) for(const slot of group.slots) {
    const from=slot.key, to=people[slot.child].birthplace
    if(!fanVisible(slot.child) || from===to) continue
    const key=[from,to].sort().join("-")
    if(edges.has(key)) continue
    const a=places[from], b=places[to]
    const x=(a.x+b.x)/2+(b.y-a.y)*.25
    const y=(a.y+b.y)/2-(b.x-a.x)*.25
    edges.set(key,`<path class="map-link" data-geo="${from}" data-to="${to}" style="${originStyle(from)}" d="M${a.x} ${a.y} Q${x} ${y} ${b.x} ${b.y}"/>`)
  }
  const pins=[...keys].map(key=>{
    const p=places[key], own=key===home
    return `<button class="geo-pin ${own?"home-pin":""}" data-geo="${key}" data-origin="${key}" aria-pressed="false"
      style="left:${p.x/920*100}%;top:${p.y/550*100}%;${originStyle(key)}">
      <i>${icon(own?"home":"pin",17)}</i><b data-move="pin-${key}" style="${shiftStyle("pin-"+key)}">${p.name}</b></button>`
  }).join("")
  const count=new Set(origins.flatMap(g=>g.ids)).size
  return `<section class="geo-panel" style="${shiftStyle("panel")}" aria-label="Karte der Geburtsorte">
    <div class="geo-heading" data-move="panel" title="Karte verschieben"><h2>${icon("pin",21)} Geburtsorte</h2><span>${count} Vorfahren · ${origins.length} Orte</span></div>
    <div class="geo-map"><svg viewBox="0 0 920 550" preserveAspectRatio="none">${mapBackground()}${state.paths?[...edges.values()].join(""):""}</svg>
      ${pins}<span class="north">N</span></div>
    <p class="geo-note">${icon("home",14)} ${people[state.id].name} · ${home?places[home].name:"Geburt außerhalb der Auswahl"}</p>
    <div class="geo-list">${origins.map(({key,ids})=>`
      <button class="origin-row" data-geo="${key}" data-origin="${key}" aria-pressed="false" style="${originStyle(key)}">
        <i></i><span>${places[key].name}<small>${ids.length} ${ids.length===1?"Person":"Personen"} · ${ids.map(id=>year(people[id].birth) ?? "Datum offen").join(", ")}</small></span>
        <span class="faces">${ids.map(portrait).join("")}</span></button>`).join("")||"Keine Geburtsorte von Vorfahren bekannt."}</div>
    <p class="geo-caption">Schematische Karte${state.paths?" · Linien verbinden Geburtsorte von Eltern und Kindern.":""}</p></section>`
}

function originPeople(key) {
  return [...new Set(ancestors(state.id,geo.fanDepth))].filter(id=>fanVisible(id) && people[id].birthplace===key)
}
function originRecords(key) {
  const rows=originPeople(key).map(id=>{
    const p=people[id]
    if(research) return eventRow(p.events.find(e=>e.role.predicate==="event.born"))
    const index=eventsFor(id).findIndex(e=>e.type==="Geburt")
    if(index<0) return `<button class="row" data-person="${id}">${portrait(id)}<span><b>${p.name}</b><small>Geburtsdatum offen</small></span>${icon("right",16)}</button>`
    return `<button class="row" data-event="${id}-${index}">${portrait(id)}<span><b>${p.name}</b><small>Geburt · ${formatDate(p.birth)}</small></span>${icon("file",18)}</button>`
  }).join("")
  show("Geburtsort · "+birthPlaceName(key),rows)
}
function pinOrigin(key) {
  state.origin=key===state.origin?null:key
  highlightOrigin()
}
function highlightOrigin(preview=null) {
  const key=state.origin || preview
  const view=$("#view")
  view.classList.toggle("origin-active",!!key)
  view.querySelectorAll("[data-geo]").forEach(el=>{
    el.classList.toggle("linked",!!key && (el.dataset.geo===key||el.dataset.to===key))
    if(el.dataset.origin) el.setAttribute("aria-pressed",String(el.dataset.origin===state.origin))
  })
  const existing=$(".origin-choice")
  if(existing?.dataset.key===state.origin && existing.dataset.count===String(originPeople(state.origin).length)) return
  existing?.remove()
  if(!state.origin) return
  const chosen=state.origin
  const total=originPeople(chosen).length
  $("#controls").insertAdjacentHTML("beforeend",`<div class="control origin-choice" data-key="${chosen}" data-count="${total}" style="${originStyle(chosen)}">
    <button data-records="${chosen}">${icon("file",17)} ${birthPlaceName(chosen)} · ${total} ${research?(total===1?"Geburt":"Geburten"):(total===1?"Beleg":"Belege")}</button>
    ${tool("clearOrigin","close","Ortsauswahl aufheben")}</div>`)
}
function bindFanInteractions() {
  const view=$("#view")
  view.addEventListener("click",e=>{
    if(e.target.matches(".slice[data-person]")) {
      if(timer) pause()
      selectPerson(e.target.dataset.person)
    }
  })
  view.addEventListener("keydown",e=>{
    if(e.target.matches(".slice[data-person]") && ["Enter"," "].includes(e.key)) {
      e.preventDefault()
      if(timer) pause()
      selectPerson(e.target.dataset.person)
    }
  })
  function originAt(el) {
    if(!view.contains(el)) return null
    return el?.closest("[data-geo]")?.dataset.geo
  }
  for(const type of ["pointerover","pointerout","focusin","focusout"]) {
    view.addEventListener(type,e=>{
      if(state.view!=="fan" || state.list || e.pointerType==="touch") return
      const info=view.querySelector(".fan-info")
      const el=type.endsWith("out")?e.relatedTarget:e.target
      if(info) {
        const label=el?.matches?.(".slice[data-person]") && el.getAttribute("aria-label")
        info.hidden=!label
        info.textContent=label||""
      }
      if(!state.paths && !state.split) return
      const from=originAt(e.target), to=originAt(e.relatedTarget)
      if(from!==to) highlightOrigin(type.endsWith("out")?to:from)
    })
  }
}
