// Einheitliches 24 × 24 Raster, ohne externe Icon-Schrift.
const symbols = {
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M2.5 12h19M4.6 6.1Q12 9 19.4 6.1M4.6 17.9Q12 15 19.4 17.9"/>',
  photo:'<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><circle cx="8" cy="9" r="1.7"/><path d="m3.5 18 5-5 3.2 3.2 5.3-6 4.5 5.2"/>',
  split:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M13 4v16"/>',
  tree:'<rect x="9" y="3" width="6" height="5" rx="1"/><path d="M12 8v4M5 16v-4h14v4"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/>',
  net:'<circle cx="12" cy="12" r="3.3"/><circle cx="5" cy="4" r="2.2"/><circle cx="20" cy="6" r="2.2"/><circle cx="4" cy="18" r="2.2"/><circle cx="18" cy="20" r="2.2"/><path d="m6.5 5.7 3.2 3.8m5 0 3.4-2.4m-3.9 7.7 2.5 3.4M6 16.7l3.2-2.6"/>',
  lines:'<path d="M3 5h4m4 0h9M3 12h10m4 0h4M3 19h2m4 0h12"/><circle cx="9" cy="5" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="7" cy="19" r="2"/>',
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  fan:'<path d="M1 15a11 11 0 0 1 22 0l-9 4a2.5 2.5 0 0 0-4 0ZM12 4v13M4 8l7 10M20 8l-7 10M5.5 16.9a6.5 6.5 0 0 1 13 0"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  book:'<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v15"/>',
  file:'<path d="M5 2h10l4 4v16H5ZM14 2v5h5M9 12h6m-6 4h6"/>',
  star:'<path d="m12 2 3.1 6.5 7.1 1-5.2 5 1.3 7-6.3-3.3-6.3 3.3 1.3-7-5.2-5 7.1-1Z"/>',
  rings:'<circle cx="8" cy="13" r="6.5"/><circle cx="16" cy="13" r="6.5"/>',
  cross:'<path d="M12 2v20M5 8h14" stroke-width="2.4"/>',
  home:'<path d="M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7"/>',
  drop:'<path d="M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2Z"/>',
  plus:'<path d="M5 12h14M12 5v14"/>', minus:'<path d="M5 12h14"/>',
  close:'<path d="M5 5l14 14m0-14L5 19"/>',
  right:'<path d="m9 6 6 6-6 6"/>', down:'<path d="m6 9 6 6 6-6"/>',
  back:'<path d="M3 12h18M10 5l-7 7 7 7"/>',
  radar:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/><path d="M12 12 19 5"/>',
  fold:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M16 4v16m-7-11 3 3-3 3"/>',
  target:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  fit:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5" stroke-width="2"/>',
  play:'<path d="m7 4 13 8-13 8Z" fill="currentColor"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M4 21a8 7 0 0 1 16 0Z"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  layers:'<path d="M2 7 12 2l10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.5"/>'
}
function icon(name, size=20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]}</svg>`
}

// Blätter des Signets und der Porträtumrahmung
function crest() {
  const branch = '<path d="M25 42Q26 26 10 21Q19 22 23 27L18 14Q23 19 25 25V42M25 34Q14 27 6 32Q16 30 25 39"/>'
  const leaves = [[22,13,-30],[15,17,-50],[9,20,-72],[6,27,-102],[13,28,-65],[12,37,-120],[18,10,-54],[8,13,-55],[4,24,-47],[16,23,-25]]
  const half = branch + leaves.map(([x,y,a])=>`<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0Q-5-3 0-8Q4-3 0 0"/>`).join("")
  return `<svg viewBox="0 0 50 48" width="46" height="46" fill="currentColor" aria-hidden="true">${half}<g transform="translate(50 0) scale(-1 1)">${half}</g><path d="M25 11Q20 5 25 0Q30 5 25 11M25 13Q23 42 21 42L12 45Q24 43 25 44L38 45L29 42Q27 42 25 13"/></svg>`
}
function laurel() {
  let sprig = '<path d="M2 2Q0 56 48 78" stroke="currentColor" fill="none"/>'
  for(let n=0; n<7; n++) {
    const t=n/7, x=2-4*t+50*t*t, y=2+108*t-32*t*t
    sprig += `<g transform="translate(${x} ${y}) rotate(${-54*t})"><path d="M0 0Q0-8 7-11Q6-4 0 0M0 4Q-7-1-8-8Q-1-6 0 4"/></g>`
  }
  return `<svg viewBox="-8 -14 206 96" width="206" fill="currentColor" aria-hidden="true">${sprig}<g transform="translate(190 0) scale(-1 1)">${sprig}</g></svg>`
}
