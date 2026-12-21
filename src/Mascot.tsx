import {Thought} from './Thought'
import {useEffect,useRef,useMemo} from 'react'
import {Canvas,useFrame} from '@react-three/fiber'
import {RoundedBox,Environment,Lightformer} from '@react-three/drei'
import {useReducedMotion} from 'framer-motion'
import * as T from 'three'
import {music} from './useMusic'
import {pointer,type Mood} from './api'

import {Bicycle,ride} from './Bicycle'
import {Headset} from './Headset'
import {headsetPose} from './headsetPose'
import {Broom,sweepPose} from './Broom'
import {Squeegee,stroke,wash} from './Squeegee'
import {Keyboard} from './Keyboard'
import {keystroke} from './notebook'

import {Crown} from './Crown'
import {EnergyBody,roster,coats,eyeColors,type Character} from './Spirits'
type Props={mood:Mood;character:Character;writing:boolean;preview?:boolean;guest?:boolean;lookAt?:number;startled?:boolean}

const sides=[-1,1]
function Spirit({mood,character,writing,preview=false,guest=false,lookAt,startled=false}:Props){
 const energy=character==='Nova'||character==='Jelly'||character==='Flare'
 const cat=character==='Mochi',rabbit=character==='Pip'
 const special=!energy&&!cat&&!rabbit&&character!=='Lumen'
 const coat=coats[character]
 const body=useRef<T.Group>(null!),face=useRef<T.Group>(null!),eyes=useRef<T.Group>(null!)
 const antenna=useRef<T.Group>(null!),dust=useRef<T.Group>(null!)
 const reduced=useReducedMotion()
 const pose=useRef({stretch:1,spin:0,roll:0,hop:0})
 const ray=useMemo(()=>new T.Raycaster(),[])
 const point=useMemo(()=>new T.Vector2(),[])
 const pondering=mood==='THINKING'
 const working=mood==='WORKING',search=mood==='SEARCHING_SKILLS',happy=mood==='CELEBRATING'
 const cycling=mood==='RIDING',listening=mood==='HEADPHONES'
 const elapsedMusic=useRef(0)
 const dance=mood==='DANCING',sleep=mood==='IDLE'
 const sweeping=mood==='SWEEPING'&&!reduced

 const arms=useRef<T.Group>(null!)
 const listen=mood==='LISTENING',error=mood==='ERROR'
 const accent=dance?'#ffabed':sleep?'#bcbaff':error?'#ffb252':happy?'#82ffe2':eyeColors[character]
 useEffect(()=>{
  elapsedMusic.current=0
  const g=window.motionEngine,p=pose.current
  if(!g||reduced||preview)return
  p.spin=0;p.roll=0;p.hop=0
  const tl=g.timeline()
  tl.to(p,{stretch:.84,duration:.1,ease:'power2.out'})
    .to(p,{stretch:1.12,duration:.14,ease:'power2.out'})
    .to(p,{stretch:1,duration:.25,ease:'back.out(2)'})
  if(startled)tl.to(p,{hop:.43,roll:-.17,duration:.17,ease:'power3.out'},.07)
   .to(p,{hop:0,roll:0,duration:.36,ease:'bounce.out'},.24)
  if(happy)tl.to(p,{spin:Math.PI*2,duration:.78,ease:'power2.inOut'},.1)
    .to(p,{hop:.18,duration:.23,yoyo:1,repeat:5,ease:'sine.inOut'},.1)
  if(error)tl.to(p,{roll:.18,duration:.09},0).to(p,{roll:-.18,duration:.14,yoyo:1,repeat:2}).to(p,{roll:0,duration:.12})
  return ()=>{tl.kill()}
 },[mood,reduced,startled])
 useFrame(({clock,camera,gl},dt)=>{
  if(preview)return
  const t=reduced?0:clock.elapsedTime,p=pose.current
  const rect=gl.domElement.getBoundingClientRect()
  const dx=pointer.x-rect.x-rect.width/2,dy=pointer.y-rect.y-rect.height/2
  point.set(dx*2/rect.width,-dy*2/rect.height)
  ray.setFromCamera(point,camera)
  if(!guest)pointer.over=Math.abs(point.x)<1&&Math.abs(point.y)<1&&ray.intersectObject(body.current,true).length>0
  const damp=(a:number,b:number)=>T.MathUtils.damp(a,b,10,dt)
  const elapsed=performance.now()-keystroke.time
  const tap=writing&&!reduced&&elapsed<190?Math.sin(Math.PI*elapsed/190):0
  const look=pondering?1.1:lookAt!==undefined?lookAt*1.6:writing?0:reduced?0:search?Math.sin(t*7):Math.tanh(dx/240)+.13*Math.sin(t*1.6)
  const y=pondering?-.92:lookAt!==undefined?0:writing?.55:reduced?0:Math.tanh(dy/210)
  const b=body.current
  music.pulse*=Math.exp(-dt*7)
  if(listening)elapsedMusic.current=reduced?3:elapsedMusic.current+Math.min(dt,.08)
  const phones=listening?headsetPose(elapsedMusic.current):null
  const groove=(dance||happy)&&!reduced?Math.sin(t*6):0
  const kick=dance&&!reduced?music.pulse:0
  const step=sweeping?wash.step:null
  const wipe=step?.tool==='glass'?stroke(step.progress):null
  const sweep=step?.tool==='broom'?sweepPose(step.progress):null
  b.position.x=.15*groove
  arms.current.children.forEach((hand,index)=>{
    const side=index===0?-1:1
    if(pondering&&index===1){
     hand.position.set(.32,-.48+.034*Math.sin(t*6),.99)
     hand.rotation.set(0,0,-.59)
     return
    }
    if(phones){
     const {reach,release,x,y,z,scale,fit}=phones
     const grab=(index===1?reach:Math.max(0,(scale-.28)/.72))*(1-release)
     const restX=side*(1-.38*release)
     hand.position.set(
      restX+(x+side*scale-restX)*grab,
      -.51+(y+.51)*grab-.26*release,
      .35+(z+.31+.19*fit-.35)*grab+.59*release
     )
     hand.rotation.set(0,0,side*(.5+.86*grab))
     return
    }
    if(sweep&&index===1){
     hand.position.set(sweep.x,sweep.y,1.11)
     hand.rotation.set(0,0,sweep.angle+.8)
     return
    }
    if(wipe&&index===1){
     hand.position.set(wipe.x,wipe.y-.34,1.53+wipe.lift*.18)
     hand.rotation.set(0,0,1.15)
     return
    }
    const striking=keystroke.count%2===index
    hand.position.x=damp(hand.position.x,side*(writing?.38:1))
    hand.position.z=damp(hand.position.z,writing?1.17:.06)
    hand.rotation.x=damp(hand.rotation.x,writing?.85:0)
    hand.position.y=damp(hand.position.y,writing?-.59-(striking?.22*tap:0):(dance||happy)?.12+side*groove*.43:working?-.15:-.45)
    hand.rotation.z=side*(writing?.18:dance?-.8+groove*.6:happy?-.86:.55)
  })
  b.position.y=step?0:.16*kick+.11*groove*groove+.085*Math.sin(t*2.3)+p.hop+(working?.08*Math.sin(t*15):0)
  b.rotation.y=step?0:look*.24+p.spin+.31*groove
  b.rotation.x=step?0:damp(b.rotation.x,writing?.065+.035*tap:y*.17+(listen?-.14:0))
  b.rotation.z=step?0:damp(b.rotation.z,pondering?.16:writing?0:p.roll+.33*groove+(pointer.drag?-.24:mood==='NEEDS_APPROVAL'?.21:.035*Math.sin(t*1.8)))
  const size=sweeping?.92:happy?.88:writing?.96:pointer.over||listen?1.055:1,s=p.stretch+.1*kick+.018*Math.sin(t*3)
  b.scale.x=damp(b.scale.x,size/Math.sqrt(s));b.scale.z=b.scale.x;b.scale.y=damp(b.scale.y,size*s)
  if(cycling){
   const turn=Math.cos(ride.yaw)
   b.position.set(-.3*turn,.408+.023*Math.sin(ride.distance/68),0)
   b.scale.setScalar(.72)
   b.rotation.set(.07,.43*turn,-.07*turn)
  }
  if(phones){
   const nod=reduced?0:phones.release*(Math.sin(t*5)*.07+music.pulse*.1)
   b.scale.setScalar(.97-.19*phones.sit)
   b.position.set(0,.36-.17*phones.sit-.38*nod,0)
   b.rotation.set(.13*phones.reach*(1-phones.fit),0,nod)
  }
  face.current.position.x=sweep?sweep.x*.08: wipe?.08:look*.085;face.current.position.y=sweep?-.07:wipe?wipe.y*.085:-y*.06
  const blink=Math.pow(Math.max(0,Math.cos(t*1.7+.45*Math.sin(t))),180)
  eyes.current.scale.y=startled?1.35:sleep||dance||listening||happy?1:1-.94*blink
  antenna.current.rotation.z=(cat||rabbit||special?.045:.24)*Math.sin(t*3-.6)-b.rotation.z*.6
  dust.current.children.forEach((item,i)=>{
    const a=t*(working?5:2)+i*Math.PI*2/6
    item.position.set(Math.cos(a)*1.38,Math.sin(a)*1.16,.5*Math.sin(2*a))
    item.rotation.z=.3*Math.sin(a*2)
  })
 })
 return <>
 {pondering&&<Thought still={!!reduced}/>}
 {cycling&&<Bicycle coat={coat}/>}
 <group ref={body}>
 {energy?<EnergyBody name={character} still={preview||!!reduced}/>:<mesh scale={[1,.87,.79]}><sphereGeometry args={[1,56,36]}/><meshPhysicalMaterial color={coat} metalness={cat||rabbit||special?.14:.62} roughness={.21} clearcoat={1} iridescence={special?.08:.8}/></mesh>}
 <group ref={antenna} visible={!energy} position={[0,.76,0]}>
 {special?<Crown name={character}/>:cat||rabbit?sides.map(side=><group key={side} position={[side*(cat?.61:.42),cat?.01:.16,0]} rotation-z={-side*(cat?.39:.23)}>
 {cat?<><mesh><coneGeometry args={[.39,.84,4]} /><meshStandardMaterial color={coat}/></mesh>
 <mesh position={[0,.01,.15]}><coneGeometry args={[.21,.49,4]}/><meshStandardMaterial color="#ff7796"/></mesh></>:
 <><mesh><capsuleGeometry args={[.182,.58,8,20]}/><meshStandardMaterial color={coat}/></mesh>
 <mesh position-z={.13}><capsuleGeometry args={[.097,.46,8,16]}/><meshStandardMaterial color="#ffc4e6"/></mesh></>}
 </group>):<>
 <mesh position-y={.17}><capsuleGeometry args={[.035,.38]}/><meshStandardMaterial color="#afa9fc"/></mesh>
 <mesh position-y={.41}><sphereGeometry args={[.122]}/><meshBasicMaterial color={accent}/></mesh></>}
 </group>
 {energy?<mesh position-z={.55} scale={[.796,.55,.295]}>
 <sphereGeometry args={[1,40,24]}/><meshPhysicalMaterial color="#160f31" clearcoat={1} roughness={.21}/>
 </mesh>:<RoundedBox args={[1.69,1.11,.49]} radius={.24} position={[0,.01,.58]}>
 <meshPhysicalMaterial color={character==="Sprout"?"#163a29":character==="Boba"?"#241d2e":character==="Lotl"?"#502046":cat?"#351b33":rabbit?"#0c3443":"#111336"} metalness={.25} roughness={.22} clearcoat={1}/>
 </RoundedBox>}
 <group ref={face} position-z={energy?.16:.11}>
 <group ref={eyes}>
 {sides.map(i=><group key={i} position={[i*.32,.04,.76]}>
 {sleep||dance||happy||listening?<mesh rotation-z={sleep?Math.PI:0}><torusGeometry args={[.115,.035,10,24,Math.PI]}/><meshBasicMaterial color={accent}/></mesh>:<>
 <mesh rotation-z={happy?i*-.42:0}><capsuleGeometry args={[.087,.22,8,20]}/><meshBasicMaterial color={accent}/></mesh>
 <mesh position={[-.025,.112,.084]}><sphereGeometry args={[.036]}/><meshBasicMaterial color="white"/></mesh></>}
 </group>)}
 </group>
 {sides.map(i=><group key={i}>
 {cat&&[-1,1].map(row=><mesh key={row} position={[i*.75,-.14+row*.065,.78]} rotation-z={Math.PI/2+row*i*.17}>
 <capsuleGeometry args={[.018,.24]}/><meshBasicMaterial color="#ffe1bd"/></mesh>)}
 <mesh visible={!sleep} position={[.32*i,.338,.739]} rotation-z={Math.PI/2+(error?-i*.48:listen?i*.2:0)}><capsuleGeometry args={[.024,.16]}/><meshBasicMaterial color="#b6c8ff"/></mesh>
 <mesh position={[i*.53,-.17,.738]} scale={[1,.42,.25]}><sphereGeometry args={[.084]}/><meshBasicMaterial color="#ff91d0"/></mesh>
 </group>)}
 {(cat||rabbit)&&<mesh position={[0,-.086,.77]} rotation-z={Math.PI}><coneGeometry args={[.077,.094,4]}/><meshBasicMaterial color="#ff9aba"/></mesh>}
 {sleep?<mesh position={[0,-.255,.755]}><torusGeometry args={[.055,.018,8,20]}/><meshBasicMaterial color={accent}/></mesh>:
 <mesh position={[0,error?-.3:-.16,.756]} rotation-z={error?0:Math.PI}><torusGeometry args={[.126,.025,10,24,Math.PI]}/><meshBasicMaterial color={accent}/></mesh>}
 </group>
 {sweeping&&<><Squeegee/><Broom/></>}
 {writing&&<Keyboard reduced={!!reduced}/>}
 {listening&&<Headset elapsed={elapsedMusic} coat={coat}/>}
 <group ref={arms} visible={!cycling}>
 {sides.map(i=><mesh key={i} position={[i,working?-.15:-.45,.06]} rotation-z={i*(happy?-.86:.55)}>
 <capsuleGeometry args={[.145,.23,8,20]}/><meshPhysicalMaterial color={coat} metalness={.42} roughness={.2} clearcoat={1}/>
 </mesh>)}
 </group>
 </group>
 <group ref={dust} visible={working||search||happy||dance}>
 {Array.from({length:6},(_,i)=><group key={i}>
 <mesh><boxGeometry args={search?[.21,.14,.04]:[.045,.14,.04]}/><meshBasicMaterial color={i%2?accent:'#fdbfff'}/></mesh>
 {dance&&<mesh position={[-.047,-.07,0]} scale={[1,.72,1]}><sphereGeometry args={[.065,12,8]}/><meshBasicMaterial color={i%2?accent:'#fdbfff'}/></mesh>}
 {search&&<mesh position={[-.05,.08,0]}><boxGeometry args={[.09,.04,.04]}/><meshBasicMaterial color={i%2?accent:'#fdbfff'}/></mesh>}
 </group>)}
 </group>
 </>
}
export function Mascot(props:Props){
 return <Canvas orthographic camera={{zoom:props.guest?46:56,position:[0,0,6]}} dpr={[1,2]} gl={{alpha:true,antialias:true}}>
 <Lighting/><Spirit {...props}/>
 </Canvas>
}

function Lighting(){
 return <>
 <ambientLight intensity={.8}/>
 <directionalLight position={[-3,4,4]} intensity={2.4}/>
 <pointLight position={[2,-2,2]} color="#67caff" intensity={10}/>
 <Environment resolution={64} frames={1}>
 <Lightformer position={[0,3,0]} rotation-x={Math.PI/2} scale={6} intensity={4}/>
 <Lightformer position={[-3,0,0]} rotation-y={Math.PI/2} scale={[4,6,1]} intensity={4} color="#97faff"/>
 <Lightformer position={[3,0,0]} rotation-y={-Math.PI/2} scale={[4,6,1]} intensity={5} color="#c482ff"/>
 </Environment>
 </>
}

export function Portraits(){
 return <Canvas orthographic frameloop="demand" camera={{zoom:23,position:[0,0,6]}} dpr={[1,2]} gl={{alpha:true,antialias:true}}>
 <Lighting/>
 {roster.map((character,i)=><group key={character} position={[(i%3-1)*4.96,(1.5-Math.floor(i/3))*4.087,0]}>
  <Spirit character={character} mood="LISTENING" writing={false} preview/>
 </group>)}
 </Canvas>
}
