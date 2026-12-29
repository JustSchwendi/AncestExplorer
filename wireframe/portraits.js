// Nur eine Auswahlhilfe für die zwei Bildreihen der lokalen Bibliothek.
// Keine Zuordnung im Personenmodell, keine Ableitung aus Familienrollen.
const portraitNames={
  female:new Set(`adalbertina adel adele adelheid agathe agnes alexandra alice alma aloisia alojsia alojzia aloyzia
    amalia amelie andrea angela angelika angelina aniko anita anna anne anneliese antje antonia
    augusta barbara beate beatrix berta bertha borbala borbora braunhilde brigit brigitta brigitte
    carina carla carmen caroline cecilia cecilie charlotte christa christiane christina christine
    clara claudia cornelia dagmar daniela dominika doris dorothea edeltraud edeltraut edith elena
    eleonore elfi elfriede elisabeth elise elizabeth ella elli elsa emilia emilie emma erika erna
    erzsebet erzsi eszter eva eveline evelyn franziska frieda friederike gabriele gerda gerlinde
    gertrud gertrude gisela gizella greta hanna hannah heda hedwig heidi heidrun helena helene helga
    hermine hilde hildegard ida ildiko ilona ilse ines inez inge ingrid irene irma irmgard isabella
    ivana johanna josefa josefine josepha josephina josephine jozefa judit judith juli julia juliane
    julianna kamilla karin karolina karoline karolyne katalin katarina katerina katharina kathrin
    katja klara kornelia kristina krisztina lara laura lea lena leni leonie leopoldine lilian liliana
    lilli lilly linda lisa luise lydia magdalena magdolna manuela margareta margarete margaretha
    margarita margit margret maria marianne marie marika marion marlene marlies marta martha martina
    mathilde melanie melinda michaela michelle monika nadine natalie nicole nina noemi nora
    patrizia paula pauline petra piroska regina renata renate rita rosa rosalie rosina rosmarie roza
    rozalia ruth sabine sara sarah silvia simone sofia sofie sonja sophia sophie stefanie stephanie
    susanna susanne sylvia tamara tanja teresa teresia terez terezia theres therese theresia ursula
    valerie vera verena veronica veronika viktoria viola walburga waltraud wilhelmine zsofia
    zsuzsanna zuzanna`.split(/\s+/)),
  male:new Set(`adalbert adam adolf alajos albert alexander alfred alois andras andreas andrew antal anton arnold
    artur attila august bela benedikt benjamin bernd bernhard carl charles christian christof
    christoph daniel david dieter dietrich dominik edmund eduard elek emil erich erno ernst erwin
    eugen felix ferdinand ferenc ferencz florian franz franziskus friedrich fritz gabriel georg
    georgius gerhard geza gottfried guido gunter gunther gustav gyorgy gyula hans harald heimo
    heinrich heinz helfried hellmut helmut herbert heribert hermann horst hubert hugo ignac ignaz
    imre istvan jakob jan janos janusz joachim joannes jobst johan johann johannes jorg josef josefus
    joseph joszef jozef jozsef jozseph julius jurgen karl karol karoly kaspar kevin klaus klemens
    kliment konrad kurt ladislaus lajos laszlo leo leon leonhard leopold lorenz louis ludwig luis
    lukas manfred manuel marc marcel marco mario mark markus martin mate mateo mathias matthaeus
    matthias matyas max maximilian michael mihaly miklos moritz nick nicolaus niklas nikolaus
    norbert oliver oskar oswald otto pal patrick paul peter peterus philip philipp reinhard rene
    richard robert roland rudolf sandor sebastian siegfried simon stefan stephan stephanus steven
    tamas theo thomas tibor tobias tom ulrich veit viktor vinzenz walter werner wilhelm willy
    wolfgang zoltan`.split(/\s+/))
}
function portraitSeries(name) {
  const given=(name.split(",")[1]||name).trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").match(/^[a-z]+/)?.[0]
  if(portraitNames.female.has(given)) return "female"
  if(portraitNames.male.has(given)) return "male"
  return null
}

