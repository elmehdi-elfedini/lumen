import {useLayoutEffect,useMemo,useRef,type RefObject} from 'react'
import {Canvas,useFrame} from '@react-three/fiber'
import * as T from 'three'
import {shot} from './shot'
import type {VisitLayout} from './api'

type Props={layout:VisitLayout;actor:RefObject<HTMLDivElement|null>;score:(value:boolean)=>void}
const gold=(1+Math.sqrt(5))/2
const patches=[-1,1].flatMap(i=>[-1,1].flatMap(j=>
 [[0,i,j*gold],[i,j*gold,0],[j*gold,0,i]].map(v=>{
  const normal=new T.Vector3(...v).normalize()
  return {position:normal.clone().multiplyScalar(20.9),rotation:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),normal)}
 })))
function Ball(){
 return <>
  <mesh><sphereGeometry args={[21,32,20]}/><meshStandardMaterial color="#fffdf1" roughness={.61}/></mesh>
  {patches.map((p,i)=><mesh key={i} position={p.position} quaternion={p.rotation}>
   <circleGeometry args={[7.8,5]}/><meshBasicMaterial color="#152032"/>
  </mesh>)}
 </>
}
function Goal(){
 const outline=useMemo(()=>{
  const shape=new T.Shape()
  shape.moveTo(0,0);shape.lineTo(134,0);shape.lineTo(91,145);shape.lineTo(0,145);shape.closePath()
  return shape
 },[])
 const net=useMemo(()=>{
  const points:number[]=[]
  for(let i=0;i<=10;i++){
   const t=i/10
   points.push(0,145*t,0,134-43*t,145*t,0,134*t,0,0,91*t,145,0)
  }
  return new Float32Array(points)
 },[])
 return <>
  <mesh position-z={-3}><shapeGeometry args={[outline]}/><meshBasicMaterial color="#071b35" transparent opacity={.22}/></mesh>
  <lineSegments>
   <bufferGeometry><bufferAttribute attach="attributes-position" args={[net,3]}/></bufferGeometry>
   <lineBasicMaterial color="white" transparent opacity={.76}/>
  </lineSegments>
  {[[0,73,7,150,0],[46,145,98,7,0],[113,72,5,154,.29],[67,2,137,5,0]].map(([x,y,w,h,angle],i)=>
   <mesh key={i} position={[x,y,2]} rotation-z={angle}>
    <boxGeometry args={[w,h,4]}/><meshStandardMaterial color="#e6f4ff"/>
   </mesh>)}
  {[4,138].map(y=><mesh key={y} position={[0,y,5]}><boxGeometry args={[9,11,4]}/><meshBasicMaterial color="#ff623e"/></mesh>)}
 </>
}
function Boot(){
 return <>
  <mesh scale={[24,12,11]}><sphereGeometry args={[1,20,12]}/><meshStandardMaterial color="#ff653e"/></mesh>
  <mesh position-y={-7} scale={[24,6,11]}><sphereGeometry args={[1,16,8]}/><meshStandardMaterial color="#19263b"/></mesh>
  {[-6,2].map(x=><mesh key={x} position={[x,3,10]} rotation-z={-.34}><boxGeometry args={[4,10,2]}/><meshBasicMaterial color="white"/></mesh>)}
 </>
}
function Pitch({layout,actor,score}:Props){
 const ball=useRef<T.Group>(null!),goal=useRef<T.Group>(null!),shadow=useRef<T.Mesh>(null!)
 const boots=useRef<T.Group>(null!),front=useRef<T.Group>(null!),back=useRef<T.Group>(null!)
 const elapsed=useRef(0),scored=useRef(false),finished=useRef(false)
 const {width,height,x,y,side,id}=layout
 useFrame((_,dt)=>{
  if(finished.current)return
  elapsed.current+=Math.min(dt,.08)
  const state=shot(elapsed.current,width)
  const {player,arrive,opacity,kick,run,flight,impact,lift}=state
  const target=side===1?player:width-player
  if(actor.current)actor.current.style.translate=
   ((target-x)*arrive)+'px '+((height-100-y)*arrive+5*run-10*kick)+'px'
  ball.current.position.set(state.ball,21+lift,25)
  ball.current.rotation.z=-flight*17+impact
  ball.current.scale.setScalar(opacity)
  goal.current.scale.set(opacity*(1+.18*impact),opacity,1)
  shadow.current.position.x=state.ball
  const size=opacity*(1-lift/210);shadow.current.scale.set(26*size,5*size,1)
  boots.current.visible=arrive>.99&&elapsed.current<3.7
  front.current.position.set(state.boot,14+18*run+3*kick,1)
  front.current.rotation.z=-.8*run+1.15*kick
  back.current.position.x=player-21
  if(state.scored!==scored.current){scored.current=state.scored;score(state.scored)}
  if(state.done){finished.current=true;void window.lumen?.visitFinished(id)}
 })
 return <group position={[-side*width/2,-122,0]} scale={[side,1,1]}>
  <ambientLight intensity={1.65}/>
  <directionalLight position={[-200,300,350]} intensity={2.4}/>
  <group ref={goal} position-x={width-167}><Goal/></group>
  <mesh ref={shadow} position-y={1}><circleGeometry args={[1,24]}/><meshBasicMaterial transparent opacity={.25} color="#061128"/></mesh>
  <group ref={ball}><Ball/></group>
  <group ref={boots}>
   <group ref={back} position-y={14}><Boot/></group>
   <group ref={front}><Boot/></group>
  </group>
 </group>
}
export function Football(props:Props){
 const {actor,score}=props
 useLayoutEffect(()=>{
  const element=actor.current
  return ()=>{if(element)element.style.translate='';score(false)}
 },[actor,score])
 return <div aria-hidden="true" style={{position:'fixed',bottom:0,left:0,width:'100%',height:292,pointerEvents:'none'}}>
  <Canvas orthographic camera={{zoom:1,position:[0,0,500],far:1000}} dpr={[1,1.5]} gl={{alpha:true,antialias:true}}>
   <Pitch {...props}/>
  </Canvas>
 </div>
}
