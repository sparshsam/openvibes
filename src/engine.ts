import {Score,hz,moods,random} from './score.ts'
import {Nature,sine} from './nature.ts'
import {defaults,type State} from './data.ts'
export function envelope(seconds:number,minutes:number,fade:number){return minutes?Math.min(1,Math.max(0,(minutes*60-seconds)/fade)):1}
export class Engine{
 rate;seed;score;fields;state=defaults;frame=0;playing=true;gain=0;volume=0
 shape=[...defaults.current.shape];levels=defaults.current.levels.map(()=>0)
 phase=new Float64Array(12);freq=new Float64Array(3);bells=[0,0,0];ages=[20,20,20];slot=0
 left=0;right=0;dc=0;filter=0;delay;index=0;mood=-1;blend=0
 constructor(rate:number,seed:number){
 this.rate=rate;this.seed=seed;this.score=new Score(seed)
 const rng=random(seed)
 this.fields=this.levels.map(()=>new Nature(rng()*2**32,rate))
 this.delay=new Float32Array(Math.floor(rate*.337))
 }
 tone(i:number,f:number){return sine(this.phase[i]+=f/this.rate)}
 sample(){
 const {current:c,eco,volume,minutes,fade}=this.state,dt=1/this.rate,t=this.frame*dt
 if(minutes&&t>=minutes*60)this.playing=false
 this.gain=Math.max(0,Math.min(1,this.gain+(this.playing?3:-6)*dt))
 if(!this.gain){this.left=this.right=0;return}
 this.frame++
 this.volume+=(volume-this.volume)*35*dt
 const change=this.mood!==c.mood
 this.blend=Math.max(0,Math.min(1,this.blend+(change?-3:2)*dt))
 if(change&&!this.blend){
 this.mood=c.mood;this.score=new Score(this.seed+this.mood);this.ages.fill(20);this.freq.fill(0)
 }
 const m=moods[Math.max(0,this.mood)]
 for(let i=0;i<6;i++)this.shape[i]+=(c.shape[i]-this.shape[i])*8*dt
 const [power,density,environment,warmth,motion,space]=this.shape
 if(!(this.frame%512)||!this.score.next){
 const n=this.score.tick(t,m,density)
 if(n){this.slot=(this.slot+1)%3;this.bells[this.slot]=hz(n);this.ages[this.slot]=0}
 }
 let sum=0,weight=0
 for(let i=0;i<this.levels.length;i++){
 const level=this.levels[i]+=((c.enabled[i]?c.levels[i]:0)-this.levels[i])*12*dt
 if(level<.00001)continue
 let x=0
 if(!i){
 for(let j=0;j<3;j++){
 const f=hz(this.score.notes[j])
 if(!this.freq[j])this.freq[j]=f
 this.freq[j]+=(f-this.freq[j])*dt*.66
 const a=this.freq[j]*(1+.001*motion*sine(t*(.032+j*.013)))
 const wave=this.tone(j,a)
 x+=(wave+(eco?0:.31*this.tone(j+3,a*1.002))+(m.color===3?.3:.1)*sine(this.phase[j]*2+motion*wave))*(j? .09+.12*density:.23)
 const age=this.ages[j]+=dt
 if(age<16){
 const b=this.tone(j+6,this.bells[j])
 x+=.21*(b+(m.color===1?.28:.09)*sine(this.phase[j+6]*2.01))*Math.min(1,age*(m.color===2?35:3))*Math.exp(-age*(m.color===2?1.6:.46))
 }
 }
 x*=this.blend*(.86+.13*motion*sine(t*(m.gap===2?.51:.058)))
 }else if(i===1)x=this.blend*(.32*this.tone(9,hz(m.key-12))+.16*this.tone(10,hz(m.key-5)))
 else x=this.fields[i].sample(i,t,motion)
 const g=level*(i>=2?.25+1.5*environment:1)
 sum+=x*g;weight+=g*g
 }
 sum/=Math.sqrt(Math.max(1,weight))
 this.filter+=(sum-this.filter)*Math.min(.94,(2400+23000*(1-warmth)**2)*dt)
 this.dc+=(this.filter-this.dc)*65*dt
 const dry=this.filter-this.dc,echo=this.delay[this.index]
 this.delay[this.index]=dry+.35*echo
 this.index=(this.index+1)%this.delay.length
 const amp=this.volume*this.gain*envelope(t,minutes,fade)*(.3+power)
 const pan=.12*motion*sine(t*.041)
 this.left=.76*Math.tanh(amp*(dry*(1-pan)+space*.33*echo))
 this.right=.76*Math.tanh(amp*(dry*(1+pan)-space*.18*echo))
 if(!Number.isFinite(this.left+this.right))this.left=this.right=0
 }
}
