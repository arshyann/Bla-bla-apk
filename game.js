const $=id=>document.getElementById(id);
const CARS=[
 {n:'Muscle',c:0xc0392b,max:34,acc:22,turn:2.2,arm:1},
 {n:'Sports',c:0x2980b9,max:42,acc:28,turn:2.5,arm:1.15},
 {n:'Tank truck',c:0x556b2f,max:24,acc:15,turn:1.7,arm:.6},
 {n:'Off-road SUV',c:0xd35400,max:31,acc:21,turn:2.6,arm:.8},
 {n:'Supercar',c:0x8e44ad,max:48,acc:32,turn:2.4,arm:1.35}];
CARS.forEach((c,i)=>$('car').add(new Option(c.n,i)));
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9aa7b0);scene.fog=new THREE.Fog(0x9aa7b0,60,220);
const cam=new THREE.PerspectiveCamera(70,1,.1,400);
const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.shadowMap.enabled=true;document.body.prepend(ren.domElement);
onresize=()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize();
scene.add(new THREE.HemisphereLight(0xffffff,0x444444,.7));
const sun=new THREE.DirectionalLight(0xffe2b0,.9);sun.position.set(40,80,20);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-100,right:100,top:100,bottom:-100});sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mats={};const mat=c=>mats[c]||(mats[c]=new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:.4}));
const boxG=new THREE.BoxGeometry(1,1,1);
function tex(draw,rx=1,ry=1,s=256){const c=document.createElement('canvas');c.width=c.height=s;draw(c.getContext('2d'),s);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;t.encoding=THREE.sRGBEncoding;return t}
function grain(x,s,n,a){for(let i=0;i<n;i++){const v=Math.random()*255|0;x.fillStyle=`rgba(${v},${v},${v},${a})`;x.fillRect(Math.random()*s,Math.random()*s,2,2)}}
const base=(c,extra)=>(x,s)=>{x.fillStyle=c;x.fillRect(0,0,s,s);grain(x,s,5000,.18);if(extra)extra(x,s)};
const asphalt=tex(base('#4b4d50',(x,s)=>{x.strokeStyle='#222a';for(let i=0;i<7;i++){let a=Math.random()*s,b=Math.random()*s;x.beginPath();x.moveTo(a,b);for(let j=0;j<6;j++)x.lineTo(a+=Math.random()*30-15,b+=Math.random()*30-15);x.stroke()}}),24,24);
const ribs=c=>tex(base(c,(x,s)=>{for(let i=0;i<s;i+=32){x.fillStyle='#0005';x.fillRect(i,0,10,s);x.fillStyle='#fff3';x.fillRect(i+10,0,4,s)}for(let i=0;i<25;i++){x.fillStyle='#7a3b1266';x.fillRect(Math.random()*s,Math.random()*s,4,Math.random()*50)}}),2,1);
const brick=tex(base('#7b7468',(x,s)=>{x.fillStyle='#0006';for(let y=0;y<s;y+=32){x.fillRect(0,y,s,3);for(let i=(y/32%2)*32;i<s;i+=64)x.fillRect(i,y,3,32)}}),3,2);
const hazard=tex(base('#f2b01e',(x,s)=>{x.fillStyle='#1b1b1b';for(let i=-s;i<s*2;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i+32,0);x.lineTo(i+32-s,s);x.lineTo(i-s,s);x.fill()}}),2,2);
function tbox(w,h,d,t,x,y,z){const m=new THREE.Mesh(boxG,new THREE.MeshStandardMaterial({map:t,roughness:.8,metalness:.15}));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;scene.add(m);return m}
function box(w,h,d,c,x,y,z,p=scene){const m=new THREE.Mesh(boxG,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
tbox(180,1,180,asphalt,0,-.5,0);
for(let i=-60;i<=60;i+=12){box(.4,.02,5,0xf2b01e,0,.02,i);box(5,.02,.4,0xf2b01e,i,.02,0)}
const walls=[];
function solid(x,z,w,d,h,c){tbox(w,h,d,c==0x7b7468||c==0x888888||c==0x44484c?brick:ribs("#"+c.toString(16).padStart(6,"0")),x,h/2,z);walls.push({x,z,w:w/2,d:d/2,h})}
[[0,-90,180,3],[0,90,180,3],[-90,0,3,180],[90,0,3,180]].forEach(a=>solid(...a,6,0x44484c));
[[-40,-35,14,5,5,0xa04030],[-22,-35,5,14,5,0x2e6f8e],[35,30,14,5,5,0x3d7a4a],[40,-40,20,18,9,0x7b7468],[-45,40,5,20,5,0xb5852a],[20,-15,4,4,8,0x888888],[-20,15,4,4,8,0x888888],[55,0,10,5,5,0x2e6f8e]].forEach(a=>solid(...a));
const ramps=[[0,35],[0,-45],[-55,0]];
ramps.forEach(([x,z])=>{const r=tbox(8,.4,10,hazard,x,1,z);r.rotation.x=-.2});
const sky=tex((x,s)=>{const gr=x.createLinearGradient(0,0,0,s);gr.addColorStop(0,'#3d5a80');gr.addColorStop(.5,'#f3c9a0');gr.addColorStop(.52,'#4a4540');gr.addColorStop(1,'#222');x.fillStyle=gr;x.fillRect(0,0,s,s);x.fillStyle='#fff';for(let i=0;i<6;i++)x.fillRect(i*45,70,18,8)});
sky.mapping=THREE.EquirectangularReflectionMapping;scene.background=sky;scene.environment=new THREE.PMREMGenerator(ren).fromEquirectangular(sky).texture;ren.outputEncoding=THREE.sRGBEncoding;asphalt.encoding=brick.encoding=hazard.encoding=sky.encoding=THREE.sRGBEncoding;
const tire=new THREE.CylinderGeometry(.6,.6,.5,24).rotateZ(Math.PI/2),rim=new THREE.CylinderGeometry(.36,.36,.52,16).rotateZ(Math.PI/2);
const rubber=new THREE.MeshStandardMaterial({color:0x111111,roughness:.9}),chrome=new THREE.MeshStandardMaterial({color:0xdddddd,metalness:1,roughness:.2}),glass=new THREE.MeshStandardMaterial({color:0x0d1b2a,metalness:.9,roughness:.05});
function profile(pts,w,m,p){const s=new THREE.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const geo=new THREE.ExtrudeGeometry(s,{depth:w,bevelSize:.14,bevelThickness:.14,bevelSegments:3}).rotateY(-Math.PI/2).translate(w/2,0,0);const o=new THREE.Mesh(geo,m);o.castShadow=true;p.add(o)}
function makeCar(i){const g=new THREE.Group(),paint=new THREE.MeshStandardMaterial({color:CARS[i].c,metalness:.75,roughness:.25}),h=[0,-.12,.45,.3,-.18][i],tall=i==2||i==3;
 profile([[-2.3,.6],[2.3,.6],[2.45,1],[2.1,1.25+h*.5],[.8,1.45+h],[-1.6,1.5+h],[-2.35,1.3+h]],2.1,paint,g);
 profile([[-1.5,1.55+h],[.8,1.5+h],[tall?.5:0,2.2+h],[tall?-1.5:-1,2.2+h]],1.7,glass,g);
 box(1.8,.12,tall?1.9:1,CARS[i].c,0,2.33+h,tall?-.5:-.5,g);box(.4,.04,1.3,0xf5f5f5,0,1.52+h,1.4,g).rotation.x=.12;
 box(2.5,.3,.3,0x222222,0,.7,2.4,g);box(2.5,.3,.3,0x222222,0,.7,-2.4,g);
 if(!tall){box(2.3,.1,.5,0x151515,0,1.95+h,-2.2,g);for(const s of[-.8,.8])box(.12,.5,.2,0x151515,s,1.7+h,-2.2,g)}
 box(.5,.3,.7,0x333333,0,2.5+h,-.1,g);for(const s of[-.13,.13])box(.12,.12,1.8,0x999999,s,2.55+h,.9,g);
 for(const s of[-.75,.75]){for(const[z,c]of[[2.56,0xfff2b0],[-2.56,0xff1515]]){const l=new THREE.Mesh(boxG,new THREE.MeshBasicMaterial({color:c}));l.scale.set(.45,.2,.06);l.position.set(s,1,z);g.add(l)}
  const ex=new THREE.Mesh(rim,chrome);ex.scale.set(.5,.4,.4);ex.rotation.y=Math.PI/2;ex.position.set(s*.7,.65,-2.55);g.add(ex)}
 g.wheels=[];for(const x of[-1.3,1.3])for(const z of[-1.5,1.55]){const w=new THREE.Group(),sp=new THREE.Group();sp.add(new THREE.Mesh(tire,rubber),new THREE.Mesh(rim,chrome));for(let k=0;k<3;k++){const b=box(.56,.66,.09,0x444444,0,0,0,sp);b.rotation.x=k*Math.PI/3}w.add(sp);w.position.set(x,.6,z);w.front=z>0;g.add(w);g.wheels.push(w)}
 scene.add(g);return g}
const soft=tex((x,s)=>{const gr=x.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gr.addColorStop(0,'#fff');gr.addColorStop(.4,'#fffa');gr.addColorStop(1,'#fff0');x.fillStyle=gr;x.fillRect(0,0,s,s)},1,1,64);
const parts=Array.from({length:350},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,transparent:true,depthWrite:false}));s.visible=false;s.v=new THREE.Vector3();s.t=0;scene.add(s);return s});let pi=0,shake=0;
function puff(pos,color,n,speed,life,size,grow,grav,glow){for(let i=0;i<n;i++){const s=parts[pi++%parts.length];s.position.copy(pos);s.v.set(Math.random()-.5,Math.random()-.3,Math.random()-.5).multiplyScalar(speed);s.material.color.set(color);s.material.blending=glow?THREE.AdditiveBlending:THREE.NormalBlending;s.t=s.life=life*(.6+Math.random()*.6);s.size=size;s.grow=grow;s.grav=grav;s.visible=true}}
const flash=new THREE.PointLight(0xff8833,0,35);scene.add(flash);
function explode(pos){puff(pos,0xfff0a0,6,3,.25,5,20,0,1);puff(pos,0xff6a00,30,16,.6,2.5,5,0,1);puff(pos,0xffc040,40,40,.6,.5,0,-35,1);puff(pos,0x2b2b2b,25,7,2.4,2,3,3,0);flash.position.copy(pos);flash.intensity=6;shake=Math.max(shake,Math.max(0,1.4-cam.position.distanceTo(pos)/50))}
const skidG=new THREE.PlaneGeometry(.45,1.1).rotateX(-Math.PI/2),skidM=new THREE.MeshBasicMaterial({color:0x050505,transparent:true,opacity:.55,depthWrite:false});
const skids=Array.from({length:600},()=>{const m=new THREE.Mesh(skidG,skidM);m.visible=false;scene.add(m);return m});let si=0;
function trail(c){if(c.y>0||Math.abs(c.v)<6)return;const f=[Math.sin(c.a),Math.cos(c.a)];for(const s of[-1.3,1.3]){const m=skids[si++%skids.length];m.position.set(c.x-f[0]*1.5+f[1]*s,.04,c.z-f[1]*1.5-f[0]*s);m.rotation.y=c.a;m.visible=true;if(Math.random()<.3)puff(m.position,0xcccccc,1,2,.9,1,3,1,0)}}
const P=[null,null];let me=0,conn=null,peer=null,playing=false,solo=false,shots=[],fx=[],last=0,sendT=0,score=[0,0];
function spawn(i,ci){if(P[i])scene.remove(P[i].m);P[i]={ci,m:makeCar(ci),x:0,z:i?60:-60,y:0,vy:0,a:i?Math.PI:0,v:0,hp:1000,boost:100,shield:0,cd:[0,0],dead:0,net:null}}
const pickups=[[-60,-60,0x2ecc71],[60,60,0x2ecc71],[0,0,0x3498db],[60,-65,0xf1c40f]].map(([x,z,c])=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(1.2),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,1.8,z);scene.add(m);return{m,c,wait:0}});
let ac;function beep(f,t,v=.08){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(30,ac.currentTime+t);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+t)}
const ballG=new THREE.SphereGeometry(.3,8,8);
function shoot(o,k){const p=P[o],m=new THREE.Mesh(ballG,new THREE.MeshBasicMaterial({color:k?0xff5500:0xffee66}));const sx=Math.sin(p.a),sz=Math.cos(p.a),sp=k?55:110;
 m.position.set(p.x+sx*3,p.y+1.8,p.z+sz*3);if(k)m.scale.setScalar(2.2);scene.add(m);shots.push({m,o,k,vx:sx*sp,vz:sz*sp,t:1.6});beep(k?140:420,k?.4:.08,.05);puff(m.position,0xffcc55,6,6,.12,1.2,2,0,1)}
