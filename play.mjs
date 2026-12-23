import {toss,stepGame,startAction} from './fetch.mjs'
import {sceneData} from './assets.mjs'
import {Controller} from './input.mjs'
import {Walk,ZOOM,setWorld} from './control.mjs'
import {PLACES} from './route.mjs'
import {lifeLabel} from './life.mjs'
import {setRig} from './motion.mjs'
import {camera,project,clamp} from './math.mjs'
import {software} from './soft.mjs'
import {qualitySize,qualityMotion,Fluid} from './quality.mjs'
import {benchmark,report} from './bench.mjs'
import {props,winterBoxes} from './xmas.mjs'
import {plain,tidy,fromOldOutfit} from './salon.mjs'
import {creator} from './creator.mjs'
const $=id=>document.getElementById(id),el=$('stage'),out=$('readout'),s=$('start'),selector=$('quality'),query=new URLSearchParams(location.search)
let cv=$('screen3'),n=0,steps=28,playing=false,testing=false,hard=false,skip=1,count=0,draw,p,note='',noteUntil=0
let quality='flow',xmas=false,night=true,look=plain(),closet=false,baseBoxes=[]
try{night=localStorage.getItem('luna-pora')!=='dzien'}catch{}
if(query.has('pora'))night=query.get('pora')!=='dzien'
try{xmas=localStorage.getItem('luna-swieta')==='1';const o=localStorage.getItem('luna-wyglad'),v11=localStorage.getItem('luna-stroj');look=o?tidy(JSON.parse(o)):v11?fromOldOutfit(+v11):look}catch{}
try{const saved=localStorage.getItem('luna-quality');if(Object.hasOwn(qualityMotion,saved))quality=saved}catch{}
selector.value=quality
const status=()=>{if(!playing)s.textContent='Spacer z Lunką  ·  '+Math.min(99,Math.round(100*++n/steps))+'%'}
const fail=e=>{
 el.classList.remove('walk');s.disabled=false;s.textContent='Spróbuj jeszcze raz';s.onclick=()=>location.reload()
 document.querySelectorAll('section p').forEach(tag=>tag.textContent='Nie udało się uruchomić gry. '+String(e?.message||e).slice(0,135))
}
const place=p=>{const q=PLACES.find(([,a,b,c,d])=>p.x>=a&&p.x<=b&&p.z>=c&&p.z<=d);return q?q[0][0].toUpperCase()+q[0].slice(1):'Lunka'}
const say=(text,ms=2600)=>{note=text;noteUntil=performance.now()+ms}
// Phones start light. If the page or the whole app closed while the game was starting, the mark left here makes the next start lighter still.
const phone=matchMedia('(pointer:coarse)').matches||/iPhone|iPad|Android/.test(navigator.userAgent),mark={get:k=>{try{return +localStorage.getItem(k)||0}catch{return 0}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}}
let lean=phone?1:0
if(query.has('lean'))lean=Math.min(3,+query.get('lean')||0)
else{lean=Math.min(2,Math.max(lean,mark.get('luna-lekko')));if(mark.get('luna-start')){lean=Math.min(2,lean+1);mark.set('luna-lekko',lean);mark.set('luna-proby',mark.get('luna-proby')+1);mark.set('luna-dobre',0)}
 // a start cut short by hand looks the same as a crash, so after two good starts the better picture gets one more chance
 else if(lean===2&&mark.get('luna-dobre')>=2&&mark.get('luna-proby')<2){lean=phone?1:0;mark.set('luna-lekko',lean)}}
