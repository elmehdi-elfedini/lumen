const {Notification,systemPreferences,shell,app,BrowserWindow,Tray,Menu,nativeImage,globalShortcut,screen,dialog,ipcMain}=require('electron')
const path=require('node:path')
const fs=require('node:fs')
const {discover,rank,verify,launch}=require('./skills.cjs')
const project=path.resolve(__dirname,'..')
app.setName('Lumen')
if(process.platform==='darwin'){
  const profile=path.join(app.getPath('appData'),'lumen-companion')
  fs.mkdirSync(profile,{recursive:true})
  app.setPath('userData',profile)
  app.setPath('sessionData',profile)
}
const settings=path.join(app.getPath('userData'),'preferences.json')
let prefs={root:path.join(project,'skills'),pin:true}
try{Object.assign(prefs,JSON.parse(fs.readFileSync(settings,'utf8')))}catch{}
let win,tray,stop,drag,watcher,refreshTimer,shortcut='',interactive=false,busy=false
const {route,glide,bikeRoute,cycle,activityAt,visitLayout}=require('./roam.cjs')
let visitSerial=0,visitHome,excursion,roaming,trip=0,idleIndex=0
function halt(){
 if(!excursion&&!visitHome)return
 clearInterval(excursion)
 excursion=undefined
 if(visitHome){
  anchor=visitHome.anchor
  if(!win.isDestroyed()){
   win.setBounds(visitHome.bounds)
   updateCursor()
  }
  visitHome=undefined
 }
 send('wash',null)
 send('walking',false)
}
function walk(ms,rideMs,activity,manual=false){
 if(drag||busy||stop||(!manual&&interactive)||excursion||visitHome){
  if(manual)send('walking',false)
  return
 }
 if(!manual)idleIndex++
 const bounds=win.getBounds()
 const area=screen.getDisplayMatching(bounds).workArea
 if(activity==='visit'||activity==='football'){
  const layout=visitLayout(bounds,area,anchor)
  layout.activity=activity
  layout.id=++visitSerial
  visitHome={bounds,anchor,id:layout.id}
  anchor={x:layout.x,y:layout.y}
  win.setBounds(area)
  updateCursor()
  send('walking',layout)
  return
 }
 const bike=activity==='bike'
 const path=bike?bikeRoute(bounds,area,anchor):route(bounds,area,anchor,trip++)
 const start=performance.now()
 send('walking',bike?'bike':'clean')
 let previous=screen.getCursorScreenPoint()
 excursion=setInterval(()=>{
  const cursor=screen.getCursorScreenPoint()
  const [x,y]=win.getPosition()
  const near=Math.hypot(cursor.x-x-anchor.x,cursor.y-y-anchor.y)<126
  const moved=cursor.x!==previous.x||cursor.y!==previous.y
  previous=cursor
  if(drag||busy||stop||(!manual&&moved&&near)){
   halt()
   return
  }
  const next=(bike?cycle:glide)(path,performance.now()-start,bike?rideMs:ms)
  anchor={x:next.ax,y:next.ay}
  if(x!==next.x||y!==next.y)win.setPosition(next.x,next.y)
  send('wash',next.wash)
  if(next.done)halt()
 },16)
}
let anchor
function updateCursor(cursor=screen.getCursorScreenPoint()){
 const [x,y]=win.getPosition()
 send('cursor',{x:cursor.x-x,y:cursor.y-y,anchor})
}
let catalog=[],problem='',lastSnapshot='',pending='',timer
const send=(event,data)=>{if(win&&!win.isDestroyed())win.webContents.send(event,data)}
const publicSkill=({name,digest,bin,args,description})=>({name,digest,bin,args,description})
const snapshot=()=>({...prefs,shortcut,problem,skills:catalog.map(publicSkill)})
async function refresh(){
  const root=prefs.root
  let next=[],error=''
  try{next=await discover(root)}catch(e){error=e.message}
  if(root!==prefs.root)return
  catalog=next;problem=error
  const current=JSON.stringify(snapshot())
  if(current!==lastSnapshot){lastSnapshot=current;send('catalog',snapshot())}
}
function watch(){
  watcher?.close()
  try{
    watcher=fs.watch(prefs.root,{recursive:true},()=>{
      clearTimeout(refreshTimer);refreshTimer=setTimeout(refresh,250)
    })
    watcher.on('error',()=>watcher?.close())
  }catch{}
  refresh()
}
function save(){
  fs.mkdirSync(path.dirname(settings),{recursive:true})
  fs.writeFileSync(settings,JSON.stringify(prefs))
  menu();send('catalog',snapshot())
}
function summon(){
  halt()
  win.show();win.focus();send('wake')
}
async function folder(){
  if(busy||stop)return
  const selection=await dialog.showOpenDialog(win,{properties:['openDirectory']})
  if(selection.canceled||busy||stop)return
  prefs.root=fs.realpathSync(selection.filePaths[0])
  catalog=[];pending='';save();watch()
}
function pin(){
  prefs.pin=!prefs.pin;win.setAlwaysOnTop(prefs.pin);save()
}
function menu(){
  tray.setContextMenu(Menu.buildFromTemplate([
    {label:'Summon Lumen '+shortcut,click:summon},
    {label:'Always on top',type:'checkbox',checked:prefs.pin,click:pin},
    {label:'Choose skills folder…',click:folder},
    {label:'Quit Lumen',click:()=>app.quit()}
  ]))
}
function hit(value){
  if(interactive===value)return
  interactive=value
  win.setIgnoreMouseEvents(!value,{forward:true})
}
function bind(channel,fn){
  ipcMain.handle(channel,(event,...args)=>{
    if(event.senderFrame!==win.webContents.mainFrame)throw Error('Unexpected frame')
    return fn(...args)
  })
}
const {requestMicrophone}=require('./microphone.cjs')
const mac=process.platform==='darwin'
const micStatus=()=>mac?systemPreferences.getMediaAccessStatus('microphone'):'unknown'
bind('mic-status',micStatus)
bind('mic-request',()=>mac?requestMicrophone(systemPreferences):'granted')
bind('mic-settings',async()=>{
  if(mac)await shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_Microphone')
})
let notice
bind('mic-notice',()=>{
  if(!mac||!Notification.isSupported())return
  notice?.close()
  notice=new Notification({
    title:'Lumen · Dance to music',
    icon:path.join(project,'assets','lumen.png'),
    body:'Click to review microphone access for beat detection.',
    actions:[{type:'button',text:micStatus()==='denied'?'Open Settings':'Enable microphone'}]
  })
  const review=()=>{
    summon()
    send('review-mic')
  }
  notice.once('click',review)
  notice.once('action',()=>{summon();send('enable-mic')})
  notice.on('failed',()=>send('review-mic'))
  notice.show()
})
bind('visit-finished',id=>{if(visitHome&&visitHome.id===id)halt()})
bind('roam',(enabled,ms,rideMs,visits,football)=>{
 clearTimeout(roaming);roaming=undefined
 halt()
 if(['once','bike','visit','football'].includes(enabled)){
  walk(ms,rideMs,enabled==='once'?'clean':enabled,true)
  return
 }
 if(enabled!==true&&visits!==true&&football!==true)return
 const schedule=()=>{
  if(!roaming)return
  walk(ms,rideMs,activityAt(idleIndex,enabled===true,visits===true,football===true))
  roaming=setTimeout(schedule,60000)
 }
 roaming=setTimeout(schedule,12000)
})
const noteRoot=path.join(app.getPath('userData'),'Notes')
const notebook=require('./notes.cjs').notebook(noteRoot)
bind('notes-list',()=>notebook.list())
bind('notes-save',(id,text,previous)=>notebook.save(id,text,previous))
bind('notes-migrate',notes=>notebook.migrate(notes))
bind('notes-delete',(id,previous)=>notebook.remove(id,previous))
bind('notes-folder',async()=>{
 notebook.ensure()
 const error=await shell.openPath(noteRoot)
 if(error)throw Error(error)
})
bind('status',snapshot)
bind('choose',folder)
bind('pin',pin)
bind('hit',v=>hit(!!v||!!drag))
bind('drag',start=>{
  if(start){
    halt()
    const p=screen.getCursorScreenPoint(),b=win.getBounds()
    drag={x:p.x-b.x-anchor.x,y:p.y-b.y-anchor.y};hit(true)
  }else drag=null
})
bind('find',query=>{
  if(typeof query!=='string'||query.length>512)throw Error('Invalid search')
  const results=rank(catalog,query).slice(0,5)
  return results.map(publicSkill)
})
bind('select',digest=>{
  if(!catalog.some(s=>s.digest===digest))throw Error('Skill unavailable')
  pending=digest
})
bind('cancel',()=>stop?.())
bind('run',async(digest,args)=>{
  if(busy||stop||!pending||digest!==pending)throw Error('Select an available skill first')
  pending='';busy=true
  try{
    const skill=await verify(prefs.root,digest,args)
    let buffer=''
    const flush=()=>{if(buffer){send('log',buffer);buffer=''}}
    const interval=setInterval(flush,80)
    try{
      stop=launch(skill,args,data=>{buffer=(buffer+data).slice(-32768)},code=>{
        clearInterval(interval);flush();stop=null;send('exit',code)
      })
    }catch(e){clearInterval(interval);throw e}
  }finally{busy=false}
})
app.whenReady().then(async()=>{
  const mascot=nativeImage.createFromPath(path.join(project,'assets','lumen.png'))
  if(mascot.isEmpty())throw Error('Lumen icon missing')
  app.dock?.setIcon(mascot)
  const area=screen.getPrimaryDisplay().workArea
  const width=Math.min(area.width,442),height=Math.min(area.height,620)
  anchor={x:width-111,y:height-108}
  win=new BrowserWindow({icon:mascot,title:"Lumen",width,height,x:area.x+area.width-width,y:area.y+area.height-height,
    transparent:true,frame:false,alwaysOnTop:true,hasShadow:false,resizable:false,skipTaskbar:true,
    backgroundColor:'#00000000',show:false,webPreferences:{
      preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false
    }})
  win.setAlwaysOnTop(prefs.pin)
  win.setIgnoreMouseEvents(true,{forward:true})
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',event=>event.preventDefault())
  win.webContents.on('render-process-gone',()=>{clearTimeout(roaming);halt()})
  win.webContents.on('did-start-navigation',()=>{drag=null;clearTimeout(roaming);halt()})
  win.on('blur',()=>{drag=null})
  for(const key of ['Control+Space','Alt+Space']){
    if(globalShortcut.register(key,summon)){shortcut=key;break}
  }
  tray=new Tray(mascot.resize({width:18,height:18,quality:'best'}));tray.setToolTip('Lumen');menu()
  tray.on('double-click',summon)
  watch()
  setInterval(refresh,15000).unref()
  await win.loadFile(path.join(project,'dist','index.html'))
  win.showInactive()
  timer=setInterval(()=>{
    const cursor=screen.getCursorScreenPoint()
    if(drag){
      const a=screen.getDisplayNearestPoint(cursor).workArea
      const [w,h]=win.getSize()
      const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
      const ax=clamp(cursor.x-drag.x,a.x+103,a.x+a.width-103)
      const ay=clamp(cursor.y-drag.y,a.y+103,a.y+a.height-103)
      const x=clamp(ax-w+111,a.x,a.x+a.width-w)
      const y=clamp(ay-(ay<a.y+a.height/2?108:h-108),a.y,a.y+a.height-h)
      anchor={x:ax-x,y:ay-y}
      win.setPosition(x,y)
    }
    updateCursor(cursor)
  },32)
})
app.on('activate',()=>{if(win&&!win.isDestroyed())summon()})
app.on('window-all-closed',()=>app.quit())
app.on('will-quit',()=>{
  clearTimeout(roaming);halt();clearInterval(timer);watcher?.close();globalShortcut.unregisterAll();stop?.('SIGKILL');tray?.destroy()
})
