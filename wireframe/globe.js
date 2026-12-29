// Die Bildmitte ist der Scheitelpunkt. Beim Schieben durchlaufen alle
// Generationen dieselbe Wölbung. Auch jenseits des Randes bleibt die
// Abbildung monoton, damit keine entfernte Karte wieder ins Bild springt.
function curvedTree(cx,cy,{w,h,scale,scaleY}) {
  const rx=Math.max(1,w/2)/scale,ry=Math.max(1,h/2)/scaleY
  return (x,y)=>{
    const u=Math.max(-1.15,Math.min(1.15,(x-cx)/rx))
    const v=Math.max(-1,Math.min(1,(y-cy)/ry))
    const side=u*u
    return {
      x:cx+(x-cx)*(1+.09*v-.075*side),
      y:cy+(y-cy)*(.865+.045*v)+ry*.15*side*(1-.64*v),
      depth:1+.105*v-.175*side,
      angle:4*u
    }
  }
}

function bendTreeItem(element,item,project,detail) {
  if(!item.path) {
    const {x,y,depth,angle}=project(item.x,item.y)
    const rotation=detail==="dots"?0:angle
    element.style.transform=`translate(${x}px,${y}px) rotate(${rotation}deg) scale(${depth}) translate(${-item.x}px,${-item.y}px)`
    return
  }
  // Den Originalpfad in Weltkoordinaten nur einmal je Detailgrad abtasten.
  // Grundlinie und hervorgehobene Spur erhalten dieselbe projizierte Kurve.
  const key=detail==="full"?"points":"compactPoints"
  if(!item[key]) {
    // Außerhalb des Dokuments messen, damit ein neuer Pfad keine
    // Layoutberechnung für alle zuvor verschobenen Karten auslöst.
    const path=element.firstElementChild.cloneNode(),length=path.getTotalLength()
    const steps=Math.max(4,Math.min(detail==="full"?32:10,Math.ceil(length/32)))
    item[key]=Array.from({length:steps+1},(_,i)=>path.getPointAtLength(length*i/steps))
  }
  let d="M"
  for(const point of item[key]) {
    const p=project(point.x,point.y)
    d+=p.x.toFixed(2)+" "+p.y.toFixed(2)+" "
  }
  for(const path of element.children) path.setAttribute("d",d)
}
