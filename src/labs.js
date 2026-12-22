// Shared by the static renderer, the offline reader and the numerical tests.
const mathLabs = (() => {
  const {sin, cos, exp, log, sqrt, PI, abs} = Math
  const sea='#007870', fire='#be4b22', ink='#193f51', grey='#607883', faint='#d5e3df'
  const normal = (x,sd=1) => exp(-x*x/(2*sd*sd))/(sqrt(2*PI)*sd)
  const beads = [-3,-1.4,-1.05,.4,1.9,2.45]
  const controls = [
    ['圆环内半径 r / σ',0,3.6,.05,1],
    ['力 fσ / (kBT)',-2.5,2.5,.1,1.5],
    ['相位尺度 kσ',0,5,.05,1.5],
    ['波矢 kb',0,6,.05,.8],
    ['探测宽度 ε',.08,.9,.02,.32],
    ['接头位置 t',.05,.95,.01,.35],
    ['扰动幅度 η₀',-1,1,.05,.6],
    ['第二模式系数 c',-2,2,.05,.7],
    ['终点 X',-6,6,2,2],
    ['端点高度 h / σ',.05,2,.05,.5],
    ['保留模式数 M',1,3,1,2],
    ['限域参数 a',.02,1.5,.01,.5]
  ]
  // Brownian bridges at 96 equal intervals, each with both ends pinned to zero.
  function bridges(seed) {
    let state=234571+seed*1187
    const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)+.5)/4294967296
    return Array.from({length:60},()=>{
      const a=[0],m=96
      for(let j=1;j<=m;j++)a.push(a[j-1]+sqrt(-2*log(random())/m)*cos(2*PI*random()))
      return a.map((x,j)=>x-j/m*a[m])
    })
  }
  function compute(i,v,seed=0){
    if(i===1)return {prob:exp(-v*v/2)-exp(-.5*(v+.3)**2)}
    if(i===2)return {mu:v,variance:1}
    if(i===3)return {H:exp(-v*v/2)}
    if(i===4){
      const P=k=>Array.from({length:39},(_,j)=>2*(39-j)*exp(-(j+1)*k*k/6))
        .reduce((s,x)=>s+x,40)/1600
      return {P,value:P(v)}
    }
    if(i===5)return {density:x=>beads.reduce((s,b)=>s+normal(x-b,v),0),count:beads.length}
    if(i===6)return {mu:v,sd:sqrt(v*(1-v))}
    if(i===7)return {ratio:1+(PI*v)**2/2}
    if(i===8)return {ratio:(1+4*v*v)/(1+v*v)}
    if(i===9){
      const walks=Array.from({length:64},(_,j)=>{
        const w=[0]
        for(let bit=0;bit<6;bit++)w.push(w.at(-1)+((j>>bit)&1?1:-1))
        return w
      })
      const count=x=>walks.filter(w=>w[6]===x).length
      return {walks,count,prob:count(v)/64}
    }
    if(i===11){
      const data=[1.5,1,.5]
      const basis=(p,u)=>sin(p*PI*u)
      const coeff=data.map((_,p)=>data.reduce((s,h,j)=>s+h*basis(p+1,(j+1)/4),0)/2)
      const fit=u=>coeff.slice(0,v).reduce((s,c,j)=>s+c*basis(j+1,u),0)
      const error=sqrt(data.reduce((s,h,j)=>s+(fit((j+1)/4)-h)**2,0)/data.length)
      return {data,coeff,fit,error}
    }
    if(i===12){
      const terms=Array.from({length:31},(_,j)=>{
        const k=(2*j+1)*PI
        return {k,amp:4*exp(-v*(2*j+1)**2)/k}
      })
      const density=u=>terms.reduce((s,{k,amp})=>s+amp*sin(k*u),0)
      const Q=terms.reduce((s,{k,amp})=>s+2*amp/k,0)
      const first=u=>terms[0].amp*sin(PI*u)
      const Q1=2*terms[0].amp/PI
      return {density,Q,first,Q1,error:1-Q1/Q}
    }
    const tracks=bridges(seed).map(w=>w.map(x=>x+v))
    const survivors=tracks.filter(w=>Math.min(...w)>0).length
    const prob=-Math.expm1(-2*v*v)
    return {tracks,survivors,prob,cost:-log(prob)}
  }
  function draw(i,v,seed=0){
    const model=compute(i,v,seed),fmt=(x,d=2)=>Number(x).toFixed(d)
    let s='',stat=''
    const pt=(x,y)=>fmt(x)+','+fmt(y)
    function path(points,c=sea,w=2.5,dash='',fill='none',opacity=1){
      s+='<path d="M'+points.map(p=>pt(...p)).join('L')+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'" opacity="'+opacity+'" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>'
    }
    function line(x,y,X,Y,c=grey,w=1,dash=''){path([[x,y],[X,Y]],c,w,dash)}
    function circle(x,y,r,c=fire,stroke='white',w=1.3){
      s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
    }
    function label(x,y,t,c=ink,a='middle',size=15){
      s+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="'+a+'">'+t+'</text>'
    }
    function axes(left,right,x0,x1,y0,y1,xt,yt,heading){
      const X=x=>left+(x-x0)*(right-left)/(x1-x0),Y=y=>157-119*(y-y0)/(y1-y0)
      label((left+right)/2,20,heading)
      for(const y of yt){
        line(left,Y(y),right,Y(y),y===0?grey:faint)
        label(left-7,Y(y)+4,y,grey,'end',13)
      }
      for(const x of xt){
        line(X(x),157,X(x),161)
        label(X(x),177,x,grey,'middle',13)
      }
      line(left,36,left,157)
      const curve=(f,c,w,d,n=180)=>path(Array.from({length:n+1},(_,j)=>{
        const x=x0+(x1-x0)*j/n
        return [X(x),Y(f(x))]
      }),c,w,d)
      return {X,Y,curve}
    }
    if(i===1){
      const {X,Y,curve}=axes(269,530,0,4,0,.66,[0,1,2,3,4],[0,.3,.6],'半径概率密度 · r / σ')
      const radial=x=>x*exp(-x*x/2)
      const area=Array.from({length:31},(_,j)=>[X(v+.01*j),Y(radial(v+.01*j))])
      path([[X(v),157],...area,[X(v+.3),157]],fire,1,'','#f8b993')
      curve(radial)
      label(113,20,'二维平面 · 等概率密度圆')
      for(let j=72;j>=1;j--){
        // Concentric rings sampled at the same 18 pixels per σ as the orange annulus.
        const shade=exp(-.5*((j-.5)/18)**2)
        s+='<circle cx="113" cy="104" r="'+(j-.5)+'" stroke="'+sea+'" fill="none" stroke-width="1.1" opacity="'+shade+'"/>'
      }
      line(28,104,198,104);line(113,31,113,178)
      circle(113,104,(v+.15)*18,'none',fire,.3*18)
      label(201,98,'x');label(126,42,'y')
      stat='环宽 0.30 σ　·　落在环内 '+fmt(100*model.prob,2)+'%'
    }else if(i===2){
      const {X,Y,curve}=axes(43,533,-6,6,0,.42,[-6,-4,-2,0,2,4,6],[0,.2,.4],'单轴概率密度 · x / σ')
      curve(x=>normal(x),fire,2,'5 3')
      curve(x=>normal(x-v))
      line(X(v),157,X(v),Y(normal(0)),sea,1.4,'4 4')
      circle(X(v),Y(normal(0)),4,sea)
      stat='平均位置 '+fmt(model.mu)+' σ　·　标准差 1.00 σ'
    }else if(i===3){
      const {X,Y,curve}=axes(49,532,-4,4,-.4,.4,[-4,-2,0,2,4],[-.4,0,.4],'密度 × cos(kx)　·　x / σ')
      const f=x=>normal(x)*cos(v*x)
      for(const sign of [1,-1]){
        const points=Array.from({length:361},(_,j)=>{const x=(j-180)/45;return [X(x),Y(sign*Math.max(0,sign*f(x)))]})
        path([[X(-4),Y(0)],...points,[X(4),Y(0)]],'none',0,'',sign>0?'#7ac5b9':'#f6b396')
      }
      curve(x=>normal(x),grey,1.2,'4 4')
      curve(f,ink,2,'',360)
      stat='净面积 H(k) = '+fmt(model.H,5)+'　·　虚线为原高斯密度'
    }else if(i===4){
      label(111,20,'点对矩阵 · 40 × 40')
      for(let d=39;d>=0;d--){
        const opacity=fmt(exp(-d*v*v/6),4)
        let commands=''
        for(let x=0;x<40-d;x++){
          const square=(a,b)=>'M'+(42+a*3.4)+','+(35+b*3.4)+'h3.45v3.45h-3.45Z'
          commands+=square(x,x+d)+(d?square(x+d,x):'')
        }
        s+='<path fill="'+sea+'" opacity="'+opacity+'" d="'+commands+'"/>'
      }
      label(32,45,'1',grey,'end',13);label(32,169,'40',grey,'end',13)
      label(186,46,'j');label(50,185,'l')
      const {X,Y,curve}=axes(250,531,0,6,0,1,[0,2,4,6],[0,.5,1],'归一化散射强度 · kb')
      curve(model.P)
      line(250,Y(.025),531,Y(.025),fire,1.3,'4 4')
      circle(X(v),Y(model.value),5)
      stat='全矩阵平均 '+fmt(model.value,4)+'　·　自身项 1/40 = 0.025'
    }else if(i===5){
      const {X,Y,curve}=axes(40,533,-6,6,0,5.5,[-6,-4,-2,0,2,4,6],[0,2,4],'沿轴段数密度 · 位置 x')
      beads.forEach(b=>{
        curve(x=>normal(x-b,v),'#a6cbc2',1.5,'',320)
        circle(X(b),157,4)
      })
      curve(model.density,sea,2.4,'',480)
      stat='全轴积分 = 6　·　单个峰高 '+fmt(normal(0,v))+'　·　浅线为单珠贡献'
    }else if(i===6){
      const a=axes(36,245,0,1,-1,2,[0,.5,1],[-1,0,1,2],'沿链位置 t → 投影')
      a.curve(t=>t)
      for(let sign of [1,-1])a.curve(t=>t+sign*sqrt(t*(1-t)),grey,1.5,'4 3')
      line(a.X(v),a.Y(v-model.sd),a.X(v),a.Y(v+model.sd),fire,4)
      circle(a.X(v),a.Y(v),5)
      const b=axes(311,534,-1.5,2.5,0,2,[-1,0,1,2],[0,1,2],'条件密度 · 位置 u')
      b.curve(u=>normal(u-v,model.sd))
      circle(b.X(v),b.Y(normal(0,model.sd)),4)
      stat='总标准差取 1　·　均值 '+fmt(model.mu)+'　·　标准差 '+fmt(model.sd)
    }else if(i===7){
      const a=axes(38,245,0,1,-.7,1.7,[0,.5,1],[-.5,0,1,1.5],'曲线 x / X　·　s / N')
      a.curve(t=>t,grey,1.5,'5 4')
      a.curve(t=>t+v*sin(PI*t))
      for(const t of [0,1])circle(a.X(t),a.Y(t),4)
      const b=axes(318,534,-1,1,0,5,[-1,0,1],[0,2,4],'额外代价 / 最小值 · η₀')
      b.curve(x=>(PI*x)**2/2)
      circle(b.X(v),b.Y(model.ratio-1),5)
      stat='x/X = s/N + η₀ sin(πs/N)　·　J / Jmin = '+fmt(model.ratio)
    }else if(i===8){
      const {curve}=axes(45,534,0,1,-2,2,[0,.25,.5,.75,1],[-2,-1,0,1,2],'归一化波形 · u = z / D')
      curve(x=>sqrt(2)*sin(PI*x),fire,2,'5 4')
      curve(x=>sqrt(2/(1+v*v))*(sin(PI*x)+v*sin(2*PI*x)))
      stat='第一模式 + c × 第二模式，归一化后代价为 '+fmt(model.ratio)+' π²'
    }else if(i===9){
      const a=axes(35,246,0,6,-6,6,[0,2,4,6],[-6,0,6],'步数 n → 所在位置')
      for(const selected of [false,true])for(const w of model.walks)if((w.at(-1)===v)===selected)
        path(w.map((x,n)=>[a.X(n),a.Y(x)]),selected?sea:'#bdcfce',selected?2.5:1.4)
      circle(a.X(6),a.Y(v),5)
      const b=axes(309,532,-7,7,0,20,[-6,-4,-2,0,2,4,6],[0,10,20],'路径数 · 终点 X')
      for(let x=-6;x<=6;x+=2)line(b.X(x),157,b.X(x),b.Y(model.count(x)),x===v?fire:sea,17)
      stat='符合条件 '+model.count(v)+' / 64 条　·　概率 '+fmt(100*model.prob,2)+'%'
    }else if(i===11){
      const a=axes(36,298,0,1,0,1.8,[0,.25,.5,.75,1],[0,.5,1,1.5],'拟合高度 · 位置 u')
      a.curve(model.fit)
      model.data.forEach((h,j)=>circle(a.X((j+1)/4),a.Y(h),5))
      const b=axes(360,532,.5,3.5,0,1.5,[1,2,3],[0,.5,1,1.5],'系数 · 模式 p')
      model.coeff.forEach((c,j)=>{
        const x=b.X(j+1)
        line(x,b.Y(0),x,b.Y(c),j<v?sea:faint,17)
        label(x,b.Y(c)-6,fmt(c,3),ink,'middle',13)
      })
      stat='保留 '+v+' 项　·　采样点均方根误差 '+fmt(model.error,4)
    }else if(i===12){
      const a=axes(40,531,0,1,0,1.3,[0,.25,.5,.75,1],[0,.5,1],'未归一化权重密度 w · 位置 z / D')
      a.curve(model.density,sea,3.2)
      a.curve(model.first,fire,2,'5 4')
      stat='Q = '+fmt(model.Q,5)+'　·　Q₁ = '+fmt(model.Q1,5)+'　·　相对低估 '+fmt(model.error*100,4)+'%'
    }else{
      const low=Math.min(-.5,...model.tracks.flat()),high=Math.max(2.5,...model.tracks.flat())
      const {X,Y}=axes(40,530,0,1,low,high,[0,.25,.5,.75,1],[0,1,2],'高度 z / σ　·　沿链位置 s / N')
      for(const w of model.tracks)path(w.map((x,j)=>[X(j/96),Y(x)]),Math.min(...w)<=0?fire:sea,1,'','none',.38)
      line(40,Y(0),530,Y(0),ink,2.8)
      for(const x of [0,1])circle(X(x),Y(v),5,ink)
      stat='采样点均过关 '+model.survivors+'/60　·　连续模型 Q = '+fmt(model.prob,3)+'　·　ΔF / kBT = '+fmt(model.cost)
    }
    return '<svg viewBox="0 0 560 190" aria-hidden="true">'+s+'</svg><output aria-live="polite">'+stat+'</output>'
  }
  // Export the same teaching data used in each eigenfunction experiment.
  function csv(i,v){
    const m=compute(i,v)
    const rows=i===11
      ? [['u','height','modes','fit','residual'],...m.data.map((h,j)=>{
          const u=(j+1)/4
          return [u,h,v,m.fit(u),h-m.fit(u)]
        })]
      : [['a','u','w_31_odd','w_first','Q_31_odd','Q_first'],...Array.from({length:101},(_,j)=>{
          const u=j/100
          return [v,u,m.density(u),m.first(u),m.Q,m.Q1]
        })]
    return rows.map(row=>row.map(x=>typeof x==='number'?Number(x.toFixed(12)):x).join(',')).join('\r\n')
  }
  return {controls,compute,draw,csv}
})()
if(typeof module!=='undefined')module.exports=mathLabs
