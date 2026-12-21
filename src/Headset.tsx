import {useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {useReducedMotion} from 'framer-motion'
import {RoundedBox} from '@react-three/drei'
import type {Group} from 'three'
import {headsetPose} from './headsetPose'
import {music} from './useMusic'

export function Headset({elapsed,coat}:{elapsed:{current:number};coat:string}){
 const phones=useRef<Group>(null!)
 const seat=useRef<Group>(null!)
 useFrame(()=>{
  const pose=headsetPose(elapsed.current)
  const g=phones.current
  g.visible=pose.visible
  g.position.set(pose.x,pose.y,pose.z)
  g.scale.setScalar(pose.scale)
  g.rotation.z=(1-pose.fit)*-.15
  seat.current.position.y=-.24*(1-pose.sit)
 })
 return <>
 <group ref={seat}>
  <RoundedBox args={[1.81,.28,1.18]} radius={.13} position={[0,-1.24,0]}><meshStandardMaterial color="#414263"/></RoundedBox>
  <RoundedBox args={[1.35,.62,.8]} radius={.22} position={[0,-.86,.13]}><meshStandardMaterial color="#515c88"/></RoundedBox>
  {[-1,1].map(side=><group key={side}>
   <mesh position={[side*.42,-1.25,.64]} scale={[.26,.23,.34]}><sphereGeometry/><meshStandardMaterial color={coat}/></mesh>
   <mesh position={[side*.42,-1.3,.91]} scale={[.19,.14,.09]}><sphereGeometry/><meshStandardMaterial color="#373951"/></mesh>
  </group>)}
  <RoundedBox args={[.57,.33,.18]} radius={.07} position={[.62,-.89,.77]}><meshStandardMaterial color="#273253"/></RoundedBox>
  <mesh position={[.62,-.74,.88]}><boxGeometry args={[.54,.054,.06]}/><meshStandardMaterial color="#9faee1"/></mesh>
 </group>
 <group ref={phones} visible={false}>
  <mesh><torusGeometry args={[1.083,.091,12,40,Math.PI]}/><meshStandardMaterial color="#272944"/></mesh>
  <mesh position-z={.074}><torusGeometry args={[1.095,.029,8,40,Math.PI]}/><meshStandardMaterial color="#bcacec"/></mesh>
  {[-1,1].map(side=><group key={side} position={[side*1.02,0,.03]} rotation-y={side*.37}>
   <mesh scale={[.22,.444,.37]}><sphereGeometry/><meshStandardMaterial color="#15182a"/></mesh>
   <mesh position={[side*.123,0,.12]} scale={[.196,.376,.32]}><sphereGeometry/><meshPhysicalMaterial color={coat} clearcoat={1}/></mesh>
   <mesh position={[side*.17,0,.41]}><circleGeometry args={[.121,24]}/><meshBasicMaterial color="#1d1d32"/></mesh>
   <Equalizer/>
  </group>)}
 </group>
 </>
}
function Equalizer(){
 const reduced=useReducedMotion()
 const bars=useRef<Group>(null!)
 useFrame(()=>{
  bars.current.children.forEach((b,i)=>{b.scale.y=reduced?1:1+music.pulse*(i===1?1:1.5)})
 })
 return <group ref={bars} position-z={.441}>{[0,1,2].map(i=>
  <mesh key={i} position-x={(i-1)*.044}><boxGeometry args={[.022,i===1?.09:.05,.015]}/><meshBasicMaterial color="#77ffed"/></mesh>)}</group>
}
