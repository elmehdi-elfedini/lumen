const test=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const {discover,rank,verify,launch}=require('./skills.cjs')
const root=path.join(__dirname,'../skills')
test('matching and approval checks',async()=>{
 const items=await discover(root)
 assert.equal(rank(items,'please count words')[0].name,'word-count')
 assert.equal(rank(items,'greet a person')[0].name,'hello')
 assert.deepEqual(rank(items,'zzz'),[])
 await assert.rejects(verify(root,'stale',[]))
 await assert.rejects(verify(root,items[0].digest,[null]))
})
for(const [name,out] of [['hello','Hello, a & b!'],['word-count','Words: 3']]){
 test(name,async()=>{
  const item=(await discover(root)).find(s=>s.name===name)
  let data=''
  const code=await new Promise(resolve=>launch(item,['a & b'],chunk=>data+=chunk,resolve))
  assert.equal(code,0,data);assert.ok(data.includes(out),data)
 })
}
test('nonzero exit and stderr',async()=>{
 let data=''
 const code=await new Promise(resolve=>launch({bin:process.execPath,cwd:root,args:['-e',"console.error('error output');process.exitCode=7"]},[],chunk=>data+=chunk,resolve))
 assert.equal(code,7);assert.match(data,/error output/)
})
test('cancel stops a running process',{timeout:5000},async()=>{
 const code=await new Promise(resolve=>{
  const cancel=launch({bin:process.execPath,cwd:root,args:['-e',"console.log('started');setInterval(()=>{},1000)"]},[],()=>cancel(),resolve)
 })
 assert.equal(code,130)
})
test('dance requires a rhythm and stops after silence',async()=>{
 const {Rhythm}=await import('../src/rhythm.ts')
 const rhythm=new Rhythm()
 for(let i=0;i<100;i++)assert.equal(rhythm.sample(80,i*32).dancing,false)
 for(let i=100;i<180;i++)rhythm.sample(i%16===0?140:12,i*32)
 assert.equal(rhythm.sample(0,180*32).dancing,true)
 assert.equal(rhythm.sample(0,180*32+2500).dancing,false)
})
test('only request native microphone consent when access is undetermined',async()=>{
 const {requestMicrophone}=require('./microphone.cjs')
 for(const state of ['granted','denied','restricted','not-determined']){
  for(const answer of [true,false]){
   let calls=0
   const result=await requestMicrophone({
    getMediaAccessStatus(type){assert.equal(type,'microphone');return state},
    async askForMediaAccess(type){assert.equal(type,'microphone');calls++;return answer}
   })
   assert.equal(calls,state==='not-determined'?1:0)
   assert.equal(result,state==='not-determined'?(answer?'granted':'denied'):state)
  }
 }
})
for(const [name,args,expected] of [
 ['world-clock',[],/Rabat.*\d\d:\d\d/],
 ['clean-text',[' a  b\na b\n c'],/^a b\nc\n$/],
 ['storage',[],/Available: .* GB/]
]){
 test(name,async()=>{
  const item=(await discover(root)).find(s=>s.name===name)
  let data=''
  const exit=await new Promise(done=>launch(item,args,v=>data+=v,done))
  assert.equal(exit,0,data);assert.match(data,expected)
 })
}
test('notes survive local serialization, edits reorder without duplicating, invalid data is rejected',async()=>{
 const {readNotes,updateNote}=await import('../src/notebook.ts')
 const a={id:'a',text:'Rabat\n☕'},b={id:'b',text:'Another note'}
 const notes=updateNote(updateNote(readNotes(null),a),b)
 assert.deepEqual(readNotes(JSON.stringify(notes)),[b,a])
 const edit={...a,text:'Edited'}
 assert.deepEqual(updateNote(notes,edit),[edit,b])
 assert.throws(()=>readNotes('[{"text":42}]'))
})
test('focus pauses, survives reload and finishes at the resumed deadline',async()=>{
 const {begin,togglePause,complete}=await import('../src/focusClock.ts')
 for(const minutes of [2,5,15,25]){
  const start=begin(minutes,100)
  assert.equal(start.end,100+minutes*60000)
  const paused=togglePause(start,10100)
  assert.equal(paused.remaining,minutes*60000-10000)
  assert.equal(complete(paused,5000000),false)
  const resumed=togglePause(JSON.parse(JSON.stringify(paused)),5000000)
  assert.equal(complete(resumed,resumed.end-1),false)
  assert.equal(complete(resumed,resumed.end),true)
  assert.equal(togglePause(resumed,resumed.end),resumed)
 }
})
test('finish previews schedule layered audio and leave focus minutes alone',async()=>{
 const {tunes,fanfare}=await import('../src/finish.ts')
 const events=[]
 const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 const storage={focusMinutes:'25',focusSession:'null'}
 Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true})
 const noop=()=>{}
 globalThis.AudioContext=class {
  state='running'
  currentTime=0
  createGain(){return {connect:noop,gain:{setValueAtTime:noop,linearRampToValueAtTime:noop,exponentialRampToValueAtTime:noop,setTargetAtTime:noop}}}
  createOscillator(){return {frequency:{},connect:node=>node,start(t){events.push(t)},stop:noop}}
 }
 try{
  for(const name of Object.keys(tunes)){
   events.length=0
   await fanfare(name)
   assert.equal(events.length,tunes[name].length*3)
   assert.ok(events.at(-1)>events[0])
  }
  assert.deepEqual(storage,{focusMinutes:'25',focusSession:'null'})
 }finally{
  delete globalThis.AudioContext
  if(previous)Object.defineProperty(globalThis,'localStorage',previous)
  else delete globalThis.localStorage
 }
})
test('personal commands stay separate from script execution',async()=>{
 const {parse}=await import('../src/assistant.ts')
 assert.equal(parse('Task: plan a trip').type,'skills')
 assert.deepEqual(parse('Note: call Alex'),{type:'note',text:'call Alex'})
 assert.deepEqual(parse('focus for 12 minutes'),{type:'focus',minutes:12})
 assert.equal(parse('remind me to call').type,'skills')
 assert.equal(parse('word count').type,'skills')
 for(const q of ['focus 0','focus 500']){
  assert.equal(parse(q).type,'error',q)
 }
})
test('glass and broom alternate locations and return home on each display',()=>{
 const {route,glide,duration,washTime,sweepTime}=require('./roam.cjs')
 assert.equal(duration(NaN),3000)
 assert.equal(duration(-1),1000)
 assert.equal(duration(9000),8000)
 for(const ms of [1000,3500,8000])for(const left of [-1440,0,1920])for(const width of [800,1440]){
  const area={x:left,y:24,width,height:900}
  const bounds={x:left+width-442,y:304,width:442,height:620}
  const glass=new Set(),floor=new Set()
  for(let i=0;i<7;i++){
   const path=route(bounds,area,{x:331,y:512},i)
   const first=glide(path,ms+washTime/2,ms)
   const second=glide(path,2*ms+washTime+sweepTime/2,ms)
   assert.deepEqual(first.wash,{tool:'glass',progress:.5})
   assert.deepEqual(second.wash,{tool:'broom',progress:.5})
   const spot=p=>[p.x+p.ax,p.y+p.ay].join(',')
   assert.notEqual(spot(first),spot(second))
   glass.add(spot(first));floor.add(spot(second))
   const total=3*ms+washTime+sweepTime
   assert.deepEqual(glide(path,total,ms),{...path.home,done:true,wash:null})
   for(let t=0;t<total;t+=32){
    const pos=glide(path,t,ms)
    assert.ok(pos.x>=left&&pos.x<=left+width-442&&pos.y>=24&&pos.y<=304)
    assert.ok(pos.ax>=103&&pos.ax<=339&&pos.ay>=103&&pos.ay<=517)
   }
  }
  assert.equal(glass.size,7)
  assert.deepEqual(glass,floor)
 }
})
test('bike wheels track distance through a turn and return to the starting point',()=>{
 const {bikeRoute,cycle}=require('./roam.cjs')
 for(const width of [800,1440,2560])for(const side of [-1,1]){
  const area={x:-width,width,y:-50,height:900}
  const bounds={x:side===1?-width:-442,y:99,width:442,height:620}
  const anchor={x:side===1?110:332,y:500}
  const route=bikeRoute(bounds,area,anchor)
  for(const [time,edge] of [[1500,side],[13500,-side],[26220,side]]){
   const pos=cycle(route,time,12000)
   assert.equal(pos.x+pos.ax,edge===1?area.x+103:-103)
   assert.equal(pos.y+pos.ay,747)
  }
  let last=0
  for(let time=0;time<=27720;time+=16){
   const pos=cycle(route,time,12000)
   assert.ok(pos.x>=area.x&&pos.x<=-442)
   assert.ok(pos.ax>=103&&pos.ax<=339)
   assert.ok(pos.wash.distance>=last-1e-6)
   last=pos.wash.distance
  }
  const end=cycle(route,27720,12000)
  assert.equal(end.x,bounds.x)
  assert.equal(end.ax,anchor.x)
  assert.equal(end.done,true)
  assert.equal(end.wash.distance,2*route.distance)
  assert.equal(Math.sign(Math.cos(end.wash.yaw)),-side)
  assert.equal(cycle(route,13860,12000).wash.distance,route.distance)
 }
})
test('headphones stay pocketed until seated, lift and settle over ears',async()=>{
 const {headsetPose}=await import('../src/headsetPose.ts')
 assert.equal(headsetPose(0).visible,false)
 const grab=headsetPose(.72)
 assert.equal(grab.sit,1)
 assert.equal(grab.visible,true)
 assert.ok(grab.y<-.8)
 assert.ok(headsetPose(1.55).y>.65)
 const seated=headsetPose(3)
 assert.equal(seated.release,1)
 assert.equal(seated.scale,1)
 assert.ok(Math.abs(seated.y)<1e-5&&Math.abs(seated.x)<1e-5)
})
test('only /skills opens the live catalog, with optional filtering',async()=>{
 const {skillList}=await import('../src/assistant.ts')
 const catalog=[{name:'hello',description:'Greet someone'},{name:'storage',description:'Free disk space'}]
 for(const query of ['','hello','/skill','/skillsx','note: /skills'])assert.equal(skillList(query,catalog),undefined)
 assert.deepEqual(skillList(' /SKILLS ',catalog),catalog)
 assert.deepEqual(skillList('/skills disk',catalog),[catalog[1]])
 assert.deepEqual(skillList('/skills missing',catalog),[])
})
test('cycling has independent slower timing and optional visits join idle rotation',()=>{
 const {activityAt,bikeDuration,duration,cycle,bikeRoute}=require('./roam.cjs')
 assert.deepEqual([0,1,2,3].map(i=>activityAt(i,true,true)),['clean','visit','bike','clean'])
 assert.equal(activityAt(0,true,false),'clean')
 assert.equal(activityAt(1,false,true),'visit')
 assert.equal(activityAt(0,false,false),undefined)
 assert.equal(bikeDuration(),12000)
 assert.equal(bikeDuration(3000),6000)
 assert.equal(bikeDuration(45000),24000)
 assert.equal(duration(3000),3000)
 const path=bikeRoute({x:0,y:0,width:442,height:620},{x:0,width:1440,y:0,height:900},{x:120,y:220})
 for(const ms of [6000,12000,24000]){
  assert.equal(cycle(path,1500+ms/2,ms).wash.distance,path.distance/2)
  assert.equal(cycle(path,2*ms+3719,ms).done,false)
  assert.equal(cycle(path,2*ms+3720,ms).done,true)
 }
})
test('a mid-screen start reaches both bottom corners on an ultrawide display',()=>{
 const {bikeRoute,cycle,dockTime}=require('./roam.cjs')
 const area={x:1440,y:30,width:3440,height:1360}
 const home={x:2940,y:210,width:442,height:620}
 const route=bikeRoute(home,area,{x:221,y:310})
 const at=time=>cycle(route,time,24000)
 const point=p=>[p.x+p.ax,p.y+p.ay]
 assert.deepEqual(point(at(0)),[3161,520])
 assert.deepEqual(point(at(dockTime)),[4777,1287])
 assert.deepEqual(point(at(dockTime+24000)),[1543,1287])
 assert.deepEqual(point(at(2*dockTime+48720)),point(at(0)))
})