// Vintage-Samples.png, jeweils Kind, Jugend, junge, mittlere und ältere Erwachsene.
const portraitRows={
  female:[[30,31,32,33,34],[35,36,37,38,39],[10,11,12,13,14],[15,16,17],[18,19]],
  male:[[20,21,22,23,24],[25,26,27,28,29],[0,1,2,3,4],[5,6],[7,8,9]]
}
const portraitChoices=new Map()
const portraitCache=new WeakMap()
const portraitDate=d=>d?.split(".").reverse().join("-")||null

// Gestützte Datierungen nur für die Illustration verwenden. Zeitreise,
// Lebensdaten und Zuordnung echter Fotos behalten ihre strengeren Regeln.
function illustrationDate(p,role) {
  const events=p.events.filter(e=>e.role.predicate===role)
  if(events.length!==1 || events[0].dates.length!==1) return null
  const {role:claim,dates:[date]}=events[0]
  if(![claim,date].every(c=>["verified","supported"].includes(c.status))) return null
  const {earliest,latest,precision}=date.value.date
  if(!earliest || !latest || earliest.slice(0,4)!==latest.slice(0,4)) return null
  if(precision==="day" && earliest===latest) return earliest
  return ["month","year"].includes(precision)?earliest.slice(0,4):null
}
function illustrationSeries(p) {
  const explicit=p.direct.filter(c=>c.subject===p.id && ["person.sex","person.gender"].includes(c.predicate) &&
    ["verified","supported"].includes(c.status))
  if(!explicit.length) return portraitSeries(p.label)
  const values=new Set(explicit.map(c=>{
    const v=c.value.text?.trim().toLowerCase()
    if(["f","w","female","weiblich"].includes(v)) return "female"
    if(["m","male","männlich"].includes(v)) return "male"
    return null
  }))
  return values.size===1?[...values][0]:null
}
function portraitProfile(p) {
  if(!research) return {born:portraitDate(p.birth),died:portraitDate(p.death),
    series:p.photo==null?portraitSeries(p.name):p.photo<10?"male":"female"}
  if(!portraitCache.has(p)) portraitCache.set(p,{
    born:illustrationDate(p,"event.born"),died:illustrationDate(p,"event.died"),series:illustrationSeries(p)
  })
  return portraitCache.get(p)
}
function portraitAge({born,died}) {
  if(!born) return null
  let at
  if(state.tracking) {
    const event=currentChapter()?.event
    at=portraitDate(event?.date)||String(state.year)
  } else {
    const today=new Date()
    at=[today.getFullYear(),today.getMonth()+1,today.getDate()].map(n=>String(n).padStart(2,"0")).join("-")
  }
  if(died && died<at) at=died
  const beforeBirthday=at.length===10 && born.length===10 && at.slice(5)<born.slice(5)
  const age=Number(at.slice(0,4))-Number(born.slice(0,4))-Number(beforeBirthday)
  return age>=0 && age<=125?age:null
}
function photoFor(id) {
  if(pictures.has(id)) return pictures.get(id)
  if(!mockPhotos) return {hint:"Kein eigenes Bild"}
  const p=people[id],choice=portraitChoices.get(id)
  const hint="Beispielbild · Kein historisches Porträt. Im Modusmenü anpassbar."
  if(p.photo!=null && !state.tracking && !choice) return {n:p.photo,hint}
  const profile=portraitProfile(p),age=portraitAge(profile)
  let hash=0
  for(const char of id) hash=(Math.imul(hash,31)+char.charCodeAt(0))>>>0
  const series=choice?.series || profile.series || (hash%2?"female":"male")
  const group=choice?.group ?? (age==null?2:age<11?0:age<18?1:age<40?2:age<60?3:4)
  const row=portraitRows[series][group]
  const offset=p.photo!=null?p.photo%5:hash
  return {n:row[offset%row.length],hint}
}
