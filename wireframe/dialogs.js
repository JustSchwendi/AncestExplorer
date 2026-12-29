function show(title, body) {
  stopVoice()
  if(timer) pause()
  modal.innerHTML=`<div class="dialog-head"><h2 id="modal-title">${title}</h2>${tool("close","close","Schließen")}</div>${body}`
  if(!modal.open) modal.showModal()
  modal.scrollTop=0
}
function search() {
  show("Person suchen",`<label class="search">${icon("search")}<input type="search" placeholder="${research?"Name oder Variante":"Name oder Beruf"}" aria-label="${research?"Name oder Variante":"Name oder Beruf"}"></label><div id="results"></div>`)
  const input = $(".search input")
  input.oninput=()=>{
    const normalize=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    const matches=Object.keys(people).filter(k=>normalize(research?[people[k].label,...people[k].aliases].join(" "):people[k].name+" "+people[k].job).includes(normalize(input.value.trim())))
    $("#results").innerHTML=matches.map(k=>personRow(k,people[k].job)).join("") || "<p>Keine passende Person gefunden.</p>"
  }
  input.onkeydown=e=>{if(e.key==="Enter") {e.preventDefault();$("#results button")?.click()}}
  input.oninput()
  input.focus()
}
function sources() {
  if(research) return researchSources()
  show("Quellen",`<h3>${people[state.id].name}</h3>${eventRows(state.id,true)}
    <h3>Forschungsfall · Zwei Taufen, eine Patin</h3>${baptismRows()}<p class="note">Alle Einträge und Fundstellen in diesem Entwurf sind erfunden.</p>`)
}
function baptismRows() {
  return Object.keys(baptisms).map(id=>`<button class="row" data-event="${id}-${eventsFor(id).findIndex(e=>e.godparent)}">${portrait(id)}<span><b>${people[id].name}</b>
    <small>Taufe · ${baptisms[id].alternative?"1888 / 1889":year(baptisms[id].date)}</small></span>${icon("right",16)}</button>`).join("")
}
function evidence(id,index) {
  const e=eventsFor(id)[index], p=people[id], place=places[e.place]?.name || "Ort offen"
  if(e.book==="Selbsteingabe") return show(e.type+" · "+html(p.name),`<div class="record"><small>Selbsteingabe · ${html(place)}</small><h3>${formatDate(e.date)}</h3><p>${html(p.name)}</p></div><p class="note">Für diese Angabe ist noch keine Quelle hinterlegt.</p>`)
  const partner=e.with?" und "+people[e.with].name:""
  const godparent=e.godparent?" · Patin "+people[e.godparent].name:""
  const parents=e.type==="Geburt"?parentsOf(id):[]
  show(e.type+" · "+p.name,`<div class="record">
    <small>${e.book} · ${place} · ${year(e.date)} · Blatt ${index+1}</small>
    <h3>${formatDate(e.date)}</h3><p>${p.name}${partner}${godparent}</p>
    ${parents.length?`<p>Eingetragene Eltern · ${parents.map(k=>people[k].name).join(" und ")}</p>`:""}</div>
    <p class="note">Beispielhafte Lesung · Kein Digitalisat hinterlegt</p>
    ${e.alternative?`<h3>Widersprüchliche Datierung</h3>
      <p><b>${e.date}</b> · Taufbuch, Blatt 2 und Abschrift, Seite 7. Beide Fundstellen gehen auf denselben Eintrag zurück und zählen als eine Überlieferungslinie.</p>
      <p><b>${e.alternative}</b> · Familiennotiz, Rückseite. Das Taufjahr bleibt offen.</p>`:""}
    ${e.with?personRow(e.with,"Ehe"):""}
    ${e.godparent?`<h3>Gemeinsame Patin</h3>${personRow(e.godparent,"Patin")}<p>Beide Taufeinträge nennen dieselbe Patin. Das belegt eine soziale Beziehung.</p>${baptismRows()}`:""}
    <button class="primary" data-person="${id}">${icon("person",18)} ${p.name} anzeigen</button>`)
}
function explain(other) {
  const id=state.id, rel=relationships(id).find(r=>r.id===other)
  if(rel.label==="Partnerschaft" || rel.label==="Affäre") return show("Warum verbunden?",`<h3>${html(people[id].name)} · ${html(people[other].name)}</h3><p>${rel.label} · Selbsteingabe. Für diese Beziehung ist noch keine Quelle hinterlegt.</p>`)
  let info="Diese Eltern-Kind-Zuordnung ist im Familienzweig erfasst. Die biologische Abstammung bleibt offen."
  let ids=rel.label==="Kind"?[other]:[id]
  if(rel.social) {
    info="Die Patenschaft ist durch den Taufeintrag dokumentiert. Eine Verwandtschaft lässt sich daraus allein nicht ableiten."
    ids=[baptisms[id]?id:other]
  }
  if(rel.label==="Geschwister" || rel.label==="Halbgeschwister") {
    info=rel.label==="Halbgeschwister"?"Die erfassten Familienzweige nennen einen gemeinsamen Elternteil.":"Die erfassten Familienzweige nennen dieselben Eltern."
    ids.push(other)
  }
  if(rel.label==="Ehe") info="Der gemeinsame Eintrag im Traubuch dokumentiert die Eheschließung."
  show("Warum verbunden?",`<h3>${people[id].name} · ${people[other].name}</h3><p>${info}</p>${ids.map(k=>{
    const type=rel.social?"Taufe":rel.label==="Ehe"?"Heirat":"Geburt"
    const i=eventsFor(k).findIndex(e=>e.type===type && (type!=="Heirat" || e.with===other)), e=eventsFor(k)[i]
    if(!e) return `<p class="note">Für ${html(people[k].name)} liegt kein datierter Eintrag vor.</p>`
    return `<button class="row" data-event="${k}-${i}">${icon("file")}<span>${e.book} · ${formatDate(e.date)}<small>${people[k].name}</small></span>${icon("right")}</button>`
  }).join("")}`)
}
function story() {
  if(research) return researchStory()
  const id=state.id, p=people[id]
  const text=lifeChapters(id).map(c=>`<p><small>${c.date}</small>${c.text}
    <button class="citation" data-event="${c.key}">${icon("file",15)} ${c.event.book}</button></p>`).join("")
  show("Lebensgeschichte",`<article>${portrait(id)}<h3>${p.name}</h3><small>${years(p)}</small>
    <button class="primary" data-action="startStory">${icon("play",17)} Zeitreise starten</button>${voiceButton()}${text}</article>`)
}
function generations() {
  const f=families[state.family]
  const levels=treeScene?`<label class="generation-select">Anzahl der Generationen
    <select id="generation-count">${treeScene.bounds.map(({count},i)=>`<option value="${i}" ${i===treeScene.level?"selected":""}>${count} Generation${count===1?"":"en"}</option>`).join("")}</select></label>`:""
  show("Generationen", levels+`<h3>Familienzweige</h3>`+[["parents","Eltern",f.parents.some(k=>parentsOf(k).length)],["children","Kinder",f.children.length]].map(([key,label,enabled])=>
    `<button class="row" data-toggle="${key}" ${enabled?"":"disabled"}>${icon("layers")}<span>${label}</span>${!enabled?"Keine Einträge":state[key]?icon("check"):"Einblenden"}</button>`).join(""))
}
function familiesMenu() {
  show("Familienzweig wählen",Object.entries(families).map(([k,f])=>`<button class="row" data-family="${k}">${portrait(f.parents[0])}<span>
    <b>Familie ${f.name}</b><small>${f.parents.map(id=>people[id].name).join(" und ")}</small></span>${icon(state.family===k?"check":"right")}</button>`).join(""))
}
