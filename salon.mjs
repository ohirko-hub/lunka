// What the character creator offers: coat, haircut, claws, clothes in five places, and fifty ready outfits.
// A look is a plain object, so it can be saved, undone, drawn at random and worn on the walk.
export const palette=['#e8e6e0','#26262b','#8d8f96','#b3202e','#e4572e','#f2a03d','#f6d04d','#7fae45','#1f6b45','#3fb6ad','#5aa9e0','#2b4f9e','#7a56b8','#e86fa3','#f5b8cf','#8a5a35','#c9a26b']
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)
export {hex}
// ---------------------------------------------------------------- haircuts
// f: front, back, legs, paws, head, ears, tail of the short coat. c: fringe, moustache, ears, tail, skirt of the long hair.
export const hairs=[
 {id:'natur',name:'Naturalna',f:[1,1,1,1,1,1,1],c:[1,1,1,1,0]},
 {id:'puppy',name:'Szczeniaczek',f:[.62,.62,.66,.8,.75,.6,.6],c:[.62,.55,.55,.62,0]},
 {id:'mis',name:'Miś',f:[1.7,1.7,2.3,2.3,2.1,1.2,1.4],puff:.8,c:[1.1,.80,.55,.9,0]},
 {id:'uszy',name:'Długie uszy',f:[.65,.65,.7,.8,.8,1,.8],c:[.7,.6,1.75,1,0]},
 {id:'lew',name:'Lew',f:[3.1,.24,.30,2.4,2.0,1.4,.3],puff:.5,c:[1.5,1.2,1.35,1.15,0]},
 {id:'stozki',name:'Stożkowe łapki',f:[.7,.7,1.9,3.2,.95,.8,.8],puff:.35,c:[.9,.9,1.1,1,0]},
 {id:'grzywka',name:'Grzywka na oczy',f:[1.1,1.1,1.15,1.1,1.25,1.1,1],c:[2.1,1.5,1.2,1.2,0]},
 {id:'puszek',name:'Puszek',f:[2.7,2.7,2.6,2.4,2.1,1.6,2],puff:1,c:[1.4,1.25,1.2,1.5,0]},
 {id:'wasy',name:'Długie wąsy',f:[.85,.85,.9,1,1,1,1],c:[.9,2.8,1.1,1,0]},
 {id:'lato',name:'Letnia, na krótko',f:[.30,.30,.32,.45,.42,.4,.4],c:[.35,.32,.40,.5,0]},
 {id:'kucyk',name:'Kucyk',f:[1,1,1,1,1,1,1],c:[.8,1.3,1.3,1.1,0],add:'kucyk',tie:'gumka'},
 {id:'kitki',name:'Dwie kitki',f:[.9,.9,1,1,1,1,1],c:[.8,1,1.1,1,0],add:'kitki',tie:'gumki'},
 {id:'warkocze',name:'Warkocze',f:[.9,.9,.9,1,.9,.7,1],c:[.8,1,.25,1.1,0],tie:'warkocze'},
 {id:'irokez',name:'Irokez',f:[.5,.5,.55,.7,.42,.5,.6],c:[.35,.5,.7,1,0],add:'irokez'},
 {id:'pokaz',name:'Pokazowa do ziemi',f:[1.1,1.1,1.2,1.2,1,1.2,1],c:[.8,2.9,1.75,1.5,1],add:'kucyk',tie:'gumka',skirt:true},
]
// ---------------------------------------------------------------- coat colours
export const coats=[
 {id:0,name:'Jak Lunka',show:['#3a3436','#dcc4b0']},
 {id:1,name:'Czarno-biała',d:'#16161a',l:'#f3f1ec'},{id:2,name:'Złota',d:'#a8662c',l:'#f4dcb0'},{id:3,name:'Czekoladowa',d:'#4a2a1a',l:'#e6cbb0'},
 {id:4,name:'Srebrna',d:'#6f747c',l:'#eef0f2'},{id:5,name:'Ruda',d:'#8c3d17',l:'#f6e2c8'},{id:6,name:'Śnieżna',d:'#cfcac2',l:'#fbf9f4'},{id:7,name:'Błękitna',d:'#4a5a78',l:'#e4e8f0'}]
