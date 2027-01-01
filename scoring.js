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
 simple=Math.max(0,Math.min(7,simple))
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
