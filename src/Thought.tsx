import {useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import type {Group} from 'three'

export function Thought({still}:{still:boolean}){
 const dots=useRef<Group>(null!),bulb=useRef<Group>(null!)
 const elapsed=useRef(0)
 useFrame((_,dt)=>{
  const t=still?3.5:(elapsed.current+=dt)
  dots.current.children.forEach((dot,i)=>{
   const v=Math.max(0,Math.min(1,(t-i*.34)*5))
   dot.scale.setScalar(v*(.051+i*.02))
   dot.position.y=.51+i*.22+.026*Math.sin(5*t-i)
  })
  const reveal=Math.min(1,Math.max(0,(t-2.6)*3))
  bulb.current.visible=reveal>0
  bulb.current.scale.setScalar(1-(1-reveal)**3*Math.cos(reveal*6))
  bulb.current.rotation.z=-.31+.06*Math.sin(t*5)
 })
 return <group position-z={.92}>
  <group ref={dots}>
   {[0,1,2].map(i=><mesh key={i} position-x={.94+i*.13}><sphereGeometry args={[1,12,8]}/><meshBasicMaterial color="#fff4cb"/></mesh>)}
  </group>
  <group ref={bulb} position={[1.29,1.34,0]}>
   <mesh><sphereGeometry args={[.19,20,16]}/><meshBasicMaterial color="#ffde65"/></mesh>
   <mesh position-y={-.16}><cylinderGeometry args={[.14,.08,.14,12]}/><meshBasicMaterial color="#ffde65"/></mesh>
   <mesh position-y={-.236}><cylinderGeometry args={[.084,.072,.09,12]}/><meshStandardMaterial color="#9aafdb"/></mesh>
   <mesh position={[-.061,.066,.165]}><sphereGeometry args={[.039,10,8]}/><meshBasicMaterial color="white"/></mesh>
   {[-2,-1,0,1,2].map(i=><group key={i} rotation-z={i*.84}>
    <mesh position-y={.301}><capsuleGeometry args={[.018,.07,4,8]}/><meshBasicMaterial color="#ffeb96"/></mesh>
   </group>)}
  </group>
 </group>
}
