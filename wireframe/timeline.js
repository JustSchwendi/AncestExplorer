// Dieselbe Zeitauswahl für alle Ansichten. Nur der laufende Timer ist flüchtig,
// ein Schritt im Player erzeugt keinen Eintrag im Navigationsverlauf.
let chapters=[]
let timer=null
let speed=1
let previewTime=null
const displayedIndex=()=>state.chapter??chapters.findLastIndex(c=>chapterYear(c)<=state.year)
const displayedChapter=()=>state.tracking?chapters[displayedIndex()]:null
const currentChapter=()=>chapters[state.chapter]
const chapterYear=c=>c.event.year??year(c.event.date)

function timeline() {
  chapters=research ? people[state.id]?.chapters||[] : lifeChapters(state.id)
  if(!chapters.length && (!research || research.min===null || state.view!=="pin")) return `<div class="no-time">${icon("clock",19)} Keine eindeutig datierten, geprüften Ereignisse für die Zeitreise.</div>`
  // Die kleinen Punkte sind Orientierungshilfen am nativen Jahresregler.
  // Im Menü bleiben selbst zwei Ereignisse im selben Jahr einzeln erreichbar.
  const markers=[...new Set(chapters.map(chapterYear))].map(y=>
    `<i data-year="${y}" style="left:${percent(y)}%"></i>`).join("")
  return `<section id="episode" aria-label="Aktuelle Station" hidden>
      ${tool("previous","right","Vorherige Station (←)")}
      <div class="episode-copy" aria-live="polite" aria-atomic="true"></div>
      <button class="source-link" data-action="chapterSource"></button>
      ${tool("next","right","Nächste Station (→)")}
    </section>
    <div class="transport">
      <div class="playback"><button id="play" data-action="play" ${!chapters.length?"disabled":""}></button>
      <button data-action="chapters" ${!chapters.length?"disabled":""} aria-haspopup="dialog" title="Stationen und Wiedergabe">Zeitreise ${icon("down",15)}</button></div>
      <div class="track"><div class="ticks" aria-hidden="true">${ticks()}</div>
        <div class="marks" aria-hidden="true">${markers}</div>
        <input type="range" min="${firstYear()}" max="${lastYear()}" aria-label="Jahr hervorheben" id="year">
        <output for="year" aria-live="off"></output>
      </div>
      <div class="time-options"><button data-action="speed"></button>
        ${tool("resetTime","clock","Zeitmarkierung zurücksetzen")}
      </div>
    </div>`
}

function chapterMenu() {
  const rows=chapters.map((c,i)=>`<button class="event" data-chapter="${i}" aria-current="${state.chapter===i?"step":"false"}">
    <span class="medal">${icon(c.event.icon,18)}</span><span><b>${c.date}</b><small>${c.text}</small></span>${icon("right",16)}</button>`).join("")
  show("Zeitreise · "+people[state.id].name,`<div class="chapter-choices">
    <button class="primary" data-action="startStory">${icon("play",16)} Von Anfang an</button>
    <button class="control" data-action="annual">${icon("clock",16)} Jahr für Jahr</button>
    </div>${rows}`)
}

function paintEpisode(c) {
  const box=$("#episode")
  box.hidden=!c
  if(!c) {
    delete box.dataset.key
    return
  }
  const past=chapterYear(c)!==state.year
  const key=c.key+(past?"-past":"")
  if(box.dataset.key===key) return
  box.dataset.key=key
  const index=displayedIndex()
  const {event:e}=c
  const other=e.with || e.godparent
  $(".episode-copy").innerHTML=`<div class="episode-body">
    <div class="episode-portraits" aria-hidden="true">${portrait(c.id)}${other?portrait(other):""}</div>
    <div><small>${past?"Zuletzt":(index+1)+" / "+chapters.length}　${e.type} · ${c.date}</small>
    <p>${c.text}</p></div></div>`
  const source=$(".source-link")
  source.innerHTML=icon("file",16)+`<span>${e.book}</span>`
  source.title=e.book+" öffnen"
  source.setAttribute("aria-label",source.title)
  $('#episode [data-action="previous"]').disabled=index===0
  $('#episode [data-action="next"]').disabled=index===chapters.length-1
}

