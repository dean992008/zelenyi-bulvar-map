import {draw,bounds} from './map.js'
const $ = id => document.getElementById(id)
const svg = $('map'), panel = document.querySelector('aside')
const [plots,defaults] = await Promise.all(['plan','layers'].map(async name => (await fetch(name+'.json')).json()))
for (const p of plots) {
  p.id = p.map+':'+p.number
  p.area = p.map==='ext'?'Новые участки':p.map+' очередь'
}
const lookup = new Map(plots.map(p=>[p.id,p]))
const key = 'zb-map-layers-v1'
let saved = {}
try { saved = JSON.parse(localStorage.getItem(key)) || {} } catch {}
let layers = new Map([...defaults.map(l=>[l.name,l.plots]),...Object.entries(saved)])
let active = null, selected = null, owners = new Map(), editing = false
$('count').textContent = plots.length+' участка'
draw(svg,plots)
const markers = new Map([...svg.querySelectorAll('.plot')].map(g=>[g.dataset.id,g]))
function update(){
  const list = layers.get(active)||[]
  for(const [id,g] of markers) {
    g.classList.toggle('marked',list.includes(id))
    g.classList.toggle('selected',id===selected)
  }
  $('activeLayer').textContent = active ? active+' · '+list.length : ''
  $('legend').innerHTML = '<i></i>Участок'+(active?'<i class="sample"></i>В слое':'')+'<i class="orange"></i>Выбран'
}
update()
let zoom = 1, cx = 0, cy = 0, scale
function render(){
  const {width:w,height:h} = svg.getBoundingClientRect()
  if (!w || !h) return
  scale = Math.min(w/bounds[2],h/bounds[3])*zoom
  cx=Math.max(-10,Math.min(1420,cx))
  cy=Math.max(-120,Math.min(650,cy))
  svg.setAttribute('viewBox',[cx-w/scale/2,cy-h/scale/2,w/scale,h/scale].join(' '))
}
function fit(){
  zoom=1
  cx=bounds[0]+bounds[2]/2
  cy=bounds[1]+bounds[3]/2
  render()
}
function changeZoom(f,x=0,y=0){
  const next=Math.min(18,Math.max(1,zoom*f))
  if(next===1)return fit()
  cx+=x*(1-zoom/next)/scale
  cy+=y*(1-zoom/next)/scale
  zoom=next
  render()
}
fit()
if(innerWidth<=760){ changeZoom(4); cx=235; render() }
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
let moved=false, hit
const distance=([a,b])=>Math.hypot(a.x-b.x,a.y-b.y)
svg.onpointerdown=e=>{
  if(e.button!==0)return
  pointers.set(e.pointerId,e)
  moved=pointers.size>1
  hit=e.target.closest('.plot')?.dataset.id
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
  if(hit)choose(lookup.get(hit))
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
  element('h2',title)
}
$('close').onclick=closePanel
document.onkeydown=e=>{if(e.key==='Escape'){closePanel();$('results').hidden=true}}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('form'))$('results').hidden=true})
function focusPlot(p){
  zoom=Math.min(18,Math.max(2.4,zoom,2.3*zoom/scale))
  cx=p.x;cy=p.y*1.28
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
  openPanel('Участок № '+p.number)
  selected=p.id
  element('small',p.area)
  const record=owners.get(p.id)
  if(record)for(const field of ['address','owner','phone'])if(record[field])element('div',record[field])
  if(active)button((layers.get(active).includes(p.id)?'Убрать из слоя':'Добавить в слой')+' «'+active+'»',()=>{toggle(p.id);choose(p)})
  else button('Добавить в слой',()=>showLayers(p))
  button('Показать крупнее',()=>focusPlot(p),'primary')
  update()
  if(search || innerWidth>760 && markers.get(p.id).getBoundingClientRect().right>panel.getBoundingClientRect().left)focusPlot(p)
}
function search(submit){
  const box=$('results'), q=$('query').value.replace(/^№/,'').trim()
  box.replaceChildren()
  box.hidden=!q
  if(!q)return
  const matches=plots.filter(p=>String(p.number).startsWith(q)).sort((a,b)=>a.number-b.number)
  const exact=matches.filter(p=>String(p.number)===q)
  function pick(p){
    $('query').value=''
    $('query').blur()
    box.hidden=true
    choose(p,true)
  }
  if(submit&&exact.length===1)return pick(exact[0])
  if(!matches.length)element('p','Участок не найден',box)
  for(const p of matches.slice(0,12))button('№ '+p.number+' · '+p.area,()=>pick(p),'',box)
}
$('query').oninput=()=>search(false)
$('query').onfocus=()=>search(false)
$('search').onsubmit=e=>{e.preventDefault();search(true)}
function persist(){
  try {localStorage.setItem(key,JSON.stringify(Object.fromEntries(layers)))}
  catch{notify('Сохранение недоступно. Скачайте JSON слоя.')}
  update()
}
function toggle(id){
  const ids=layers.get(active)
  if(ids.includes(id))ids.splice(ids.indexOf(id),1)
  else ids.push(id)
  persist()
  if(editing)$('total').textContent='Отмечено домов — '+ids.length
}
function download(){
  const file=new Blob([JSON.stringify({name:active,plots:layers.get(active)},null,2)],{type:'application/json'})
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
      catch{notify('Проверьте формат JSON и номера участков')}
    }
    input.click()
  })
}
function edit(){
  openPanel(active)
  editing=true
  panel.classList.add('editing')
  element('p','Нажимайте на дома для выбора. Слой сохраняется в этом браузере.')
  element('small','Отмечено домов — '+layers.get(active).length).id='total'
  button('Готово',closePanel,'primary')
  button('JSON ↓',download).title='Скачать слой'
  button('Печать',()=>window.print())
}
function showLayers(plot){
  openPanel(plot?'Добавить № '+plot.number+' в слой':'Слои карты')
  function activate(name){
    active=name
    if(plot&&!layers.get(name).includes(plot.id))toggle(plot.id)
    edit()
  }
  if(active&&!plot)button('Скрыть слой',()=>{active=null;closePanel()})
  for(const [name,ids] of layers)button(name+' · '+ids.length,()=>activate(name),active===name?'on':'')
  const field=element('input','')
  field.placeholder='Название нового слоя'
  field.maxLength=45
  function create(name,ids){
    if(!name||layers.has(name))return notify('Укажите новое название слоя')
    layers.set(name,ids)
    persist()
    activate(name)
  }
  button('+ Создать слой',()=>create(field.value.trim(),[]),'primary')
  importFile('Открыть слой JSON',data=>{
    if(!data.name?.trim()||!Array.isArray(data.plots)||data.plots.some(id=>!lookup.has(id)))throw Error()
    let name=data.name.trim(),i=1
    while(layers.has(name))name=data.name+' ('+(++i)+')'
    create(name,[...new Set(data.plots)])
  })
}
$('layers').onclick=()=>showLayers()
$('activeLayer').onclick=edit
$('contacts').onclick=()=>{
  openPanel('Справочник')
  element('p','Откройте локальный файл owners.json. Контакты появятся в карточках до перезагрузки страницы. Они не отправляются на сервер и не попадают в печать.')
  element('small','Записей — '+owners.size)
  importFile('Выбрать JSON',rows=>{
    const records=new Map()
    for(const row of rows){
      const id=row.map+':'+row.number
      if(!lookup.has(id)||records.has(id))throw Error()
      records.set(id,row)
    }
    owners=records
    closePanel()
    notify('Загружено записей — '+owners.size)
  })
  if(owners.size)button('Выгрузить справочник',()=>{owners.clear();closePanel()})
}
$('print').onclick=()=>window.print()
window.onbeforeprint=()=>{
  svg.setAttribute('viewBox',bounds.join(' '))
  for(const g of markers.values())g.classList.remove('selected')
  $('legend').innerHTML=active?'<i class="sample"></i>Отмеченные дома':''
}
window.onafterprint=()=>{render();update()}

