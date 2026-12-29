// Weltkoordinaten relativ zur Ausgangsfamilie. Für jede Position im Baum
// gibt es einen eigenen Knoten, auch wenn dieselbe Person zweimal vorkommt.
let treeScene=null
const treeLimit=2048
// Ansichtsoptionen gelten für diese Sitzung, unabhängig vom Navigationsverlauf.
const treeOptions={globe:true,photos:true}
function treeSwitches() {
  const toggle=(key,action,symbol,label)=>`<button data-action="${action}" aria-pressed="${treeOptions[key]}" aria-label="${label}" title="${label} ${treeOptions[key]?"ausschalten":"einschalten"}">${icon(symbol,20)}</button>`
  return `<div class="control segmented tree-switches" role="group" aria-label="Baumdarstellung">
    ${toggle("globe","toggleGlobe","globe","Wölbung ab 4 Generationen")}
    ${toggle("photos","toggleTreePhotos","photo","Fotos im Stammbaum")}</div>`
}
function toggleTreeOption(key) {
  treeOptions[key]=!treeOptions[key]
  render()
}
function prepareTree() {
  const narrow=phone.matches
  const guiding=!research && guideActive
  const pitch=research?(narrow?254:220):guiding?(narrow?238:208):(narrow?222:198)
  const gap=research?(narrow?180:270):guiding?(narrow?184:284):(narrow?122:256)
  const layers=new Map(),items=[],lines=[]
  const focus=research?.kin.get(state.id), family=families[state.family]
  const children=focus?[...focus.children.keys()]:state.children?family.children:[]
  const base=children.length?1:0
  let truncated=false
  function personAt(id,x,row,child=null,large=false) {
    const node={id,x,y:-row*pitch,row,child,large}
    if(!layers.has(row)) layers.set(row,[])
    layers.get(row).push(node)
    items.push(node)
    return node
  }
  function mark(x,y,row,markup,other=row) {
    items.push({x,y,row,other,markup})
  }
  function line(a,b,path,uncertain=false,compactPath=null) {
    lines.push({a,b,path,uncertain,compactPath})
  }
  function couple(pair,branch,large=false) {
    if(pair.length===1) return pair[0]
    const [a,b]=pair, {row,y}=a, x=(a.x+b.x)/2
    const joint={id:"pair-"+a.id,x,y,row}
    const separate=branch.partnerLinked===false
    line(a,joint,`M${a.x} ${y}H${x}`,separate)
    line(joint,b,`M${x} ${y}H${b.x}`,separate)
    const title=separate?"Gemeinsame Eltern, keine Paarbeziehung":"Familienverbindung"
    mark(x,y,row,branch.wedding && !separate?
      `<button class="union ${large?"major":""}" style="${at(x,y)}" data-wedding="${a.id}" data-wedding-with="${b.id}" title="Heirat · ${branch.wedding}">${icon("rings",large?23:19)}${large?year(branch.wedding):""}</button>`:
      `<span class="union" style="${at(x,y)}" aria-label="${title}" title="${title}">·</span>`)
    return joint
  }
  function claimLink(a,b,group,partnerStep=0) {
    const x=b.x, mid=(a.y+b.y)/2
    const uncertain=group.some(l=>l.claim.status!=="verified")
    const caption=claimCaption(group)
    const labelX=partnerStep?x-Math.sign(x-a.x)*partnerStep/2:x
    const lane=a.y+(narrow?92:72)
    const d=partnerStep?(Math.abs(x-a.x)===partnerStep?`M${a.x} ${a.y}H${x}`:
      `M${a.x} ${a.y}V${lane}H${labelX}V${mid}H${x}`):
      `M${a.x} ${a.y}C${a.x} ${mid} ${x} ${a.y} ${x} ${mid}V${b.y}`
    line(a,b,d,uncertain,partnerStep?null:`M${a.x} ${a.y}C${a.x} ${mid} ${x} ${mid} ${x} ${b.y}`)
    mark(labelX,mid,a.row,`<button class="link-label" style="${at(labelX,mid)}" data-why="${b.id}" data-why-from="${a.id}">${caption}</button>`,b.row)
  }

  let roots,source
  if(focus) {
    source=personAt(state.id,0,base,null,true)
    roots=[source]
    let i=0
    const step=narrow?340:448
    for(const [id,group] of focus.partners) {
      const dx=(i%2?-1:1)*(1+Math.floor(i/2))*step
      i++
      claimLink(source,personAt(id,dx,base),group,step)
    }
  } else {
    roots=family.parents.map((id,i)=>personAt(id,
      family.parents.length===1?0:(i?1:-1)*(guiding?gap:narrow?114:256),base,null,true))
    source=couple(roots,family,true)
  }
  if(children.length) {
    const step=Math.max(gap,Math.min(narrow?154:302,(narrow?326:770)/Math.max(1,children.length-1)))
    const fork={id:"siblings",x:0,y:-pitch/2,row:0}
    if(!focus) line(source,fork,`M0 ${-pitch}V${fork.y}`)
    children.forEach((id,i)=>{
      const kid=personAt(id,(i-(children.length-1)/2)*step,0,source)
      if(focus) claimLink(source,kid,focus.children.get(id))
      else line(fork,kid,`M0 ${fork.y}H${kid.x}V0`)
    })
    if(!focus && children.length>1) mark(0,fork.y,0,`<button class="collapse" style="${at(0,fork.y)}" data-toggle="children" aria-expanded="true" title="Kinder ausblenden">${icon("minus",15)}</button>`,base)
  } else if(!focus && family.children.length) {
    const y=narrow?116:92
    mark(0,y,0,`<button class="restore-children" style="${at(0,y)}" data-toggle="children" aria-expanded="false">${icon("plus",15)} ${family.children.length} ${family.children.length===1?"Kind":"Kinder"}</button>`)
  }

  // Alle Zoomstufen vor der ersten Geste vorbereiten. Nur entlang des aktuellen
  // Pfads Zyklen unterbinden. Mehrere Elternrollen bleiben einzeln prüfbar.
  let count=0
  function extend(previous,row,direction) {
    for(;previous.length;row+=direction) {
      const groups=[]
      for(const child of previous) {
        const claims=research?.kin.get(child.id)[direction>0?"parents":"children"]
        const ids=claims?[...claims.keys()]:parentsOf(child.id)
        const path=new Set()
        for(let n=child;n;n=n.child) path.add(n.id)
        const relatives=ids.filter(id=>!path.has(id))
        if(!relatives.length) continue
        if(count+relatives.length>treeLimit) {truncated=true;continue}
        count+=relatives.length
        groups.push({child,claims,relatives})
      }
      // Benachbarte Gruppen symmetrisch auseinanderziehen, ohne die bereits
      // gesetzten Kinder oder den anderen Familienzweig neu zu positionieren.
      const blocks=[]
      let cursor=0
      for(const group of groups) {
        const width=gap*group.relatives.length
        group.mid=cursor+width/2
        cursor+=width
        blocks.push({offset:group.child.x-group.mid,size:1})
        while(blocks.length>1 && blocks.at(-2).offset>blocks.at(-1).offset) {
          const b=blocks.pop(),a=blocks.at(-1)
          a.offset=(a.offset*a.size+b.offset*b.size)/(a.size+b.size)
          a.size+=b.size
        }
      }
      let i=0
      for(const block of blocks) for(let j=0;j<block.size;j++) {
        const {mid,child,claims,relatives}=groups[i++]
        const pair=relatives.map((id,k)=>personAt(id,mid+block.offset+(k-(relatives.length-1)/2)*gap,row,child))
        if(claims) {
          for(const p of pair) claimLink(child,p,claims.get(p.id))
        } else {
          const branch=parentFamily(child.id), joint=couple(pair,branch)
          line(joint,child,`M${joint.x} ${joint.y}V${joint.y+pitch/2}H${child.x}V${child.y}`)
          if(relatives.some(id=>parentsOf(id).length)) {
            const y=joint.y-(pair.length===1?(narrow?86:68):(narrow?40:43))
            mark(joint.x,y,row,`<button data-family="${familyKey(branch)}" class="expand" style="${at(joint.x,y)}" title="Vorfahren von ${html(people[child.id].name)} anzeigen">${icon("plus",16)}</button>`)
          }
        }
      }
      previous=layers.get(row)||[]
    }
  }
  if(focus || state.parents) extend(roots,base+1,1)
  if(focus && children.length) extend(layers.get(0),-1,-1)
  const directTop=Math.max(...layers.keys()),directBottom=Math.min(...layers.keys())

  // Ein seitlicher Zweig kann über Geschwister oder Partner weiter reichen.
  // Nur die kürzesten Anschlusswege zu fehlenden Generationen ergänzen.
  // So bleiben z.B. große Geschwisterreihen in der Nahansicht übersichtlich.
  if(focus) {
    const reached=new Map()
    for(const group of layers.values()) for(const node of group) reached.set(node.id,node)
    let low=source,high=source
    for(const current of reached.values()) {
      if(current.row<low.row) low=current
      if(current.row>high.row) high=current
      const kin=research.kin.get(current.id)
      for(const [links,step] of [[kin.parents,1],[kin.children,-1],[kin.partners,0]]) {
        for(const [id,group] of links) {
          if(!reached.has(id)) reached.set(id,{id,row:current.row+step,via:current,group})
        }
      }
    }
    for(const end of [low,high]) {
      if(layers.has(end.row)) continue
      const path=[]
      for(let n=end;n.via && !n.placed;n=n.via) path.push(n)
      for(const n of path.reverse()) {
        if(++count>treeLimit) {truncated=true;break}
        const a=n.via.placed||n.via
        const partner=n.row===a.row?(narrow?340:448):0
        const step=partner||gap, peers=layers.get(n.row)||[]
        let x=a.x
        for(let i=1;peers.some(p=>Math.abs(p.x-x)<step);i++)
          x=a.x+(i%2?1:-1)*Math.ceil(i/2)*step
        n.placed=personAt(n.id,x,n.row)
        claimLink(a,n.placed,n.group,partner)
      }
    }
  }

  const bottom=Math.min(...layers.keys()),origin=-bottom*pitch
  const rows=Array.from({length:layers.size},(_,i)=>layers.get(i+bottom))
  for(const item of items) {
    item.row-=bottom
    if(item.other!=null) item.other-=bottom
    if(item.id) item.children=focus?[...research.kin.get(item.id).children.keys()]:childrenOf(item.id)
  }
  const padX=narrow?88:148, padY=narrow?104:82
  const bounds=[]
  let left=Infinity,right=-Infinity,top=Infinity,foot=-Infinity
  function include(row) {
    for(const n of rows[row]) {
      left=Math.min(left,n.x-padX)
      right=Math.max(right,n.x+padX)
      top=Math.min(top,n.y-padY)
      foot=Math.max(foot,n.y+padY)
    }
    if(!focus && !children.length && family.children.length) foot=Math.max(foot,narrow?140:116)
  }
  // Erst die direkten Linien einpassen, dann die seitlichen Wege.
  // Sonst erscheinen entfernte Vorfahren vor dem verbindenden Enkelkind.
  let first=-bottom
  for(let size=1;size<=rows.length;size++) {
    const upper=first+size-1
    const expandDown=upper+bottom>directTop && first+bottom>directBottom
    if(upper>=rows.length || expandDown) include(--first)
    else include(upper)
    if(size>=Math.min(3,rows.length)) bounds.push({
      count:size,x:(left+right)/2,y:(top+foot)/2,w:right-left,h:foot-top
    })
  }
  return {rows,items,lines,pitch,origin,bounds,truncated,drawn:new Map(),level:0}
}

