// Chooses the page layout from the size of the game area. "Poziomo" turns the whole game by 90 degrees,
// for apps and phones that keep the screen upright. Runs before the page is drawn.
{
 const root=document.documentElement,read=()=>{try{return localStorage.getItem('luna-poziom')==='1'}catch{return false}}
 let want=read()
 const fit=()=>{
  const W=innerWidth,H=innerHeight,upright=H>W,turned=want&&upright,w=turned?H:W,h=turned?W:H,c=root.classList
  c.toggle('turned',turned);c.toggle('upright',upright&&matchMedia('(pointer:coarse)').matches)
  c.toggle('tall',w/h<=.8);c.toggle('wide',w/h>.8);c.toggle('low',h<=510);c.toggle('flat',h<=440)
  root.style.setProperty('--w',w+'px');root.style.setProperty('--h',h+'px');root.style.setProperty('--vw',w/100+'px')
 }
 fit();addEventListener('resize',fit)
 globalThis.lunaLayout={
  get turned(){return root.classList.contains('turned')},
  turn(){want=!this.turned;try{localStorage.setItem('luna-poziom',want?1:0)}catch{}fit();dispatchEvent(new Event('resize'))},
  // position of a pointer inside the game area
  at(e){return this.turned?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY]}
 }
}
