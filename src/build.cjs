const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const read=x=>fs.readFileSync(x,'utf8'),{draw,controls}=require('./figures.js')
const dir=process.env.KATEX_DIR||path.dirname(require.resolve('katex'))
const katex=require(path.resolve(dir,'katex.min.js'))
const css=read(dir+'/katex.min.css').replace(/src:url\(fonts\/([^)]*woff2)\)[^}]+/g,(_,font)=>'src:url(data:font/woff2;base64,'+fs.readFileSync(dir+'/fonts/'+font).toString('base64')+') format("woff2")')
const math=(tex,displayMode=false)=>katex.renderToString(tex,{displayMode,throwOnError:true})
const md=s=>s.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\$([^$]+?)\$/g,(_,tex)=>math(tex))
function equation(t){
 let rows=t.split(/,\\q(?:q)?uad\s*/)
 if(t.startsWith('\\frac{\\langle R^2'))rows=t.split(/(?=\\xrightarrow)/)
 if(t.startsWith('\\langle R^2\\rangle=2\\int'))rows=t.split(/(?==2L)/)
 if(t.startsWith('(1-q)S='))rows=t.split(/(?==Nq-\\frac)/)
 if(t.startsWith('R_g^2='))rows=t.split(/(?==\\frac{1}{2M)/)
 if(t.startsWith('\\langle R_g^2\\rangle=\\frac{b^2}{M'))rows=t.split(/(?==\\frac{b\^2}\(M)/)
 if(t.startsWith('\\frac S2='))rows=t.split(/(?==\\frac{N\(N\+1\)})/)
 if(t.startsWith('\\overline{|u-v|}'))rows=t.split(/(?==\\frac1{N\^2})/)
 if(t.startsWith('\\langle|\\mathbf r_j-'))rows=t.split(/(?==\(j-i\))/)
 if(t.startsWith('r_c^2='))rows=t.split(/(?==\\frac1{M\^2}\\sum)/)
 if(t.startsWith('g(\\phi)'))rows=t.split(/(?=\+\\chi)/)
 if(t.startsWith('F(\\mathbf R)'))rows=t.split(/(?==\\frac{3k_BT)/)
 if(t.startsWith('\\frac{B(2s)'))rows=t.split(/(?=\\propto)/)
 if(t.startsWith('\\int_0^L(L-s)')||t.startsWith('\\Pi=-'))rows=t.split(/(?==\[|=-f-V)/)
 return '<div class="eq">'+(rows.length===1?math(t,true):'<div class="wide">'+math(t,true)+'</div><div class="narrow">'+rows.map(u=>math(u,true)).join('')+'</div>')+'</div>'
}
const num=i=>('0'+i).slice(-2)
const [head,...chapters]=read('讲义.md').trim().split(/\n## /)
const {ids,noteId}=require('./outline.cjs')
const parts=['理想链模型','尺寸、散射与外力','溶剂与非理想链','浓度与拓扑','混合与相变']
const group=i=>i<=4?0:i<=8?1:i<=11?2:i<=14?3:4
const names=chapters.map(ch=>ch.split('\n')[1].slice(1).split(' | ')[0])
const {illustrate}=require('./plots.cjs')
const notes = read('推导.md').trim().split(/\n## /).slice(1).map(chunk=>{
 const [header,...lines] = chunk.trim().split('\n').filter(Boolean)
 const [chapter,title,ref] = header.split(' | ')
 if (!ref || !chapters[+chapter-1]) throw Error('Invalid note: '+header)
 return {chapter:+chapter,title,ref,lines}
})
const atlas=require('./atlas.cjs')(read('图谱.md'))
let pageNo=3
const indexRows=['','']
const pageFooter = (i,number,id=ids[i]) =>
 '<footer><a href="#paper">↑　全书目录</a>　 /　<a href="#'+(i<=8?'steps':'steps2')+'">推导索引</a>　 /　'+names[i-1]+atlas.badge(id)+'<b>'+number+'</b></footer>'
function noteBody(lines) {
 return lines.map(l=>{
  if(l.startsWith('### '))return '<h3>'+md(l.slice(4))+'</h3>'
  if(l.startsWith('> '))return '<blockquote>'+md(l.slice(2))+'</blockquote>'
  if(l.startsWith('$$'))return equation(l.slice(2,-2))
  return '<p>'+md(l)+'</p>'
 }).join('')
}
function renderNotes(i) {
 const items=notes.filter(n=>n.chapter===i)
 if(!items.length)throw Error('Missing notes: '+i)
 let links='',articles=''
 for(const [j,{title,ref,lines}] of items.entries()){
  const id=noteId(i,j+1),label=num(i)+'.'+(j+1)
  ++pageNo
  const head='<b>'+label+'</b> '+title
  links+='<a href="#'+id+'">'+head+'</a>'
  const eq=ref.split(' · ').find(s=>s.startsWith('式 '))||'教学延伸'
  indexRows[i<=8?0:1]+='<a href="#'+id+'">'+head+'<small>'+eq+'</small><span>'+pageNo+'</span></a>'
  // Keep the introductory argument and its displayed equations together.
  const split=lines.findIndex(l=>l.startsWith('<!-- 续页 | '))
  const text=noteBody(split<0?lines:lines.slice(0,split))
  let cut=text.indexOf('<h3>',text.indexOf('<h3>')+4)
  if(cut<0)cut=text.indexOf('<blockquote>')
  if(cut<0)cut=text.length
  const enriched=text.slice(0,cut)+atlas.inline(id)+text.slice(cut)
  articles+='<article class="sheet dive" id="'+id+'"><div class="body">'+
    '<div class="meta"><em>逐步推导　'+label+'</em><span>'+ref+'</span></div>'+
    '<h2>'+title+'</h2>'+enriched+illustrate(id)+'</div>'+pageFooter(i,pageNo,id)+
    (split<0?'<a class="back screen" href="#'+ids[i]+'">↑ 返回第 '+num(i)+' 讲</a>':
     '<a class="back screen" href="#'+id+'-cont">继续推导 ↓</a>')+'</article>'
  if(split>=0){
   const subtitle=lines[split].slice('<!-- 续页 | '.length,-4)
   articles+='<article class="sheet dive continuation" id="'+id+'-cont"><div class="body">'+
     '<div class="meta"><em>逐步推导　'+label+'（续）</em><span>'+ref+'</span></div>'+
     '<h2>'+subtitle+'</h2>'+noteBody(lines.slice(split+1))+'</div>'+pageFooter(i,++pageNo,id)+
     '<a class="back screen" href="#'+id+'">↑ 回到推导开头</a></article>'
  }
 }
 return {links:'<div class="subnav screen"><b>本讲推导</b>'+links+'</div>',articles}
}


let menu='',toc='',main=''
chapters.forEach((ch,j)=>{
 const i=j+1,[title,info,...lines]=ch.trim().split('\n').filter(Boolean)
 const [name,ref]=info.slice(1,-1).split(' | '),link='<a href="#'+ids[i]+'"><b>'+num(i)+'</b>'+name+'</a>'
 if([1,5,9,12,15].includes(i))menu+='<small>'+['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'][group(i)]+'　'+parts[group(i)]+'</small>'
 menu+=link
 toc+=link.replace(name+'</a>',(i<=4?name+' · '+['独立步','固定键角','有效键与弹簧','持续长度'][j]:title)+'</a>')
 const overview=++pageNo
 const more=renderNotes(i)
 let out='<section class="page" id="'+ids[i]+'"><div class="inner"><article class="sheet base"><div class="body"><div class="meta"><em>'+num(i)+'　'+name+'</em><span>'+ref+'</span></div><h2>'+title+'</h2>'
 lines.forEach(l=>{
  if(l.startsWith('### '))out+='<h3>'+md(l.slice(4))+'</h3>'
  else if(l.startsWith('<!--')){
   const fig=Number(l.match(/fig:(\d+)/)[1])
   let [lab,min,max,step,v]=controls[fig]
   out+='<figure data-i="'+fig+'"><div class="diagram">'+draw(fig,v)+'</div><div class="control"><label for="slider'+i+'">'+lab+'　<b>'+v+'</b></label><input id="slider'+i+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'">'+([1,5].includes(fig)?'<button>'+(i===1?'换个构象':'切换纵轴')+'</button>':'')+'</div>'
  }else if(l.startsWith('**参考'))out+='<details><summary>查看答案</summary><div>'+md(l.slice(8))+'</div></details></aside>'
  else if(l.startsWith('**想'))out+='<aside>'+md(l)
  else if(l.startsWith('*'))out+='<figcaption>'+md(l.slice(1,-1))+'</figcaption></figure>'
  else if(l.startsWith('>'))out+='<blockquote>'+md(l.slice(2))+'</blockquote>'
  else if(l.startsWith('$$'))out+=equation(l.slice(2,-2))
  else out+='<p>'+md(l)+'</p>'
 })
 out=out.replace('</figure>',()=>'</figure>'+atlas.inline(ids[i]))
 out=out.replace('</h2>','</h2>'+more.links)
 out+='</div>'+pageFooter(i,overview)+'</article>'+more.articles
 const prev=i===1?'#top':'#'+ids[i-1]
 const next=i===chapters.length?'#toolbox':'#'+ids[i+1]
 out+='<div class="pager screen"><a href="'+prev+'">←　'+(names[j-1]||'全书目录')+'</a><a href="'+next+'">'+(names[j+1]||'数学工具箱')+'　→</a></div>'
 main+=out+'</div></section>'
})
const extra=require('./appendix.cjs')({read,md,equation,atlas,start:pageNo})
for(const [id,links] of Object.entries(extra.jumps)){
 const anchor='id="'+id+'"><div class="body">'
 const end=main.indexOf('</h2>',main.indexOf(anchor))+5
 main=main.slice(0,end)+'<div class="mathJump screen">'+links+'</div>'+main.slice(end)
}
menu+=extra.menu+atlas.menu+extra.lectureMenu
main+=extra.main+atlas.main+extra.lectureMain
const source=head.trim().split('\n').pop().replace(/\[([^\]]+)\]\(([^)]+)\)/,'<a href="$2">$1</a>').replace('所附论文','原文')
let art='<svg viewBox="0 0 680 198" aria-label="等长的三条链，每条都由同样的 120 步组成，端点位置各不相同">'
for(let [i,seed] of [11,31,156].entries()){
 let random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 let x=0,y=0,pts=[[0,0]]
 for(let j=0;j<120;j++){let a=random()*Math.PI*2;x+=Math.cos(a);y+=Math.sin(a);pts.push([x,y])}
 let bounds=j=>{let a=pts.map(p=>p[j]),max=Math.max(...a),min=Math.min(...a);return [(max+min)/2,max-min]}
 let [cx,w]=bounds(0),[cy,h]=bounds(1),k=Math.min(175/w,146/h)
 let a=pts.map(([x,y])=>[(110+i*230+(x-cx)*k).toFixed(1),(87+(y-cy)*k).toFixed(1)])
 art+='<path d="M'+a.join('L')+'" fill="none" stroke="#007871" stroke-width="2.3" stroke-linejoin="round"/><path d="M'+a[0]+'L'+a.at(-1)+'" stroke="#bc4d24" stroke-width="2" stroke-dasharray="4 3"/>'
 for(let p of [a[0],a.at(-1)])art+='<circle cx="'+p[0]+'" cy="'+p[1]+'" fill="#bc4d24" r="4"/>'
 art+='<text x="'+(110+i*230)+'" y="188" font-size="14" text-anchor="middle" fill="#193c54">R / b = '+Math.hypot(x,y).toFixed(1)+'</text>'
}
art+='</svg>'
const repo='https://github.com/ShiqianTan/PolymerConformationPhysicsSimplified'
const credit='<a href="'+repo+'">ShiqianTan</a>　·　正文与原创插图 <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>　·　代码 <a href="'+repo+'/blob/main/LICENSE.md">MIT</a>'
let printCover='<section class="page cover paper" id="paper"><div class="inner"><div class="meta"><em>高分子物理　 /　构象篇</em><span>POLYMER CONFORMATION</span></div><h1>一条链有多大<span>？</span></h1><h4>从随机步行到相分离，跟着 17 个问题重推关键公式</h4><div class="hero">'+art+'</div><p class="intro">同样是 120 步，为什么两端可以隔得这么远，也可以靠得这么近？图中是三次平面随机步行，各自缩放以显示细节。后面用三维模型，先从一条没有相互作用的链讲起。</p><div class="guide"><b>读法</b>　每讲先看图、猜结果，做完自测再读逐步推导。<a href="#steps">查找推导与原文式号 →</a><br><b>记号</b>　⟨　⟩ 表示构象平均，≈ 表示近似，≃ 省略数值系数，∝ 表示正比。<br><b>入门</b>　从 01–04 的四种链模型读起，再看 07 拉伸和 08 限域。用到向量、概率和一元微积分。<br><b>附录</b>　<a href="#toolbox">数学工具箱 · 80</a>　　 <a href="#quick">公式和概念速查 · 93</a>　　 <a href="#advanced">进阶专题 · 99</a>　　 <a href="#space">构象图谱 · 120</a>　 <a href="#lecture4">Lecture 4 · '+(atlas.lastPage+1)+'</a></div><div class="toc">'+toc+'</div><div class="cite">'+source+'<br>'+credit+'</div></div></section>'
const stepLinks=rows=>'<div class="steps">'+rows+'</div>'
const index=stepLinks(indexRows.join(''))
for(const [j,rows] of indexRows.entries()){
 const other=j?'<a href="#steps">← 第 01–08 讲</a>':'<a href="#steps2">第 09–17 讲 →</a>'
 printCover+='<div id="'+(j?'steps2':'steps')+'" class="page paper noteIndex">'+
   '<div class="meta"><em>逐步推导索引　/　'+(j+1)+' / 2</em>'+other+'</div>'+
   '<h2>'+(j?'溶剂、拓扑与相变　09–17':'链模型、测量与外力　01–08')+'</h2>'+
   '<p>点击标题跳转。右侧列出原文式号和本书页码。教学延伸给出补充模型或算例。</p>'+
   stepLinks(rows)+'<footer><a href="#paper">↑　全书目录</a>　 /　'+other+'<b>'+(j+2)+'</b></footer></div>'
}
const js=read('figures.js').split('module.exports')[0]+'\n'+read('labs.js')+'\n'+read('advanced.js')+'\n'+['lecture4.js','spatial.js','visual-math.js','camera.js','ui.js'].map(read).join('\n')
const content={
  repo,menu,source,credit,toc,main,printCover,js,index,count:notes.length,
  route:[1,2,3,4].map(i=>'<a href="#'+ids[i]+'">'+num(i)+' '+names[i-1]+'</a>').join(' → '),
  licenses:read('../LICENSE.md')+'\nKaTeX '+katex.version+'\n'+read('KaTeX-LICENSE.txt'),
  css:css+'\n'+read('style.css')+'\n'+read('reader.css')+'\n'+read('appendix.css')+'\n'+read('advanced.css')+'\n'+read('atlas.css')
}
const html=read('reader.html').replace(/{{(\w+)}}/g,(_,key)=>content[key])
fs.mkdirSync('../docs',{recursive:true})
for(const target of ['../docs/index.html','../index.html'])fs.writeFileSync(target,html)