function treeControls() {
  const {bounds}=treeScene
  if(bounds.length<2) return ""
  return `<div class="control tree-levels">
    <span>${icon("layers",17)} Generationen</span>
    <div class="generation-wheel" role="group" aria-label="Generationen wählen" title="Seitlich wischen oder eine Zahl antippen">
      ${bounds.map(({count},i)=>`<button data-level="${i}" aria-label="${count} Generationen einpassen">${count}</button>`).join("")}
    </div></div>`
}
function showGeneration(wheel,position) {
  if(!wheel) return
  const active=Math.round(position)
  if(wheel.dataset.position===String(position)) return
  const focused=wheel.contains(document.activeElement)
  wheel.dataset.position=position
  wheel.style.setProperty("--tick",(-position*42)+"px")
  for(const btn of wheel.children) {
    const d=Number(btn.dataset.level)-position, distance=Math.abs(d)
    const current=Number(btn.dataset.level)===active
    btn.tabIndex=current?0:-1
    btn.setAttribute("aria-pressed",String(current))
    btn.hidden=distance>2.65
    if(btn.hidden) continue
    btn.style.transform=`translateX(${d*42}px) rotateY(${d*23}deg) scale(${1-distance*.095})`
    btn.style.opacity=Math.max(.15,1-distance*.31)
  }
  if(focused && !wheel.classList.contains("turning")) wheel.children[active].focus({preventScroll:true})
}
function bindGenerationWheel() {
  const controls=$("#controls")
  let drag=null
  controls.addEventListener("pointerdown",e=>{
    const wheel=e.target.closest(".generation-wheel")
    if(!wheel || e.button!==0 || !e.isPrimary) return
    cancelAnimationFrame(treeScene.flight)
    if(timer) pause()
    drag={wheel,id:e.pointerId,x:e.clientX,level:treeScene.level}
    e.target.setPointerCapture(e.pointerId)
  })
  controls.addEventListener("pointermove",e=>{
    if(e.pointerId!==drag?.id || !drag.wheel.isConnected) return
    const dx=e.clientX-drag.x
    if(!drag.moved && Math.abs(dx)<5) return
    if(!drag.moved) drag.wheel.setPointerCapture(e.pointerId)
    drag.moved=true
    const level=Math.max(0,Math.min(treeScene.bounds.length-1,drag.level-dx/42))
    drag.wheel.classList.add("turning")
    showGeneration(drag.wheel,level)
    Object.assign(state,levelPosition(level),{treeAnchor:null})
    queueTreeFrame()
  })
  function end(e) {
    if(e.pointerId!==drag?.id) return
    const {wheel,moved,level}=drag
    drag=null
    if(!moved || !wheel.isConnected) return
    wheel.classList.remove("turning")
    fitTreeLevel(e.type==="pointercancel"?level:Math.round(Number(wheel.dataset.position)))
  }
  for(const event of ["pointerup","pointercancel"]) controls.addEventListener(event,end)
  function step(wheel,level) {
    const index=Math.max(0,Math.min(wheel.children.length-1,level))
    if(timer) pause()
    fitTreeLevel(index)
  }
  controls.addEventListener("keydown",e=>{
    const wheel=e.target.closest(".generation-wheel")
    if(!wheel) return
    const i=treeScene.targetLevel??treeScene.level
    const level={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:wheel.children.length-1}[e.key]
    if(level==null) return
    e.preventDefault()
    e.stopPropagation()
    step(wheel,level)
  })
  controls.addEventListener("wheel",e=>{
    const wheel=e.target.closest(".generation-wheel")
    if(!wheel || !(e.deltaX || e.deltaY)) return
    e.preventDefault()
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
    step(wheel,(treeScene.targetLevel??treeScene.level)+Math.sign(delta))
  },{passive:false})
}
function treeCamera() {
  const view=$("#view"), w=view.clientWidth,h=view.clientHeight
  const {bounds}=treeScene
  const fit=b=>Math.min(Math.max(1,w-16)/b.w,Math.max(1,h-12)/b.h,1.22)
  const unit=Math.max(Math.min(.56,Math.max(1,h-12)/bounds[0].h),fit(bounds[0]))
  const stops=[]
  let level=0
  for(const b of bounds) {
    const previous=stops.at(-1),zoom=fit(b)/unit
    // Auch bei unveränderter Breite braucht jede Reihe einen eigenen Zoomwert.
    const stop=previous==null?zoom:Math.min(zoom,previous*(b.count-1)/b.count)
    if(previous!=null && state.zoom<=Math.sqrt(previous*stop)) level=stops.length
    stops.push(stop)
  }
  const min=Math.min(.3,stops.at(-1)*.9),max=3.5
  const minY=Math.min(.31,(h-12)/bounds.at(-1).h)
  const scale=unit*state.zoom,scaleY=Math.max(scale,minY)
  return {w,h,unit,min,max,scale,scaleY,minY,level,stops}
}
function treeCard(n,detail) {
  if(n.markup) return n.markup
  if(detail==="full") return nodeCard(n.id,n.x,n.y,n.large,n.row===0)
  const p=people[n.id], label=`${p.name} · ${years(p)}`
  return `<button class="node miniature ${n.id===state.id?"selected":""}" data-person="${n.id}" aria-pressed="${n.id===state.id}" title="${label}" aria-label="${label}" style="${at(n.x,n.y)}"><b>${p.name}</b></button>`
}

