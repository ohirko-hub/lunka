import {PI,clamp,sin,cos,mix,delta,damp,atan,ease,camera,forward,add,sub,scale} from './math.mjs'
import {gait,animate} from './motion.mjs'
import {GROUND,ROOMS} from './route.mjs'

// Measurements match the nosings and curbs in studio/block.py and yard.py.
const tread=.316,rise=.147,landing=7*rise,edge=2.21+tread*6
const stairs=(x,z)=>z>=.10&&z<=1.55&&x>=-1.773&&x<=edge+.014
// The CPU fallback has only the courtyard of version 9.
let walk=true
export function setWorld(whole){walk=whole}
export function surface(x,z){
 if(walk&&z>25.4){
  for(const g of GROUND)if(x>=g[0]&&x<=g[1]&&z>=g[2]&&z<=g[3])return g[4]
 }
 if(stairs(x,z)){
  if(x<=2.21)return z<.453&&Math.abs(x)<.51?1.046:landing
  return rise*clamp(Math.ceil((edge+.016-x)/tread),1,6)
 }
 if(x>=-7.09&&x<12.58&&z>=9.117&&z<34.315){
  const u=Math.abs(x-5.58),v=Math.abs(z-24.717),w=Math.abs(x+2.836)
  if((z<=23.97&&u<.852)||v<.799||(z>=25.464&&w<.852))return .056
  if(z<9.151||x<-7.008)return .064
  if(z<9.929&&u<1.381-(z-9.117)*.65)return .06
  return .041
 }
 if(z>=34.315&&x>=-10.21&&x<14.95)return .041
 if(x<=-7.11&&x>=-15.27&&z>=9.04)return .019
 if(x<-15.27&&z>=8.25)return .04
 if(x<-7.905&&z<4.846)return .056
 if(x<-1.916&&x>-7.84&&z<1.101)return .039
 return 0
}
// A continuous central support curve for the body, discrete toe placement on steps.
export function support(x,z){
 if(z<.10||z>1.55||x<2.14||x>edge+.176)return surface(x,z)
 return rise*clamp(.5+(edge+.016-x)/tread,0,7)
}
export function geometry(level){
 return level.grid.map(([x,z,w,d,a,top,lo,type])=>({x,z,w,d,c:cos(a),s:sin(a),top,lo,type,rad:Math.hypot(w,d)}))
}
function offset(B,x,z){
 let dx=x-B.x,dz=z-B.z
 return [dx*B.c-dz*B.s,dx*B.s+dz*B.c]
}
function push(B,p,r){
 let [u,v]=offset(B,p.x,p.z)
 let x=u-clamp(u,-B.w,B.w),z=v-clamp(v,-B.d,B.d)
 if(B.type==='round'){x=u;z=v;r+=B.w}
 let d2=x*x+z*z
 if(d2>=r*r)return
 if(d2<1e-12){
  let a=B.w-Math.abs(u),b=B.d-Math.abs(v)
  if(a<b)x=(u<0?-1:1)*(a+r)
  else z=(v<0?-1:1)*(b+r)
 }else{
  let k=r/Math.sqrt(d2)-1;x*=k;z*=k
 }
 p.x+=B.c*x+B.s*z
 p.z+=B.c*z-B.s*x
}
function boundaries(p){
 if(!walk){p.x=clamp(p.x,-14.655,p.z>7.23?12.226:16.867);p.z=clamp(p.z,.241,33.76);return}
 let near=1e9,x=p.x,z=p.z
 for(const r of ROOMS){
  const a=clamp(p.x,r[0],r[1]),b=clamp(p.z,r[2],r[3]),d=(a-p.x)**2+(b-p.z)**2
  if(d===0)return
  if(d<near){near=d;x=a;z=b}
 }
 p.x=x;p.z=z
}
export function resolve(boxes,p,last){
 const h=surface(last.x,last.z)
 const radius=.133
 for(let pass=0;pass<3;pass++){
  boundaries(p)
  for(const B of boxes){
   if(Math.abs(p.x-B.x)>B.rad+.261||Math.abs(p.z-B.z)>B.rad+.261)continue
   if(B.top<h+.035||B.lo>h+.361)continue
   if(h>.736&&p.z<1.5&&(B.type==='platform'||(B.type==='solid'&&B.top<=landing&&B.x>=-1.78&&B.x<2.2)))continue
   const dx=.102*sin(p.yaw),dz=.102*cos(p.yaw)
   for(let q of [-1,1]){
    let tip={x:p.x+q*dx,z:p.z+q*dz}
    push(B,tip,radius)
    p.x=tip.x-q*dx;p.z=tip.z-q*dz
   }
  }
  // The concrete supporting cheek is solid up to the handrail.
  if(p.x>-1.77-radius&&p.x<edge+.012&&p.z<1.55+radius&&last.z>1.55&&h<.1)p.z=1.55+radius
 }
 boundaries(p)
 if(Math.abs(h-surface(p.x,p.z))>.176){
  if(Math.abs(h-surface(p.x,last.z))<=.176)p.z=last.z
  else if(Math.abs(h-surface(last.x,p.z))<=.176)p.x=last.x
  else {p.x=last.x;p.z=last.z}
 }
 return p
}
// Sweep the camera boom through expanded oriented boxes, not through the dog.
export function arm(boxes,a,b){
 let t=1,dy=b[1]-a[1]
 const reach=Math.hypot(b[0]-a[0],b[2]-a[2])+.2,steps=Math.max(20,Math.ceil(reach*12))
 for(const B of boxes){
  if(B.type==='mesh'||B.top<Math.min(a[1],b[1])-.05||B.lo>Math.max(a[1],b[1])+.05)continue
  if(Math.abs(B.x-a[0])>B.rad+reach||Math.abs(B.z-a[2])>B.rad+reach)continue
  const p=offset(B,a[0],a[2]),q=offset(B,b[0],b[2])
  let lo=0,hi=t
  for(let i=0;i<3;i++){
   let f=i===2?a[1]:p[i],d=i===2?dy:q[i]-p[i],w=i===0?B.w:B.d
   let min=(i===2?B.lo:-w)-.064,max=(i===2?B.top:w)+.064
   if(Math.abs(d)<1e-6){
    if(f<min||f>max){hi=-1;break}
   }else{
    let l=(min-f)/d,r=(max-f)/d
    lo=Math.max(lo,Math.min(l,r));hi=Math.min(hi,Math.max(l,r))
   }
  }
  if(lo<=hi&&hi>.002)t=Math.min(t,Math.max(0,lo-.025))
 }
 // The steps also block the camera when it trails behind a descending dog.
 for(let k=1;k<=steps;k++){
  const u=k/steps
  if(u>t)break
  if(mix(a[1],b[1],u)<surface(mix(a[0],b[0],u),mix(a[2],b[2],u))+.072){
   t=(k-1)/steps;break
  }
 }
 return t
}
export const ZOOM=[.52,3.2]
export class Walk {
 constructor(level){
  this.boxes=geometry(level)
  this.zoom=this.zoomTo=1 // camera distance chosen by the player, kept between walks
  this.reset()
 }
 reset(x=.737,z=6.367,yaw=1.029){
  this.x=x;this.z=z;this.y=support(x,z);this.yaw=this.az=yaw
  this.steerBase=null;this.orbitDelay=0;this.free=false;this.gesture=null
  this.el=.214;this.speed=0;this.pace=0;this.t=0;this.phase=0;this.distance=0
  this.bank=0;this.pitch=0;this.lean=0;this.bend=this.turning=0;this.look=0;this.sniff=0
  this.jump=0;this.lift=0;this.vy=0;this.buffer=0;this.boom=1;this.camY=this.y
  this.tilt=0;this.stepAt=surface;this.idle=0;this.heldJump=false
  this.action=null;this.actionTime=0;this.peePose=this.restPose=this.rubPose=this.rubSide=this.rubStep=this.shake=this.gaze=this.lick=0;this.gazeSide=1;this.shakeTime=null;this.life=null;this.still=this.sit=this.scratch=this.stretch=this.wonder=0
 }
 update(dt,inpt={}){
  const t=clamp(dt,0,.115)
  this.az=delta(this.az+(inpt.turn||0)+t*(inpt.spin||0)*2.09)
  this.el=clamp(this.el+(inpt.tilt||0),-.039,.909)
  if(inpt.zoom)this.zoomTo=clamp(this.zoomTo*inpt.zoom,ZOOM[0],ZOOM[1])
  this.zoom=damp(this.zoom,this.zoomTo,13,t)
  if(inpt.auto)this.free=true // she walks by herself: the view stays as it is
  // Freeze the steering frame for one continuous gesture. Camera lag and
  // automatic yaw must never be integrated back into the requested heading.
  const manual=inpt.orbiting||inpt.turn||inpt.spin||inpt.tilt
  if(manual){this.orbitDelay=.82;this.free=true}
  if(inpt.center){this.az=this.yaw;this.el=.214;this.orbitDelay=0;this.free=false}
  const gesture=inpt.gesture??null
  if(Math.hypot(inpt.forward||0,inpt.right||0)<=.035)this.steerBase=null
  else if(this.steerBase===null||gesture!==this.gesture)this.steerBase=this.az
  this.gesture=gesture
  if(inpt.jump&&!this.heldJump)this.buffer=.11
  this.heldJump=!!inpt.jump
  let steps=Math.max(1,Math.ceil(t*100))
  for(let i=0;i<steps;i++)this.advance(t/steps,inpt)
  return this
 }
 advance(dt,input){
  if(!dt)return
  this.t+=dt
  const f=input.forward||0,r=input.right||0
  const stick=clamp(Math.hypot(f,r)),moving=stick>.035
  this.idle=moving?0:this.idle+dt
  const desired=moving?(this.steerBase??this.az)-atan(r,f):this.yaw
  const error=delta(desired-this.yaw),yawRate=clamp(error*16,-9.6,9.6)
  this.yaw=delta(this.yaw+yawRate*dt)
  // The view that the player chose stays while she stands. It goes back behind her once she walks.
  if(this.orbitDelay>0)this.orbitDelay=Math.max(0,this.orbitDelay-dt)
  else if(!this.free||moving&&!input.auto){
   this.free=false
   const gap=delta(this.yaw-this.az)
   const step=clamp(gap*(1-Math.exp(-5.1*dt)),-4.2*dt,4.2*dt)
   this.az=delta(this.az+step)
   this.el=damp(this.el,.214,3.2,dt)
  }
  let d=sin(this.yaw),e=cos(this.yaw)
  const onSteps=this.z<1.684&&this.x>=1.887&&this.x<=4.52
  const max=onSteps?1.083:input.run?3.92:input.slow?.791:1.67
  const target=moving?max*stick*ease(-.12,.856,cos(error)):0
  this.pace+=clamp(target-this.pace,-14.2*dt,9.6*dt)
  const last={x:this.x,z:this.z}
  this.x+=d*this.pace*dt;this.z+=e*this.pace*dt
  resolve(this.boxes,this,last)
  const ds=Math.hypot(this.x-last.x,this.z-last.z)
  const actual=Math.min(this.pace,ds/dt)
  this.distance+=actual*dt
  this.speed=damp(this.speed,actual,22,dt)
  if(this.speed<.0005)this.speed=0
  const steps=Math.max(this.speed,.085*this.turning)
  this.phase=(this.phase+Math.max(actual,.085*this.turning)*dt/gait(steps).length)%1
  const h=support(this.x,this.z)
  const axis=(dx,dz)=>Math.atan((support(this.x-dx*.153,this.z-dz*.153)-support(this.x+dx*.153,this.z+dz*.153))/.306)
  this.pitch=damp(this.pitch,clamp(axis(d,e),-.47,.47),27,dt)
  this.bank=damp(this.bank,clamp(-axis(e,-d),-.29,.29),25,dt)
  this.lean=damp(this.lean,clamp(yawRate*this.speed*.051,-.67,.67),12,dt)
  // the spine follows every turn; a slow turn on the spot is stepped, not slid
  this.bend=damp(this.bend,clamp(clamp(yawRate*.085,-.5,.5)+(this.curl||0),-1.1,1.1),6,dt)
  this.turning=damp(this.turning,Math.abs(yawRate),14,dt)
  this.look=damp(this.look,clamp(error*.42,-.57,.57)+ease(1.3,1.9,this.idle)*.294*sin(this.t*1.72)*(1-(this.gaze||0))+.92*(this.gaze||0)*(this.gazeSide||1)+(this.wonder||0)*(1-(this.gaze||0)),12,dt)
  this.tilt=damp(this.tilt,ease(2,2.4,this.idle)*.086*sin(this.t*2.08),6,dt)
  this.sniff=damp(this.sniff,input.sniff&&this.speed<.65?1:0,11,dt)
  if(this.buffer>0&&this.lift<=0&&!onSteps){this.vy=2.375;this.buffer=0}
  this.buffer=Math.max(0,this.buffer-dt)
  this.vy-=9.81*dt;this.lift=Math.max(0,this.lift+this.vy*dt)
  if(!this.lift)this.vy=0
  this.jump=ease(0,.176,this.lift)
  this.y=h+this.lift
  this.camY=damp(this.camY,h+this.lift*.24,15,dt)
 }
 pose(){return animate(this)}
 camera(aspect,dt=1/60){
  const vfov=(aspect<.83?66:53.5)+this.speed*.96
  const dist=((aspect<.83?1.282:1.218)+.041*this.speed)*this.zoom,far=Math.max(1,this.zoom)
  const pivot=[this.x,this.camY+.233,this.z],lift=.12*ease(1,ZOOM[1],this.zoom),ray=forward(this.az,-this.el-lift)
  let end=sub(pivot,scale(ray,dist))
  let t=arm(this.boxes,pivot,end)
  // Elevate over the shoulder in confined corners. Keep the nose in view.
  if(t*far<.69){
   let higher=sub(pivot,scale(forward(this.az,-mix(this.el,1.47,ease(.693,.19,t*far))),dist))
   const u=arm(this.boxes,pivot,higher)
   if(u>=t){t=u;end=higher}
  }
  this.boom=Math.min(t,damp(this.boom,t,6,clamp(dt,0,.12)))
  const eye=add(pivot,scale(sub(end,pivot),this.boom))
  eye[1]=Math.max(eye[1],surface(eye[0],eye[2])+.084,pivot[1]+.697*ease(.41,.121,this.boom*far))
  const aim=add(pivot,scale(forward(this.az),.357))
  aim[1]+=.152*this.boom+.04*this.jump
  return camera(eye,aim,aspect,vfov*PI/180,.022,112,this.lean*-.015)
 }
}