export const dyes=[{id:0,name:'Uszy'},{id:1,name:'Ogon'},{id:2,name:'Czubek'},{id:3,name:'Łapki'},{id:4,name:'Końcówki'}]
// ---------------------------------------------------------------- claws
export const nails=[
 {id:0,name:'Naturalne',p:0,a:'#3a3230',b:'#3a3230'},{id:1,name:'Czerwone',p:1,a:'#c4122a',b:'#ffffff'},{id:2,name:'Róż',p:1,a:'#f0709f',b:'#ffffff'},{id:3,name:'Frencz',p:3,a:'#f2c6bb',b:'#ffffff'},
 {id:4,name:'Brokat złoty',p:2,a:'#d99a2b',b:'#fff1b8'},{id:5,name:'Brokat różowy',p:2,a:'#d63384',b:'#ffd6ec'},{id:6,name:'Złoto',p:6,a:'#f0b84a',b:'#ffffff'},{id:7,name:'Chrom',p:6,a:'#d5dae0',b:'#ffffff'},
 {id:8,name:'Tęcza',p:5,a:'#ff5050',b:'#5050ff'},{id:9,name:'Mięta i koral',p:4,a:'#4fd0b0',b:'#ff7460'},{id:10,name:'Laska cukrowa',p:7,a:'#d01326',b:'#ffffff'},{id:11,name:'Ombre',p:8,a:'#7a3fd0',b:'#ff9ad0'},
 {id:12,name:'Kropki',p:9,a:'#1f5fd0',b:'#ffffff'},{id:13,name:'Czarne',p:1,a:'#101014',b:'#ffffff'},{id:14,name:'Błękit',p:1,a:'#4aa8f0',b:'#ffffff'},{id:15,name:'Neon',p:4,a:'#b8ff2e',b:'#ff3df0'}]
// ---------------------------------------------------------------- things to wear. tint: takes the chosen colour. show: hair ties stay visible
const item=(id,name,tint,x={})=>({id,name,...(tint?{tint}:{}),...x})
export const heads=[item('','Nic'),
 item('daszek','Czapka z daszkiem','#b3202e'),item('beret','Beret','#b3202e'),item('rybacki','Kapelusz rybacki','#f6d04d'),item('czapka','Czapka z pomponem'),item('frotka','Opaska frotte','#e8e6e0',{show:1}),
 item('korona','Korona',null,{show:1}),item('wianek','Wianek',null,{show:1}),item('slomkowy','Słomkowy','#2b4f9e'),item('kowboj','Kowbojski','#8a5a35'),item('goralski','Góralski'),
 item('uszy_krolika','Uszy królika','#f5b8cf',{show:1}),item('uszy_kota','Uszy kotka','#26262b',{show:1}),item('czulki','Czułki','#f6d04d',{show:1}),item('rog','Róg jednorożca','#f5b8cf',{show:1}),item('szypulka','Szypułka'),
 item('kask','Hełm strażacki','#b3202e'),item('pirat','Kapelusz pirata'),item('czarodziej','Kapelusz czarodzieja','#7a56b8'),item('szlafmyca','Szlafmyca','#5aa9e0'),item('urodzinowa','Czapeczka urodzinowa','#e86fa3',{show:1}),item('cylinder','Cylinder'),
 item('kokarda2','Kokarda',null,{show:1}),item('kokardka','Kokardka w laski',null,{show:1}),item('mikolaj','Czapka Mikołaja'),item('elf','Czapka elfa'),item('renifer','Rogi renifera',null,{show:1}),item('gwiazda','Gwiazda',null,{show:1}),item('laski','Laski cukrowe',null,{show:1}),item('aureola','Aureola',null,{show:1})]