// Keine DOM-Arbeit an unveränderten Karten. Der Rand hält das unmittelbar
// benachbarte Stück bereit. Für lange Linien zählt das gesamte Rechteck.
function drawTree(el) {
  const scene=treeScene
  const camera=treeCamera()
  const {level,min,max}=camera
  const {count}=scene.bounds[level]
  const svg=el.previousElementSibling.firstElementChild
  scene.curved=treeOptions.globe && count>=4
  drawTreeLayers(scene,el,svg,count,camera)
  scene.level=level
  el.dataset.generations=count
  const counter=$("#tree-count")
  if(counter && counter.dataset.count!==String(count)) {
    counter.dataset.count=count
    counter.textContent=count+" Generation"+(count===1?"":"en")
  }
  showGeneration($(".generation-wheel:not(.turning)"),level)
  $("#scale").textContent=(state.zoom<.01?"< 1":Math.round(state.zoom*100))+" %"
  $('[data-action="less"]').disabled=state.zoom<=min
  $('[data-action="more"]').disabled=state.zoom>=max
  if(guideActive) showTreeTools()
}
function drawTreeLayers(scene,el,svg,count,camera) {
  const {w,h,scale,scaleY}=camera
  const {rows,items,lines,pitch,drawn,bounds,origin,curved}=scene
  const cx=bounds[0].x-state.x, cy=bounds[0].y-state.y
  const project=curved && curvedTree(cx,cy,camera)
  const swap=el.classList.contains("spherical")!==curved
  el.classList.toggle("spherical",curved)
  let first=Math.max(0,Math.min(rows.length-count,Math.round((origin-cy)/pitch-(count-1)/2)))
  if(state.treeAnchor!=null) {
    const anchor=Math.min(state.treeAnchor,rows.length-1)
    first=Math.max(anchor-count+1,Math.min(first,anchor))
  }
  const inRange=n=>n.row>=first && n.row<first+count
  const dx=(w/2*(curved?1.26:1)+64)/scale, dy=(h/2*(curved?1.54:1)+64)/scaleY
  const cardScale=count<=3 ? .48 : .55
  const detail=scale<.23?"dots":scale<cardScale?"names":"full"
  const oldDetail=el.dataset.detail
  const visible=new Set()
  const shown=new Set()
  for(let i=first;i<first+count;i++) for(const n of rows[i]) shown.add(n.id)
  for(const l of lines) {
    const {a,b}=l
    if(!inRange(a)||!inRange(b)) continue
    if(Math.min(a.x,b.x)>cx+dx || Math.max(a.x,b.x)<cx-dx ||
       Math.min(a.y,b.y)>cy+dy || Math.max(a.y,b.y)<cy-dy) continue
    visible.add(l)
  }
  for(const n of items) {
    if(!inRange(n) || (n.other!=null && (n.other<first || n.other>=first+count))) continue
    if(Math.abs(n.x-cx)>dx+150 || Math.abs(n.y-cy)>dy+100) continue
    if(n.markup && detail!=="full") continue
    visible.add(n)
  }
  let changed=false
  for(const [item,element] of drawn) {
    const changePath=item.path && (swap || item.compactPath && (oldDetail==="full")!==(detail==="full"))
    if(visible.has(item) && (!item.id || oldDetail===detail) && !changePath) continue
    element.remove()
    drawn.delete(item)
    changed=true
  }
  for(const item of visible) {
    if(drawn.has(item)) continue
    if(item.path) {
      const path=detail==="full"?item.path:item.compactPath||item.path
      svg.insertAdjacentHTML("beforeend",`<g>${edge(item.a.id,item.b.id,path,item.uncertain)}</g>`)
      drawn.set(item,svg.lastElementChild)
    } else {
      el.insertAdjacentHTML("beforeend",`<div class="tree-item">${treeCard(item,detail)}</div>`)
      drawn.set(item,el.lastElementChild)
    }
    changed=true
  }
  for(const [item,element] of drawn) {
    if(item.id && item.children.length && detail!=="dots" && !guideActive) {
      const branch=item.children.some(id=>!shown.has(id))
      if(branch!==!!element.lastElementChild.dataset.branch) {
        if(!branch) element.lastElementChild.remove()
        else {
          const n=item.children.length
          const label=`${people[item.id].name} · ${n} ${n===1?"Kind":"Kinder"} anzeigen`
          element.insertAdjacentHTML("beforeend",`<button data-branch="${item.id}" class="tree-branch" style="${at(item.x,item.y)}" title="${label}" aria-label="${label}">${icon("tree",16)}${n} ${n===1?"Kind":"Kinder"} ${icon("down",14)}</button>`)
        }
      }
    }
    if(project) bendTreeItem(element,item,project,detail)
    else if(swap && !item.path) element.style.transform=""
  }
  if(changed) {
    scene.adjacency=null
    if(state.tracking) highlightTime(currentChapter())
  }
  el.dataset.detail=detail
  el.style.transform=`scale(${scale},${scaleY}) translate(${-cx}px,${-cy}px)`
  svg.setAttribute("transform",`scale(${scale} ${scaleY}) translate(${-cx} ${-cy})`)
  svg.ownerSVGElement.toggleAttribute("data-compact",detail!=="full")
  el.style.setProperty("--tree-ratio",scale/scaleY)
  el.style.setProperty("--dot",Math.min(phone.matches?110:168,Math.max(96,7/scale))+"px")
}

