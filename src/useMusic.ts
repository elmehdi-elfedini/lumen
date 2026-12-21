import {useEffect,useRef,useState} from 'react'
import {toast} from './Alerts'
import {Rhythm} from './rhythm'

export const music={pulse:0}
export function useMusic(){
 const [permission,update]=useState('unknown')
 const blocked=permission==='denied'||permission==='restricted'
 useEffect(()=>{
  const refresh=()=>window.lumen?.micStatus().then(update)
  refresh()
  window.addEventListener('focus',refresh)
  return ()=>window.removeEventListener('focus',refresh)
 },[])
 async function settings(){
  try{await window.lumen?.micSettings()}
  catch{toast.error('Open System Settings → Privacy & Security → Microphone')}
 }
 const [enabled,set]=useState(false)
 const [active,live]=useState(false)
 const [dancing,dance]=useState(false)
 const [manual,force]=useState(false)
 const context=useRef<AudioContext|null>(null)
 function toggle(){
  if(enabled){set(false);return}
  if(context.current)return
  context.current=new AudioContext()
  set(true)
 }
 useEffect(()=>{
  const ctx=context.current
  if(!enabled||!ctx)return
  let disposed=false,stream:MediaStream|undefined,timer:number|undefined
  async function start(audio:AudioContext){
   try{
    await audio.resume()
    if(disposed)return
    const status=await window.lumen?.micRequest()
    if(disposed)return
    if(status&&status!=='granted'){
     update(status)
     set(false)
     toast('Microphone access is off',{duration:10000,action:{label:'Open Settings',onClick:()=>void settings()}})
     return
    }
    update('granted')
    stream=await navigator.mediaDevices.getUserMedia({
      audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false
    })
    if(disposed){stream.getTracks().forEach(t=>t.stop());return}
    stream.getAudioTracks()[0].onended=()=>set(false)
    const analyser=audio.createAnalyser()
    analyser.fftSize=2048
    analyser.smoothingTimeConstant=.18
    audio.createMediaStreamSource(stream).connect(analyser)
    const bins=new Uint8Array(analyser.frequencyBinCount)
    const end=Math.ceil(210*analyser.fftSize/audio.sampleRate)
    const rhythm=new Rhythm()
    live(true)
    timer=window.setInterval(()=>{
     analyser.getByteFrequencyData(bins)
     let energy=0
     for(let i=1;i<end;i++)energy+=bins[i]
     const sample=rhythm.sample(energy/(end-1),performance.now())
     if(sample.beat)music.pulse=1
     dance(sample.dancing)
    },32)
   }catch{
    if(!disposed){toast.error('Microphone unavailable',{description:'Check microphone access in System Settings'});set(false)}
   }
  }
  void start(ctx)
  return ()=>{
   disposed=true
   clearInterval(timer)
   stream?.getTracks().forEach(t=>t.stop())
   void ctx.close()
   context.current=null
   live(false);dance(false);music.pulse=0
  }
 },[enabled])
 return {enabled,active,toggle,blocked,permission,settings,dancing:dancing||manual,manual,force}
}
