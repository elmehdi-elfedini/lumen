import {useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import type {Group} from 'three'
import {wash} from './Squeegee'

export function sweepPose(t:number){
 const phase=t*Math.PI*8
 const angle=.14+.44*Math.cos(phase)
 // Lift the bristles during the return stroke.
 const lift=Math.max(0,-Math.sin(phase))
 return {x:.7+.16*Math.cos(phase),y:-1.35+1.14*Math.cos(angle)+.19*lift,angle}
}

export function Broom(){
 const tool=useRef<Group>(null!),dust=useRef<Group>(null!)
 useFrame(()=>{
  const step=wash.step
  tool.current.visible=dust.current.visible=step?.tool==='broom'
  if(step?.tool!=='broom')return
  const t=step.progress
  const {x,y,angle}=sweepPose(t)
  tool.current.position.set(x,y,1)
  tool.current.rotation.z=angle
  tool.current.scale.setScalar(Math.min(1,t*14,(1-t)*14))
  dust.current.children.forEach((speck,i)=>{
   const pass=Math.floor(i/4)
   const progress=Math.min(1,Math.max(0,(t*4-pass-.08-.04*(i%4))*2.5))
   speck.position.set(1.17-.26*(i%4)-progress*.68,-1.34+.035*(i%3)+.13*Math.sin(progress*Math.PI),.82)
   speck.scale.setScalar(.033*Math.min(1,t*15)*(1-progress))
  })
 })
 return <>
 <group ref={tool} visible={false}>
  <mesh position-y={-.1}><capsuleGeometry args={[.045,1.22,6,12]}/><meshStandardMaterial color="#be8352"/></mesh>
  <mesh position-y={-.84}><cylinderGeometry args={[.075,.31,.47,16]}/><meshStandardMaterial color="#f3c576"/></mesh>
  <mesh position-y={-.77}><cylinderGeometry args={[.164,.206,.08,16]}/><meshStandardMaterial color="#a64e32"/></mesh>
  {[-2,-1,0,1,2].map(n=><mesh key={n} position={[.11*n,-1.04,0]} rotation-z={n*.16}>
   <capsuleGeometry args={[.05,.17,4,8]}/><meshStandardMaterial color="#efb85a"/>
  </mesh>)}
 </group>
 <group ref={dust} visible={false}>
  {Array.from({length:16},(_,i)=><mesh key={i}><icosahedronGeometry/><meshBasicMaterial color={i%2?'#ffe1a1':'#bd9570'}/></mesh>)}
 </group>
 </>
}
