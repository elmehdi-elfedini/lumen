import {useEffect,useRef,useState} from 'react'
import {Plus,Trash2,Copy,FolderOpen,Library,PenLine,Check,ArrowLeft} from 'lucide-react'
import {toast} from './Alerts'
import {keystroke,readNotes,updateNote,type Note} from './notebook'
import {Markdown} from './NotePaper'
import {toggleBox} from './markdown'

const key='lumen.notes.v1'
const api=window.lumen
function newId(){
 return 'Note '+new Date().toISOString().slice(0,19).replace('T',' ').replaceAll(':','-')+' '+crypto.randomUUID().slice(0,8)
}
async function load(){
 if(!api)return readNotes(localStorage.getItem(key))
 if(!localStorage.notesMigrated){
  await api.notesMigrate(readNotes(localStorage.getItem(key)))
  localStorage.notesMigrated='1'
 }
 return api.notesList()
}
async function save(note:Note,previous:string|null){
 if(api)return api.notesSave(note.id,note.text,previous)
 localStorage.setItem(key,JSON.stringify(updateNote(await load(),note)))
}
export async function captureNote(text:string){
 await load()
 await save({id:newId(),text},null)
}
export function Notes(){
 const [items,set]=useState<Note[]>([])
 const [id,select]=useState(newId)
 const [view,show]=useState<'edit'|'read'|'library'|'loading'|'error'>('loading')
 const [status,mark]=useState<'saved'|'saving'|'failed'>('saved')
 const [confirm,ask]=useState(false)
 const [query,search]=useState('')
 const revision=useRef(0)
 const current=items.find(n=>n.id===id)
 const text=current?.text??''
 useEffect(()=>{
  let active=true
  load().then(list=>{
   if(!active)return
   set(list)
   if(list.length)select(list[0].id)
   show(list.length?'read':'edit')
  }).catch(()=>{if(active)show('error')})
  return ()=>{active=false}
 },[])
 function change(value:string){
  const note={id,text:value}
  const version=++revision.current
  set(updateNote(items,note))
  mark('saving')
  ask(false)
  void save(note,current?.text??null).then(()=>{
   if(version===revision.current)mark('saved')
  }).catch(()=>{
   if(version!==revision.current)return
   mark('failed')
   toast.error('Couldn’t update the note',{description:'Keep a copy before leaving. The file may have changed on disk.'})
  })
 }
 function open(note?:Note){
  select(note?.id??newId())
  show(note?'read':'edit')
  ask(false)
  search('')
  mark('saved')
 }
 async function library(){
  try{set(await load());show('library');ask(false)}
  catch{toast.error('Couldn’t open the library')}
 }
 async function remove(){
  try{
   if(api)await api.notesDelete(id,text)
   const next=items.filter(n=>n.id!==id)
   if(!api)localStorage.setItem(key,JSON.stringify(next))
   set(next)
   open(next[0])
  }catch{toast.error('Couldn’t delete the note')}
 }
 if(view==='loading'||view==='error')return <p>{view==='loading'?'Opening notes…':'Couldn’t open your notes. The original files are unchanged.'}</p>
 const matches=items.filter(n=>(n.text+' '+n.id).toLowerCase().includes(query.toLowerCase()))
 return <>
 <div className="note-tools flex items-center gap-1">
  {view==='library'?<button title="Back to note" onClick={()=>show(current?'read':'edit')}><ArrowLeft/></button>:
   <button title="Note library" disabled={status!=='saved'} onClick={library}><Library/></button>}
  <h2 className="mr-auto">{view==='library'?'Library':'Notes'}</h2>
  {api&&<button title="Open Markdown folder" onClick={()=>api.notesFolder().catch(()=>toast.error('Couldn’t open folder'))}><FolderOpen/></button>}
  {view!=='library'&&<>
   <button title="Copy Markdown" disabled={!text} onClick={async()=>{
    try{await navigator.clipboard.writeText(text);toast.success('Markdown copied')}
    catch{toast.error('Couldn’t copy note')}
   }}><Copy/></button>
   <button title="Delete note" disabled={!current||status!=='saved'} onClick={()=>ask(!confirm)}><Trash2/></button>
  </>}
  <button title="New note" disabled={status!=='saved'} onClick={()=>open()}><Plus/></button>
 </div>
 {view==='library'?<>
  <input autoFocus type="search" aria-label="Search notes" placeholder="Search notes…" value={query} onChange={e=>search(e.target.value)}/>
  <div className="note-list">{matches.map(n=><button key={n.id} onClick={()=>open(n)}>
   <span className="truncate">{n.text.trim().split('\n')[0].replace(/^#+\s*/,'')||n.id}</span>
  </button>)}</div>
  {!matches.length&&<p>{query?'No matching notes.':'Use + to write your first note.'}</p>}
 </>:<>
 {confirm&&<div className="flex items-center gap-2"><span className="mr-auto">Delete this file?</span>
  <button onClick={()=>ask(false)}>Cancel</button><button onClick={remove}>Delete</button></div>}
 {view==='edit'?<textarea key={id} autoFocus className="note-editor" placeholder={'# Title\n\nWrite in Markdown…'} aria-label="Markdown note"
  value={text} onChange={e=>{keystroke.time=performance.now();keystroke.count++;change(e.target.value)}}
  onBlur={e=>{if(text&&!e.relatedTarget)show('read')}}
  onKeyDown={e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();show('read')}}}/>:
  <Markdown text={text} toggle={index=>change(toggleBox(text,index))}/>}
 <div className="flex items-center gap-2">
  <small className="mr-auto" role="status">{status==='failed'?'Not saved':status==='saving'?'Saving…':!current?'New note':api?'Saved · .md':'Saved in preview'}</small>
  {status==='failed'&&<button onClick={()=>{const copy={id:newId(),text};save(copy,null).then(()=>{set(updateNote(items,copy));open(copy)}).catch(()=>toast.error('Couldn’t save a copy'))}}>Save copy</button>}
  {view==='edit'?<button className="primary" onClick={()=>show('read')} disabled={!current}><Check/>Done</button>:
  <button onClick={()=>show('edit')}><PenLine/>Edit</button>}
 </div>
 </>}
 </>
}
