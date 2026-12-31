const check=require('./zxcvbn.js'),fs=require('node:fs'),os=require('node:os')
let seed=2718
function sample(n){
 return Array.from({length:n},()=>String.fromCharCode(97+((seed=seed*16807%2147483647)%26))).join('')
}
const sizes=[8,16,32,64], rows=[]
for(let i=-20;i<200;i++) for(let j=0;j<4;j++){
 const n=sizes[(i+j+20)%4], s=sample(n)
 const t=performance.now(),result=check(s), ms=performance.now()-t
 if(!Number.isInteger(result.score)||result.score<0||result.score>4) throw Error('Invalid score')
 if(i>=0)rows.push([i,n,ms])
}
const stats=sizes.map(n=>{
 const a=rows.filter(r=>r[1]===n).map(r=>r[2]).sort((a,b)=>a-b)
 return [n,a[99].toFixed(3),a[189].toFixed(3)]
})
console.table(stats)
fs.writeFileSync('times.csv','round,length,ms\n'+rows.join('\n')+'\n')
fs.writeFileSync('results.json',JSON.stringify({stats,node:process.version,cpu:os.cpus()[0].model,platform:process.platform},null,2))
