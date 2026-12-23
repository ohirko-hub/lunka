import {PI,TAU,sin,cos,atan,clamp,mix,ease,mod,add,sub,compose,pose,point,unit,cross,dot,scale} from './math.mjs'
// Limb pivots in rest space: shoulder/elbow/carpus/toe or hip/stifle/hock/toe.
const vec=(x,y,z)=>[x,y,z]
export const zero=vec(0,0,0)
// The rebuilt Lunka has a 4 cm longer back. 'v9' keeps the old skeleton for the WASM fallback model.
let hind=.04
function leg(i){
 const s=i%2?1:-1
 return i<2
 ? [[s*.046,.207,.132],[s*.049,.126,.108],[s*.050,.049,.128],[s*.0516,.016,.149]]
 : [[s*.044,.207,-.147-hind],[s*.051,.128,-.099-hind],[s*.053,.067,-.178-hind],[s*.0532,.016,-.1536-hind]]
}
let legs=[0,1,2,3].map(leg)
export function setRig(name){hind=name==='v9'?0:.04;legs=[0,1,2,3].map(leg)}
const elevation=(a,b)=>atan(b[2]-a[2],a[1]-b[1])
function fit(a,b,A,B){
 const r=elevation(a,b)-elevation(A,B)
 const m=pose(a,A,0,r)
 // small changes in length along the limb axis, no radial change
 const src=sub(b,a),err=sub(B,point(m,b)),f=1/dot(src,src)
 for(let j=0;j<3;j++){
  const h=f*err[j]
  m[4*j]+=h*src[0];m[4*j+1]+=h*src[1];m[4*j+2]+=h*src[2];m[4*j+3]-=h*dot(src,a)
 }
 return m
}
function solve(a,k,b,A,B,side){
 const l1=Math.hypot(...sub(k,a)),l2=Math.hypot(...sub(b,k))
 const d=sub(B,A),l=Math.max(.011,Math.hypot(...d)),r=unit(d),p=unit(cross(r,[1,0,0]))
 const h=(l*l+(l1*l1-l2*l2))/(2*l)
 const v=Math.sqrt(Math.max(.000026,l1*l1-h*h))
 return add(A,add(scale(r,h),scale(p,v*side)))
}
export function gait(speed){
 const run=ease(1.33,2.52,speed),trot=ease(.53,1.19,speed)
 const length=mix(mix(.32,.50,trot),.83+clamp(speed-2.6,0,2.2)*.15,run)
 return {run,trot,length,duty:mix(mix(.645,.402,trot),.224,run),hz:speed/length}
}
// Touch occurs at phase 0. Paw moves at exactly -v during stance. Hermite swing
// is tangent at lift and landing, avoiding a jitter on either side of contact.
// Walk measured on the owner's film of Lunka: 0.8 s a cycle at about 0.4 m/s, stride 0.32 m, fore paws down for 65% of it,
// level back, head carried forward at the height of the back, tail in a ring over the rump.
// Front and hind legs differ as in small breeds on a treadmill: fore paws stay down for about 47% of a trot
// cycle and skim the ground, hind paws for 40% and reach further behind the body.
export const duty=(g,front)=>g.duty+(front?.065:0)*g.trot*(1-g.run)
function step(u,g,front){
 const u0=duty(g,front),h=front?.74:1.06
 if(u<u0)return [(u0*.5-u)*g.length,0,0]
 let q=(u-u0)/(1-u0),s=sin(PI*q)
 let z=(u0*(q*q*(3-2*q)-.5)-(1-u0)*q*(1-q)*(1-2*q)*.59)*g.length
 return [z,s*s*(.029*h+.011*g.trot*h+.036*g.run),s*sin(PI*(q+.23))]
}
export function animate(p){
 const {x=0,y=0,z=0,yaw=0,t=0,phase=0,look=0,pitch=0,bank=0,tilt=0,lean=0,jump=0,stepAt=null}=p
 const speed=Math.max(p.speed||0,.085*(p.turning||0)),bend=p.bend||0,cB=.60*bend+.10*look*(1-ease(.2,.8,p.speed||0)),rB=-.62*bend,inward=.062*bend // spine bent into an arc: shoulders one way, rump the other
 const tap=clamp(p.tap||0),nudge=p.nudge||0,gaze=p.gaze||0,rub=clamp(p.rubPose||0),side=p.rubSide||0,shake=p.shake||0,low=ease(.03,.25,speed)*(1-.55*ease(.9,1.5,speed))*(1-ease(1.8,2.6,speed))
 const sniff=Math.max(p.sniff||0,rub*.55),sh=k=>shake*sin(t*33-k)
 const g=gait(speed),a=phase*TAU,w=ease(0,.27,speed),rg=g.run
 const root=pose(zero,[x,y,z],yaw,pitch,bank)
 const restPose=clamp(p.restPose||0),peePose=clamp(p.peePose||0),sit=clamp(p.sit||0),scr=clamp(p.scratch||0),scrSide=p.scratchSide||1,beat=sin(t*31)
 const mv=w*mix(.006,.011,g.trot), idle=(1-w)*sin(t*3.86)*.00184
 const pulse=-cos(a*2-1.11),kick=sin(a-.23),flight=sin(a*2-1.4)
 const hp=[0,.203,-.137-hind],sp=[0,.203,.119],neck=[0,.25,.145],skull=[0,.303,.181]
 const bob=mix(pulse*mv,kick*.024,rg)
 const zFlex=w*rg*cos(a)*.019
 let rear=pose(hp,add(hp,[sin(a)*.003*w+inward,bob+idle*.47+rg*.004-(hind?.128:.095)*restPose-.076*peePose-.117*sit,zFlex+.008*restPose+.045*sit]),rB-.10*scrSide*scr-.046*sin(a)*w+.10*side*rub,-.082*kick*rg+.20*rub-.67*sit,.10*scrSide*scr+.026*w*cos(a)+.17*sh(1.5))
 let chest=pose(sp,add(sp,[-sin(a)*.003*w+inward,mix(pulse*mv,-kick*.019,rg)+idle+rg*.004-.105*restPose-.012*peePose-.098*rub+.004*sit,-zFlex+.014*restPose+.012*rub-.022*sit]),cB+.05*sin(a)*w,.087*kick*rg+.36*rub-.50*sit,.04*w*sin(a)-lean*.085+.26*sh(.7)+.16*side*rub)
 let neckPos=add(point(chest,neck),[0,-rg*.022-sniff*.049-.021*low,.019*rg+.025*sniff+.012*low])
 let N=pose(neck,neckPos,look*.36+.34*bend+.20*side*rub,.16*rg+.49*sniff+.33*low-.10*gaze+.16*sit+.30*scr,.28*scrSide*scr+tilt*.23+.30*sh(.2)+.35*side*rub)
 let headPos=add(point(N,skull),[0,(idle-.0026*w*flight)+sniff*-.036,.003*sin(t*3.1)*(1-w)+.005*rg])
 let H=pose(skull,headPos,look+.36*bend+.032*sin(t*1.76)+.032*sin(a)*w,tilt*.01+.035*sin(t*2.52)+.051*w*flight+.08*rg+.72*sniff-.24*low-.10*rub-.20*gaze+.24*sit+.16*scr,.42*scrSide*scr+.03*beat*scr+1.02*side*rub+nudge+.42*sh(0)+tilt+lean*-.13+.024*sin(t*1.1))
 let m=[rear,chest,N,H]
 for(const s of [-1,1]){
  const pivot=[s*.067,.354,.181]
  m.push(compose(H,pose(pivot,pivot,lean*.14,-w*(.18+.29*rg+.12*sin(2*a+.55))+.035*sin(4*t+s),s*(w*.072*(1+sin(a*2))+.044*sin(t*2.8+s)-jump*.1+.55*shake)+.75*sh(.9)-.35*side*rub)))
 }
 // tail and plume swing separately
 const pivot=hind?[0,.253,-.206]:[0,.246,-.175],tip=hind?[0,.33,-.246]:[0,.311,-.234]
 const wag=sin(t*(5.6)+.41*sin(t*2.7))*.44+.26*w*sin(a)
 m[6]=compose(rear,pose(pivot,pivot,wag*.38-.45*bend,-.16*rg+.059*cos(t*5.6)+.16*sniff+.38*peePose-.19*restPose-.22*rub-.10*sit,-wag+.4*sh(2.4)))
 m[7]=compose(m[6],pose(tip,tip,-.22*wag,.20*rg+.12*sin(a+.45)*w,-.19*sin(t*5.6-.41)))
 const paws=[],contacts=[],progress=[]
 for(let i=0;i<4;i++){
  const front=i<2,sg=i%2?1:-1
  const rest=legs[i]
  const [hip,knee,ankle,toe]=rest
  const offset=mix(mix([0,.5,.75,.25][i],[0,.5,.5,0][i],g.trot),[.04,.186,.52,.656][i],rg)
  const u=mod(phase+offset),[z1,h1,sw]=step(u,g,front)
  const tZ=z1*w,foot=add(toe,[sg*(.005*sw+.022*peePose*(front?0:1)+.017*restPose+(front?0:.018*sit)),h1*w+.041*jump+(i===1?.040*tap:0),tZ+(i===1?.085*tap:0)+(front?1:-1)*jump*.036+restPose*(front?.072:.045)-peePose*(front?0:.018)+rub*(front?.088:.004)+sit*(front?-.004:.073)+(p.rubStep||0)*(front?0:sg)*.016])
  // the hind paw reaches up behind the ear and scratches
  const up=!front&&sg===scrSide?scr:0
  if(up)for(const [j,v] of [sg*.082,.214+.012*beat,.072+.014*beat].entries())foot[j]=mix(foot[j],v,up)
  // paws keep their place under the bent shoulders and hips
  const turn=front?cB:rB,o=front?sp:hp,fc=cos(turn),fs=sin(turn)
  {const dx=foot[0]-o[0],dz=foot[2]-o[2];foot[0]=o[0]+inward+dx*fc+dz*fs;foot[2]=o[2]-dx*fs+dz*fc}
  if(stepAt&&!jump&&!up){
   const code=point(root,[foot[0],0,foot[2]])
   foot[1]+=clamp(stepAt(code[0],code[2])-code[1],-.049,.061)
  }
  const pawRot=Math.min(w*sw*(front?.57:.56)+.43*jump,.018+h1*w*25+jump)
  const P=pose(toe,foot,turn,pawRot-1.75*up)
  const ankleGoal=point(pose(toe,foot,turn,front?pawRot*.46:sw*w*.28-1.75*up),ankle)
  if(!front){ankleGoal[2]+=tZ*.13;ankleGoal[1]-=Math.max(0,sw)*w*.009}
  let anchor=point(front?chest:rear,hip)
  anchor[2]+=tZ*(front?.32:.22)
  anchor[1]-=Math.max(0,Math.hypot(...sub(anchor,ankleGoal))-(front?.166:.172))*.64
  let k=solve(hip,knee,ankle,anchor,ankleGoal,front?-1:1)
  m.push(fit(hip,knee,anchor,k),fit(knee,ankle,k,ankleGoal),fit(ankle,toe,ankleGoal,foot),P)
  paws.push(point(root,foot));contacts.push(u<duty(g,front)&&jump<.08);progress.push(u)
 }
 const lick=clamp(p.lick||0),jaw=[0,.2905,.262]
 m[24]=H;m[25]=compose(H,pose(jaw,add(jaw,[.004*lick*sin(t*3),-.001*lick,.0205*lick]),0,-.62*lick))
 const bones=new Float32Array(26*12)
 for(let i=0;i<26;i++)bones.set(compose(root,m[i]),i*12)
 bones.set(pose(zero,p.ball||[0,-10,0],0,p.roll||0),24*12)
 return {bones,paws,contacts,progress,snout:point(root,point(H,[0,.30,.297])),head:point(root,headPos)}
}

