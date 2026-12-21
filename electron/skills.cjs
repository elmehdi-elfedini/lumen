const fs = require('node:fs/promises')
const path = require('node:path')
const crypto = require('node:crypto')
const {spawn} = require('node:child_process')

async function discover(root) {
  const catalog = []
  for (const dir of await fs.readdir(root,{withFileTypes:true})) {
    if (!dir.isDirectory() || dir.name.startsWith('.')) continue
    const cwd = path.join(root,dir.name)
    try {
      const files = (await fs.readdir(cwd,{withFileTypes:true})).filter(f=>f.isFile()).map(f=>f.name)
      if (!files.includes('README.md')) continue
      const readme = path.join(cwd,'README.md')
      if ((await fs.stat(readme)).size > 256*1024) continue
      const text = await fs.readFile(readme,'utf8')
      const candidates = files.filter(n=>/^[\p{L}\d_][\p{L}\d_. -]*\.(py|go)$/u.test(n))
      const entry = ['main.py','main.go'].find(f=>candidates.includes(f)) ||
        candidates.find(f=>text.includes(' '+f)) || (candidates.length===1 ? candidates[0] : null)
      if (!entry) continue
      const script = path.join(cwd,entry)
      if ((await fs.stat(script)).size > 8*1024*1024) continue
      const digest = crypto.createHash('sha256').update(cwd).update(text).update(entry).update(await fs.readFile(script)).digest('hex')
      const python = entry.endsWith('.py')
      const bin = python ? (process.platform==='win32'?'python':'python3') : 'go'
      const args = python ? [entry] : ['run',entry]
      catalog.push({name:dir.name,cwd,entry,text,digest,bin,args,
        description:text.split('\n').find(l=>l.trim()&&!l.startsWith('#'))?.slice(0,180)||entry})
    } catch (e) { if(e.code!=='ENOENT') console.warn(dir.name,e.message) }
  }
  return catalog
}
const words = text => text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().match(/[\p{L}\d]+/gu)||[]
function similarity(a,b) {
  if(a===b)return 1
  if(a.length<4||b.length<4)return 0
  const pairs=s=>new Set([...s.slice(1)].map((_,i)=>s.slice(i,i+2)))
  const x=pairs(a),y=pairs(b)
  return 2*[...x].filter(v=>y.has(v)).length/(x.size+y.size)
}
function rank(catalog,query){
  const tokens=words(query).filter(w=>!['please','the','a','my','run','can','you','to','and'].includes(w)).slice(0,24)
  const score=skill=>{
    const title=words(skill.name), body=[...new Set(words(skill.text.slice(0,4096)))].slice(0,220)
    return tokens.reduce((sum,t)=>sum+Math.max(0,...title.map(w=>similarity(w,t)*2),...body.map(w=>similarity(w,t))),0)
  }
  return catalog.map(skill=>({skill,score:score(skill)})).filter(m=>m.score>=.6)
    .sort((a,b)=>b.score-a.score).map(m=>m.skill)
}
async function verify(root,digest,args){
  if(!Array.isArray(args)||args.length>32||args.some(a=>typeof a!=='string'||a.length>2048||a.includes('\0')))throw Error('Invalid arguments')
  const skill=(await discover(root)).find(s=>s.digest===digest)
  if(!skill)throw Error('Skill changed. Search again to review it.')
  return skill
}
function launch(skill,args,output,done){
  const unix=process.platform!=='win32'
  const child=spawn(skill.bin,[...skill.args,...args],{
    cwd:skill.cwd,stdio:['ignore','pipe','pipe'],shell:false,windowsHide:true,detached:unix,
    env:{...process.env,PYTHONUNBUFFERED:'1'}
  })
  let failed=false,stopped=false,killTimer
  for(const stream of [child.stdout,child.stderr])stream.setEncoding('utf8').on('data',output)
  child.on('error',err=>{failed=true;output(err.message+'\n')})
  child.once('close',code=>{
    clearTimeout(killTimer)
    done(stopped?130:failed?1:code??1)
  })
  function stop(signal='SIGTERM'){
    if(!child.pid||child.exitCode!==null)return
    stopped=true
    try {
      if(unix)process.kill(-child.pid,signal)
      else spawn('taskkill',['/pid',String(child.pid),'/T','/F'],{windowsHide:true})
    }catch{}
    if(signal==='SIGTERM'&&unix)killTimer=setTimeout(()=>stop('SIGKILL'),1500)
  }
  return stop
}
module.exports={discover,rank,verify,launch}
