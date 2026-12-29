// Frei erfundene Demodaten für die Oberfläche, kein Core-Snapshot.
// Bildnummern beginnen links oben bei 0 (Images/Vintage-Samples.png).
const places = {
  neusiedl: {name: "Neusiedl am See", x: 620, y: 314, lng:16.84, lat:47.95},
  wien: {name: "Wien", x: 184, y: 102, lng:16.37, lat:48.21},
  jois: {name: "Jois", x: 490, y: 257, lng:16.79, lat:47.96},
  bruck: {name: "Bruck an der Leitha", x: 455, y: 158, lng:16.77, lat:48.02},
  eisenstadt: {name: "Eisenstadt", x: 224, y: 433, lng:16.53, lat:47.84}
}

const demoPeople = {
  josef: person("Josef Dragovits", 4, "Schmiedemeister", "12.05.1862", "neusiedl", "03.02.1931", "wien"),
  elisabeth: person("Elisabeth Péter", 11, "Weberin", "04.10.1865", "jois", "14.09.1928", "wien"),
  andreas: person("Andreas Dragovits", 6, "Landwirt", "08.04.1834", "jois", "21.11.1896", "neusiedl"),
  maria: person("Maria Kovács", 16, "Schneiderin", "24.03.1838", "bruck", "15.08.1909", "neusiedl"),
  janos: person("János Péter", 5, "Tischler", "05.12.1836", "eisenstadt", "28.05.1903", "jois"),
  anna: person("Anna Horváth", 17, "Winzerin", "19.06.1841", "jois", "31.07.1912", "jois"),
  marie: person("Maria Dragovits", 10, "Lehrerin", "12.09.1888", "neusiedl", "23.04.1964", "wien"),
  karl: person("Karl Dragovits", 0, "Schlosser", "10.11.1890", "neusiedl", "03.12.1958", "bruck"),
  annie: person("Anna Dragovits", 13, "Hebamme", "08.02.1894", "wien", "01.07.1971", "wien"),
  georg: person("Georg Dragovits", 8, "Bauer", "24.01.1809", "jois", "12.05.1870", "jois"),
  theresia: person("Theresia Miklós", 19, "Bäuerin", "10.06.1812", "bruck", "03.01.1875", "jois"),
  franz: person("Franz Kovács", 9, "Fuhrmann", "07.08.1810", "bruck", "09.04.1880", "bruck"),
  rosa: person("Rosa Nagy", 18, "Näherin", "06.05.1815", "wien", "21.11.1888", "bruck"),
  patin: person("Karolina Binder", 14, "Wirtin", "22.10.1859", "jois", "17.12.1933", "neusiedl")
}

function person(name, photo, job, birth, birthplace, death, deathplace) {
  return {name, photo, job, birth, birthplace, death, deathplace}
}

// Elternschaft meint hier immer den dokumentierten Eintrag.
const families = {
  dragovits: {name:"Dragovits", parents:["josef","elisabeth"], wedding:"24.05.1887", place:"jois", children:["marie","karl","annie"]},
  andreas: {name:"Dragovits – Kovács", parents:["andreas","maria"], wedding:"07.06.1860", place:"neusiedl", children:["josef"]},
  peter: {name:"Péter – Horváth", parents:["janos","anna"], wedding:"18.02.1863", place:"jois", children:["elisabeth"]},
  georg: {name:"Dragovits – Miklós", parents:["georg","theresia"], wedding:"28.05.1832", place:"jois", children:["andreas"]},
  franz: {name:"Kovács – Nagy", parents:["franz","rosa"], wedding:"04.09.1836", place:"bruck", children:["maria"]}
}

