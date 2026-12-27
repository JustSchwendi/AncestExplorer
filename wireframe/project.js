// Bewusst flüchtig. Keine Dateihandles, Pfade oder Projektdaten im Browserspeicher.
let mockPhotos=true
let pictures=new Map()
let requestId=0
let loadedName=""
let photoReport=""
const modeName=()=>research?"Forschung":"Demo"
function projectMenu(error="") {
  const count=Object.keys(people).length
  const p=people[state.id]
  show("Daten & Einstellungen",`
    ${error?`<p role="alert"><b>Auswahl nicht übernommen</b><br>${html(error)}<br>${modeName()} bleibt aktiv.</p>`:""}
    <div class="summary"><b>${modeName()} · ${research?html(loadedName):"Fiktive Familie Dragovits"}</b>
    <small>${count} Personen${research?` · ${research.doc.claims.length} Aussagen · ${research.doc.citations.length} Fundstellen`:" · Beispieldaten"}</small>
    ${photoReport?`<small>${photoReport}</small>`:""}</div>
    <h3>Eigene Forschungsdaten</h3>
    <p>Wähle einen AncestExplorer-Snapshot 0.2.0 als JSON. Zum Testen findest du <b>forschungsimport-0.2.json</b> im Ordner <b>beispiele</b>.</p>
    <button class="primary" data-action="loadFile">${icon("file",18)} Snapshot auswählen</button>
    ${"webkitdirectory" in $("#folder")?`<button class="control wide" data-action="loadFolder">${icon("layers",18)} Projektordner auswählen</button>
    <p class="note">Lege <b>snapshot.json</b> und optional Bilder in einen eigenen Ordner. Wähle nur diesen Ordner aus. Der Browser stellt alle enthaltenen Dateien bereit.</p>`:""}
    <p class="note">Nur lokal für diesen Tab. Nach dem Neuladen startet die Demo. Keine automatische Ordnersuche. Ein Konverter für andere Formate ist geplant.</p>
    ${research?`<button class="control wide" data-action="demo">${icon("back",17)} Zurück zur Demo</button>`:""}
    <h3>Porträts</h3>
    <button class="setting" role="switch" aria-checked="${mockPhotos}" data-action="toggleMock">Beispielbilder verwenden<i></i></button>
    <p class="note">Die Bilder aus der Bibliothek sind Illustrationen. Für die Forschung wählen wir sie nach bekanntem Alter aus. Ohne Altersangabe bleibt die Silhouette.</p>
    ${p?`<button class="control wide" data-action="loadPicture">${icon("person",17)} Bild für ${p.name} wählen</button>`:""}
    <p class="note">Eigene Bilder haben Vorrang. Im Projektordner gilt <b>Vorname-Nachname-Geburtsjahr-Aufnahmejahr.jpg</b> (auch PNG oder WebP). Bei uneindeutiger Zuordnung bitte einzeln wählen.</p>`)
}
function toggleMock() {
  mockPhotos=!mockPhotos
  $('[data-action="toggleMock"]').setAttribute("aria-checked",String(mockPhotos))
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
  pictures=photos
  loadedName=filename
  photoReport=report
  offsets.clear()
  geo=initialGeo()
  stack.length=0
  chapters=[]
  drag=null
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
function photoFor(id) {
  if(pictures.has(id)) return pictures.get(id)
  const p=people[id]
  const hint="Beispielbild · Kein historisches Porträt. Im Modusmenü abschaltbar."
  if(!mockPhotos || (!research && p.photo==null)) return {hint:"Kein eigenes Bild"}
  if(!research && !state.tracking) return {n:p.photo,hint}
  const born=research?p.birthYear:year(p.birth)
  const died=research?p.deathYear:year(p.death)
  const reference=state.tracking?state.year:died
  if(born==null || reference==null || reference<born) return {hint:"Alter offen · Kein eigenes Bild"}
  const age=Math.min(reference,died??reference)-born
  if(age<0 || age>125) return {hint:"Alter unklar · Kein eigenes Bild"}
  if(!research) {
    const offset=p.photo%5
    const base=p.photo<10?[20,25,0,5,7]:[30,35,10,15,18]
    const group=age<11?0:age<18?1:age<40?2:age<60?3:4
    return {n:base[group]+offset%[5,5,5,p.photo<10?2:3,p.photo<10?3:2][group],hint}
  }
  const sample=parseInt(id.slice(-4),16)
  const row=age<11?[20,21,22,23,24,30,31,32,33,34]:age<18?[25,26,27,28,29,35,36,37,38,39]:
    age<40?[0,1,2,3,4,10,11,12,13,14]:age<60?[5,6,15,16,17]:[7,8,9,18,19]
  return {n:row[sample%row.length],hint}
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
  for(const input of document.querySelectorAll('input[type="file"]')) input.onchange=()=>loadSelection(input)
  modal.addEventListener("close",()=>{if(!modal.open){requestId++;stopVoice();modal.replaceChildren()}})
  window.speechSynthesis?.addEventListener("voiceschanged",()=>{
    const button=$('[data-action="readStory"]')
    if(button && !narration) button.outerHTML=voiceButton()
  })
  document.addEventListener("visibilitychange",()=>{if(document.hidden) stopVoice()})
}
