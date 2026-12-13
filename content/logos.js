// Project logos as SVG strings (all drawn for a black background).

const zbW = [[30,10],[20,20],[30,20],[40,20],[10,30],[50,30],[0,40],[10,40],[50,40],[60,40],[0,50],[10,50],[50,50],[60,50],[10,60],[50,60],[10,70],[50,70],[20,80],[30,80],[40,80]]
const zbL = [[30,0],[40,40],[30,50],[20,60]]
const zerobots = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 73 93">${zbW.map(([x,y])=>`<rect x="${x}" y="${y}" width="9" height="9" rx="1.5" fill="#F2F4F7"/>`).join('')}${zbL.map(([x,y])=>`<rect x="${x}" y="${y}" width="9" height="9" rx="1.5" fill="#C6FF3D"/>`).join('')}</svg>`

function alphaSvg() {
  const cols = {0:[3,8],1:[1,10],2:[[1,2],[9,10]],9:[[1,2],[9,10]],10:[1,10],11:[3,8]}
  let r = ''
  const ap = (i, j, o = 1, f = '#C6FF3D') => { r += `<rect x="${(7.42*i).toFixed(2)}" y="${(7.42*j).toFixed(2)}" width="6.38" height="6.38" rx="1.15" fill="${f}" opacity="${o}"/>` }
  for (let i = 0; i < 12; i++) {
    const c = cols[i]
    if (!c) { for (const j of [0,1,10,11]) ap(i, j); continue }
    if (typeof c[0] === 'number') { for (let j = c[0]; j <= c[1]; j++) ap(i, j) }
    else for (const [a,b] of c) for (let j = a; j <= b; j++) ap(i, j)
  }
  ;[[5,5],[5,6],[6,5],[6,6]].forEach(([i,j]) => ap(i, j, 1, '#F2F4F7'))
  ;[[6,2,.3],[7,2,.39],[8,2,.47],[6,3,.32],[7,3,.44],[8,3,.52],[9,3,.58],[7,4,.52],[8,4,.61],[9,4,.65],[8,5,.73],[9,5,.75],[9,6,.84]].forEach(([i,j,o]) => ap(i, j, o))
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 93 93">${r}</svg>`
}

const DS = [[1,1,1,'o'],[14,1,1,'o'],[1,2,2,'o'],[13,2,2,'o'],[1,3,1,'o'],[2,3,1,'E39B3B'],[3,3,1,'o'],[12,3,1,'o'],[13,3,1,'E39B3B'],[14,3,1,'o'],[1,4,1,'o'],[2,4,1,'E39B3B'],[3,4,1,'F4A6A0'],[4,4,1,'o'],[11,4,1,'o'],[12,4,1,'F4A6A0'],[13,4,1,'E39B3B'],[14,4,1,'o'],[1,5,1,'o'],[2,5,1,'E39B3B'],[3,5,1,'F4A6A0'],[4,5,1,'E39B3B'],[5,5,6,'o'],[11,5,1,'E39B3B'],[12,5,1,'F4A6A0'],[13,5,1,'E39B3B'],[14,5,1,'o'],[0,6,1,'o'],[1,6,14,'E39B3B'],[15,6,1,'o'],[0,7,1,'o'],[1,7,14,'E39B3B'],[15,7,1,'o'],[0,8,1,'o'],[1,8,1,'E39B3B'],[2,8,2,'FFFFFF'],[4,8,8,'E39B3B'],[12,8,2,'FFFFFF'],[14,8,1,'E39B3B'],[15,8,1,'o'],[0,9,1,'o'],[1,9,2,'E39B3B'],[3,9,1,'1A1406'],[4,9,1,'FFFFFF'],[5,9,6,'E39B3B'],[11,9,1,'FFFFFF'],[12,9,1,'1A1406'],[13,9,2,'E39B3B'],[15,9,1,'o'],[0,10,1,'o'],[1,10,2,'E39B3B'],[3,10,2,'1A1406'],[5,10,1,'E39B3B'],[6,10,4,'FBEBD0'],[10,10,1,'E39B3B'],[11,10,2,'1A1406'],[13,10,2,'E39B3B'],[15,10,1,'o'],[0,11,1,'o'],[1,11,1,'E39B3B'],[2,11,5,'FBEBD0'],[7,11,2,'1A1406'],[9,11,5,'FBEBD0'],[14,11,1,'E39B3B'],[15,11,1,'o'],[1,12,1,'o'],[2,12,5,'FBEBD0'],[7,12,2,'1A1406'],[9,12,5,'FBEBD0'],[14,12,1,'o'],[1,13,1,'o'],[2,13,4,'FBEBD0'],[6,13,1,'o'],[7,13,2,'FBEBD0'],[9,13,1,'o'],[10,13,4,'FBEBD0'],[14,13,1,'o'],[2,14,2,'o'],[4,14,3,'FBEBD0'],[7,14,2,'o'],[9,14,3,'FBEBD0'],[12,14,2,'o'],[4,15,8,'o']]
const dogstarter = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-.5 -.5 17 17" shape-rendering="crispEdges">${DS.map(([x,y,w,c])=>`<rect x="${x}" y="${y}" width="${w}" height="1" fill="#${c==='o'?'FFFFFF':c}"/>`).join('')}</svg>`

