// Orthographic, CPU depth-buffered rendering. Points and bonds use world-space
// radii for visibility only. The camera never changes the physical coordinates.
function lookAlong(dir){
 return {yaw:Math.atan2(dir[0],dir[1]),pitch:Math.atan2(dir[2],Math.hypot(dir[0],dir[1]))}
}
function renderSpace(canvas,m,view,printing=false,dragging=false){
 const {sub,add,mul}=polymer3D
 const w=printing?1100:Math.round(Math.max(300,canvas.clientWidth||420)*(dragging?1:2))
 const h=printing?650:Math.round(w*.68)
 if(canvas.width!==w)canvas.width=w
 if(canvas.height!==h)canvas.height=h
 const ctx=canvas.getContext('2d'),data=ctx.createImageData(w,h),rgba=data.data
 const depth=new Float32Array(w*h).fill(-Infinity)
 const {yaw,pitch,zoom,helpers}=view
 const ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
 // x points right, z upwards at zero elevation, y recedes from the reader.
 function rotate([x,y,z]){
  const r=sa*x+ca*y
  return [ca*x-sa*y,sp*r-cp*z,-cp*r-sp*z]
 }
 const coords=m.dots.map(([p])=>p).concat(m.guides.flatMap(([a,b])=>[a,b]))
 const low=[Infinity,Infinity,Infinity],high=low.map(x=>-x)
 for(const p of coords)for(let j=0;j<3;j++){low[j]=Math.min(low[j],p[j]);high[j]=Math.max(high[j],p[j])}
 const center=mul(add(low,high),.5)
 // Fit the initial view; keep magnification constant through rotations.
 let radius=0
 for(const [p,r] of m.dots)radius=Math.max(radius,polymer3D.dist(p,center)+r)
 for(const [a,b] of m.guides)radius=Math.max(radius,polymer3D.dist(a,center),polymer3D.dist(b,center))
 const scale=h*.45/Math.max(radius,.01)*zoom
 const project=p=>{
  const [x,y,z]=rotate(sub(p,center))
  return [w/2+x*scale,h/2+y*scale,z*scale]
 }
 const colors={}
 function rgb(c){
  if(!colors[c])colors[c]=[1,3,5].map(j=>parseInt(c.slice(j,j+2),16))
  return colors[c]
 }
 function sphere(x,y,z,r,col){
  const x0=Math.max(0,Math.ceil(x-r)),x1=Math.min(w-1,Math.floor(x+r))
  const y0=Math.max(0,Math.ceil(y-r)),y1=Math.min(h-1,Math.floor(y+r))
  const [red,green,blue]=rgb(col)
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const dx=i-x,dy=j-y,t=r*r-dx*dx-dy*dy
   if(t<0)continue
   const dz=Math.sqrt(t),k=j*w+i,front=z+dz
   if(depth[k]>=front)continue
   depth[k]=front
   const diffuse=Math.max(0,(-.4*dx-.56*dy+.72*dz)/r)
   const highlight=Math.max(0,(-.216*dx-.302*dy+.928*dz)/r)
   const fog=Math.max(0,Math.min(.28,.125-.26*front/h))
   const light=(.58+.6*diffuse)*(1-fog)
   const gloss=70*highlight**18+242*fog
   rgba[4*k]=red*light+gloss;rgba[4*k+1]=green*light+gloss;rgba[4*k+2]=blue*light+gloss;rgba[4*k+3]=255
  }
 }
 function segment(a,b,r,col,dash=false){
  const [x,y,z]=project(a),[X,Y,Z]=project(b)
  const n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y,Z-z)/Math.max(.55,r*.33)))
  for(let i=0;i<=n;i++){
   if(dash&&Math.floor(i/n*polymer3D.dist(a,b)*scale/(w*.011))%2)continue
   sphere(x+(X-x)*i/n,y+(Y-y)*i/n,z+(Z-z)*i/n,r,col)
  }
 }
 if(helpers)for(const [a,b,c,d] of m.guides)segment(a,b,Math.max(.8,w*(d?.00185:.00135)),c,d)
 for(const [a,b,r,c] of m.rods)segment(a,b,Math.max(w*.0026,r*scale),c)
 for(const [p,r,c] of m.dots)sphere(...project(p),Math.max(w*.0033,r*scale),c)
 ctx.putImageData(data,0,0)
 const d=w/(printing?420:Math.max(300,canvas.clientWidth||420))
 ctx.lineCap='round';ctx.lineWidth=1.5*d
 function bar(x,y,X,Y,col){
  ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
 }
 if(helpers){
  // Leader lines and hollow rings annotate the projection, even when a node
  // is occluded. Their anchors follow the same orthographic transform.
  if(m.id==='walk'){
   const p=m.chains[0],v=rotate(sub(p.at(-1),p[0]))
   const projected=Math.hypot(v[0],v[1]).toFixed(2)
   canvas.dataset.projected=projected
   ctx.textAlign='left';ctx.fillStyle='#244a5e';ctx.font='600 '+(12*d)+'px system-ui'
   ctx.fillText('投影 R = '+projected+' b',12*d,19*d)
  }
  const taken=[]
  for(const [point,name,col] of m.labels){
   const [x,y,z]=project(point)
   if(x<4*d||x>w-4*d||y<4*d||y>h-4*d)continue
   const left=m.id==='walk'?name==='起点':x<w/2
   const lx=(left?1:-1)*d*47+(left?0:w)
   const baseline=Math.max((m.id==='walk'?42:25)*d,Math.min(h-77*d,y))
   let ly=baseline
   for(const off of [0,-28,28,-56,56,-84,84]){
    const candidate=baseline+off*d
    if(candidate>=16*d&&candidate<=h-63*d&&!taken.some(([a,b])=>a===left&&Math.abs(b-candidate)<24*d)){
     ly=candidate;break
    }
   }
   taken.push([left,ly])
   const color=col==='#eead35'?'#865307':col
   ctx.font='bold '+(12*d)+'px system-ui'
   const textWidth=ctx.measureText(name).width/2+6*d
   const tx=lx+(left?1:-1)*textWidth
   const k=Math.floor(y)*w+Math.floor(x)
   const hidden=depth[k]-z>Math.max(2*d,scale*.31)
   if(hidden)ctx.setLineDash([3*d,3*d])
   ctx.lineWidth=2.7*d;bar(tx,ly,x,y,'#ffffffce')
   ctx.lineWidth=1.05*d;bar(tx,ly,x,y,color)
   ctx.setLineDash([])
   ctx.beginPath();ctx.arc(x,y,4*d,0,Math.PI*2)
   ctx.strokeStyle='white';ctx.lineWidth=3*d;ctx.stroke()
   ctx.strokeStyle=color;ctx.lineWidth=1.4*d;ctx.stroke()
   ctx.fillStyle='#ffffffec';ctx.fillRect(lx-textWidth,ly-10*d,2*textWidth,20*d)
   ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(name,lx,ly+4*d)
  }
  ctx.font='bold '+(12*d)+'px system-ui'
  ctx.textAlign='center'
  for(const [i,c] of ['#b94d22','#00776c','#284c71'].entries()){
   const [u,v]=rotate([0,1,2].map(j=>i===j?1:0))
   const x=38*d,y=h-39*d
   if(Math.hypot(u,v)<.16)continue
   bar(x,y,x+u*21*d,y+v*21*d,c)
   ctx.fillStyle=c;ctx.fillText('xyz'[i],x+u*30*d,y+v*30*d+4*d)
  }
  const size=[.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100].filter(t=>t*scale<w*.19).pop()||.01
  const x=w-25*d,y=h-18*d,X=x-size*scale
  ctx.fillStyle='#345463';ctx.font='600 '+(11*d)+'px system-ui'
  ctx.fillText(size+' '+m.unit,(x+X)/2,y-9*d)
  bar(x,y,X,y,'#375267')
  for(const u of [X,x])bar(u,y-3*d,u,y+3*d,'#375267')
 }
}
function bindViews(){
 const blocks=all('.instrument')
 const loaded=new Map()
 const home=id=>({yaw:-.48,pitch:id==='slit'?.20:.42,zoom:1,helpers:true})
 function setup(block){
  if(loaded.has(block))return loaded.get(block)
  const q=s=>block.querySelector(s),id=block.dataset.model
  const canvas=q('canvas'),slider=q('input'),initial=+slider.defaultValue
  let view=home(id),seed=0,current,raf=0,drag=null
  function paint(printing=false){
   if(canvas)renderSpace(canvas,current,view,printing,!!drag)
  }
  function queue(){
   if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})
  }
  function update(printing=false){
   const v=+slider.value
   current=canvas?polymer3D.model(id,v,seed):visualMath.model(id,v)
   if(!canvas)q('.miniGraph').innerHTML=current.svg
   q('.meter').textContent=current.setting??slider.value
   slider.setAttribute('aria-valuetext',q('.meter').textContent)
   q('.readings').innerHTML=current.stats.map(([key,value])=>'<div><span>'+key+'</span><b>'+value+'</b></div>').join('')
   if(canvas)paint(printing)
  }
  function transform(x,y){
   view.yaw+=x
   view.pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,view.pitch+y))
   queue()
  }
  function change(v,s){
   seed=s;slider.value=String(v);update()
   // The original projection and the 3D view in chapter 1 share the same walk.
   if(block.closest('#ch1 .base')&&id==='walk')syncFirst(+slider.value,seed)
  }
  slider.oninput=()=>change(slider.value,seed)
  q('.sample')?.addEventListener('click',()=>change(slider.value,seed+1))
  q('.startOver').onclick=()=>{
   view=home(id)
   q('.layers')?.setAttribute('aria-pressed','true')
   change(initial,0)
  }
  if(canvas){
   canvas.onpointerdown=e=>{
    if(drag||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    drag=[e.clientX,e.clientY,e.pointerId]
   }
   canvas.onpointermove=e=>{
    if(!drag||e.pointerId!==drag[2])return
    transform((e.clientX-drag[0])*.012,(drag[1]-e.clientY)*.012)
    drag=[e.clientX,e.clientY,e.pointerId]
   }
   canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
    if(drag?.[2]===e.pointerId){drag=null;queue()}
   }
   const zoom=f=>{view.zoom=Math.min(3,Math.max(.7,view.zoom*f));queue()}
   function endView(){
   const p=current.chains[0],dir=polymer3D.sub(p.at(-1),p[0])
   Object.assign(view,lookAlong(dir))
   queue()
  }
  const actions={End:endView,ArrowRight:()=>transform(.28,0),ArrowLeft:()=>transform(-.28,0),
    ArrowUp:()=>transform(0,.23),ArrowDown:()=>transform(0,-.23),
    '+':()=>zoom(1.2),'-':()=>zoom(1/1.2),Home:()=>{view=home(id);q('.layers').setAttribute('aria-pressed','true');queue()}}
   canvas.onkeydown=e=>{
    if(Object.hasOwn(actions,e.key)&&(e.key!=='End'||id==='walk')){e.preventDefault();e.stopPropagation();actions[e.key]()}
   }
   block.querySelectorAll('[data-key]').forEach(b=>b.onclick=actions[b.dataset.key])
   q('.layers').onclick=e=>{
    view.helpers=!view.helpers;e.currentTarget.setAttribute('aria-pressed',String(view.helpers));queue()
   }
  }
  const api={update,change,paint,current:()=>current}
  loaded.set(block,api)
  update()
  return api
 }
 const first=$('#ch1 .base .instrument'),old=$('#ch1 figure[data-i="1"]')
 let syncFirst=()=>{}
 if(first&&old){
  const slider=old.querySelector('input')
  let s=0
  syncFirst=(n,seed)=>{
   s=seed;slider.value=n;old.querySelector('b').textContent=n
   old.querySelector('.diagram').innerHTML=draw(1,n,s)
  }
  slider.oninput=()=>setup(first).change(slider.value,s)
  old.querySelector('button').onclick=()=>setup(first).change(slider.value,s+1)
 }
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){setup(e.target);io.unobserve(e.target)}
  },{rootMargin:'420px'})
  blocks.forEach(b=>io.observe(b))
 }else blocks.forEach(setup)
 window.addEventListener('resize',()=>{
  for(const [el,api] of loaded)if(el.offsetWidth)api.paint()
 })
 window.addEventListener('beforeprint',()=>{
  for(const b of blocks)if(b.closest('#space'))setup(b).paint(true)
 })
 window.addEventListener('afterprint',()=>{
  for(const [el,api] of loaded)if(el.offsetWidth)api.paint()
 })
}
