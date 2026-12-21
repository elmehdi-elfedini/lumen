const fs=require('node:fs')
const path=require('node:path')
const {execFileSync,spawn}=require('node:child_process')
const root=path.resolve(__dirname,'..')
const electron=require('electron')
const mac=process.platform==='darwin'
const bundle=path.join(root,'.lumen','Lumen.app')
const binary=path.join(bundle,'Contents/MacOS/Lumen')

function prepare(){
 const icon=fs.readFileSync(path.join(root,'assets/lumen.png'))
 const key=require('node:crypto').createHash('sha256').update(icon).update(fs.readFileSync(__filename))
  .update(require('electron/package.json').version+process.arch).digest('hex')
 const stamp=path.join(root,'.lumen','build-key')
 if(fs.existsSync(binary)&&fs.existsSync(stamp)&&fs.readFileSync(stamp,'utf8')===key)return
 fs.mkdirSync(path.dirname(bundle),{recursive:true})
 const stage=fs.mkdtempSync(path.join(root,'.lumen','build-'))
 try{
  const app=path.join(stage,'Lumen.app')
  const contents=path.join(app,'Contents')
  const res=path.join(contents,'Resources')
  execFileSync('ditto',[path.resolve(electron,'../../..'),app])
  fs.renameSync(path.join(contents,'MacOS/Electron'),path.join(contents,'MacOS/Lumen'))
  const plist=path.join(contents,'Info.plist')
  for(const [field,value] of Object.entries({
   CFBundleName:'Lumen',CFBundleDisplayName:'Lumen',CFBundleExecutable:'Lumen',
   CFBundleIdentifier:'local.lumen.companion',CFBundleIconFile:'Lumen.icns',
   NSMicrophoneUsageDescription:'Lumen listens for beats to animate your mascot when music mode is enabled.'
  }))execFileSync('plutil',['-replace',field,'-string',value,plist])
  execFileSync('plutil',['-remove','ElectronAsarIntegrity',plist])
  fs.unlinkSync(path.join(res,'default_app.asar'))
  // ICNS ic09 is a 512px PNG. Include a smaller notification and Dock rendition.
  const chunk=(type,data)=>{
   const header=Buffer.alloc(8)
   header.write(type)
   header.writeUInt32BE(data.length+8,4)
   return Buffer.concat([header,data])
  }
  const small=path.join(stage,'small.png')
  execFileSync('sips',['-Z','128',path.join(root,'assets/lumen.png'),'--out',small])
  fs.writeFileSync(path.join(res,'Lumen.icns'),chunk('icns',Buffer.concat([
   chunk('ic07',fs.readFileSync(small)),chunk('ic09',icon)
  ])))
  // A fixed bootstrap keeps the local signature stable across renderer rebuilds.
  const entry=path.join(res,'app')
  fs.mkdirSync(entry)
  fs.writeFileSync(path.join(entry,'package.json'),JSON.stringify({name:'Lumen',version:'1.0.0',main:'index.cjs'}))
  fs.writeFileSync(path.join(entry,'index.cjs'),"require('../../../../../electron/main.cjs')\n")
  execFileSync('codesign',['--force','--deep','--sign','-',app])
  execFileSync('codesign',['--verify','--deep','--strict',app])
  fs.rmSync(bundle,{recursive:true,force:true})
  fs.renameSync(app,bundle)
  fs.writeFileSync(stamp,key)
 }finally{fs.rmSync(stage,{recursive:true,force:true})}
}
if(mac)prepare()
if(!process.argv.includes('--prepare')){
 const child=spawn(mac?binary:electron,mac?[]:['.'],{cwd:root,stdio:'inherit'})
 child.on('exit',code=>{process.exitCode=code??1})
 for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>child.kill(signal))
}
