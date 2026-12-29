// Frei erfundene Demodaten für die Oberfläche, kein Core-Snapshot.
// Bildnummern beginnen links oben bei 0 (Images/Vintage-Samples.png).
const places = {
  muenchen: {name:"München", x:65, y:95, lng:11.58, lat:48.14},
  linz: {name:"Linz", x:380, y:70, lng:14.29, lat:48.31},
  wien: {name:"Wien", x:690, y:102, lng:16.37, lat:48.21},
  gaenserndorf: {name:"Gänserndorf", x:765, y:78, lng:16.72, lat:48.34},
  moedling: {name:"Mödling", x:674, y:143, lng:16.29, lat:48.09},
  bruck: {name:"Bruck an der Leitha", x:755, y:158, lng:16.77, lat:48.02},
  jois: {name:"Jois", x:758, y:190, lng:16.79, lat:47.96},
  neusiedl: {name:"Neusiedl am See", x:780, y:211, lng:16.84, lat:47.95},
  eisenstadt: {name:"Eisenstadt", x:710, y:233, lng:16.53, lat:47.84},
  guessing: {name:"Güssing", x:676, y:367, lng:16.32, lat:47.06},
  graz: {name:"Graz", x:550, y:376, lng:15.44, lat:47.07},
  leibnitz: {name:"Leibnitz", x:540, y:464, lng:15.54, lat:46.78}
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

// Weitere fiktive Verwandte verbinden Vorfahren, Geschwister und Seitenzweige.
// Die ursprüngliche Kernfamilie und ihre Belege bleiben als Einstieg erhalten.
const extendedPeople = [
  ["matthias", "Matthias Dragovits", 3, "Winzer", "17.03.1836", "jois", "12.08.1901", "jois"],
  ["katharina", "Katharina Dragovits", 15, "Wirtin", "09.07.1841", "jois", "18.02.1910", "bruck"],
  ["stefan", "Stefan Kovács", 2, "Schuster", "14.02.1842", "bruck", "09.09.1915", "wien"],
  ["ilona", "Ilona Péter", 12, "Lehrerin", "20.11.1867", "jois", "04.04.1940", "eisenstadt"],
  ["ferenc", "Ferenc Péter", 1, "Kaufmann", "12.01.1870", "jois", "06.06.1944", "wien"],
  ["klara", "Klara Weiss", 17, "Gärtnerin", "11.05.1839", "neusiedl", "04.10.1918", "jois"],
  ["ludwig", "Ludwig Bauer", 5, "Müller", "02.04.1837", "bruck", "15.03.1908", "bruck"],
  ["julia", "Julia Fuchs", 16, "Buchbinderin", "01.08.1845", "wien", "20.12.1920", "wien"],
  ["rudolf", "Rudolf Klein", 6, "Arzt", "05.06.1864", "eisenstadt", "07.01.1935", "eisenstadt"],
  ["helene", "Helene Wagner", 11, "Fotografin", "08.03.1872", "wien", "13.11.1950", "wien"],
  ["anton", "Anton Dragovits", 0, "Winzer", "16.09.1864", "jois", "22.02.1938", "jois"],
  ["paula", "Paula Dragovits", 10, "Schneiderin", "14.04.1868", "jois", "01.09.1947", "neusiedl"],
  ["emil", "Emil Bauer", 3, "Lehrer", "06.12.1865", "bruck", "08.05.1942", "wien"],
  ["hedwig", "Hedwig Bauer", 13, "Musikerin", "23.05.1871", "bruck", "30.01.1956", "wien"],
  ["otto", "Otto Kovács", 8, "Drucker", "19.10.1869", "wien", "07.07.1949", "wien"],
  ["elsa", "Elsa Kovács", 14, "Hebamme", "30.01.1874", "wien", "04.08.1959", "bruck"],
  ["lena", "Lena Klein", 12, "Ärztin", "02.02.1890", "eisenstadt", "15.10.1968", "wien"],
  ["martin", "Martin Klein", 1, "Gärtner", "17.06.1893", "eisenstadt", "28.03.1962", "jois"],
  ["hugo", "Hugo Péter", 2, "Ingenieur", "25.08.1895", "wien", "11.11.1970", "wien"],
  ["ida", "Ida Péter", 15, "Archivarin", "13.12.1898", "wien", "09.02.1980", "wien"],
  ["michael", "Michael Dragovits", 9, "Fischer", "03.02.1781", "jois", "19.09.1848", "jois"],
  ["magdalena", "Magdalena Leitner", 18, "Bäuerin", "18.06.1785", "neusiedl", "22.04.1854", "jois"],
  ["johann", "Johann Miklós", 5, "Böttcher", "14.08.1783", "bruck", "02.02.1852", "bruck"],
  ["barbara", "Barbara Hofer", 19, "Händlerin", "05.05.1788", "eisenstadt", "07.12.1861", "bruck"],
  ["peteralt", "Peter Dragovits", 6, "Fischer", "11.01.1754", "jois", "09.03.1821", "jois"],
  ["elisalt", "Elisabeth Bauer", 16, "Bäuerin", "12.10.1758", "bruck", "04.05.1829", "jois"],
  ["jakob", "Jakob Leitner", 8, "Schmied", "20.04.1756", "neusiedl", "14.11.1830", "neusiedl"],
  ["ursula", "Ursula Fuchs", 17, "Weberin", "16.07.1761", "wien", "01.08.1835", "neusiedl"],
  ["lorenz", "Lorenz Dragovits", 3, "Winzer", "04.09.1728", "jois", "03.04.1799", "jois"],
  ["martha", "Martha Weiss", 18, "Bäuerin", "22.02.1732", "jois", "17.10.1803", "jois"],
  ["nagy_istvan", "István Nagy", 5, "Kürschner", "17.04.1788", "wien", "04.11.1857", "bruck"],
  ["nagy_klara", "Klara Steiner", 16, "Stickerin", "09.08.1791", "bruck", "22.03.1864", "bruck"],
  ["nagy_josef", "Josef Nagy", 2, "Buchbinder", "12.02.1812", "wien", "15.06.1881", "wien"],
  ["nagy_anna", "Anna Nagy", 13, "Näherin", "03.09.1818", "bruck", "21.01.1892", "eisenstadt"],
  ["nagy_franz", "Franz Nagy", 8, "Schlosser", "11.05.1821", "bruck", "17.07.1890", "wien"],
  ["nagy_marie", "Marie Huber", 10, "Händlerin", "08.06.1816", "wien", "19.10.1895", "wien"],
  ["nagy_anton", "Anton Huber", 6, "Bäcker", "04.03.1815", "eisenstadt", "30.08.1886", "eisenstadt"],
  ["nagy_therese", "Therese Maier", 14, "Lehrerin", "24.01.1824", "wien", "10.12.1900", "wien"],
  ["nagy_emma", "Emma Nagy", 11, "Fotografin", "08.10.1841", "wien", "02.03.1917", "wien"],
  ["nagy_otto", "Otto Nagy", 0, "Drucker", "19.12.1844", "wien", "25.05.1920", "bruck"],
  ["nagy_bertha", "Bertha Huber", 12, "Hebamme", "06.04.1843", "eisenstadt", "14.09.1923", "wien"],
  ["nagy_albert", "Albert Huber", 3, "Bäcker", "23.07.1847", "eisenstadt", "11.11.1925", "eisenstadt"],
  ["nagy_luise", "Luise Nagy", 15, "Musikerin", "02.02.1850", "wien", "05.08.1931", "wien"],
  ["nagy_karl", "Karl Nagy", 1, "Tischler", "18.09.1853", "wien", "01.12.1932", "jois"],
  ["nagy_miklos", "Miklós Nagy", 9, "Fuhrmann", "22.01.1761", "bruck", "03.04.1832", "wien"],
  ["nagy_ursula", "Ursula Berger", 18, "Weberin", "15.11.1765", "wien", "08.02.1838", "wien"],
  ["nagy_andras", "András Nagy", 4, "Schneider", "06.03.1790", "bruck", "13.05.1860", "jois"],
  ["nagy_maria", "Maria Nagy", 17, "Wirtin", "04.07.1794", "wien", "18.01.1868", "wien"],
  ["nagy_peter", "Peter Steiner", 6, "Schmied", "14.12.1763", "bruck", "10.09.1834", "bruck"],
  ["nagy_barbara", "Barbara Wolf", 19, "Bäuerin", "30.05.1768", "jois", "12.06.1841", "bruck"],
  ["nagy_julia", "Julia Steiner", 12, "Gärtnerin", "21.08.1795", "bruck", "06.12.1870", "neusiedl"],
  ["nagy_martin", "Martin Nagy", 8, "Fischer", "11.06.1733", "jois", "07.01.1804", "bruck"],
  ["nagy_agnes", "Agnes Leitner", 15, "Händlerin", "03.03.1737", "bruck", "22.10.1810", "bruck"],
  ["nagy_katalin", "Katalin Nagy", 14, "Schneiderin", "19.05.1764", "bruck", "18.04.1839", "bruck"],
  ["nagy_jakob", "Jakob Nagy", 3, "Winzer", "07.09.1704", "jois", "09.02.1776", "jois"],
  ["nagy_magda", "Magda Horváth", 18, "Weberin", "12.04.1708", "jois", "11.11.1783", "jois"],
  ["nagy_elisabeth", "Elisabeth Nagy", 17, "Bäuerin", "29.10.1736", "jois", "05.03.1812", "jois"],
  ["simon", "Simon Dragovits", 4, "Fischer", "15.03.1701", "jois", "02.06.1773", "jois"],
  ["agathe", "Agathe Lang", 19, "Weberin", "09.11.1705", "bruck", "12.01.1780", "jois"]
]
for (const [id, ...details] of extendedPeople) demoPeople[id] = person(...details)
// Ortswechsel sind fiktive Stationen; Geburts- und Sterbeorte bleiben editierbar.
for (const [id, birth, death] of [
  ["nagy_jakob","guessing","guessing"], ["nagy_magda","guessing","jois"],
  ["nagy_martin","guessing","bruck"], ["nagy_katalin","graz","graz"],
  ["nagy_andras","leibnitz","jois"], ["nagy_maria","graz","wien"],
  ["nagy_anna","bruck","graz"], ["nagy_anton","leibnitz","graz"],
  ["nagy_bertha","graz","wien"], ["nagy_albert","graz","leibnitz"],
  ["stefan","bruck","linz"], ["julia","linz","linz"],
  ["otto","wien","linz"], ["elsa","wien","moedling"],
  ["ilona","jois","gaenserndorf"], ["rudolf","gaenserndorf","gaenserndorf"],
  ["lena","gaenserndorf","wien"], ["martin","gaenserndorf","moedling"],
  ["ferenc","jois","muenchen"], ["helene","wien","muenchen"],
  ["hugo","wien","muenchen"], ["ida","wien","muenchen"]
]) Object.assign(demoPeople[id], {birthplace:birth, deathplace:death})

families.georg.children.push("matthias", "katharina")
families.franz.children.push("stefan")
families.peter.children.push("ilona", "ferenc")
Object.assign(families, {
  nagy_istvan: {name:"Nagy – Steiner", parents:["nagy_istvan","nagy_klara"], wedding:"04.05.1811", place:"wien", children:["nagy_josef","rosa","nagy_anna","nagy_franz"]},
  nagy_josef: {name:"Nagy – Huber", parents:["nagy_josef","nagy_marie"], wedding:"05.05.1839", place:"wien", children:["nagy_emma","nagy_otto"]},
  nagy_anna: {name:"Huber – Nagy", parents:["nagy_anton","nagy_anna"], wedding:"16.06.1841", place:"graz", children:["nagy_bertha","nagy_albert"]},
  nagy_franz: {name:"Nagy – Maier", parents:["nagy_franz","nagy_therese"], wedding:"20.04.1848", place:"wien", children:["nagy_luise","nagy_karl"]},
  nagy_miklos: {name:"Nagy – Berger", parents:["nagy_miklos","nagy_ursula"], wedding:"08.05.1786", place:"bruck", children:["nagy_istvan","nagy_andras","nagy_maria"]},
  nagy_peter: {name:"Steiner – Wolf", parents:["nagy_peter","nagy_barbara"], wedding:"02.06.1789", place:"bruck", children:["nagy_klara","nagy_julia"]},
  nagy_martin: {name:"Nagy – Leitner", parents:["nagy_martin","nagy_agnes"], wedding:"19.05.1759", place:"bruck", children:["nagy_miklos","nagy_katalin"]},
  nagy_jakob: {name:"Nagy – Horváth", parents:["nagy_jakob","nagy_magda"], wedding:"06.06.1731", place:"jois", children:["nagy_martin","nagy_elisabeth"]},
  matthias: {name:"Dragovits – Weiss", parents:["matthias","klara"], wedding:"03.05.1862", place:"jois", children:["anton","paula"]},
  katharina: {name:"Bauer – Dragovits", parents:["ludwig","katharina"], wedding:"20.06.1863", place:"bruck", children:["emil","hedwig"]},
  stefan: {name:"Kovács – Fuchs", parents:["stefan","julia"], wedding:"14.02.1867", place:"linz", children:["otto","elsa"]},
  ilona: {name:"Klein – Péter", parents:["rudolf","ilona"], wedding:"01.06.1888", place:"gaenserndorf", children:["lena","martin"]},
  ferenc: {name:"Péter – Wagner", parents:["ferenc","helene"], wedding:"18.04.1894", place:"wien", children:["hugo","ida"]},
  michael: {name:"Dragovits – Leitner", parents:["michael","magdalena"], wedding:"12.05.1807", place:"jois", children:["georg"]},
  johann: {name:"Miklós – Hofer", parents:["johann","barbara"], wedding:"09.06.1809", place:"bruck", children:["theresia"]},
  peteralt: {name:"Dragovits – Bauer", parents:["peteralt","elisalt"], wedding:"01.05.1779", place:"jois", children:["michael"]},
  jakob: {name:"Leitner – Fuchs", parents:["jakob","ursula"], wedding:"02.06.1783", place:"neusiedl", children:["magdalena"]},
  lorenz: {name:"Dragovits – Weiss", parents:["lorenz","martha"], wedding:"06.05.1752", place:"jois", children:["peteralt"]},
  simon: {name:"Dragovits – Lang", parents:["simon","agathe"], wedding:"08.06.1726", place:"jois", children:["lorenz"]}
})

const baptisms = {
  marie: {date:"16.09.1888", alternative:"16.09.1889", godparent:"patin"},
  karl: {date:"13.11.1890", godparent:"patin"}
}
// Einzelne Meldungen sind datierte Belege, keine durchgehenden Wohnzeiträume.
const demoResidences = {
  josef:[{date:"11.03.1893",place:"wien"}], elisabeth:[{date:"11.03.1893",place:"wien"}],
  nagy_martin:[{date:"14.04.1758",place:"bruck"}],
  nagy_anna:[{date:"03.03.1840",place:"graz"}], nagy_anton:[{date:"03.03.1840",place:"graz"}],
  stefan:[{date:"12.03.1866",place:"linz"}], julia:[{date:"12.03.1866",place:"linz"}],
  ilona:[{date:"07.02.1887",place:"gaenserndorf"}],
  ferenc:[{date:"01.10.1902",place:"muenchen"}], helene:[{date:"01.10.1902",place:"muenchen"}],
  hugo:[{date:"01.10.1902",place:"muenchen"}], ida:[{date:"01.10.1902",place:"muenchen"}]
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
  for(const residence of demoResidences[id] || []) events.push({type:"Wohnsitz", icon:"home", ...residence, book:"Melderegister"})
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
