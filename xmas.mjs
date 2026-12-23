// Christmas: what stands in the yard, snow, lights and paw prints.
import {surface} from './control.mjs'
import {sample} from './assets.mjs'
import {pose,point,sin,cos,atan,clamp,delta,damp,ease} from './math.mjs'
// name, x, z, yaw, collision radius, height, shells
export const props=[
 {name:'choinka',x:1.95,z:2.85,yaw:.3,r:.52,top:3,pile:11,blob:[1.05,.55]},
 {name:'prezenty',x:2.15,z:3.72,yaw:.25,box:[.44,.24],top:.45,pile:3,blob:[.5,.4]},
 {name:'balwan',x:-.18,z:2.75,yaw:.18,r:.36,top:1.6,pile:7,blob:[.5,.5]},
 {name:'mikolaj',x:6.95,z:6.0,yaw:-1.5,r:.32,top:1.9,pile:8,blob:[.45,.5]},
 {name:'rudolf',x:7.83,z:7.77,yaw:-1.15,box:[.20,.62],top:1.5,pile:7,blob:[.62,.42]},
 {name:'renifer',x:8.17,z:8.53,yaw:-1.15,box:[.20,.62],top:1.5,pile:7,blob:[.62,.42]},
 {name:'sanie',x:9.95,z:7.27,yaw:-1.15,box:[.46,.94],top:1.2,pile:5,blob:[.95,.55]},
 {name:'lampki',x:0,z:0,yaw:0,pile:1}]
