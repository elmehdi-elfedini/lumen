export type Session={minutes:number;end:number;remaining:number;breakTime?:boolean}
export function begin(minutes:number,now:number):Session{
 return {minutes,end:now+minutes*60000,remaining:0}
}
export function togglePause(session:Session,now:number):Session{
 if(!session.end)return {...session,end:now+session.remaining,remaining:0}
 if(now>=session.end)return session
 return {...session,end:0,remaining:session.end-now}
}
export function complete(session:Session,now:number){
 return session.end>0&&now>=session.end
}

export function progressOf(session:Session,now:number){
 const duration=session.minutes*60000
 const remaining=session.end?session.end-now:session.remaining
 return duration>0?Math.min(1,Math.max(0,1-remaining/duration)):0
}
