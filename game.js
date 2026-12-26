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
function box(w,h,d,c,x,y,z,p=scene){const m=new THREE.Mesh(boxG,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
box(180,1,180,0x6b6f72,0,-.5,0);
for(let i=-60;i<=60;i+=12){box(.4,.02,5,0xf2b01e,0,.02,i);box(5,.02,.4,0xf2b01e,i,.02,0)}
const walls=[];
function solid(x,z,w,d,h,c){box(w,h,d,c,x,h/2,z);walls.push({x,z,w:w/2,d:d/2,h})}
[[0,-90,180,3],[0,90,180,3],[-90,0,3,180],[90,0,3,180]].forEach(a=>solid(...a,6,0x44484c));
[[-40,-35,14,5,5,0xa04030],[-22,-35,5,14,5,0x2e6f8e],[35,30,14,5,5,0x3d7a4a],[40,-40,20,18,9,0x7b7468],[-45,40,5,20,5,0xb5852a],[20,-15,4,4,8,0x888888],[-20,15,4,4,8,0x888888],[55,0,10,5,5,0x2e6f8e]].forEach(a=>solid(...a));
const ramps=[[0,35],[0,-45],[-55,0]];
ramps.forEach(([x,z])=>{const r=box(8,.4,10,0xf2b01e,x,1,z);r.rotation.x=-.2});
const wheelG=new THREE.CylinderGeometry(.55,.55,.45,14).rotateZ(Math.PI/2);
function makeCar(i){const g=new THREE.Group(),c=CARS[i].c,big=i==2||i==3;
 box(2.4,big?1:.7,4.4,c,0,big?1.2:.9,0,g);box(2,.7,big?2.4:1.8,0x1b2b3a,0,big?2:1.55,-.3,g);box(.35,.35,2,0x222222,0,big?2.6:2.1,.7,g);
 for(const s of[-.8,.8]){box(.4,.25,.1,0xfff6c0,s,1,2.22,g);box(.4,.25,.1,0xff2020,s,1,-2.22,g)}
 g.wheels=[];for(const x of[-1.3,1.3])for(const z of[-1.5,1.5]){const w=new THREE.Mesh(wheelG,mat(0x151515));w.position.set(x,.55,z);g.add(w);g.wheels.push(w)}
 scene.add(g);return g}
const P=[null,null];let me=0,conn=null,peer=null,playing=false,solo=false,shots=[],fx=[],last=0,sendT=0,score=[0,0];
function spawn(i,ci){if(P[i])scene.remove(P[i].m);P[i]={ci,m:makeCar(ci),x:0,z:i?60:-60,y:0,vy:0,a:i?Math.PI:0,v:0,hp:1000,boost:100,shield:0,cd:[0,0],dead:0,net:null}}
const pickups=[[-60,-60,0x2ecc71],[60,60,0x2ecc71],[0,0,0x3498db],[60,-65,0xf1c40f]].map(([x,z,c])=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(1.2),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,1.8,z);scene.add(m);return{m,c,wait:0}});
let ac;function beep(f,t,v=.08){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(30,ac.currentTime+t);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+t)}
const ballG=new THREE.SphereGeometry(.3,8,8);
function shoot(o,k){const p=P[o],m=new THREE.Mesh(ballG,new THREE.MeshBasicMaterial({color:k?0xff5500:0xffee66}));const sx=Math.sin(p.a),sz=Math.cos(p.a),sp=k?55:110;
 m.position.set(p.x+sx*3,p.y+1.8,p.z+sz*3);if(k)m.scale.setScalar(2.2);scene.add(m);shots.push({m,o,k,vx:sx*sp,vz:sz*sp,t:1.6});beep(k?140:420,k?.4:.08,.05)}
