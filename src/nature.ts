import {random} from './score.ts'
export const sine=(cycles:number)=>Math.sin(2*Math.PI*cycles)
export class Nature{
 rng;low=0;deep=0;mid=0;burst=0;pitch=0;phase=0;drift=0;target=0;due=0;rate
 constructor(seed:number,rate:number){this.rng=random(seed);this.rate=rate}
 sample(i:number,t:number,motion:number){
 const w=this.rng()*2-1,dt=1/this.rate
 this.mid+=Math.min(.85,8200*dt)*(w-this.mid)
 this.low+=930*dt*(w-this.low)
 this.deep+=100*dt*(w-this.deep)
 if(t>=this.due){this.target=this.rng();this.due=t+1+5*this.rng()}
 this.drift+=(this.target-this.drift)*dt
 const gust=.4+motion*this.drift
 const trigger=(frequency:number,decay:number)=>{
 this.burst*=1-decay*dt
 if(this.rng()<frequency*dt){this.pitch=this.rng();this.burst=.3+.7*this.rng()}
 return this.burst}
 switch(i){
 case 2:return .24*this.mid+trigger(19,66)*.11*sine(this.phase+=dt*(780+this.pitch*900))
 case 3:return (.55+gust*.4)*(this.mid*.4+this.low)+trigger(65,32)*w*.14
 case 4:{const wave=.5+.5*sine(.087*t+.22*this.drift+.13*sine(t*.029));return (.4+wave)*this.low+wave**3*.35*this.mid}
 case 5:return this.mid*.24+this.low*.65+trigger(11,21)*.14*sine(this.phase+=dt*(360+this.pitch*510+160*this.burst))
 case 6:return gust*(this.low+this.deep*2+.022*sine(this.phase+=dt*(175+gust*45)))
 case 7:return gust*this.mid*.24+trigger(.32,4)*.085*sine(this.phase+=dt*(1200+420*this.pitch+250*sine(t*7)))
 case 8:return this.deep*2+.3*this.low+trigger(6,120)*(.42*w+.16*sine(t*490))
 case 9:return trigger(.055,.38)*(this.deep*6+this.low*.35)*(.7+.3*sine(t*2.3))
 case 10:return this.low*.85+.056*sine(t*87)+(.06+.012*sine(t*.37))*this.mid+.022*sine(t*174)
 case 11:return w*.22
 case 12:return .1*w+.24*this.mid+.58*this.low+1.6*this.deep
 default:return 4*this.deep
 }
 }
}