export const necks=[item('','Nic'),item('obroza','Obroża z adresówką','#b3202e'),item('dzwonek','Dzwoneczek'),item('muszka','Muszka','#26262b'),item('perly','Perły','#e8e6e0'),item('kaptur','Kaptur','#8d8f96'),item('szalik','Szalik w kratę'),item('szalik2','Szalik zielony')]
export const eyes=[item('','Nic'),item('okragle','Okrągłe','#c9a26b'),item('sloneczne','Ciemne','#26262b'),item('serca','Serduszka','#e86fa3'),item('gwiazdy','Gwiazdy','#f6d04d'),item('gogle','Gogle pilota','#8a5a35'),item('maska','Maska bohatera','#26262b'),item('opaska','Opaska pirata')]
export const backs=[item('','Nic'),item('plecak','Plecaczek','#3fb6ad'),item('peleryna','Peleryna','#b3202e'),item('tutu','Spódniczka tutu','#f5b8cf'),item('motyl','Skrzydła motyla','#f2a03d'),item('skrzydla','Skrzydła anioła'),item('kolce','Kolce smoka','#f2a03d'),item('pletwa','Płetwa rekina','#8d8f96'),item('kokarda','Kokarda prezentowa')]
export const paws=[item(0,'Nic'),item(1,'Kalosze','#f6d04d'),item(2,'Skarpetki w paski','#b3202e'),item(3,'Trampki','#b3202e'),item(4,'Złote kozaczki','#7a56b8')]
// cuts: [hem, sleeve height, trim width]
const cut={tee:[15.6,15.2,.7],long:[16.2,9.0,1.0],vest:[14.6,17.4,.5],full:[18.6,6.4,.9],top:[8.4,15.6,.7]}
// Clothes: s = painted Christmas suits 1-10, 11 = cut from the salon, 12 = kerchief. c = colours A, B, trim. The first one follows the swatch.
const body=(id,name,k,p,c,pile=.02,s=11)=>({id,name,s,k:cut[k]||cut.tee,p,c,pile,tint:c[0]})
export const bodies=[{id:'',name:'Nic',s:0},
 body('bluza','Bluza','long',0,['#8d8f96','#26262b','#6d6f76'],.16),body('sztormiak','Sztormiak','long',26,['#f3c52f','#fff1b0','#d79e14']),body('dzins','Kurtka dżinsowa','long',11,['#3a5a8a','#26262b','#2b4670']),
 body('puchowka','Puchówka','long',20,['#2b4f9e','#e8e6e0','#1d3670']),body('marynarska','W paski','tee',1,['#f4f2ec','#22386e','#22386e']),body('romby','Sweter w romby','long',14,['#2f5d52','#c9a26b','#f4ead8'],.12),
 body('sweter2','Sweter gładki','long',19,['#e8d9c0','#ffffff','#c9b48f'],.16),body('flanela','Koszula w kratę','tee',3,['#b3202e','#1d1d22','#f4f2ec'],.05),body('pizama','Piżama w gwiazdki','full',5,['#5f8fd0','#fff3c4','#f4f2ec'],.10),
 body('odblask','Kamizelka odblaskowa','vest',28,['#f0661f','#e6e8ec','#2a2a30']),body('pilka','Koszulka z numerem','tee',23,['#2b4f9e','#ffffff','#ffffff']),body('tenis','Tenisowa','tee',2,['#f7f7f4','#3f8f5a','#3f8f5a']),
 body('smoking','Smoking','long',22,['#17171c','#f7f7f4','#0c0c10']),body('body','Gimnastyczne','top',29,['#f3a9c4','#ffd9e8','#ffd9e8']),body('kwiaty','W kwiatki','tee',7,['#f8efe0','#e2607f','#f0a63a'],.02),
 body('vichy','W krateczkę','tee',25,['#f7f7f4','#d8434f','#f7f7f4']),body('hero','Superbohaterki','full',24,['#24489c','#d9222e','#f6c430']),body('pirackie','Pirackie paski','tee',1,['#f1ece0','#a81f2c','#26262b']),
 body('noc','Szata nocnego nieba','full',17,['#231a4e','#6a2f8f','#2f7fb0'],.05),body('skora','Kurtka skórzana','long',21,['#1c1c20','#d0d0d4','#26262b']),body('kamizela','Kamizelka z ćwiekami','vest',21,['#7d4d2a','#e0c080','#5a3318']),
 body('kombinezon','Kombinezon','full',20,['#eceef1','#e4572e','#c8ccd2']),body('goral','Haftowana','tee',30,['#f6f3ea','#c2202e','#2b4f9e']),body('tecza','Tęczowa','tee',15,['#ff6060','#ffffff','#ffffff'],.10),
 body('pszczola','Pszczółka','full',16,['#f5bf2c','#1c1a1a','#1c1a1a'],.45),body('biedronka','Biedronka','long',26,['#cf1f2c','#141416','#141416']),body('futerko','Pluszowy','full',0,['#f5dfe6','#ffffff','#ffffff'],.55),
 body('panterka','Panterka','full',9,['#e2ae66','#b87333','#2a1a12'],.30),body('tygrys','Tygrysek','full',10,['#ef8a2c','#1c1614','#f6ead8'],.35),body('zebra','Zebra','full',10,['#f6f4ee','#17171a','#17171a'],.25),
 body('luski','Smocze łuski','full',12,['#2f8f4e','#8fd05c','#e8dc8a']),body('rekin','Rekin','full',27,['#6d8299','#f0f3f5','#6d8299'],.06),body('truskawka','Truskawka','long',18,['#d42236','#ffe39a','#2f8a3e']),body('arbuz','Arbuz','long',18,['#ef4a5c','#1c1614','#2f8a3e']),
 body('kropki','W kropki','tee',4,['#58c0d8','#ffffff','#ffd24a']),body('szkielet','Szkielet','full',13,['#131316','#f1efe6','#131316'],.06),body('serduszka','W serduszka','tee',6,['#fbe3ea','#d61f45','#f27aa0']),
 body('cekiny','Cekinowa','tee',29,['#5a2fc0','#d04fe0','#ffffff']),body('moro','Moro','vest',8,['#6f7a4a','#3d4a2c','#a89a6a']),
 body('bandanka','Bandanka w kropki','tee',4,['#b3202e','#ffffff','#b3202e'],.02,12),body('bandankw','Bandanka w kwiatki','tee',7,['#2b4f9e','#f5b8cf','#f6d04d'],.02,12),
 ...[['x10','Chustka w laski',10],['x1','Mikołaj',1],['x2','Renifer',2],['x3','Elf',3],['x4','Zimowy sweter',4],['x5','Bałwanek',5],['x6','Choinka',6],['x7','Prezent',7],['x8','Aniołek',8],['x9','Laska cukrowa',9]].map(([id,name,s])=>({id,name,s,xmas:1}))]
