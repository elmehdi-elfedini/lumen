import {useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'

export const ride={distance:0,yaw:0}
const radius=.47
const tire='#1f2534',metal='#c4dce8',paint='#ff623e'
type XY=[number,number]
function Tube({a,b,color=paint,r=.046,z=0}:{a:XY;b:XY;color?:string;r?:number;z?:number}){
 const dx=b[0]-a[0],dy=b[1]-a[1]
 return <mesh position={[(a[0]+b[0])/2,(a[1]+b[1])/2,z]} rotation-z={-Math.atan2(dx,dy)}>
  <cylinderGeometry args={[r,r,Math.hypot(dx,dy),10]}/>
  <meshStandardMaterial color={color} metalness={.28} roughness={.33}/>
 </mesh>
}
function Wheel({x}:{x:number}){
 const hub=useRef<T.Group>(null!)
 useFrame(()=>{hub.current.rotation.z=-ride.distance/(56*radius)})
 return <group position={[x,-.94,0]} ref={hub}>
  <mesh><torusGeometry args={[radius-.04,.052,10,40]}/><meshStandardMaterial color={tire}/></mesh>
  <mesh><torusGeometry args={[radius-.096,.021,8,40]}/><meshBasicMaterial color="#e6e7ff"/></mesh>
  {[0,1,2,3,4].map(i=><mesh key={i} rotation-z={i*Math.PI/5}>
   <boxGeometry args={[.016,.77,.018]}/><meshStandardMaterial color={metal}/>
  </mesh>)}
  <mesh position={[.28,.12,0]}><sphereGeometry args={[.046]}/><meshBasicMaterial color="#ffbf47"/></mesh>
 </group>
}

function Pedal({side,coat}:{side:number;coat:string}){
 const pedal=useRef<T.Group>(null!),crank=useRef<T.Mesh>(null!)
 const shin=useRef<T.Mesh>(null!),thigh=useRef<T.Mesh>(null!)
 useFrame(()=>{
  const a=-ride.distance/(56*radius*2.6)+(side===1?0:Math.PI)
  const x=-.1+.19*Math.cos(a),y=-.94+.19*Math.sin(a)
  pedal.current.position.set(x,y,side*.23)
  crank.current.position.set((x-.1)/2,(y-.94)/2,side*.17)
  crank.current.rotation.z=a
  // Equal-length legs bend toward the front wheel.
  const hipX=-.34,hipY=-.24,dx=x-hipX,dy=y+.09-hipY
  const d=Math.hypot(dx,dy),h=Math.sqrt(Math.max(0,.51**2-d*d/4))
  const kx=hipX+dx/2-dy*h/d,ky=hipY+dy/2+dx*h/d
  thigh.current.position.set((hipX+kx)/2,(hipY+ky)/2,side*.23)
  thigh.current.rotation.z=Math.atan2(ky-hipY,kx-hipX)
  shin.current.position.set((x+kx)/2,(y+.09+ky)/2,side*.23)
  shin.current.rotation.z=Math.atan2(y+.09-ky,x-kx)
 })
 return <>
  <mesh ref={crank}><boxGeometry args={[.22,.055,.06]}/><meshStandardMaterial color={metal}/></mesh>
  {[shin,thigh].map((ref,i)=><mesh key={i} ref={ref}>
   <boxGeometry args={[.53,.11,.115]}/><meshStandardMaterial color={i?coat:'#343850'}/>
  </mesh>)}
  <group ref={pedal}>
   <mesh><boxGeometry args={[.27,.045,.15]}/><meshStandardMaterial color={tire}/></mesh>
   <mesh position={[.05,.102,0]} scale={[.18,.1,.12]}><sphereGeometry/><meshStandardMaterial color={coat}/></mesh>
  </group>
 </>
}
export function Bicycle({coat}:{coat:string}){
 const frame=useRef<T.Group>(null!)
 useFrame(()=>{frame.current.rotation.y=ride.yaw})
 const rear:XY=[-.84,-.94],front:XY=[.84,-.94],seat:XY=[-.34,-.32],bars:XY=[.54,-.33],hub:XY=[-.1,-.94]
 return <group ref={frame}>
  <Wheel x={rear[0]}/><Wheel x={front[0]}/>
  <Tube a={rear} b={seat}/><Tube a={rear} b={hub}/><Tube a={seat} b={hub}/>
  <Tube a={seat} b={bars}/><Tube a={hub} b={bars}/><Tube a={front} b={bars}/>
  <Tube a={bars} b={[.49,-.07]} color={metal}/>
  <Tube a={[-.53,-.26]} b={[-.15,-.26]} color={tire} r={.07}/>
  <mesh position={[.49,-.07,0]}><boxGeometry args={[.1,.09,.88]}/><meshStandardMaterial color={tire}/></mesh>
  <mesh rotation-x={Math.PI/2} position={[-.1,-.94,0]}><cylinderGeometry args={[.135,.135,.28,24]}/><meshStandardMaterial color="#434762"/></mesh>
  {[-1,1].map(side=><group key={side}>
   <Pedal side={side} coat={coat}/>
   <mesh position={[.49,-.04,.35*side]} scale={[.14,.14,.16]}><sphereGeometry/><meshStandardMaterial color={coat}/></mesh>
   <Tube a={[.04,.2]} b={[.49,-.04]} color={coat} r={.09} z={side*.35}/>
  </group>)}
 </group>
}