const dogscreener = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M8 44 L18 6 L38 26 L62 26 L82 6 L92 44 L92 66 L72 90 L28 90 L8 66 Z" fill="#E39B3B"/><path d="M21 17 L32 28 L19 34 Z M79 17 L68 28 L81 34 Z" fill="#FBEBD0"/><path d="M14 66 L30 58 L42 62 L50 58 L58 62 L70 58 L86 66 L70 86 L30 86 Z" fill="#FBEBD0"/><rect x="11" y="27" width="78" height="30" rx="7" fill="#B8BBC0"/><rect x="14" y="29.5" width="72" height="25" rx="5" fill="#0B0C10"/><rect x="27" y="34" width="5" height="10" rx="1" fill="#EF4444"/><rect x="29" y="31" width="1.2" height="16" fill="#EF4444"/><rect x="66" y="33" width="5" height="9" rx="1" fill="#22C55E"/><rect x="68" y="30" width="1.2" height="15" fill="#22C55E"/><path d="M42 61 L58 61 L50 70 Z" fill="#0A0A0A"/></svg>`

export const logos = { zerobots, alpha: alphaSvg(), dogstarter, dogscreener }

export const brandSvgs = {
  nextjs: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1a11 11 0 1 0 6.1 20.2L8.6 8.9V17H7V7h1.6l10.7 13.6A11 11 0 0 0 12 1zm4.4 6h1.5v8.3l-1.5-1.9V7z"/></svg>',
  vercel: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5 23 21.5H1z"/></svg>',
  claude: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5l1.6 7.2 6.3-3.9-3.9 6.3 7.2 1.6-7.2 1.6 3.9 6.3-6.3-3.9L12 22.5l-1.6-7.2-6.3 3.9 3.9-6.3L.8 11.3 8 9.7 4.1 3.4l6.3 3.9z"/></svg>',
  solidity: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 1 12 7.2H5L8.5 1zM12 7.2l3.5 6.1L19 7.2 15.5 1zM5 7.2l3.5 6.1H15.5L12 7.2zM8.5 23 12 16.8h7L15.5 23zM12 16.8 8.5 10.7 5 16.8 8.5 23zM19 16.8l-3.5-6.1H8.5l3.5 6.1z" opacity=".9"/></svg>',
  doge: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm-.6 4.8c4 0 6.4 2.5 6.4 6.2s-2.4 6.2-6.4 6.2H7.6v-5.3H6v-1.8h1.6V5.8zm.1 2.2h-1.3v3.1h2.6v1.8h-2.6v3.1h1.3c2.6 0 3.8-1.6 3.8-4s-1.2-4-3.8-4z"/></svg>',
  binance: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3 3-3 3-3-3 3-3zm-6 6l3 3-3 3-3-3 3-3zm12 0l3 3-3 3-3-3 3-3zm-6 6l3 3-3 3-3-3 3-3zm0-5.2L14.2 11 12 13.2 9.8 11 12 8.8z"/></svg>',
  zalo: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 5.9 2 10.7c0 2.7 1.4 5.1 3.6 6.7-.1 1.2-.6 2.6-1.6 3.6 2 0 3.7-.8 4.8-1.6 1 .3 2.1.4 3.2.4 5.5 0 10-3.9 10-8.7S17.5 2 12 2zm-4.6 11.4H5.2l2.2-3H5.4v-1h3.3l-2.2 3h2v1zm3.6 0h-1v-.4c-.3.3-.7.5-1.1.5-.9 0-1.6-.8-1.6-1.7s.7-1.7 1.6-1.7c.4 0 .8.2 1.1.5V10h1v3.4zm1.6 0h-1V8.8h1v4.6zm2.4.1c-.9 0-1.7-.8-1.7-1.8s.8-1.7 1.7-1.7 1.7.8 1.7 1.7-.8 1.8-1.7 1.8zm-5-2.6c-.5 0-.8.4-.8.8s.3.8.8.8.8-.4.8-.8-.4-.8-.8-.8zm5 0c-.5 0-.8.4-.8.8s.3.8.8.8.8-.4.8-.8-.4-.8-.8-.8z"/></svg>',
}