const host=()=>me==0;
function send(o){if(conn&&conn.open)conn.send(o)}
function damage(i,d){const p=P[i];if(p.dead)return;p.hp-=d*CARS[p.ci].arm*(p.shield>0?.4:1);if(p.hp<=0){p.hp=0;p.dead=4;score[1-i]++}}
const keys={};let joy={x:0,y:0};
addEventListener('keydown',e=>{if(e.target.tagName!='INPUT')keys[e.code]=1});addEventListener('keyup',e=>keys[e.code]=0);
addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
ren.domElement.onpointerdown=e=>{if(e.pointerType=='mouse')keys.KeyF=1};addEventListener('pointerup',e=>{if(e.pointerType=='mouse')keys.KeyF=0});
document.querySelectorAll('#pad button').forEach(b=>{const k=b.dataset.k;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[k]=1};b.onpointerup=b.onpointercancel=()=>keys[k]=0});
const J=$('joy'),knob=J.firstElementChild;
function stick(e){const r=J.getBoundingClientRect();let x=(e.clientX-r.left-65)/50,y=(e.clientY-r.top-65)/50;const l=Math.max(1,Math.hypot(x,y));joy={x:x/l,y:y/l};knob.style.transform=`translate(${joy.x*40}px,${joy.y*40}px)`}
J.onpointerdown=e=>{J.setPointerCapture(e.pointerId);stick(e)};J.onpointermove=e=>{if(J.hasPointerCapture(e.pointerId))stick(e)};
J.onpointerup=J.onpointercancel=()=>{joy={x:0,y:0};knob.style.transform=''};
function drive(p,dt){const c=CARS[p.ci];
 const gas=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)||-joy.y;
 const st=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0)||-joy.x;
 const b=keys.ShiftLeft&&p.boost>0;p.boost=Math.max(0,Math.min(100,p.boost+(b?-35:12)*dt));
 p.st=st;p.dr=keys.Space?1:0;if(b)puff(new THREE.Vector3(p.x-Math.sin(p.a)*2.8,p.y+.7,p.z-Math.cos(p.a)*2.8),0x44aaff,3,2,.25,.9,1,0,1);
 p.v+=(gas*c.acc+(b?30:0))*dt;p.v*=Math.exp(-(keys.Space?1.4:gas?.25:1.2)*dt);p.v=Math.max(-c.max/2,Math.min(c.max*(b?1.4:1),p.v));
 p.a+=st*c.turn*(keys.Space?1.6:1)*Math.max(-1,Math.min(1,p.v/10))*dt;
 let x=p.x+Math.sin(p.a)*p.v*dt,z=p.z+Math.cos(p.a)*p.v*dt;
 for(const w of walls)if(p.y<w.h&&Math.abs(x-w.x)<w.w+1.8&&Math.abs(z-w.z)<w.d+1.8){x=p.x;z=p.z;p.v*=-.4}
 p.x=x;p.z=z;
 if(p.y<=0&&p.v>12&&ramps.some(r=>Math.abs(x-r[0])<4&&Math.abs(z-r[1])<5))p.vy=p.v*.38;
 p.vy-=30*dt;p.y+=p.vy*dt;if(p.y<0){p.y=0;p.vy=0}}