// ---------------------------------------------------------------- fifty outfits. [name, clothes, head, neck, eyes, back, paws, colours, nose]
const O=(group,name,b,h='',n='',e='',k='',p=0,t={},x={})=>({group,name,b,h,n,e,k,p,t,...x})
const day='Na co dzień',sport='Sport i miasto',gala='Na wielkie wyjście',fancy='Przebrania',zoo='Zwierzątka',party='Zabawa',xmas='Święta'
export const outfits=[
 O(day,'Bluza z kapturem','bluza','','kaptur'),O(day,'Na deszcz','sztormiak','rybacki','','','',1),O(day,'Dżinsy','dzins','','obroza','sloneczne'),O(day,'Puchówka','puchowka','czapka'),O(day,'Paryżanka','marynarska','beret','perly'),
 O(day,'Sweter w romby','romby','','','okragle'),O(day,'Drwal','flanela','','obroza','','',0,{n:'#8a5a35'}),O(day,'Piżama','pizama','szlafmyca','','','',2,{p:'#5aa9e0'}),O(day,'Wieczorny spacer','odblask','','obroza','','',0,{n:'#f2a03d'}),O(day,'Letni piknik','vichy','slomkowy','','','',0,{h:'#b3202e'}),
 O(sport,'Piłkarka','pilka','frotka','','','',3,{p:'#2b4f9e'}),O(sport,'Tenisistka','tenis','daszek','','','',3,{h:'#e8e6e0',p:'#1f6b45'}),O(sport,'Wycieczka','moro','rybacki','','','plecak',0,{h:'#7fae45',k:'#e4572e'}),
 O(gala,'Smoking','smoking','','muszka'),O(gala,'Baletnica','body','','','','tutu',0),O(gala,'Księżniczka','cekiny','korona','','','tutu',0,{b:'#e86fa3',k:'#f5b8cf'}),O(gala,'Królowa','','korona','perly','','peleryna',0),O(gala,'Łąka','kwiaty','wianek'),O(gala,'Góralka','goral','goralski'),
 O(fancy,'Superbohaterka','hero','','','maska','peleryna',0),O(fancy,'Piratka','pirackie','pirat','','opaska'),O(fancy,'Czarodziejka','noc','czarodziej','','','',4),O(fancy,'Szeryfka','kamizela','kowboj','obroza','','',0,{n:'#c9a26b'}),O(fancy,'Strażaczka','odblask','kask','','','',1,{b:'#3a3530',p:'#26262b'}),
 O(fancy,'Rockmenka','skora','','obroza','sloneczne','',0,{n:'#26262b'}),O(fancy,'Pilotka','skora','','szalik','gogle','',0,{b:'#7a4a28'}),O(fancy,'Kosmonautka','kombinezon','','','','plecak',0,{k:'#e8e6e0'}),O(fancy,'Hipiska','tecza','wianek','','serca'),
 O(zoo,'Pszczółka','pszczola','czulki','','','skrzydla'),O(zoo,'Biedronka','biedronka','czulki','','','',0,{h:'#26262b'}),O(zoo,'Motylek','noc','czulki','','','motyl',0,{b:'#1b2f5e'}),O(zoo,'Króliczek','futerko','uszy_krolika'),O(zoo,'Panterka','panterka','uszy_kota','','','',0,{h:'#c9a26b'}),
 O(zoo,'Smok','luski','','','','kolce'),O(zoo,'Rekin','rekin','','','','pletwa',0,{k:'#8d8f96'}),O(zoo,'Jednorożec','futerko','rog','','','',4,{b:'#efe6fb'}),
 O(party,'Truskawka','truskawka','szypulka'),O(party,'Urodziny','kropki','urodzinowa'),O(party,'Walentynka','serduszka','','','serca','',2,{p:'#e86fa3'}),O(party,'Szkielet','szkielet'),
 O(xmas,'Chustka w laski','x10','kokardka'),O(xmas,'Mikołaj','x1','mikolaj','dzwonek'),O(xmas,'Renifer','x2','renifer','dzwonek','','',0,{},{nose:1}),O(xmas,'Elf','x3','elf'),O(xmas,'Zimowy sweter','x4','czapka'),O(xmas,'Bałwanek','x5','cylinder','szalik'),O(xmas,'Choinka','x6','gwiazda'),O(xmas,'Prezent','x7','kokarda2','','','kokarda'),O(xmas,'Aniołek','x8','aureola','','','skrzydla'),O(xmas,'Laska cukrowa','x9','laski','szalik2')]
