import {stepGame} from './fetch.mjs'
// Built-in frame-rate test: standing and running, in every quality, on the player's own device.
const list=[['flow','Płynnie'],['720','HD'],['1080','Full HD'],['1440','QHD'],['2160','4K']]
export async function benchmark({canvas,draw,walk:p,setQuality,size,progress,tune,idle=3.5,run=5}){
 const rows=[],next=()=>new Promise(requestAnimationFrame),aspect=()=>canvas.width/canvas.height
 async function measure(seconds,input,fluid){
  let t0=await next(),last=t0,n=0,worst=0
  while(last-t0<seconds*1000){
   const t=await next(),dt=t-last;last=t;n++;worst=Math.max(worst,dt)
   if(input&&p.z>21&&Math.cos(p.yaw)>0||input&&p.z<12&&Math.cos(p.yaw)<0){const back=Math.cos(p.yaw)>0;p.reset(5.58,back?21:12,back?Math.PI:0)}
   if(fluid)tune?.(dt)
   stepGame(p,Math.min(dt/1000,.095),input||{});draw(p.camera(aspect(),dt/1000),p)
  }
  return {fps:n*1000/(last-t0),worst}
 }
 for(const [q,name] of list){
  const row={q,name}
  try{
   setQuality(q);p.fetching=p.ball=p.action=null
   for(const [key,sec,input] of [['idle',idle,null],['run',run,{forward:1,run:true}]]){
    progress(name+(input?', bieg':', postój'));p.reset(5.58,12,0)
    await measure(q==='flow'?2.5:.7,input,q==='flow')
    row[key]=await measure(sec,input,q==='flow');row[key].size=size()
   }
  }catch(e){row.error=String(e?.message||e)}
  rows.push(row)
 }
 return rows
}
export function report(rows,draw){
 const f=v=>v?v.fps.toFixed(1).replace('.',','):'brak',i=draw.info()
 return {device:`${draw.kind}, ${i.renderer}`,browser:navigator.userAgent,rows:rows.map(r=>[r.name,r.error?'nie działa':r.run.size.join(' × '),f(r.idle),f(r.run)])}
}
