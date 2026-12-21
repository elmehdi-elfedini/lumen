const clamp=(value,min,max)=>Math.min(max,Math.max(min,value))
function duration(ms){
 return Number.isFinite(ms)?clamp(ms,1000,8000):3000
}
// Odd count so each spot eventually gets both tools.
const spots=[[.5,.5],[.23,.76],[.75,.24],[.75,.76],[.22,.25],[.5,.79],[.5,.22]]
function route(bounds,area,anchor,trip=0){
 const home={x:bounds.x,y:bounds.y,ax:anchor.x,ay:anchor.y}
 function point(index){
  const [u,v]=spots[index%spots.length]
  const ax=area.x+clamp(Math.round(area.width*u)-40,103,area.width-103)
  const ay=area.y+clamp(Math.round(area.height*v),103,area.height-103)
  const x=area.x+clamp(ax-area.x-Math.round(bounds.width/2),0,area.width-bounds.width)
  const y=area.y+clamp(ay-area.y-Math.round(bounds.height/2),0,area.height-bounds.height)
  return {x,y,ax:ax-x,ay:ay-y}
 }
 return {home,glass:point(trip*2),floor:point(trip*2+1)}
}
const washTime=4800,sweepTime=3600
function glide(path,elapsed,ms){
 const travel=duration(ms)
 const second=travel+washTime
 const third=second+travel+sweepTime
 const move=(from,to,start)=>{
  const t=clamp((elapsed-start)/travel,0,1)
  const eased=t*t*t*(10+t*(-15+6*t))
  const at=k=>Math.round(from[k]+(to[k]-from[k])*eased)
  return {x:at('x'),y:at('y'),ax:at('ax'),ay:at('ay'),wash:null,done:false}
 }
 if(elapsed<travel)return move(path.home,path.glass,0)
 if(elapsed<second)return {...path.glass,wash:{tool:'glass',progress:(elapsed-travel)/washTime},done:false}
 if(elapsed<second+travel)return move(path.glass,path.floor,second)
 if(elapsed<third)return {...path.floor,wash:{tool:'broom',progress:(elapsed-second-travel)/sweepTime},done:false}
 if(elapsed<third+travel)return move(path.floor,path.home,third)
 return {...path.home,wash:null,done:true}
}
module.exports={route,glide,duration,washTime,sweepTime}

// Dock at the closest bottom corner, ride both legs, then return home.
const dockTime=1500
function bikeRoute(bounds,area,anchor){
 const home={x:bounds.x,y:bounds.y,ax:anchor.x,ay:anchor.y}
 const direction=bounds.x+anchor.x<area.x+area.width/2?1:-1
 const corner=left=>({
  x:area.x+(left?0:area.width-bounds.width),y:area.y+area.height-bounds.height,
  ax:left?103:bounds.width-103,ay:bounds.height-103
 })
 return {home,start:corner(direction===1),end:corner(direction!==1),direction,distance:area.width-206}
}
function bikeDuration(ms){
 return Number.isFinite(ms)?clamp(ms,6000,24000):12000
}
function activityAt(index,move=true,visits=false,football=false){
 const options=[...(move?['clean']:[]),...(visits?['visit']:[]),...(move?['bike']:[]),...(football?['football']:[])]
 return options[index%options.length]
}
function cycle(path,elapsed,ms){
 const travel=bikeDuration(ms),turn=720,total=2*travel+turn
 const t=clamp(elapsed-dockTime,0,total)
 const returning=t>=travel+turn
 const ease=v=>v*v*(3-2*v)
 const u=returning?(t-travel-turn)/travel:Math.min(1,t/travel)
 // Short acceleration ramps keep most of the ride at a steady pace.
 const progress=u<.1?u*u/.18:u>.9?1-(1-u)**2/.18:(u-.05)/.9
 const fraction=returning?1-progress:progress
 const mix=(a,b,v)=>Object.fromEntries(['x','y','ax','ay'].map(k=>[k,Math.round(a[k]+(b[k]-a[k])*v)]))
 const dock=ease(clamp(Math.min(elapsed,2*dockTime+total-elapsed)/dockTime,0,1))
 const pos=dock<1?mix(path.home,path.start,dock):mix(path.start,path.end,fraction)
 const yaw=(path.direction===1?0:Math.PI)-path.direction*Math.PI*ease(clamp((t-travel)/turn,0,1))
 return {...pos,wash:{tool:'bike',distance:path.distance*(returning?2-fraction:fraction),yaw},done:elapsed>=2*dockTime+total}
}
module.exports={...module.exports,bikeRoute,bikeDuration,activityAt,cycle,dockTime}

// The guest travels in work-area coordinates while the host stays in place.
function visitLayout(bounds,area,anchor){
 const x=bounds.x+anchor.x-area.x,y=bounds.y+anchor.y-area.y
 return {x,y,width:area.width,height:area.height,left:-x,bottom:area.height-y-96,side:x>area.width/2?-1:1}
}
module.exports.visitLayout=visitLayout
