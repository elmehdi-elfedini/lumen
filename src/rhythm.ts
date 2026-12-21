// Look for several evenly spaced low-frequency attacks before entering dance mode.
export class Rhythm {
  private average=0
  private last=-10000
  private previous=0
  private count=0
  private until=0
  sample(energy:number,now:number){
    const gap=now-this.last
    const beat=energy>34 && energy>this.average*1.18+6 && gap>=245
    this.average+=(energy-this.average)*.15
    if(beat){
      const regular=gap<1100 && (!this.previous || Math.abs(gap-this.previous)<this.previous*.32)
      this.count=regular?this.count+1:1
      this.previous=gap<1100?gap:0
      this.last=now
      if(this.count>=3)this.until=now+2450
    }
    return {beat,dancing:now<this.until}
  }
}
