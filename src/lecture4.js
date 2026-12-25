// Same calculations for the offline reader, printed figures and numerical tests.
const lecture4=(()=>{
 const controls=[
  ['宽度 D / b',5,40,1,10],
  ['无量纲拉力 y',2,100,1,32],
  ['log₁₀(qRg)',-1,2,.05,1],
  ['加入的 NaCl 离子对数',0,200,5,50],
  ['盐浓度 c / mM',1,50,1,10],
  ['每千步电荷数',4,64,1,8],
  ['每千步电荷数',4,64,1,8],
  ['log₁₀(I / mM)',-2,1,.01,0],
  ['裸参数 ξM',.2,6,.05,4.2],
  ['pH − pKa⁰',-3,3,.05,0]
 ]
 const bjerrum=.714
 const debye=millimolar=>.304/Math.sqrt(millimolar/1000)
 const form=(q,nu)=>(1+2*nu*q*q/3)**(-1/(2*nu))
 function blob(p,u=0){
  const A=p*p // ℓB = b for this example
  const swollen=A<u**3
  const g=swollen?u**(1/7)*A**(-5/7):A**(-2/3)
  const size=swollen?u**(2/7)*A**(-3/7):Math.sqrt(g)
  return {g,size,swollen}
 }
 function alpha(delta){
  let lo=0,hi=1
  for(let j=0;j<50;j++){
   const a=(lo+hi)/2
   if(Math.log(a/(1-a))+2*a>delta*Math.LN10)hi=a
   else lo=a
  }
  return (lo+hi)/2
 }
 const models=[
  d=>[(20/d)**.25,(20/d)**(2/3)],
  y=>[.6,.588].map(nu=>(y/4)**(1/nu-1)),
  q=>[form(q,.6),form(q,.5)],
  m=>[100+m,m],
  c=>[debye(c),debye(3*c)],
  p=>{const {g,size}=blob(p/1000);return [g,size*bjerrum,1e4/g]},
  p=>[blob(p/1000,.1).size,10],
  I=>[debye(I),bjerrum*blob(.008).size],
  xi=>[xi,Math.min(1,xi)],
  d=>[1/(1+10**(-d)),alpha(d)]
 ]
 const sea='#00766e',fire='#bd4f25',ink='#214357'
 const label=(x,y,s,anchor='middle',color=ink)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+color+'">'+s+'</text>'
 const line=(x,y,X,Y,c,dash='',width=1)=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+c+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>'
 const dot=(x,y,c)=>'<circle cx="'+x+'" cy="'+y+'" r="5" stroke="white" stroke-width="1.6" fill="'+c+'"/>'
 function bars(values){
  let s=label(20,32,'溶液中的小离子 / 个','start')
  values.forEach((v,i)=>{
   const y=76+59*i,x=98+1.25*v
   s+=label(75,y+6,['Na⁺','Cl⁻'][i],'end')+'<rect x="98" y="'+(y-13)+'" width="'+(x-98)+'" height="26" fill="'+[sea,fire][i]+'"/>'+label(x+10,y+6,v,'start')
  })
  return s+line(98,50,98,162,ink)+label(270,200,'正离子数 − 负离子数 = 100')
 }
 // Axes use physical values, including when the slider is logarithmic.
 function chart({x,y,logX=false,logY=false,unit,names,curves,mark,split}){
  const scale=(ticks,log,a,b)=>{
   const f=log?Math.log10:t=>t,lo=f(ticks[0]),span=f(ticks.at(-1))-lo
   return t=>a+(b-a)*(f(t)-lo)/span
  }
  const X=scale(x,logX,73,518),Y=scale(y,logY,179,44)
  let s=label(8,21,unit,'start')
  for(const t of y)s+=line(73,Y(t),518,Y(t),'#ccdcd7')+label(63,Y(t)+5,t,'end')
  for(const t of x)s+=line(X(t),179,X(t),184,ink)+label(X(t),203,t)
  s+=line(73,44,73,179,ink)+line(73,179,518,179,ink)+line(X(mark),44,X(mark),179,'#66818a','3 3')
  const sample=t=>logX?x[0]*(x.at(-1)/x[0])**t:x[0]+(x.at(-1)-x[0])*t
  names.forEach((name,i)=>{
   const color=i?fire:sea,dx=205+164*i
   s+=line(dx,15,dx+24,15,color,i?'5 3':'',3)+label(dx+31,21,name,'start',color)
   let solid='',dashed=''
   for(let j=0;j<=240;j++){
    const t=sample(j/240),v=curves(t)[i]
    const pt=X(t).toFixed(2)+' '+Y(v).toFixed(2)
    if(!i&&split&&t>mark)dashed+='L'+pt
    else solid+=(j?'L':'M')+pt
   }
   s+='<path d="'+solid+'" stroke="'+color+'" fill="none" stroke-width="3" stroke-dasharray="'+(i?'7 5':'')+'"/>'
   if(dashed)s+='<path d="M'+X(mark)+' '+Y(1)+dashed+'" stroke="'+color+'" fill="none" stroke-width="2.5" stroke-dasharray="3 4"/>'
   s+=dot(X(mark),Y(curves(mark)[i]),color)
  })
  return s
 }
 function draw(i,v){
  const mark=i===3||i===8?10**v:v
  const curves=models[i-1],[a,b,c]=curves(mark)
  let config,readout,axis
  const pair=(unit='')=>a.toFixed(2)+unit+'　/　'+b.toFixed(2)+unit
  switch(i){
   case 1:
    config={unit:'相对尺寸',x:[5,10,20,30,40],y:[.5,1,1.5,2,2.5,3],names:['狭缝','圆管']}
    axis='D / b';readout='狭缝与圆管　'+pair(' 倍')+'　自由能 '+((20/v)**(5/3)).toFixed(2)+' 倍';break
   case 2:
    config={unit:'X / X(4)',x:[2,4,8,16,32,64,100],y:[.5,1,2,4,8,12],logX:true,logY:true,names:['ν = 0.600','ν = 0.588']}
    axis='无量纲力 y';readout='相对伸长　'+pair(' 倍');break
   case 3:
    config={unit:'P(q)',x:[.1,1,10,100],y:[.0001,.001,.01,.1,1],logX:true,logY:true,names:['好溶剂链','高斯链']}
    axis='qRg';readout='qRg = '+mark.toFixed(2)+'　好溶剂 '+a.toPrecision(3)+'　高斯 '+b.toPrecision(3);break
   case 4:
    readout='Na⁺ '+a+' 个　Cl⁻ '+b+' 个　含链总电荷 0';break
   case 5:
    config={unit:'λD / nm',x:[1,10,20,30,40,50],y:[0,2,4,6,8,10],names:['NaCl','CaCl₂']}
    axis='c / mM';readout='NaCl 与 CaCl₂　'+pair(' nm');break
   case 6:
    config={unit:'U / kBT',x:[10,100,1000,10000],y:[.0001,.01,1,100,10000],logX:true,logY:true,names:['静电能','热能'],curves:g=>[(v/1000)**2*g**1.5,1],mark:a,split:true}
    axis='子链步数 g';readout='每团约 '+Math.round(a)+' 步　直径 '+b.toFixed(2)+' nm　约 '+c.toFixed(1)+' 团';break
   case 7:
    config={unit:'尺寸 / b',x:[4,16,32,48,64],y:[0,10,20,30,40,50,60],names:['静电团块','热团块']}
    axis='每千步电荷数';readout='ξe / b = '+a.toFixed(2)+'　每团约 '+Math.round(blob(v/1000,.1).g)+' 步　'+(a>b?'排除体积先显著':'静电先显著');break
   case 8:
    config={unit:'长度 / nm',x:[.01,.1,1,10],y:[1,3,10,30,100],logX:true,logY:true,names:['屏蔽长度','无屏蔽 ξe']}
    axis='I / mM';readout='I = '+mark.toPrecision(3)+' mM　λD = '+a.toFixed(2)+' nm　λD / ξe = '+(a/b).toFixed(2);break
   case 9:
    config={unit:'线电荷参数',x:[0,1,2,3,4,5,6],y:[0,1,2,3,4,5,6],names:['裸参数','有效参数']}
    axis='ξM';readout='间距 '+(bjerrum/v).toFixed(3)+' nm　有效参数 '+b.toFixed(2)+'　补偿 '+(100*(1-b/a)).toFixed(1)+'%';break
   case 10:
    config={unit:'电离度 α',x:[-3,-2,-1,0,1,2,3],y:[0,.25,.5,.75,1],names:['独立位点','电荷调节']}
    axis='pH − pKa⁰';readout='独立位点 '+(100*a).toFixed(1)+'%　电荷调节 '+(100*b).toFixed(1)+'%';break
  }
  const svg=config?chart({mark,curves,...config})+label(295,229,axis):bars([a,b])
  return '<svg viewBox="0 0 550 238" font-size="17" role="img" aria-label="'+controls[i-1][0]+'，'+readout+'">'+svg+'</svg><output aria-live="polite">'+readout+'</output>'
 }
 return {controls,models,draw,blob,debye,alpha,form}
})()
if(typeof module!=='undefined')module.exports=lecture4
