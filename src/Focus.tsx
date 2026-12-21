import {createPortal} from 'react-dom'
import {useEffect,useState} from 'react'
import {Timer,X,Pause,Play} from 'lucide-react'
import {toast} from './Alerts'
import {begin,complete,progressOf,togglePause,type Session} from './focusClock'
import {prepareAudio} from './finish'

function restore():Session|null{
 const end=Number(localStorage.focusEnd)
 if(end)return {end,remaining:0,minutes:0}
 return JSON.parse(localStorage.focusSession||'null')
}
function today(){return new Date().toDateString()}
function stats(){
 return localStorage.focusDay===today()?Number(localStorage.focusMinutes)||0:0
}
export function startFocus(minutes:number,breakTime=false){
 window.dispatchEvent(new CustomEvent('lumen-start',{detail:{minutes,breakTime}}))
}
export function Focus({target,onFinish,onActive}:{target:HTMLDivElement|null;onFinish:()=>void;onActive:(active:boolean)=>void}){
 const [session,set]=useState(restore)
 useEffect(()=>onActive(!!session),[session,onActive])
 const [now,setNow]=useState(Date.now)
 const [total,count]=useState(stats)
 function schedule(next:Session|null){
  localStorage.removeItem('focusEnd')
  localStorage.focusSession=JSON.stringify(next)
  setNow(Date.now())
  set(next)
  if(next?.end&&localStorage.muted!=='true')void prepareAudio()
 }
 useEffect(()=>{
  function start(e:Event){
   if(restore()){toast.error('Timer already running',{description:'Finish or cancel it first'});return}
   const {minutes,breakTime}=(e as CustomEvent).detail
   schedule({...begin(minutes,Date.now()),breakTime})
   toast.success(breakTime?'Break started':'Focus started · '+minutes+' min')
  }
  window.addEventListener('lumen-start',start)
  return ()=>window.removeEventListener('lumen-start',start)
 },[])
 useEffect(()=>{
  if(!session?.end)return
  const current=session
  let finished=false
  function tick(){
   if(finished)return
   const time=Date.now()
   if(complete(current,time)){
    finished=true
    schedule(null)
    if(current.breakTime){
     toast.success('Break complete',{action:{label:'Focus 25 min',onClick:()=>startFocus(25)}})
     return
    }
    if(new Date(current.end).toDateString()===today()){
     const minutes=stats()+current.minutes
     localStorage.focusDay=today()
     localStorage.focusMinutes=String(minutes)
     count(minutes)
    }
    toast.focus(
     {minutes:current.minutes,today:stats()},
     {label:'Take 5 min',onClick:()=>startFocus(5,true)}
    )
    onFinish()
   }else setNow(time)
  }
  tick()
  const interval=setInterval(tick,500)
  return ()=>clearInterval(interval)
 },[session,onFinish])
 const seconds=session?Math.max(0,Math.ceil((session.end?session.end-now:session.remaining)/1000)):0
 if(!target)return null
 const percent=session?progressOf(session,now)*100:0
 const finishTime=session?.end?new Date(session.end).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):null
 return createPortal(<>
 <div className={session?'clock-card':'clock-presets'} data-paused={session?.end===0}>
 <div className="focus-row flex items-center gap-2">
 <div className="mr-auto">
 <div className="clock-label"><Timer/>{session?.breakTime?'Break':'Focus'}{session?.minutes?' · '+session.minutes+' min':''}</div>
 {session&&<small>{finishTime?'Ends at '+finishTime:'Paused'}</small>}
 </div>
 {session?<><b>{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</b>
 <button aria-label={session.end?'Pause':'Resume'} title={session.end?'Pause focus':'Resume focus'} onClick={()=>schedule(togglePause(session,Date.now()))}>{session.end?<Pause/>:<Play/>}</button>
 <button aria-label="Cancel timer" title="Cancel focus" onClick={()=>schedule(null)}><X/></button></>:
 [2,5,15,25].map(m=><button key={m} onClick={()=>schedule(begin(m,Date.now()))}>{m}m</button>)}
 </div>
 {session&&session.minutes>0&&<div className="clock-meter">
  <div role="progressbar" aria-label={session.breakTime?'Break progress':'Focus progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(percent)}>
   <div className="clock-fill" style={{transform:'scaleX('+percent/100+')'}}/>
  </div>
  <span>{Math.floor(percent)}%</span>
 </div>}
 </div>
 {total>0&&localStorage.focusDay===today()&&<small>{total} minutes focused today</small>}
 </>,target)
}
