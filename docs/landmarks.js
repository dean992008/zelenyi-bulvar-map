// Coordinates use the same plan grid as the plots. Keep these out of residential layers.
export const places = [
  {id:'gate', x:-160, y:396, name:'КПП', keywords:'в’їзд вхід охорона', width:24, offset:-31},
  {id:'office', x:684, y:416, name:'Відділ продажу', keywords:'відділ продажів офіс', width:62, offset:19},
  {id:'play', x:755, y:416, name:'Дитячий майданчик', keywords:'дитяча площадка гойдалки', width:74, offset:20}
]

const gate = `
  <path d="M-10 8L7 -7L25 -3L8 11Z" fill="#466244" opacity=".23"/>
  <path d="M-10 8V-8L10 -22V-6L13 -5V-23L10 -24L-12 -9V7Z" fill="#cbcabc"/>
  <path d="M-12 -9L-9 -8L13 -23L10 -24Z" fill="#fffdf0"/>
  <g transform="matrix(1 -.68 0 1 0 0)">
    <path d="M-12 -1V-18H10V-1H6.5V-14H-8.5V-1Z" fill="#654336" stroke="#fffdf2" stroke-width=".9"/>
    <path d="${Array.from({length:16},(_,i)=>'M-11.5 '+(-2-i*.96)+(i<13?'h2.6M7 '+(-2-i*.96)+'h2.6':'h21')).join(' ')}" stroke="#342724" stroke-width=".36"/>
    <text x="-1" y="-15.2" font-family="Arial" font-size="1.8" font-weight="900" text-anchor="middle" fill="white" textLength="18" lengthAdjust="spacingAndGlyphs">ЗЕЛЕНИЙ БУЛЬВАР</text>
  </g>
  <path d="M-8.1 4.5V-8.1L-6 -7.4V3.5Z" fill="#e3dfce"/>
  <path d="M8 -5v-5" stroke="#536465" stroke-width=".65"/>
  <circle cx="8" cy="-10" r="2" fill="white" stroke="#d54d3d" stroke-width=".48"/>
  <text x="8" y="-9" fill="#333" text-anchor="middle" font-size="2.8" font-weight="bold">5</text>`

const office = `
  <path d="M-17 3L-6 -10L24 -1L13 12Z" fill="#416749" opacity=".27"/>
  <path d="M-15 3L5 10L15 -3L-5 -10Z" fill="#f7ead0" stroke="#faf2e0"/>
  <path d="M-14 1L5 8V-4L-14 -11Z" fill="#fff6e4"/>
  <path d="M5 8L13 -3V-14L5 -4Z" fill="#d2bca0"/>
  <path d="M-13 0L-3 3.7V-3L-13 -6.6ZM-1 5.5L3 7V-.8L-1 -2.3Z" fill="#6097a1"/>
  <path d="M-13 -6.6L-6 -4L-11 .6L-13 0ZM-1 -2L3 -.6L-1 3Z" fill="#a0d5ce"/>
  <path d="M-8 -5v7M1 -2v8" stroke="#fff5e2" stroke-width=".65"/>
  <path d="M6 4L12 -4V-9L6 -1Z" fill="#477789"/>
  <path d="M-15 -9V-12L5 -4V-1Z" fill="#19775d"/>
  <path d="M5 -1L14 -13V-16L5 -4Z" fill="#165541"/>
  <path d="M-15 -12L-6 -23L14 -16L5 -4Z" fill="#fff8df"/>
  <path d="M-13 -12.5L-5.7 -21.5L12 -15.3L4.5 -5.7Z" fill="#5d8286"/>
  <path d="M-13 -12.5L-5.7 -21.5L12 -15.3L-5 -16Z" fill="#7ca1a2"/>
  <text transform="matrix(1 .38 0 1 -5 -6)" font-size="2.35" font-weight="bold" text-anchor="middle" fill="white">ПРОДАЖ</text>
  <path d="M-17 0V-21" stroke="#fff" stroke-width=".75"/>
  <path d="M-17 -21q-3 -3 -7 -2v6q4 -1 7 2" fill="#ef733d"/>
  <use href="#tree" transform="translate(15 3) scale(.68)" color="#a3cd47"/>`

const play = `
  <path d="M-24 1L-10 -16L24 -4L11 14Z" fill="#f6cd83" stroke="#fff4d2" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M-22 0L-10 -14L-2 -11L-14 3Z" fill="#f9df9f"/>
  <path d="M-14 2l8 -9 12 4 -8 10Z" fill="#69986d" opacity=".3"/>
  <g stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M-15 1V-12M-6 4V-9M-1 -2V-15" stroke="#257f81" stroke-width="1.6"/>
    <path d="M-15 -10L-6 -7L-1 -13L-10 -16Z" fill="#e08c35" stroke="#bc692a"/>
    <path d="M-15 -10v-6l9 3v6M-12 -15v6m3 -5v6" stroke="#ffbd36" stroke-width="1.3"/>
    <path d="M-18 -16L-10 -25L-4 -11Z" fill="#ff7449"/>
    <path d="M-10 -25L1 -18L-4 -11Z" fill="#ce4939"/>
    <path d="M-13 -9C-16 -4 -13 1 -21 4L-16 6Q-10 3 -9 -8Z" fill="#56c2cb"/>
    <path d="M-9 -8Q-10 3 -16 6M-13 -9C-16 -4 -13 1 -21 4" stroke="#128cad" stroke-width="1.2"/>
    <path d="M1 4L6 -11L10 7M12 8L17 -7L21 1" stroke="#dd6741" stroke-width="1.6"/>
    <path d="M6 -11L17 -7" stroke="#0b9397" stroke-width="1.9"/>
    <path d="M9 -10L7 0M14 -8L12 2" stroke="#536258" stroke-width=".7"/>
    <path d="M7 0L12 2" stroke="#e99414" stroke-width="2"/>
  </g>`

export function landmarks(){
  return places.map(({id,x,y,name,width,offset})=>`
    <g transform="translate(${x} ${y*1.28})">
      <g class="place" data-place="${id}">
        <title>${name}</title>
        <g class="miniature">${{gate,office,play}[id]}</g>
        <g class="place-name" style="--offset:${offset}px">
          <rect x="${-width/2}" y="-6" width="${width}" height="12" rx="4"/>
          <text text-anchor="middle" y="2.5">${name}</text>
        </g>
      </g>
    </g>`).join('')
}