// Der Regler zeigt die erste Station im Jahr. Weitere bleiben einzeln anwählbar.
function seekYear(y,annual=false) {
  const index=chapters.findIndex(c=>chapterYear(c)===y)
  Object.assign(state,{year:y,tracking:true,chapter:index<0?null:index,annual})
}
function scrub(y) {
  clearTimeout(timer)
  timer=null
  seekYear(Math.max(firstYear(),Math.min(lastYear(),y)))
  updateTime()
}
function restorePreview() {
  if(!previewTime) return
  Object.assign(state,previewTime)
  previewTime=null
  updateTime()
}
function updateTime() {
  const c=currentChapter()
  const play=$("#play")
  if(!play) {
    $("#workspace").classList.remove("tracking","telling")
    $("#workspace").style.removeProperty("--pos")
    return
  }
  const symbol=timer?"pause":"play"
  if(play.dataset.symbol!==symbol) {
    play.dataset.symbol=symbol
    play.innerHTML=icon(symbol,17)
  }
  play.title=timer?"Pausieren":state.annual?"Jahreslauf abspielen":state.chapter===chapters.length-1?"Zeitreise wiederholen":"Zeitreise abspielen"
  if(!chapters.length) play.title="Keine geprüften Stationen für diese Person"
  play.setAttribute("aria-label",play.title)
  const rate=$('[data-action="speed"]')
  rate.textContent=String(speed).replace(".",",")+"×"
  rate.title="Tempo ändern · "+rate.textContent
  rate.setAttribute("aria-label",rate.title)
  const reset=$('[data-action="resetTime"]')
  if(reset.dataset.active!==String(state.tracking)) {
    reset.dataset.active=String(state.tracking)
    reset.innerHTML=icon(state.tracking?"close":"clock",20)
  }
  reset.title=state.tracking?"Zeitreise und Markierung beenden":"Zeitmarkierung zurücksetzen"
  reset.setAttribute("aria-label",reset.title)
  $("#year").value=state.year
  $("#time output").value=c?.event.alternative?state.year+"?":state.year
  $("#year").setAttribute("aria-valuetext",c?.event.alternative?c.date:String(state.year))
  $("#workspace").style.setProperty("--pos",percent(state.year)+"%")
  $("#workspace").classList.toggle("tracking",state.tracking)
  $("#workspace").classList.toggle("telling",!!displayedChapter())
  $("#workspace").classList.toggle("running",!!timer)
  paintEpisode(displayedChapter())
  syncPlaces()
  highlightTime(c)
}

// Vollendete Lebensjahre aus den lokalen Kalenderdaten, ohne UTC-Umrechnung.
// Im Produkt nur mit tagesgenauen, freigegebenen Aussagen berechnen. Bei
// konkurrierenden Datierungen weder ein Alter noch einen Geburtstag raten.
function ageOn(p,date) {
  if(!p.birth || (!p.death && !research)) return null
  const day=d=>d.split(".").reverse().join("")
  const at=day(date), born=day(p.birth)
  if(at<born || (p.death && at>day(p.death))) return null
  return year(date)-year(p.birth)-Number(at.slice(4)<born.slice(4))
}

