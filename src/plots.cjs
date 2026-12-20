// Quantitative illustrations in the derivation sheets. Values are dimensionless.
const teal = '#007871', orange = '#ba4b26', navy = '#193c54'
function invert(f, target, lo, hi) {
  for (let i=0; i<55; i++) {
    const mid = (lo + hi)/2
    if (f(mid) > target) hi=mid
    else lo=mid
  }
  return (lo+hi)/2
}
const phase = x => Math.abs(x-.5)<1e-7 ? 2 : Math.log((1-x)/x)/(1-2*x)
const cases = {
  'ch2-2': {
    x:['沿链位置 u',0,.25,.5,.75,1], y:['D(u) / D(0)',0,.25,.5,.75,1],
    lines:[['均方距离',u=>3*u*u-3*u+1],['全链平均',()=>.5]],
    caption:'两端的均方距离是全链平均的两倍，中央只有平均的一半。'
  },
  'ch6-3': {
    x:['无量纲力 y',0,4,8,12,16,20], y:['伸长比例 x',0,.5,1],
    lines:[['自由连接链',y=>y===0?0:1/Math.tanh(y)-1/y],
      ['蠕虫链插值',y=>invert(x=>2*x+.5/(1-x)**2-.5,y,0,1)]],
    caption:'取相同的长链等效步长。两条曲线在原点共用切线，高力下分开。'
  },
  'ch7-1': {
    x:['位置 z / D',0,.25,.5,.75,1],y:['波形',-1,0,1],
    lines:[['p = 1',x=>Math.sin(Math.PI*x)],['p = 2',x=>Math.sin(2*Math.PI*x)]],
    caption:'偶数模式在板间的正负面积相消。这里画的是波形，不是概率密度。'
  },
  'ch8-2': {
    x:['排斥参数 z',0,2,4,6,8,10], y:['溶胀倍数 α',0,.5,1,1.5,2],
    lines:[['插值的正根',z=>invert(a=>a**5-a,Math.sqrt(3)*z,1,3)],
      ['强溶胀估算',z=>(Math.sqrt(3)*z)**.2]],
    caption:'虚线把强溶胀估算外推到了小 z。实线在排斥消失时回到理想尺寸。'
  },
  'ch11-2': {
    x:['波矢 kξ',0,1,2,3,4], y:['有效排斥 / v',0,.5,1],
    lines:[['vcN = 99',q=>1-.99/(1+q*q)],['vcN = 1',q=>1-.5/(1+q*q)]],
    caption:'使用各自的屏蔽长度 ξ。长波端的有效排斥最弱，短波端逐渐接近裸值。'
  },
  'ch14-2': {
    x:['组成 φ',.1,.3,.5,.7,.9], y:['χN',2,3,4,5,6],
    lines:[['共存线',phase],['局部失稳线',x=>1/(2*x*(1-x))]],
    caption:'两条线之间为亚稳区。橙点标出文中算例，组成 0.2，χN 为 2.6。',
    point:[.2,2.6]
  }
}
function illustrate(id) {
  const c = cases[id]
  if (!c) return ''
  const [xlabel,...xt]=c.x, [ylabel,...yt]=c.y
  const X=x=>54+470*(x-xt[0])/(xt.at(-1)-xt[0])
  const Y=y=>144-92*(y-yt[0])/(yt.at(-1)-yt[0])
  let s=''
  function text(x,y,t,anchor='middle',color=navy) {
    s+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+color+'">'+t+'</text>'
  }
  function path(d,color,w=1,dashes='none'){
    s+='<path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+dashes+'" fill="none"/>'
  }
  text(16,22,ylabel,'start')
  text(542,22,xlabel,'end')
  for(const y of yt) {
    text(44,Y(y)+5,y,'end')
    path('M54 '+Y(y)+'H524',y===0?'#78938e':'#d9e4df')
  }
  path('M54 52V144H524','#78938e')
  for(const x of xt)text(X(x),164,x)
  c.lines.forEach(([name,fn],i)=>{
    const color=i?orange:teal,dash=i?'6 4':'none'
    const pts=Array.from({length:301},(_,j)=>{
      const x=xt[0]+(xt.at(-1)-xt[0])*j/300
      return X(x).toFixed(2)+','+Y(fn(x)).toFixed(2)
    })
    path('M'+pts.join('L'),color,2.4,dash)
    path('M'+(145+133*i)+' 36h26',color,2.5,dash)
    text(179+133*i,41,name,'start',color)
  })
  if(c.point)s+='<circle cx="'+X(c.point[0])+'" cy="'+Y(c.point[1])+'" r="5" fill="'+orange+'" stroke="white"/>'
  return '<div class="plot"><svg viewBox="0 0 560 170" role="img" aria-label="'+ylabel+' 与 '+xlabel+' 的关系">'+s+'</svg>'+c.caption+'</div>'
}
module.exports={illustrate,cases}
