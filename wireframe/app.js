const $ = selector => document.querySelector(selector)
const modal = $("#modal")
const compact = matchMedia("(max-width: 860px)")
const phone = matchMedia("(max-width: 620px)")
const initialState = () => ({
  paths:true, split:false, origin:null,
  id:"josef", family:"dragovits", view:"tree", tab:"Überblick", panel:!compact.matches,
  parents:true, children:true, list:false, zoom:1, x:0, y:0, treeAnchor:null, year:1887, tracking:false,
  chapter:null, annual:false, radar:true, panelCollapsed:false,
  ...(research?{id:research.first,family:null,paths:true,year:research.min,panel:!!research.first && !compact.matches}:{})
})
const state = initialState()
const stack = []
const familyKey = f => familyIndex.keys.get(f)
const firstYear=()=>research?research.min:1800
const lastYear=()=>research?research.max:1980
function percent(y) {
  const span=lastYear()-firstYear()
  return span?(y-firstYear())*100/span:50
}
const ticks = () => research ? researchTicks() : Array.from({length:10},(_,i)=>`<span style="left:${i*100/9}%">${1800+i*20}</span>`).join("")
function tool(action, symbol, label, content="") {
  return `<button data-action="${action}" title="${label}" aria-label="${label}">${icon(symbol)}${content}</button>`
}
function render() {
  previewTime=null
  const previous=nodePositions()
  resetTree()
  disposeGeoMap()
  const focused=document.activeElement
  const restore=focused?.matches("button:focus-visible") && !modal.open
  $("#view").classList.remove("origin-active")
  document.body.classList.toggle("research",!!research)
  $("#header").innerHTML = `
    <div class="identity"><button class="brand" data-action="home" title="Zur Startansicht">${crest()}AncestExplorer</button>
    <button class="mode" data-action="settings" title="Daten laden und Einstellungen öffnen">${research?"Forschung":"Demo"}${icon("down",14)}</button></div>
    <nav>${Object.entries(views).map(([key,[name]])=>`<button data-view="${key}" aria-pressed="${state.view===key}">${icon(key,21)}${name}</button>`).join("")}</nav>
    <div class="tools">${tool("search","search","Person suchen (Strg+K)")}<i></i>${tool("sources","book","Quellen ansehen","<span>Quellen</span>")}</div>`
  $("#view").dataset.period=(state.view==="pin"?!geo.ignoreTimeline:geo.time!=="all" && state.tracking)?String(state.year):"all"
  if(research) renderResearch()
  else renderDemo()
  if(state.view==="tree" && state.id) {
    const modes=$("#toolbar .segmented"),group=document.createElement("div")
    group.className="tree-views"
    modes.before(group)
    group.append(modes)
    group.insertAdjacentHTML("beforeend",treeSwitches())
  }
  document.body.classList.toggle("no-tree-photos",state.view==="tree" && !treeOptions.photos)
  if(state.id && (state.view==="pin" || state.view==="fan"))
    $("#toolbar .options").insertAdjacentHTML("afterbegin",placeTool())
  $("#controls").innerHTML = $(".diagram") ? `<div class="control zoom">${tool("less","minus","Verkleinern")}<button data-action="fit" title="${treeScene?"Zum Startausschnitt (0)":"Ansicht einpassen"}" id="scale"></button>${tool("more","plus","Vergrößern")}</div>
    <div class="control">${treeScene?tool("fitTree","fit","Alle vorbereiteten Generationen einpassen"):tool("fit","fit","Ansicht einpassen")}</div>${treeScene?treeControls():""}`:""
  if(treeScene?.truncated) $("#toolbar").insertAdjacentHTML("beforeend",'<small>Sehr viele Elternpfade · Einen Teilzweig über die Person öffnen.</small>')
  if(state.id && (!state.panel || fanSplit()) && !(treeScene && guideActive)) $("#toolbar").insertAdjacentHTML("beforeend",`<div class="focus-row"><button class="control focus" data-action="openPanel" aria-label="Personenkarte für ${html(people[state.id].name)} öffnen">${portrait(state.id)}<span>${html(people[state.id].name)}</span>${icon("right",20)}</button></div>`)
  if(!research && state.panel && !fanSplit()) $("#controls").innerHTML+=`<button class="control import-link" data-action="settings">${icon("file",16)} Eigene Daten laden</button>`
  $("#time").innerHTML = timeline()
  details()
  if(state.view==="pin" && !research && !state.list) mountGeoMap()
  updateTime()
  positionDiagram()
  if(!guideActive && !treeScene?.curved) moveNodes(previous)
  if(state.view==="fan" && !state.list) {
    if(state.origin && !originPeople(state.origin).length) state.origin=null
    highlightOrigin()
  }
  if(restore) {
    // Nach dem Austausch der Vorlagen per Tastatur am selben Objekt bleiben.
    const attr=focused.getAttributeNames().find(k=>k.startsWith("data-"))
    const next=attr && document.querySelector(`header [${attr}="${focused.getAttribute(attr)}"],main [${attr}="${focused.getAttribute(attr)}"]`)
    if(next) next.focus({preventScroll:true})
  }
}
function renderDemo() {
  const f = families[state.family], tree = state.view==="tree"
  const count = 1+Number(state.parents && f.parents.some(k=>parentsOf(k).length))+Number(state.children && f.children.length>0)
  $("#toolbar").innerHTML = `<div class="title">
    ${stack.length?tool("back","back","Zurück"):""}
    <button data-action="${tree?"families":"search"}">${tree?"Familie "+f.name:people[state.id].name}${icon("down",18)}</button></div>
    <div class="options">
    ${state.view==="fan" && !state.list ? fanTools() : ""}
    ${tree && !research?(guideActive?`<button data-action="editorCancel" class="control">Geführte Eingabe beenden</button>`:`<button data-action="newPerson" class="control">${icon("plus",18)} Person hinzufügen</button>`):""}
    ${tree?`<button data-action="generations" class="control">${icon("layers",18)}<span id="tree-count">${count} Generation${count>1?"en":""}</span>${icon("down",15)}</button>`:""}
    <div class="control segmented">
    <button data-action="graph" aria-pressed="${!state.list}" title="${views[state.view][0]}">${icon(state.view,19)}</button>
    ${state.view!=="pin"?`<button data-action="list" aria-pressed="${state.list}" title="Als Liste anzeigen">${icon("list",19)}</button>`:""}${state.view==="pin"?`<button data-action="toggleRadar" aria-pressed="${state.radar && !state.list}" title="Wer war wo? ein- oder ausblenden" aria-label="Wer war wo? ein- oder ausblenden">${icon("radar",19)}</button>`:""}</div>
    </div>`
  const listIds = {
    tree:()=>prepareTree().rows.flat().map(n=>n.id), lines:()=>[state.id,...familyMembers()],
    net:()=>[state.id,...relationships(state.id).map(r=>r.id)],
    fan:()=>ancestors(state.id,geo.fanDepth)
  }
  $("#view").innerHTML = state.view==="pin"?locationView():state.list ?
    personList(listIds[state.view]()) : views[state.view][1]()
  if(tree && !guideActive && !familyMembers().includes(state.id)) {
    $("#toolbar").insertAdjacentHTML("beforeend",'<button class="hint" data-action="reveal">Fokus ausgeblendet · '+people[state.id].name+' einblenden</button>')
  }
}
function ancestors(id,depth) {
  return depth ? [id,...parentsOf(id).flatMap(k=>ancestors(k,depth-1))] : [id]
}
function eventRows(id, source=false, place=null) {
  return eventsFor(id).map((e,i)=>{
    if(place && e.place!==place) return ""
    return `<button class="event" data-event="${id}-${i}">
      <span class="medal">${icon(source?"file":e.icon,18)}</span>
      <span><b>${source?e.book:e.type}</b>${e.alternative?" <em>strittig</em>":""}
      <small>${e.alternative?"1888 / 1889":formatDate(e.date)} · ${places[e.place]?.name || "Ort offen"}</small>
      ${e.with&&!source?`<small>mit ${people[e.with].name}</small>`:""}</span>${icon("right",16)}</button>`
  }).join("")
}
function formatDate(date) {
  return new Date(date.split(".").reverse().join("-")+"T12:00:00").toLocaleDateString("de-DE",{day:"numeric",month:"short",year:"numeric"})
}
function details() {
  const panel=$("#details"), p=people[state.id]
  panel.hidden = !p || !state.panel || fanSplit()
  panel.classList.toggle("collapsed",!!state.panelCollapsed && !panel.hidden)
  if(panel.hidden) return panel.replaceChildren()
  if(state.panelCollapsed) {panel.innerHTML=`<button class="panel-expand" data-action="expandPanel" title="Personenkarte ausklappen" aria-label="Personenkarte ausklappen">${icon("fold",20)}</button>`;return}
  if(research) return researchDetails(panel,p)
  const body = state.tab==="Familie" ? relationships(state.id).map(r=>personRow(r.id,r.label)).join("") : eventRows(state.id,state.tab==="Belege")
  panel.innerHTML=`
    <div class="profile">${tool("closePanel","close","Personendetails schließen")}${tool("foldPanel","fold","Personenkarte nach rechts einklappen")}
    <div class="bust">${laurel()}${portrait(state.id)}</div>
    <h1>${p.name}</h1><p>${years(p)}</p><span>${p.job}</span></div>
    <div class="tabs">${["Überblick","Familie","Belege"].map(t=>`<button data-tab="${t}" aria-pressed="${state.tab===t}">${t}${t==="Belege"?`<sup>${eventsFor(state.id).length}</sup>`:""}</button>`).join("")}</div>
    <section class="content"><h2>${{"Überblick":"Lebensereignisse",Familie:"Beziehungen",Belege:"Fundstellen"}[state.tab]}</h2>${body}</section>
    <footer><button class="control wide" data-action="editPerson">Person bearbeiten</button><button class="primary" data-action="story">${icon("book")} Lebensgeschichte</button></footer>`
}
// Interaktion und Navigation
function change(patch, fit=true) {
  if(patch.view==="pin" && state.view!=="pin") geo.ignoreTimeline=true
  stack.push({...state})
  if(patch.id && patch.id!==state.id) Object.assign(state,{origin:null,chapter:null})
  if(fit) Object.assign(state,{x:0,y:0,zoom:1,treeAnchor:null})
  Object.assign(state,patch)
  render()
}
function selectPerson(id,branch=false) {
  const patch={id,panel:branch?state.panel && !compact.matches:true,tab:"Überblick"}
  if(research) {
    if(!people[id].chapters.length) Object.assign(patch,{tracking:false,annual:false,year:research.min})
    return change(patch)
  }
  const outside=branch || !familyMembers().includes(id)
  if(outside) {
    const f=(branch && ownFamilies(id).find(f=>f.children.length))||ownFamily(id)||parentFamily(id)
    if(f) Object.assign(patch,{family:familyKey(f),parents:true,children:true})
    else if(state.view==="tree") Object.assign(patch,{view:"net",list:false})
  }
  change(patch, outside || state.view!=="tree")
}
function openTreePerson(id) {
  const family=ownFamily(id)||parentFamily(id)
  if(!family) {
    const children=godchildren(id)
    return show("Kein Stammbaumzweig vorhanden",`<p>Für ${html(people[id].name)} ist noch keine Eltern- oder Kindbeziehung erfasst.</p>${children.length?`<p>Als Patin oder Pate ist die Person mit folgenden Kindern verbunden:</p>${children.map(child=>`<button class="row" data-tree="${html(child)}">${portrait(child)}${html(people[child].name)} · Stammbaum öffnen</button>`).join("")}`:""}`)
  }
  modal.close()
  change({view:"tree",family:familyKey(family),id,parents:true,children:true,list:false,panel:true,panelCollapsed:false,tab:"Überblick"})
}

