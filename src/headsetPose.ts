const ease=(t:number)=>{
 const x=Math.max(0,Math.min(1,t))
 return x*x*(3-2*x)
}
export function headsetPose(seconds:number){
 const sit=ease(seconds/.45)
 const reach=ease((seconds-.35)/.38)
 const lift=ease((seconds-.72)/.84)
 const unfold=ease((seconds-.79)/.62)
 const fit=ease((seconds-1.56)/.51)
 const release=ease((seconds-2.1)/.38)
 return {sit,reach,fit,release,
  x:.64*(1-lift),y:-.97+1.69*lift-.72*fit,
  z:.91+.44*lift-1.19*fit,
  scale:.16+.84*unfold,
  visible:seconds>=.72}
}
