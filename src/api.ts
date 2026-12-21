export type VisitLayout={activity:'visit'|'football';width:number;height:number;id:number;x:number;y:number;left:number;bottom:number;side:number}
export type Cleaning={tool:'glass'|'broom';progress:number}
export type Ride={tool:'bike';distance:number;yaw:number}
export type Mood='THINKING'|'RIDING'|'HEADPHONES'|'SWEEPING'|'DANCING'|'IDLE'|'LISTENING'|'SEARCHING_SKILLS'|'WORKING'|'NEEDS_APPROVAL'|'CELEBRATING'|'ERROR'
export type Skill={name:string;digest:string;bin:string;args:string[];description:string}
export type Catalog={root:string;pin:boolean;shortcut:string;problem:string;skills:Skill[]}
type Listen<T>=(fn:(value:T)=>void)=>()=>void
interface Bridge{
  notesList():Promise<import('./notebook').Note[]>
  notesSave(id:string,text:string,previous:string|null):Promise<void>
  notesDelete(id:string,previous:string):Promise<void>
  notesFolder():Promise<void>
  notesMigrate(notes:import('./notebook').Note[]):Promise<void>
  micStatus():Promise<string>
  micRequest():Promise<string>
  micSettings():Promise<void>
  micNotice():Promise<void>
  reviewMic:Listen<void>
  enableMic:Listen<void>
  visitFinished(id:number):Promise<void>
  roam(enabled:boolean|'once'|'bike'|'visit'|'football',ms?:number,rideMs?:number,visits?:boolean,football?:boolean):Promise<void>
  walking:Listen<false|'bike'|'clean'|VisitLayout>
  wash:Listen<Cleaning|Ride|null>
  status():Promise<Catalog>
  choose():Promise<void>
  pin():Promise<void>
  hit(active:boolean):Promise<void>
  drag(start:boolean):Promise<void>
  find(query:string):Promise<Skill[]>
  select(digest:string):Promise<void>
  run(digest:string,args:string[]):Promise<void>
  cancel():Promise<void>
  cursor:Listen<{x:number;y:number;anchor?:{x:number;y:number}}>
  catalog:Listen<Catalog>
  wake:Listen<void>
  log:Listen<string>
  exit:Listen<number>
}
type Tween=Record<string,number|string>
interface Timeline {to(target:object,params:Tween,at?:number):Timeline;kill():void}
declare global{
 interface Window {
  lumen?:Bridge
  motionEngine?:{timeline():Timeline;fromTo(target:object,start:Tween,end:Tween):{kill():void}}
 }
}
export const pointer={x:-1,y:-1,over:false,drag:false}
