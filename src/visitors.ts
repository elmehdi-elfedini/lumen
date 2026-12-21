export function pickGuests<T>(roster:readonly T[],host:T,random=Math.random,pair=false){
 const pool=roster.filter(name=>name!==host)
 const count=Math.min(pool.length,!pair&&random()<.5?1:2)
 return Array.from({length:count},()=>pool.splice(Math.floor(random()*pool.length),1)[0])
}

export function guestOffset(index:number,side:number){
 return side*(134+index*131)
}

export function speakerAt(beat:number,count:number){
 if(beat===0||beat===1)return 0
 if(beat===3)return count-1
 return -1
}

// The short opening lines need extra room while a guest is peeking in.
export function bubbleShift(center:number,width:number){
 return Math.max(54,Math.min(width-54,center))-center
}

export function exitGate(count:number,finish:()=>void){
 const remaining=new Set(Array.from({length:count},(_,i)=>i))
 return (index:number)=>{
  if(remaining.delete(index)&&!remaining.size)finish()
 }
}

export function entrance(layout:{x:number;y:number;width:number;bottom:number;side:number},split:boolean,index:number,count:number){
 // Use the edge opposite the host so both approaches have room to play out.
 const direction=split?-layout.side:1
 const edge=direction===1?-layout.x:layout.width-layout.x
 const top=split&&index===0
 const y=top?96-layout.y:layout.bottom-(split?0:(count-1-index)*119)
 return {direction,top,y,start:edge-75*direction,peek:edge+32*direction,inside:edge+82*direction}
}
