// Public anchors and figure IDs predate the model-first reading order.
const ids = ['', 'ch1','frc','ch3','ch4','ch2', ...Array.from({length:12},(_,i)=>'ch'+(i+5))]
const moved = {
  3: ['ch3-1','ch3-5','ch4-4','ch3-2','ch3-3','ch3-4'],
  8: ['ch7-1','ch7-3','ch7-2']
}
const noteId = (i,j) => moved[i]?.[j-1] || ids[i]+'-'+j
function heading(id) {
  if(id.startsWith('adv'))return 'A'+id.slice(3).padStart(2,'0')
  if(id.startsWith('math'))return 'M'+id.slice(4).replace('-','.')
  for(const [i,row] of Object.entries(moved)){
    const j=row.indexOf(id)
    if(j>=0)return '推导 '+i+'.'+(j+1)
  }
  const [base,j]=id.split('-'),i=ids.indexOf(base)
  if(i<1)throw Error('Unknown chapter link '+id)
  return j?'推导 '+i+'.'+j:'第 '+i+' 讲'
}
module.exports={ids,noteId,heading}