test('friend enters at bottom left without moving the host on offset displays',()=>{
 const {visitLayout}=require('./roam.cjs')
 for(const x of [-1920,0,1440])for(const dx of [0,800,1478]){
  const area={x,y:32,width:1920,height:1048}
  const bounds={x:x+dx,y:176}
  const layout=visitLayout(bounds,area,{x:202,y:278})
  assert.equal(area.x+layout.x,bounds.x+202)
  assert.equal(area.y+layout.y,bounds.y+278)
  assert.equal(layout.x+layout.left,0)
  assert.equal(layout.y+layout.bottom,area.height-96)
  assert.equal(layout.side,dx===0?1:-1)
 }
})

test('visits choose one or two distinct guests and give the second guest a turn',async()=>{
 const {pickGuests,guestOffset,speakerAt}=await import('../src/visitors.ts')
 const roster=['Lumen','Clover','Orbit','Pip']
 for(const host of roster)for(const roll of [0,.49,.5,.999]){
  const guests=pickGuests(roster,host,()=>roll)
  assert.equal(guests.length,roll<.5?1:2)
  assert.equal(new Set([host,...guests]).size,guests.length+1)
  assert.deepEqual([0,1,2,3,4].map(beat=>speakerAt(beat,guests.length)),[0,0,-1,guests.length-1,-1])
  for(const side of [-1,1]){
   assert.ok(Math.abs(guestOffset(1,side)-guestOffset(0,side))>=130)
   assert.equal(Math.sign(guestOffset(1,side)),side)
  }
 }
})

