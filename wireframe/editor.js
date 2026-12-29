// Lokale Eingabe für den Demo-Bestand. Forschungs-Snapshots bleiben unverändert.
let editorContext=null
let guideActive=false
const editorStorage="ancestexplorer-demo-edits-v1"
function editorStart() {
  show("Person hinzufügen",`<p>Wie möchtest du eine Person hinzufügen?</p>
    <button class="row" data-action="editorBeginGuide"><span><b>Geführter Modus</b><small>Person im Stammbaum wählen und Schritt für Schritt ergänzen</small></span>${icon("right",16)}</button>
    <button class="row" data-action="editorExpert"><span><b>Expertenmodus</b><small>Alle verfügbaren Angaben und die Beziehung auf einmal eingeben</small></span>${icon("right",16)}</button>
    <p class="note">Die Eingaben gehören zum lokalen Demo-Bestand und werden nur in diesem Browser gespeichert.</p>`)
}
function editorBeginGuide() {
  modal.close()
  guideActive=true
  if(compact.matches) state.panel=false
  if(state.view!=="tree" || state.list) change({view:"tree",list:false})
  else render()
  show("Person im Stammbaum wählen",`<p>Tippe eine Person an oder wähle sie mit der Maus. Die Tasten bleiben an der ausgewählten Karte sichtbar.</p><p>Mit dem Plus ergänzt du <b>oben einen Elternteil</b>, <b>unten ein Kind</b> oder <b>seitlich weitere Angehörige</b>. Mit dem Minus kannst du bestehende Beziehungen lösen oder austauschen.</p><button class="primary" data-action="close">Verstanden</button>`)
}
function editorCancel() {guideActive=false; modal.close(); render()}