mark.set('luna-start',1);let settled=0,drawn=0,firstFrame
addEventListener('pagehide',()=>mark.set('luna-start',0));document.addEventListener('visibilitychange',()=>{if(document.hidden)mark.set('luna-start',0)})
if(lean&&quality!=='flow'&&!settled){quality='flow';selector.value=quality}
const fluid=new Fluid(el.clientWidth*el.clientHeight*Math.min(3,devicePixelRatio||1)**2,Math.min(lean,2))
function resize(){
 const a=el.clientWidth/el.clientHeight,[w,h]=hard&&quality==='flow'?fluid.size(a):qualitySize(quality,a)
 if(cv.width!==w)cv.width=w
 if(cv.height!==h)cv.height=h
 selector.title=w+' × '+h+' px'+(hard?'':' (podczas ruchu tło ma niższą rozdzielczość)')
}
function remember(){try{localStorage.setItem('luna-quality',quality==='2160'?'flow':quality)}catch{}}
function setQuality(q,tell=false){
 quality=q;selector.value=q;if(p)p.motionPixels=qualityMotion[q];if(draw)draw.quality=q
 resize();if(tell)say('Obraz '+cv.width+' × '+cv.height+' px')
}
// A canvas that has held one kind of context cannot switch to another, so each attempt gets a fresh one.
function freshCanvas(){const c=cv.cloneNode(false);cv.replaceWith(c);cv=c}
async function boot(){
 if(query.get('gl')!=='off'&&lean<3)try{
  const {supported,hardware}=await import('./gl.mjs')
  if(supported()){
   n=0;hard=true;setWorld(true);setRig('v10');const data=await sceneData(status);resize()
   const d=await hardware(cv,data,status,lean,night);d.quality=quality
   return {draw:d,level:data.yard.level}
  }
 }catch(e){console.warn('WebGL2:',e)}
 n=0;steps=17;hard=false;freshCanvas();setWorld(false);setRig('v9');resize()
 const data=await sceneData(status,true)
 return {draw:await software(cv,data,status),level:data.yard.level}
}
function reset(){p.fetching=p.ball=null;p.reset(.737,6.367,-.79);p.look=.16}
// Clothes and Christmas live only in the hardware renderer. Both can be changed while the game is open.
async function dress(){await draw?.wear?.(look)}
async function season(){
 if(draw?.season)await draw.season(xmas);const on=xmas&&hard
 p.boxes=on?[...baseBoxes,...winterBoxes()]:baseBoxes
 el.classList.toggle('xmas',on);$('pora').textContent=night&&hard?'Dzień':'Noc';$('xmas').setAttribute('aria-pressed',on);$('kicker').textContent=on?'Świąteczny spacer':night&&hard?'Wieczorny spacer':'Wirtualny spacer'
}
const keep=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}}
let toastTimer
const toast=text=>{const t=$('toast');t.textContent=text;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,5200)}
window.onerror=m=>fail(m)
try{
 const first=await boot();draw=first.draw;p=new Walk(first.level);p.zoom=p.zoomTo=clamp(mark.get('luna-kamera')||1,...ZOOM);p.motionPixels=qualityMotion[quality];baseBoxes=p.boxes
 if(hard){if(xmas)s.textContent='Pada śnieg…';try{await dress();await season()}catch(e){console.warn(e);xmas=false;look=plain();await season()}}
 resize();addEventListener('resize',resize)
 selector.onchange=()=>{setQuality(selector.value,true);remember();selector.blur()}
 const ctrl=new Controller(el,{joystick:$('joy'),knob:$('knob'),run:$('run'),jump:$('jump'),closer:$('closer'),farther:$('farther'),at:e=>lunaLayout.at(e),active:()=>playing&&!testing})
 const shareBtn=$('share'),url=document.querySelector('meta[name=luna-url]')?.content||location.origin+location.pathname
 shareBtn.onclick=async()=>{
  const done=t=>{shareBtn.textContent=t;setTimeout(()=>shareBtn.textContent='Udostępnij',2200)}
  try{if(navigator.share){await navigator.share({title:'Spacer z Lunką',text:'Chodź na spacer z Lunką!',url});return}}catch(e){if(e.name==='AbortError')return}
  // Embedded pages may not open the share sheet, so the link goes to the clipboard instead.
  try{await navigator.clipboard.writeText(url);done('Link skopiowany')}catch{toast(url);$('toast').style.userSelect=$('toast').style.webkitUserSelect='text';done('Skopiuj link')}
 }
 const throwBtn=$('throw'),peeBtn=$('pee'),restBtn=$('rest'),benchBtn=$('bench'),panel=$('report')
 function act(btn,kind){btn.blur();ctrl.reset();startAction(p,kind)}
 $('rub').onclick=()=>act($('rub'),'rub')
 peeBtn.onclick=()=>act(peeBtn,'pee')
 restBtn.onclick=()=>act(restBtn,'rest')
 // The hardware renderer draws the stream in the scene. The fallback overlays it.
 function drawPee(cam){
  if(hard||p.action!=='pee'||p.actionTime<.42||p.actionTime>2.65)return
  const dx=Math.sin(p.yaw),dz=Math.cos(p.yaw),ctx=cv.getContext('2d')
  if((cam.eye[0]-p.x)*dx+(cam.eye[2]-p.z)*dz>.05)return
  const pts=Array.from({length:8},(_,i)=>{const u=i/7,back=.105+.1*u;return project(cam,[p.x-dx*back,p.y+.10*(1-u*u),p.z-dz*back])})
  if(pts.some(v=>!v.every(Number.isFinite)||v[2]<.03||v[0]<0||v[0]>1||v[1]<0||v[1]>1))return
  ctx.save();ctx.globalAlpha=.72;ctx.strokeStyle='#e4c765';ctx.lineWidth=Math.max(1,cv.width*.002)
  ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x*cv.width,y*cv.height):ctx.moveTo(x*cv.width,y*cv.height));ctx.stroke();ctx.restore()
 }
 let message
 throwBtn.onclick=()=>{
  throwBtn.blur();clearTimeout(message)
  throwBtn.textContent=toss(p)?'Rzuć piłkę':'Brak miejsca'
  message=setTimeout(()=>throwBtn.textContent='Rzuć piłkę',1100)
 }
 reset()
 // ---- wardrobe
 let busy=false,hoho=false
 const noCard='Kreator i święta wymagają karty graficznej z WebGL2, a ta przeglądarka jej nie udostępnia. Spróbuj w aktualnym Safari lub Chrome.'
 const SLOTS=6,saved=()=>{let a=[];try{a=JSON.parse(localStorage.getItem('luna-wyglady'))||[]}catch{}return Array.from({length:SLOTS},(_,i)=>a[i]&&typeof a[i].img==='string'&&a[i].img.startsWith('data:image/jpeg')?{img:a[i].img,look:tidy(a[i].look)}:null)}
 const salon=creator({panel:$('salon'),look,toast,saved,store:a=>keep('luna-wyglady',JSON.stringify(a)),keep:q=>keep('luna-wyglad',JSON.stringify(q)),wear:async q=>{look=q;await dress()}})
 const open=v=>{closet=v;el.classList.toggle('closet',v);$('salon').hidden=!v;panel.hidden=true;reset();p.shake=0;if(v){p.look=0;salon.reset()}}
 $('closet').onclick=()=>{$('closet').blur();if(testing)return;hard?open(true):toast(noCard)}
 $('dressed').onclick=()=>open(false)
 $('xmas').onclick=async()=>{
  const b=$('xmas');b.blur();if(testing||busy)return;if(!hard)return toast(noCard)
  busy=true;b.textContent=xmas?'Święta':'Pada śnieg…';xmas=!xmas
  await new Promise(r=>setTimeout(r,40))
  try{await season();keep('luna-swieta',xmas?1:0)}catch(e){console.warn(e);xmas=false;await season();toast('Nie udało się wczytać świąt. Sprawdź połączenie i spróbuj jeszcze raz.')}
  b.textContent='Święta';busy=false;last=performance.now()
 }
 $('pora').onclick=async()=>{
  const b=$('pora');b.blur();if(testing||busy)return;if(!hard)return toast('Wieczorny spacer wymaga karty graficznej z WebGL2, a ta przeglądarka jej nie udostępnia.')
  busy=true;b.textContent=night?'Świta…':'Zapada noc…';night=!night;await new Promise(r=>setTimeout(r,40))
  try{await draw.evening(night);keep('luna-pora',night?'noc':'dzien')}catch(e){console.warn(e);night=!night;toast('Nie udało się zmienić pory dnia. Sprawdź połączenie i spróbuj jeszcze raz.')}
  await season();busy=false;last=performance.now()
 }
 for(const k of ['pointerdown','pointermove','pointerup','pointercancel'])el.addEventListener(k,e=>{if(closet&&(k!=='pointerdown'||!e.target.closest('button,#salon'))){const [x,y]=lunaLayout.at(e);salon.pointer({type:e.type,pointerId:e.pointerId,clientX:x,clientY:y});if(k==='pointerdown')el.setPointerCapture(e.pointerId)}})
 el.addEventListener('wheel',e=>{if(closet&&!e.target.closest('#salon'))salon.wheel(e.deltaY)},{passive:true})
 const turnLabel=()=>$('turn').textContent=lunaLayout.turned?'Pionowo':'Poziomo'
 for(const b of document.querySelectorAll('.turn'))b.onclick=()=>{b.blur();if(!testing&&!busy)lunaLayout.turn()}
 addEventListener('resize',turnLabel);turnLabel()
 s.disabled=false;s.textContent='Idź na spacer'
 s.onclick=()=>{
  if(testing||busy)return
  if(closet)open(false)
  hoho=false;playing=!playing;ctrl.reset();keep('luna-kamera',p.zoomTo.toFixed(3));el.classList.toggle('walk',playing);s.blur();panel.hidden=true
  if(playing)p.reset();else{p.action=null;reset()}
  s.textContent=playing?'Wróć':'Idź na spacer'
 }
 benchBtn.onclick=async()=>{
  if(testing||playing)return
  const before=quality,zoom=p.zoomTo;testing=true;p.zoom=p.zoomTo=1;s.disabled=true;panel.hidden=true;el.classList.add('walk')
  try{
   const sec=+query.get('sec')||0
   const rows=await benchmark({canvas:cv,draw,walk:p,setQuality,size:()=>[cv.width,cv.height],tune:ms=>{if(hard&&fluid.frame(ms)){draw.lite=fluid.lite;resize()}},progress:t=>out.textContent='Test płynności: '+t,...(sec?{idle:sec,run:sec}:{})})
   const r=report(rows,draw);globalThis.lunaReport=r
   const text=['Spacer z Lunką, test płynności'+(xmas&&hard?' (święta)':''),r.device,r.browser,...r.rows.map(x=>`${x[0]}: ${x[1]} px, postój ${x[2]} FPS, bieg ${x[3]} FPS`)].join('\n')
   panel.innerHTML='<b>Średnie FPS na tym urządzeniu</b><table><tr><th>Jakość</th><th>Rozdzielczość</th><th>Postój</th><th>Bieg</th></tr>'+r.rows.map(x=>'<tr>'+x.map(c=>`<td>${c}</td>`).join('')+'</tr>').join('')+'</table><p id="gpu"></p><button id="copy">Kopiuj wyniki</button><button id="close">Zamknij</button>'
   $('gpu').textContent=r.device;panel.hidden=false
   $('close').onclick=()=>panel.hidden=true
   $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(text);$('copy').textContent='Skopiowano'}catch{$('gpu').style.userSelect='text';$('gpu').textContent=text}}
  }finally{testing=false;s.disabled=false;el.classList.remove('walk');setQuality(before);p.zoom=p.zoomTo=zoom;reset();last=performance.now()}
 }
 let last=performance.now(),recovering=false,failures=0
 async function recover(e){
  // Lost graphics context (common after a long time in the background) or not enough memory for 4K.
  if(recovering)return
  recovering=true;console.warn(e)
  if(++failures>3){draw=null;fail(e);return}
  if(failures>1)query.set('gl','off')
  if(quality!=='flow'){quality='flow';selector.value=quality;remember()}
  say('Przywracam obraz…',9000);freshCanvas()
  try{const b=await boot();draw=b.draw;const next=new Walk(b.level);baseBoxes=next.boxes;await dress();await season();setQuality('flow');say('Włączono tryb Płynnie')}catch(x){fail(x)}
  recovering=false
 }
 function tick(now){
  requestAnimationFrame(tick)
  if(document.hidden||testing||recovering){last=now;return}
  const ms=now-last,dt=Math.min(ms/1000,.095);last=now
  if(hard&&quality==='flow'&&fluid.frame(ms)){draw.lite=fluid.lite;resize()}
  const a=cv.width/cv.height
  if(playing)stepGame(p,dt,ctrl.read())
  else{
   // on the title screen she looks up at the player now and then
   p.t+=dt;const k=p.t%9,w=closet?0:Math.min(1,Math.max(0,Math.min(k-1,6-k)));p.gaze=w*w*(3-2*w);p.look=.16+.24*p.gaze;p.lick=!closet&&k>3.4&&k<4?Math.sin(Math.PI*(k-3.4)/.6):0
  }
  const cam=playing?p.camera(a,dt):closet?salon.view(p,el.clientWidth,el.clientHeight,dt):a<.86?camera([.713,.375,7.645],[.593,1.13,0],a,1.185):camera([.414,.337,7.438],[-.432,.667,0],a,.934)
  // skip > 1 is only for automatic tests on machines without a graphics card
  if(++count%skip===0)try{draw(cam,p);if(closet)salon.taken(cv);if(++drawn>20&&!settled&&now-firstFrame>5000){settled=1;mark.set('luna-start',0);mark.set('luna-dobre',mark.get('luna-dobre')+1)}firstFrame??=now}catch(e){recover(e);return}
  if(playing){
   if(xmas&&hard&&!hoho){const m=props.find(q=>q.name==='mikolaj');if(Math.hypot(m.x-p.x,m.z-p.z)<2.1){hoho=true;say('Ho, ho, ho! Mikołaj macha do Lunki',3800)}}
   $('rub').setAttribute('aria-pressed',p.action==='rub');drawPee(cam);peeBtn.setAttribute('aria-pressed',p.action==='pee');restBtn.setAttribute('aria-pressed',p.action==='rest');restBtn.textContent=p.action==='rest'?'Wstań':'Połóż się'
   out.textContent=now<noteUntil?note:p.action==='pee'?'Lunka robi siku':p.action==='rub'?'Lunka wyciera pyszczek':p.action==='rest'?'Lunka odpoczywa':lifeLabel(p)?lifeLabel(p):(hard?place(p):'Lunka')+'  ·  '+p.distance.toFixed(1).replace('.',',')+' m'
  }
 }
 requestAnimationFrame(tick)
 if(query.has('debug'))globalThis.luna={lean,get p(){return p},get draw(){return draw},get canvas(){return cv},steps:()=>n,set skip(v){skip=v}}
 if(query.has('test'))benchBtn.click()
}catch(e){fail(e)}
