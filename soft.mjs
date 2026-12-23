import {raw,sample,visible,sequence,pixels} from './assets.mjs'
export async function software(canvas,{yard,dog},status,tex=pixels,code=null){
 const source=code||(await raw('../draw.wasm')).buffer
 const {instance:{exports:m}}=await WebAssembly.instantiate(source,{})
 let at=m.__heap_base.value
 m.memory.grow(Math.ceil((yard.vertices.byteLength+yard.indices.byteLength+dog.vertices.byteLength+dog.indices.byteLength+12*4194304+8*yard.level.atlas**2+65536)/65536))
 let bytes=new Uint8Array(m.memory.buffer)
 const put=arr=>{const pos=at;bytes.set(new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength),pos);at=(at+arr.byteLength+15)&~15;return pos}
 const yv=put(yard.vertices),yi=put(yard.indices),dv=put(dog.vertices),di=put(dog.indices)
 const sz=yard.level.atlas
 const jobs=[]
 for(let i=1;i<=12;i++)jobs.push(async()=>{m.texture(i,put(await tex('c'+i,1024,1024)));status()})
 await sequence(jobs,2)
 for(let [i,key] of [[16,'bounce'],[17,'sun']]){
  m.texture(i,put(await tex(key,sz,sz)));status()
 }
 let params=new Float32Array(bytes.buffer,at,368)
 const bufferStart=(at+368*4+15)&~15
 let capacity=0
 function reserve(count){
  if(count<=capacity)return false
  const size=count*4,required=bufferStart+size*4
  const pages=Math.ceil((required-m.memory.buffer.byteLength)/65536)
  if(pages>0)m.memory.grow(pages)
  bytes=new Uint8Array(m.memory.buffer)
  params=new Float32Array(bytes.buffer,at,368)
  m.buffers(bufferStart,bufferStart+size,bufferStart+size*2,bufferStart+size*3)
  capacity=count;return true
 }
 const ctx=canvas.getContext('2d',{alpha:false})
 let frame=null,src,lastW=0,lastH=0,lastOutputW=0,lastOutputH=0,lastVP=new Float32Array(16),lastX=NaN,lastZ=NaN
 const groups=yard.level.groups
 const penalties={asphalt:31,yards:4,path:2,korony:8,igły:8,silhouette:90}
 const live=[]
 return Object.assign((cam,p)=>{
  let pose=p.pose(),w=canvas.width,h=canvas.height
  if(w*h>8400000)throw Error('Za duży ekran')
  if(reserve(w*h)){frame=null;lastW=lastH=0;lastX=NaN}
  if(w!==lastOutputW||h!==lastOutputH){lastOutputW=w;lastOutputH=h;lastW=lastH=0}
  const gi=sample(yard.probes,p.x,p.z)
  params.set(cam.vp);params.set([p.x,p.y,p.z,gi[3],gi[1]],16)
  params.set(pose.bones,32);params.set(cam.eye,344);params.set(cam.basis,347)
  const moving=p.speed>.14||Math.abs(p.lean)>.05
  const factor=moving?Math.min(1,Math.sqrt((p.motionPixels||94000)/(w*h))):1
  const W=Math.max(2,Math.round(w*factor)),H=Math.max(2,Math.round(h*factor))
  const reuse=lastW===W&&lastH===H&&p.x===lastX&&p.z===lastZ&&cam.vp.every((v,k)=>v===lastVP[k])
  let ptr=m.begin(W,H,sz,at)
  if(!reuse){
  lastW=W;lastH=H;lastVP.set(cam.vp);lastX=p.x;lastZ=p.z
  live.length=0
  for(let a of groups)if(visible(a,cam,.87)){
   const dx=Math.max(0,a.lo[0]-p.x,p.x-a.hi[0]),dz=Math.max(0,a.lo[2]-p.z,p.z-a.hi[2])
   a.sortKey=Math.sqrt(dx*dx+dz*dz)+(penalties[a.id]||0)
   live.push(a)
  }
  live.sort((a,b)=>a.sortKey-b.sortKey)
  for(let a of live)m.yard(yv,yi,a.v,a.n,a.f,a.count)
  }
  m.composite(w,h,reuse?1:0)
  m.pet(dv,di,dog.sv,dog.si)
  if(!frame||frame.width!==w||frame.height!==h){
   src=new Uint8ClampedArray(bytes.buffer,ptr,w*h*4)
   frame=new ImageData(src,w,h)
  }
  ctx.putImageData(frame,0,0)
 },{kind:'WASM',finish(){},info:()=>({renderer:'procesor'})})
}