function setView(view) {
  if(view!=="tree") guideActive=false
  const patch={view,list:false}
  if(!research && view==="tree" && !familyMembers().includes(state.id)){
    const child=godchildren(state.id)[0]
    if(child) {
      show("Patenschaft",`<p>${people[state.id].name} ist im Beispiel nur als Patin erfasst. Wähle ein Patenkind, um dessen Stammbaum zu öffnen.</p>${godchildren(state.id).map(id=>`<button class="row" data-tree="${id}">${portrait(id)}${people[id].name}</button>`).join("")}`)
      return
    }
    Object.assign(patch,{family:familyKey(ownFamily(state.id)||parentFamily(state.id)),parents:true,children:true})
  }
  change(patch)
}
const actions={
  home:()=>change(initialState()),
  settings:()=>projectMenu(),loadFile:()=>$("#snapshot").click(),loadFolder:()=>$("#folder").click(),
  portraits:()=>{projectMenu();$('[data-action="toggleMock"]').scrollIntoView({block:"center"})},
  loadPicture:()=>$("#picture").click(),demo:()=>activate(null),zoomSample,toggleMock:toggleMock,readStory,
  toggleGlobe:()=>toggleTreeOption("globe"),toggleTreePhotos:()=>toggleTreeOption("photos"),
  paths:()=>change({paths:!state.paths,origin:null}),
  split:()=>change({split:!state.split,origin:state.paths?state.origin:null}),
  clearOrigin:()=>pinOrigin(null),
  search,sources,story, generations, families:familiesMenu,
  newPerson:editorStart, editPerson:()=>editorForm("edit",state.id), editorExpert:()=>editorForm("expert"), editorBeginGuide, editorContinue, editorSave, editorGuide, editorCancel, editorOpenRelations, editorApplyRelation,
  reveal:()=>change({parents:true,children:true}),
  close:()=>modal.close(),
  back:()=>{if(stack.length){const previous=stack.pop();if(previous.view==="pin" && state.view!=="pin") geo.ignoreTimeline=true;Object.assign(state,previous);render()}},
  closePanel:()=>{state.panel=false;state.panelCollapsed=false;render()},
  foldPanel:()=>{state.panelCollapsed=true;render()}, expandPanel:()=>{state.panelCollapsed=false;render()},
  toggleRadar:()=>{state.radar=!state.radar;state.list=false;render()},
  openPanel:()=>{if(fanSplit()) change({split:false,panel:true});else {state.panel=true;state.panelCollapsed=false;render()}},
  list:()=>change({list:true}), graph:()=>change({list:false}),
  less:()=>zoom(-.15),more:()=>zoom(.15),
  fitTree:()=>fitTreeLevel(treeScene.bounds.length-1),
  fit:()=>{
    if(treeScene) return fitTreeLevel(0,true)
    Object.assign(state,{zoom:1,x:0,y:0})
    positionDiagram(true)
  },
  placeMenu,applyPlaces,resetOffsets,resetTime,play,chapters:chapterMenu,speed:changeSpeed,startStory,annual:()=>startStory(true),
  previous:()=>jumpTo(displayedIndex()-1),next:()=>jumpTo(displayedIndex()+1),
  chapterSource:()=>research?eventDialog(displayedChapter().key):evidence(displayedChapter().id,displayedChapter().index)
}
document.addEventListener("click",event=>{
  const btn=event.target.closest("button")
  if(!btn) {
    if(event.target===modal) {
      const box=modal.getBoundingClientRect()
      if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) modal.close()
    }
    return
  }
  previewTime=null
  const d=btn.dataset
  if(d.action==="play" || d.action==="speed") return actions[d.action]()
  if(timer) pause()
  if(d.addPerson) return editorGuide(d.addPerson,d.relation)
  if(d.removePerson) return editorRelations(d.removePerson,d.relation)
  if(d.relationEdit) return editorRelationChoice(d.relationEdit,d.other,d.family,d.operation)
  if(d.action) return actions[d.action]()
  if(d.claim) return claimDialog(d.claim)
  if(d.citation) return citationDialog(d.citation)
  if(d.occurrence) return eventDialog(d.occurrence)
  if(d.chapter!==undefined) {
    modal.close()
    jumpTo(Number(d.chapter))
    $("#play").focus({preventScroll:true})
    return
  }
  if(d.origin) return pinOrigin(d.origin)
  if(d.records) return originRecords(d.records)
  if(d.event) {
    const split=d.event.lastIndexOf("-")
    return evidence(d.event.slice(0,split), Number(d.event.slice(split+1)))
  }
  if(d.wedding) return evidence(d.wedding,eventsFor(d.wedding).findIndex(e=>e.with===d.weddingWith))
  if(d.level!==undefined) return fitTreeLevel(Number(d.level))
  if(d.branch) return selectPerson(d.branch,true)
  if(d.why) return research?linkDialog(d.why,d.whyFrom):explain(d.why)
  if(d.place) return placeDetails(d.place)
  if(d.treePerson) return openTreePerson(d.treePerson)
  modal.close()
  if(d.person && guideActive && !research && treeScene && btn.matches(".node")) {
    return change({id:d.person,panel:!compact.matches && state.panel,tab:"Überblick"},false)
  }
  if(d.person) selectPerson(d.person)
  if(d.tree) change({view:"tree",family:familyKey(parentFamily(d.tree)),id:d.tree,children:true,list:false,tab:"Überblick"})
  if(d.tab) {
    state.tab=d.tab
    details()
    highlightTime(currentChapter())
    $('#details [aria-pressed="true"]').focus()
  }
  if(d.view) setView(d.view)
  if(d.family) change({family:d.family,id:families[d.family].parents[0],parents:true,children:true,list:false,tab:"Überblick"})
  if(d.toggle) change({[d.toggle]:!state[d.toggle]})
})
document.addEventListener("change",event=>{
  if(event.target.id!=="generation-count" || !treeScene) return
  const level=Number(event.target.value)
  modal.close()
  fitTreeLevel(level)
})
document.addEventListener("keydown",event=>{
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k") {event.preventDefault();search()}
  if(!modal.open && event.key==="Escape") {
    if(timer) pause()
    else if(state.view==="fan" && state.origin) pinOrigin(null)
    else if(state.tracking) resetTime()
    else actions.closePanel()
  }
})

