// The character creator: tabs, thumbnails, swatches, sliders, camera per tab, random draw, undo and saved looks.
import {outfits,hairs,coats,dyes,nails,heads,necks,eyes,backs,paws,bodies,palette,slots,plain,tidy,wearing,undressed,same,chance} from './salon.mjs'
import {camera} from './math.mjs'
const svg=d=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
// view: half size of the framed part, height, forward and sideways shift, starting angle, pitch
const V={all:[.33,.235,0,0,.7,.2],hair:[.31,.235,.03,0,.6,.2],head:[.22,.385,.17,0,.45,.12],eyes:[.13,.325,.2,0,.28,.1],neck:[.2,.265,.13,0,.6,.12],back:[.32,.25,-.03,0,2.25,.35],body:[.29,.205,-.03,0,1.2,.2],paws:[.14,.07,.1,0,.5,.25],claws:[.048,.018,.168,.052,.35,.42]}
const tabs=[
 {id:'stroje',name:'Stroje',view:'all',icon:'M8 4 4 6.5 3 11l3 .8V20h12v-8.200l3-.8-1-4.500L16 4c-.8 1.600-2.200 2.400-4 2.400S8.800 5.600 8 4Z'},
 {id:'fryzury',name:'Fryzura',view:'hair',icon:'M6 9a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm0 12a3 3 0 1 1 0-6 3 3 0 0 1 0 6ZM8.500 7.700 20 18M8.500 16.300 20 6'},
 {id:'siersc',name:'Kolor',view:'hair',icon:'M12 3c4 5 6 7.700 6 11a6 6 0 0 1-12 0c0-3.300 2-6 6-11Z'},
 {id:'pazurki',name:'Pazurki',view:'claws',icon:'M12 20c-3 0-5-1-5-3s2.500-5 5-5 5 3 5 5-2 3-5 3ZM5 12.500v-2M9.500 8.500v-3M14.500 8.500v-3M19 12.500v-2'},
 {id:'ubranka',name:'Ubranko',view:'body',slot:'b',list:bodies,icon:'M9 3 5 5v16h14V5l-4-2c-.5 1.300-1.500 2-3 2s-2.500-.7-3-2Zm3 2v16'},
 {id:'glowa',name:'Głowa',view:'head',slot:'h',list:heads,icon:'M3 16h18M6 16v-4a6 6 0 0 1 12 0v4M12 6V4'},
 {id:'szyja',name:'Szyja',view:'neck',slot:'n',list:necks,icon:'M12 11 5 7.500v7L12 11Zm0 0 7-3.500v7L12 11Z'},
 {id:'okulary',name:'Okulary',view:'eyes',slot:'e',list:eyes,icon:'M6.500 16a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7Zm11 0a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM10 12c1-1 3-1 4 0'},
 {id:'plecy',name:'Plecy',view:'back',slot:'k',list:backs,icon:'M12 7v12M12 9C9 3 3 4 4 9c.5 3 3 4 5 4-3 1-3 5 0 6 2 0 3-2 3-4M12 9c3-6 9-5 8 0-.5 3-3 4-5 4 3 1 3 5 0 6-2 0-3-2-3-4'},
 {id:'lapki',name:'Buciki',view:'paws',slot:'p',list:paws,icon:'M7 4h5v9c4 .5 7 1.800 7 4.500V20H7V4Z'},
 {id:'zapisane',name:'Zapisane',view:'all',icon:'M7 3h10v18l-5-4-5 4V3Z'}]