test('silent captions follow guests on both sides and stay inside the display',async()=>{
 const {bubbleShift}=await import('../src/visitors.ts')
 for(const width of [800,1440,3440]){
  assert.equal(32+bubbleShift(32,width),54)
  assert.equal(width-32+bubbleShift(width-32,width),width-54)
  for(const center of [82,170,width/2,width-170,width-82]){
   assert.equal(bubbleShift(center,width),0)
  }
 }
})

test('visit stays open until every guest has finished leaving',async()=>{
 const {exitGate}=await import('../src/visitors.ts')
 for(const count of [1,2]){
  let finished=0
  const departed=exitGate(count,()=>finished++)
  if(count===2){
   departed(1)
   departed(1)
   assert.equal(finished,0)
  }
  departed(0)
  departed(0)
  assert.equal(finished,1)
 }
})

test('Markdown files migrate once, preserve external edits and reject unsafe names',t=>{
 const fs=require('node:fs')
 const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'lumen-notes-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 const notes=require('./notes.cjs').notebook(root)
 const original={id:require('node:crypto').randomUUID(),text:'# A note\n- [ ] Lunch'}
 notes.migrate([original])
 assert.deepEqual(notes.list(),[original])
 const file=path.join(root,original.id+'.md')
 notes.save(original.id,'**Edit**',original.text)
 assert.equal(fs.readFileSync(file,'utf8'),'**Edit**')
 fs.writeFileSync(file,'Edited outside Lumen')
 notes.migrate([original])
 assert.throws(()=>notes.save(original.id,'New','**Edit**'))
 assert.throws(()=>notes.remove(original.id,'**Edit**'))
 assert.equal(fs.readFileSync(file,'utf8'),'Edited outside Lumen')
 for(const name of ['../bad','nested/name','.hidden',''])assert.throws(()=>notes.save(name,'x',null))
 fs.symlinkSync(file,path.join(root,'alias.md'))
 assert.throws(()=>notes.save('alias','x',null))
 notes.remove(original.id,'Edited outside Lumen')
 assert.deepEqual(notes.list(),[])
})
test('Markdown renders notes and toggles a task without changing code',async()=>{
 const {parseBlocks,toggleBox}=await import('../src/markdown.ts')
 const text='# Title\r\n\r\n- [ ] Ship\r\n> Quote\r\n```\r\n- [ ] example\r\n```'
 const blocks=parseBlocks(text)
 assert.deepEqual(blocks.map(b=>b.kind),['#','- [ ]','>','code'])
 const checked=toggleBox(text,blocks[1].index)
 assert.equal(checked,text.replace(' ] Ship','x] Ship'))
 assert.equal(toggleBox(checked,blocks[1].index),text)
})
test('focus progress freezes on pause and stays within bounds',async()=>{
 const {begin,progressOf,togglePause}=await import('../src/focusClock.ts')
 const session=begin(2,1000)
 assert.equal(progressOf(session,0),0)
 assert.equal(progressOf(session,61000),.5)
 assert.equal(progressOf(togglePause(session,61000),300000),.5)
 assert.equal(progressOf(session,300000),1)
})