function boom(pos,n,s){for(let i=0;i<n;i++){const m=new THREE.Mesh(ballG,new THREE.MeshBasicMaterial({color:i%2?0xff7a00:0x444444}));m.position.copy(pos);scene.add(m);fx.push({m,t:.6,v:new THREE.Vector3((Math.random()-.5)*s,Math.random()*s,(Math.random()-.5)*s)})}}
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
 const q=P[1-me];if(q&&q.net){const n=q.net,f=Math.min(1,dt*12);q.x+=(n.x-q.x)*f;q.y+=(n.y-q.y)*f;q.z+=(n.z-q.z)*f;q.a+=Math.atan2(Math.sin(n.a-q.a),Math.cos(n.a-q.a))*f;q.v=n.v}
 shots=shots.filter(s=>{s.t-=dt;s.m.position.x+=s.vx*dt;s.m.position.z+=s.vz*dt;const at=s.m.position,e=P[1-s.o];
  const hit=e&&!e.dead&&Math.hypot(at.x-e.x,at.z-e.z)<2.8&&Math.abs(at.y-e.y-1.5)<2.5;
  const wall=walls.some(w=>Math.abs(at.x-w.x)<w.w&&Math.abs(at.z-w.z)<w.d);
  if(hit||wall||s.t<0){if(hit||wall){boom(at,s.k?14:4,s.k?18:7);beep(90,.2)}if(hit&&host())damage(1-s.o,s.k?160:35);scene.remove(s.m);s.m.material.dispose();return false}return true});
 pickups.forEach((u,j)=>{u.m.rotation.y+=dt*2;if(host()){u.wait-=dt;if(u.wait<=0)P.forEach(c=>{if(u.wait<=0&&c&&!c.dead&&Math.hypot(c.x-u.m.position.x,c.z-u.m.position.z)<3.5){u.wait=15;if(j<2)c.hp=Math.min(1000,c.hp+300);else if(j==2)c.shield=10;else{c.boost=100;c.bg=(c.bg||0)+1}}})}u.m.visible=u.wait<=0});
 if(host())P.forEach((c,i)=>{if(!c)return;c.shield-=dt;if(c.dead){c.dead-=dt;if(c.dead<=0){c.dead=0;c.hp=1000;c.rs=(c.rs||0)+1;if(i==me)reset(c,i)}}});
 P.forEach(c=>{if(!c)return;if(c.dead&&!c.was){boom(c.m.position,40,25);beep(70,1,.2)}c.was=c.dead;c.m.visible=!c.dead;c.m.position.set(c.x,c.y,c.z);c.m.rotation.y=c.a;c.m.wheels.forEach(w=>w.rotation.x+=c.v*dt*1.8);if(c.hp<400&&!c.dead&&Math.random()<.1)boom(c.m.position,1,4)});
 fx=fx.filter(f=>{f.t-=dt;f.m.position.addScaledVector(f.v,dt);if(f.t<0){scene.remove(f.m);f.m.material.dispose();return false}return true});
 sendT+=dt;if(sendT>.05){sendT=0;send({t:'s',x:p.x,y:p.y,z:p.z,a:p.a,v:p.v});if(host())send({t:'h',p:P.map(c=>c&&[c.hp,c.dead,c.shield,c.rs||0,c.bg||0]),u:pickups.map(u=>u.wait),sc:score})}
 cam.position.lerp(new THREE.Vector3(p.x-Math.sin(p.a)*12,p.y+7,p.z-Math.cos(p.a)*12),Math.min(1,dt*5));cam.lookAt(p.x,p.y+2,p.z);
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
function net(asHost){const code=$('code').value.trim();if(!asHost&&!code){$('status').textContent='Type the room ID first.';return}
 ac=ac||new AudioContext();$('host').disabled=$('join').disabled=$('practice').disabled=true;me=asHost?0:1;spawn(me,ci());$('status').textContent='Connecting…';
 peer=new Peer();
 peer.on('error',e=>lost('Connection failed: '+e.type+'.'));
 peer.on('open',id=>{if(asHost){$('status').textContent='Room ID: '+id+'  Waiting for your friend…';$('copy').hidden=false;$('copy').onclick=()=>navigator.clipboard.writeText(id)}
  else{const c=peer.connect(code,{reliable:true});wire(c);c.on('open',()=>send({t:'hi',c:ci()}))}});
 if(asHost)peer.on('connection',c=>{if(conn){c.close();return}wire(c)})}
$('host').onclick=()=>net(true);$('join').onclick=()=>net(false);
$('practice').onclick=()=>{ac=ac||new AudioContext();solo=true;me=0;spawn(0,ci());spawn(1,2);start()};
