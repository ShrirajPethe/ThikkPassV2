const $=s=>document.querySelector(s)
const field=$('#entry'), canvas=$('canvas'), ctx=canvas.getContext('2d')
const modal=$('dialog'), content=$('#content')
// A malicious copy could record input. Never persist, log or transmit samples.
function paintSample(preview){
 for(const c of field.value){
   add('span',c===' '?'·':c,preview).className=/[a-z]/.test(c)?'lower':/[A-Z]/.test(c)?'upper':/\d/.test(c)?'number':'symbol'
  }
}
const paint=$('#paint')
field.onscroll=()=>{paint.scrollLeft=field.scrollLeft}
function visibility(show){
 paint.replaceChildren()
 paint.hidden=!show
 if(show) paintSample(paint)
 field.classList.toggle('painted',show)
 requestAnimationFrame(()=>{paint.scrollLeft=field.scrollLeft})
 field.type=show?'text':'password'
 $('#reveal').textContent=show?'Hide':'Show'
 $('#reveal').setAttribute('aria-pressed',String(show))
}
function update(){
 visibility(false)
 if(modal.open) modal.close()
 content.replaceChildren()
 const value=field.value, long=value.length>100
 const result=value&&!long?evaluateSample(value):null
 const s=result?.simple??0, a=result?.z.score??0, total=result?.total??0
 $('#clear').disabled=$('#reveal').disabled=!value
 $('#details').disabled=$('#colors').disabled=!result
 for(const [name,score,max] of [['simple',s,7],['advanced',a,4]]){
  $('#'+name).textContent=score
  const bar=$('#'+name+'Bar')
  bar.style.setProperty('--step',100/max+'%')
  bar.style.setProperty('--fill',Math.max(0,score/max*100)+'%')
 }
 $('#simpleLabel').textContent=!result?'Length & variety':s<=2?'Weak':s<=4?'Medium':s<=6?'Strong':'Very strong'
 $('#advancedLabel').textContent=result?['Too guessable','Very guessable','Somewhat guessable','Hard to guess','Very hard to guess'][a]:'Pattern analysis'
 $('#score').textContent=result?total.toFixed(1):'0'
 $('#status').textContent=!result?(long?'No score':'Awaiting input'):total<4?'Weak':total<7?'Moderate':total<10?'Strong':'Very strong'
 setSceneScores(result ? {simple:s,advanced:a,total} : null)
 $('#tip').textContent=long?'No score above 100 UTF-16 units.':!result?'Type to see your scores. Checks run in this tab.':result.feedback[0]||result.advice[0]||'Use a unique password for every account.'
 const t=result?.z.crack_times_display
 $('#range').textContent=t?[...new Set([t[scenarios[3][1]],t[scenarios[0][1]]])].join(' – '):'—'
}
field.oninput=update
$('#reveal').onclick=()=>visibility(field.type==='password')
$('#clear').onclick=()=>{field.value='';update();field.focus()}
window.onpagehide=()=>{field.value='';update()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){visibility(false);modal.close()}})
modal.onclose=()=>content.replaceChildren()
function add(tag,text,parent=content){
 const node=document.createElement(tag)
 node.textContent=text
 parent.append(node)
 return node
}
function openPanel(title){
 visibility(false)
 content.replaceChildren()
 $('#heading').textContent=title
 modal.showModal()
 modal.scrollTop=0
}
$('#colors').onclick=()=>{
 openPanel('Color breakdown')
 const legend=add('p','')
 for(const [key,label] of [['lower','Lowercase'],['upper','Uppercase'],['number','Digits'],['symbol','Symbols']]) add('span',label+'  ',legend).className=key
 const button=add('button','Show password')
 const preview=add('div','')
 preview.id='preview'
 const copy=add('button','Copy password')
 copy.hidden=true
 button.onclick=()=>{
  const show=!preview.childNodes.length
  preview.replaceChildren()
  copy.hidden=!show
  copy.textContent='Copy password'
  button.textContent=show?'Hide password':'Show password'
  if(show) paintSample(preview)
 }
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(field.value);copy.textContent='Copied'}
  catch{copy.textContent='Clipboard unavailable'}
 }
}
$('#details').onclick=()=>{
 openPanel('Detailed results')
 const {z,advice,feedback}=evaluateSample(field.value)
 add('h3','Simple score · length and variety')
 add('p',advice.join(' ')||'All composition checks met.')
 add('h3','Advanced score · zxcvbn '+z.score+'/4')
 add('p',feedback.join(' ')||'No additional suggestions.')
 add('p','The combined score uses V1’s custom adjustments for repetition and estimated guessing time.')
 add('h3','Estimated guessing times')
 add('p','Model estimates only. Actual times depend on the system.')
 const table=add('table','')
 const row=add('tr','',table)
 for(const title of ['Scenario','Estimate','Seconds']) add('th',title,row)
 for(const [label,key] of scenarios){
  const tr=add('tr','',table)
  for(const text of [label,z.crack_times_display[key],z.crack_times_seconds[key]]) add('td',text,tr)
 }
 add('h3','Pattern analysis')
 add('p','Guesses: '+z.guesses+' · log₁₀: '+z.guesses_log10)
 const toggle=add('button','Show matched text')
 const list=add('div','')
 function patterns(show){
  list.replaceChildren()
  for(const item of z.sequence){
   add('h3',item.pattern+' · positions '+item.i+'–'+item.j,list)
   for(const key of ['token','matched_word','guesses','guesses_log10','sequence_name','sequence_space','ascending','rank','dictionary_name','reversed','l33t','base_guesses','uppercase_variations','l33t_variations']){
    if(key in item&&(show||!['token','matched_word'].includes(key))) add('p',key.replaceAll('_',' ')+': '+item[key],list)
   }
  }
  toggle.textContent=show?'Hide matched text':'Show matched text'
  toggle.onclick=()=>patterns(!show)
 }
 patterns(false)
}
