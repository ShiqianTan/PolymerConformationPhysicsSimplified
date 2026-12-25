const lecture4=require('./lecture4.js'),advanced=require('./advanced.js'),concept=require('./concepts.cjs')

// Each pair connects one mathematical tool to two physical problems.
module.exports=({read,md,equation,atlas,start})=>{
 const groups=file=>read(file+'.md').trim().split(/\n## /).slice(1).map(chunk=>{
  const [heading,...items]=chunk.trim().split(/\n### /)
  const [title,intro]=heading.trim().split('\n')
  return {fields:title.split(' | '),intro,items:items.map(item=>{
   const [name,...lines]=item.trim().split('\n').filter(Boolean)
   return {fields:name.split(' | '),lines}
  })}
 })
 const tools=groups('数学工具箱'),refs=groups('公式速查')
 const link=(id,title)=>'<a href="#'+id+'">'+title+'</a>'
 const {heading:chapter}=require('./outline.cjs')
 const route=(prev,next)=>'<div class="pager screen">'+link(prev[0],'←　'+prev[1])+link(next[0],next[1]+'　→')+'</div>'
 const page=(id,content,prev,next)=>'<section class="page addition" id="'+id+'"><div class="inner">'+content+route(prev,next)+'</div></section>'
 let n=start
 const sheet=(id,cls,tag,english,title,body,dest=id)=>
  '<article class="sheet '+cls+'"'+(id?' id="'+id+'"':'')+'><div class="body"><div class="meta"><em>'+tag+'</em><span>'+english+'</span></div><h2>'+title+'</h2>'+body+
  '</div><footer>'+link('paper','↑　全书目录')+'　 /　'+link('toolbox','数学工具箱')+'　 /　'+link('quick','公式和概念速查')+atlas.badge(dest)+'<b>'+(++n)+'</b></footer></article>'
 const names=[['ch16','第 17 讲'],['toolbox','数学工具箱'],...tools.map(({fields},j)=>['math'+(j+1),fields[0]]),['quick','公式和概念速查'],['top','全书目录']]
 let menu='<small>附录　学习与查阅</small>'+names.slice(1,-1).map(([id,name],j)=>link(id,'<b>'+(j===0?'M':j<=tools.length?'M'+j:'R')+'</b>'+name)).join('')
 const jumps={}
 let hub='<p>固定两端后，接头会在哪里？整条链能避开墙壁吗？从一个具体问题开始。</p>'+
 '<div class="guide"><b>第一次读</b>　M1 和 M3 算接头分布，M2 解释散射。比较 M4 的最低模式、M5 的路径和 M6 的本征函数展开，就能看清墙壁的影响。</div>'
 tools.forEach(({fields:[name,en,...targets],items},i)=>{
  const id='math'+(i+1)
  hub+='<div class="topic"><h3>'+link(id,'M'+(i+1)+'　'+name)+' <small>'+en+'</small></h3>'
  items.forEach(({fields:[question]},j)=>{
   const dest=id+(j?'-2':''),title='M'+(i+1)+'.'+(j+1)
   hub+=link(dest,'<span>'+title+'</span> '+question+'<small class="paper">'+(start+2+i*2+j)+'</small>')
   jumps[targets[j]]=(jumps[targets[j]]||'')+link(dest,title+'　'+name+' · '+question)
  })
  hub+='</div>'
 })
 hub+='<p>记号看不熟时，打开'+link('quick','公式和概念速查')+'。每条都附有适用条件和推导入口。</p>'
 hub+='<div class="groupIndex">'+refs.map(({fields:[title]},i)=>link('ref'+(i+1),'R'+(i+1)+'　'+title+'<small class="paper">'+(start+2+2*tools.length+i)+'</small>')).join('')+'</div>'
 let main=page('toolbox',sheet('','hub','附录 M　/　六种方法 · 十二个实验','Mathematical Toolbox','数学工具箱',hub),names[0],names[2])
 const render=(l,i,key='lab')=>{
  if(l.startsWith('@ ')){
   const labs=key==='deep'?advanced:key==='lecture'?lecture4:require('./labs.js')
   const [label,min,max,step,v]=labs.controls[i-1]
   const sliderId=key==='lecture'?'l4-control-'+i:key+i
   return '<figure data-'+key+'="'+i+'"><div class="diagram">'+labs.draw(i,v)+'</div><div class="control"><label for="'+sliderId+'">'+label+'　<b>'+v+'</b></label><input id="'+sliderId+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"><button>'+(key==='lab'&&i===10?'换一批路径':'复位')+'</button></div><figcaption>'+md(l.slice(2))+'</figcaption></figure>'
  }
  if(l.startsWith('? ')){
   const [q,a]=l.slice(2).split(' | ')
   return '<aside><strong>自测</strong>'+md(q)+'<details class="exercise"><summary>查看答案</summary><div>'+md(a)+'</div></details></aside>'
  }
  if(l.startsWith('#### '))return '<h3>'+md(l.slice(5))+'</h3>'
  if(l.startsWith('> '))return '<blockquote>'+md(l.slice(2))+'</blockquote>'
  if(l.startsWith('$$'))return equation(l.slice(2,-2))
  return '<p>'+md(l)+'</p>'
 }
 tools.forEach(({fields:[name,en,...targets],items},i)=>{
  const id=names[i+2][0]
  const sheets=items.map(({fields:[q],lines},j)=>{
   const target=targets[j]
   const tag=link('toolbox','数学工具箱')+'　/　M'+(i+1)+'.'+(j+1)+'　'+name
   const download=id==='math6'?'<a class="screen csv" download="m6-'+(j+1)+'.csv">下载当前示例数据 CSV ↓</a>':''
   const back='<div class="connections">'+download+link(target,'联系正文 · '+chapter(target))+'　'+link(j?'toolbox':id+'-2',j?'返回工具箱 ↑':'下一个实验 ↓')+'</div>'
   return sheet(j?id+'-2':'','lesson',tag,en,q,lines.map(l=>render(l,2*i+j+1)).join('')+(id==='math5'&&j?atlas.inline('math5-2'):'')+back)
  }).join('')
  main+=page(id,sheets,names[i+1],names[i+3])
 })
 const filter='<div class="screen lookup"><h2>公式和概念速查</h2><label for="filter">按概念、符号或英文关键词筛选</label><input id="filter" type="search" placeholder="例如　回转半径、Rg、Flory" autocomplete="off"><div id="matches" role="status"></div><div class="refnav">'+refs.map(({fields:[t]},i)=>link('ref'+(i+1),t)).join('')+'</div></div>'
 const sections=refs.map(({fields:[t],intro,items},i)=>{
  const cards=items.map(({fields:[title,id,keys],lines},j)=>
   '<div class="entry"><h3>'+title+' <span>'+id.split(',').map(dest=>link(dest,chapter(dest)+' ↗')).join('　')+'</span></h3>'+concept(i*5+j+1)+'<span hidden>'+keys+'</span>'+lines.map(l=>render(l)).join('')+'</div>').join('')
  return sheet('ref'+(i+1),'sheetRef',link('quick','公式和概念速查')+'　/　R'+(i+1),'Quick Reference',t,'<p>'+md(intro)+'</p>'+cards+'<a class="screen back" href="#quick">↑ 重新查找</a>')
 }).join('')
 main+=page('quick',filter+sections,names.at(-3),['advanced','进阶专题'])
 const topics=read('进阶专题.md').trim().split(/\n## /).slice(1).map((chunk,j)=>{
  const [header,...lines]=chunk.trim().split('\n').filter(Boolean)
  const [title,short,ref,tool,chapter]=header.split(' | ')
  return {title,short,ref,tool,chapter,lines,id:'adv'+(j+1),code:'A'+String(j+1).padStart(2,'0')}
 })
 const indexId=['advanced','进阶专题']
 const indexStart=n+1
 let contents='<p>每节从一个物理问题出发。先拖动图中的参数，再沿着式子推导。遇到不熟悉的运算，可以跟随页末的链接回到数学工具箱。</p>'
 const parts={0:'从一条链到空间分布',4:'排斥与尺度变化',8:'有限作用距离和熔体',12:'共混物与环',15:'溶解度与相变',18:'计算实例 · 两次接触'}
 menu+='<small>进阶　原文选读</small>'+link('advanced','<b>A</b>进阶专题索引')
 const entries=topics.map(({title,short,ref,id,code},i)=>{
  if(parts[i])contents+='<h3>'+parts[i]+'</h3>'
  contents+=link(id,'<b>'+code+'</b><span>'+title+'</span><small>式 '+ref+'</small><em class="paper">'+(indexStart+i+1)+'</em>')
  menu+=link(id,'<b>'+code+'</b> '+short)
  return [id,short]
 })
 const kp='<a href="https://arxiv.org/abs/1705.06483">Kompaniets &amp; Panzer (2017)</a>'
 contents+='<p class="cite">式号沿用 Wang 综述。A08 的场论输入见 '+kp+'，采用该文的耦合约定。图中的教学算例均由模型生成。</p>'
 main+=page('advanced',sheet('','advIndex','进阶专题　/　阅读路线','Advanced Topics','进阶专题',contents),names.at(-2),entries[0])
 topics.forEach(({title,ref,tool,chapter:ch,id,code,lines},j)=>{
  const k=Number(tool[4])-1
  const mathLabel=chapter(tool)+'　'+tools[k].fields[0]
  const back='<div class="connections">'+link(tool,mathLabel)+link(ch,chapter(ch))+link('advanced','进阶索引 ↑')+'</div>'
  const body=lines.map(l=>render(l.replace(/^### /,'#### '),j+1,'deep')).join('').replace('Kompaniets 与 Panzer',kp)+atlas.inline(id)+back
  const tag=link('advanced','进阶专题')+'　/　'+code
  main+=page(id,sheet('','lesson deep',tag,'原文式 '+ref,title,body,id),entries[j-1]||indexId,entries[j+1]||['space','构象与物理图谱'])
  jumps[ch]=(jumps[ch]||'')+link(id,code+'　'+title)
  const target='id="'+tool+'"'
  const offset=main.indexOf('class="connections"',main.indexOf(target))
  if(offset<0||main.indexOf(target)<0)throw Error('Missing toolbox link: '+tool)
  const anchor=main.indexOf('</div>',offset)
  main=main.slice(0,anchor)+link(id,'应用 · '+code)+main.slice(anchor)
 })

 // Lecture numbering is independent of the book's chapter IDs.
 const lecture=read('课堂专题.md').trim().split(/\n## /).slice(1).map(chunk=>{
  const [header,...lines]=chunk.trim().split('\n').filter(Boolean)
  const [slug,short,title,en,target]=header.split(' | ')
  const refs=lines.filter(l=>l.startsWith('! ')).map(l=>{
   const [label,url]=l.slice(2).split(' | ')
   return '<a href="'+url+'">'+label+' ↗</a>'
  })
  return {id:'l4-'+slug,short,title,en,target,refs,lines:lines.filter(l=>!l.startsWith('! '))}
 })
 const lectureMenu='<small>课堂专题</small>'+link('lecture4','<b>L4</b>真实链与聚电解质')
 const guide='<div class="screen"><h2>Lecture 4 · 从排除体积到聚电解质</h2>'+
  '<p>先用缝宽、拉力和散射波矢量出子链的尺寸，再看电荷与盐怎样改变这把尺。每节都可以调节一个参数，做完自测后再展开答案。</p>'+
  '<div class="groupIndex">'+lecture.map(({id,short},j)=>link(id,String(j+1).padStart(2,'0')+'　'+short)).join('')+'</div></div>'
 n=atlas.lastPage
 const lessons=lecture.map(({id,short,title,en,target,refs,lines},j)=>{
  const tag=link('lecture4','Lecture 4')+'　/　'+String(j+1).padStart(2,'0')+'　'+short
  const body=lines.map(l=>render(l.replace(/^### /,'#### '),j+1,'lecture')).join('')+
   '<p class="cite">延伸阅读　'+refs.join('　')+'</p>'+
   '<div class="connections">'+link(target,'联系正文 · '+chapter(target))+
   (j+1<lecture.length?link(lecture[j+1].id,'下一节 · '+lecture[j+1].short+' ↓'):link('lecture4','返回专题 ↑'))+'</div>'
  jumps[target]=(jumps[target]||'')+link(id,'Lecture 4　'+short)
  return sheet(id,'lesson',tag,en,title,body)
 }).join('')
 const lectureMain=page('lecture4',guide+lessons,['space','构象与物理图谱'],['top','返回首页'])
 return {menu,main,jumps,lectureMenu,lectureMain}
}
