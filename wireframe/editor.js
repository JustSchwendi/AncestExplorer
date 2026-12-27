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
  if(state.view!=="tree" || state.list) change({view:"tree",list:false})
  else render()
  show("Person im Stammbaum wählen",`<p>Zeige auf die Person, zu der du jemanden hinzufügen möchtest. Wähle dann das Plus <b>oben für einen Elternteil</b>, <b>unten für ein Kind</b> oder <b>seitlich für weitere Angehörige</b>.</p><p>Auf Geräten ohne Maus: zuerst die Person antippen. Die Plus-Schaltflächen sind auch mit der Tastatur erreichbar.</p><button class="primary" data-action="close">Verstanden</button>`)
}
function editorCancel() {guideActive=false; modal.close(); render()}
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
    if(relation==="parent") {family=parentFamily(anchor)||make(); if(!family.children.includes(anchor)) family.children.push(anchor); family.parents.push(id)}
    if(relation==="child") {family=get("familyChoice")==="new"?make():families[get("familyChoice")]; if(!family.parents.includes(anchor)) family.parents.push(anchor); family.children.push(id)}
    if(relation==="partner" || relation==="affair") {family=make(); family.relationship=relation; family.parents.push(anchor,id); family.name=people[anchor].name+" – "+people[id].name}
    if(relation==="sibling") {family=parentFamily(anchor); family.children.push(id)}
  }
  let saved=true
  try {localStorage.setItem(editorStorage,JSON.stringify({people:demoPeople,families}))} catch {saved=false}
  guideActive=false
  modal.close()
  Object.assign(state,{id,view:"tree",list:false,panel:true,tab:"Überblick",tracking:false,chapter:null,annual:false,parents:true,children:true})
  if(family) state.family=familyKey(family)
  render()
  if(!saved) show("Nur für diese Sitzung gespeichert","<p>Der Browser konnte die lokalen Daten nicht dauerhaft speichern. Die Eingabe bleibt bis zum Schließen oder Neuladen erhalten.</p>")
}
try {
  const saved=JSON.parse(localStorage.getItem(editorStorage)||"null")
  if(saved?.people && saved?.families) {Object.assign(demoPeople,saved.people);Object.assign(families,saved.families)}
} catch { /* Lokaler Speicher ist optional. */ }