// Eine gemeinsame Werkzeugleiste in Bildschirmpixeln. Sie bleibt auch bei
// kleinen Karten und auf einem Touchscreen mit angeschlossener Maus bedienbar.
function showTreeTools(node) {
  const view=$("#view")
  let tools=view.querySelector(".tree-add")
  if(!guideActive || research || !treeScene) return tools?.remove()
  node??=view.querySelector(".node.selected")
  if(!node) return tools?.remove()
  const box=node.getBoundingClientRect(),area=view.getBoundingClientRect()
  const x=box.left+box.width/2-area.left, y=box.top+box.height/2-area.top
  const w=area.width,h=area.height
  if(x<0 || y<0 || x>w || y>h) return tools?.remove()
  if(!tools) {
    tools=document.createElement("div")
    tools.className="tree-add"
    tools.setAttribute("role","group")
    view.append(tools)
  }
  const id=node.dataset.person
  tools.anchorNode=node
  if(tools.dataset.anchor!==id) {
    tools.dataset.anchor=id
    tools.setAttribute("aria-label","Beziehungen von "+people[id].name)
    tools.innerHTML=[["parent","Elternteil"],["relative","Angehörige"],["child","Kind"]].map(([relation,label])=>
      `<div class="tree-pair"><button class="add-${relation}" data-add-person="${html(id)}" data-relation="${relation}" title="${label} hinzufügen" aria-label="${label} zu ${html(people[id].name)} hinzufügen">+</button>
      <button class="remove-${relation}" data-remove-person="${html(id)}" data-relation="${relation}" title="${label} lösen oder austauschen" aria-label="${label} von ${html(people[id].name)} lösen oder austauschen">−</button></div>`).join("")
  }
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
  const midY=clamp(y,79,h-79)
  const side=Math.max(57,box.width/2+21)
  let dir=x<w/2?-1:1
  if(x+dir*side<26 || x+dir*side>w-26) dir=-dir
  const midX=clamp(x-dir*Math.max(0,76-side),51,w-51)
  const sideX=clamp(midX+dir*Math.max(76,side),26,w-26)
  const positions=[
    [midX,clamp(y-box.height/2-21,26,midY-52)],
    [sideX,midY],
    [midX,clamp(y+box.height/2+21,midY+52,h-26)]
  ]
  positions.forEach(([px,py],i)=>{tools.children[i].style.cssText=at(px,py)})
  // Auch die Wege zwischen Karte und Tasten gehören zum Hover-Bereich.
  tools.region={left:area.left+Math.min(x-box.width/2-8,midX-55,positions[1][0]-30),
    right:area.left+Math.max(x+box.width/2+8,midX+55,positions[1][0]+30),
    top:area.top+positions[0][1]-30,bottom:area.top+positions[2][1]+30}
}
function bindTreeTools() {
  const view=$("#view")
  view.addEventListener("pointermove",e=>{
    if(!guideActive || e.pointerType!=="mouse" || e.buttons) return
    const node=e.target.closest(".node")
    const tools=view.querySelector(".tree-add"),r=tools?.region
    if(node && node.dataset.person!==tools?.dataset.anchor) return showTreeTools(node)
    if(r && e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom) return
    if(node || (tools && tools.dataset.anchor!==state.id)) showTreeTools(node)
  })
  view.addEventListener("pointerleave",()=>{if(guideActive) showTreeTools()})
  view.addEventListener("focusin",e=>{
    if(guideActive && e.target.matches(".node:focus-visible")) showTreeTools(e.target)
  })
  view.addEventListener("keydown",e=>{
    if(!guideActive || e.key!=="Tab") return
    const tools=view.querySelector(".tree-add")
    if(!tools) return
    const buttons=tools.querySelectorAll("button")
    let next
    if(e.target===tools.anchorNode && !e.shiftKey) next=buttons[0]
    if(e.target===buttons[0] && e.shiftKey) next=tools.anchorNode
    if(e.target===buttons[buttons.length-1] && !e.shiftKey) {
      const nodes=[...view.querySelectorAll(".node")]
      next=nodes[nodes.indexOf(tools.anchorNode)+1]
    }
    if(next) {e.preventDefault();next.focus({preventScroll:true})}
  })
}
function editorGuide(id,relation) {
  if(!id || !people[id]) return editorBeginGuide()
  editorContext={id,relation}
  const names={parent:"Elternteil",child:"Kind",relative:"Angehörige"}
  show("Wer soll hinzugefügt werden?",`<p>Du hast <b>${html(people[id].name)}</b> gewählt.</p>
    ${relation==="relative"?`<label class="editor-label">Welche Beziehung besteht?<select id="guideRelation"><option value="partner">Partnerin oder Partner</option><option value="affair">Weitere Beziehung / Affäre</option><option value="sibling">Geschwister</option></select></label>`:`<p>Die neue Person wird als <b>${names[relation]}</b> zugeordnet.</p>`}
    <button class="primary" data-action="editorContinue">Weiter</button>`)
}
function editorContinue() {
  if(editorContext.relation==="relative") editorContext.relation=$("#guideRelation").value
  editorForm("guide")
}
function editorOptions(selected="") {
  return `<option value="">Bitte auswählen</option>`+Object.entries(people).map(([id,p])=>`<option value="${html(id)}" ${id===selected?"selected":""}>${html(p.name)} · ${html(years(p))}</option>`).join("")
}
function editorForm(mode,id=null) {
  if(research) return show("Bearbeitung noch nicht verfügbar","<p>Importierte Forschungsdaten können in diesem Prototyp noch nicht bearbeitet werden.</p>")
  if(mode!=="guide") guideActive=false
  const p=mode==="edit"?people[id]:null
  editorContext={...(mode==="guide"?editorContext:{}),mode,id:mode==="edit"?id:editorContext?.id,relation:mode==="guide"?editorContext.relation:"child"}
  const date=d=>d?d.split(".").reverse().join("-"):""
  const place=(name,value)=>`<label>${name}<select name="${name==="Geburtsort"?"birthplace":"deathplace"}"><option value="">Nicht bekannt</option>${Object.entries(places).map(([key,v])=>`<option value="${key}" ${key===value?"selected":""}>${html(v.name)}</option>`).join("")}</select></label>`
  const relation=`<label>Beziehung<select name="relation"><option value="child">Kind</option><option value="parent">Elternteil</option><option value="partner">Partnerin oder Partner</option><option value="affair">Weitere Beziehung / Affäre</option><option value="sibling">Geschwister</option></select></label>`
  show(mode==="edit"?"Person bearbeiten":mode==="guide"?"Angaben zur Person":"Person hinzufügen · Expertenmodus",`<div class="editor-form">
    ${mode==="guide"?`<p>Für <b>${html(people[editorContext.id].name)}</b> · ${{parent:"Elternteil",child:"Kind",partner:"Partnerin oder Partner",affair:"Weitere Beziehung / Affäre",sibling:"Geschwister"}[editorContext.relation]}</p>`:""}
    ${mode==="expert"?`<p>Suche zuerst die bestehende Bezugsperson und wähle anschließend die Beziehung.</p><label>Bezugsperson suchen<input type="search" id="editorSearch" placeholder="Name eingeben" autocomplete="off"></label><label>Vorgeschlagene Bezugsperson<select name="anchor" size="4">${editorOptions(state.id)}</select></label>${relation}`:""}
    ${mode==="edit" || mode==="expert"?`<button class="control wide" data-action="editorOpenRelations">Bestehende Beziehungen bearbeiten</button>`:""}
    ${mode!=="edit"?`<label class="editor-family">Kind zuordnen zu<select name="familyChoice"></select><small>Wähle die Familie oder lasse den anderen Elternteil offen.</small></label>`:""}
    ${mode!=="edit"?`<label>Bereits erfasste Person verknüpfen<select name="existing"><option value="">Neue Person anlegen</option>${Object.entries(people).map(([key,v])=>`<option value="${html(key)}">${html(v.name)} · ${html(years(v))}</option>`).join("")}</select></label><p class="note">Oder die neue Person unten eingeben. Nur der Name ist erforderlich.</p>`:"<p class=\"note\">Unbekannte Angaben dürfen leer bleiben.</p>"}
    <div class="editor-fields"><label>Vollständiger Name <input name="name" autocomplete="name" value="${html(p?.name||"")}" maxlength="160"></label>
    <label>Beruf <input name="job" value="${html(p?.job||"")}" maxlength="160"></label>
    <label>Geburtsdatum <input type="date" name="birth" value="${date(p?.birth)}"></label>${place("Geburtsort",p?.birthplace)}
    <label>Sterbedatum <input type="date" name="death" value="${date(p?.death)}"></label>${place("Sterbeort",p?.deathplace)}</div>
    <p class="note">Orte können derzeit nur aus den Demo-Orten gewählt werden. Ohne Datum wird kein Ereignis angelegt.</p>
    <p class="editor-error" role="alert" hidden></p><button class="primary" data-action="editorSave">${mode==="edit"?"Änderungen speichern":"Person und Beziehung speichern"}</button></div>`)
  const form=$(".editor-form"), search=$("#editorSearch")
  if(search) search.oninput=()=>{
    const select=form.querySelector('[name="anchor"]'), previous=select.value, term=search.value.trim().toLocaleLowerCase("de")
    select.innerHTML=Object.entries(people).filter(([,v])=>v.name.toLocaleLowerCase("de").includes(term)).map(([key,v])=>`<option value="${html(key)}" ${key===previous?"selected":""}>${html(v.name)} · ${html(years(v))}</option>`).join("")
    updateEditorFamilies()
  }
  form.querySelector('[name="anchor"]')?.addEventListener("change",updateEditorFamilies)
  form.querySelector('[name="relation"]')?.addEventListener("change",updateEditorFamilies)
  if(mode!=="edit") updateEditorFamilies()
  form.querySelector('[name="existing"]')?.addEventListener("change",e=>{
    for(const input of form.querySelectorAll('.editor-fields input,.editor-fields select')) input.disabled=!!e.target.value
  })
}
function updateEditorFamilies() {
  const form=$(".editor-form"), anchor=form.querySelector('[name="anchor"]')?.value || (editorContext.mode==="guide"?editorContext.id:""), relation=form.querySelector('[name="relation"]')?.value || editorContext.relation
  const box=form.querySelector('.editor-family'), select=form.querySelector('[name="familyChoice"]')
  box.hidden=relation!=="child"
  const available=anchor?ownFamilies(anchor):[]
  const preferred=available.find(f=>familyKey(f)===state.family)||available[0]
  select.innerHTML=available.map(f=>`<option value="${html(familyKey(f))}" ${f===preferred?"selected":""}>${html(f.parents.map(id=>people[id].name).join(" und "))}${f.relationship==="affair"?" · Affäre":""}</option>`).join("")+`<option value="new">Anderer Elternteil unbekannt · neue Familie</option>`
}

