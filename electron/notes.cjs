const fs=require('node:fs')
const path=require('node:path')
const {randomUUID}=require('node:crypto')

function notebook(root){
 function ensure(){
  fs.mkdirSync(root,{recursive:true,mode:0o700})
  if(!fs.lstatSync(root).isDirectory())throw Error('Invalid notes folder')
 }
 function file(id){
  if(typeof id!=='string'||!id||id.startsWith('.')||/[\\/:\x00-\x1f]/.test(id))throw Error('Invalid note name')
  return path.join(root,id+'.md')
 }
 function get(id){
  const target=file(id)
  const stat=fs.lstatSync(target,{throwIfNoEntry:false})
  if(!stat)return null
  if(!stat.isFile()||stat.size>1024*1024)throw Error('Unsupported note')
  return fs.readFileSync(target,'utf8')
 }
 function save(id,text,previous){
  ensure()
  const target=file(id)
  if(typeof text!=='string'||Buffer.byteLength(text)>1024*1024)throw Error('Note exceeds 1 MB')
  if(get(id)!==previous)throw Error('Note changed on disk')
  const temp=path.join(root,'.'+randomUUID())
  try{
   fs.writeFileSync(temp,text,{flag:'wx',mode:0o600})
   if(previous===null)fs.linkSync(temp,target)
   else fs.renameSync(temp,target)
  }finally{fs.rmSync(temp,{force:true})}
 }
 function list(){
  ensure()
  return fs.readdirSync(root,{withFileTypes:true})
   .filter(f=>f.isFile()&&!f.name.startsWith('.')&&f.name.endsWith('.md')&&!/[\\:\x00-\x1f]/.test(f.name))
   .map(f=>{
    const id=f.name.slice(0,-3)
    const stat=fs.statSync(file(id))
    return {id,modified:stat.mtimeMs,size:stat.size}
   }).filter(n=>n.size<=1024*1024).sort((a,b)=>b.modified-a.modified)
   .map(({id})=>({id,text:get(id)}))
 }
 function migrate(notes){
  ensure()
  for(const {id,text} of [...notes].reverse()){
   if(!/^[a-f0-9-]{36}$/i.test(id))throw Error('Invalid legacy note')
   if(get(id)===null)save(id,text,null)
  }
 }
 function remove(id,previous){
  ensure()
  if(typeof previous!=='string'||get(id)!==previous)throw Error('Note changed on disk')
  fs.unlinkSync(file(id))
 }
 return {list,save,migrate,remove,ensure}
}
module.exports={notebook}