// Beim Ziehen direkt folgen. Nur Zoomschritte und Einpassen interpolieren.
function zoom(delta) {
  if(treeScene) return moveTree(delta>0?1.25:.8)
  state.zoom=Math.min(2.5,Math.max(.5,state.zoom+delta))
  positionDiagram(true)
}
function positionDiagram(animate=false) {
  const el=$(".diagram"), view=$(".fan-stage") || $("#view")
  if(!el) return
  if(treeScene) return drawTree(el)
  const padding=phone.matches?16:48
  const factor=Math.min((view.clientWidth-padding)/el.offsetWidth,(view.clientHeight-12)/el.offsetHeight,1.35)
  const scale=Math.max(state.view==="fan" ? .2 : .31, factor)*state.zoom
  el.classList.toggle("zooming",animate===true)
  el.toggleAttribute("data-zoomed", state.zoom!==1)
  el.style.transform=`translate(-50%,-50%) translate(${state.x}px,${state.y}px) scale(${scale})`
  $("#scale").textContent=Math.round(state.zoom*100)+" %"
  $('[data-action="less"]').disabled=state.zoom<=.5
  $('[data-action="more"]').disabled=state.zoom>=2.5
}
let drag
const resetTree=bindTreeGestures()
bindGenerationWheel()
bindTreeTools()
$("#view").addEventListener("pointerdown",e=>{
  if(treeScene||!$(".diagram")||e.target.closest("button,.geo-panel,[data-person]")||e.button!==0) return
  if(fanSplit() && e.pointerType==="touch" && state.zoom===1 && innerWidth<=900) return
  if(timer) pause()
  drag={x:e.clientX-state.x,y:e.clientY-state.y}
  $("#view").setPointerCapture(e.pointerId)
})
$("#view").addEventListener("pointermove",e=>{
  if(!drag) return
  state.x=e.clientX-drag.x;state.y=e.clientY-drag.y;positionDiagram()
})
$("#view").addEventListener("lostpointercapture",()=>drag=null)
new ResizeObserver(()=>positionDiagram()).observe($("#view"))
bindPlaceDrag()
bindFanInteractions()
bindConnections()
bindTimeline()
bindProject()
compact.onchange=()=>{state.panel=!compact.matches;render()}
phone.onchange=()=>{Object.assign(state,{x:0,y:0,zoom:1,treeAnchor:null});render()}
// Direkteinstieg für die Designbesprechung, ohne den regulären Start zu ändern.
if(location.hash==="#ahnenkarte") Object.assign(state,{view:"fan",split:true})
render()
