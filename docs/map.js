import {scenery} from './scenery.js'
import {landmarks} from './landmarks.js'
export const projection = new DOMMatrix([.88,.32,-.48,.65,0,0])
export const isoBounds = [-500,-42,1816,977]
// Coordinates follow the old plan. Vertical spacing leaves room for labels.
const Y = y => y * 1.28
export const bounds = [-250, -152, 1685, 827]
export function draw(svg, plots) {
  let seed = 115
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  // Phase 5: two cross streets and two internal links to the east perimeter road.
  const phase5Roads = `M1055 132H1255 M1094 -96V132 M1094 -51H1255 M1171 -51V132 M1255 -96V177`
  const roads = `M-115 396L-48 289L177 58H495 M179 58V394 M265 58V394 M349 58V386
    M426 58V446H880 M426 275H884 M-48 289H53Q94 289 94 248V142
    M-175 396H245L403 381H1400 M-245 452Q-210 396 -175 396 M-228 430L-150 472L-102 526
    M-70 396V462 M-2 396V462 M54 396V462 M105 396V462 M425 446Q445 450 445 493
    M880 533V177 M1020 177V513 M1138 512V177 M1255 177V511 M1366 508V179H1425
    ${phase5Roads} M1255 381H1427`
  const blocks = [
    'M-170 334L-109 243L137 11V54L-57 284L-89 334Z','M-20 277L84 170V238Q84 277 51 277Z',
    'M104 150L168 84V380H-89L-40 302H58Q104 302 104 260Z',
    'M-181 342H-94L-121 380H-181Z',
    'M-178 412H411V450L376 445L132 503L-113 487L-178 452Z',
    'M439 398H868V431H439Z','M453 458H865V495H453Z',
    'M437 318H818V288H868V366H437Z','M824 185H868V260H824Z',
    'M438 72H497V262H438Z','M1104 -96H1245V-61H1104Z',
    'M1055 -96H1084V122H1055Z','M1104 -41H1161V122H1104Z',
    'M1181 -41H1245V122H1181Z','M1055 142H1245V166H1055Z'
  ]
  for (const [x,w,y] of [[190,64,379],[276,62,376],[360,55,368]]) blocks.push(`M${x} 72h${w}V${y}H${x}Z`)
  for (const [x,w] of [[894,113],[1033,92],[1151,91],[1268,86],[1378,42]]) {
    blocks.push(`M${x} 184h${w}V362H${x}Z`,`M${x} 402h${w}V496H${x}Z`)
  }

  const objects = []
  const inverse = projection.inverse().toString()
  function tree(x,y,r){
    const type=random()<.39?'fir':'tree'
    const color=['#89c34f','#a4cd4b','#63b973','#b8d450'][Math.floor(random()*4)]
    objects.push({x,y:Y(y),markup:`<use href="#${type}" color="${color}" transform="scale(${r})"/>`})
  }
  for(const [x,y,w,h] of [[-42,54,88,77],[173,-12,112,42],[470,-29,99,52],[562,120,40,101],[685,205,100,35],[782,62,123,65],[951,64,42,63],[125,557,163,38],[583,558,177,41],[1311,0,44,138],[710,-75,123,36],[1210,580,245,56],[-261,285,55,102],[1502,297,37,237],[377,544,61,35]]){
    for(let i=0;i<65;i++){
      const a=random()*Math.PI*2,d=Math.sqrt(random())
      tree(x+w*d*Math.cos(a),y+h*d*Math.sin(a),.55+random()*1.1)
    }
  }
  for(let x=-119;x<1385;x+=19){
    if([-70,-2,54,105,179,265,349,426,880,1020,1138,1255,1366].every(v=>Math.abs(v-x)>10))
      tree(x, x<245?405:x<403?405-(x-245)*.095:390,.42+random()*.31)
  }
  const yards=[]
  for(const p of plots){
    const {x,y}=p
    const tint=['#c9e496','#d8eaa3','#badd94','#cde694'][Math.floor(random()*4)]
    yards.push(`<g data-yard="${p.id}" transform="translate(${x} ${Y(y)})"><rect data-id="${p.id}" class="lot" x="-10.8" y="-13" width="21.6" height="27" rx="1.4" fill="${tint}"/>
      <path d="M-10 13v-25h20" stroke="#7eb768" stroke-width="1.2" fill="none"/>
      <path d="M-9 13v-24h19" stroke="#f0f5b3" stroke-width=".7" fill="none"/>
      <path d="M0 2v12" stroke="#fff4d6" stroke-width="3.8"/>
      <path d="M-9 12h6M3 12h7" stroke="#87bd60" stroke-width="2"/></g>`)
    tree(x+(random()<.5?-8:8),y-2,.41+random()*.28)
    if(random()<.56)tree(x+8,y+8,.32)
    const roof=['#ee8450','#df6945','#f4a350','#57879a','#487282','#cd6045'][Math.floor(random()*6)]
    objects.push({x,y:Y(y),markup:`<use href="#${p.number%3===0?"cottage":"villa"}" color="${roof}" data-id="${p.id}" class="building"/>`})
  }
  objects.sort((a,b)=>(a.y-b.y)*.65+(a.x-b.x)*.32)
  const ground=blocks.join(' ')
  svg.innerHTML=`
  <defs>${scenery}
    <path id="streets" d="${roads}"/>
    <path id="districts" d="${ground}"/>
  </defs>
  <g id="world">
  <g class="land" pointer-events="none">
    <rect x="-3800" y="-3800" width="9000" height="9000" fill="url(#grass)"/>
    <g transform="scale(1 1.28)" stroke-linejoin="round" stroke-linecap="round">
      <use href="#districts" fill="url(#field)" stroke="#8ec573" stroke-width="3"/>
      <use href="#streets" stroke="#85ae72" stroke-width="16" fill="none"/>
      <use href="#streets" stroke="#fff2d9" stroke-width="15" fill="none"/>
      <use href="#streets" stroke="#a1aaa7" stroke-width="10" fill="none"/>
      <path d="M-175 396H245L403 381H1400 M880 533V177" fill="none" stroke="#fffdf0" stroke-width="1.1" stroke-dasharray="7 6"/>
    </g>
    ${yards.join('')}
    <g fill="#497654" font-size="13" font-weight="700" text-anchor="middle" letter-spacing="2">
      <text x="300" y="44">1 ЧЕРГА</text>
      <text x="585" y="382">3 ЧЕРГА</text><text x="761" y="382">4 ЧЕРГА</text>
      <text x="944" y="176">5 ЧЕРГА</text><text x="1326" y="199">6 ЧЕРГА</text>
    </g>
  </g>
  <g class="models" transform="${inverse}">
    ${objects.map(o=>{
      const pt=projection.transformPoint(o)
      return `<g transform="translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})">${o.markup}</g>`
    }).join('')}
  </g>
  ${landmarks()}
  ${plots.map(p=>`<g data-id="${p.id}" class="plot" transform="translate(${p.x} ${Y(p.y)})">
    <title>Ділянка № ${p.number} · ${p.area}</title>
    <g class="badge"><path class="pointer" d="M-2 3L0 6L2 3Z"/>
    <rect class="shade" x="-8" y="-4" width="16" height="10" rx="3.4" fill="#284930" opacity=".22"/><rect class="tag" x="-8" y="-5" width="16" height="10" rx="3.4"/>
    <text y="2.35" text-anchor="middle">${p.number}</text></g></g>`).join('')}
  </g>`
  document.getElementById('overview').innerHTML=`
    <g transform="scale(1 1.28)"><use href="#districts" fill="#7eb491"/><use href="#streets" stroke="white" stroke-width="10" fill="none"/></g>
    <polygon id="frame" fill="#ffffff45" stroke="#15584b" stroke-width="17"/>`
}
