// Geburtsorte im Fächer und Ereignisorte auf der Karte teilen dieselbe Zeitwahl.
const initialGeo=()=>({time:"all",scope:"family",depth:3,fanDepth:3,bio:false,hidden:new Set(),mapHidden:new Set(),hiddenPeople:new Set(),ignoreTimeline:true})
let geo=initialGeo()
const offsets=new Map()
function placeTool() {
  const title=state.view==="fan"?`${geo.fanDepth} Generationen${geo.hidden.size?" · "+geo.hidden.size+" ausgeblendet":""}`:(geo.ignoreTimeline?"Alle Jahre":`Jahr ${state.year}`)
  return `<button class="control geo-filter" data-action="placeMenu" title="Ortsfilter und Generationen">${icon("layers",17)}${title} ${icon("down",14)}</button>`
}
function placeMenu() {
  const fan=state.view==="fan"
  const options=(key,values)=>Object.entries(values).map(([v,label])=>
    `<option value="${v}" ${String(geo[key])===v?"selected":""}>${label}</option>`).join("")
  const levels=Object.fromEntries(rings.slice(1).map((_,i)=>[i+2,`${i+2} Generationen`]))
  const keys=fan?new Set([...ancestors(state.id,rings.length).map(birthPlace).filter(Boolean),...geo.hidden]):[]
  show(fan?"Ahnenfächer filtern":"Orte filtern",`<div class="geo-options">
    ${fan?`<label>Generationen<select name="fanDepth">${options("fanDepth",levels)}</select></label>`:""}
    ${!fan || research && !keys.size?"":`<label>Zeitraum<select name="time">${options("time",{all:"Alle Jahre",until:"Bis zum Zeitcursor",year:"Nur im gewählten Jahr"})}</select></label>
    <p class="note">${fan?"Der Fächer zeigt Geburtsorte der direkten Vorfahren.":"Einzelne Nachweise zählen nur im Ereignisjahr. Wohnzeiträume erfordern eine explizite Datierung."} Ohne gesetzten Zeitcursor siehst du die Übersicht.</p>`}
    ${fan?"":`<label><input type="checkbox" name="ignoreTimeline" ${geo.ignoreTimeline?"checked":""}> Zeitlinie ignorieren · alle Jahre</label><p class="note">Im gewählten Jahr zählen nur zeitlich belegte Aufenthalte und Ereignisse. Einzelereignisse belegen keinen dauerhaften Wohnsitz.</p><label>Personenkreis<select name="scope">${options("scope",{self:"Nur Fokusperson",line:"Direkte Linie · Vorfahren und Nachkommen",family:"Familienumfeld · auch Seitenzweige"})}</select></label>`}
    ${fan?"":`<label>Reichweite<select name="depth">${options("depth",{1:"1 Schritt",2:"2 Schritte",3:"3 Schritte"})}</select></label>`}
    ${!fan?`<fieldset><legend>Personen auswählen</legend>${[...placeIds(false)].map(id=>`<label><input type="checkbox" data-map-person="${html(id)}" ${geo.hiddenPeople.has(id)?"":"checked"}>${html(people[id].name)}</label>`).join("")}</fieldset>${!research?`<fieldset><legend>Orte auswählen</legend>${Object.entries(places).map(([id,p])=>`<label><input type="checkbox" data-map-place="${id}" ${geo.mapHidden.has(id)?"":"checked"}>${html(p.name)}</label>`).join("")}</fieldset>`:""}`:""}
    ${keys.size?`<fieldset><legend>Sichtbare Geburtsorte</legend>${[...keys].map(key=>`<label><input type="checkbox" data-location="${key}" ${geo.hidden.has(key)?"":"checked"}>${birthPlaceName(key)}</label>`).join("")}</fieldset>`:""}
    ${research?`<label><input type="checkbox" name="bio" ${geo.bio?"checked":""}> Nur geprüfte biologische Elternrollen</label>`:'<p class="note">Die Demo verwendet eingetragene Elternrollen. Eine biologische Abstammung ist damit nicht belegt.</p>'}
    <button class="primary" data-action="applyPlaces">Übernehmen</button>
    <button class="control wide" data-action="resetOffsets">Verschobene Beschriftungen zurücksetzen</button></div>`)
}
function applyPlaces() {
  const form=$(".geo-options")
  const previousDepth=geo.fanDepth
  for(const field of form.querySelectorAll("[data-location]")) {
    if(field.checked) geo.hidden.delete(field.dataset.location)
    else geo.hidden.add(field.dataset.location)
  }
  for(const field of form.querySelectorAll("[data-map-person]")) {
    if(field.checked) geo.hiddenPeople.delete(field.dataset.mapPerson)
    else geo.hiddenPeople.add(field.dataset.mapPerson)
  }
  for(const field of form.querySelectorAll("[data-map-place]")) {
    if(field.checked) geo.mapHidden.delete(field.dataset.mapPlace)
    else geo.mapHidden.add(field.dataset.mapPlace)
  }
  for(const field of form.querySelectorAll("[name]")) {
    geo[field.name]=field.type==="checkbox"?field.checked:field.name==="depth" || field.name==="fanDepth"?Number(field.value):field.value
  }
  modal.close()
  state.origin=null
  if(previousDepth!==geo.fanDepth) Object.assign(state,{x:0,y:0,zoom:1})
  if(!state.tracking && geo.time!=="all" && state.year!=null && $("#year")) seekYear(state.year)
  render()
}
function placeVisible(start,end=start) {
  if(state.view==="pin") return geo.ignoreTimeline || (start!=null && start<=state.year && end!=null && end>=state.year)
  if(!state.tracking || geo.time==="all") return true
  return start!=null && start<=state.year && (geo.time==="until" || end>=state.year)
}
function fanVisible(id) {
  const key=birthPlace(id)
  return !!key && !geo.hidden.has(key) && placeVisible(birthYear(id))
}
function placeIds(filtered=true) {
  const ids=new Set([state.id])
  if(geo.scope==="self") return new Set([...ids].filter(id=>!filtered || !geo.hiddenPeople.has(id)))
  function visit(id,depth,direction) {
    if(!depth) return
    const links=research ? people[id].links.filter(l=>geo.bio ?
      l.claim.predicate==="genealogy.biological_parent_of" && l.claim.status==="verified":
      l.parent || l.claim.predicate==="genealogy.partner_of")
      .map(l=>[l.id,l.parent?(l.up?"up":"down"):"partner"]):
      [...parentsOf(id).map(k=>[k,"up"]),...childrenOf(id).map(k=>[k,"down"]),...partnersOf(id).map(k=>[k,"partner"])]
    for(const [next,way] of links) {
      if(!next || (geo.scope==="line" && (way==="partner" || direction && direction!==way))) continue
      if(geo.scope==="line" && direction && next===state.id) continue
      ids.add(next)
      visit(next,depth-1,way)
    }
  }
  visit(state.id,geo.depth)
  return new Set([...ids].filter(id=>!filtered || !geo.hiddenPeople.has(id)))
}
function mapEntries(includeAll=false) {
  return [...placeIds()].flatMap(id=>eventsFor(id).map((e,index)=>({id,e,index,y:year(e.date)})))
    .filter(r=>!!places[r.e.place] && !geo.mapHidden.has(r.e.place) && (includeAll || placeVisible(r.y,r.e.endDate?year(r.e.endDate):r.y))).sort((a,b)=>a.y-b.y)
}
function mapRows(place,includeAll=false) {
  return mapEntries(includeAll).filter(r=>!place||r.e.place===place).map(({id,e,index})=>
    `<button class="event" data-event="${id}-${index}">${portrait(id)}<span><b>${people[id].name} · ${e.type}</b>
      <small>${e.alternative?e.date+" / "+e.alternative+" · strittig":formatDate(e.date)}${e.endDate?" – "+formatDate(e.endDate):""} · ${places[e.place].name}</small></span>${icon("right",16)}</button>`).join("")||empty("Keine Ortsbelege für diese Auswahl.")
}
function placeDetails(place) {
  const entries=mapEntries().filter(r=>r.e.place===place)
  const relevant=entries.length?entries:mapEntries(true).filter(r=>r.e.place===place)
  const ids=[...new Set(relevant.map(r=>r.id))]
  const count=new Set(entries.map(r=>r.id)).size
  const peopleRows=ids.map(id=>`<div class="place-person">${portrait(id)}<span>${html(people[id].name)}</span><button class="control" data-tree-person="${html(id)}">Im Stammbaum ansehen</button></div>`).join("")
  show(places[place].name,`<p><b>${count} ${count===1?"Person":"Personen"}</b> mit Ortsbeleg · ${geo.ignoreTimeline?"alle Jahre":`Jahr ${state.year}`}</p><p class="note">Einzelereignisse belegen keinen dauerhaften Wohnsitz.</p>${!entries.length?'<p class="note">In diesem Jahr kein Ortsbeleg. Alle erfassten Belege:</p>':""}${peopleRows?`<h3>Personen</h3>${peopleRows}<h3>Ortsbelege</h3>`:""}${mapRows(place,!entries.length)}`)
}

