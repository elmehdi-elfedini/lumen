import {useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import type {Group} from 'three'

import type {Cleaning} from './api'
export const wash={step:null as Cleaning|null}
const ease=(t:number)=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(t,0)))
export function stroke(progress:number){
 const phase=Math.max(0,(progress-.1)*3.6)
 const lane=Math.min(2,Math.floor(phase))
 const local=phase-lane
 const lift=ease((local-.7)/.3)
 return {
  lane,
  x:.44+.35*(lane+(lane<2?lift:0)),
  y:.91-1.64*ease(local/.7)+(lane<2?1.64*lift:0),
  lift
 }
}
const drops=Array.from({length:24},(_,i)=>({
 x:.44+.35*(i%3)+.125*Math.sin(i*7.42),
 y:.72-Math.floor(i/3)*.18+.05*Math.cos(i*3.7),
 r:.023+.021*(i%5)/4
}))

export function Squeegee(){
 const tool=useRef<Group>(null!),water=useRef<Group>(null!)
 useFrame(()=>{
  const t=wash.step?.tool==='glass'?wash.step.progress:null
  water.current.visible=t!==null
  tool.current.visible=t!==null
  if(t===null)return
  const {x,y,lift,lane}=stroke(t)
  tool.current.position.set(x,y,1.46+lift*.18)
  tool.current.rotation.z=.08*lift
  tool.current.scale.setScalar(ease(t/.06)*ease((1-t)/.06))
  water.current.children.forEach((drop,i)=>{
   const column=i%3
   const wet=column>lane?1:column<lane?0:ease((y-drops[i].y+.05)/.12)
   drop.scale.setScalar(drops[i].r*wet*ease((t-i*.002)/.054))
  })
 })
 return <>
 <group ref={water} visible={false}>
 {drops.map(({x,y},i)=><mesh key={i} position={[x,y,1.28]}>
  <sphereGeometry args={[1,10,8]}/>
  <meshPhysicalMaterial color="#9be5ff" clearcoat={1} roughness={.12} transparent opacity={.84}/>
 </mesh>)}
 </group>
 <group ref={tool} visible={false}>
  <mesh position-y={-.3}><capsuleGeometry args={[.065,.4,6,16]}/><meshStandardMaterial color="#167e88"/></mesh>
  <mesh position-y={-.12}><cylinderGeometry args={[.14,.055,.2,5]}/><meshStandardMaterial color="#adcad7" metalness={.65}/></mesh>
  <mesh><boxGeometry args={[.57,.075,.09]}/><meshStandardMaterial color="#d1e7ee" metalness={.5}/></mesh>
  <mesh position-y={.057}><boxGeometry args={[.61,.05,.068]}/><meshStandardMaterial color="#192730"/></mesh>
 </group>
 </>
}