const COLS=8
export function creator({panel,look:first,wear,keep,saved,store,toast}){
 let look=first,past=[],tab=tabs[0],zone=0,spin=V.all[4],pitch=0,zoom=1,eased=null,touched=false,grab=null,pop=0,waiting=false,photo=null
 const h=(tag,cls,html='')=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html)e.innerHTML=html;return e}
 const bar=h('div','tabs'),box=h('div','choices'),tools=h('div','tools');bar.setAttribute('role','tablist');panel.append(tools,bar,box)
 const button=(text,fn,cls='')=>{const b=h('button',cls,text);b.type='button';b.onclick=()=>{b.blur();fn()};return b}
 // ---- state
 async function apply(){
  if(waiting){waiting='again';return}
  waiting=true
  try{do{waiting=true;await wear(look)}while(waiting==='again');keep(look)}
  catch(e){console.warn(e);toast('Nie udało się wczytać tej części. Sprawdź połączenie i spróbuj jeszcze raz.')}
  waiting=false
 }
 const change=(next,{step=true,show=true}={})=>{if(step){past.push(look);if(past.length>60)past.shift()}look=tidy(next);undo.disabled=!past.length;if(show){draw(true);pop=1}return apply()}
 const undo=button('Cofnij',()=>{if(!past.length)return;look=past.pop();undo.disabled=!past.length;draw(true);apply()});undo.disabled=true
 tools.append(undo,button('Losuj',()=>change(chance(look))),button('Od nowa',()=>change(plain())))
 for(const t of tabs){const b=button(svg(t.icon)+'<span>'+t.name+'</span>',()=>open(t.id));b.setAttribute('role','tab');b.dataset.tab=t.id;bar.append(b)}
 // ---- building blocks
 const picture=(sheet,i,n)=>{const e=h('i','pic'),rows=Math.ceil(n/COLS);e.style.backgroundImage=`url(./data/s_${sheet}.webp)`;e.style.backgroundSize=`${COLS*100}% ${rows*100}%`;e.style.backgroundPosition=`${i%COLS/(COLS-1)*100}% ${rows>1?Math.floor(i/COLS)/(rows-1)*100:0}%`;return e}
 function grid(sheet,list,on,pick){
  const g=h('div','grid');list.forEach((o,i)=>{const b=button('',()=>pick(o,i),'card');b.dataset.id=o.id??i;b.append(picture(sheet,o.at??i,o.of??list.length),h('span','',o.name));b.setAttribute('aria-pressed',on(o,i));g.append(b)});return g}
 const title=t=>h('h2','',t)
 function swatches(label,value,pick,none){
  const w=h('div','swatches');w.setAttribute('role','group');w.setAttribute('aria-label',label)
  if(none){const b=button('',()=>pick(''),'none');b.setAttribute('aria-label',none);b.setAttribute('aria-pressed',!value);w.append(b)}
  palette.forEach((c,i)=>{const b=button('',()=>pick(c));b.style.background=c;b.setAttribute('aria-label',label+', kolor '+(i+1));b.setAttribute('aria-pressed',value===c);w.append(b)})
  return w}
 function slider(label,key,a,b){
  const w=h('label','slide'),i=h('input');w.append(h('span','',label),i);i.type='range';i.min=a;i.max=b;i.step=.01;i.value=look[key];i.dataset.key=key;let from=null
  i.oninput=()=>{from??=look;change({...look,[key]:+i.value},{step:false,show:false})}
  i.onchange=()=>{if(from){past.push(from);from=null;undo.disabled=false}i.blur()}
  return w}
 // ---- tabs
 const pages={
  stroje(){
   const out=[grid('stroje',[{id:'off',name:'Bez stroju',at:50,of:51}],()=>!look.b&&!look.h&&!look.n&&!look.e&&!look.k&&!look.p,()=>change(undressed(look)))]
   let group='';outfits.forEach((o,i)=>{const it={...o,id:i,at:i,of:51};if(o.group!==group){group=o.group;out.push(title(group),grid('stroje',[],()=>0,()=>0))}
    const g=grid('stroje',[it],()=>same(look,o),()=>change(wearing(look,o)));out[out.length-1].append(g.firstChild)})
   return out},
  fryzury(){
   const s=hairs.find(o=>o.id===look.hair)
   return [slider('Długość sierści','len',.4,1.7),slider('Długość uszu','ear',.4,1.75),slider('Ogon','tail',.5,1.5),grid('fryzury',hairs,o=>o.id===look.hair,o=>change({...look,hair:o.id})),...(s.tie?[title('Kolor gumki'),swatches('Gumka',look.tie,c=>change({...look,tie:c}))]:[])]},
  siersc(){
   const seg=h('div','seg');dyes.forEach((d,i)=>{const b=button(d.name,()=>{zone=i;draw(true)});b.setAttribute('aria-pressed',i===zone);if(look.dye[i])b.style.boxShadow='inset 0 -4px '+look.dye[i];seg.append(b)})
   return [title('Umaszczenie'),grid('siersc',coats,o=>o.id===look.coat,o=>change({...look,coat:o.id})),title('Farbowanie'),seg,swatches(dyes[zone].name,look.dye[zone],c=>change({...look,dye:look.dye.map((v,i)=>i===zone?c:v)}),'Bez farby')]},
  pazurki(){return [...(look.p?[h('p','hint','Lunka ma buciki, więc pazurków teraz nie widać.'),button('Zdejmij buciki',()=>change({...look,p:0}),'wide')]:[]),slider('Długość pazurków','claw',0,1),grid('pazurki',nails,o=>o.id===look.nail,o=>change({...look,nail:o.id}))]},
  zapisane(){
   const g=h('div','grid');saved().forEach((s,i)=>{const w=h('div','slot'),b=button('',()=>s?change(s.look):save(i),'card');b.dataset.id=i
    if(s){const im=h('img','pic');im.alt='';im.src=s.img;b.append(im,h('span','','Załóż'))}else b.append(h('i','pic plus','+'),h('span','','Zapisz tutaj'))
    w.append(b);if(s)w.append(button('Usuń',()=>{const all=saved();all[i]=null;store(all);draw(true)},'small'));g.append(w)})
   return [h('p','hint','Zapisz wygląd, żeby wrócić do niego później. Zostaje w tej przeglądarce.'),g]}}
 function wardrobePage(){
  const t=tab,on=t.list.find(o=>o.id===look[t.slot]),out=[]
  if(on?.tint)out.push(swatches(on.name,look.t[t.slot]||on.tint,c=>change({...look,t:{...look.t,[t.slot]:c}})))
  out.push(grid(t.id,t.list,o=>o.id===look[t.slot],o=>{const c={...look.t};delete c[t.slot];change({...look,[t.slot]:o.id,t:c,nose:t.slot==='b'?(o.id==='x2'?1:0):look.nose})}));return out}
 function draw(stay=false){
  const y=box.scrollTop;box.replaceChildren(...(pages[tab.id]||wardrobePage)());box.scrollTop=stay?y:0
  for(const b of bar.children)b.setAttribute('aria-selected',b.dataset.tab===tab.id)
 }
 function open(id){tab=tabs.find(t=>t.id===id)||tabs[0];spin=V[tab.view][4];pitch=0;zoom=1;touched=false;draw();bar.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest',inline:'center'})}
 function save(i){photo=img=>{const all=saved();all[i]={look,img};if(!store(all))toast('Przeglądarka nie pozwoliła zapisać wyglądu.');draw(true)}}
 // ---- turning and zooming the dog
 const fingers=new Map(),frame=e=>({left:e.offsetLeft,top:e.offsetTop,width:e.offsetWidth,height:e.offsetHeight}) // unlike client rects, not affected by the turned page
 function pointer(e){
  if(e.type==='pointerdown'){fingers.set(e.pointerId,[e.clientX,e.clientY]);grab=null}
  else if(e.type==='pointermove'&&fingers.has(e.pointerId)){
   const [x,y]=fingers.get(e.pointerId),gap=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
   fingers.set(e.pointerId,[e.clientX,e.clientY]);touched=true
   if(fingers.size>1){const g=gap();if(grab)zoom=Math.min(1.7,Math.max(.55,zoom*grab/g));grab=g}
   else{spin-=(e.clientX-x)*.011;pitch=Math.min(.75,Math.max(-.12,pitch+(e.clientY-y)*.005))}
  }else if(/up|cancel/.test(e.type)){fingers.delete(e.pointerId);grab=null}
 }
 const wheel=d=>{zoom=Math.min(1.7,Math.max(.55,zoom*Math.exp(d*.0012)));touched=true}
 // Frames the chosen part inside the area that the panel leaves free.
 function view(p,W,H,dt){
  const v=V[tab.view],r=frame(panel),side=r.width<W*.75,a=W/H,fov=.62,k=Math.tan(fov/2)
  const top=side?.02:Math.min(.12,70/H),fx=side?r.left/W:1,fy=side?1:Math.max(.25,r.top/H),cx=side?fx-1:0,cy=side?-.02:1-(top+fy)
  const goal=[v[0],v[1],v[2],v[3],spin+(touched?0:.16*Math.sin(p.t*.55)),v[5]+pitch,zoom];if(!eased)eased=goal.slice()
  const q=1-Math.exp(-7*dt);goal.forEach((g,i)=>eased[i]+=(g-eased[i])*q)
  const [s,y,f,x,sp,pi,z]=eased,d=s*z/Math.min(k*a*fx,k*(fy-top)*(side?.92:1))*1.06,sn=Math.sin(p.yaw),cs=Math.cos(p.yaw),at=[p.x+f*sn+x*cs,y,p.z+f*cs-x*sn],an=p.yaw+sp
  const right=[Math.cos(an),0,-Math.sin(an)],off=-cx*d*k*a
  const eye=[at[0]+d*Math.cos(pi)*Math.sin(an)+right[0]*off,Math.max(.03,y+d*Math.sin(pi)),at[2]+d*Math.cos(pi)*Math.cos(an)+right[2]*off]
  pop=Math.max(0,pop-dt*1.5);p.shake=.30*Math.sin(Math.PI*pop)
  return camera(eye,[at[0]+right[0]*off,y-cy*d*k*Math.cos(pi),at[2]+right[2]*off],a,fov)
 }
 // called right after a frame is drawn, while the picture is still in the canvas
 function taken(cv){
  if(!photo)return
  const c=h('canvas'),n=132,r=frame(panel),b=frame(cv),side=r.width<b.width*.75,w=side?r.left:b.width,hh=side?b.height:r.top,q=Math.min(w,hh),k=cv.width/b.width
  c.width=c.height=n;c.getContext('2d').drawImage(cv,(w-q)/2*k,(hh-q)/2*k,q*k,q*k,0,0,n,n);const f=photo;photo=null;f(c.toDataURL('image/jpeg',.82))
 }
 draw()
 return {open,view,taken,pointer,wheel,get look(){return look},set look(q){look=q;draw(true)},reset(){past=[];undo.disabled=true;eased=null;fingers.clear();open('stroje')}}
}
