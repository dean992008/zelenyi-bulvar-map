import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {applyChange} from '../docs/changes.mjs'

export function parseRequest(event) {
  const {issue,comment,repository,action} = event
  if (action !== 'created' || issue.pull_request || issue.state !== 'open' ||
      comment.user.id !== repository.owner.id || comment.body !== '/map-pr' ||
      !Number.isSafeInteger(issue.number)) throw Error('Only the repository owner can request a PR on an open issue')
  const text = issue.body.trim()
  if (text.length > 12000) throw Error('Request too large')
  const json = text.match(/^```json\s*([\s\S]*?)\s*```$/)?.[1] ?? text
  return JSON.parse(json)
}

export async function prepare(event, api) {
  const data = parseRequest(event)
  const base = event.repository.default_branch
  const {object:{sha}} = await api('git/ref/heads/'+encodeURIComponent(base))
  async function file(name) {
    const entry = await api('contents/docs/'+name+'.json?ref='+sha)
    return {sha:entry.sha, rows:JSON.parse(Buffer.from(entry.content,'base64').toString('utf8'))}
  }
  const [plan,contacts,layers] = await Promise.all(['plan','contacts','layers'].map(file))
  const change = applyChange(data,{plan:plan.rows,contacts:contacts.rows,layers:layers.rows})
  const number = event.issue.number
  const branch = 'map/request-'+number
  const title = 'Зміна карти за заявкою #'+number
  const ref = 'refs/heads/'+branch
  // Creating an existing ref fails rather than overwriting another proposal.
  await api('git/refs','POST',{ref,sha})
  const content = '[\n'+change.rows.map(row=>'  '+JSON.stringify(row)).join(',\n')+'\n]\n'
  await api('contents/docs/'+change.file,'PUT',{
    branch,message:title,sha:change.file==='contacts.json'?contacts.sha:layers.sha,
    content:Buffer.from(content).toString('base64')
  })
  const pr=await api('pulls','POST',{base,head:branch,title,
    body:'Перевірте номери ділянок і згоду на публікацію контактів до злиття.\n\nCloses #'+number})
  return pr.html_url
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {GITHUB_EVENT_PATH,GITHUB_REPOSITORY,GH_TOKEN} = process.env
  const event=JSON.parse(readFileSync(GITHUB_EVENT_PATH,'utf8'))
  if(event.repository.full_name!==GITHUB_REPOSITORY)throw Error('Repository mismatch')
  const api=async(path,method='GET',body)=>{
    const res=await fetch('https://api.github.com/repos/'+GITHUB_REPOSITORY+'/'+path,{
      method,headers:{Authorization:'Bearer '+GH_TOKEN,'Content-Type':'application/json'},
      body:JSON.stringify(body)
    })
    if(!res.ok)throw Error('GitHub API '+method+' '+path+' '+res.status)
    return res.json()
  }
  try{ console.log(await prepare(event,api)) }
  catch(error){
    console.error(error instanceof SyntaxError?'Check the request JSON':error.message)
    process.exitCode=1
  }
}