export function winterBoxes(){return props.filter(p=>p.top).map(p=>p.r?{x:p.x,z:p.z,w:p.r,d:p.r,c:1,s:0,top:p.top,lo:0,type:'round',rad:p.r*1.42}:{x:p.x,z:p.z,w:p.box[0],d:p.box[1],c:cos(p.yaw),s:sin(p.yaw),top:p.top,lo:0,type:'solid',rad:Math.hypot(...p.box)})}
const lamps=[[1.95,1.5,3.75,.9,1.25,.74,.34],[0,2.7,1.0,.55,1.5,.85,.40],[7.6,1.7,6.9,.7,1.05,.62,.30],[-2.6,1.0,8.9,1.2,.55,.34,.20],[3.2,1.0,8.8,1.2,.55,.34,.20]]
export function christmas({T,G,mat,add,scene,U,yard,groups,bake,maxS,library}){
 let winter=false
 // ---------------------------------------------------------------- yard
 const placed=[],hidden=new Set(['korony','listowie'])
 const flakes=new T.InstancedBufferGeometry(),prints=new T.InstancedBufferGeometry(),square=new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)
 const blend={transparent:true,depthWrite:false};let flakeM,printM,at=0;const N=72,foot=new Float32Array(N*4),turn=new Float32Array(N),was=[0,0,0,0]
 for(const g of [flakes,prints]){g.setAttribute('position',square);g.setIndex([0,1,2,0,2,3]);g.boundingSphere=new T.Sphere(new T.Vector3(),1e4)}
 {const s=new Float32Array(1100*4);let q=33;for(let i=0;i<s.length;i++)s[i]=(q=q*16807%2147483647)/2147483647;flakes.setAttribute('seed',new T.InstancedBufferAttribute(s,4));prints.setAttribute('seed',new T.InstancedBufferAttribute(foot,4));prints.setAttribute('turn',new T.InstancedBufferAttribute(turn,1))}
 // day, blue Christmas dusk or lamp-lit evening
 function tones(){
  const dusk=winter&&!U.uNight.value,night=U.uNight.value
  U.uTone.value.set(...(dusk?[.34,.42,.64]:[1,1,1]));U.sunCol.value.set(...(dusk?[.050,.062,.095]:[.62,.585,.53]));U.uExpo.value=night?1.62:dusk?1.30:1
  const low=night?.10:.34
  for(const p of placed){const t=U.uTone.value,g=sample(yard,p.x,p.z),k=[Math.max(g[0],low)*t.x,Math.max(g[1],low)*t.y,Math.max(g[2],low)*t.z];p.own.uGi.value.set(...k,night?0:g[3]);p.own.uGiC.value.set(...k)}
 }
 async function season(on){
  winter=on
  if(on&&!placed.length){
   const l=await library('winter');if(placed.length)return
   for(const p of props){
    const y=p.top?surface(p.x,p.z):0,g=null,b=new Float32Array(312);for(let i=0;i<26;i++)b.set([1,0,0,0,0,1,0,0,0,0,1,0],i*12)
    const own={uShells:{value:1},uOwn:{value:0},uPlace:{value:new T.Vector4(p.x,y,p.z,p.yaw)},uTint:{value:new T.Vector3(1,1,1)},uBones:{value:b},uWind:{value:new T.Vector3()},uGi:{value:new T.Vector4()},uGiC:{value:new T.Vector3()}}
    const m=add(l[p.name],mat(G.wearVert,G.wearFrag,own,{alphaToCoverage:maxS>1}),4);m.frustumCulled=false;placed.push({...p,m,own,b,face:p.yaw})
   }
   flakeM=add(flakes,mat(G.flakeVert,G.flakeFrag,{},blend),990);printM=add(prints,mat(G.printVert,G.printFrag,{},blend),950)
  }
  if(winter!==on)return
  for(const q of [...placed.map(p=>p.m),flakeM,printM])if(q)q.visible=on
  for(const g of groups)g.off=on&&hidden.has(g.userData.id)
  U.uSnow.value=on?1:0;tones()
  lamps.forEach((l,i)=>{U.uLamp.value[i].set(...l.slice(0,4));U.uLampC.value[i].set(l[4],l[5],l[6])})
  props.filter(p=>p.blob).forEach((p,i)=>U.uBlob.value[i].set(p.x,p.z,...p.blob))
  foot.fill(0);prints.attributes.seed.needsUpdate=true;await bake()
 }
 return {season,tones,get winter(){return winter},
  frame(p,ps){
   if(!U.uSnow.value)return
   const t=p.t||0
   for(const o of placed){
    const d=Math.hypot(o.x-p.x,o.z-p.z)
    if(o.name==='mikolaj'){
     o.face=clamp(atan(p.x-o.x,p.z-o.z)-o.yaw,-9,9);o.turn=damp(o.turn||0,clamp(delta(o.face),-1.1,1.1),2.5,1/60);o.own.uPlace.value.w=o.yaw+o.turn
     const s=[.23,1.33,0],w=.5+.5*ease(5,2.5,d);o.b.set(pose(s,s,0,.05*sin(t*2.1),-.12+.30*w*sin(t*5.2)),12)
    }else if(o.name==='rudolf'||o.name==='renifer'){
     const k=o.name==='rudolf'?0:2.6,s=[0,.98,.30],to=clamp(delta(atan(p.x-o.x,p.z-o.z)-o.yaw),-.75,.75)*ease(4.5,2.2,d);o.turn=damp(o.turn||0,to+.16*sin(t*.5+k),2.2,1/60)
     o.b.set(pose(s,s,o.turn,.05*sin(t*.83+k)+.10*Math.max(0,sin(t*.31+k)),0),12)
    }
   }
   // paw prints: one per landing, the oldest fades first
   ps.contacts.forEach((c,i)=>{if(c&&!was[i]&&p.speed>.12&&!p.peePose){const f=ps.paws[i];if(f[1]-surface(f[0],f[2])<.05&&surface(f[0],f[2])<.08){foot.set([f[0],surface(f[0],f[2]),f[2],1],at*4);turn[at]=p.yaw;at=(at+1)%N;for(let j=0;j<N;j++)if(foot[4*j+3])foot[4*j+3]=Math.min(1,((j-at+N)%N)/20);prints.attributes.seed.needsUpdate=prints.attributes.turn.needsUpdate=true}}was[i]=c})
  },
  eye(E,q,cam){
   if(!U.uSnow.value)return
   flakes.instanceCount=q<12?260:q<17?520:1000;prints.instanceCount=N
   for(const o of placed){const d=Math.hypot(o.x-E[0],o.z-E[2]),k=!o.m.geometry.fuzzy?1:Math.max(3,Math.round(o.pile*(q<12?.5:q<17?.75:1)*(d>9?.4:d>4.5?.7:1)));o.m.renderOrder=2+d;o.count=k}
  },
  before(k){for(const o of placed){const c=o.m.geometry.fuzzy?Math.max(1,Math.min(o.count||3,k)):1;o.own.uShells.value=o.m.geometry.instanceCount=c}if(flakeM)flakeM.visible=printM.visible=!!U.uSnow.value&&k>3}
 }
}
