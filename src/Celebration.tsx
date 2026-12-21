import {useReducedMotion,motion} from 'framer-motion'
const colors=['#ffcc65','#ff86bb','#9cfff5','#bf97ff','#fff']
export function Celebration({seconds}:{seconds:number}){
 const reduced=useReducedMotion()
 const waves=Math.ceil(seconds/1.5)
 return <div className="confetti" aria-hidden>
 {Array.from({length:reduced?8:14*waves},(_,i)=>{
  const angle=2.4*i,r=70+i%6*6
  const x=Math.cos(angle)*r,y=Math.sin(angle)*r
  return <motion.i key={i} style={{background:colors[i%5],borderRadius:i%3===0?'50%':2}}
   initial={{opacity:0,x:reduced?x:x*.45,y:reduced?y:y*.45}}
   animate={reduced?{opacity:[0,1,0]}:{opacity:[0,1,1,0],x:[x*.45,x,x*.9],y:[y*.45,y-12,y+60],rotate:[0,i%2?350:-350]}}
   transition={{duration:reduced?1:1.35,delay:reduced?0:Math.floor(i/14)*(seconds-1.5)/(waves-1)+i%7*.018,ease:[.23,1,.32,1]}}/>
 })}
 </div>
}
