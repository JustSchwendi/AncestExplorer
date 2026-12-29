// Bewusst flüchtig. Keine Dateihandles, Pfade oder Projektdaten im Browserspeicher.
let mockPhotos=true
let pictures=new Map()
let requestId=0
let loadedName=""
let photoReport=""
const modeName=()=>research?"Forschung":"Demo"
function portraitSettings() {
  const {id}=state
  if(!id || pictures.has(id) || !mockPhotos) return ""
  const choice=portraitChoices.get(id)
  const field=(key,label,options)=>`<label class="editor-label">${label}
    <select data-portrait="${key}"><option value="">Automatisch</option>
      ${Object.entries(options).map(([v,text])=>`<option value="${v}" ${String(choice?.[key])===v?"selected":""}>${text}</option>`).join("")}
    </select></label>`
  return `<div class="portrait-preview">${portrait(id)}<b>${people[id].name}</b></div>
    <div class="editor-fields">
      ${field("series","Bildreihe",{female:"Weiblich",male:"Männlich"})}
      ${field("group","Altersgruppe",["Kind · 0–10","Jugend · 11–17","18–39 Jahre","40–59 Jahre","Ab 60 Jahren"])}
    </div>
    <p class="note">${portraitProfile(people[id]).series?"Die Automatik nutzt auch gestützte Lebensdaten und eine lokale Vornamensliste.":"Die Bildreihe ist unbekannt. Bitte prüfe das vorgeschlagene Beispielbild."} Änderungen gelten nur für diese Sitzung und lassen die Forschungsdaten unverändert.</p>`
}
function projectMenu(error="") {
  const count=Object.keys(people).length
  const p=people[state.id]
  show("Daten & Einstellungen",`
    ${error?`<p role="alert"><b>Auswahl nicht übernommen</b><br>${html(error)}<br>${modeName()} bleibt aktiv.</p>`:""}
    <div class="summary"><b>${modeName()} · ${research?html(loadedName):"Fiktive Familie Dragovits"}</b>
    <small>${count} Personen${research?` · ${research.doc.claims.length} Aussagen · ${research.doc.citations.length} Fundstellen`:" · Beispieldaten"}</small>
    ${photoReport?`<small>${photoReport}</small>`:""}</div>
    ${!research?`<button class="control wide" data-action="zoomSample">${icon("layers",18)} 8 Generationen ausprobieren</button>
    <p class="note">Öffnet einen fiktiven Stammbaum im Lesemodus. Er ersetzt die aktuelle Ansicht samt Sitzungsbildern.</p>`:""}
    <h3>Eigene Forschungsdaten</h3>
    <p>Wähle einen AncestExplorer-Snapshot 0.2.0 als JSON. Zum Testen findest du <b>forschungsimport-0.2.json</b> im Ordner <b>beispiele</b>.</p>
    <button class="primary" data-action="loadFile">${icon("file",18)} Snapshot auswählen</button>
    ${"webkitdirectory" in $("#folder")?`<button class="control wide" data-action="loadFolder">${icon("layers",18)} Projektordner auswählen</button>
    <p class="note">Lege <b>snapshot.json</b> und optional Bilder in einen eigenen Ordner. Wähle nur diesen Ordner aus. Der Browser stellt alle enthaltenen Dateien bereit.</p>`:""}
    <p class="note">Nur lokal für diesen Tab. Nach dem Neuladen startet die Demo. Keine automatische Ordnersuche. Ein Konverter für andere Formate ist geplant.</p>
    ${research?`<button class="control wide" data-action="demo">${icon("back",17)} Zurück zur Demo</button>`:""}
    <h3>Porträts</h3>
    <button class="setting" role="switch" aria-checked="${mockPhotos}" data-action="toggleMock">Beispielbilder verwenden<i></i></button>
    <div id="portrait-settings">${portraitSettings()}</div>
    ${p?`<button class="control wide" data-action="loadPicture">${icon("person",17)} Bild für ${p.name} wählen</button>`:""}
    <p class="note">Eigene Bilder haben Vorrang. Im Projektordner gilt <b>Vorname-Nachname-Geburtsjahr-Aufnahmejahr.jpg</b> (auch PNG oder WebP). Bei uneindeutiger Zuordnung bitte einzeln wählen.</p>`)
}
// Separater, flüchtiger Snapshot. Keine weiteren Personen in der bearbeitbaren
// Demo und kein Zugriff auf den Browser-Speicher für diese Ansicht.
function zoomSample() {
  const rows=[
    ["Ida Reiter"],
    ["Max Reiter","Eva Berger"],
    ["Karl Reiter","Rosa Lang","Otto Berger","Anna Hofer"],
    ["Franz Reiter","Ilse Wolf","Leo Lang","Josef Berger","Marie Haas","Emil Hofer"],
    ["Paul Reiter","Alma Klein","Hugo Wolf","Ida Lang","Anton Berger","Lina Haas","Hans Hofer","Eva Kurz"],
    ["Jan Reiter","Ella Klein","Otto Wolf","Fritz Lang","Rosa Berger","Karl Haas","Theres Hofer","Leni Kurz"],
    ["Adam Reiter","Maria Klein","Emil Wolf","Berta Lang","Ludwig Berger","Emilie Haas","Alfred Hofer","Ida Kurz"],
    ["Franz Reiter","Vera Klein","Luis Wolf","Sofie Lang","Anna Berger","Martin Haas","Emma Hofer","Karl Kurz"]
  ]
  const uid=n=>"d71388ae-6eaa-4241-b196-"+String(n).padStart(12,"0")
  const visibility="private",at="2026-01-01T00:00:00Z"
  const activity={id:uid(1),method:"Beispiel",actor:"AncestExplorer",visibility,at}
  const entities=[],claims=[]
  let children=[]
  for(const row of rows) {
    children=row.map((label,i)=>{
      const id=uid(entities.length+2)
      entities.push({id,kind:"person",visibility,label})
      if(children.length) {
        const target=children[Math.floor(i*children.length/row.length)]
        claims.push({id:uid(1000+claims.length),subject:id,predicate:"genealogy.parent_of",value:{target},
          status:"unverified",evidence:[],activity:activity.id,recorded:at,visibility})
      }
      return id
    })
  }
  const model=projectSnapshot({project:uid(0),version:"0.2.0",entities,claims,citations:[],activities:[activity]})
  activate(model,new Map(),"Beispiel · 8 Generationen")
}
function toggleMock() {
  mockPhotos=!mockPhotos
  $('[data-action="toggleMock"]').setAttribute("aria-checked",String(mockPhotos))
  $("#portrait-settings").innerHTML=portraitSettings()
  render()
}