function update(dt){const p=P[me];
 if(!p.dead){drive(p,dt);
  [['KeyF',0,.18],['KeyE',1,2]].forEach(([k,w,cd])=>{p.cd[w]-=dt;if(keys[k]&&p.cd[w]<=0){p.cd[w]=cd;shoot(me,w);send({t:'f',k:w})} })}
 const q=P[1-me];if(q&&q.net){const n=q.net,f=Math.min(1,dt*12);q.x+=(n.x-q.x)*f;q.y+=(n.y-q.y)*f;q.z+=(n.z-q.z)*f;q.a+=Math.atan2(Math.sin(n.a-q.a),Math.cos(n.a-q.a))*f;q.v=n.v;q.st=n.st||0;q.dr=n.dr}
 shots=shots.filter(s=>{s.t-=dt;s.m.position.x+=s.vx*dt;s.m.position.z+=s.vz*dt;const at=s.m.position,e=P[1-s.o];
  const hit=e&&!e.dead&&Math.hypot(at.x-e.x,at.z-e.z)<2.8&&Math.abs(at.y-e.y-1.5)<2.5;
  const wall=walls.some(w=>Math.abs(at.x-w.x)<w.w&&Math.abs(at.z-w.z)<w.d);
  if(s.k){puff(at,0xff8a20,2,2,.2,1.2,1,0,1);puff(at,0x777777,1,1,1.2,.8,3,1,0)}else puff(at,0xffdd66,1,0,.08,.7,0,0,1);
  if(hit||wall||s.t<0){if(s.k){explode(at);beep(70,.7,.2);if(host()&&e&&!e.dead){const d=Math.hypot(at.x-e.x,at.z-e.z);if(d<9)damage(1-s.o,hit?160:100*(1-d/9))}}else if(hit||wall){puff(at,0xffd040,16,28,.35,.35,0,-35,1);beep(90,.1);if(hit&&host())damage(1-s.o,35)}scene.remove(s.m);s.m.material.dispose();return false}return true});
 pickups.forEach((u,j)=>{u.m.rotation.y+=dt*2;if(host()){u.wait-=dt;if(u.wait<=0)P.forEach(c=>{if(u.wait<=0&&c&&!c.dead&&Math.hypot(c.x-u.m.position.x,c.z-u.m.position.z)<3.5){u.wait=15;if(j<2)c.hp=Math.min(1000,c.hp+300);else if(j==2)c.shield=10;else{c.boost=100;c.bg=(c.bg||0)+1}}})}u.m.visible=u.wait<=0});
 if(host())P.forEach((c,i)=>{if(!c)return;c.shield-=dt;if(c.dead){c.dead-=dt;if(c.dead<=0){c.dead=0;c.hp=1000;c.rs=(c.rs||0)+1;if(i==me)reset(c,i)}}});
 P.forEach(c=>{if(!c)return;if(c.dead&&!c.was){explode(c.m.position);explode(c.m.position);beep(70,1,.2)}c.was=c.dead;c.m.visible=!c.dead;c.m.position.set(c.x,c.y,c.z);c.m.rotation.y=c.a;c.m.wheels.forEach(w=>{w.children[0].rotation.x+=c.v*dt*1.7;if(w.front)w.rotation.y=(c.st||0)*.45});c.m.rotation.z=-(c.st||0)*Math.min(1,Math.abs(c.v)/30)*.07;if(c.dr&&!c.dead)trail(c);if(c.hp<400&&!c.dead&&Math.random()<.1)puff(c.m.position,0x222222,1,1,1.5,1.5,2,5,0)});
 for(const s of parts)if(s.visible){s.t-=dt;if(s.t<=0){s.visible=false;continue}s.v.y+=s.grav*dt;s.position.addScaledVector(s.v,dt);s.scale.setScalar(s.size+s.grow*(s.life-s.t));s.material.opacity=Math.min(1,s.t/s.life*1.5)}
 flash.intensity*=Math.exp(-dt*8);
 sendT+=dt;if(sendT>.05){sendT=0;send({t:'s',x:p.x,y:p.y,z:p.z,a:p.a,v:p.v,st:p.st,dr:p.dr});if(host())send({t:'h',p:P.map(c=>c&&[c.hp,c.dead,c.shield,c.rs||0,c.bg||0]),u:pickups.map(u=>u.wait),sc:score})}
 cam.position.lerp(new THREE.Vector3(p.x-Math.sin(p.a)*12,p.y+7,p.z-Math.cos(p.a)*12),1-Math.exp(-dt*6));shake*=Math.exp(-dt*5);cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake;cam.lookAt(p.x,p.y+2,p.z);
 $('bar').firstElementChild.style.width=p.hp/10+'%';
 $('top').textContent=solo?'Practice':`You ${score[me]} : ${score[1-me]} Friend`;
 $('info').textContent=p.dead?'Destroyed! Respawning…':`HP ${Math.ceil(p.hp)}  Speed ${Math.abs(p.v*3.6)|0}  Boost ${p.boost|0}${p.shield>0?'  Shield on':''}`}