function levelPosition(level) {
  const {stops}=treeCamera()
  const {bounds}=treeScene,base=bounds[0]
  const i=Math.floor(level), j=Math.ceil(level), t=level-i
  return {
    x:base.x-bounds[i].x*(1-t)-bounds[j].x*t,
    y:base.y-bounds[i].y*(1-t)-bounds[j].y*t,
    zoom:stops[i]*(stops[j]/stops[i])**t
  }
}
function fitTreeLevel(level,reset=false) {
  state.treeAnchor=null
  const start={x:state.x,y:state.y,zoom:state.zoom}
  const target=reset?{x:0,y:0,zoom:1}:levelPosition(level)
  cancelAnimationFrame(treeScene.flight)
  treeScene.targetLevel=level
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) {
    Object.assign(state,target)
    return positionDiagram()
  }
  const begin=performance.now()
  function step(now) {
    const progress=Math.min(1,Math.max(0,now-begin)/280)
    const t=progress*(2-progress)
    state.zoom=start.zoom*(target.zoom/start.zoom)**t
    state.x=start.x+(target.x-start.x)*t
    state.y=start.y+(target.y-start.y)*t
    if(progress<1) treeScene.flight=requestAnimationFrame(step)
    else Object.assign(state,target)
    positionDiagram()
  }
  treeScene.flight=requestAnimationFrame(step)
}
function moveTree(factor,fromX=0,fromY=0,toX=fromX,toY=fromY) {
  cancelAnimationFrame(treeScene.flight)
  treeScene.targetLevel=null
  const {unit,scale,scaleY,minY,min,max,h,w}=treeCamera()
  const {bounds,origin,pitch,rows}=treeScene
  const base=bounds[0]
  const row=Math.round((origin+state.y-base.y-fromY/scaleY)/pitch)
  state.treeAnchor=factor>1?Math.max(0,Math.min(rows.length-1,row)):null
  state.zoom=Math.max(min,Math.min(max,state.zoom*factor))
  const next=unit*state.zoom,nextY=Math.max(next,minY)
  state.x+=toX/next-fromX/scale
  state.y+=toY/nextY-fromY/scaleY
  const clamp=(value,center,extent)=>Math.max(center-extent,Math.min(center+extent,value))
  // Beim Herauszoomen rücken die neu sichtbaren Reihen ins Bild, unabhängig
  // davon, ob sie oberhalb oder unterhalb der Ausgangsfamilie liegen.
  const fitting=factor<1 && state.zoom<1
  const range=fitting?bounds[treeCamera().level]:bounds.at(-1)
  const spanX=Math.max(0,range.w-(fitting?(w-16)/next:0))
  const spanY=Math.max(0,range.h-(fitting?(h-12)/nextY:0))
  state.x=clamp(state.x,base.x-range.x,spanX/2)
  state.y=clamp(state.y,base.y-range.y,spanY/2)
  queueTreeFrame()
}
let treeFrame=0
function queueTreeFrame() {
  if(treeFrame) return
  treeFrame=requestAnimationFrame(()=>{
    treeFrame=0
    if(treeScene) positionDiagram()
  })
}

