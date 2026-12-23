import {clamp} from './math.mjs'
// Pointer Events keep left thumb movement independent of right thumb orbit.
// State is sampled once per frame. A drag and a tap can share one frame.
export class Controller {
 constructor(area,{joystick,knob,run,jump,sniff,closer,farther,pause,active=()=>true,at=e=>[e.clientX,e.clientY],onPause=()=>{}}={}){
  this.area=area;this.knob=knob;this.joystick=joystick;this.active=active
  this.keys=new Set();this.holds=new Map();this.disposers=[]
  const on=(e,k,f)=>{
   if(!e)return
   e.addEventListener(k,f,{passive:false})
   this.disposers.push(()=>e.removeEventListener(k,f))
  }
  this.reset()
  area.style.touchAction='none'
  const supported=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','KeyC','KeyE','KeyQ','KeyF','Space','KeyR','Escape','KeyP','Equal','Minus','NumpadAdd','NumpadSubtract']
  on(window,'keydown',e=>{
   if(!supported.includes(e.code)||e.ctrlKey||e.altKey||e.metaKey)return
   if(e.target?.matches?.('input,textarea,select'))return
   if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)onPause();return}
   if(!active())return
   e.preventDefault()
   if(!e.repeat){
    if(e.code==='Space')this.jump=true
    if(e.code==='KeyR')this.center=true
   }
   this.keys.add(e.code)
  })
  on(window,'keyup',e=>this.keys.delete(e.code))
  on(window,'blur',()=>this.reset())
  on(document,'visibilitychange',()=>this.reset())
  on(window,'resize',()=>this.reset())
  on(area,'contextmenu',e=>e.preventDefault())
  on(area,'pointerdown',e=>{
   if(!active()||e.button>0||e.target?.closest?.('button,a,input,[data-ui]'))return
   e.preventDefault()
   if(this.pinch)return
   const [X,Y]=at(e),r=area.getBoundingClientRect(),turned=globalThis.lunaLayout?.turned,b=turned?{left:0,top:0,width:r.height,height:r.width}:r
   let left=e.pointerType!=='mouse'&&X-b.left<b.width*.49
   if(left){
    if(this.stick)return this.stick.far<.5&&this.pair(this.stick,e,X,Y)
    this.stick={id:e.pointerId,at:e.timeStamp,far:0,x:X,y:Y,px:X,py:Y,r:clamp(Math.min(b.width,b.height)*.121,38,64)}
    if(joystick){
     joystick.hidden=false
     joystick.style.left=(X-b.left)+'px'
     joystick.style.top=(Y-b.top)+'px'
    }
   }else{
    // A second finger next to the camera finger pinches, also while the other hand walks.
    if(this.orbit)return this.pair(this.orbit,e,X,Y)
    this.orbit={id:e.pointerId,at:e.timeStamp,x:X,y:Y,x0:X,y0:Y,scale:3.72/Math.max(300,Math.min(b.width,b.height*1.41))}
   }
   area.setPointerCapture(e.pointerId)
   const s=this.stick,o=this.orbit
   if(s&&o&&Math.abs(s.at-o.at)<300&&s.far<.5&&Math.hypot(s.px-o.x,s.py-o.y)<150)this.pair(left?o:s,e,X,Y)
  })
  on(area,'pointermove',e=>{
   const [X,Y]=at(e)
   const g=this.pinch
   if(g){
    const q=g.find(q=>q.id===e.pointerId);if(!q)return this.walkMove(e,X,Y)
    const gap=()=>Math.max(24,Math.hypot(g[0].x-g[1].x,g[0].y-g[1].y)),old=gap()
    q.x=X;q.y=Y;this.zoom*=old/gap()
    return
   }
   let s=this.stick,o=this.orbit
   this.walkMove(e,X,Y)
   if(o?.id===e.pointerId){
    this.turn+=(X-o.x)*o.scale
    this.tilt+=(Y-o.y)*o.scale*.61
    o.x=X;o.y=Y
   }
   // Two fingers on both halves of the screen: moving apart or together at once is a pinch, not walk plus orbit.
   if(s&&o&&Math.abs(s.at-o.at)<300&&e.timeStamp-Math.max(s.at,o.at)<450){
    const dx=o.x0-s.x,dy=o.y0-s.y,l=Math.hypot(dx,dy)||1,a=((s.px-s.x)*dx+(s.py-s.y)*dy)/l,b=((o.x-o.x0)*dx+(o.y-o.y0)*dy)/l
    if(a*b<0&&Math.min(Math.abs(a),Math.abs(b))>6&&Math.abs(a)>.7*Math.hypot(s.px-s.x,s.py-s.y)&&Math.abs(b)>.7*Math.hypot(o.x-o.x0,o.y-o.y0)){
     this.zoom*=l/Math.max(24,Math.hypot(s.px-o.x,s.py-o.y))
     this.pinch=[{id:s.id,x:s.px,y:s.py},{id:o.id,x:o.x,y:o.y}];this.turn=this.tilt=0;this.orbit=null;this.restStick()
    }
   }
  })
  on(area,'wheel',e=>{
   if(!active()||e.target?.closest?.('select,[data-ui]'))return
   e.preventDefault();this.zoom*=Math.exp(clamp(e.deltaY*(e.deltaMode===1?20:1),-120,120)*(e.ctrlKey?.008:.0016))
  })
  for(const k of ['gesturestart','gesturechange'])on(area,k,e=>e.preventDefault())
  const up=e=>{
   if(this.pinch?.some(q=>q.id===e.pointerId))this.pinch=null
   if(this.stick?.id===e.pointerId)this.restStick()
   if(this.orbit?.id===e.pointerId)this.orbit=null
   this.holds.delete(e.pointerId)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])on(area,name,up)
  for(const [btn,verb] of [[run,'run'],[jump,'jump'],[sniff,'sniff'],[closer,'closer'],[farther,'farther']]){
   if(!btn)continue
   btn.style.touchAction='none'
   on(btn,'pointerdown',e=>{
    if(!active())return
    e.stopPropagation();e.preventDefault();btn.setPointerCapture(e.pointerId)
    this.holds.set(e.pointerId,verb)
    if(verb==='jump')this.jump=true
    if(verb==='closer')this.zoom/=1.15
    if(verb==='farther')this.zoom*=1.15
   })
   for(const name of ['pointerup','pointercancel','lostpointercapture'])on(btn,name,up)
  }
  on(pause,'click',onPause)
 }
 // Turn the finger that already rests on the screen and the new one into a pinch.
 pair(first,e,X,Y){
  this.pinch=[{id:first.id,x:first.px??first.x,y:first.py??first.y},{id:e.pointerId,x:X,y:Y}]
  this.area.setPointerCapture(e.pointerId)
  if(this.stick&&this.pinch.some(q=>q.id===this.stick.id))this.restStick()
  this.orbit=null
 }
 walkMove(e,X,Y){
  const s=this.stick
  if(s?.id!==e.pointerId)return
  const x=X-s.x,y=Y-s.y,d=Math.hypot(x,y),k=clamp((d/s.r-.096)/.904)/Math.max(.001,d)
  s.px=X;s.py=Y;s.far=Math.max(s.far,d/s.r)
  this.right=x*k;this.forward=-y*k
  if(this.knob)this.knob.style.transform='translate('+s.r*this.right+'px,'+(-s.r*this.forward)+'px)'
 }
 restStick(){
  this.right=this.forward=0;this.stick=null
  if(this.joystick)this.joystick.hidden=true
  if(this.knob)this.knob.style.transform=''
 }
 reset(){
  this.keys.clear();this.holds.clear()
  this.orbit=this.pinch=null;this.zoom=1;this.restStick()
  this.turn=this.tilt=0;this.jump=this.center=false
 }
 read(){
  const held=k=>this.keys.has(k),btn=k=>[...this.holds.values()].includes(k)
  const f=this.forward+Number(held('KeyW')||held('ArrowUp'))-Number(held('KeyS')||held('ArrowDown'))
  const r=this.right+Number(held('KeyD')||held('ArrowRight'))-Number(held('KeyA')||held('ArrowLeft'))
  const k=Math.max(1,Math.hypot(f,r))
  const near=held('Equal')||held('NumpadAdd')||btn('closer'),away=held('Minus')||held('NumpadSubtract')||btn('farther')
  const now=performance.now(),seconds=Math.min(.1,(now-(this.readAt??now))/1000);this.readAt=now
  let out={zoom:this.zoom*Math.exp(1.2*seconds*(away-near)),orbiting:!!this.orbit,gesture:this.stick,forward:f/k,right:r/k,turn:this.turn,tilt:this.tilt,spin:held('KeyQ')-held('KeyE'),run:held('ShiftLeft')||held('ShiftRight')||btn('run'),
   jump:this.jump||held('Space')||btn('jump'),sniff:held('KeyF')||btn('sniff'),slow:held('KeyC'),center:this.center}
  this.turn=this.tilt=0;this.zoom=1;this.jump=this.center=false
  return out
 }
 dispose(){this.reset();for(const f of this.disposers)f();this.disposers.length=0}
}

