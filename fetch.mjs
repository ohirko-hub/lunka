import {resolve,surface} from './control.mjs'
import {delta,damp} from './math.mjs'
export function startAction(p,type){
 if(p.lift>.03)return false
 p.fetching=p.ball=null
 p.action=p.action===type?null:type
 p.actionTime=0
 return true
}
export function toss(p){
 p.action=null
 const x=p.x,z=p.z,a=p.yaw,dx=Math.sin(a),dz=Math.cos(a)
 let d=0,prev={x,z}
 for(let i=1;i<=64;i++){
  let q={x:x+i*.075*dx,z:z+i*.075*dz,yaw:a},sx=q.x,sz=q.z
  resolve(p.boxes,q,prev)
  if(Math.hypot(q.x-sx,q.z-sz)>.001||Math.abs(surface(sx,sz)-surface(x,z))>.09)break
  prev=q;d=i*.075
 }
 if(d<1.45)return false
 d-=.16 // room for the pushes she gives it afterwards
 p.fetching={x,z,dx,dz,d,a,t:0}
 p.ball=null
 return true
}
// Lunka's own habit, timed on her owner's film: she wipes one cheek along the ground for about three seconds,
// rump up, then the other one, gets up and shakes.
function habits(p,dt,input){
 const rub=p.action==='rub',u=p.actionTime||0
 p.rubPose=damp(p.rubPose||0,rub?1:0,rub?6.5:8,dt)
 const side=!rub?0:u<.35?0:u<3.1?1:-1
 p.rubSide=damp(p.rubSide||0,side*(.86+.14*Math.sin(u*7.5)),rub?7:9,dt)
 p.rubStep=damp(p.rubStep||0,rub?Math.sin(u*2.6):0,8,dt)
 if(p.shakeTime!=null){p.shakeTime+=dt;const k=p.shakeTime;p.shake=k<.35?0:Math.max(0,Math.sin(Math.PI*Math.min(1,(k-.35)/1.15)));if(k>1.5||input.forward||input.right||p.action){p.shake=0;p.shakeTime=null}}
 else p.shake=0
 // Stopped, she stands still, lifts her head to whoever walks with her and licks her nose, as on the film.
 const i=p.action||p.fetching||input.sniff||p.speed>.1?0:p.idle,look=i>1.4&&i<5.4
 if(look&&p.gaze<.02){const d=delta(p.az+Math.PI-p.yaw);p.gazeSide=Math.abs(d)>3?(Math.sin(p.t*7)>0?1:-1):Math.sign(d)||1}
 p.gaze=damp(p.gaze||0,look?1:0,look?4.5:6,dt)
 p.lick=i>3&&i<3.62?Math.sin(Math.PI*(i-3)/.62):0
 // left alone for a while she finds something to do
 if(p.action||p.fetching||p.idle<1){p.habitAt=9;return}
 if(p.idle>p.habitAt){p.habit=((p.habit||0)+1)%3;p.habitAt=p.idle+9;if(p.habit===1)startAction(p,'rub');else p.shakeTime=0}
}
// What Lunka does with a ball on her owner's films: sniffs it, pats it with a front paw, then pushes it with a tilted head.
function play(p,f,dt,dist,input,t){
 if(t<1.1)return p.update(dt,input)
 f.play=(f.play||0)+dt
 const u=f.play,pat=[1.15,1.9,2.6].find(a=>u>=a&&u<a+.5),q=pat==null?0:(u-pat)/.5,head=u>3.3&&u<4.7
 p.tap=Math.sin(Math.PI*q)
 // the ball gives way in the second half of each pat and while her head leans on it
 const was=f.push||0;f.push=Math.min(.15,was+(q>.35&&q<.75?.17*dt:0)+(head?.055*dt:0))
 p.nudge=damp(p.nudge||0,head?.42*Math.sin((u-3.3)*4.4):0,8,dt)
 const angle=delta((p.steerBase??p.az)-f.a),go=dist>.315?Math.min(.22,(dist-.30)*2.2):0
 return p.update(dt,{...input,forward:go*Math.cos(angle),right:go*Math.sin(angle),sniff:true})
}
export function stepGame(p,dt,input){
 if(input.forward||input.right||input.jump)p.action=null
 if(p.action==='pee'){
   p.actionTime=(p.actionTime||0)+dt
   if(p.actionTime>3.1)p.action=null
 }
 p.peePose=damp(p.peePose||0,p.action==='pee'?1:0,7.5,dt)
 p.restPose=damp(p.restPose||0,p.action==='rest'?1:0,6,dt)
 if(p.action==='rub'){p.actionTime+=dt;if(p.actionTime>6.2){p.action=null;p.shakeTime=0}}
 habits(p,dt,input)
 if(p.action)return p.update(dt,{...input,forward:0,right:0,jump:false,sniff:false})
 const f=p.fetching
 if(!f)return p.update(dt,input)
 f.t+=dt;p.tap=0
 if(input.forward||input.right||input.jump||f.play>5.1||f.t>14){
  if(f.play>5.1)p.idle=1.3
  p.ball=p.fetching=null;p.nudge=0
  return p.update(dt,input)
 }
 const t=f.t,u=Math.min(1,t/1.12),s=.32+(f.d-.32)*u*(1.55-.55*u)+(f.push||0)
 const x=f.x+s*f.dx,z=f.z+s*f.dz
 const k=t/.62,b=(t-.62)/.32
 const height=k<1?.35*(1-k)+1.88*k*(1-k):b<1?.51*b*(1-b):0
 p.ball=[x,surface(x,z)+.047+height,z];p.roll=s/.047
 const dist=f.d+(f.push||0)-(p.x-f.x)*f.dx-(p.z-f.z)*f.dz
 if(f.play==null&&t>.33&&dist>.39){
  const angle=delta((p.steerBase??p.az)-f.a),speed=Math.min(1,(dist-.34)*.94)
  return p.update(dt,{...input,forward:speed*Math.cos(angle),right:speed*Math.sin(angle),run:true})
 }
 return play(p,f,dt,dist,input,t)
}
