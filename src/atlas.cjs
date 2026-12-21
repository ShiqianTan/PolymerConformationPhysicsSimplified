// An experiment can be explored in context and on its own shareable plate.
const spatial=require('./spatial.js'),math=require('./visual-math.js')
const link=(id,label)=>'<a href="#'+id+'">'+label+'</a>'
const pad=n=>String(n).padStart(2,'0')
const heading=id=>id.startsWith('adv')?'A'+pad(id.slice(3)):id.startsWith('math')?'M'+id.slice(4).replace('-','.'):id.includes('-')?'推导 '+id.slice(2).replace('-','.'):'第 '+id.slice(2)+' 讲'
function catalog(src){
 return src.trim().split(/\n## /).slice(1).map((chunk,i)=>{
  const [header,caption,scope]=chunk.trim().split('\n')
  const [id,kind,title,parameter,range,places]=header.split(' | ')
  const [lo,hi,step,v]=range.split(' ').map(Number)
  const code='S'+pad(i+1)
  return {id,kind,title,parameter,lo,hi,step,v,caption,scope,places:places.split(' '),code,anchor:code.toLowerCase(),page:114+Math.floor(i/2)}
 })
}
module.exports=function atlas(src){
 const items=catalog(src),mapping=new Map()
 for(const item of items)for(const dest of item.places){
  if(mapping.has(dest))throw Error('Duplicated placement '+dest)
  mapping.set(dest,item)
 }
 function instrument(item,here){
  const {id,anchor,code,title,parameter,kind,lo,hi,step,caption,scope,places}=item
  const dimension=kind==='3D',inBook=!!here
  const examples={'ch2-1':0,'ch2-2':30,'ch3-1':.45,'ch4-1':12,'ch5-1':2,'ch6-1':.2,
   'ch7-1':6,'ch8-1':1,'ch10-1':1.6,'ch12-2':32,'ch13-1':30,'ch14-1':2,'ch14-2':2.8,
   'ch15-1':8,'ch16-1':1,adv10:20,adv12:35,adv17:2,adv18:4,adv20:20}
  const v=examples[here]??item.v
  const initial=(dimension?spatial:math).model(id,v)
  const sample=dimension&&!['drop','links','compact','bend','states'].includes(id)
  const body=dimension?
   '<canvas tabindex="0" role="img" aria-label="'+title+'。拖动旋转，方向键转动，加减键缩放，Home 恢复视角。"></canvas>':
   '<div class="miniGraph" role="img" aria-label="'+title+'">'+initial.svg+'</div>'
  const links=inBook?link(anchor,'在图谱中打开 ↗'):places.map(dest=>link(dest,heading(dest))).join('　')
  const button=(key,name,symbol)=>'<button data-key="'+key+'" aria-label="'+name+'" title="'+name+'">'+symbol+'</button>'
  const camera=dimension?'<div class="camera screen">'+button('ArrowLeft','向左转','↶')+button('ArrowRight','向右转','↷')+button('-','缩小','−')+button('+','放大','＋')+(id==='walk'?button('End','沿末端向量观察','沿 R 看'):'')+button('Home','恢复视角','初始视角')+'<button class="layers" aria-pressed="true">辅助线</button></div>':''
  return '<div class="instrument'+(inBook?' screen':'')+'" data-model="'+id+'"'+(inBook?'':' id="'+anchor+'"')+'>'+
   '<div class="instHead"><span>'+code+'　'+(dimension?'三维':'读图')+'</span><strong>'+title+'</strong></div>'+
   '<div class="instGrid"><div class="viewport">'+body+camera+'</div><div class="instPanel">'+
   '<label>'+parameter+' <b class="meter">'+(initial.setting??v)+'</b><input type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+v+'"></label>'+
   '<div class="readings" aria-live="polite">'+initial.stats.map(([l,t])=>'<div><span>'+l+'</span><b>'+t+'</b></div>').join('')+'</div>'+
   '<div class="screen instCommands">'+(sample?'<button class="sample">换个样本</button>':'')+'<button class="startOver">复位</button></div>'+
   (dimension?'<div class="screen help3">拖动旋转 · 按标尺比较长度</div>':'')+'</div></div>'+
   '<div class="instText">'+caption+'</div><div class="instScope"><b>模型</b>　'+scope+'</div>'+
   '<div class="instLinks">'+links+'</div></div>'
 }
 function inline(id){
  const item=mapping.get(id)
  if(!item)throw Error('No illustration for '+id)
  return instrument(item,id)
 }
 function badge(id){
  const item=mapping.get(id)
  return item?'　 /　'+link(item.anchor,'图 '+item.code+' · '+item.page):''
 }
 const intro='<div class="screen spaceIndex"><h2>构象与物理图谱</h2><p>先转动视角，再改变物理参数。转动只会改变投影。球和连杆的粗细用于辨识，链的几何量按节点中心计算。图像会自动适应窗口，跨图比较请看标尺。标注圈给出空间点的投影位置，虚线引线提示该点可能被遮挡。</p>'+
  '<div class="guide">青色链段在空间中可以前后错开。试试从不同方向看'+link('s20','两个环')+'，或对照'+link('s02','距离质心的远近')+'和'+link('s03','三个方向的展宽')+'。<br>手机可在图中拖动，键盘聚焦图像后用方向键旋转，按加减键缩放。</div>'+
  '<div class="spaceList">'+items.map(t=>link(t.anchor,'<b>'+t.code+'</b> '+t.title)).join('')+'</div></div>'
 let pages=''
 for(let i=0;i<items.length;i+=2){
  const pair=items.slice(i,i+2)
  const title=['自由链与质心','形状与支化','球壳与局部密度','方向记忆与刚度','散射与外场','拉伸与固定端点','平板和圆管','排斥与致密填充','线团与子链','闭合与套连','模式与路径','接触与聚集','涨落与伸长','溶胀与维数','内核与界面','临界条件与功','相关长度与屏蔽','短链与标记链','拓扑与相变','测量与分布','粗粒化与受力自回避链','混合与分子个性','随机游走与共享步数','质量分布与末端捕获','有效步长与小角拟合','离散散射与串联弹性','构象力与热团块','致密球与拉伸区间','渗透模量与有效指数','高斯环与两相分配','整数势垒与两态弛豫'][i/2]
  pages+='<article class="sheet plate" id="plate'+(i/2+1)+'"><div class="body"><div class="meta"><em>'+link('space','构象与物理图谱')+'　/　'+pad(i/2+1)+'</em><span>读数按原始坐标计算 · 插图独立缩放</span></div><h2>'+title+'</h2>'+
   pair.map(t=>instrument(t)).join('')+'</div><footer>'+link('paper','全书目录')+'　 /　'+link('quick','公式和概念速查')+'　 /　'+link('advanced','进阶专题')+'<b>'+pair[0].page+'</b></footer></article>'
 }
 return {inline,badge,menu:'<small>图谱　按图查找</small>'+link('space','<b>S</b>构象与物理图谱'),main:'<section class="page addition" id="space"><div class="inner">'+intro+pages+'<div class="pager screen">'+link('adv20','←　进阶专题')+link('top','返回首页 →')+'</div></div></section>'}
}
module.exports.catalog=catalog