function reset(c,i){c.x=(Math.random()-.5)*60;c.z=i?70:-70;c.a=i?Math.PI:0;c.v=c.y=c.vy=0}
function loop(t){if(!playing)return;update(Math.min(.05,(t-last)/1000||0));last=t;ren.render(scene,cam);requestAnimationFrame(loop)}
function start(){$('menu').hidden=true;$('hud').hidden=false;if(!playing){playing=true;requestAnimationFrame(loop)}}
function lost(msg){playing=false;$('hud').hidden=true;$('menu').hidden=false;$('status').textContent=msg+' Reload the page to play again.'}
const ci=()=>+$('car').value;
function data(d){if(!d)return;
 if(d.t=='hi'){const c=CARS[d.c]?d.c:0;spawn(1-me,c);if(host())send({t:'hi',c:ci()});start()}
 const q=P[1-me];if(!q)return;
 if(d.t=='s')q.net=d;
 if(d.t=='f'){const k=d.k?1:0,now=performance.now();if(!q.dead&&now-(q['f'+k]||0)>(k?1800:120)){q['f'+k]=now;shoot(1-me,k)}}
 if(d.t=='h'&&!host()){score=d.sc;d.u.forEach((w,i)=>pickups[i].wait=w);d.p.forEach((a,i)=>{const c=P[i];if(!a||!c)return;[c.hp,c.dead,c.shield]=a;if(i==me){if(a[3]!=(c.rs||0))reset(c,i);if(a[4]!=(c.bg||0))c.boost=100}c.rs=a[3];c.bg=a[4]})}}
