import {Check,Shuffle} from 'lucide-react'
import {Portraits} from './Mascot'
import {roster,type Character} from './Spirits'
export const themes=['Aurora','Sunset','Mint','Lagoon','Rose','Dusk']
export function Appearance({character,theme,choose,color}:{
 character:Character;theme:string;choose:(name:Character)=>void;color:(name:string)=>void
}){
 function select(name:Character){
  localStorage.mascot=name
  choose(name)
 }
 function apply(name:string){
  localStorage.aura=name
  color(name)
 }
 return <>
 <div className="flex items-center justify-between"><h2>Mascot</h2>
 <button onClick={()=>{
  const alternatives=roster.filter(name=>name!==character)
  select(alternatives[Math.floor(Math.random()*alternatives.length)])
  apply(themes[Math.floor(Math.random()*themes.length)])
 }}><Shuffle/>Surprise me</button></div>
 <div className="portraits">
 <div className="models"><Portraits/></div>
 {roster.map(name=><button key={name} aria-pressed={name===character} onClick={()=>select(name)}>
 {name===character&&<Check/>}<span>{name}</span></button>)}
 </div>
 <h2>Theme</h2>
 <div className="palette">{themes.map(name=>
 <button key={name} data-theme={name} aria-pressed={name===theme} onClick={()=>apply(name)}>
 <span className="mini-window" aria-hidden><i/><i/><i/></span>
 {name}{theme===name&&<Check/>}
 </button>)}</div>
 </>
}