function releasePhotos(map) {
  for(const {url} of map.values()) URL.revokeObjectURL(url)
}
function activate(next,photos=new Map(),filename="",report="") {
  requestId++
  clearTimeout(timer)
  timer=null
  stopVoice()
  modal.close()
  modal.replaceChildren()
  $("#view").replaceChildren()
  $("#details").replaceChildren()
  $("#time").replaceChildren()
  releasePhotos(pictures)
  portraitChoices.clear()
  pictures=photos
  loadedName=filename
  photoReport=report
  offsets.clear()
  geo=initialGeo()
  stack.length=0
  chapters=[]
  drag=null
  guideActive=false
  research=next
  people=next?.persons??demoPeople
  Object.assign(state,initialState())
  render()
  $(".mode").focus({preventScroll:true})
}
async function imageUrl(file) {
  requireField(/^image\/(jpeg|png|webp)$/.test(file.type),"Bild","JPG, PNG oder WebP erwartet")
  const bitmap=await createImageBitmap(file)
  bitmap.close()
  return URL.createObjectURL(file)
}
const photoKey=(name,born)=>name.trim().normalize("NFC").toLowerCase().replace(/\s+/g,"-")+"-"+born
async function folderPhotos(files,model,photos) {
  const ids=new Map()
  for(const p of Object.values(model.persons)) {
    if(p.birthYear==null) continue
    const key=photoKey(p.label,p.birthYear)
    ids.set(key,ids.has(key)?null:p.id)
  }
  const matches=new Map()
  let total=0
  for(const file of files) {
    if(!/\.(jpe?g|png|webp)$/i.test(file.name)) continue
    total++
    const m=/^(.+)-(\d{4})-(\d{4})\.(jpe?g|png|webp)$/i.exec(file.name)
    if(!m || m[3]<m[2]) continue
    const id=ids.get(photoKey(m[1],Number(m[2])))
    if(id) matches.set(id,matches.has(id)?null:{file,taken:m[3]})
  }
  for(const [id,match] of matches) if(match) {
    try {
      photos.set(id,{url:await imageUrl(match.file),hint:"Eigenes Bild · Aufnahme "+match.taken})
    } catch { /* Nicht lesbare Bilder zählen als nicht zugeordnet. */ }
  }
  return total?`${photos.size} von ${total} Bildern zugeordnet`:""
}

