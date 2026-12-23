// Display canvas resolution; only the expensive static background is dynamically
// reduced while walking. True selected resolution when stopped.
export const qualityMotion={flow:94000,720:210000,1080:350000,1440:540000,2160:900000}
const longEdge={720:1280,1080:1920,1440:2560,2160:3840}
const cap={720:921600,1080:2073600,1440:3686400,2160:8294400}
export function qualitySize(q,a){
 a=Number.isFinite(a)&&a>0?a:9/16
 let w,h
 if(q==='flow'||!longEdge[q]){w=Math.sqrt(283000*a);h=w/a}
 else{
  const side=longEdge[q]
  if(a<1){h=side;w=h*a}else{w=side;h=w/a}
  const k=Math.min(1,Math.sqrt(cap[q]/(w*h)))
  w*=k;h*=k
 }
 return [Math.max(2,Math.floor(w)),Math.max(2,Math.floor(h))]
}

// Hardware mode. A chosen quality is always rendered at its exact size, also while running.
// Only "Płynnie" may move: it looks for the largest picture this device draws at about 60 FPS.
// lean: 0 computer, 1 phone or tablet, 2 device on which the game has already failed to start
const most=[1700000,820000,330000],begin=[900000,420000,240000]
export class Fluid{
 constructor(px,lean=0){this.max=Math.min(px,most[lean]);this.px=Math.min(this.max,begin[lean]);this.ceil=Infinity;this.sum=this.n=this.good=0;this.lite=false}
 size(a){return [Math.max(2,Math.round(Math.sqrt(this.px*a)/2)*2),Math.max(2,Math.round(Math.sqrt(this.px/a)/2)*2)]}
 frame(ms){
  if(ms>250)return false
  this.sum+=ms;if(++this.n<45)return false
  const avg=this.sum/this.n;this.sum=this.n=0
  if(avg>19.5&&this.px>230000){this.ceil=this.px;this.good=0;this.px=Math.max(230000,this.px*Math.max(.55,Math.min(.88,17/avg)));return true}
  if(avg>24&&!this.lite){this.lite=true;return true}
  if(avg<17.4&&++this.good>=4){this.good=0;const next=Math.min(this.max,this.px*1.15);if(next<this.ceil*.97&&next>this.px*1.02){this.px=next;return true}}
  return false
 }
}