function wire(c){conn=c;c.on('data',data);c.on('close',()=>lost('Disconnected.'));c.on('error',()=>lost('Connection error.'))}
function full(){const d=document.documentElement;Promise.resolve(d.requestFullscreen&&d.requestFullscreen()).then(()=>screen.orientation.lock('landscape')).catch(()=>{})}
function net(asHost){full();const code=$('code').value.trim();if(!asHost&&!/^\d{6}$/.test(code)){$('status').textContent='Type the 6-digit code first.';return}
 ac=ac||new AudioContext();$('host').disabled=$('join').disabled=$('practice').disabled=true;me=asHost?0:1;spawn(me,ci());$('status').textContent='Connecting…';
 const num=String(100000+Math.random()*900000|0);peer=asHost?new Peer('scrapduel-'+num):new Peer();
 peer.on('error',e=>lost('Connection failed: '+e.type+'.'));
 peer.on('open',id=>{if(asHost){$('status').textContent='Room code: '+num+'. Waiting for your friend…';$('copy').hidden=false;$('copy').onclick=()=>navigator.clipboard.writeText(num)}
  else{const c=peer.connect('scrapduel-'+code,{reliable:true});wire(c);c.on('open',()=>send({t:'hi',c:ci()}))}});
 if(asHost)peer.on('connection',c=>{if(conn){c.close();return}wire(c)})}
$('host').onclick=()=>net(true);$('join').onclick=()=>net(false);
$('practice').onclick=()=>{full();ac=ac||new AudioContext();solo=true;me=0;spawn(0,ci());spawn(1,2);start()};
