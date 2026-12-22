// Coordinates follow the old plan. Vertical spacing leaves room for labels.
const Y = y => y * 1.28
export const bounds = [-23, -152, 1458, 827]
export function draw(svg, plots) {
  let seed = 115
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const roads = `M-35 276L177 58H495 M179 58V394 M265 58V394 M349 58V386
    M426 58V446H880 M426 275H884 M-30 289H53Q94 289 94 248V142
    M-40 396H245L403 381H1400 M54 396V462 M105 396V462 M425 446Q445 450 445 493
    M880 533V166H1020V513 M1138 512V177H1255V511 M1366 508V179H1425
    M1020 166V-51H1046V131H1159Q1171 131 1171 113V-52H1210V98H1255V177
    M1046 -51H1057M1090 -51H1171 M1098 -51V130 M1255 381H1427`
  const blocks = [
    'M-10 210L-10 157L137 11V54Z','M10 277L84 170V238Q84 277 51 277Z',
    'M104 150L168 84V380H-6V302H58Q104 302 104 260Z',
    'M-5 412H411V450L376 445L132 503L-5 489Z',
    'M439 398H868V431H439Z','M453 458H865V495H453Z',
    'M437 318H818V288H868V366H437Z','M824 185H868V260H824Z',
    'M438 72H497V262H438Z','M1057 -96H1247V-63H1057Z',
    'M1057 -64H1089V126H1057Z','M1107 -40H1163V123H1107Z',
    'M1179 -39H1203V96H1179Z','M1217 -32H1246V17H1217Z',
    'M1055 136H1239V166H1055Z','M1181 105H1241V135H1181Z'
  ]
  for (const [x,w,y] of [[190,64,379],[276,62,376],[360,55,368]]) blocks.push(`M${x} 72h${w}V${y}H${x}Z`)
  for (const [x,w] of [[894,113],[1033,92],[1151,91],[1268,86],[1378,42]]) {
    blocks.push(`M${x} 184h${w}V362H${x}Z`,`M${x} 402h${w}V496H${x}Z`)
  }
  let trees = ''
  function tree(x,y,r) {
    const color = ['#85bc8a','#9acb91','#6fae83','#b1d798'][Math.floor(random()*4)]
    trees += `<g transform="translate(${x} ${Y(y)}) scale(${r})"><circle cx=".27" cy=".42" r="1" fill="#377856" opacity=".14"/><circle r="1" fill="${color}"/><circle cx="-.24" cy="-.23" r=".65" fill="white" opacity=".15"/></g>`
  }
  for (const [cx,cy,w,h] of [[55,40,47,30],[242,-22,112,36],[477,7,80,29],[544,139,36,83],[664,221,93,25],[813,79,64,41],[945,123,64,21],[142,534,164,24],[579,520,85,19],[1327,16,54,91],[736,-75,113,22],[1299,528,115,22]]) {
    for(let i=0;i<48;i++){
      const a=random()*6.283, d=Math.sqrt(random())
      tree(cx+w*d*Math.cos(a),cy+h*d*Math.sin(a),3+random()*9)
    }
  }
  for(const p of plots) {
    if(random()<.55) tree(p.x+(random()<.5?-10:10),p.y+6,2+random()*2)
  }
  svg.innerHTML = `
  <defs>
    <pattern id="grass" width="39" height="33" patternUnits="userSpaceOnUse"><path d="M4 7l2 2 1-4M26 28l1 2 2-3" fill="none" stroke="#87b79a" opacity=".2"/></pattern>
    <g id="house"><rect x="-7" y="1" width="16" height="11" rx="2" fill="#466f59" opacity=".22"/>
    <rect x="-7" y="-1" width="14" height="11" rx="1.6" fill="#fffaed"/><path d="M-8 4L-5 -3H5L8 4Z" fill="currentColor"/><path d="M-8 4H8L5 8H-5Z" fill="currentColor"/><path d="M-8 4H8L5 8H-5Z" opacity=".17"/></g>
  </defs>
  <rect x="-3000" y="-3000" width="7500" height="7000" fill="url(#grass)"/>
  <g transform="scale(1 1.28)" stroke-linejoin="round" stroke-linecap="round">
    <path d="${blocks.join(' ')}" fill="#d6eac0" stroke="#bddab0" stroke-width="2"/>
    <path d="${roads}" fill="none" stroke="#c5d5c0" stroke-width="13"/>
    <path d="${roads}" fill="none" stroke="#fffdf4" stroke-width="10"/>
    <path d="M-40 396H245L403 381H1400 M880 533V166H1020" fill="none" stroke="#dedfcd" stroke-width="1.5" stroke-dasharray="7 6"/>
  </g>${trees}
  <g fill="#507762" font-size="13" font-weight="700" text-anchor="middle" letter-spacing="2">
    <text x="336" y="44">1 ОЧЕРЕДЬ</text><text x="723" y="382">2 ОЧЕРЕДЬ</text>
    <text x="944" y="103">5 ОЧЕРЕДЬ</text><text x="1326" y="199">6 ОЧЕРЕДЬ</text>
  </g>
  <g transform="translate(679 134) rotate(45)" fill="#638675" text-anchor="middle">
    <circle r="41" fill="none" stroke="#88af95" stroke-width="1.5"/>
    <path d="M0 -36L10 0H-10Z"/><path d="M0 36L10 0H-10Z" fill="white"/>
    <g font-size="14" font-weight="700">${['С','В','Ю','З'].map((s,i)=>`<text transform="rotate(${90*i}) translate(0 -55) rotate(${-90*i-45})" y="5">${s}</text>`).join('')}</g>
  </g>
  ${plots.map(p => `<g data-id="${p.id}" class="plot" transform="translate(${p.x} ${Y(p.y)})" color="${['#638887','#789796','#b58666','#73908a'][Math.floor(random()*4)]}">
    <title>Участок № ${p.number} · ${p.area}</title>
    <rect x="-11" y="-17" width="22" height="32" fill="transparent"/>
    <circle class="halo" cy="-3" r="12"/><use href="#house"/><rect class="tag" x="-10.9" y="-15.5" width="21.8" height="14" rx="4"/>
    <text y="-5" text-anchor="middle">${p.number}</text></g>`).join('')}`
}

