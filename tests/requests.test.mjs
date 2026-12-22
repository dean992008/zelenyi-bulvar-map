import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {applyChange,phaseFor} from '../docs/changes.mjs'
import {prepare,parseRequest} from '../scripts/map-pr.mjs'

const plan=JSON.parse(readFileSync(new URL('../docs/plan.json',import.meta.url)))
const state={plan,contacts:[],layers:[{name:'Колядки',plots:['1:71']}]}
const contact={type:'contact',plot:155,owner:'Приклад',consent:true}
const layer={type:'layer',name:'Колядки',add:[155,{number:1,phase:5}],remove:[71]}
const event={action:'created',issue:{number:22,state:'open',body:JSON.stringify(layer)},
  repository:{default_branch:'main',owner:{id:13}},comment:{body:'/map-pr',user:{id:13}}}
test('Only the owner can request a change from an open issue',()=>{
  assert.deepEqual(parseRequest(event),layer)
  for(const overrides of [{action:'edited'},{comment:{body:'/map-pr',user:{id:3}}},
    {issue:{...event.issue,pull_request:{}}},{issue:{...event.issue,state:'closed'}},
    {comment:{...event.comment,body:'/map-pr please'}}]){
    assert.throws(()=>parseRequest({...event,...overrides}))
  }
})
test('Contact changes only include explicitly allowed fields and require consent',()=>{
  for (const mod of [{consent:false},{plot:999},{plot:1},{owner:'<b>abc</b>'},{phone:'xyz'}]){
    assert.throws(()=>applyChange({...contact,...mod},state))
  }
  const result=applyChange({...contact,file:'other',extra:'never'},state)
  assert.equal(result.file,'contacts.json')
  assert.deepEqual(result.rows,[{plot:'2:155',owner:'Приклад',phone:'',address:''}])
  const changed=applyChange({...contact,owner:'Тест'},{...state,contacts:result.rows})
  assert.equal(changed.rows.length,1)
  assert.equal(changed.rows[0].owner,'Тест')
  assert.deepEqual(applyChange({type:'deleteContact',plot:155},{...state,contacts:changed.rows}).rows,[])
})
test('The first map covers plots 1–145, including the western entrance',()=>{
  const numbers=plan.filter(p=>p.map==='1').map(p=>p.number).sort((a,b)=>a-b)
  assert.deepEqual(numbers,Array.from({length:145},(_,i)=>i+1))
  assert.equal(applyChange({...contact,plot:104},state).rows[0].plot,'1:104')
})
test('Layer changes preserve unrelated marks and reject contradictory requests',()=>{
  const initial={...state,layers:[{name:'Колядки',plots:['1:71','1:72']}]}
  const result=applyChange(layer,initial)
  assert.deepEqual(result.rows[0].plots,['1:72','2:155','5:1'])
  assert.deepEqual(initial.layers[0].plots,['1:71','1:72'])
  assert.throws(()=>applyChange({...layer,remove:[155]},state))
  assert.throws(()=>applyChange({...layer,add:[1]},state))
  assert.equal(applyChange({...layer,name:'Новий',remove:[]},state).rows.length,2)
})
test('Phase changes do not change persistent plot identifiers',()=>{
  for (const [n,phase] of [[71,'1'],[72,'3'],[154,'3'],[155,'4'],[224,'4'],[225,'ext']]){
    assert.equal(phaseFor(plan.find(p=>p.number===n)),phase)
  }
})
test('Mock GitHub creates one separate branch and one data-only PR, never merges',async()=>{
  const calls=[]
  const api=async(path,method,body)=>{
    if(!method){
      if(path==='git/ref/heads/main')return {object:{sha:'test'}}
      const key=path.split('/')[2].split('.')[0]
      return {sha:key,content:Buffer.from(JSON.stringify(state[key])).toString('base64')}
    }
    calls.push({path,method,body})
    return {html_url:'example'}
  }
  await prepare(event,api)
  assert.deepEqual(calls.map(c=>c.path),['git/refs','contents/docs/layers.json','pulls'])
  assert.equal(calls[1].body.branch,'map/request-22')
  assert.equal(calls[2].body.base,'main')
  assert.deepEqual(JSON.parse(Buffer.from(calls[1].body.content,'base64')),applyChange(layer,state).rows)
  await assert.rejects(prepare({...event,issue:{...event.issue,body:'bad data'}},api))
  assert.equal(calls.length,3)
})
