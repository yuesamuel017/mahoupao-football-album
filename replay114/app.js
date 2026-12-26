const $=s=>document.querySelector(s),video=$('video'),seek=$('input[type=range]')
const icons={
 back:'M20 12H4m7-7-7 7 7 7',split:'M3 4h18v16H3zM12 4v16',full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
 cube:'M12 2 2 7.5v9L12 22l10-5.5v-9zM2 7.5 12 13l10-5.5M12 13v9',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 prev:'M5 5v14M19 5 9 12l10 7z',next:'M19 5v14M5 5l10 7-10 7z',
 rew:'M4 10a8 8 0 1 1 1 7M4 5v5h5',fwd:'M20 10a8 8 0 1 0-1 7m1-12v5h-5',
 loop:'M17 2l4 4-4 4M21 6H7a4 4 0 0 0-4 4v2m4 10-4-4 4-4m-4 4h14a4 4 0 0 0 4-4v-2',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
 play:'M7 4 20 12 7 20z',pause:'M6 5h4v14H6zM15 5h4v14h-4z'
}
function icon(k){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'"><path d="'+icons[k]+'"/>'+(['rew','fwd'].includes(k)?'<text x="12" y="16" text-anchor="middle" stroke="none" fill="currentColor" font-weight="600" font-size="10">3</text>':'')+'</svg>'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const pressed=(el,v)=>el.setAttribute('aria-pressed',v)
const btn=(parent,text,action,cls='')=>{
 const el=document.createElement('button')
 el.textContent=text;el.className=cls;el.onclick=e=>{e.stopPropagation();action()}
 $(parent).append(el);return el
}
const end=359/30
function jump(t){video.currentTime=Math.max(0,Math.min(end,t))}
function toggle(){if(video.paused)video.play().catch(()=>{});else video.pause()}
function step(n){video.pause();jump((Math.round(video.currentTime*30)+n)/30)}
video.loop=true
function playback(){
 $('#play').innerHTML=icon(video.paused?'play':'pause')
 $('#play').ariaLabel=video.paused?'播放':'暂停'
}
video.onplay=video.onpause=playback;playback()
$('#play').onclick=$('#film').onclick=toggle
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
$('#rew').onclick=()=>jump(video.currentTime-3);$('#fwd').onclick=()=>jump(video.currentTime+3)
$('#rate').onchange=e=>video.playbackRate=Number(e.target.value)
$('#sound').onclick=()=>{video.muted=!video.muted;$('#sound').innerHTML=icon(video.muted?'mute':'sound')}
$('#loop').onclick=()=>pressed($('#loop'),video.loop=!video.loop)
$('#compare').onclick=()=>pressed($('#compare'),!document.body.classList.toggle('solo'))
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
let dragging=false,resume=false
seek.onpointerdown=e=>{dragging=true;resume=!video.paused;video.pause();seek.setPointerCapture(e.pointerId)}
seek.onlostpointercapture=()=>{dragging=false;if(resume)video.play().catch(()=>{})}
seek.oninput=()=>jump(Number(seek.value))
function ready(){jump(5.6)}
if(video.readyState)ready();else video.onloadedmetadata=ready
let lastClock=-1
function transport(){
 const t=video.currentTime
 if(t===lastClock&&!dragging){requestAnimationFrame(transport);return}
 lastClock=t
 if(!dragging)seek.value=t
 seek.style.setProperty('--pos',Math.min(100,t/end*100)+'%')
 $('#clock').textContent='00:'+t.toFixed(2).padStart(5,'0')
 requestAnimationFrame(transport)
}
transport()
const views=[...document.querySelectorAll('nav button')]
let mode=0,scene,selected=[]

function view(k){
 mode=k;scene?.reset();views.forEach((v,i)=>pressed(v,k===i))
}
views.forEach((v,i)=>{v.onclick=()=>view(i);v.title=v.textContent+' ('+(i+1)+')'})
view(0);$('#reset').onclick=()=>scene?.reset()
document.onkeydown=e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches('select'))return
 const k=e.key.toLowerCase()
 if(k==='escape'&&!document.fullscreenElement){if(mode||document.body.classList.contains('solo')){view(0);document.body.classList.remove('solo');pressed($('#compare'),true)}else $('header a').click();return}
 const f={' ':toggle,arrowleft:$('#rew').onclick,arrowright:$('#fwd').onclick,',':()=>step(-1),'.':()=>step(1),f:$('#full').onclick,r:$('#reset').onclick}[k]
 if(f){e.preventDefault();f()}else if(/^[1-5]$/.test(k))view(+k-1)
}
function sample(points,j){
 if(j<0||j>=points.length)return null
 const i=Math.floor(j),a=points[i],b=points[i+1]||a
 return a.map((x,k)=>x+(b[k]-x)*(j-i))
}
async function start(){
 const data=await (await fetch('scene.json')).json()
 const {pitch}=await import('./pitch.js')
 scene=pitch($('#stage'),data)
 for(const [t,name] of [[data.receive/10,'右路接球'],[data.kick/10,'起脚传中'],[data.land/10,'门前争抢'],[data.strike/10,'二次起脚']]){
  const event=btn('#events',name,()=>{video.pause();jump(t)})
  event.title=t.toFixed(1)+' 秒';event.style.left=t/end*100+'%'
 }
 selected=['10','W2','B2'].map(n=>data.players.findIndex(p=>p.name===n))
 $('#clear').onclick=()=>{selected=[];if(mode>2)view(0)}
 function choose(i){
  if(selected.includes(i))selected=selected.filter(j=>j!==i)
  else {
   if(selected.length===3)selected.pop()
   selected.unshift(i)
  }
 }
 let down,locations=[]
 const canvas=$('canvas')
 canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY])
 canvas.addEventListener('pointerup',e=>{
  if(e.button!==0||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
  const hit=locations.findIndex(p=>p&&Math.hypot(e.offsetX-p[0],e.offsetY-p[1]-12)<17)
  if(hit>=0){choose(hit);dirty=true}
 })
 const tags=data.players.map(({name,team},i)=>{
  const label=name==='10'?'紫衣 10':name
  const elements=['#roster','#markers','#labels'].map((id,j)=>btn(id,j?name:label,()=>choose(i),j?'tag '+team:team))
  for(const el of elements)el.title='选择或取消 '+label
  return elements
 })
 const options={}
 let lastTime=-1,dirty=true
 const dot=document.createElement('span')
 dot.id='ballmark';$('#markers').append(dot)
 document.addEventListener('change',()=>dirty=true)
 document.addEventListener('click',()=>dirty=true)
 video.addEventListener('error',()=>dirty=true)
 function render(){
  const t=video.currentTime,j=t*10
  if(lastTime===t&&!dirty&&!scene.dirty()){requestAnimationFrame(render);return}
  lastTime=t;dirty=false
  const missing=j>=data.gap&&j<data.strike
  const b=missing?null:sample(data.ball,j<data.gap?Math.min(j,data.gap-1):j)
  dot.hidden=!b||!$('#trail').checked
  if(b){dot.style.left=b[3]/19.2+'%';dot.style.top=b[4]/10.8+'%'}
  for(const opt of ['links','trail','numbers','runs'])options[opt]=$('#'+opt).checked
  const actors=data.players.map(({start,points})=>{
   const k=j-start,pos=sample(points,k)
   if(!pos)return null
   const a=sample(points,Math.max(0,k-2)),z=sample(points,Math.min(points.length-1,k+2))
   let dx=z[0]-a[0],dz=z[1]-a[1]
   if(Math.hypot(dx,dz)<.28&&b){dx=(b[0]-pos[0])*.008;dz=(b[1]-pos[1])*.008}
   return {pos,dx,dz,path:points.slice(Math.max(0,Math.floor(k)-19),Math.floor(k)+1).map(p=>p.slice(0,2))}
  })
  scene.draw({mode,t,selected,b,actors,options})
  locations=actors.map(a=>a?.screen)
  const visible=selected.filter(i=>actors[i])
  $('#hint').textContent='已选 '+selected.length+' / 3'
  const placed=[]
  for(const i of [...visible,...actors.map((_,i)=>i).filter(i=>!selected.includes(i)),...selected.filter(i=>!actors[i])]){
   const [chip,marker,label]=tags[i],on=selected.includes(i),a=actors[i]
   for(const el of tags[i])pressed(el,on)
   chip.hidden=!a&&!on;chip.style.opacity=a?1:.5
   marker.hidden=!a||!on||!options.numbers
   label.hidden=!a||!options.numbers
   if(!a)continue
   marker.style.left=a.pos[2]/19.2+'%';marker.style.top=(a.pos[3]-7)/10.8+'%'
   let [x,y,front]=a.screen
   if(!front){label.hidden=true;continue}
   while(placed.some(([u,v])=>Math.abs(u-x)<35&&Math.abs(v-y)<24))y-=24
   placed.push([x,y]);label.style.left=x+'px';label.style.top=y+'px'
  }
  $('#status').textContent=video.error?'原片加载失败，请刷新重试':
   mode===3&&!visible.length?'请选择画面中的球员':mode===4&&visible.length<2?'请选择至少两名可见球员':
   !b?'球位置待确认 · 已隐藏足球':(j>data.kick&&j<data.land||j>=data.strike)?'空中球高度为估算':''
  requestAnimationFrame(render)
 }
 render()
}
start().catch(e=>{console.error(e);$('#status').textContent='三维场景加载失败，可继续播放原片'})
