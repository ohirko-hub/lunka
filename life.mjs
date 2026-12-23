// Left alone for a while, Lunka lives her own life: strolls and sniffs around, sits, scratches, lies down, stretches.
// The player's camera angle stays, any walking input takes over at once.
import {resolve,surface,arm} from './control.mjs'
import {delta,damp,forward,add,sub,scale,TAU} from './math.mjs'
export const WAIT=15,ROAM=1.7
const names={stroll:'Lunka węszy',trot:'Lunka biega',sit:'Lunka siedzi',scratch:'Lunka się drapie',stretch:'Lunka się przeciąga',look:'Lunka się rozgląda',spin:'Lunka goni ogonek'}
export const lifeLabel=p=>p.life?.on?names[p.life.on]:null
// A straight walk from where she stands: no obstacle, no step, and the camera keeps its place behind it.
function clear(p,a,d){
 const h=surface(p.x,p.z);let prev={x:p.x,z:p.z}
 for(let s=.06;s<=d+.12;s+=.06){
  const q={x:p.x+s*Math.sin(a),z:p.z+s*Math.cos(a),yaw:a},x=q.x,z=q.z
  resolve(p.boxes,q,prev)
  if(Math.hypot(q.x-x,q.z-z)>.001||Math.abs(surface(x,z)-h)>.03)return false
  prev=q
 }
 const boom=(x,z)=>{const at=[x,p.camY+.233,z];return arm(p.boxes,at,sub(at,scale(forward(p.az,-p.el),1.25*p.zoom)))}
 return boom(p.x+d*Math.sin(a),p.z+d*Math.cos(a))>=Math.min(.9,boom(p.x,p.z)-.02)
}
function target(p,L,rand,min,max){
 for(let i=0;i<24;i++){
  const a=rand()*TAU,d=min+rand()*(max-min)
  if(Math.hypot(p.x+d*Math.sin(a)-L.x,p.z+d*Math.cos(a)-L.z)<=ROAM&&clear(p,a,d))return {x:p.x+d*Math.sin(a),z:p.z+d*Math.cos(a)}
 }
 return null
}
const flat=p=>[[.2,0],[-.2,0],[0,.2],[0,-.2]].every(([x,z])=>Math.abs(surface(p.x+x,p.z+z)-surface(p.x,p.z))<.03)
function choose(p,L,rand){
 const level=flat(p),bag=[['look',2],['shake',1]]
 if(level)bag.push(['stroll',7],['sit',3],['scratch',2.5],['rest',2],['stretch',1.5],['rub',1.5],['trot',1.2],['spin',.4])
 const old=level?L.past:L.past.slice(-1),list=bag.filter(([n])=>!old.includes(n)||n==='stroll'&&L.past.at(-1)!=='stroll');let r=rand()*list.reduce((s,q)=>s+q[1],0),name=list[0][0]
 for(const [n,w] of list){r-=w;if(r<=0){name=n;break}}
 if(name==='stroll'||name==='trot'){L.goal=target(p,L,rand,name==='trot'?.9:.4,name==='trot'?2.6:1.5);if(!L.goal)name='look'}
 if(name==='spin'&&![0,1,2,3,4,5].every(i=>clear(p,i*TAU/6,.3)))name='look'
 L.past=[...L.past.slice(-1),name];L.on=name;L.t=0;L.there=null;L.long=rand();L.side=rand()<.5?-1:1;L.dir=p.yaw
 if(name==='shake'){p.shakeTime=0;L.end=1.6}
 else if(name==='rub'||name==='rest'){p.action=name;p.actionTime=0;L.end=name==='rub'?6.2:9+8*L.long}
 else L.end={sit:6+5*L.long,scratch:5.2,stretch:2.4,look:3+2*L.long,spin:4.6,stroll:14,trot:6}[name]
}
export function live(p,dt,input,rand=Math.random){
 const drives=input.forward||input.right||input.jump||input.center,touched=drives||input.turn||input.tilt||input.spin||input.orbiting||(input.zoom??1)!==1
 let L=p.life
 // the player walks, throws the ball or presses one of the buttons
 if(drives||p.fetching||L&&p.action&&p.action!==L.act){
  if(L&&L.act&&p.action===L.act)p.action=null
  if(L)p.nudge=0
  p.life=L=null;p.still=0
 }else if(!L){
  p.still=touched||p.action?0:(p.still||0)+dt
  if(p.still>=WAIT)p.life=L={x:p.x,z:p.z,past:[],on:null,t:0,end:0,peeAt:40+40*rand(),age:0}
 }
 let sit=0,scratch=0,curl=0,out=input
 p.stretch=0;p.wonder=0
 if(L){
  L.t+=dt;L.age+=dt;const t=L.t
  const go=(a,k,extra)=>{const b=delta((p.steerBase??p.az)-a);return {...input,forward:k*Math.cos(b),right:k*Math.sin(b),auto:true,...extra}}
  if(L.on==='stroll'||L.on==='trot'){
   const dx=L.goal.x-p.x,dz=L.goal.z-p.z,d=Math.hypot(dx,dz)
   if(L.there==null&&(d<.09||t>L.end-5&&L.on==='stroll'||t>L.end-1))L.there=t
   if(L.there==null)out=L.on==='trot'?go(Math.atan2(dx,dz),Math.min(1,.35+d)):go(Math.atan2(dx,dz),Math.min(.62,.2+d),{slow:true,sniff:d<.45})
   else if(L.on==='stroll'){
    const u=t-L.there;out={...input,sniff:u<2+2*L.long}
    if(u>2.4+2*L.long){if(L.age>L.peeAt){L.peeAt=L.age+90+60*rand();p.action='pee';p.actionTime=0;L.on='pee';L.t=0;L.end=3.2}else L.end=0}
   }else L.end=0
  }else if(L.on==='spin'){
   // two bursts after the tail with a short, puzzled stop between them
   const u=t<2?t:t-2.7,k=u<0||t>L.end-.5?0:Math.min(1,u*1.8,(t<2?2-t:L.end-.5-t)*3)
   curl=L.side*(k?.40+.18*k:.15);p.nudge=damp(p.nudge||0,k*.16*Math.sin(t*9),10,dt)
   if(k>.05){L.dir=delta(L.dir+L.side*(2.5+2*k+.6*Math.sin(t*5))*k*dt);out=go(L.dir,.13+.10*k)}else L.dir=p.yaw
  }
  else if(L.on==='sit')sit=t<L.end-.5?1:0
  else if(L.on==='scratch'){sit=t<L.end-.7?1:0;scratch=t>1.1&&t<L.end-1.3?1:0;curl=L.side*.30*scratch}
  else if(L.on==='stretch')p.stretch=t<L.end-.6?1:0
  if(L.on==='look'||L.on==='sit'||L.on==='rest')p.wonder=Math.sin(t*.9+L.long*6)*(L.on==='rest'?.35:.6)
  if(L.on&&L.t>=L.end){
   if(L.on==='scratch')p.shakeTime=0
   if(L.on==='spin')p.nudge=0
   if(p.action===L.on)p.action=null
   L.on=null;L.t=0;L.end=1.4+1.8*rand()
  }else if(!L.on&&L.t>=L.end)choose(p,L,rand)
  L.act=p.action??null
 }
 if(L?.on==='rest')curl=L.side*.34
 if(L?.on==='sit')curl=.12*p.wonder
 p.curl=curl
 p.sit=damp(p.sit||0,sit,4.6,dt);if(p.sit<.001)p.sit=0
 p.scratch=damp(p.scratch||0,scratch,7,dt);if(p.scratch<.001)p.scratch=0
 p.scratchSide=L?.side||p.scratchSide||1
 return out
}