const baptisms = {
  marie: {date:"16.09.1888", alternative:"16.09.1889", godparent:"patin"},
  karl: {date:"13.11.1890", godparent:"patin"}
}
let research=null, people=demoPeople
const year = date => date ? Number(date.slice(-4)) : null
const years = p => p.life ?? (p.birth || p.death ? `${year(p.birth) ?? "?"} – ${year(p.death) ?? "?"}` : "Lebensdaten offen")
// Beim Start und nach einem Speichervorgang einmal aufbauen. Auch Fächer,
// Zeitreise und Editor lesen dann dieselben Familien in beiden Richtungen.
const familyIndex={origin:new Map(),branches:new Map(),keys:new Map()}
function indexFamilies() {
  const {origin,branches,keys}=familyIndex
  origin.clear()
  branches.clear()
  keys.clear()
  for(const [key,f] of Object.entries(families)) {
    keys.set(f,key)
    for(const id of f.children) if(!origin.has(id)) origin.set(id,f)
    for(const id of f.parents) {
      if(!branches.has(id)) branches.set(id,[])
      branches.get(id).push(f)
    }
  }
}
indexFamilies()
const parentFamily = id => familyIndex.origin.get(id)
const ownFamilies = id => familyIndex.branches.get(id)||[]
const ownFamily = id => ownFamilies(id)[0]
const parentsOf = id => research ? fanParents(id) : parentFamily(id)?.parents || []
const partnersOf = id => [...new Set(ownFamilies(id).filter(f=>f.partnerLinked!==false).flatMap(f=>f.parents.filter(k=>k!==id)))]
const partnerOf = id => partnersOf(id)[0]
const childrenOf = id => [...new Set(ownFamilies(id).flatMap(f=>f.children))]
const godchildren = id => Object.keys(baptisms).filter(k => baptisms[k].godparent === id)

function eventsFor(id) {
  const p = people[id], b = baptisms[id]
  const events = []
  if(p.birth) events.push({type:"Geburt", icon:"star", date:p.birth, place:p.birthplace, book:p.manual?"Selbsteingabe":"Geburtsbuch"})
  if(p.death) events.push({type:"Tod", icon:"cross", date:p.death, place:p.deathplace, book:p.manual?"Selbsteingabe":"Sterbebuch"})
  for(const f of ownFamilies(id)) {
    const partner=f.parents.find(k=>k!==id)
    if(f.partnerLinked!==false && f.wedding && f.place && partner) events.push({type:"Heirat", icon:"rings", date:f.wedding, place:f.place, book:"Traubuch", with:partner})
  }
  if (b) events.push({type:"Taufe", icon:"drop", date:b.date, place:p.birthplace, book:"Taufbuch", ...b})
  if (["josef","elisabeth"].includes(id)) events.push({type:"Wohnsitz", icon:"home", date:"11.03.1893", place:"wien", book:"Melderegister"})
  return events.sort((a,b) => a.date.split(".").reverse().join("").localeCompare(b.date.split(".").reverse().join("")))
}

// Eine Station verweist auf den tatsächlichen Eintrag, auch wenn dieser zum
// Kind gehört. Später nach Ereignis-ID und Rolle auflösen, erst NACH der
// Sichtbarkeitsprüfung. Keine zweite Biografie im Player pflegen.
function lifeChapters(focus) {
  const chapters=[]
  function collect(id, onlyType) {
    eventsFor(id).forEach((event,index)=>{
      if(onlyType && event.type!==onlyType) return
      const {type,place,with:partner,godparent,alternative}=event
      const p=people[id], town=places[place]?.name || "unbekanntem Ort"
      const date=alternative ? `${year(event.date)} / ${year(alternative)} · strittig` : formatDate(event.date)
      const first=people[focus].name.split(" ")[0]
      const actors=[id]
      let text
      switch(type) {
        case "Geburt":
          actors.push(...parentsOf(id))
          text=`${p.name} kommt in ${town} zur Welt.`
          if(id!==focus) {
            const names=parentsOf(id).map(k=>people[k].name.split(" ")[0]).join(" und ")
            text=`In ${town} wird ${p.name} geboren. Als Eltern sind ${names} eingetragen.`
          }
          break
        case "Heirat":
          actors.push(partner)
          text=`${first} und ${people[partner].name} heiraten in ${town}.`
          break
        case "Taufe":
          actors.push(godparent)
          text=`Das Taufbuch von ${town} nennt ${people[godparent].name} als Patin von ${p.name}.`
          break
        case "Wohnsitz":
          text=`Das Melderegister von ${town} nennt ${p.name}.`
          break
        case "Tod":
          text=`${p.name} stirbt in ${town}.`
          break
      }
      chapters.push({id,index,event,actors,text,date,key:id+"-"+index})
    })
  }
  collect(focus)
  childrenOf(focus).forEach(child=>collect(child,"Geburt"))
  godchildren(focus).forEach(child=>collect(child,"Taufe"))
  // Das erste Datum ist bei einem Widerspruch nur der Sortieranker der
  // Taufbuch-Lesung. Beide Varianten bleiben in derselben Station zugänglich.
  const order=c=>c.event.date.split(".").reverse().join("")
  return chapters.sort((a,b)=>order(a).localeCompare(order(b)))
}