function lifeAt(p,c) {
  if(!state.tracking) return {}
  const date=c ? (c.event.alternative?null:c.event.date) : "31.12."+String(state.year).padStart(4,"0")
  const born=research?p.birthYear:year(p.birth), died=research?p.deathYear:year(p.death)
  const day=d=>d.split(".").reverse().join("")
  const before=born!=null && (state.year<born || !!(date && p.birth && day(date)<day(p.birth)))
  const dead=died!=null && (state.year>died || !!(date && p.death && day(date)>day(p.death)))
  const reliable=!research || p.death || c?.actors.includes(p.id)
  const age=date && reliable && !dead && !before?ageOn(p,date):null
  return {date,dead,before,age}
}
function highlightTime(c) {
  for(const el of document.querySelectorAll("#view [data-person]")) {
    const id=el.dataset.person,p=people[id]
    const {date,dead,before,age}=lifeAt(p,c)
    el.classList.toggle("faded",!!(before||dead))
    el.classList.toggle("deceased",!!dead)
    el.classList.toggle("featured",!!c && c.actors.includes(id))
    const badge=el.querySelector(".age")
    if(badge) {
      const atDeath=el.parentElement.classList.contains("lifeline") && p.birth && p.death && (!state.tracking || dead)
      const value=atDeath?ageOn(p,p.death):age
      badge.hidden=value==null
      if(value!=null) {
        const label=(atDeath?"† ":"")+(value===0 ? "< 1 J." : value+" J.")
        if(badge.textContent!==label) {
          badge.textContent=label
          if(!atDeath && !matchMedia("(prefers-reduced-motion: reduce)").matches)
            badge.animate([{boxShadow:"0 0 0 0 #e5a84c88"},{boxShadow:"0 0 12px 6px #e5a84c55",offset:.42},{boxShadow:"0 0 0 0 #e5a84c00"}],{duration:680})
        }
        badge.title=(atDeath?"Sterbealter · ":"")+(value===0?"Unter einem Jahr":value+(value===1?" Jahr":" Jahre"))+" am "+(atDeath?p.death:date)
        badge.setAttribute("aria-label",badge.title)
      }
    }
  }
  const root=$(".fan-root")
  if(root) {
    const {dead,before}=lifeAt(people[state.id],c)
    root.classList.toggle("deceased",!!dead)
    root.classList.toggle("unborn",!!before)
  }
  refreshPortraits()
  for(const el of document.querySelectorAll("#details .event,#view [data-event],#view [data-occurrence]")) {
    const key=el.dataset.occurrence||el.dataset.event
    el.classList.toggle("featured",!!key && key===c?.key)
  }
  updateProfileTime(c)
  traceConnections(c?.actors)
}

