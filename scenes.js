const styles=[
 'Axon 090b10 adff63','Shelf f5e9ce 992f18','Honey ffe4a3 763b06','Reelmark c5fbe2 075c48',
 'Runway ede3dd 862649','Orvante 111111 ffffff','Facet 0b1026 99cbff','Moss 183529 bef58a',
 'Solar ffeadb b33e11','Freight 15222a ffb75c','Laptop e3e6ff 4032aa','Wave 050409 97aaff',
 'Wild ddf2fd 036185','Bookshop 19120e f9cb82','Smoothie ffbaca 871038','Jack 311269 f0de56'
].map(s=>s.split(' '))
// Each pair complements the original palette in the opposite light mode.
const alternate=[
 'edf8dd 395d06','211910 ffa978','211806 ffd663','071e1c 80efc7',
 '24151b ffabca','f6f6f6 191919','edf1ff 184aac','e7f4e9 1b5c32',
 '291811 ffaa78','e6f1f7 884409','181530 b7baff','f0efff 4039a1',
 '062032 83daff','fff3dc 774621','300f20 ff9bc9','f6efff 6423a0'
].map(pair=>pair.split(' '))
const deviceTheme=matchMedia('(prefers-color-scheme: dark)')
let automatic=true, paletteIndex=0,night=deviceTheme.matches,accentColor
let mode=0,color,x=0,y=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
// The scene receives only numeric scores.
let scores=null, phase=0, progress=0, target=0, cohesion=.85, density=1
let desiredCohesion=.85, desiredDensity=1
function signal(ratio){
 const palette=document.body.classList.contains('light')
  ? ['#a31732','#864200','#005e76','#006037']
  : ['#ff7886','#ffbf58','#67d8ff','#63f3a2']
 return palette[ratio<4/12?0:ratio<7/12?1:ratio<10/12?2:3]
}
function setSceneScores(next){
 scores=next
 target=next?next.total/12:0
 desiredCohesion=next?next.advanced/4:.85
 desiredDensity=next ? .42+.58*Math.max(0,next.simple)/7 : 1
 color=next?signal(target):accentColor
 document.documentElement.style.setProperty('--signal',color)
 for(const [key,max] of [['simple',7],['advanced',4]]){
  $('#'+key+'Bar').style.setProperty('--bar-color',next?signal(next[key]/max):color)
 }
 if(reduced.matches||!scores){
  progress=target
  cohesion=desiredCohesion
  density=desiredDensity
 }
 draw(phase)
}
function drawGauge(){
 const step=Math.PI/6
 ctx.strokeStyle=color
 ctx.lineWidth=9
 ctx.lineCap='round'
 for(let i=0;i<12;i++){
  const start=-Math.PI/2+i*step+.028
  const fraction=Math.min(1,Math.max(0,progress*12-i))
  for(const [alpha,amount] of [[.18,1],[.98,fraction]]){
   if(amount<=0)continue
   ctx.globalAlpha=alpha
   ctx.beginPath()
   ctx.arc(480,480,445,start,start+(step-.056)*amount)
   ctx.stroke()
  }
 }
 ctx.globalAlpha=1
}
const sceneKey='thikkpass-v2-scene'
function scene(){
 const [name,original,accent]=styles[paletteIndex]
 const [bg,ink]=night===(original[0]<'a')?[original,accent]:alternate[paletteIndex]
 accentColor='#'+ink
 const root=document.documentElement.style
 root.setProperty('--bg','#'+bg)
 root.setProperty('--accent',accentColor)
 root.setProperty('--ink',night?'#fafafa':'#161419')
 document.body.classList.toggle('light',!night)
 $('#night').setAttribute('aria-checked',String(night))
 document.documentElement.style.colorScheme=night?'dark':'light'
 $('#night').title=(night?'Switch to day':'Switch to night')+(automatic?' (following device)':' (manual)')
 $('#shape span').textContent=styles[mode][0]
 $('#palette span').textContent=name
 $('#auto').setAttribute('aria-pressed',String(automatic))
 $('#auto span').textContent=automatic?'On':'Off'
 $('#shuffle').title=styles[mode][0]+' shape · '+name+' palette'
 try{
  sessionStorage.setItem(sceneKey,String(mode))
  sessionStorage.setItem('v2-palette',String(paletteIndex))
 }catch{}
 setSceneScores(scores)
}
function randomOther(previous){
 const choices=styles.map((_,i)=>i).filter(i=>i!==previous)
 return choices[Math.floor(Math.random()*choices.length)]
}
function shuffle(){
 mode=randomOther(mode)
 paletteIndex=randomOther(paletteIndex)
 scene()
}
function readScene(){
 mode=paletteIndex=-1
 try{
  mode=Number(sessionStorage.getItem(sceneKey)??-1)
  paletteIndex=Number(sessionStorage.getItem('v2-palette')??-1)
  const saved=localStorage.getItem('thikkpass-v2-night')
  if(saved!==null){automatic=false;night=saved==='true'}
 }catch{}
 shuffle()
}
$('#shuffle').onclick=shuffle
function setTheme(follow,manual){
 automatic=follow
 night=follow?deviceTheme.matches:manual
 try{
  if(follow) localStorage.removeItem('thikkpass-v2-night')
  else localStorage.setItem('thikkpass-v2-night',String(night))
 }catch{}
 scene()
}
$('#night').onclick=()=>setTheme(false,!night)
$('#auto').onclick=()=>setTheme(!automatic,night)
deviceTheme.addEventListener('change',()=>{
 if(automatic){night=deviceTheme.matches;scene()}
})
$('#shape').onclick=()=>{mode=randomOther(mode);scene()}
$('#palette').onclick=()=>{paletteIndex=randomOther(paletteIndex);scene()}
function options(open){
 $('#choices').hidden=!open
 $('#options').setAttribute('aria-expanded',String(open))
}
$('#options').onclick=()=>options($('#choices').hidden)
document.addEventListener('click',e=>{if(!e.target.closest('.mix'))options(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('.mix'))options(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('#choices').hidden){options(false);$('#options').focus()}
})
window.addEventListener('pointermove',event=>{
 if(reduced.matches)return
 x=event.clientX/innerWidth-.5
 y=event.clientY/innerHeight-.5
},{passive:true,capture:true})
function draw(t){
 ctx.clearRect(0,0,960,960)
 ctx.fillStyle=accentColor
 const tau=Math.PI*2, sin=Math.sin,cos=Math.cos
 const h=.45*sin(t*.45)+x*1.6,k=.48+y*1.6+.18*cos(t)
 const jitter=scores?56*(1-cohesion):0
 const scale=scores ? .77+.18*progress : 1
 for(let i=0;i<12000;i++){
  if((i*7919%12000)>=12000*density) continue
  const u=i%200/200,v=Math.floor(i/200)/60,a=u*tau,b=v*tau
  let r=260+105*cos(b+3*a+t),X=r*cos(a),Y=r*sin(a),Z=105*sin(b+3*a+t)+90*sin(3*a+t)
  switch(mode){
   case 1:X=640*(u-.5);Y=420*(v-.5)+60*sin(12*u+t);Z=50*sin(a*12);break
   case 2:r=290*Math.sqrt(v)*(1+.18*cos(6*a+t));X=r*cos(a);Y=r*sin(a);Z=90*cos(6*a);break
   case 3:X=650*(u-.5);Y=290*(v-.5)-170*sin(a/2)+80;Z=90*cos(7*a+t);break
   case 4:X=(u-.5)*(180+540*v);Y=550*(v-.5);Z=90*sin(b*4+t);break
   case 5:X=570*(u-.5);Y=570*(v-.5);Z=100*Math.sign(sin(a+b+t));break
   case 6:r=370*(1-Math.abs(2*v-1));X=r*cos(a);Y=770*(v-.5);Z=r*sin(a);break
   case 7:Y=200*v+65*sin(4*a+t)*v-100;X=350*v*cos(a);Z=350*v*sin(a);break
   case 8:X=340*cos(a)*v;Y=340*sin(a)*v;Z=60*sin(40*v-t);break
   case 9:X=620*(u-.5);Y=580*(v-.5);Z=110*cos(a*5+t);break
   case 10:X=640*(u-.5);Y=v<.6?600*v-320:40;Z=v<.6?0:(v-.6)*800;break
   case 11:X=800*(u-.5);Y=155*sin(a+t+v*3)+90*cos(a*2+t);Z=180*cos(b);break
   case 12:X=180*cos(a)+145*Math.sign(cos(a));Y=180*sin(a);Z=120*sin(b+t+a);break
   case 13:X=610*(u-.5);Y=390*(v-.5)-X*.32;Z=100*sin(16*a+t);break
   case 14:r=235+100*sin(5*a+t+b);X=r*cos(a);Y=r*sin(a);Z=120*cos(b);break
   case 15:X=325*sin(b)*cos(a);Y=325*cos(b);Z=325*sin(b)*sin(a)
  }
  if(jitter){
   X+=jitter*sin(i*13.7+t*2.3)
   Y+=jitter*cos(i*37.1+t*2.7)
  }
  const d=Z*cos(h)-X*sin(h),depth=(Y*sin(k)+d*cos(k))/500
  const size=2.6+2*depth
  ctx.globalAlpha=Math.max(.06,.51+depth*.65)
  const px=scale*(X*cos(h)+Z*sin(h)),py=scale*(Y*cos(k)-d*sin(k))
  if(!scores||px*px+py*py<420*420) ctx.fillRect(480+px,480+py,size,size)
 }
 if(scores) drawGauge()
}
readScene()
update()
let last=0
reduced.onchange=()=>setSceneScores(scores)
function loop(ms){
 if(!document.hidden&&!reduced.matches&&ms-last>33){
  const dt=Math.min(.08,(ms-last)/1000)
  last=ms
  const blend=1-Math.exp(-dt*10)
  progress+=(target-progress)*blend
  density+=(desiredDensity-density)*blend
  cohesion+=(desiredCohesion-cohesion)*blend
  phase+=dt*(scores?1.12-.78*progress:.65)
  draw(phase)
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