test('split visits guarantee two distinct friends entering from opposite heights',async()=>{
 const {entrance,pickGuests}=await import('../src/visitors.ts')
 const {visitLayout}=require('./roam.cjs')
 assert.deepEqual(pickGuests(['A','B','C'],'A',()=>0,true),['B','C'])
 for(const width of [800,1440,3440])for(const x of [120,width-120]){
  const layout=visitLayout({x:-width,y:30},{width,height:800,x:-width,y:30},{x,y:400})
  const top=entrance(layout,true,0,2),bottom=entrance(layout,true,1,2)
  assert.equal(top.y+layout.y,96)
  assert.equal(bottom.y+layout.y,704)
  assert.equal(top.peek+x,x>width/2?32:width-32)
  assert.equal(top.peek,bottom.peek)
  const original=entrance(layout,false,0,1)
  assert.equal(original.peek+x,32)
  assert.equal(original.y+layout.y,704)
 }
})
test('football can run alone or join the idle rotation',()=>{
 const {activityAt}=require('./roam.cjs')
 assert.equal(activityAt(0,false,false,true),'football')
 assert.deepEqual([0,1,2,3].map(i=>activityAt(i,true,true,true)),['clean','visit','bike','football'])
})
test('boot reaches ball, shot passes below crossbar and player returns home',async()=>{
 const {shot}=await import('../src/shot.ts')
 for(const width of [500,640,800,1024,1280,1440,3440]){
  const strike=shot(2.45,width)
  assert.ok(Math.abs(strike.boot+24-(strike.ball-21))<3)
  assert.equal(strike.lift,0)
  for(let i=0;i<=125;i++){
   const frame=shot(2.45+i/100,width)
   assert.ok(frame.lift>=0)
   if(frame.ball+21>=width-167)assert.ok(frame.lift+42<145)
   for(const side of [1,-1]){
    const x=side===1?frame.ball:width-frame.ball
    assert.ok(x>21&&x<width-21)
   }
  }
  assert.ok(shot(3.7,width).scored)
  assert.ok(shot(5,width).ball>width-167)
  assert.equal(shot(8,width).arrive,0)
  assert.equal(shot(8,width).done,true)
 }
})