const old=[-1,41,42,43,44,45,46,47,48,49,40]
// ---------------------------------------------------------------- the look itself
export const slots={h:heads,n:necks,e:eyes,k:backs,p:paws,b:bodies}
export const plain=()=>({b:'',h:'',n:'',e:'',k:'',p:0,t:{},nose:0,hair:'natur',len:1,ear:1,tail:1,tie:'#e86fa3',coat:0,dye:['','','','',''],nail:0,claw:.25})
export const wearing=(look,o)=>({...look,b:o.b,h:o.h,n:o.n,e:o.e,k:o.k,p:o.p,t:{...o.t},nose:o.nose||0})
export const undressed=look=>wearing(look,O('','',''))
export const same=(look,o)=>['b','h','n','e','k','p'].every(i=>look[i]===o[i]&&look.t[i]===o.t[i])
const colour=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)
// Saved data may come from an older version or be damaged: anything unknown falls back to Lunka's natural look.
export function tidy(q){
 const d=plain();if(!q||typeof q!=='object')return d
 for(const k in slots)if(slots[k].some(o=>o.id===q[k]))d[k]=q[k]
 if(q.t&&typeof q.t==='object')for(const k in slots)if(colour(q.t[k]))d.t[k]=q.t[k]
 if(hairs.some(o=>o.id===q.hair))d.hair=q.hair
 for(const [k,a,b] of [['len',.4,1.7],['ear',.4,1.75],['tail',.5,1.5],['claw',0,1]])if(Number.isFinite(q[k]))d[k]=Math.min(b,Math.max(a,q[k]))
 if(colour(q.tie))d.tie=q.tie
 if(coats[q.coat])d.coat=+q.coat;if(nails[q.nail])d.nail=+q.nail
 if(Array.isArray(q.dye))d.dye=d.dye.map((_,i)=>colour(q.dye[i])?q.dye[i]:'')
 d.nose=q.nose?1:0;return d
}
export const fromOldOutfit=n=>old[n]>=0?wearing(plain(),outfits[old[n]]):plain()
export function chance(look,R=Math.random){
 const any=a=>a[Math.floor(R()*a.length)],q=wearing(look,any(outfits))
 if(R()<.45){q.h=any(heads).id;q.t={...q.t,h:any(palette)}}
 if(R()<.35){const b=any(bodies.filter(o=>o.tint));q.b=b.id;q.nose=0;q.t={...q.t,b:any(palette)}}
 if(R()<.3)q.e=any(eyes).id;if(R()<.25)q.p=any(paws).id
 q.hair=any(hairs).id;q.len=.7+.7*R();q.ear=.7+.8*R();q.tail=.7+.7*R();q.tie=any(palette);q.coat=R()<.55?0:any(coats).id;q.dye=q.dye.map(()=>R()<.22?any(palette):'');q.nail=any(nails).id;q.claw=.2+.5*R()
 return q
}
// ---------------------------------------------------------------- numbers for the renderer
const GROWN=[2.2,3,1.75,1.5,1,1],cap=(v,a)=>Math.min(a,v)
export function groom(look){
 const h=hairs.find(o=>o.id===look.hair)||hairs[0],s=look.len,[a,b,c,d,e,f,g]=h.f,short=v=>cap(v*s,3.4)
 const hat=heads.find(o=>o.id===look.h),covered=!!look.h&&!hat?.show,suit=bodies.find(o=>o.id===look.b),kerchief=suit&&(suit.s===0||suit.s===10||suit.s===12)
 const [brow,lip,ears,tail,skirt]=h.c,m=Math.sqrt(s)
 return {fur:[short(a),short(b),short(c),cap(d*m,3.2),cap(e*m,2.3),cap(f*look.ear,1.8),cap(g*look.tail,1.8),h.puff||0],
  card:[covered?Math.min(.5,brow*m)/GROWN[0]:brow*m/GROWN[0],lip*m/GROWN[1],ears*look.ear/GROWN[2],tail*look.tail/GROWN[3],kerchief?skirt*cap(.45+.55*s,1):0,covered?0:cap(.35+.65*s,1.0)].map(v=>cap(v,1)),
  parts:[h.add,h.skirt&&kerchief&&'dluga'].filter(p=>p&&!(covered&&p!=='dluga')),tie:h.tie&&!(covered&&h.tie!=='warkocze')?h.tie:''}
}
