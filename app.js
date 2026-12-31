const $=s=>document.querySelector(s)
const field=$('#entry'), theme=$('#theme'), canvas=$('canvas'), ctx=canvas.getContext('2d')
const modal=$('dialog'), content=$('#content')
const scenarios=[
 ['Online · 100/hour','online_throttling_100_per_hour'],
 ['Online · 10/s','online_no_throttling_10_per_second'],
 ['Offline · 10,000/s','offline_slow_hashing_1e4_per_second'],
 ['Offline · 10 billion/s','offline_fast_hashing_1e10_per_second']
]
function evaluateSample(value){
 const z=zxcvbn(value), n=value.length, clean=value.replace(/\s/g,''), m=clean.length
 const counts=new Map(), advice=[]
 for(const c of clean) counts.set(c,(counts.get(c)||0)+1)
 const most=Math.max(0,...counts.values())
 const repeated=p=>most>p/100*m
 let simple=0
 if(m>=8){
  simple++
  if(m*2<n) advice.push('Use fewer spaces.')
  else if(!repeated(55)) simple+=repeated(50)?1:Math.min(2,Math.floor((n-8)/4))
 }else advice.push('Use at least eight non-space characters.')
 for(const [test,label] of [[/[a-z]/,'lowercase letter'],[/[A-Z]/,'capital letter'],[/\d/,'digit'],[/[@$!%*?&#]/,'symbol from @$!%*?&#']]){
  if(test.test(value)) simple+=m>6?1:.5
  else advice.push('Add a '+label+'.')
 }
 if(n>=45&&m) simple+=1+(!repeated(50)?Number(n>=55)+Number(n>=65):0)
 if(m>5&&repeated(25)){
  advice.push('Vary repeated characters.')
  if(repeated(95)) simple-=2
 }
 if(n<20||simple<=3) advice.push('Try a longer phrase with more variety.')
 simple=Math.min(7,simple)
 const times=scenarios.map(([,key])=>z.crack_times_seconds[key])
 const [online,unlimited,,fast]=times
 let penalty=m>5?(.5*repeated(55)+.75*repeated(95)):0
 if(online<5270400) penalty+=.8
 if(unlimited<31622401) penalty+=.75
 penalty+=fast<500?1.5:fast<5356800?.75:fast<473040000?.5:0
 let bonus=0
 const centuries=z.crack_times_display[scenarios[3][1]]==='centuries'
 if(z.score===4&&(centuries||fast>473040000)){
  bonus=centuries||fast>3153600099?(simple<=4?.65:simple===5?.75:simple===6?.85:1)
   :(simple<=5?.15:simple===6?.25:.35)
 }
 const total=Math.min(12,Math.max(0,simple+z.score-penalty+bonus))
 return {z,simple,total,advice,feedback:[z.feedback.warning,...z.feedback.suggestions].filter(Boolean)}
}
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
