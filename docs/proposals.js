import {applyChange} from './changes.mjs'
import {contactForm} from './contact-form.js'

const issues='https://github.com/dean992008/zelenyi-bulvar-map/issues/new'
const prompt=`Допоможи скласти заявку для карти «Зелений бульвар». Запитай, що змінити. Результат — лише один JSON без Markdown. Для шару приклад {"type":"layer","name":"Колядки","add":[155],"remove":[]}. Укажи тільки зміни. Для контакту повністю заміни запис за зразком {"type":"contact","plot":155,"owner":"","address":"","phone":"","consent":true}. Спочатку попередь про відкриту публікацію в GitHub та на сайті і запитай явну згоду. Не додавай consent:true без підтвердження. Для вилучення контакту {"type":"deleteContact","plot":155}. Для номерів 1–27 запитай чергу й замість числа використовуй об’єкт {"number":1,"phase":5}. Не вигадуй даних. Не публікуй нічого самостійно.`

export function proposals({plan,contacts,layers,element,button,openPanel,choose,notify}){
  const content=document.getElementById('content')
  const find=p=>contacts.find(c=>c.plot===p.id)
  const label=id=>{
    const p=plan.find(p=>p.id===id)
    return '№ '+p.number+' · '+p.area
  }
  function copy(text,area){
    navigator.clipboard?.writeText(text).then(()=>notify('Скопійовано')).catch(()=>area.select())
    if(!navigator.clipboard)area.select()
  }
  function preview(data){
    const result=applyChange(data,{plan,contacts,layers})
    let raw
    const title=data.type==='layer'?'Зміна шару':'Зміна довідника'
    openPanel(title)
    if(data.type==='layer'){
      const old=layers.find(l=>l.name===data.name.trim())?.plots||[]
      const next=result.rows.find(l=>l.name===data.name.trim()).plots
      element('strong',data.name)
      const add=next.filter(id=>!old.includes(id))
      const remove=old.filter(id=>!next.includes(id))
      raw=JSON.stringify({type:'layer',name:data.name.trim(),add,remove})
      for(const [action,ids] of [['Додати',add],['Вилучити',remove]]){
        if(ids.length)element('p',action+' — '+ids.map(label).join(', '))
      }
    }else{
      const before=contacts.find(c=>!result.rows.includes(c))
      const after=result.rows.find(c=>!contacts.includes(c))
      raw=JSON.stringify(after?{type:'contact',...after,consent:true}:{type:'deleteContact',plot:before.plot})
      element('strong',(after?'Опублікувати контакт ':'Вилучити контакт ')+label((after||before).plot))
      if(after)element('p',[after.owner,after.phone,after.address].filter(Boolean).join(' · '))
      if(before&&after)element('p','Попередній запис буде замінено повністю.')
    }
    element('p','Заявка та історія змін будуть відкриті для всіх. Карта оновиться після перевірки й об’єднання PR.')
    const area=element('textarea',raw)
    area.readOnly=true
    area.setAttribute('aria-label','Текст заявки')
    button('Скопіювати заявку',()=>copy(raw,area),'primary')
    element('p','Без облікового запису GitHub надішліть скопійовану заявку адміністратору. Або створіть публічну заявку самостійно.')
    const link=element('a','Відкрити GitHub')
    // Keep personal information and large requests out of query strings.
    const prefill=data.type==='layer'&&encodeURIComponent(raw).length<1500
    link.href=issues+'?'+new URLSearchParams({title,...(prefill?{body:raw}:{})})
    link.target='_blank'
    link.rel='noopener noreferrer'
    if(!prefill)element('small','Вставте скопійований текст в опис заявки без додаткових коментарів.')
  }
  function contact(p){
    openPanel('Контакт № '+p.number)
    element('small',p.area)
    const current=find(p)
    content.append(contactForm({plot:p,contact:current,cancel:()=>choose(p),
      submit:(_,values)=>preview({type:'contact',plot:p.id,...values,consent:true})}))
    if(current)button('Запропонувати вилучення',()=>preview({type:'deleteContact',plot:p.id}))
  }
  function assistant(){
    openPanel('Заявка через ChatGPT')
    element('p','Скопіюйте інструкцію в ChatGPT й опишіть зміну своїми словами. Перевірте відповідь перед поданням. Не передавайте приватні дані без згоди.')
    const area=element('textarea',prompt)
    area.readOnly=true
    area.setAttribute('aria-label','Інструкція для ChatGPT')
    button('Скопіювати інструкцію',()=>copy(prompt,area))
    const field=element('textarea','')
    field.placeholder='Вставте відповідь ChatGPT у форматі JSON'
    button('Перевірити заявку',()=>{
      try{
        const data=JSON.parse(field.value.trim().replace(/^```(?:json)?\s*|\s*```$/gi,''))
        if(data.type==='contact'){
          applyChange(data,{plan,contacts,layers})
          const p=plan.find(p=>p.id===data.plot||String(p.number)===String(data.plot)||
            (p.number===data.plot?.number&&String(data.plot.phase)===p.area.split(' ')[0]))
          contact(p)
          for(const key of ['owner','phone','address'])content.querySelector('[name='+key+']').value=data[key]||''
        }else preview(data)
      }catch(err){notify(err instanceof SyntaxError?'Перевірте формат JSON':err.message)}
    },'primary')
  }
  return {contact,assistant,preview,find}
}
