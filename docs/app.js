import {proposals} from './proposals.js'
import {phaseFor} from './changes.mjs'
import {places} from './landmarks.js'
import {draw,bounds,projection,isoBounds} from './map.js?v=community'
const $ = id => document.getElementById(id)
const svg = $('map'), panel = document.querySelector('aside')
const [plots,defaults,contacts] = await Promise.all(['plan','layers','contacts'].map(async name => (await fetch(name+'.json',{cache:'no-cache'})).json()))
for (const p of plots) {
  p.id = p.map+':'+p.number
  // Keep the original map key stable for saved layers and local contacts.
  const phase = phaseFor(p)
  p.area = phase === 'ext' ? 'Нові ділянки' : phase + ' черга'
}
const lookup = new Map(plots.map(p=>[p.id,p]))
const key = 'zb-map-layers-v1'
let saved = {}
try { saved = JSON.parse(localStorage.getItem(key)) || {} } catch {}
const layers = new Map(Object.entries(saved))
const baseKey=key+'-bases'
let bases=new Map()
try { bases=new Map(Object.entries(JSON.parse(localStorage.getItem(baseKey))||{})) } catch {}
const publicLayers=new Map(defaults.map(l=>[l.name,l.plots]))
let shared=false
const activePlots=()=> (shared?publicLayers:layers).get(active)||[]
let active = null, selected = null, owners = new Map(), editing = false
$('count').textContent = plots.length+' ділянки'
draw(svg,plots)
const markers = new Map([...svg.querySelectorAll('.plot')].map(g=>[g.dataset.id,g]))
const yards = new Map([...svg.querySelectorAll('[data-yard]')].map(g=>[g.dataset.yard,g]))
function update(){
  const list = activePlots()
  svg.classList.toggle('has-layer', active !== null)
  for(const [id,g] of markers) {
    g.classList.toggle('marked',list.includes(id))
    g.classList.toggle('selected',id===selected)
    yards.get(id).classList.toggle('highlight',id===selected)
    yards.get(id).classList.toggle('included',list.includes(id))
  }
  $('activeLayer').textContent = active ? (shared?'Спільний · ':'Чернетка · ')+active+' · '+list.length : ''
  $('legend').innerHTML = '<i></i>Ділянка'+(active?'<i class="sample"></i>У шарі':'')+'<i class="orange"></i>Вибрано'
}
update()
let volume=true
const inverse=projection.inverse()
function project(x,y){
  return volume?projection.transformPoint({x,y}):{x,y}
}
function unproject(x,y){
  return volume?inverse.transformPoint({x,y}):{x,y}
}
let zoom = 1, cx = 0, cy = 0, scale
function render(){
  const {width:w,height:h} = svg.getBoundingClientRect()
  if (!w || !h) return
  const box=volume?isoBounds:bounds
  $('overview').style.visibility=zoom===1?'hidden':'visible'
  scale = Math.min(w/box[2],h/box[3])*zoom
  const center=unproject(cx,cy)
  ;({x:cx,y:cy}=project(Math.max(bounds[0],Math.min(1420,center.x)),Math.max(-120,Math.min(650,center.y))))
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
  $('frame').setAttribute('points',corners.map(([i,j])=>{
    const p=unproject(cx+i*w/scale/2,cy+j*h/scale/2)
    return p.x+','+p.y
  }).join(' '))
  svg.setAttribute('viewBox',[cx-w/scale/2,cy-h/scale/2,w/scale,h/scale].join(' '))
}
function fit(){
  zoom=1
  const box=volume?isoBounds:bounds
  cx=box[0]+box[2]/2
  cy=box[1]+box[3]/2
  render()
}
function changeZoom(f,x=0,y=0){
  const next=Math.min(24,Math.max(1,zoom*f),Math.max(1,8*zoom/scale))
  if(next===1)return fit()
  cx+=x*(1-zoom/next)/scale
  cy+=y*(1-zoom/next)/scale
  zoom=next
  render()
}
function mode(next){
  const p=unproject(cx,cy)
  volume=next
  svg.classList.toggle('volume',volume)
  $('flat').setAttribute('aria-pressed',!volume)
  $('volume').setAttribute('aria-pressed',volume)
  if(zoom===1)return fit()
  ;({x:cx,y:cy}=project(p.x,p.y))
  render()
}
svg.style.setProperty('--projection',projection.toString())
svg.style.setProperty('--inverse',inverse.toString())
$('volume').onclick=()=>mode(true)
$('flat').onclick=()=>mode(false)
$('overview').onclick=e=>{
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('overview').getScreenCTM().inverse())
  ;({x:cx,y:cy}=project(p.x,p.y))
  if(zoom===1)zoom=3
  render()
}
mode(true)
zoom=Math.min(14,Math.max(2.75,(innerWidth<=760?2.55:2.05)/scale))
;({x:cx,y:cy}=project(294,307))
render()
window.addEventListener('resize',render)
$('plus').onclick=()=>changeZoom(1.45)
$('minus').onclick=()=>changeZoom(1/1.45)
$('fit').onclick=fit
svg.onwheel=e=>{
  e.preventDefault()
  const r=svg.getBoundingClientRect()
  changeZoom(Math.exp(-e.deltaY*.0017),e.clientX-r.width/2,e.clientY-r.top-r.height/2)
}
const pointers=new Map()
let moved=false, hit, placeHit
const distance=([a,b])=>Math.hypot(a.x-b.x,a.y-b.y)
svg.onpointerdown=e=>{
  if(e.button!==0)return
  pointers.set(e.pointerId,e)
  moved=pointers.size>1
  hit=e.target.closest('[data-id]')?.dataset.id
  placeHit=e.target.closest('[data-place]')?.dataset.place
  svg.setPointerCapture(e.pointerId)
  $('results').hidden=true
}
svg.onpointermove=e=>{
  const last=pointers.get(e.pointerId)
  if(!last)return
  if(!moved&&distance([last,e])<5)return
  moved=true
  const before=[...pointers.values()]
  pointers.set(e.pointerId,e)
  if(pointers.size===2){
    const pair=[...pointers.values()],r=svg.getBoundingClientRect()
    changeZoom(distance(pair)/Math.max(1,distance(before)),(pair[0].x+pair[1].x-r.width)/2,(pair[0].y+pair[1].y-r.height)/2-r.top)
  }else{
    cx-=(e.x-last.x)/scale
    cy-=(e.y-last.y)/scale
    render()
  }
}
svg.onpointercancel=e=>pointers.delete(e.pointerId)
svg.onpointerup=e=>{
  if(!pointers.delete(e.pointerId)||moved)return
  if(placeHit)visit(places.find(p=>p.id===placeHit))
  else if(hit)choose(lookup.get(hit))
  else if(!editing)closePanel()
}
function element(tag,text,parent=$('content')){
  const el=document.createElement(tag)
  el.textContent=text
  parent.append(el)
  return el
}
function button(label,action,style='',parent){
  const b=element('button',label,parent)
  b.type='button'
  b.className=style
  b.onclick=action
  return b
}
let timer
function notify(message){
  $('notice').textContent=message
  $('notice').hidden=false
  clearTimeout(timer)
  timer=setTimeout(()=>$('notice').hidden=true,3000)
}
function closePanel(){
  panel.hidden=true
  panel.classList.remove('editing')
  editing=false
  selected=null
  update()
}
function openPanel(title){
  closePanel()
  $('results').hidden=true
  panel.hidden=false
  $('content').replaceChildren()
  panel.scrollTop=0
  element('h2',title)
}
$('close').onclick=closePanel
document.onkeydown=e=>{if(e.key==='Escape'){closePanel();$('results').hidden=true}}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('form'))$('results').hidden=true})
function focusPlot(p){
  zoom=Math.min(24,Math.max(2.4,zoom,3.6*zoom/scale))
  ;({x:cx,y:cy}=project(p.x,p.y*1.28))
  render()
  if(innerWidth<=760)cy+=svg.clientHeight*.19/scale
  else cx+=155/scale
  render()
}
function choose(p,search=false){
  if(editing){
    toggle(p.id)
    if(search)focusPlot(p)
    return
  }
  openPanel('Ділянка № '+p.number)
  selected=p.id
  element('small',p.area)
  const publicRecord=requests.find(p)
  if(publicRecord){
    element('small','Відкритий довідник')
    for(const key of ['owner','phone','address'])if(publicRecord[key])element('div',publicRecord[key])
  }
  button(publicRecord?'Запропонувати зміну контакту':'Додати контакт',()=>requests.contact(p))
  const record=owners.get(p.id)
  if(record)element('small','Приватний файл')
  if(record)for(const field of ['address','owner','phone'])if(record[field])element('div',record[field])
  if(active&&shared)button('Запропонувати зміну шару',()=>draft(active))
  else if(active)button((layers.get(active).includes(p.id)?'Вилучити з шару':'Додати до шару')+' «'+active+'»',()=>{toggle(p.id);choose(p)})
  else button('Додати до шару',()=>showLayers(p))
  button('Збільшити',()=>focusPlot(p),'primary')
  update()
  if(search || innerWidth<=760 || markers.get(p.id).getBoundingClientRect().right>panel.getBoundingClientRect().left)focusPlot(p)
}
function visit(place){
  if(!editing)closePanel()
  const pair=place.id!=='gate' && svg.clientWidth>=760
  const targetScale=pair?Math.min(4.5,svg.clientHeight/194,svg.clientWidth/222):Math.min(5,svg.clientWidth/106)
  zoom=Math.max(1,Math.min(24,targetScale*zoom/scale))
  ;({x:cx,y:cy}=pair?project(717,390*1.28):project(place.x,place.y*1.28))
  render()
}
function search(submit){
  const box=$('results'), q=$('query').value.replace(/^№/,'').trim()
  box.replaceChildren()
  box.hidden=false
  const found=places.filter(p=>(p.name+' '+p.keywords).toLowerCase().includes(q.toLowerCase()))
  function selectPlace(place){
    $('query').value=''
    $('query').blur()
    box.hidden=true
    visit(place)
  }
  if(submit&&found.length===1)return selectPlace(found[0])
  for(const place of found)button(place.name,()=>selectPlace(place),'',box)
  if(!q||found.length)return
  const matches=plots.filter(p=>String(p.number).startsWith(q)).sort((a,b)=>a.number-b.number)
  const exact=matches.filter(p=>String(p.number)===q)
  function pick(p){
    $('query').value=''
    $('query').blur()
    box.hidden=true
    choose(p,true)
  }
  if(submit&&exact.length===1)return pick(exact[0])
  if(!matches.length)element('p','Нічого не знайдено',box)
  for(const p of matches.slice(0,12))button('№ '+p.number+' · '+p.area,()=>pick(p),'',box)
}
$('query').oninput=()=>search(false)
$('query').onfocus=()=>search(false)
$('search').onsubmit=e=>{e.preventDefault();search(true)}
function persist(){
  try {
    localStorage.setItem(key,JSON.stringify(Object.fromEntries(layers)))
    localStorage.setItem(baseKey,JSON.stringify(Object.fromEntries(bases)))
  }
  catch{notify('Не вдалося зберегти зміни. Завантажте шар у форматі JSON.')}
  update()
}
function toggle(id){
  if(shared)return
  const ids=layers.get(active)
  if(ids.includes(id))ids.splice(ids.indexOf(id),1)
  else ids.push(id)
  persist()
  if(editing)$('total').textContent='Позначено будинків — '+ids.length
}
function download(){
  const file=new Blob([JSON.stringify({name:active,plots:activePlots()},null,2)],{type:'application/json'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(file)
  a.download=active+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function importFile(label,callback){
  button(label,()=>{
    const input=document.createElement('input')
    input.type='file';input.accept='.json'
    input.onchange=async()=>{
      if(!input.files.length)return
      try{callback(JSON.parse(await input.files[0].text()))}
      catch{notify('Перевірте формат JSON і номери ділянок')}
    }
    input.click()
  })
}
function draft(name,plot){
  if(!layers.has(name)){
    const source=publicLayers.get(name)
    layers.set(name,[...source])
    bases.set(name,[...source])
    persist()
  }
  active=name
  shared=false
  if(plot&&!activePlots().includes(plot.id))toggle(plot.id)
  edit()
}
function edit(){
  openPanel(active)
  if(shared){
    element('p','Спільний шар. Позначено будинків — '+activePlots().length)
    button(layers.has(active)?'Відкрити чернетку':'Створити чернетку змін',()=>draft(active),'primary')
    button('Друк',()=>window.print())
    button('Завантажити JSON',download)
    button('Приховати шар',()=>{active=null;shared=false;closePanel()})
    return
  }
  editing=true
  panel.classList.add('editing')
  element('p','Натисніть на будинок, щоб позначити його або зняти позначку. Шар зберігається в цьому браузері.')
  element('small','Позначено будинків — '+layers.get(active).length).id='total'
  button('Запропонувати зміни',()=>{
    const old=bases.get(active)||[]
    const ids=activePlots()
    try{
      requests.preview({type:'layer',name:active,add:ids.filter(id=>!old.includes(id)),remove:old.filter(id=>!ids.includes(id))})
    }catch(error){ notify(error.message) }
  },'primary')
  button('Готово',closePanel)
  button('Видалити чернетку',()=>{
    if(!confirm('Видалити локальну чернетку «'+active+'»?'))return
    layers.delete(active)
    bases.delete(active)
    active=null
    persist()
    showLayers()
  })
  button('JSON ↓',download).title='Завантажити шар'
  button('Друк',()=>window.print())
}
function showLayers(plot){
  openPanel(plot?'Додати ділянку № '+plot.number+' до шару':'Шари карти')
  function activate(name){
    shared=false
    active=name
    if(plot&&!layers.get(name).includes(plot.id))toggle(plot.id)
    edit()
  }
  if(active&&!plot)button('Приховати шар',()=>{active=null;shared=false;closePanel()})
  if(plot){
    for(const name of publicLayers.keys())if(!layers.has(name))button('Чернетка · '+name,()=>draft(name,plot))
  }else{
    element('small','Спільні шари · для всіх')
    for(const [name,ids] of publicLayers)button(name+' · '+ids.length,()=>{
      active=name
      shared=true
      closePanel()
    },shared&&active===name?'on':'')
    button('Заявка через ChatGPT',requests.assistant)
  }
  element('small','Мої чернетки · лише на цьому пристрої')
  for(const [name,ids] of layers)button(name+' · '+ids.length,()=>activate(name),!shared&&active===name?'on':'')
  const field=element('input','')
  field.placeholder='Назва нового шару'
  field.maxLength=45
  function create(name,ids){
    if(!name||layers.has(name)||publicLayers.has(name))return notify('Введіть унікальну назву шару')
    layers.set(name,ids)
    persist()
    activate(name)
  }
  button('+ Створити шар',()=>create(field.value.trim(),[]),'primary')
  importFile('Відкрити шар із файлу JSON',data=>{
    if(!data.name?.trim()||!Array.isArray(data.plots)||data.plots.some(id=>!lookup.has(id)))throw Error()
    let name=data.name.trim(),i=1
    while(layers.has(name)||publicLayers.has(name))name=data.name+' ('+(++i)+')'
    create(name,[...new Set(data.plots)])
  })
}
const requests=proposals({plan:plots,contacts,layers:defaults,element,button,openPanel,choose,notify})
$('layers').onclick=()=>showLayers()
$('activeLayer').onclick=edit
$('contacts').onclick=()=>{
  openPanel('Довідник')
  element('small','Відкриті контакти · '+contacts.length)
  element('p','Оберіть ділянку на карті, щоб додати контакт або запропонувати виправлення.')
  button('Знайти ділянку',()=>{closePanel();$('query').focus()})
  button('Заявка через ChatGPT',requests.assistant)
  const directory=element('div','')
  directory.className='directory'
  for(const c of contacts){
    const p=lookup.get(c.plot)
    if(p)button('№ '+p.number+' · '+p.area+'\n'+[c.owner,c.phone,c.address].filter(Boolean).join(' · '),()=>choose(p,true),'',directory)
  }
  element('small','Приватний довідник')
  element('p','Відкрийте файл owners.json на пристрої. Контакти будуть доступні в картках ділянок до перезавантаження сторінки. Вони не передаються на сервер і не друкуються.')
  element('small','Записів — '+owners.size)
  importFile('Вибрати файл JSON',rows=>{
    const records=new Map()
    for(const row of rows){
      const id=row.map+':'+row.number
      if(!lookup.has(id)||records.has(id))throw Error()
      records.set(id,row)
    }
    owners=records
    closePanel()
    notify('Завантажено записів — '+owners.size)
  })
  if(owners.size)button('Закрити довідник',()=>{owners.clear();closePanel()})
}
$('print').onclick=()=>window.print()
window.onbeforeprint=()=>{
  svg.setAttribute('viewBox',bounds.join(' '))
  for(const g of markers.values())g.classList.remove('selected')
  $('legend').innerHTML=active?'<i class="sample"></i>Позначені будинки':''
}
window.onafterprint=()=>{render();update()}
