import {Football} from './Football'
import {Visit,useVisit} from './Visit'
import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {motion,AnimatePresence,useReducedMotion} from 'framer-motion'
import {ArrowUp,ArrowLeft,Settings2,Volume2,VolumeX,FolderOpen,Pin,X,Terminal,ChevronRight,Square,Play,Music2,Bike,Headphones,Mic,MicOff,NotebookPen} from 'lucide-react'
import {toast,Alerts} from './Alerts'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import {Focus,startFocus} from './Focus'
import {useMusic} from './useMusic'
import {Notes,captureNote} from './Notes'
import {ride} from './Bicycle'
import {wash} from './Squeegee'
import {Mascot} from './Mascot'
import {roster,type Character} from './Spirits'
import {Appearance} from './Appearance'
import {Celebration} from './Celebration'
import {fanfare,savedTune,tunes,silence,type Tune} from './finish'
import {pointer,type VisitLayout,type Skill,type Mood,type Catalog} from './api'
import './style.css'

import {parse,skillList} from './assistant'

const examples=['/skills','Note: ideas for tomorrow','Focus for 12 minutes','Open notes','World clock']
const api=window.lumen
const labels:Record<Mood,string>={THINKING:'Thinking',RIDING:'Cycling',HEADPHONES:'Music time',SWEEPING:'Tidying up',DANCING:'Dancing',IDLE:'Resting',LISTENING:'Ready',SEARCHING_SKILLS:'Finding a skill…',WORKING:'Working',NEEDS_APPROVAL:'Waiting for you',CELEBRATING:'All done',ERROR:'Needs attention'}
let audio:AudioContext|undefined
function chime(notes:number[]){
 if(!audio||audio.state!=='running')return
 const ctx=audio
 notes.forEach((hz,i)=>{
  const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+i*.095
  osc.frequency.value=hz
  gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.06,t+.015)
  gain.gain.exponentialRampToValueAtTime(.001,t+.24)
  osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+.25)
 })
}
const empty:Catalog={root:'',pin:true,skills:[],problem:'',shortcut:''}
function App(){
 const music=useMusic()
 const [timing,setTiming]=useState(false)
 const [focusSlot,slot]=useState<HTMLDivElement|null>(null)
 useEffect(()=>api?.enableMic(()=>{
  show(true);page('settings')
  if(music.enabled)return
  if(music.blocked)void music.settings()
  else music.toggle()
 }),[music.enabled,music.blocked])
 const actor=useRef<HTMLDivElement>(null)
 const [scored,score]=useState(false)
 const [football,setFootball]=useState(localStorage.football==='true')
 const [split,setSplit]=useState(localStorage.friendEntrance==='split')
 const [friends,setFriends]=useState(localStorage.friends==='true')
 const [roam,allowRoam]=useState(localStorage.roam==='true')
 const [headset,wear]=useState(localStorage.musicStyle!=='dance')
 const [walking,walk]=useState<false|'bike'|'clean'|VisitLayout>(false)
 const [manual,clean]=useState<false|'once'|'bike'|'visit'|'football'>(false)
 const [rideSeconds,setRideSeconds]=useState(()=>Math.max(6,Math.min(24,Number(localStorage.rideSeconds)||12)))
 const [duration,setDuration]=useState(()=>Math.max(1,Math.min(8,Number(localStorage.glideSeconds)||3)))
 useEffect(()=>{
  if(!api)return
  const off=api.walking(active=>{
   walk(active)
   if(!active)clean(false)
  })
  const unwash=api.wash(step=>{
   if(step?.tool==='bike')Object.assign(ride,step)
   else wash.step=step
  })
  return ()=>{off();unwash()}
 },[])
 const [thinking,think]=useState(false)
 useEffect(()=>{
  if(!thinking)return
  const timeout=window.setTimeout(()=>think(false),4400)
  return ()=>clearTimeout(timeout)
 },[thinking])
 const [resting,rest]=useState(false)
 const [napping,nap]=useState(false)
 // Only the expression changes. Waking from a nap must not reset idle activities.
 useEffect(()=>{
  if(!resting)return
  let wakeTimer:number
  function shortNap(){
   nap(true)
   wakeTimer=window.setTimeout(()=>nap(false),5000)
  }
  shortNap()
  const nextNap=window.setInterval(shortNap,45000)
  return ()=>{clearInterval(nextNap);clearTimeout(wakeTimer)}
 },[resting])
 useEffect(()=>{
  let timer:number,ponder:number
  function activity(){
   rest(false)
   think(false)
   clearTimeout(ponder)
   ponder=window.setTimeout(()=>think(true),10000)
   clearTimeout(timer)
   timer=window.setTimeout(()=>rest(true),15000)
  }
  activity()
  window.addEventListener('wheel',activity)
  window.addEventListener('lumen-wake',activity)
  window.addEventListener('pointerdown',activity)
  window.addEventListener('keydown',activity)
  return ()=>{
   clearTimeout(timer)
   clearTimeout(ponder)
   window.removeEventListener('wheel',activity)
   window.removeEventListener('lumen-wake',activity)
   window.removeEventListener('pointerdown',activity)
   window.removeEventListener('keydown',activity)
  }
 },[])
 const [catalog,setCatalog]=useState(empty),[open,show]=useState(true)
 const [mood,setMood]=useState<Mood>('LISTENING')
 const [view,page]=useState<'home'|'settings'|'logs'|'notes'|'help'>('home')
 const [partySeconds,setPartySeconds]=useState(()=>Math.min(15,Math.max(3,Number(localStorage.partySeconds)||5)))
 const [party,celebrate]=useState(0)
 const [tune,setTune]=useState<Tune>(savedTune)
 const finish=useCallback(()=>{
  celebrate(id=>id+1)
  if(localStorage.muted!=='true')void fanfare(savedTune()).catch(()=>toast.error('Could not play the finish sound'))
 },[])
 useEffect(()=>{
  if(!party)return
  const timer=setTimeout(()=>celebrate(0),partySeconds*1000)
  return ()=>clearTimeout(timer)
 },[party,partySeconds])
 const [character,choose]=useState<Character>(()=>roster.find(name=>name===localStorage.mascot)??'Lumen')
 const writing=open&&view==='notes'
 const [theme,color]=useState(localStorage.aura||'Aurora')
 useEffect(()=>{
  const off=api?.reviewMic(()=>{show(true);page('settings')})
  if(api&&!localStorage.seenMicTip){
   localStorage.seenMicTip='1'
   toast('Dance to music',{
    duration:12000,action:{label:'Review access',onClick:()=>{show(true);page('settings')}}
   })
  }
  return off
 },[])
 const [skill,pick]=useState<Skill>(),[query,write]=useState(''),[args,edit]=useState('')
 const visibleSkills=skillList(query,catalog.skills)
 const runningName=useRef('')
 const [logs,log]=useState('')
 const [muted,mute]=useState(localStorage.muted==='true')
 const input=useRef<HTMLInputElement>(null),panel=useRef<HTMLElement>(null),terminal=useRef<HTMLPreElement>(null)
 const reduce=useReducedMotion(),busy=mood==='WORKING',searching=mood==='SEARCHING_SKILLS'
 const [dragging,drag]=useState(false)
 const start=useRef<{x:number;y:number}|undefined>(undefined),serial=useRef(0)
 const quote=(a:string)=>/^[\w./-]+$/.test(a)?a:JSON.stringify(a)
 let argv:string[]|null=[]
 try{
  if(skill?.name!=='clean-text'&&args.trim().startsWith('[')){
   const values=JSON.parse(args)
   argv=Array.isArray(values)&&values.every(x=>typeof x==='string')?values:null
  }else if(args.trim())argv=[args]
 }catch{argv=null}
 function reset(){
  serial.current++;page('home');pick(undefined);write('');edit('');setMood('LISTENING')
 }
 function wake(){
  window.dispatchEvent(new Event('lumen-wake'))
  show(true);page('home');setMood(m=>m==='IDLE'?'LISTENING':m)
  if(!muted)chime([587,784])
  requestAnimationFrame(()=>input.current?.focus())
 }
 function close(){
  show(false);page('home')
  window.dispatchEvent(new Event('lumen-wake'))
 }
 function failure(e:unknown){
  log(String(e));setMood('ERROR');show(true);page('home')
 }
 useEffect(()=>{
  if(!api)return
  api.status().then(setCatalog)
  const off=[api.catalog(next=>{setCatalog(next)}),api.wake(wake),
   api.log(v=>log(old=>(old+v).slice(-64000))),
   api.exit(code=>{
    log(old=>old+'\nExit code '+code);page(v=>v==='notes'?v:'home');show(true)
    setMood(code===0?'CELEBRATING':'ERROR')
    if(!muted)chime(code===0?[523,659,784,1047]:[392,294])
    if(code===0)toast.task(runningName.current,{label:'See output',onClick:()=>{show(true);page('logs')}})
    else toast.error(code===130?'Stopped':'Process exited with code '+code,{id:'skill-run'})
   })]
  return ()=>off.forEach(fn=>fn())
 },[muted])
 useEffect(()=>{
  if(mood!=='CELEBRATING')return
  const timer=setTimeout(()=>setMood('LISTENING'),2100)
  return ()=>clearTimeout(timer)
 },[mood])
 useEffect(()=>{
  let last=false
  let previous=''
  function cursor({x,y,anchor}:{x:number;y:number;anchor?:{x:number;y:number}}){
   if(anchor&&previous!==JSON.stringify(anchor)){
    previous=JSON.stringify(anchor)
    const style=document.documentElement.style
    style.setProperty('--x',anchor.x+'px')
    style.setProperty('--y',anchor.y+'px')
    const below=anchor.y<innerHeight/2
    style.setProperty('--top',below?anchor.y+91+'px':'auto')
    style.setProperty('--bottom',below?'auto':innerHeight-anchor.y+91+'px')
    style.setProperty('--available',Math.max(anchor.y,innerHeight-anchor.y)-109+'px')
   }
   pointer.x=x;pointer.y=y
   const hover=!!document.elementFromPoint(x,y)?.closest('article,[data-sonner-toast]')
   const active=pointer.drag||pointer.over||hover
   if(active!==last){last=active;void api?.hit(active)}
  }
  if(api)return api.cursor(cursor)
  const move=(e:MouseEvent)=>cursor({x:e.clientX,y:e.clientY})
  window.addEventListener('mousemove',move)
  return ()=>window.removeEventListener('mousemove',move)
 },[])
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){if(walking){clean(false);wake();return}if(view!=='home')page('home');else if(visibleSkills&&!skill){write('');input.current?.focus()}else close()}}
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 })
 useLayoutEffect(()=>{
  if(!panel.current||!open||reduce)return
  const tween=window.motionEngine?.fromTo(panel.current,{opacity:0,y:9,scale:.97},{opacity:1,y:0,scale:1,duration:.21,ease:'power3.out'})
  return ()=>tween?.kill()
 },[open,view,reduce])
 useEffect(()=>{if(terminal.current)terminal.current.scrollTop=terminal.current.scrollHeight},[logs,view])
 async function select(s:Skill){
  if(!api||busy)return
  try{
   await api.select(s.digest);pick(s);setMood('NEEDS_APPROVAL');edit('')
   if(!muted)chime([740,988])
  }catch(e){failure(e)}
 }
 async function find(){
  if(!query.trim()||searching)return
  if(visibleSkills){input.current?.focus();return}
  const intent=parse(query)
  if(intent.type!=='skills'){
   try{
    switch(intent.type){
     case 'notes':case 'help':page(intent.type);break
     case 'focus':startFocus(intent.minutes);break
     case 'note':
      await captureNote(intent.text)
      toast.success('Note saved',{action:{label:'Read note',onClick:()=>{show(true);page('notes')}}})
      break
     case 'error':toast.error('Check focus duration',{description:intent.text});return
    }
    write('')
   }catch{toast.error('Couldn’t save your request',{description:'Your text is still here'})}
   return
  }
  if(!api){toast('Open the desktop app to run local skills');return}
  const id=++serial.current
  setMood('SEARCHING_SKILLS')
  try{
   const [items]=await Promise.all([api.find(query),new Promise(r=>setTimeout(r,reduce?0:430))])
   if(id!==serial.current)return
   setMood('LISTENING')
   const exact=items.find(s=>s.name.toLowerCase()===query.trim().toLowerCase())
   if(exact||items.length===1)await select(exact??items[0])
   else toast(items.length?'Several skills match':'No matching skill',{description:'Type /skills to browse'})

  }catch(e){failure(e)}
 }
 async function execute(){
  if(!api||!skill||!argv||busy)return
  runningName.current=skill.name
  setMood('WORKING');log('');toast('Running '+skill.name,{id:'skill-run'})
  try{await api.run(skill.digest,argv)}catch(e){toast.error('Couldn’t run skill',{id:'skill-run'});failure(e)}
 }
 function release(){
  start.current=undefined;pointer.drag=false;drag(false);void api?.drag(false)
 }
 const approval=mood==='NEEDS_APPROVAL'
 const free=mood==='IDLE'||mood==='LISTENING'
 const quiet=resting&&!timing&&free&&!party&&(!music.dancing||typeof walking==='object')&&!dragging
 useEffect(()=>{
  if(quiet&&open&&view==='home'&&!query&&!skill&&!pointer.over)show(false)
 },[quiet,open,view,query,skill,visibleSkills])
 // Keep thinking independent of desktop travel. Restart the wait after an interruption.
 const idleBreak=quiet&&!open&&!walking&&!manual&&!reduce
 useEffect(()=>{
  if(!idleBreak)return
  const interval=window.setInterval(()=>think(true),30000)
  return ()=>{clearInterval(interval);think(false)}
 },[idleBreak])
 const allowVisits=friends&&quiet&&!open&&!reduce&&!manual
 const allowFootball=football&&quiet&&!open&&!reduce&&!manual
 const canRoam=roam&&quiet&&!open&&!reduce
 const mode=manual&&!open&&!reduce&&!dragging&&!party?manual:!!canRoam
 useEffect(()=>{
  void api?.roam(mode,duration*1000,rideSeconds*1000,allowVisits,allowFootball)
  return ()=>{void api?.roam(false)}
 },[mode,duration,rideSeconds,allowVisits,allowFootball])
 const playing=typeof walking==='object'&&walking.activity==='football'&&(allowFootball||mode==='football')
 const visiting=typeof walking==='object'&&walking.activity==='visit'&&(allowVisits||mode==='visit')
 const visit=useVisit(visiting,character,split)
 const expression:Mood=playing?(scored?'CELEBRATING':'LISTENING'):visiting?(visit.beat<1?'IDLE':visit.beat===4?'DANCING':'LISTENING'):mode&&walking?(walking==='bike'?'RIDING':'SWEEPING'):party?'CELEBRATING':writing&&!resting?'LISTENING':free&&music.dancing?(headset?'HEADPHONES':'DANCING'):thinking&&free&&!dragging&&!timing&&!reduce&&(idleBreak||(!resting&&view==='home'&&!query))?'THINKING':quiet&&napping?'IDLE':mood
 return <main data-state={expression} data-theme={theme}>
 {playing&&<Football layout={walking} actor={actor} score={score}/>}
 <div ref={actor} className={'spirit '+(dragging?'dragging':'')} role="button" tabIndex={0} aria-label="Open Lumen or drag to move"
  onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')wake()}}
  onPointerDown={e=>{
   if(!pointer.over||e.button!==0)return
   e.currentTarget.setPointerCapture(e.pointerId)
   start.current={x:e.screenX,y:e.screenY}
   if(!muted){audio??=new AudioContext();void audio.resume()}
  }}
  onPointerMove={e=>{
   const p=start.current
   if(p&&!pointer.drag&&Math.hypot(e.screenX-p.x,e.screenY-p.y)>4){
    pointer.drag=true;drag(true);void api?.drag(true)
   }
  }}
  onPointerCancel={release} onLostPointerCapture={release}
  onPointerUp={()=>{
   if(start.current&&!pointer.drag){if(open)close();else wake()}
   release()
  }}>
 {visiting&&<Visit {...visit} layout={walking}/>}
 <Mascot startled={visiting&&visit.beat===1} lookAt={playing?walking.side:visiting&&visit.beat>=1?walking.side:undefined} mood={expression} character={character} writing={writing&&!resting&&!party}/>{playing&&scored&&<Celebration seconds={3}/>}{party>0&&<Celebration key={party} seconds={partySeconds}/>}{music.active&&<span className="mic-dot" title="Microphone on"><Mic/></span>}
 </div>
 <Focus target={focusSlot} onFinish={finish} onActive={setTiming}/>
 <AnimatePresence>
 {open&&<motion.article ref={panel} initial={false} exit={{opacity:0,y:reduce?0:6}} transition={{duration:.14,ease:[.32,.72,0,1]}}>
 <header className="flex items-center gap-1">
 {view!=='home'?<button aria-label="Back" onClick={()=>page('home')}><ArrowLeft/></button>:null}
 <strong>Lumen</strong><span className="status mr-auto">{writing?'Notes':labels[expression]}</span>
 {view==='home'&&<button title="Notes" aria-label="Notes" onClick={()=>page('notes')}><NotebookPen/></button>}
 <button title={music.manual?'Stop music animation':headset?'Put on headphones':'Dance now'} aria-pressed={music.manual} disabled={!free&&!music.manual} onClick={()=>music.force(!music.manual)}>{headset?<Headphones/>:<Music2/>}</button>
 <button title={muted?'Enable sounds':'Mute'} onClick={()=>{
   if(muted){audio??=new AudioContext();audio.resume().then(()=>chime([659,880]))}
   if(!muted)silence()
   localStorage.muted=String(!muted);mute(!muted)
 }}>{muted?<VolumeX/>:<Volume2/>}</button>
 <button title="Settings" onClick={()=>page('settings')}><Settings2/></button>
 <button title="Collapse" onClick={close}><X/></button>
 </header>
 <section>
 {!api&&<p>Desktop preview · Launch with Electron to access local skills.</p>}
 {view==='help'?<>
 <h2>Try a command</h2>
 <p>Pick an example, edit it, then press Return.</p>
 {examples.map(example=><button key={example} className="example" onClick={()=>{
  page('home');write(example)
  requestAnimationFrame(()=>input.current?.focus())
 }}>{example}<ChevronRight/></button>)}
 </>:view==='notes'?<Notes/>:view==='settings'?<>
 <button role="switch" aria-checked={roam} className="move-setting" onClick={()=>{
  localStorage.roam=String(!roam);allowRoam(!roam)
 }}>Idle movement<span>{roam?'On':'Off'}</span></button>
 <p>{reduce?'Movement is paused while Reduce Motion is enabled.':'Lumen wipes the glass, sweeps, then cycles on a later break. Click Lumen to interrupt.'}</p>
 <label className="travel">Bicycle duration <output>{rideSeconds} s each way</output>
 <input type="range" min="6" max="24" step="1" value={rideSeconds} aria-label="Bicycle duration in seconds each way" onChange={e=>{
  localStorage.rideSeconds=e.target.value
  setRideSeconds(Number(e.target.value))
 }}/></label>
 <label className="travel">Cleaning duration <output>{duration} s per glide</output>
 <input type="range" min="1" max="8" step="0.5" value={duration} aria-label="Glide duration in seconds" onChange={e=>{
  localStorage.glideSeconds=e.target.value
  setDuration(Number(e.target.value))
 }}/></label>
 <div className="flex gap-2">
 <button className="primary flex-1" disabled={!api||!!reduce||!free||!!party} onClick={()=>{close();clean('bike')}}><Bike/>Ride now</button>
 <button className="flex-1" disabled={!api||!!reduce||!free||!!party} onClick={()=>{close();clean('once')}}>Wipe & sweep now</button>
 </div>
 <button role="switch" aria-checked={friends} className="move-setting" onClick={()=>{
  localStorage.friends=String(!friends);setFriends(!friends)
 }}>Friend visits<span>{friends?'On':'Off'}</span></button>
 {friends&&<>
 <div className="flex gap-2" role="group" aria-label="Friend entrance">
 {['Bottom left','Split corners'].map((label,i)=><button key={label} className="flex-1" aria-pressed={split===!!i} onClick={()=>{
  setSplit(!!i);localStorage.friendEntrance=i?'split':'classic'
 }}>{label}</button>)}
 </div>
 <p>{split?'Two friends peek in from the upper and lower corners opposite Lumen.':'One or two friends sneak in from the bottom left.'}</p>
 <button disabled={!api||!!reduce||!free||!!party||timing||music.dancing} onClick={()=>{close();clean('visit')}}>Invite friends now</button>
 </>}
 <button role="switch" aria-checked={football} className="move-setting" onClick={()=>{
  localStorage.football=String(!football);setFootball(!football)
 }}>Football breaks<span>{football?'On':'Off'}</span></button>
 <p>Lumen takes a shot at the goal across your desktop during idle breaks.</p>
 <button disabled={!api||!!reduce||!free||!!party||timing||music.dancing} onClick={()=>{close();clean('football')}}>Shoot now</button>
 <Appearance character={character} theme={theme} choose={choose} color={color}/>
 <h2>Focus finish</h2>
 <label className="travel">Celebration duration <output>{partySeconds} s</output>
 <input type="range" min="3" max="15" step="1" value={partySeconds} aria-label="Celebration duration in seconds" onChange={e=>{
  localStorage.partySeconds=e.target.value
  setPartySeconds(Number(e.target.value))
 }}/></label>
 <div className="flex gap-1">{(Object.keys(tunes) as Tune[]).map(name=>
 <button key={name} aria-pressed={tune===name} onClick={()=>{
  localStorage.finishTune=name
  setTune(name)
  if(!muted)void fanfare(name)
 }}>{name}</button>)}</div>
 <button className="primary" onClick={()=>{finish();toast.preview()}}><Play/>{muted?'Preview celebration · muted':'Preview sound & celebration'}</button>
 {muted&&<small>Use the speaker button above to turn on finish sounds.</small>}
 <h2>Music mode</h2>
 <div className="flex gap-2">
 <button className="flex-1" aria-pressed={headset} onClick={()=>{wear(true);localStorage.musicStyle='headphones'}}><Headphones/>Headphones</button>
 <button className="flex-1" aria-pressed={!headset} onClick={()=>{wear(false);localStorage.musicStyle='dance'}}><Music2/>Dance</button>
 </div>
 <p>Use the music button above to try the animation, or enable beat detection below.</p>
 {music.blocked&&!music.enabled?<><p>In Privacy &amp; Security → Microphone, enable Lumen. Quit and reopen the app after changing access.</p>
 <button className="primary" onClick={music.settings}>Open Microphone Settings</button>
 {music.permission==='restricted'&&<p>Your Mac restricts access. Check Screen Time or contact your administrator.</p>}</>:
 <button aria-pressed={music.enabled} onClick={music.toggle}>{music.enabled?<Mic/>:<MicOff/>}{music.active?'Stop microphone':music.enabled?'Cancel microphone request':'Enable microphone'}</button>}
 {api&&!music.enabled&&<button onClick={()=>{
   toast('Review microphone access',{action:{label:music.blocked?'Settings':'Enable',onClick:()=>music.blocked?void music.settings():music.toggle()},duration:10000})
   void api.micNotice().catch(()=>{})
 }}>Send permission notification</button>}
 <p>Lumen listens for a beat through your microphone while idle. Audio stays on this Mac and isn’t recorded.</p>
 <h2>Skills folder</h2><code>{catalog.root}</code>
 <button disabled={busy||!api} onClick={()=>api?.choose()}><FolderOpen/>Choose folder</button>
 <button onClick={()=>api?.pin()}><Pin/>Always on top · {catalog.pin?'On':'Off'}</button>
 <p>Summon with {catalog.shortcut||'the tray menu'}.</p>
 </>:view==='logs'?<>
 <h2>{skill?.name||'Activity'}</h2><pre ref={terminal}>{logs||'Waiting for output…'}</pre>
 {busy&&<button onClick={()=>api?.cancel()}><Square/>Stop</button>}
 </>:approval&&skill?<>
 <h2>Run {skill.name}?</h2><p>{skill.description}</p>
 {skill.name==='clean-text'?<textarea className="rounded-xl bg-black/25 p-3 select-text" rows={3} aria-label="Text to clean" placeholder="Paste text here…" value={args} onChange={e=>edit(e.target.value)} maxLength={2048}/>:<input aria-label="Arguments" placeholder='Optional text or ["arg1","arg2"]' value={args} onChange={e=>edit(e.target.value)} maxLength={2048}/>}
 <code>{[skill.bin,...skill.args,...(argv||[])].map(quote).join(' ')}</code>
 <small>{argv?catalog.root+'/'+skill.name:'Enter a JSON array of strings.'}</small>
 <p>{catalog.skills.some(item=>item.digest===skill.digest)?'Runs locally with your account permissions.':'Skill changed or moved. Cancel and select it again.'}</p>
 <div className="flex justify-end gap-2"><button onClick={reset}>Cancel</button><button className="primary" disabled={!argv||!catalog.skills.some(item=>item.digest===skill.digest)} onClick={execute}><Play/>Run skill</button></div>
 </>:busy||mood==='ERROR'||mood==='CELEBRATING'||skill?<>
 <h2>{busy?'Running ':mood==='ERROR'?'Couldn’t finish ':'Finished '}{skill?.name}</h2>
 <div className="flex gap-2"><button onClick={()=>page('logs')}><Terminal/>Inspect logs</button>
 {busy?<button onClick={()=>api?.cancel()}><Square/>Stop</button>:<button className="primary" onClick={reset}>Back home</button>}</div>
 </>:<>
 <form className="flex items-center" onSubmit={e=>{e.preventDefault();find()}}>
 <input ref={input} aria-label="Ask Lumen" maxLength={512} disabled={searching} placeholder="Ask Lumen or type /skills…" value={query} onChange={e=>{write(e.target.value)}}/>
 <button className="primary" aria-label="Submit" disabled={!query.trim()||searching}><ArrowUp/></button></form>
 {visibleSkills?<><div className="flex justify-between items-center"><small>Local skills · {visibleSkills.length}</small><button onClick={()=>{write('');input.current?.focus()}}>Close</button></div>
 {catalog.problem&&<p>{catalog.problem}</p>}
 {visibleSkills.map(s=><button key={s.digest} className="skill" onClick={()=>select(s)}>
 <strong>{s.name}</strong>
 <small>{s.description}</small>
 </button>)}
 {!visibleSkills.length&&<p>{catalog.skills.length?"No matches. Try another keyword.":"No skills found."}</p>}
 {api&&!catalog.skills.length&&<button onClick={()=>api.choose()}><FolderOpen/>Choose skills folder</button>}
 </>:<>
 <button onClick={()=>page('help')}>Try a command</button>
 <div ref={slot}/>
 </>}
 {logs&&<button onClick={()=>page('logs')}><Terminal/>Last output</button>}
 </>}
 </section>
 </motion.article>}
 </AnimatePresence>
 <Alerts/>
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
