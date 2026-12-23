// Right-handed Y-up. Model matrices use three affine rows, view matrices four.
export const PI=Math.PI,TAU=PI*2, sin=Math.sin,cos=Math.cos, atan=Math.atan2
export const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(v,h)), mix=(a,b,t)=>a+(b-a)*t
export const ease=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
export const mod=x=>x-Math.floor(x), delta=a=>atan(sin(a),cos(a)), damp=(a,b,k,t)=>mix(a,b,1-Math.exp(-k*t))
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const scale=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const unit=a=>scale(a,1/Math.max(1.e-9,Math.hypot(...a)))
export const forward=(az,el=0)=>[sin(az)*cos(el),sin(el),cos(az)*cos(el)]
export const point=(m,v)=>[
 m[0]*v[0]+m[1]*v[1]+m[2]*v[2]+m[3],
 m[4]*v[0]+m[5]*v[1]+m[6]*v[2]+m[7],
 m[8]*v[0]+m[9]*v[1]+m[10]*v[2]+m[11]]
export function compose(a,b){
 const r=Array(12)
 for(let i=0;i<12;i+=4)for(let k=0;k<4;k++)
  r[i+k]=a[i]*b[k]+a[i+1]*b[4+k]+a[i+2]*b[8+k]+(k===3?a[i+3]:0)
 return r
}
export function pose(from,to,yaw=0,pitch=0,roll=0,s=1){
 const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll)
 const m=[s*(a*e+b*d*f),s*(b*d*e-a*f),s*b*c,0,s*c*f,s*c*e,-s*d,0,s*(a*d*f-b*e),s*(a*d*e+b*f),s*a*c,0]
 for(let i=0;i<3;i++)m[4*i+3]=to[i]-(m[4*i]*from[0]+m[4*i+1]*from[1]+m[4*i+2]*from[2])
 return m
}
export function camera(eye,look,aspect,vfov,near=.027,far=115,bank=0){
 const fwd=unit(sub(look,eye)),x=unit(cross(fwd,[0,1,0])),y=cross(x,fwd),sy=1/Math.tan(vfov*.5)
 const r=add(scale(x,cos(bank)),scale(y,sin(bank))), up=add(scale(x,-sin(bank)),scale(y,cos(bank)))
 const a=scale(r,sy/aspect),b=scale(up,sy),c=scale(fwd,(far+near)/(far-near))
 const vp=new Float32Array([...a,-dot(a,eye),...b,-dot(b,eye),...c,-dot(c,eye)-2*far*near/(far-near),...fwd,-dot(fwd,eye)])
 const basis=new Float32Array([...scale(r,aspect/sy),...scale(up,1/sy),...fwd])
 return {eye,look,aspect,vfov,near,far,fwd,r,up,vp,basis,sy}
}
export function project(cam,pos){
 const d=sub(pos,cam.eye),g=dot(cam.fwd,d)
 return [.5+dot(cam.r,d)*cam.sy/(2*g*cam.aspect),.5-dot(cam.up,d)*cam.sy/(2*g),g]
}
export const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