// Bei Benutzerinteraktion an der sichtbaren Station bleiben. Kein Nachholen
// verpasster Timer nach einem Tabwechsel. In React den Timeout im Effect
// aufräumen und die Kamera unabhängig vom Abspielzustand halten.
function pause() {
  clearTimeout(timer)
  timer=null
  updateTime()
}
function schedule() {
  clearTimeout(timer)
  const end=state.annual ? state.year>=lastYear() : state.chapter>=chapters.length-1
  timer=end?null:setTimeout(()=>{
    if(state.annual) seekYear(state.year+1,true)
    else setChapter(state.chapter+1)
    schedule()
  },(state.annual?(state.view==="pin"?3200:300):5200)/speed)
  updateTime()
}
function setChapter(index) {
  state.chapter=index
  state.year=chapterYear(chapters[index])
  state.tracking=true
  state.annual=false
}
function jumpTo(index) {
  if(!chapters[index]) return
  revealTimeline()
  setChapter(index)
  pause()
  if(document.activeElement?.disabled) $("#play").focus({preventScroll:true})
}
function play() {
  if(timer) return pause()
  revealTimeline()
  if(state.view==="pin") state.annual=true
  if(state.annual) {
    if(state.year>=lastYear()) seekYear(firstYear(),true)
  } else if(!currentChapter() || state.chapter===chapters.length-1) {
    const i=state.tracking && !currentChapter()?chapters.findIndex(c=>chapterYear(c)>=state.year):0
    setChapter(Math.max(0,i))
  } else {
    // Fortsetzen zeigt sofort die nächste Station. Erst dort beginnt die Lesezeit.
    setChapter(state.chapter+1)
  }
  schedule()
}
// Auf schmalen Geräten liegt das Profil über der Arbeitsfläche. Es darf
// weder den nächsten Schritt noch den zugehörigen Quellenknopf verdecken.
function revealTimeline() {
  if(compact.matches && state.panel) {
    state.panel=false
    render()
    $("#play").focus({preventScroll:true})
  }
}
function startStory(annual=false) {
  modal.close()
  revealTimeline()
  if(annual) seekYear(state.year>=lastYear()?firstYear():state.year,true)
  else setChapter(0)
  schedule()
  $("#play").focus({preventScroll:true})
}
function changeSpeed() {
  speed=speed===1 ? 1.5 : speed===1.5 ? 2 : speed===2 ? .75 : 1
  if(timer) schedule()
  else updateTime()
}
function resetTime() {
  previewTime=null
  Object.assign(state,{year:research?research.min:1887,tracking:false,chapter:null,annual:false})
  pause()
}
function bindTimeline() {
  const time=$("#time")
  const view=$("#view")
  function pointerYear(e,track) {
    const box=track.getBoundingClientRect()
    return Math.round(firstYear()+(e.clientX-box.left)/box.width*(lastYear()-firstYear()))
  }
  function previewYear(e,track) {
    if(!track || e.pointerType!=="mouse" || e.buttons || timer || modal.open) return
    // Nur eine freie Vorschau folgt der Maus. Pause und gesetzte Jahre bleiben fixiert.
    if(state.tracking && !previewTime) return
    const y=pointerYear(e,track)
    if(!previewTime) {
      const {year,tracking,chapter,annual}=state
      previewTime={year,tracking,chapter,annual}
    }
    if(!state.tracking || y!==state.year) scrub(y)
  }
  view.addEventListener("pointermove",e=>{
    if($("#year")) previewYear(e,e.target.closest(".bar"))
  })
  view.addEventListener("pointerleave",restorePreview)
  view.addEventListener("click",e=>{
    const bar=e.target.closest(".bar")
    if(!bar || e.target.closest("button") || !$("#year")) return
    previewTime=null
    scrub(pointerYear(e,bar))
  })
  time.addEventListener("pointermove",e=>{
    if(e.target.id==="year") previewYear(e,$(".track"))
  })
  time.addEventListener("pointerleave",restorePreview)
  time.addEventListener("pointerdown",e=>{
    previewTime=null
    if(e.target.id==="year") scrub(Number(e.target.value))
  })
  time.addEventListener("wheel",e=>{
    if(!e.target.closest(".track") || e.ctrlKey || !e.deltaY) return
    e.preventDefault()
    previewTime=null
    scrub(state.year-Math.sign(e.deltaY))
  },{passive:false})
  $("#time").addEventListener("keydown",e=>{
    if(!displayedChapter() || !e.target.closest("button") || e.altKey || e.ctrlKey || e.metaKey) return
    if(e.key!=="ArrowLeft" && e.key!=="ArrowRight") return
    e.preventDefault()
    jumpTo(displayedIndex()+(e.key==="ArrowLeft"?-1:1))
  })
  $("#time").addEventListener("input",e=>{
    if(e.target.id!=="year") return
    previewTime=null
    scrub(Number(e.target.value))
  })
  document.addEventListener("visibilitychange",()=>{if(document.hidden && timer) pause()})
}

function updateProfileTime(c) {
  const profile=$("#details .profile")
  if(!profile) return
  let note=profile.querySelector(".time-note")
  if(!note) {
    note=document.createElement("div")
    note.className="time-note"
    profile.append(note)
  }
  note.hidden=!state.tracking
  if(note.hidden) {delete note.dataset.key;return}
  const {age,before,dead}=lifeAt(people[state.id],c)
  const label=before?"Noch nicht geboren":dead?"† Verstorben":age==null?"Alter offen":age===0?"Unter 1 Jahr":age+" Jahre"
  const place=research ? people[state.id].events.find(e=>e.role.id===c?.key)?.places
    .filter(f=>f.status==="verified").map(f=>valueText(f.value)).join(" / ") :
    c?.id===state.id?places[c.event.place]?.name:""
  const event=c ? (c.id===state.id?c.event.type:c.event.type+" · "+people[c.id].name) : ""
  note.innerHTML=`<b>${state.year} · ${label}</b>${event?`<span>${event}${place?" · "+place:""}</span>`:""}`
  note.title=c?"Alter am Ereignistag":"Alter zum Jahresende"
  const changed=note.dataset.key!==c?.key
  note.dataset.key=c?.key||""
  if(!c || !changed) return
  const row=$("#details .event.featured")
  if(row) {
    const list=$("#details .content")
    const box=list.getBoundingClientRect(), item=row.getBoundingClientRect()
    if(item.bottom>box.bottom || item.top<box.top) list.scrollTop+=item.top-box.top-(box.height-item.height)/2
  }
}
