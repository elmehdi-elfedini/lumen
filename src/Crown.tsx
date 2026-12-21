import type {Character} from './Spirits'

export function Crown({name}:{name:Character}){
 if(name==='Orbit')return <group position-y={-.72} rotation-z={.32}>
  <group rotation-x={1.23}>
   <mesh><torusGeometry args={[1.29,.068,10,64]}/><meshStandardMaterial color="#ffca68" metalness={.45} roughness={.23}/></mesh>
   <mesh><torusGeometry args={[1.44,.018,8,64]}/><meshBasicMaterial color="#fff1ba"/></mesh>
   <mesh position={[1.35,.47,0]}><sphereGeometry args={[.15,20,14]}/><meshStandardMaterial color="#ff8540"/></mesh>
  </group>
  <mesh position={[-.54,.98,0]}><octahedronGeometry args={[.16]}/><meshBasicMaterial color="#fff4b4"/></mesh>
 </group>
 if(name==='Clover')return <>
  {[-1,1].map(i=><group key={i} position={[.49*i,.02,.12]}>
   <mesh><sphereGeometry args={[.345,24,16]}/><meshPhysicalMaterial color="#72c38b" clearcoat={.8}/></mesh>
   <mesh position-z={.13}><sphereGeometry args={[.267,20,14]}/><meshStandardMaterial color="#fffadf"/></mesh>
   <mesh position={[-i*.04,.024,.362]}><sphereGeometry args={[.139,20,14]}/><meshStandardMaterial color="#172e32"/></mesh>
   <mesh position={[-i*.04-.04,.079,.489]}><sphereGeometry args={[.038,12,8]}/><meshBasicMaterial color="white"/></mesh>
  </group>)}
  <group position={[.75,.25,.31]}>
   {[0,1,2,3,4].map(i=><group key={i} rotation-z={i*Math.PI*.4}>
    <mesh position-y={.114} scale={[.073,.115,.06]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#ffb0cf"/></mesh>
   </group>)}
   <mesh position-z={.056}><sphereGeometry args={[.079,12,8]}/><meshBasicMaterial color="#ffdc57"/></mesh>
  </group>
 </>
 if(name==='Ember')return <>
  {[-1,1].map(side=><group key={side} position={[side*.64,-.085,0]} rotation-z={-side*.34}>
   <mesh><coneGeometry args={[.31,1.04,7]}/><meshStandardMaterial color="#56273d"/></mesh>
   <mesh position={[0,.39,0]}><coneGeometry args={[.153,.46,7]}/><meshStandardMaterial color="#ffcf80"/></mesh>
   <group position={[side*.38,-.58,0]} rotation-z={-side*.8}>
    {[0,1,2].map(i=><mesh key={i} position={[side*i*.096,.11-i*.16,0]} rotation-z={-side*i*.4}>
     <coneGeometry args={[.145,.62-i*.07,5]}/><meshStandardMaterial color={i%2?'#ffbf57':'#e74443'}/>
    </mesh>)}
   </group>
  </group>)}
  {[-1,0,1].map(i=><mesh key={i} position={[i*.18,.117,.15]} rotation-z={-i*.39}><coneGeometry args={[.12,i?.32:.54,6]}/><meshStandardMaterial color="#ec4f31"/></mesh>)}
 </>
 if(name==='Sprout')return <>
  <mesh position-y={.18}><capsuleGeometry args={[.044,.4]}/><meshStandardMaterial color="#457a44"/></mesh>
  {[-1,1].map(side=><group key={side} position={[side*.28,side===1?.49:.37,0]} rotation-z={side===1?.56:-.29}>
   <mesh scale={[.39,.165,.13]}><sphereGeometry/><meshPhysicalMaterial color={side===1?'#69cd60':'#349b52'} clearcoat={.5}/></mesh>
   <mesh position-z={.12} rotation-z={Math.PI/2}><capsuleGeometry args={[.016,.48]}/><meshBasicMaterial color="#cdfa9d"/></mesh>
  </group>)}
 </>
 if(name==='Boba')return <>
  {[-1,1].map(side=><group key={side} position={[side*.72,-.09,0]}>
   <mesh scale={[.38,.39,.23]}><sphereGeometry/><meshStandardMaterial color="#191829"/></mesh>
   <mesh position-z={.19} scale={[.22,.22,.065]}><sphereGeometry/><meshStandardMaterial color="#c28187"/></mesh>
  </group>)}
  <mesh position={[0,-.076,.52]} rotation-z={.2}><capsuleGeometry args={[.043,.36]}/><meshStandardMaterial color="#282338"/></mesh>
  <mesh position={[.13,.085,.55]} rotation-z={-.61}><capsuleGeometry args={[.036,.23]}/><meshStandardMaterial color="#282338"/></mesh>
 </>
 return <>
  {[-1,1].map(side=><group key={side} position={[side*.79,-.53,0]}>
   {[-1,0,1].map(row=><group key={row} rotation-z={side*(row*.93-1.34)}>
    <mesh position-y={.32}><capsuleGeometry args={[.103,.47,6,12]}/><meshStandardMaterial color="#eb5181"/></mesh>
    <mesh position-y={.58}><sphereGeometry args={[.118,16,10]}/><meshStandardMaterial color="#ffb7ca"/></mesh>
    {[-1,1].map(branch=><mesh key={branch} position={[branch*.105,.423,0]} rotation-z={-branch*.78}>
     <capsuleGeometry args={[.051,.14,5,10]}/><meshStandardMaterial color="#ff819e"/>
    </mesh>)}
   </group>)}
  </group>)}
 </>
}
