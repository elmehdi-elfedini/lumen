const clamp=(n:number)=>Math.max(0,Math.min(1,n))
function ease(n:number){
 const t=clamp(n)
 return t*t*(3-2*t)
}
export function shot(t:number,width:number){
 // Local coordinates run from the player's touchline toward the opposite goal.
 const arrive=ease(t/1.2)*(1-ease((t-6.6)/1.3))
 const step=ease((t-1.55)/.65)
 const strike=ease((t-2.2)/.25)
 const recover=ease((t-2.48)/.52)
 const run=step-recover
 const kick=strike-recover
 const flight=clamp((t-2.45)/1.25)
 const after=Math.max(0,t-3.7)
 const drop=clamp(after/.48)
 const bounce=clamp((after-.48)/.38)
 const impact=Math.sin(after*15)*Math.exp(-after*4)
 const player=152-32*run+50*kick
 const ball=244+(width-81-244)*flight+23*impact-28*ease(after/1.26)
 // A shorter shot must stay lower to clear the near post on narrow displays.
 const arc=Math.min(93,24+Math.max(0,width-500)*.086)
 const lift=68*flight+4*arc*flight*(1-flight)-68*drop*drop+4*17*bounce*(1-bounce)
 return {arrive,player,ball,lift,impact,flight,kick,run,
  boot:player+27-47*run+51*kick,opacity:ease((t-.45)/.7)*(1-ease((t-6.1)/.55)),
  scored:t>=3.7&&t<6.45,done:t>=7.9}
}
