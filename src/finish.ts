export const tunes={
 Bloom:[523.25,659.25,784,987.77,1174.66,1568],
 Breeze:[659.25,880,987.77,1318.51],
 Velvet:[392,493.88,587.33,739.99,880]
}
export type Tune=keyof typeof tunes
export function savedTune():Tune{
 const name=localStorage.finishTune
 return Object.hasOwn(tunes,name)?name:'Bloom'
}
let context:AudioContext|undefined
let output:GainNode|undefined
export async function prepareAudio(){
 context??=new AudioContext()
 if(context.state!=='running')await context.resume()
 return context
}
export function silence(){
 if(output&&context)output.gain.setTargetAtTime(0,context.currentTime,.025)
}
export async function fanfare(tune:Tune){
 const ctx=await prepareAudio()
 silence()
 const master=ctx.createGain()
 output=master
 master.gain.value=.16
 master.connect(ctx.destination)
 const melody=tunes[tune]
 melody.forEach((hz,i)=>{
  const last=i===melody.length-1
  const start=ctx.currentTime+.02+i*.145+(last?.12:0)
  const length=last?1.55:.9
  // A warm fundamental, a soft bell overtone and a quiet octave below.
  for(const [ratio,volume] of [[1,.56],[2.006,.12],[.5,.28]]){
   const osc=ctx.createOscillator(),env=ctx.createGain()
   osc.frequency.value=hz*ratio
   env.gain.setValueAtTime(0,start)
   env.gain.linearRampToValueAtTime(volume,start+.018)
   env.gain.exponentialRampToValueAtTime(.0001,start+length)
   osc.connect(env).connect(master)
   osc.start(start);osc.stop(start+length+.01)
  }
 })
}
