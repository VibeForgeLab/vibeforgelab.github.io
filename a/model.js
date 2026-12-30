import * as T from './three.js'
const host=document.querySelector('.model'),m=host.classList.contains('flower')
const scene=new T.Scene(),group=new T.Group(),cam=new T.PerspectiveCamera(32,1,1,1500)
scene.add(group)
cam.position.z=m?98:540
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(960,960,false)
const c=document.createElement('canvas')
c.width=1024;c.height=512
const g=c.getContext('2d')
const grad=g.createLinearGradient(0,0,0,512)
;['#ffffff','#9495ac','#121328','#ffffff','#363449','#090813','#c5c6e2','#252435','#030309'].forEach((col,i)=>grad.addColorStop(i/8,col))
g.fillStyle=grad;g.fillRect(0,0,1024,512)
for(const [x,y,w,h,color] of [[40,0,150,340,'white'],[225,0,65,512,'#080715'],[300,100,20,310,'white'],[380,50,80,330,'#131324'],[495,0,105,260,'white'],[690,95,85,290,'#0b0810'],[790,140,30,270,'white'],[870,0,95,290,'#e1e4ff']]){
g.fillStyle=color;g.fillRect(x,y,w,h)}
scene.environment=new T.CanvasTexture(c)
scene.environment.mapping=T.EquirectangularReflectionMapping
scene.environmentIntensity=2.3
function light(col,p,x,y,z){const l=new T.DirectionalLight(col,p);l.position.set(x,y,z);scene.add(l)}
light(0xffffff,3,2,4,4);light(m?0xd4baff:0xff8622,5,-4,1,-1);light(0xffffff,3,3,-4,-1)
function mesh(s,col,bevel,depth){
const geo=new T.ExtrudeGeometry(s,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:12,curveSegments:36})
geo.translate(0,0,-depth/2)
const normal=geo.attributes.normal,pos=geo.attributes.position
for(let i=0;i<normal.count;i++){
const x=pos.getX(i)/(m?18:120),y=pos.getY(i)/(m?18:120)
const n=new T.Vector3().fromBufferAttribute(normal,i)
n.x+=x*.22;n.y+=y*.26+x*.14;n.normalize();normal.setXYZ(i,n.x,n.y,n.z)
}
const obj=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,roughness:.16,metalness:.86,emissive:col,emissiveIntensity:.085}))
group.add(obj);return obj}
if(m){
const s=new T.Shape()
s.moveTo(-1.5,1.5);s.bezierCurveTo(-6,1.5,-12,1,-15,5);s.bezierCurveTo(-19.5,11,-15.5,18,-9,18);s.bezierCurveTo(-3,18,-1,13,-1,7);s.lineTo(-1,2);s.closePath()
for(let i=0;i<4;i++){const o=mesh(s,0x9642ff,.93,4);o.rotation.z=i*Math.PI/2}
}else{
const svg=new DOMParser().parseFromString(await (await fetch('/a/mark.svg')).text(),'image/svg+xml')
for(const p of svg.querySelectorAll('path')){
let s,x,y
const nums=p.getAttribute('d').match(/[A-Z]|[0-9]+/g)
const X=()=>x=Number(nums.shift())-120,Y=()=>y=102-Number(nums.shift())
while(nums.length){switch(nums.shift()){
case 'M':s=new T.Shape();s.moveTo(X(),Y());break
case 'H':s.lineTo(X(),y);break
case 'V':s.lineTo(x,Y());break
case 'L':s.lineTo(X(),Y());break
case 'C':s.bezierCurveTo(X(),Y(),X(),Y(),X(),Y());break
case 'Q':s.quadraticCurveTo(X(),Y(),X(),Y());break
case 'Z':s.closePath();mesh(s,p===svg.lastElementChild?0xffead1:0xff671f,2.4,32)
}}}}
const btn=host.querySelector('button')
let elapsed=0,prev=0,active=true,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,raf,dx=0,dy=0
function draw(t){
group.rotation.set((m?.28:-.24)+.1*Math.sin(t)+dy,(m?-.48+t: -.47+.24*Math.sin(t)) +dx,(m?-.18:.13)+.04*Math.sin(t))
renderer.render(scene,cam)}
function frame(now){
if(now-prev>=32){elapsed+=Math.min(now-prev,60);prev=now;draw(elapsed*.00055)}
raf=requestAnimationFrame(frame)}
function sync(){cancelAnimationFrame(raf);host.classList.toggle('still',paused);btn.setAttribute('aria-pressed',String(paused));if(active&&!paused&&!document.hidden)raf=requestAnimationFrame(frame)}
draw(0);host.append(renderer.domElement);host.classList.add('loaded');btn.hidden=false
btn.onclick=()=>{paused=!paused;sync()}
host.onpointermove=e=>{if(e.pointerType==='mouse'){const r=host.getBoundingClientRect();dx=((e.clientX-r.left)/r.width-.5)*.4;dy=((e.clientY-r.top)/r.height-.5)*.35}}
host.onpointerleave=()=>{dx=dy=0}
new IntersectionObserver(([e])=>{active=e.isIntersecting;sync()}).observe(host)
document.addEventListener('visibilitychange',sync);sync()

