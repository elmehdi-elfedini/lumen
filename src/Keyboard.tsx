import {useLayoutEffect,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {RoundedBox} from '@react-three/drei'
import * as T from 'three'
import {keystroke} from './notebook'

// All 30 keycaps share one draw call.
export function Keyboard({reduced}:{reduced:boolean}){
 const keys=useRef<T.InstancedMesh>(null!)
 const active=useRef(-1)
 useLayoutEffect(()=>{
  const mesh=keys.current
  const matrix=new T.Matrix4()
  for(let i=0;i<30;i++){
   mesh.setMatrixAt(i,matrix.makeTranslation(((i%10)-4.5)*.144,.064,(Math.floor(i/10)-1)*.168))
   mesh.setColorAt(i,new T.Color(i%10===0||i%10===9?'#9b89ff':'#dce3ff'))
  }
  mesh.instanceMatrix.needsUpdate=true
 },[])
 useFrame(()=>{
  const index=performance.now()-keystroke.time<155?
   10+(keystroke.count%2?7:2): -1
  if(index===active.current)return
  const mesh=keys.current
  const transform=new T.Matrix4()
  function press(i:number,down:boolean){
   if(i<0)return
   transform.makeTranslation((i%10-4.5)*.144,down&&!reduced?.035:.064,0)
   mesh.setMatrixAt(i,transform)
   mesh.setColorAt(i,new T.Color(down?'#00ffd5':'#dce3ff'))
  }
  press(active.current,false)
  press(index,true)
  active.current=index
  mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 })
 return <group position={[0,-1.03,1.04]} rotation-x={.72}>
  <RoundedBox args={[1.62,.13,.63]} radius={.055} smoothness={2}>
   <meshStandardMaterial color="#514878" metalness={.4} roughness={.28}/>
  </RoundedBox>
  <instancedMesh ref={keys} args={[undefined,undefined,30]}>
   <boxGeometry args={[.117,.09,.13]}/><meshBasicMaterial/>
  </instancedMesh>
 </group>
}
