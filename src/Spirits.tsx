import {useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'

export const coats={Lumen:'#b6b2ff',Mochi:'#ffaf75',Pip:'#79ecd4',Nova:'#ffbe50',Jelly:'#a088ff',Flare:'#ff6484',Sprout:'#b4e882',Boba:'#fff2df',Lotl:'#ff9dbf',Orbit:'#8bbcff',Clover:'#8ee2ae',Ember:'#ff9963'}
export type Character=keyof typeof coats
export const roster=Object.keys(coats) as Character[]
export const eyeColors={Lumen:'#6dfaff',Mochi:'#ffd6a6',Pip:'#88ffd8',Nova:'#fff2a0',Jelly:'#77fdff',Flare:'#ffcf99',Sprout:'#d1ff93',Boba:'#ffe8b7',Lotl:'#baffff',Orbit:'#fff3ac',Clover:'#dfff90',Ember:'#ffdc80'}

const star=new T.Shape()
for(let i=0;i<10;i++){
 const angle=Math.PI*.5+i*Math.PI/5,r=i%2?.74:1.14
 const x=r*Math.cos(angle),y=r*Math.sin(angle)
 if(!i)star.moveTo(x,y)
 else star.lineTo(x,y)
}
star.closePath()
const starMesh=new T.ExtrudeGeometry(star,{depth:.36,bevelEnabled:true,bevelThickness:.21,bevelSize:.135,bevelSegments:6})

export function EnergyBody({name,still}:{name:Character;still:boolean}){
 const fringe=useRef<T.Group>(null!)
 const coat=coats[name]
 useFrame(({clock})=>{
  if(still||!fringe.current)return
  const t=clock.elapsedTime
  fringe.current.children.forEach((part,i)=>{
   part.rotation.z=.18*Math.sin(t*3+i*.86)
   part.scale.y=1+.1*Math.sin(t*4+i)
  })
 })
 const finish=<meshPhysicalMaterial color={coat} emissive={coat} emissiveIntensity={.27} roughness={.22} clearcoat={1} iridescence={.45}/>
 if(name==='Nova')return <mesh geometry={starMesh} position-z={-.2} dispose={null}>{finish}</mesh>
 if(name==='Jelly')return <>
  <mesh scale={[1.04,1.06,.73]} position-y={-.22}>
   <sphereGeometry args={[1,48,24,0,Math.PI*2,0,1.86]}/>{finish}
  </mesh>
  <mesh scale={[1.01,.21,.69]} position-y={-.47}><sphereGeometry/><meshStandardMaterial color="#8aeaff" emissive="#2694dd"/></mesh>
  <group ref={fringe}>{Array.from({length:5},(_,i)=>
   <group position={[(i-2)*.34,-.48,0]} key={i}>
    <mesh position-y={-.21}><capsuleGeometry args={[.109,i%2?.36:.56,6,14]}/><meshPhysicalMaterial color={i%2?'#ff8ddb':'#75ecff'} clearcoat={1}/></mesh>
   </group>)}</group>
  {[0,1,2].map(i=><mesh key={i} position={[-.38+i*.33,.63+(i===1?.09:0),.42]}>
   <sphereGeometry args={[.072]}/><meshBasicMaterial color="#ffe0ff"/></mesh>)}
 </>
 return <>
  <mesh scale={[.92,.91,.74]}><sphereGeometry args={[1,48,24]}/>{finish}</mesh>
  <group ref={fringe}>
  {[-1,0,1].map(side=><group key={side} position={[side*.45,.45,0]}>
   <mesh rotation-z={side?-.35*side:-.33} position={[side*.11,side?.23:.46,0]} scale={[.31,side?.47:.62,.33]}>
    <sphereGeometry/><meshPhysicalMaterial color={side?'#ff517f':'#ff9859'} emissive="#ff572c" emissiveIntensity={.4} clearcoat={1}/>
   </mesh>
  </group>)}
  </group>
 </>
}