function editorProblem(message) {
  const box=$(".editor-error"); box.textContent=message; box.hidden=false; box.focus?.()
}
function editorCanLink(anchor,id,relation) {
  if(anchor===id) return "Eine Person kann nicht mit sich selbst verknüpft werden."
  if(relation==="parent" && parentFamily(anchor)?.parents.length>=2) return "Für diese Person sind bereits zwei Elternteile eingetragen."
  if(relation==="sibling" && !parentFamily(anchor)) return "Für Geschwister muss zuerst mindestens ein gemeinsamer Elternteil erfasst sein."
  if(relation==="child" && id && parentFamily(id)) return "Für diese Person ist bereits eine Herkunftsfamilie erfasst."
  if(relation==="sibling" && id && parentFamily(id)) return "Für diese Person ist bereits eine Herkunftsfamilie erfasst."
  if(id && (relation==="parent" || relation==="child")) {
    const parent=relation==="parent"?id:anchor, child=relation==="parent"?anchor:id
    const pending=[parent],seen=new Set()
    while(pending.length) { const next=pending.pop(); if(next===child) return "Diese Verbindung würde einen Abstammungskreis erzeugen."; if(seen.has(next)) continue; seen.add(next); pending.push(...parentsOf(next)) }
  }
  if(id && relationships(anchor).some(r=>r.id===id)) return "Diese Personen sind bereits miteinander verbunden."
  return ""
}
function editorSave() {
  const form=$(".editor-form"), get=name=>form.querySelector(`[name="${name}"]`)?.value.trim()||""
  const mode=editorContext.mode, anchor=mode==="expert"?get("anchor"):editorContext.id
  const relation=mode==="expert"?get("relation"):editorContext.relation
  const existing=get("existing"), name=get("name"), birth=get("birth"), death=get("death")
  if(mode!=="edit" && (!anchor || !people[anchor])) return editorProblem("Bitte eine Bezugsperson auswählen.")
  if(!existing && !name) return editorProblem("Bitte einen Namen eingeben oder eine vorhandene Person auswählen.")
  if(!existing && /[<>&"]/u.test(name+get("job"))) return editorProblem("Bitte keine Sonderzeichen <, >, & oder Anführungszeichen in Name und Beruf verwenden.")
  if(birth && death && death<birth) return editorProblem("Das Sterbedatum darf nicht vor dem Geburtsdatum liegen.")
  if(mode!=="edit" && relation==="child" && get("familyChoice")!=="new" && !ownFamilies(anchor).includes(families[get("familyChoice")])) return editorProblem("Bitte eine Familie für das Kind auswählen.")
  if(mode!=="edit") {const problem=editorCanLink(anchor,existing,relation); if(problem) return editorProblem(problem)}
  const toDate=d=>d?d.split("-").reverse().join("."):""
  let id=mode==="edit"?editorContext.id:existing
  if(!id) { do {id="person_"+Math.random().toString(36).slice(2,10)} while(people[id]) }
  if(!existing) {
    const p=people[id]||{photo:null}
    Object.assign(p,{name,job:get("job"),birth:toDate(birth),birthplace:get("birthplace"),death:toDate(death),deathplace:get("deathplace"),manual:true})
    people[id]=p
  }
  let family
  if(mode!=="edit") {
    const make=()=>{const key="family_"+Math.random().toString(36).slice(2,10); families[key]={name:people[anchor].name,parents:[],children:[]}; return families[key]}
    if(relation==="parent") {
      if(parentFamily(anchor)) family=moveChildParents(anchor,[],[id])
      else {family=make();family.children.push(anchor);family.parents.push(id)}
    }
    if(relation==="child") {family=get("familyChoice")==="new"?make():families[get("familyChoice")]; if(!family.parents.includes(anchor)) family.parents.push(anchor); family.children.push(id)}
    if(relation==="partner" || relation==="affair") {family=make(); family.relationship=relation; family.parents.push(anchor,id); family.name=people[anchor].name+" – "+people[id].name}
    if(relation==="sibling") {family=parentFamily(anchor); family.children.push(id)}
  }
  indexFamilies()
  let saved=true
  try {localStorage.setItem(editorStorage,JSON.stringify({people:demoPeople,families}))} catch {saved=false}
  guideActive=false
  modal.close()
  Object.assign(state,{id,view:"tree",list:false,panel:true,tab:"Überblick",tracking:false,chapter:null,annual:false,parents:true,children:true})
  if(family) Object.assign(state,{family:familyKey(family),zoom:1,x:0,y:0,treeAnchor:null})
  render()
  if(!saved) show("Nur für diese Sitzung gespeichert","<p>Der Browser konnte die lokalen Daten nicht dauerhaft speichern. Die Eingabe bleibt bis zum Schließen oder Neuladen erhalten.</p>")
}
try {
  const saved=JSON.parse(localStorage.getItem(editorStorage)||"null")
  if(saved?.people && saved?.families) {Object.assign(demoPeople,saved.people);Object.assign(families,saved.families);indexFamilies()}
} catch { /* Lokaler Speicher ist optional. */ }
// Beziehungsänderungen betreffen ausschließlich den lokalen Demo-Bestand.
let relationEdit=null
function editorLinks(anchor,scope="all") {
  if(!anchor || !people[anchor]) return []
  const result=[]
  const add=(kind,other,family,label)=>result.push({kind,other,family,label})
  for(const parent of parentsOf(anchor)) add("parent",parent,"","Elternteil")
  for(const f of ownFamilies(anchor)) {
    const key=familyKey(f), other=f.parents.find(id=>id!==anchor)
    if(other && f.partnerLinked!==false) add("partner",other,key,f.wedding?"Ehe":f.relationship==="affair"?"Affäre":"Partnerschaft")
    for(const child of f.children) add("child",child,key,"Kind")
  }
  for(const r of relationships(anchor)) if(r.label==="Geschwister" || r.label==="Halbgeschwister") add("sibling",r.id,"",r.label)
  return result.filter(r=>scope==="all" || (scope==="relative"?["partner","sibling"].includes(r.kind):r.kind===scope))
}
function editorOpenRelations() {
  const anchor=editorContext.mode==="expert"?$('.editor-form [name="anchor"]')?.value:editorContext.id
  if(!anchor || !people[anchor]) return editorProblem("Bitte zuerst eine Bezugsperson auswählen.")
  editorRelations(anchor)
}
function editorRelations(anchor,scope="all") {
  relationEdit={anchor,scope}
  const links=editorLinks(anchor,scope)
  const rows=links.map(r=>`<div class="relation-edit-row"><div><b>${html(r.label)} · ${html(people[r.other].name)}</b><small>${html(years(people[r.other]))}</small></div><div class="relation-edit-actions"><button class="control" data-relation-edit="${r.kind}" data-other="${html(r.other)}" data-family="${html(r.family)}" data-operation="replace">Austauschen</button><button class="control" data-relation-edit="${r.kind}" data-other="${html(r.other)}" data-family="${html(r.family)}" data-operation="remove">Lösen</button></div></div>`).join("")
  show("Beziehungen bearbeiten",`<p>Für <b>${html(people[anchor].name)}</b>. Personen werden nicht gelöscht.</p>${rows||empty("Für diese Auswahl sind keine Beziehungen erfasst.")}<button class="control wide" data-action="close">Schließen</button>`)
}
function editorRelationChoice(kind,other,family,operation) {
  const anchor=relationEdit?.anchor
  const link=anchor && editorLinks(anchor,relationEdit.scope).find(r=>r.kind===kind && r.other===other && r.family===(family||""))
  if(!link) return show("Beziehung nicht gefunden","<p>Die Auswahl ist nicht mehr aktuell. Bitte öffne die Beziehungen erneut.</p>")
  const child=kind==="parent"?anchor:other
  const shared=kind==="sibling"?parentsOf(anchor).filter(id=>parentsOf(other).includes(id)):[]
  const detail=kind==="partner"?"Die Paarbeziehung und ein zugehöriger Heiratseintrag werden in der Demo ausgeblendet. Gemeinsame Kinder und ihre Eltern bleiben unverändert.":kind==="sibling"?`Die gemeinsamen Elternzuordnungen von ${html(people[other].name)} zu ${shared.map(id=>html(people[id].name)).join(" und ")} werden gelöst. Andere Elternzuordnungen bleiben bestehen.`:`Die Eltern-Kind-Zuordnung zwischen ${html(people[anchor].name)} und ${html(people[other].name)} wird gelöst. Andere Kinder und Elternzuordnungen bleiben bestehen.`
  const extra=operation==="replace"?(kind==="partner"?" Die neue Paarbeziehung erhält zunächst keine Kinder oder Heiratsdaten.":kind==="sibling"?" Die Ersatzperson erhält diese gemeinsamen Eltern. Sie darf noch keine Elternzuordnung haben.":kind==="child"?` Die Ersatzperson wird stattdessen als Kind von ${html(people[anchor].name)} eingetragen. Andere Elternzuordnungen bleiben bestehen.`:` Die Ersatzperson übernimmt nur diese Zuordnung zu ${html(people[child].name)}.`):""
  relationEdit={...relationEdit,kind,other,family,operation}
  show(operation==="replace"?"Beziehung austauschen":"Beziehung lösen",`<p><b>${html(people[anchor].name)} · ${html(link.label)} · ${html(people[other].name)}</b></p><p>${detail}${extra}</p>${operation==="replace"?`<label class="editor-label">Ersatzperson auswählen<select name="replacement">${editorOptions()}</select></label>`:""}<p class="note">Personen und sonstige Familienzweige bleiben erhalten.</p><p class="editor-error" role="alert" hidden></p><button class="primary" data-action="editorApplyRelation">${operation==="replace"?"Austausch speichern":"Beziehung lösen"}</button>`)
}
// Ein Kind erhält einen eigenen Zweig, damit die Änderungen keine Geschwister betreffen.
function moveChildParents(child,remove,add=[]) {
  const old=parentFamily(child)
  const parents=[...(old?.parents||[]).filter(id=>!remove.includes(id)),...add]
  if(old) old.children=old.children.filter(id=>id!==child)
  if(!parents.length) return null
  let key
  do {key="family_"+Math.random().toString(36).slice(2,10)} while(families[key])
  const branch={name:parents.map(id=>people[id].name).join(" – "),parents,children:[child],partnerLinked:false}
  families[key]=branch
  return branch
}
function wouldCycle(parent,child) {
  const pending=[parent],seen=new Set()
  while(pending.length) {const id=pending.pop();if(id===child)return true;if(seen.has(id))continue;seen.add(id);pending.push(...parentsOf(id))}
  return false
}
function editorApplyRelation() {
  indexFamilies()
  const {anchor,scope,kind,other,family,operation}=relationEdit||{}
  if(!editorLinks(anchor,scope).some(r=>r.kind===kind && r.other===other && r.family===(family||""))) return editorProblem("Die Beziehung ist nicht mehr vorhanden. Bitte die Auswahl erneut öffnen.")
  const replacement=operation==="replace"?$('select[name="replacement"]')?.value:""
  if(operation==="replace" && (!replacement || !people[replacement])) return editorProblem("Bitte eine Ersatzperson auswählen.")
  if(replacement && (replacement===anchor || replacement===other)) return editorProblem("Bitte eine andere Person auswählen.")
  const child=kind==="parent"?anchor:other,oldParent=kind==="parent"?other:anchor
  const shared=kind==="sibling"?parentsOf(anchor).filter(id=>parentsOf(other).includes(id)):[]
  if(replacement && kind==="parent") {
    if(parentsOf(child).includes(replacement)) return editorProblem("Diese Person ist bereits als Elternteil eingetragen.")
    if(wouldCycle(replacement,child)) return editorProblem("Diese Zuordnung würde einen Abstammungskreis erzeugen.")
  }
  if(replacement && kind==="child") {
    if(parentsOf(replacement).includes(anchor)) return editorProblem("Diese Person ist bereits als Kind eingetragen.")
    if(parentsOf(replacement).length>=2) return editorProblem("Für die Ersatzperson sind bereits zwei Elternteile eingetragen.")
    if(wouldCycle(anchor,replacement)) return editorProblem("Diese Zuordnung würde einen Abstammungskreis erzeugen.")
  }
  if(replacement && kind==="sibling") {
    if(parentFamily(replacement)) return editorProblem("Die Ersatzperson hat bereits Elternzuordnungen. Bitte diese zuerst einzeln prüfen.")
    if(shared.some(id=>wouldCycle(id,replacement))) return editorProblem("Diese Zuordnung würde einen Abstammungskreis erzeugen.")
  }
  if(replacement && kind==="partner" && relationships(anchor).some(r=>r.id===replacement)) return editorProblem("Diese Person ist bereits mit der Bezugsperson verbunden.")
  if(kind==="partner") {
    families[family].partnerLinked=false
    if(!families[family].children.length) {
      families[family].disconnectedPartner=other
      families[family].parents=[anchor]
      families[family].name=people[anchor].name
    }
    if(replacement) {
      let key;do {key="family_"+Math.random().toString(36).slice(2,10)} while(families[key])
      families[key]={name:people[anchor].name+" – "+people[replacement].name,parents:[anchor,replacement],children:[],relationship:"partner"}
    }
  } else if(kind==="sibling") {
    moveChildParents(other,shared)
    if(replacement) moveChildParents(replacement,[],shared)
  } else if(kind==="child") {
    moveChildParents(child,[oldParent])
    if(replacement) moveChildParents(replacement,[],[anchor])
  } else moveChildParents(child,[oldParent],replacement?[replacement]:[])
  indexFamilies()
  let saved=true
  try {localStorage.setItem(editorStorage,JSON.stringify({people:demoPeople,families}))} catch {saved=false}
  const preferred=kind==="parent" || kind==="sibling"?parentFamily(anchor)||ownFamily(anchor):ownFamily(anchor)||parentFamily(anchor)
  Object.assign(state,{id:anchor,tracking:false,chapter:null,annual:false,parents:true,children:true,panel:true,tab:"Überblick"})
  Object.assign(state,{zoom:1,x:0,y:0,treeAnchor:null})
  if(preferred) {state.family=familyKey(preferred);state.view="tree";state.list=false}
  else {state.view="net";state.list=false;guideActive=false}
  modal.close();render()
  if(!saved) show("Nur für diese Sitzung gespeichert","<p>Der Browser konnte die Änderung nicht dauerhaft speichern. Sie bleibt bis zum Neuladen erhalten.</p>")
}