async function loadSelection(input) {
  const files=Array.from(input.files)
  input.value=""
  if(!files.length) return
  const ticket=++requestId
  const photos=new Map()
  const id=state.id
  try {
    if(input.id==="picture") {
      const url=await imageUrl(files[0])
      if(ticket!==requestId) return URL.revokeObjectURL(url)
      if(pictures.has(id)) URL.revokeObjectURL(pictures.get(id).url)
      pictures.set(id,{url,hint:"Eigenes Bild"})
      modal.close()
      render()
      return
    }
    const folder=input.id==="folder"
    const root=folder?files.filter(f=>f.webkitRelativePath.split("/").length===2):files
    const file=folder?root.find(f=>f.name==="snapshot.json"):root[0]
    requireField(file,"Projektordner","snapshot.json fehlt auf oberster Ebene")
    show("Snapshot prüfen",'<p role="status">Die Auswahl wird lokal geprüft. Schließen bricht den Wechsel ab.</p>')
    const raw=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer())
    let doc
    try { doc=JSON.parse(raw) } catch { throw new SnapshotError("Kein gültiges JSON") }
    const next=projectSnapshot(doc)
    const report=folder?await folderPhotos(root,next,photos):""
    if(ticket!==requestId || !modal.open) return releasePhotos(photos)
    activate(next,photos,file.name,report)
  } catch(error) {
    releasePhotos(photos)
    if(ticket===requestId) projectMenu(error instanceof SnapshotError?error.message:"Datei nicht lesbar. Bitte Format und Kodierung prüfen.")
  }
}

function refreshPortraits() {
  for(const el of document.querySelectorAll("main [data-person] .photo, .bust .photo, .fan-root .photo, .focus .photo")) {
    const id=el.closest("[data-person]")?.dataset.person||state.id
    if(!id || pictures.has(id) || !mockPhotos) continue
    const n=photoFor(id).n
    if(String(n??"")!== (el.dataset.sample||"")) el.outerHTML=portrait(id)
  }
  const info=$(".photo-info")
  if(info && !pictures.has(state.id)) info.lastChild.textContent=photoFor(state.id).n!=null?" Beispielbild":" Bild hinzufügen"
}

let narration=null
const localVoice=()=>window.speechSynthesis?.getVoices().find(v=>v.localService && /^de(-|$)/i.test(v.lang))
function voiceButton() {
  return `<button class="control wide" data-action="readStory" ${localVoice()?"":"disabled"}>${localVoice()?"Lokal vorlesen":"Keine lokale deutsche Stimme verfügbar"}</button>`
}
function stopVoice() {
  if(!narration) return
  narration=null
  window.speechSynthesis.cancel()
  const button=$('[data-action="readStory"]')
  if(button) button.textContent="Lokal vorlesen"
}
function readStory() {
  if(narration) return stopVoice()
  const voice=localVoice()
  if(!voice) return
  const button=$('[data-action="readStory"]')
  const text=[...modal.querySelectorAll("article p")].map(el=>{
    const copy=el.cloneNode(true)
    copy.querySelector("button")?.remove()
    copy.querySelector("small")?.append(". ")
    return copy.textContent.trim()
  }).join(". ")
  const speech=new SpeechSynthesisUtterance(text)
  speech.voice=voice
  speech.lang=voice.lang
  speech.onend=speech.onerror=e=>{
    if(narration!==speech) return
    narration=null
    button.textContent=e.type==="error"?"Vorlesen fehlgeschlagen · Erneut versuchen":"Lokal vorlesen"
  }
  narration=speech
  button.textContent="Vorlesen beenden"
  window.speechSynthesis.speak(speech)
}
function bindProject() {
  modal.addEventListener("change",e=>{
    if(!e.target.matches("[data-portrait]")) return
    const series=$('[data-portrait="series"]').value,group=$('[data-portrait="group"]').value
    if(!series && !group) portraitChoices.delete(state.id)
    else portraitChoices.set(state.id,{series,group:group?Number(group):null})
    $(".portrait-preview .photo").outerHTML=portrait(state.id)
    render()
  })
  for(const input of document.querySelectorAll('input[type="file"]')) input.onchange=()=>loadSelection(input)
  modal.addEventListener("close",()=>{if(!modal.open){requestId++;stopVoice();modal.replaceChildren()}})
  window.speechSynthesis?.addEventListener("voiceschanged",()=>{
    const button=$('[data-action="readStory"]')
    if(button && !narration) button.outerHTML=voiceButton()
  })
  document.addEventListener("visibilitychange",()=>{if(document.hidden) stopVoice()})
}
