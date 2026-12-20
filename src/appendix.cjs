const labs=require('./labs.js')

// Each pair connects one mathematical tool to two physical problems.
module.exports=({read,md,equation,start})=>{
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
 const chapter=id=>id.startsWith('math')?'M'+id.slice(4).replace('-','.'):(id.includes('-')?'推导 '+id.slice(2).replace('-','.'):'第 '+id.slice(2)+' 讲')
 const route=(prev,next)=>'<div class="pager screen">'+link(prev[0],'←　'+prev[1])+link(next[0],next[1]+'　→')+'</div>'
 const page=(id,content,prev,next)=>'<section class="page addition" id="'+id+'"><div class="inner">'+content+route(prev,next)+'</div></section>'
 let n=start
 const sheet=(id,cls,tag,english,title,body)=>
  '<article class="sheet '+cls+'"'+(id?' id="'+id+'"':'')+'><div class="body"><div class="meta"><em>'+tag+'</em><span>'+english+'</span></div><h2>'+title+'</h2>'+body+
  '</div><footer>'+link('paper','↑　全书目录')+'　 /　'+link('toolbox','数学工具箱')+'　 /　'+link('quick','公式和概念速查')+'<b>'+(++n)+'</b></footer></article>'
 const names=[['ch16','第 16 讲'],['toolbox','数学工具箱'],...tools.map(({fields},j)=>['math'+(j+1),fields[0]]),['quick','公式和概念速查'],['top','全书目录']]
 const menu='<small>附录　学习与查阅</small>'+names.slice(1,-1).map(([id,name],j)=>link(id,'<b>'+(j===0?'M':j<=tools.length?'M'+j:'R')+'</b>'+name)).join('')
 const jumps={}
 let hub='<p>拿一根两端固定的链，先问中间的珠子最可能在哪儿，再问整条链有多大机会避开一堵墙。两个问题的差别只在于要观察一个点，还是检查沿途的每个点。</p>'+
 '<div class="guide"><b>第一次读</b>　先做 M1 的配方，再读 M3 的接头。接着比较 M4 的平均路径和 M5 中一条条弯曲的路径。想读懂散射曲线，可以从 M2 开始。</div>'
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
 let main=page('toolbox',sheet('','hub','附录 M　/　五种方法 · 十个实验','Mathematical Toolbox','数学工具箱',hub),names[0],names[2])
 const render=(l,i)=>{
  if(l.startsWith('@ ')){
   const [label,min,max,step,v]=labs.controls[i-1]
   return '<figure data-lab="'+i+'"><div class="diagram">'+labs.draw(i,v)+'</div><div class="control"><label for="lab'+i+'">'+label+'　<b>'+v+'</b></label><input id="lab'+i+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"><button>'+(i===10?'换一批路径':'复位')+'</button></div><figcaption>'+md(l.slice(2))+'</figcaption></figure>'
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
   const back='<div class="connections">'+link(target,'联系正文 · '+chapter(target))+'　'+link(j?'toolbox':id+'-2',j?'返回工具箱 ↑':'下一个实验 ↓')+'</div>'
   return sheet(j?id+'-2':'','lesson',tag,en,q,lines.map(l=>render(l,2*i+j+1)).join('')+back)
  }).join('')
  main+=page(id,sheets,names[i+1],names[i+3])
 })
 const filter='<div class="screen lookup"><h2>公式和概念速查</h2><label for="filter">按概念、符号或英文关键词筛选</label><input id="filter" type="search" placeholder="例如　回转半径、Rg、Flory" autocomplete="off"><div id="matches" role="status"></div><div class="refnav">'+refs.map(({fields:[t]},i)=>link('ref'+(i+1),t)).join('')+'</div></div>'
 const sections=refs.map(({fields:[t],intro,items},i)=>{
  const cards=items.map(({fields:[title,id,keys],lines})=>
   '<div class="entry"><h3>'+title+' <span>'+id.split(',').map(dest=>link(dest,chapter(dest)+' ↗')).join('　')+'</span></h3><span hidden>'+keys+'</span>'+lines.map(l=>render(l)).join('')+'</div>').join('')
  return sheet('ref'+(i+1),'sheetRef',link('quick','公式和概念速查')+'　/　R'+(i+1),'Quick Reference',t,'<p>'+md(intro)+'</p>'+cards+'<a class="screen back" href="#quick">↑ 重新查找</a>')
 }).join('')
 main+=page('quick',filter+sections,names.at(-3),names.at(-1))
 return {menu,main,jumps}
}
