// Die Vorschau gehört nur zur dargestellten Grafik. Sie ändert weder Fokus
// noch Verlauf. Im Produkt: Darstellungs-IDs für die Geometrie, Entity-IDs
// für die Auswahl. Keinen Verwandtschaftsgrad aus der Pfadlänge ableiten.
function visiblePath(edges,start,end) {
  const paths=new Map([[start,[]]])
  for(const [point,path] of paths) {
    if(point===end) return path
    for(const edge of edges) {
      const {from,to}=edge.dataset
      if(from!==point && to!==point) continue
      const next=from===point ? to : from
      if(!paths.has(next)) paths.set(next,[...path,{edge,next,reverse:to===point}])
    }
  }
  return []
}

function relationLabel(other) {
  const id=state.id
  if(other===id) return people[id].job
  const rel=relationships(id).find(r=>r.id===other)
  if(rel) {const f=ownFamilies(id).find(f=>f.parents.includes(other)); return rel.label==="Ehe" && f?.wedding?"Ehe · "+year(f.wedding):rel.label}
  const grandparents=k=>parentsOf(k).flatMap(parentsOf)
  if(grandparents(id).includes(other)) return "Großelternteil"
  if(grandparents(other).includes(id)) return "Enkelkind"
  const bridge=partnerOf(id)
  if(bridge && parentsOf(bridge).includes(other)) return "Über "+people[bridge].name.split(" ")[0]
  const child=childrenOf(id).find(k=>partnerOf(k)===other)
  if(child) return "Über "+people[child].name.split(" ")[0]
  return people[other].job
}

// Die Demografik ist klein. Bei großen Graphen den Nachbarschaftsindex
// einmal je Layout berechnen und in Cytoscape nur das Klassendelta setzen.
function traceConnections(peopleIds=[],preview=null) {
  const view=$("#view")
  const nodes=[...view.querySelectorAll(".node")]
  if(!nodes.length) return
  const edges=[...view.querySelectorAll(".edges [data-from]")]
  const ids=new Set(peopleIds)
  const active=new Set()
  const [start,...targets]=peopleIds
  for(const target of targets) {
    for(const [step,{edge,next,reverse}] of visiblePath(edges,start,target).entries()) {
      ids.add(next)
      active.add(edge)
      edge.style.setProperty("--entry",reverse?"-1":"1")
      edge.style.setProperty("--delay",step*58+"ms")
    }
  }
  for(const edge of edges) edge.classList.toggle("traced",active.has(edge))
  for(const node of nodes) {
    const id=node.dataset.person
    node.classList.toggle("traced",ids.has(id))
    if(!research && preview===id) node.dataset.relation=relationLabel(id)
    else delete node.dataset.relation
  }
  for(const el of view.querySelectorAll(".union,.link-label,.collapse")) {
    const key=el.dataset.wedding?"pair-"+el.dataset.wedding:el.dataset.why||"siblings"
    el.classList.toggle("traced",ids.has(key))
  }
}

function previewConnections(button) {
  const id=button?.dataset.person || button?.dataset.why
  const pair=button?.dataset.wedding
  if(pair) return traceConnections([pair,button.dataset.weddingWith])
  if(!id) return traceConnections(currentChapter()?.actors)
  const nearby=id===state.id ? relationships(id).map(r=>r.id) : [id]
  traceConnections([state.id,...nearby],id)
}
function bindConnections() {
  const view=$("#view"), panel=$("#details")
  const target=el=>el?.closest?.(".node,.union,.link-label")
  const entry=el=>panel.contains(el) ? el?.closest?.(".event,.row") : null
  for(const event of ["pointerover","pointerout","focusin","focusout"]) {
    view.addEventListener(event,e=>{
      if(!["tree","net"].includes(state.view) || state.list || e.pointerType==="touch" || timer) return
      const from=target(e.target), to=target(e.relatedTarget)
      if(from===to) return
      previewConnections(event.endsWith("out")?to:from)
    })
    // Aus dem Personenblatt zurück in die Zeichnung zeigen. Die Vorschau
    // lässt den gewählten Zeitschnitt und eine pausierte Station unberührt.
    panel.addEventListener(event,e=>{
      if(e.pointerType==="touch" || timer) return
      const from=entry(e.target), to=entry(e.relatedTarget)
      if(from===to) return
      const item=event.endsWith("out")?to:from
      const c=chapters.find(step=>step.key===item?.dataset.event)
      for(const mark of document.querySelectorAll(".marks i")) {
        mark.classList.toggle("peek",!!c && Number(mark.dataset.year)===chapterYear(c))
      }
      if(c) traceConnections(c.actors)
      else previewConnections(item)
    })
  }
}

// FLIP nur bei echtem Layoutwechsel. Bildschirmpixel auf das gezoomte
// Koordinatensystem zurückrechnen. Die Ebene für Pan/Zoom bleibt unangetastet.
function nodePositions() {
  const positions=new Map()
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return positions
  for(const node of document.querySelectorAll("#view .node")) {
    positions.set(node.dataset.person,node.getBoundingClientRect())
  }
  return positions
}
function moveNodes(previous) {
  if(!previous.size) return
  const nodes=[...document.querySelectorAll("#view .node")]
  const bounds=nodes.map(n=>n.getBoundingClientRect())
  nodes.forEach((node,i)=>{
    const old=previous.get(node.dataset.person)
    if(!old) {
      node.animate([{opacity:0,translate:"0 6px"},{}],{duration:240,easing:"ease-out"})
      return
    }
    const box=bounds[i], scale=box.width/node.offsetWidth
    if(!scale) return
    const dx=(old.left-box.left+(old.width-box.width)/2)/scale
    const dy=(old.top-box.top+(old.height-box.height)/2)/scale
    if(Math.abs(dx)+Math.abs(dy)<2) return
    node.animate([{translate:`${dx}px ${dy}px`},{translate:"0 0"}],
      {duration:330,easing:"cubic-bezier(.2,.7,.25,1)"})
  })
}
