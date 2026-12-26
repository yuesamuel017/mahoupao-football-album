import * as T from './three.module.min.js'
const V=T.Vector3
const material=color=>new T.MeshStandardMaterial({color,roughness:.83})
const basic=color=>new T.MeshBasicMaterial({color})
const box=new T.BoxGeometry(),orb=new T.SphereGeometry(1,14,10),tube=new T.CylinderGeometry(.86,1,1,12)
function part(parent,geo,mat,x,y,z,w,h,d){
 const m=new T.Mesh(geo,mat)
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
function turf(){
 const c=document.createElement('canvas');c.width=2160;c.height=2880
 const ctx=c.getContext('2d')
 for(let j=0;j<18;j++){
  ctx.fillStyle=j%2?'#39865a':'#328054'
  ctx.fillRect(0,j*160,2160,160)
 }
 const pixels=ctx.getImageData(0,0,c.width,c.height)
 for(let i=0;i<pixels.data.length;i+=4){
  const v=(Math.random()-.5)*29
  for(let j=0;j<3;j++)pixels.data[i+j]+=v
 }
 ctx.putImageData(pixels,0,0)
 ctx.scale(40,40);ctx.translate(27,2)
 ctx.strokeStyle='#e3f1db';ctx.lineWidth=.12;ctx.fillStyle='#fff'
 ctx.strokeRect(-25,0,50,68)
 ctx.beginPath();ctx.moveTo(-25,34);ctx.lineTo(25,34);ctx.stroke()
 function circle(x,y,r,a=0,b=2*Math.PI){ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.stroke()}
 circle(0,34,7);circle(0,34,.14)
 for(let i=0;i<2;i++){
  ctx.strokeRect(-16,0,32,13);ctx.strokeRect(-7,0,14,5)
  circle(0,9,.14);circle(0,9,6,Math.asin(4/6),Math.PI-Math.asin(4/6))
  circle(-25,0,1,0,Math.PI/2);circle(25,0,1,Math.PI/2,Math.PI)
  ctx.translate(0,68);ctx.rotate(Math.PI)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}
function field(scene){
 const grass=part(scene,new T.PlaneGeometry(54,72),new T.MeshLambertMaterial({map:turf()}),0,0,34,1,1,1)
 grass.rotation.x=-Math.PI/2
 const steel=material('#eff6fe'),frame=material('#23443b')
 part(scene,box,frame,0,-.34,34,54,.66,72)
 for(let z of [0,68]){
  const goal=new T.Group();goal.position.z=z;goal.rotation.y=z?Math.PI:0;scene.add(goal)
  for(let x of [-2.6,2.6]){
   part(goal,box,steel,x,1.14,0,.105,2.28,.105)
   part(goal,box,steel,x,1.14,-1.2,.05,2.28,.05)
   part(goal,box,steel,x,2.28,-.6,.06,.06,1.2)
  }
  part(goal,box,steel,0,2.28,0,5.3,.11,.11)
  const net=[]
  for(let x=-2.6;x<=2.61;x+=.2)net.push(x,0,-1.2,x,2.28,-1.2,x,2.28,-1.2,x,2.28,0)
  for(let y=0;y<2.3;y+=.19)net.push(-2.6,y,0,-2.6,y,-1.2,-2.6,y,-1.2,2.6,y,-1.2,2.6,y,-1.2,2.6,y,0)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(net,3))
  goal.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.46})))
  for(let x of [-25,25]){
   part(goal,box,steel,x,.8,0,.04,1.6,.04)
   part(goal,box,basic('#ffbe52'),x+.2,1.46,0,.42,.3,.04)
  }
 }
}
function shadow(parent,size){
 const m=part(parent,new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x041b1a,transparent:true,opacity:.4,depthWrite:false}),0,.025,0,size,size*.63,1)
 m.rotation.x=-Math.PI/2;return m
}
function athlete(scene,team){
 const root=new T.Group(),body=new T.Group()
 root.add(body);scene.add(root)
 const skin=material('#dc986b'),hair=material('#231919'),kit=material({P:'#894bea',B:'#39aaff',W:'#fffaf4'}[team])
 const shorts=material(team==='P'?'#f9f6ff':'#142237'),boot=material('#19242d')
 shadow(root,.51)
 const ring=part(root,new T.RingGeometry(.55,.61,40),basic('#7ffff0'),0,.045,0,1,1,1)
 ring.rotation.x=-Math.PI/2
 part(body,tube,kit,0,1.2,0,.238,.63,.148).rotation.z=Math.PI
 part(body,orb,kit,0,1.46,0,.25,.1,.153)
 part(body,tube,skin,0,1.56,0,.09,.15,.09)
 part(body,orb,skin,0,1.715,.016,.141,.173,.147)
 part(body,orb,hair,0,1.794,-.015,.147,.118,.154)
 part(body,orb,shorts,0,.94,0,.23,.16,.154)
 const limbs=[]
 for(const side of [-1,1]){
  const hip=new T.Group(),knee=new T.Group(),arm=new T.Group()
  body.add(hip,arm);hip.add(knee)
  hip.position.set(side*.119,.93,0);knee.position.y=-.43
  part(hip,tube,shorts,0,-.16,0,.112,.32,.12)
  part(hip,tube,skin,0,-.38,0,.081,.19,.084)
  part(knee,tube,team==='P'?boot:kit,0,-.217,0,.066,.426,.071)
  part(knee,orb,boot,0,-.426,.047,.083,.067,.159)
  arm.position.set(side*.232,1.445,0);arm.rotation.z=side*.21
  part(arm,tube,kit,0,-.075,0,.089,.235,.092)
  part(arm,tube,skin,0,-.242,0,.066,.176,.069)
  part(arm,tube,skin,0,-.426,.077,.057,.302,.061).rotation.x=-.61
  part(arm,orb,skin,0,-.548,.16,.057,.081,.06)
  limbs.push({side,hip,knee,arm})
 }
 return {root,ring,move(p,dx,dz,t){
  root.position.set(p[0],0,p[1])
  body.rotation.y=Math.atan2(dx,dz)
  const speed=Math.min(1,Math.hypot(dx,dz)/1.7)
  const phase=t*13+p[0]*.23
  body.position.y=.04*Math.abs(Math.sin(phase))*speed
  for(const {side,hip,knee,arm} of limbs){
   const s=side*Math.sin(phase)*speed
   hip.rotation.x=.61*s-.12;knee.rotation.x=.21+Math.max(0,side*Math.cos(phase))*speed*.87
   arm.rotation.x=-s*.68-.12
  }
 }}
}
function stroke(scene,color,dashed=false){
 const mesh=new T.InstancedMesh(tube,basic(color),180)
 mesh.frustumCulled=false;scene.add(mesh)
 const part=new T.Object3D(),up=new V(0,1,0)
 return points=>{
  mesh.count=0
  const radius=dashed?.035:.044
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i]
   const origin=new V(a[0],a[2]??.09,a[1])
   const direction=new V(b[0],b[2]??.09,b[1]).sub(origin)
   const dist=direction.length()
   if(!dist)continue
   direction.normalize()
   part.quaternion.setFromUnitVectors(up,direction)
   for(let j=0;j<dist&&mesh.count<180;j+=dashed?.65:dist){
    const len=dashed?Math.min(dist-j,.39):dist+.03
    part.position.copy(origin).addScaledVector(direction,j+len/2)
    part.scale.set(radius,len,radius);part.updateMatrix()
    mesh.setMatrixAt(mesh.count++,part.matrix)
   }
  }
  mesh.instanceMatrix.needsUpdate=true
 }
}
export function pitch(stage,data){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.08,230)
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));stage.prepend(renderer.domElement)
 scene.add(new T.HemisphereLight(0xffffff,0xb3cacc,1.76))
 const sun=new T.DirectionalLight(0xfff6e6,2.05);sun.position.set(-18,35,14);scene.add(sun)
 field(scene)
 const players=data.players.map(p=>({...athlete(scene,p.team),run:stroke(scene,'#a4ffef')}))
 const link=stroke(scene,'#83fff2',true),trail=stroke(scene,'#ffcf51')
 const ball=part(scene,orb,basic('#fff6ce'),0,0,0,.205,.205,.205)
 const halo=part(scene,new T.RingGeometry(.34,.395,32),basic('#ffda61'),0,0,0,1,1,1)
 const shade=shadow(scene,.24)
 let w,h,yaw,angle,zoom,pan,drag
 function reset(){yaw=0;angle=0;zoom=1;pan=new V()}
 reset()
 const el=renderer.domElement
 let changed=true
 const resize=new ResizeObserver(()=>changed=true)
 resize.observe(stage)
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>{drag=[e.clientX,e.clientY,e.button];el.setPointerCapture(e.pointerId)}
 el.onlostpointercapture=()=>drag=null
 el.onpointermove=e=>{
  if(!drag)return
  changed=true
  const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
  if(drag[2]===2)pan.add(new V(-dx,0,-dy).multiplyScalar(.045*zoom).applyAxisAngle(new V(0,1,0),yaw))
  else{yaw-=dx*.008;angle+=dy*.007}
  drag[0]=e.clientX;drag[1]=e.clientY
 }
 el.onwheel=e=>{changed=true;e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.0013),.28,2.1)}
 function draw(state){
  changed=false
  if(stage.clientWidth!==w||stage.clientHeight!==h){
   w=stage.clientWidth;h=stage.clientHeight
   renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
  }
  const {mode,selected,actors,b,t,options}=state
  const group=selected.map(i=>actors[i]?.pos).filter(Boolean)
  const center=new V(9,0,17)
  let distance=Math.max(45,68/cam.aspect),tilt=.86,az=-.14
  if(mode===1){tilt=1.57;az=0;distance=Math.max(51,74/cam.aspect)}
  if(mode>=2){
   const focus=mode===2?[b].filter(Boolean):mode===3?group.slice(0,1):group
   if(focus.length){
    center.set(0,0,0)
    for(const p of focus)center.add(new V(p[0],0,p[1]))
    center.divideScalar(focus.length)
    distance=mode===4?Math.max(16,...focus.map(p=>Math.hypot(p[0]-center.x,p[1]-center.z)*3.4)):16
    tilt=mode===4?1.08:.57;az=.32; if(mode===2)center.y=Math.max(0,b[2]-.3)
   }
  }
  center.add(pan)
  cam.position.setFromSphericalCoords(distance*zoom,Math.PI/2-T.MathUtils.clamp(tilt+angle,.13,1.569),yaw+az).add(center)
  cam.lookAt(center);cam.updateMatrixWorld()
  link(options.links&&group.length>1?[...group,group[0]].map(p=>p.slice(0,2)):[])
  for(let i=0;i<players.length;i++){
   const m=players[i],a=actors[i]
   m.root.visible=!!a
   m.run(a&&options.runs&&selected.includes(i)?a.path:[])
   if(!a)continue
   m.ring.visible=selected.includes(i)
   m.move(a.pos,a.dx,a.dz,t)
   const v=new V(a.pos[0],2.04,a.pos[1]).project(cam)
   a.screen=[(v.x+1)*w/2,(1-v.y)*h/2,v.z<1&&v.z>0]
  }
  ball.visible=shade.visible=halo.visible=!!b
  if(b){
   ball.position.set(b[0],b[2]+.09,b[1]);shade.position.set(b[0],.04,b[1])
   halo.position.copy(ball.position);halo.quaternion.copy(cam.quaternion)
  }
  trail(b&&options.trail?data.ball.slice(Math.max(t*10>=data.strike?data.strike:0,Math.floor(t*10)-16),Math.floor(t*10)+1):[])
  renderer.render(scene,cam)
 }
 return {draw,reset:()=>{changed=true;reset()},dirty:()=>changed}
}