// Ein gemeinsames Koordinatensystem für Mausrad, Trackpad und zwei Finger.
// Eine Berührung wird erst nach Bewegung zum Ziehen. So bleiben auch die
// Schaltflächen innerhalb der Karten antippbar.
function bindTreeGestures() {
  const view=$("#view")
  const points=new Map()
  let dragging=false,origin,previous,handledTap=null
  function measure() {
    const [a,b=a]=points.values()
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)}
  }
  function point(e) {
    const box=view.getBoundingClientRect()
    return {x:e.clientX-box.left-box.width/2,y:e.clientY-box.top-box.height/2}
  }
  function capture() {
    dragging=true
    for(const id of points.keys()) view.setPointerCapture(id)
  }
  view.addEventListener("pointerdown",e=>{
    handledTap=null
    if(!treeScene || e.button!==0 || points.size>=2 || e.target.closest(".tree-add")) return
    cancelAnimationFrame(treeScene.flight)
    if(timer) pause()
    points.set(e.pointerId,point(e))
    previous=origin=measure()
    if(points.size===2) capture()
    else e.target.setPointerCapture(e.pointerId)
  })
  view.addEventListener("pointermove",e=>{
    if(!points.has(e.pointerId)) return
    points.set(e.pointerId,point(e))
    const next=measure()
    if(!dragging && Math.hypot(next.x-origin.x,next.y-origin.y)<5) return
    if(!dragging) capture()
    const factor=previous.distance>1 && next.distance>1?next.distance/previous.distance:1
    moveTree(factor,previous.x,previous.y,next.x,next.y)
    previous=next
  })
  function end(e) {
    if(!points.delete(e.pointerId)) return
    // Nach einer Ziehgeste erzeugt der Browser beim nächsten Tippen nicht
    // immer ein click. Nur eine einzelne, unbewegte Berührung auswählen.
    const node=e.target.closest(".node")
    if(guideActive && !research && node && e.type==="pointerup" && !dragging &&
      e.pointerType==="touch" && !points.size) {
      handledTap=e.pointerId
      node.click()
    }
    if(points.size) previous=measure()
    else dragging=false
  }
  for(const name of ["pointercancel","pointerup"]) view.addEventListener(name,end)
  view.addEventListener("lostpointercapture",e=>{
    if(e.target===view) end(e)
  })
  view.addEventListener("click",e=>{
    if((dragging && e.detail) || (handledTap!=null && e.pointerId===handledTap)) e.stopPropagation()
  },true)
  view.addEventListener("dragstart",e=>{if(treeScene) e.preventDefault()})
  view.addEventListener("wheel",e=>{
    if(!treeScene || !e.deltaY) return
    e.preventDefault()
    const {x,y}=point(e)
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?view.clientHeight:1)
    moveTree(Math.exp(-Math.max(-1,Math.min(1,delta*(e.ctrlKey ? .009 : .0025)))),x,y)
  },{passive:false})
  document.addEventListener("keydown",e=>{
    if(!treeScene || modal.open || e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input,select,textarea")) return
    if(e.key==="+" || e.key==="=") moveTree(1.25)
    else if(e.key==="-") moveTree(.8)
    else if(e.key==="0") fitTreeLevel(0,true)
    else if(e.key.startsWith("Arrow") && !e.target.closest("#time")) {
      moveTree(1,0,0,e.key==="ArrowLeft"?100:e.key==="ArrowRight"?-100:0,
        e.key==="ArrowUp"?100:e.key==="ArrowDown"?-100:0)
    }
    else return
    e.preventDefault()
  })
  return ()=>{
    points.clear()
    dragging=false
    if(treeScene) cancelAnimationFrame(treeScene.flight)
    cancelAnimationFrame(treeFrame)
    treeFrame=0
    treeScene=null
  }
}
