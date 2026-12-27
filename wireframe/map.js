// MapLibre und die Natural-Earth-Länderumrisse liegen lokal im Projekt.
// Die Beispielorte sind nur ungefähr georeferenziert; es werden keine Dienste abgefragt.
let geoMap=null,geoMapReady=false,geoMapMarkers=new Map(),geoMapTarget=null
function disposeGeoMap() {
  if(geoMap) geoMap.remove()
  geoMap=null;geoMapReady=false;geoMapMarkers.clear();geoMapTarget=null
}
function demoMapStyle() {
  return {version:8,sources:{
    countries:{type:"geojson",data:worldCountries},
    route:{type:"geojson",data:{type:"FeatureCollection",features:[]}},
    water:{type:"geojson",data:{type:"FeatureCollection",features:[
      {type:"Feature",properties:{},geometry:{type:"Polygon",coordinates:[[[16.72,47.55],[16.83,47.55],[16.87,47.68],[16.87,47.87],[16.82,47.94],[16.74,47.89],[16.72,47.72],[16.72,47.55]]]}}
    ]}}
  },layers:[
    {id:"water-background",type:"background",paint:{"background-color":"#d3e2df"}},
    {id:"land",type:"fill",source:"countries",paint:{"fill-color":"#eee7ce","fill-outline-color":"#d9c9a8"}},
    {id:"borders",type:"line",source:"countries",paint:{"line-color":"#c4ab82","line-width":1.3,"line-opacity":0.85}},
    {id:"illustrative-lake",type:"fill",source:"water",paint:{"fill-color":"#b5ced0","fill-opacity":0.85}},
    {id:"route-line",type:"line",source:"route",paint:{"line-color":"#b6561d","line-width":2.5,"line-dasharray":[1.5,2],"line-opacity":0.75}}
  ]}
}
function mountGeoMap() {
  const target=$("#geo-map"), error=$("#map-error")
  if(!target) return
  try {
    if(typeof maplibregl==="undefined") throw new Error("Kartenbibliothek nicht geladen")
    geoMap=new maplibregl.Map({container:target,style:demoMapStyle(),center:[16.67,48.01],zoom:8.7,
      pitch:25,bearing:-9,maxPitch:50,attributionControl:false,
      locale:{"NavigationControl.ZoomIn":"Vergrößern","NavigationControl.ZoomOut":"Verkleinern","NavigationControl.ResetBearing":"Drehen oder Norden wiederherstellen"}})
    geoMap.addControl(new maplibregl.NavigationControl({visualizePitch:true}),"top-right")
    for(const action of ["dragstart","zoomstart","rotatestart","pitchstart"]) geoMap.on(action,e=>{
      if(e.originalEvent && timer) pause()
    })
    geoMap.on("load",()=>{
      if(!geoMap || geoMap.getContainer()!==target) return
      geoMapReady=true
      updateGeoMap(true)
    })
    geoMap.on("error",e=>{
      if(!geoMapReady && error) {error.hidden=false;error.textContent="Die Karte konnte nicht vollständig geladen werden."}
      console.error("Kartenfehler",e.error||e)
    })
  } catch(e) {
    if(geoMap) {geoMap.remove();geoMap=null}
    error.hidden=false;error.textContent="Die interaktive Karte ist hier nicht verfügbar. Bitte WebGL im Browser aktivieren."
    console.error("Karte nicht verfügbar",e)
  }
}
function updateGeoMap(initial=false) {
  if(!geoMap || !geoMapReady) return
  const all=mapEntries(true), active=mapEntries(), activePlaces=new Set(active.map(r=>r.e.place))
  const visible=new Set(all.map(r=>r.e.place).filter(id=>Number.isFinite(places[id]?.lng) && Number.isFinite(places[id]?.lat)))
  for(const [id,marker] of geoMapMarkers) if(!visible.has(id)) {marker.remove();geoMapMarkers.delete(id)}
  for(const id of visible) {
    const p=places[id], isActive=activePlaces.has(id)
    let marker=geoMapMarkers.get(id)
    if(!marker) {
      const button=document.createElement("button")
      button.type="button";button.dataset.place=id;button.className="geo-map-marker"
      button.style.setProperty("--tone",originColors[id]||"#82572d")
      button.innerHTML=`<i>${icon("pin",16)}</i><b>${html(p.name)}</b>`
      marker=new maplibregl.Marker({element:button,anchor:"center"}).setLngLat([p.lng,p.lat]).addTo(geoMap)
      geoMapMarkers.set(id,marker)
    }
    const button=marker.getElement(),label=p.name+(isActive?" · Ortsbeleg im gewählten Zeitraum":" · kein Beleg im gewählten Jahr")
    button.classList.toggle("inactive",!isActive);button.title=label;button.setAttribute("aria-label",label)
  }
  const route=active.filter(r=>r.id===state.id).map(r=>places[r.e.place]).filter(p=>Number.isFinite(p.lng) && Number.isFinite(p.lat)).map(p=>[p.lng,p.lat])
  const unique=route.filter((p,i)=>!i || p[0]!==route[i-1][0] || p[1]!==route[i-1][1])
  geoMap.getSource("route")?.setData({type:"FeatureCollection",features:unique.length>1?[{type:"Feature",properties:{},geometry:{type:"LineString",coordinates:unique}}]:[]})
  const note=$(".map-attribution-note")
  if(note) note.textContent="Natural Earth · Schematische Demo · Ortspositionen ungefähr"+(unique.length>1?" · Verbindung, Route unbekannt":"")
  const chart=$("#map-chart")
  if(chart) chart.innerHTML=mapTreemap(active)
  const destinations=geo.ignoreTimeline?[...visible]:[...activePlaces].filter(id=>visible.has(id))
  const key=(geo.ignoreTimeline?"all:":"year:")+destinations.slice().sort().join(",")
  if(key===geoMapTarget && !initial) return
  geoMapTarget=key
  if(!destinations.length) return // Ohne belegten Ort bleibt die letzte Kameraposition erhalten.
  const points=destinations.map(id=>[places[id].lng,places[id].lat])
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches
  const duration=initial || reduced?0:Math.round(2200/speed)
  if(points.length===1) geoMap.easeTo({center:points[0],zoom:9.5,pitch:25,bearing:-9,duration})
  else {
    const bounds=new maplibregl.LngLatBounds(points[0],points[0])
    points.slice(1).forEach(p=>bounds.extend(p))
    geoMap.fitBounds(bounds,{padding:75,maxZoom:10,pitch:25,bearing:-9,duration})
  }
}
