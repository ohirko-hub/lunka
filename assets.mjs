import {clamp,mix} from './math.mjs'
// origin, step and size of the grid that lights the dog
const grid=level=>level.probe||[-19,-2,.2,181,186]
export function yardData(buffer,level,planar=false){
 const [nv,ni,sz,nl]=new Uint32Array(buffer,0,4)
 if(sz!==level.atlas || nl!==grid(level)[3]*grid(level)[4] || 16+32*nv+4*ni+nl*4!==buffer.byteLength)throw Error('Niekompletne dane podwórka')
 const packed=new Uint32Array(buffer,16,nv*8),vertices=planar?null:new Uint32Array(nv*8)
 if(!planar)for(let field=0;field<8;field++)for(let i=0;i<nv;i++)vertices[8*i+field]=packed[field*nv+i]
 const indices=new Uint32Array(buffer,16+nv*32,ni)
 for(let i=1;i<ni;i++)indices[i]+=indices[i-1]
 const probes=new Uint8Array(buffer,16+nv*32+4*ni,nl*4).slice()   // a copy: a view would keep the whole file in memory
 return {vertices,packed:planar?packed:null,indices,probes,level}
}
export function dogData(buffer){
 const [nv,ni,sv,si]=new Uint32Array(buffer,0,4)
 if(16+24*nv+4*ni!==buffer.byteLength)throw Error('Brakuje danych modelu Luny')
 return {nv,ni,sv,si,vertices:new Uint8Array(buffer,16,nv*24),indices:new Uint32Array(buffer,16+nv*24,ni)}
}
export function sample({probes,level},x,z){
 const [X,Z,step,W,H]=grid(level),a=clamp((x-X)/step,0,W-1.001),b=clamp((z-Z)/step,0,H-1.001)
 const u=Math.floor(a),v=Math.floor(b),k=4*(u+W*v),n=4*W
 return [0,1,2,3].map(i=>{
  let p=k+i,d=mix(mix(probes[p],probes[p+4],a-u),mix(probes[p+n],probes[p+n+4],a-u),b-v)/255
  return i===3?d:d*d*2
 })
}
export function visible(group,cam,limit=1){
 const l=group.lo,h=group.hi,v=cam.vp,eye=cam.eye
 let far2=0
 for(let i=0;i<3;i++){let d=Math.max(0,l[i]-eye[i],eye[i]-h[i]);far2+=d*d}
 if((group.flag&1)&&far2>limit*limit*286)return false
 if(far2>108*108)return false
 for(let i=0;i<=4;i+=4)for(let k=-1;k<=1;k+=2){
  let a=v[12]+k*v[i],b=v[13]+k*v[i+1],c=v[14]+k*v[i+2]
  if(v[15]+k*v[i+3]+(a>0?h:l)[0]*a+(b>0?h:l)[1]*b+(c>0?h:l)[2]*c<-.21)return false
 }
 return true
}
// The CPU fallback keeps the version 9 world, which its rasteriser was built for.
const old=new Set(['level.json','yard.bin','luna.bin','bounce.webp','sun.webp'])
let legacy=false
async function request(path){
 let response=await fetch(new URL((legacy&&old.has(path.replace('.bin.json','.bin'))?'./data9/':'./data/')+path,import.meta.url),{credentials:'same-origin'})
 if(!response.ok)throw Error('Brak pliku '+path+' ('+response.status+')')
 return response
}
// Some hosts refuse unknown binary files. Their copy carries the same bytes as base64 text, see web.py.
const text=()=>globalThis.document?.querySelector('meta[name=luna-data][content=text]')
export async function raw(name){
 if(!text())return new Uint8Array(await (await request(name)).arrayBuffer())
 // Decoded piece by piece: holding the text, its lines and the bytes together would triple the memory a phone needs.
 const body=(await request(name+'.json')).body.getReader(),utf=new TextDecoder(),parts=[];let rest='',size=0
 for(;;){
  const {done,value}=await body.read();rest+=done?'':utf.decode(value,{stream:true})
  let a=0,b;while((b=rest.indexOf('"',a))>=0){const e=rest.indexOf('"',b+1);if(e<0)break;const s=atob(rest.slice(b+1,e)),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);parts.push(u);size+=u.length;a=e+1}
  rest=rest.slice(a);if(done)break
 }
 const out=new Uint8Array(size);let at=0;while(parts.length){const p=parts.shift();out.set(p,at);at+=p.length}
 return out
}
export async function gunzip(bytes){
 if(bytes[0]!==31||bytes[1]!==139)return bytes.buffer
 if(!globalThis.DecompressionStream)throw Error('Potrzebna jest aktualna wersja Safari lub Chrome.')
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
// Evening light for the same geometry: vertices, dog probes, cars.
export async function eveningData(){
 const buf=await gunzip(await raw('noc.bin')),h=new Uint32Array(buf,0,3);let at=12
 return [...h].map(n=>{const a=new Uint8Array(buf,at,n*4),o=new Uint8Array(n*4);for(let i=0;i<n;i++)for(let k=0;k<4;k++)o[4*i+k]=a[k*n+i];at+=n*4;return o})
}
const unpack=async name=>gunzip(await raw(name+'.bin'))
export async function sceneData(status,fallback=false){
 legacy=fallback
 const jobs=[request('level.json').then(r=>r.json()),unpack('yard')]
 if(fallback)jobs.push(unpack('luna'))
 const [level,world,pet]=await Promise.all(jobs.map(p=>p.then(r=>{status();return r})))
 return {yard:yardData(world,level,!fallback),dog:pet&&dogData(pet)}
}
export async function pixels(name,w,h){
 const blob=await (await request(name+'.webp')).blob()
 const url=URL.createObjectURL(blob),im=new Image()
 try{
  im.src=url;await im.decode()
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,w,h)
  const data=new Uint8Array(ctx.getImageData(0,0,w,h).data.buffer)
  canvas.width=1;canvas.height=1
  return data
 }finally{URL.revokeObjectURL(url)}
}
export async function sequence(jobs,n=3){
 let i=0
 const next=async()=>{while(i<jobs.length)await jobs[i++]()}
 await Promise.all(Array.from({length:n},next))
}