function locationView() {
  if(state.view==="fan") return fanView()
  if(research) return researchPlaces()
  return state.list?directory(mapRows()):mapView()
}
function syncPlaces() {
  const view=$("#view")
  if(!state.id || !(state.view==="pin" || (state.view==="fan" && !state.list))) return
  if(state.view==="pin" && $(".geo-filter")) $(".geo-filter").innerHTML=icon("layers",17)+(geo.ignoreTimeline?"Alle Jahre":`Jahr ${state.year}`)+" "+icon("down",14)
  if(state.view==="pin" && !research && !state.list) {
    updateGeoMap()
    return
  }
  const filter=state.view==="pin"?!geo.ignoreTimeline:geo.time!=="all" && state.tracking
  const key=filter?String(state.year):"all"
  if(view.dataset.period!==key) {
    view.dataset.period=key
    const scroll=view.querySelector(".geo-list")?.scrollTop||0
    view.innerHTML=locationView()
    if($(".geo-list")) $(".geo-list").scrollTop=scroll
    if(state.origin && !originPeople(state.origin).length) state.origin=null
    $(".origin-choice")?.remove()
    if(state.view==="fan") highlightOrigin()
    positionDiagram()
  }
  if(research || state.view!=="pin") return
  const hit=currentChapter()
  for(const el of view.querySelectorAll("[data-place]"))
    el.classList.toggle("featured",hit?.id===state.id && hit.event.place===el.dataset.place)
}
function resetOffsets() {
  offsets.clear()
  modal.close()
  render()
}
function moved(key,x,y) {
  const [dx,dy]=offsets.get(key)||[0,0]
  return [x+dx,y+dy]
}
function shiftStyle(key) {
  const [x,y]=moved(key,0,0)
  return `translate:${x}px ${y}px`
}
function bindPlaceDrag() {
  const view=$("#view")
  let move=null,block=null
  view.addEventListener("pointerdown",e=>{
    const el=e.target.closest("[data-move]")
    if(!el || e.button!==0) return
    e.stopPropagation()
    if(timer) pause()
    const diagram=el.closest(".diagram")
    const scale=diagram?diagram.getBoundingClientRect().width/diagram.offsetWidth:1
    const key=el.dataset.move
    move={el,key,scale,x:e.clientX,y:e.clientY,initial:moved(key,0,0),box:el.getBoundingClientRect(),bounds:view.getBoundingClientRect()}
    el.setPointerCapture(e.pointerId)
  },true)
  view.addEventListener("pointermove",e=>{
    if(!move || !move.el.hasPointerCapture(e.pointerId)) return
    const {el,key,scale,x,y,initial,box,bounds}=move
    if(!move.active && Math.hypot(e.clientX-x,e.clientY-y)<5) return
    move.active=true
    const dx=Math.min(bounds.right-box.right,Math.max(bounds.left-box.left,e.clientX-x))/scale
    const dy=Math.min(bounds.bottom-box.bottom,Math.max(bounds.top-box.top,e.clientY-y))/scale
    offsets.set(key,[initial[0]+dx,initial[1]+dy])
    if(el.classList.contains("origin-label")) {
      const [tx,ty]=moved(key,Number(el.dataset.x),Number(el.dataset.y))
      el.style.left=tx+"px"
      el.style.top=ty+"px"
      const point=(r,a)=>[550+r*Math.cos(a),548+r*Math.sin(a)]
      for(const path of view.querySelectorAll(`.origin-link[data-geo="${el.dataset.origin}"]`))
        path.setAttribute("d",branchPath(point,Number(path.dataset.angle),Number(path.dataset.radius),tx,ty))
    } else el.style.translate=moved(key,0,0).map(n=>n+"px").join(" ")
  })
  view.addEventListener("lostpointercapture",()=>{
    if(move?.active) {
      block=move.el
      setTimeout(()=>block=null,200)
    }
    move=null
  })
  view.addEventListener("click",e=>{
    if(block?.contains(e.target)) {e.stopPropagation();block=null}
  },true)
}
