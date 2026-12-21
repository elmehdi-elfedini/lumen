import {parseBlocks} from './markdown'

function format(text:string){
 return text.split(/(\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|`[^`\n]+`|~~[^~\n]+~~)/g).map((part,i)=>{
  if(i%2===0)return part
  if(part.startsWith('`'))return <code key={i}>{part.slice(1,-1)}</code>
  if(part.startsWith('~~'))return <del key={i}>{part.slice(2,-2)}</del>
  if(part.startsWith('**')||part.startsWith('__'))return <strong key={i}>{part.slice(2,-2)}</strong>
  return <em key={i}>{part.slice(1,-1)}</em>
 })
}
export function Markdown({text,toggle}:{text:string;toggle:(index:number)=>void}){
 return <div className="note-paper">{parseBlocks(text).map(({kind,text,index})=>{
  const content=format(text)
  if(kind==='code')return <pre key={index}>{text}</pre>
  if(kind.startsWith('#'))return <div role="heading" aria-level={kind.length} key={index}>{content}</div>
  if(kind==='>')return <blockquote key={index}>{content}</blockquote>
  if(kind.includes('['))return <label key={index}><input type="checkbox" checked={/x/i.test(kind)} onChange={()=>toggle(index)}/><span>{content}</span></label>
  if(kind!=='paragraph')return <div key={index} className="note-item"><span>{kind.endsWith('.')?kind:'•'}</span><div>{content}</div></div>
  return <p key={index}>{content}</p>
 })}</div>
}
