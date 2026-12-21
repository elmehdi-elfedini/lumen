import {entrance,pickGuests,guestOffset,speakerAt,exitGate,bubbleShift} from './visitors'
import type {VisitLayout} from './api'
import {useEffect,useMemo,useState} from 'react'
import {motion,useMotionValue,useMotionValueEvent,useTransform} from 'framer-motion'
import {Mascot} from './Mascot'
import {roster,type Character} from './Spirits'

const lines=[
 ['Psst…','Boo!', 'You got me!', 'Room for one more?', 'Always.'],
 ['Still asleep?', 'Surprise!', 'My circuits!', 'Dreaming of me?', 'Of pancakes.'],
 ['Shhh…', 'Wake up!', 'What time is it?', 'Time for a hug.', 'Come here!']
]
const groupLines=[
 ['Quiet…','Surprise!', 'Both of you?', 'We brought music!', 'Dance break!'],
 ['Ready?', 'Boo!', 'Twice in one nap?', 'We missed you.', 'Come here!']
]
const readingMs=[3200,1600,2200,2600,2400]
export function useVisit(active:boolean,host:Character,split:boolean){
 const [beat,setBeat]=useState(-1)
 const [scene,choose]=useState({guests:[] as Character[],lines:lines[0]})
 useEffect(()=>{
  setBeat(-1)
  if(!active){choose({guests:[],lines:lines[0]});return}
  const guests=pickGuests(roster,host,Math.random,split)
  const scripts=guests.length===2?groupLines:lines
  choose({guests,lines:scripts[Math.floor(Math.random()*scripts.length)]})
  const start=window.setTimeout(()=>setBeat(0),1250)
  return ()=>clearTimeout(start)
 },[active,host,split])
 const line=active?scene.lines[beat]:undefined
 const speaker=speakerAt(beat,scene.guests.length)
 useEffect(()=>{
  if(!line)return
  const timer=window.setTimeout(()=>setBeat(beat+1),readingMs[beat])
  return ()=>clearTimeout(timer)
 },[line,beat])
 return {split,guests:active?scene.guests:[],beat,line,speaker}
}

export function Visit({split,guests,beat,line,speaker,layout}:ReturnType<typeof useVisit>&{layout:VisitLayout}){
 const leaving=beat>=readingMs.length
 const departed=useMemo(()=>exitGate(guests.length,()=>{
  void window.lumen?.visitFinished(layout.id)
 }),[guests.length,layout.id])
 return <>
  {guests.map((guest,index)=><Visitor key={guest} {...{guest,index,layout,split,beat,leaving,departed}}
   count={guests.length} line={speaker===index?line:undefined}/>)}
  {line&&speaker<0&&<Bubble key={beat} below={layout.y<155} line={line}/>}
 </>
}

function Bubble({line,below}:{line:string;below:boolean}){
 return <div className={'speech-slot'+(below?' below':'')}>
  <motion.span key={below?'under':'above'} role="status" initial={{opacity:0,scale:.95,y:below?-5:5}} animate={{opacity:1,scale:1,y:0}}
   transition={{duration:.2,ease:[.32,.72,0,1]}}>{line}</motion.span>
 </div>
}

type VisitorProps={
 guest:Character;index:number;count:number;layout:VisitLayout;split:boolean
 beat:number;line?:string;leaving:boolean;departed:(index:number)=>void
}
function Visitor({guest,index,count,layout,split,beat,line,leaving,departed}:VisitorProps){
 const {side}=layout
 const distance=guestOffset(index,side)
 const {start,peek,inside,direction,y:entry}=entrance(layout,split,index,count)
 const delay=index*.32
 // Both layers share the same translations. Only the mascot leans as it peeks in.
 const x=useMotionValue(start)
 const y=useMotionValue(entry)
 const hop=useMotionValue(0)
 const bubbleX=useTransform(x,offset=>offset+bubbleShift(layout.x+offset,layout.width))
 const bubbleY=useTransform(()=>y.get()+hop.get())
 const [below,setBelow]=useState(layout.y+entry<155)
 useMotionValueEvent(bubbleY,'change',offset=>{
  const next=layout.y+offset<155
  if(next!==below)setBelow(next)
 })
 return <>
 <motion.div className="visitor" style={{x,y}} initial={{x:start,y:entry,opacity:0}}
  animate={leaving?'leave':beat===4?'dance':'enter'}
  variants={{
   enter:{x:[start,peek,peek,inside,distance],y:[entry,entry,entry,entry,0],
    rotate:[0,24*direction,24*direction,0,0],opacity:[0,1,1,1,1],
    transition:{delay,duration:4.3-delay,times:[0,.22,.48,.58,1],ease:[.32,.72,0,1]}},
   dance:{y:0,opacity:1,x:[distance,distance-side*27,distance],rotate:[0,-side*13,0],
    transition:{duration:1.8,ease:[.32,.72,0,1]}},
   leave:{x:start,y:entry,rotate:0,opacity:[1,1,0],
    transition:{delay:.55+delay,duration:1.85,opacity:{delay:.55+delay,duration:1.85,times:[0,.91,1]},ease:[.32,.72,0,1]}}
  }}
  onAnimationComplete={phase=>{if(phase==='leave')departed(index)}}>
  <motion.div style={{width:'100%',height:'100%',y:hop}} animate={{y:[0,-9,0,-9,0,-9,0]}} transition={{delay:2.52+delay,duration:1.77}}>
   <Mascot mood={beat===4?'DANCING':'LISTENING'} character={guest} writing={false} guest lookAt={beat<1?direction:-side}/>
  </motion.div>
 </motion.div>
 {line&&<motion.div className="visitor-caption" style={{x:bubbleX,y:bubbleY}}>
  <Bubble key={beat} below={below} line={line}/>
 </motion.div>}
 </>
}
