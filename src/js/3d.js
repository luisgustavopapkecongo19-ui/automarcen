/* ===================== 3D ===================== */
let T=null, dirty3D=true, open3D=false, openV=0, loop3D=false, need3D=true;
let expl3D=false, explV=0, xray3D=false, luz3D="normal";
function init3D(){
  if(T) return T; if(!window.THREE) return null;
  const canvas=$("#c3d");
  let renderer; try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(_){return null}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputEncoding=THREE.sRGBEncoding;
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(32,1,1,5000);
  const controls=new THREE.OrbitControls(camera,canvas); controls.enableDamping=true; controls.dampingFactor=.12; controls.maxPolarAngle=Math.PI*.495;
  const hemi=new THREE.HemisphereLight(0xffffff,0x8d8577,.72); scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xffffff,.78); sun.position.set(-160,320,260); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-.0004;
  Object.assign(sun.shadow.camera,{left:-400,right:400,top:400,bottom:-400,near:1,far:1200}); scene.add(sun); scene.add(sun.target);
  const fill=new THREE.DirectionalLight(0xffffff,.25); fill.position.set(200,120,180); scene.add(fill);
  const lamp=new THREE.PointLight(0xffc27a,0,0,2); scene.add(lamp); // luminária da noite
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),new THREE.ShadowMaterial({opacity:.16})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),new THREE.ShadowMaterial({opacity:.08})); wall.position.z=-.5; wall.receiveShadow=true; scene.add(wall);
  const group=new THREE.Group(); scene.add(group);
  T={renderer,scene,camera,controls,group,doors:[],drawers:[],sun,hemi,fill,lamp};
  new ResizeObserver(()=>size3D()).observe(canvas.parentElement);
  setupMove3D(canvas);
  return T;
}
function size3D(){if(!T) return; need3D=true; const r=$("#c3d").getBoundingClientRect(); if(!r.width) return; T.renderer.setSize(r.width,r.height,false); T.camera.aspect=r.width/r.height; T.camera.updateProjectionMatrix()}
const matCache={};
let woodTex=null;
function makeWoodTex(){ // veio de madeira desenhado em canvas (sem baixar imagens)
  const cv=document.createElement("canvas"); cv.width=256; cv.height=1024; const x=cv.getContext("2d");
  x.fillStyle="#fff"; x.fillRect(0,0,256,1024);
  let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let k=0;k<140;k++){
    const x0=rnd()*256, a=.025+rnd()*.07, w=.5+rnd()*1.6, ph=rnd()*6, fr=.002+rnd()*.004, amp=.5+rnd()*3;
    x.strokeStyle=`rgba(60,35,15,${a})`; x.lineWidth=w; x.beginPath();
    for(let y=0;y<=1024;y+=16){const xx=x0+Math.sin(y*fr+ph)*amp+Math.sin(y*fr*3.1+ph)*amp*.3; y?x.lineTo(xx,y):x.moveTo(xx,y)}
    x.stroke();
  }
  const t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t;
}
function mat3(hex,kind){
  const key=hex+kind; if(matCache[key]) return matCache[key];
  const c=new THREE.Color(hex).convertSRGBToLinear();
  const wood=WOOD.has(hex)&&kind!=="metal"&&kind!=="back"&&kind!=="groove";
  if(wood&&!woodTex) woodTex=makeWoodTex();
  const m=kind==="metal"?new THREE.MeshStandardMaterial({color:0xa9adb3,metalness:.85,roughness:.28}):new THREE.MeshStandardMaterial({color:c,roughness:kind==="front"?.5:.68,metalness:0,map:wood?woodTex:null});
  return matCache[key]=m;
}
let EDGE_M=null; const edgeMat=()=>EDGE_M||(EDGE_M=new THREE.LineBasicMaterial({color:0x000000,transparent:true,opacity:.18}));
const geoC=new Map(); // caixas iguais (laterais, gavetas, portas) reaproveitam a mesma geometria
function boxGeo(w,h,d){const k=w.toFixed(1)+"|"+h.toFixed(1)+"|"+d.toFixed(1); let g=geoC.get(k); if(!g){g=new THREE.BoxGeometry(w,h,d); g.userData.cached=1; geoC.set(k,g)} return g}
function edgeGeo(g){if(!g.userData.edges){g.userData.edges=new THREE.EdgesGeometry(g); g.userData.edges.userData.cached=1} return g.userData.edges}
function build3D(){
  const t=init3D(); if(!t) return false;
  while(t.group.children.length){const o=t.group.children.pop(); o.traverse(x=>{if(x.geometry&&!x.geometry.userData.cached) x.geometry.dispose()})}
  if(geoC.size>3000){for(const g of geoC.values()){g.dispose(); if(g.userData.edges) g.userData.edges.dispose()} geoC.clear()}
  t.doors=[]; t.drawers=[]; t.slides=[];
  const mods=P.items.filter(i=>i.t==="mod"&&visible(i));
  for(const m of mods){
    const g=modGeom(m), ox=m.x, oy=-(m.y+m.H), fb=(FIN[m.fb]||FIN[0])[1], ff=(FIN[m.ff]||FIN[0])[1];
    const doors={}, drawers={}, first=t.group.children.length;
    for(const b of g.boxes){
      const hex=b.kind==="front"?ff:b.kind==="back"?"#d9d4cb":b.kind==="groove"?"#1f1d1b":fb;
      let geo;
      if(b.kind==="rod"){geo=new THREE.CylinderGeometry(b.h/20,b.h/20,Math.max(.05,b.w/10),18); geo.rotateZ(Math.PI/2)}
      else geo=boxGeo(Math.max(.05,b.w/10),Math.max(.05,b.h/10),Math.max(.05,b.d/10));
      const mesh=new THREE.Mesh(geo,mat3(hex,b.kind==="rod"?"metal":b.kind)); mesh.castShadow=true; mesh.receiveShadow=true;
      if(b.kind!=="metal"&&b.kind!=="back"&&b.kind!=="rod"&&b.kind!=="groove") mesh.add(new THREE.LineSegments(edgeGeo(geo),edgeMat()));
      const wx=ox+(b.x+b.w/2)/10, wy=oy+(b.y+b.h/2)/10, wz=(b.z+b.d/2)/10;
      if(b.door){
        let grp=doors[b.door.id];
        if(!grp){grp=new THREE.Group(); grp.position.set(ox+b.door.hx/10,0,g.D/10); grp.userData.sign=b.door.sign; t.group.add(grp); t.doors.push(grp); doors[b.door.id]=grp}
        mesh.position.set(wx-grp.position.x,wy,wz-grp.position.z); grp.add(mesh);
      } else if(b.slide){
        let grp=doors["s"+b.slide.id];
        if(!grp){grp=new THREE.Group(); grp.userData.dx=b.slide.dx/10; t.group.add(grp); t.slides.push(grp); doors["s"+b.slide.id]=grp}
        mesh.position.set(wx,wy,wz); grp.add(mesh);
      } else if(b.drawer){
        let grp=drawers[b.drawer];
        if(!grp){grp=new THREE.Group(); grp.userData.out=b.out/10; t.group.add(grp); t.drawers.push(grp); drawers[b.drawer]=grp}
        mesh.position.set(wx,wy,wz); grp.add(mesh);
      } else { mesh.position.set(wx,wy,wz); t.group.add(mesh) }
    }
    addHardware(g,doors,drawers);
    markExplode(t.group.children.slice(first),{x:ox+g.W/20,y:oy+g.H/20,z:g.D/20},g);
    for(const o of t.group.children.slice(first)) o.userData.mid=m.id; // para tocar e mover o móvel no 3D
  }
  // desenho 2D na parede (linhas, retângulos, círculos, traços) e retângulos com profundidade como sólidos
  const pos=[], cols=[], tmp=new THREE.Color();
  const seg=(a,b,hex)=>{pos.push(a[0],-a[1],.25,b[0],-b[1],.25); tmp.set(hex); cols.push(tmp.r,tmp.g,tmp.b,tmp.r,tmp.g,tmp.b)};
  let sketch=0;
  for(const it of P.items){
    if(!visible(it)||it.t==="mod"||it.t==="dim"||it.t==="text") continue;
    if(it.t==="rect"&&+it.dep>0){
      const x0=Math.min(it.a[0],it.b[0]),x1=Math.max(it.a[0],it.b[0]),y0=Math.min(it.a[1],it.b[1]),y1=Math.max(it.a[1],it.b[1]), d=+it.dep;
      const c=itemCol(it), hex=c==="auto"?SOLID:c;
      const geo=new THREE.BoxGeometry(Math.max(.05,x1-x0),Math.max(.05,y1-y0),d);
      const mesh=new THREE.Mesh(geo,mat3(hex,"body")); mesh.castShadow=mesh.receiveShadow=true;
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo),edgeMat()));
      mesh.position.set((x0+x1)/2,-(y0+y1)/2,d/2); t.group.add(mesh); continue;
    }
    const c=itemCol(it), hex=c==="auto"?"#3a3f47":c;
    for(const pr of prims(it)){
      if(pr.k==="line") seg(pr.a,pr.b,hex);
      else if(pr.k==="poly"){const q=pr.pts; for(let i=0;i<q.length;i++){const j=(i+1)%q.length; if(!pr.close&&j===0) break; seg(q[i],q[j],hex)}}
      else if(pr.k==="path"){for(let i=1;i<pr.pts.length;i++) seg(pr.pts[i-1],pr.pts[i],hex)}
      else if(pr.k==="circle"){const n=48; for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2; seg([pr.c[0]+Math.cos(a0)*pr.r,pr.c[1]+Math.sin(a0)*pr.r],[pr.c[0]+Math.cos(a1)*pr.r,pr.c[1]+Math.sin(a1)*pr.r],hex)}}
    }
    if(isOutline(it)) sketch++;
  }
  if(pos.length){
    const geo=new THREE.BufferGeometry(); geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute("color",new THREE.Float32BufferAttribute(cols,3));
    t.group.add(new THREE.LineSegments(geo,new THREE.LineBasicMaterial({vertexColors:true})));
  }
  const solids=P.items.some(i=>i.t==="rect"&&visible(i)&&+i.dep>0);
  show3DEmpty(mods.length||solids||pos.length?null:"empty");
  $("#b3d").hidden=!sketch;
  for(const o of t.group.children) if(!o.userData.base) o.userData.base=o.position.clone();
  buildRoom(t);
  dirty3D=false; applyXray(); applyLuz(); applyOpen(); need3D=true; return true;
}
/* ferragens para o raio-X: copos de dobradiça nas portas e trilhos das corrediças nas gavetas.
   Ficam escondidas na vista normal e aparecem quando o raio-X está ligado. */
function addHardware(g,doors,drawers){
  const mt=mat3("#a9adb3","metal"), used=new Set();
  for(const h of g.holes||[]){
    if(h.kind!=="hinge") continue;
    const grp=Object.values(doors).find(d=>!used.has(d)&&d.children.length&&Math.abs(d.children[0].geometry.parameters.height-h.h/10)<.2&&Math.abs(d.children[0].geometry.parameters.width-h.lw/10)<.2);
    if(!grp) continue; used.add(grp);
    const leaf=grp.children[0], lp=leaf.position, pr=leaf.geometry.parameters, lw=pr.width, lh=pr.height, ld=pr.depth, sg=grp.userData.sign;
    const ys=typeof hingeYs==="function"?hingeYs(Math.round(h.h),h.n):[h.h/2];
    const xs=sg>0?lp.x-lw/2+2.25:lp.x+lw/2-2.25;
    for(const y of ys){
      const cup=new THREE.Mesh(new THREE.CylinderGeometry(1.75,1.75,1.2,20),mt); cup.rotation.x=Math.PI/2;
      cup.position.set(xs,lp.y-lh/2+y/10,lp.z-ld/2-.5); cup.userData.hw=1; cup.visible=false; grp.add(cup);
      const arm=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.6,4.5),mt); arm.position.set(xs-sg*1.6,lp.y-lh/2+y/10,lp.z-ld/2-2.6); arm.userData.hw=1; arm.visible=false; grp.add(arm);
    }
  }
  for(const grp of Object.values(drawers)){
    const b=new THREE.Box3(); grp.children.forEach(c=>b.expandByObject(c)); if(b.isEmpty()) continue;
    const L=Math.max(5,(b.max.z-b.min.z)-3);
    for(const x of [b.min.x-.65,b.max.x+.65]){
      const r=new THREE.Mesh(new THREE.BoxGeometry(1.2,3.5,L),mt); r.position.set(x,b.min.y+2.5,b.min.z+L/2); r.userData.hw=1; r.visible=false; grp.add(r);
    }
  }
}
/* vista explodida: cada peça se afasta do centro do móvel; portas, gavetas e folhas de correr vão para a frente */
function markExplode(objs,c,g){
  const k=.55;
  for(const o of objs){
    const b=new THREE.Box3(); o.traverse(x=>{if(x.isMesh&&!x.userData.hw) b.expandByObject(x)}); if(b.isEmpty()) continue;
    const p=b.getCenter(new THREE.Vector3()), front=o.userData.sign!==undefined||o.userData.out!==undefined||o.userData.dx!==undefined;
    o.userData.ex=new THREE.Vector3((p.x-c.x)*k,(p.y-c.y)*k,front?Math.max(14,g.D/10*.7):(p.z-c.z)*k);
  }
}
function applyXray(){
  if(!T) return; need3D=true;
  T.group.traverse(o=>{
    if(o.userData.hw){o.visible=xray3D; return}
    if(!o.isMesh||!o.material||o.material.metalness>.5) return;
    const m=o.material; m.transparent=xray3D; m.opacity=xray3D?.2:1; m.depthWrite=!xray3D; m.needsUpdate=true;
    o.castShadow=!xray3D;
  });
}
/* luz do ambiente: manhã (clara e fria), tarde (quente e baixa), noite (escura, com luminária) */
const LUZ={
  normal:{hemi:[0xffffff,0x8d8577,.72],sun:[0xffffff,.78,[-160,320,260]],fill:.25,lamp:0,bg:""},
  manha:{hemi:[0xeef5ff,0x9aa3a8,.82],sun:[0xfff6e8,.95,[-280,240,300]],fill:.3,lamp:0,bg:"linear-gradient(#e6effa,#f6f4ef)"},
  tarde:{hemi:[0xffe2c2,0x7a5a40,.55],sun:[0xffb36b,1,[320,120,220]],fill:.12,lamp:0,bg:"linear-gradient(#f3cfa6,#efe1cf)"},
  noite:{hemi:[0x55637e,0x1c1a18,.3],sun:[0x9fb4d9,.1,[-160,320,260]],fill:.05,lamp:1.3,bg:"linear-gradient(#161c28,#2a2520)"}
};
function applyLuz(){
  if(!T) return; need3D=true; const L=LUZ[luz3D]||LUZ.normal;
  T.hemi.color.setHex(L.hemi[0]); T.hemi.groundColor.setHex(L.hemi[1]); T.hemi.intensity=L.hemi[2];
  T.sun.color.setHex(L.sun[0]); T.sun.intensity=L.sun[1]; T.fill.intensity=L.fill; T.lamp.intensity=L.lamp;
  const c=T.sun.target.position; T.sun.position.set(c.x+L.sun[2][0],c.y+L.sun[2][1],c.z+L.sun[2][2]);
  const box=new THREE.Box3().setFromObject(T.group);
  if(!box.isEmpty()){const cc=box.getCenter(new THREE.Vector3()), sz=box.getSize(new THREE.Vector3()); T.lamp.position.set(cc.x+sz.x*.15,box.max.y+50,box.max.z+Math.max(90,sz.y*.8))}
  const st=$("#v-3d .stage"); if(st) st.style.background=roomPhoto?`center/cover no-repeat url(${roomPhoto})`:L.bg;
  $$("[data-luz]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.luz===luz3D)));
}
function show3DEmpty(kind){
  const e=$("#e3d"), b=$("#e3dBody"); if(!kind){e.hidden=true; return}
  const drawn=hasDrawing();
  b.innerHTML=kind==="wait"?`<h3>Carregando o 3D…</h3><p>Só na primeira vez.</p>`:kind==="fail"?`<h3>O 3D não abriu neste aparelho</h3><p>O navegador não liberou o modo 3D (WebGL). O desenho, as peças e o orçamento continuam funcionando.</p>`
    :kind==="load"?`<h3>O 3D não carregou</h3><p>Verifique a internet e abra a aba 3D de novo.</p><button class="btn pri" onclick="location.reload()">Recarregar página</button>`
    :`<h3>Nenhum móvel no projeto</h3><p>O 3D mostra os móveis do projeto. Insira um modelo pronto${drawn?" ou transforme o armário que você desenhou em móvel":""}.</p><div class="row" style="justify-content:center"><button class="btn pri" data-go="insert">Inserir móvel</button>${drawn?`<button class="btn" data-go="conv">Gerar do desenho</button>`:""}</div>`;
  e.hidden=false;
}
function applyOpen(){if(!T) return; need3D=true;
  for(const o of T.group.children){const b=o.userData.base; if(!b) continue; o.position.copy(b); if(o.userData.ex&&explV) o.position.addScaledVector(o.userData.ex,explV); if(mv3&&mv3.off&&o.userData.mid===mv3.id) o.position.add(mv3.off)}
  for(const d of T.doors) d.rotation.y=-d.userData.sign*openV*1.75; for(const d of T.drawers) d.position.z+=openV*d.userData.out; for(const d of T.slides||[]) d.position.x+=openV*d.userData.dx;
  updSelBox3D()}
function cam3D(kind){ need3D=true;
  if(!T) return; const box=new THREE.Box3().setFromObject(T.group); if(box.isEmpty()) return;
  const c=box.getCenter(new THREE.Vector3()), sz=box.getSize(new THREE.Vector3());
  const vt=Math.tan(T.camera.fov*Math.PI/360), ht=vt*(T.camera.aspect||1);
  const w=kind==="front"?sz.x:Math.hypot(sz.x,sz.z), h=kind==="top"?Math.hypot(sz.z,sz.y):sz.y+sz.z*.5;
  const d=Math.max(h*1.18/(2*vt), w*1.12/(2*ht), 60/(2*vt));
  const dir=kind==="front"?new THREE.Vector3(0,.08,1):kind==="top"?new THREE.Vector3(0,1,.35):new THREE.Vector3(-.55,.42,1);
  dir.normalize(); T.camera.position.copy(c).addScaledVector(dir,d+sz.z/2); T.controls.target.copy(c); T.camera.near=1; T.camera.far=d*10; T.camera.updateProjectionMatrix(); T.controls.update();
  T.sun.target.position.copy(c); T.sun.position.set(c.x-160,c.y+320,c.z+260);
}
function tick3D(){
  if(curView!=="3d"){loop3D=false; return}
  const target=open3D?1:0, et=expl3D?1:0, rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const moving=Math.abs(openV-target)>.002||Math.abs(explV-et)>.002;
  if(moving){openV+=rm?(target-openV):(target-openV)*.14; explV+=rm?(et-explV):(et-explV)*.12; applyOpen()}
  // desenha só quando algo muda (girar, abrir portas, trocar o projeto): poupa bateria e deixa o celular leve
  const moved=T.controls.update();
  if(moved||need3D||moving){T.renderer.render(T.scene,T.camera); need3D=false}
  requestAnimationFrame(tick3D);
}
function snapshot3D(){
  const t=init3D(); if(!t) return null;
  if(dirty3D||!t.group.children.length) build3D(); if(!t.group.children.length) return null;
  const prevSize=t.renderer.getSize(new THREE.Vector2()), prevPos=t.camera.position.clone(), prevTgt=t.controls.target.clone(), prevAsp=t.camera.aspect, prevOpen=openV;
  const prevEx=explV, prevX=xray3D, prevL=luz3D, sb=t.selBox, sbv=sb&&sb.visible; if(sb) sb.visible=false; openV=0; explV=0; luz3D="normal"; applyLuz(); if(xray3D){xray3D=false; applyXray()} applyOpen();
  t.renderer.setPixelRatio(1); t.renderer.setSize(1400,1000,false); t.camera.aspect=1.4; t.camera.updateProjectionMatrix(); cam3D("iso");
  t.renderer.setClearColor(0xf4f5f7,1); t.renderer.render(t.scene,t.camera);
  const url=t.renderer.domElement.toDataURL("image/jpeg",.86);
  t.renderer.setClearColor(0x000000,0); t.renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  if(prevSize.x) t.renderer.setSize(prevSize.x,prevSize.y,false); t.camera.aspect=prevAsp||1; t.camera.position.copy(prevPos); t.controls.target.copy(prevTgt); t.camera.updateProjectionMatrix(); openV=prevOpen; explV=prevEx; luz3D=prevL; applyLuz(); if(prevX){xray3D=true; applyXray()} applyOpen(); if(sb) sb.visible=sbv;
  return {url,w:1400,h:1000};
}
$$("[data-cam]").forEach(b=>b.onclick=()=>cam3D(b.dataset.cam));
$("#bOpen").onclick=()=>{open3D=!open3D; $("#bOpen").textContent=open3D?"Fechar portas e gavetas":"Abrir portas e gavetas"};

$("#bExpl").onclick=()=>{expl3D=!expl3D; $("#bExpl").setAttribute("aria-pressed",String(expl3D)); need3D=true};
$("#bXray").onclick=()=>{xray3D=!xray3D; $("#bXray").setAttribute("aria-pressed",String(xray3D)); applyXray()};
$$("[data-luz]").forEach(b=>b.onclick=()=>{luz3D=b.dataset.luz; applyLuz()});

/* ===================== ambiente do cliente: paredes, piso e foto de fundo ===================== */
const ROOM_WALL=[["Branco","#f2f0ec"],["Off-white","#e9e3d8"],["Cinza claro","#d5d6d4"],["Areia","#ddcdb5"],["Verde","#b9c6b0"],["Azul","#b5c4cf"],["Grafite","#5b5f66"]];
const ROOM_FLOOR=[["Madeira clara","#c9a77f"],["Madeira escura","#7d5a3f"],["Porcelanato cinza","#b9b9b6"],["Porcelanato bege","#d8cdbb"],["Cimento queimado","#9a9a96"]];
let roomPhoto=null; // foto só nesta tela: não é salva no projeto nem enviada
function roomDefaults(){
  const mods=P.items.filter(i=>i.t==="mod"&&visible(i)); let x0=0,x1=200,h=0;
  if(mods.length){x0=Math.min(...mods.map(m=>m.x)); x1=Math.max(...mods.map(m=>m.x+m.W)); h=Math.max(...mods.map(m=>-m.y))}
  return {on:false,x:Math.round(x0-30),W:Math.round(x1-x0+60),H:Math.max(260,Math.ceil(h/10)*10+20),D:300,sides:"ambas",wall:1,floor:0};
}
function buildRoom(t){
  if(t.room){t.scene.remove(t.room); t.room.traverse(o=>{if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose()})}
  t.room=null; const R=P.room; if(!R||!R.on) return;
  const g=new THREE.Group(), wc=new THREE.Color((ROOM_WALL[R.wall]||ROOM_WALL[0])[1]).convertSRGBToLinear(), fc=new THREE.Color((ROOM_FLOOR[R.floor]||ROOM_FLOOR[0])[1]).convertSRGBToLinear();
  const wm=new THREE.MeshStandardMaterial({color:wc,roughness:.95}), fm=new THREE.MeshStandardMaterial({color:fc,roughness:.8});
  const plane=(w,h,m)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); o.receiveShadow=true; return o};
  const x0=+R.x||0, W=Math.max(50,+R.W||200), H=Math.max(200,+R.H||260), D=Math.max(100,+R.D||300);
  const back=plane(W,H,wm); back.position.set(x0+W/2,H/2,-.6); g.add(back);
  const floor=plane(W,D,fm); floor.rotation.x=-Math.PI/2; floor.position.set(x0+W/2,-.05,D/2); g.add(floor);
  // paredes laterais só com a face de dentro: vistas de fora, somem e não tapam o móvel
  if(R.sides==="esquerda"||R.sides==="ambas"){const l=plane(D,H,wm); l.rotation.y=Math.PI/2; l.position.set(x0,H/2,D/2); g.add(l)}
  if(R.sides==="direita"||R.sides==="ambas"){const r=plane(D,H,wm); r.rotation.y=-Math.PI/2; r.position.set(x0+W,H/2,D/2); g.add(r)}
  // rodapé da parede, para dar escala
  const rp=new THREE.Mesh(new THREE.BoxGeometry(W,7,1),new THREE.MeshStandardMaterial({color:0xf4f2ee,roughness:.7})); rp.position.set(x0+W/2,3.5,-.1); g.add(rp);
  t.scene.add(g); t.room=g;
}
function showRoom(){
  const R=Object.assign(roomDefaults(),P.room||{}), sw=(k,arr)=>`<div class="sw2" role="group">${arr.map(([n,c],i)=>`<button type="button" data-${k}="${i}" style="background:${c}" aria-label="${n}" title="${n}" aria-pressed="${+R[k]===i}"></button>`).join("")}</div>`;
  dlg(`<h2>Ambiente do cliente</h2><p class="note">Monte a parede e o piso do cômodo com as medidas do local para mostrar o móvel no lugar. Para ver de cima (planta), use o botão Topo.</p>
    <label class="sw-row"><input type="checkbox" id="rOn" ${P.room&&P.room.on?"checked":""}> Mostrar o cômodo no 3D</label>
    <div class="r3"><label class="f"><span class="lb">Largura da parede</span>${uIn("W",toU(R.W)).replace('data-k="W"','id="rW"')}</label>
    <label class="f"><span class="lb">Pé-direito</span>${uIn("H",toU(R.H)).replace('data-k="H"','id="rH"')}</label>
    <label class="f"><span class="lb">Profundidade do cômodo</span>${uIn("D",toU(R.D)).replace('data-k="D"','id="rD"')}</label></div>
    <div class="r2"><label class="f"><span class="lb">Início da parede (posição no desenho)</span>${uIn("x",toU(R.x)).replace('data-k="x"','id="rX"')}</label>
    <div class="f"><span class="lb">Paredes laterais</span><div class="seg" role="group">${[["nenhuma","Nenhuma"],["esquerda","Esquerda"],["direita","Direita"],["ambas","As duas"]].map(([k,l])=>`<button type="button" data-sd="${k}" aria-pressed="${R.sides===k}">${l}</button>`).join("")}</div></div></div>
    <div class="f"><span class="lb">Cor da parede</span>${sw("wall",ROOM_WALL)}</div>
    <div class="f"><span class="lb">Piso</span>${sw("floor",ROOM_FLOOR)}</div>
    <div class="f"><span class="lb">Foto do cômodo como fundo (opcional)</span><input type="file" accept="image/*" id="rPh" class="in"><span class="note">A foto aparece atrás do móvel só nesta tela. Ela não é salva no projeto nem enviada para lugar nenhum. Para combinar melhor, desligue o cômodo e gire o 3D até a posição da foto.</span>${roomPhoto?`<button type="button" class="btn sm ghost" data-rph0>Tirar a foto</button>`:""}</div>
    <div class="row act"><button class="btn ghost" data-x>Cancelar</button><button class="btn pri" data-ok>Aplicar</button></div>`,el=>{
    let sides=R.sides, wall=+R.wall, floor=+R.floor;
    el.addEventListener("click",e=>{const b=e.target.closest("button"); if(!b) return; const d=b.dataset;
      if(d.sd){sides=d.sd; $$("[data-sd]",el).forEach(x=>x.setAttribute("aria-pressed",x===b))}
      if(d.wall!==undefined){wall=+d.wall; $$("[data-wall]",el).forEach(x=>x.setAttribute("aria-pressed",x===b))}
      if(d.floor!==undefined){floor=+d.floor; $$("[data-floor]",el).forEach(x=>x.setAttribute("aria-pressed",x===b))}
      if(d.rph0!==undefined){if(roomPhoto) URL.revokeObjectURL(roomPhoto); roomPhoto=null; applyLuz(); b.remove()}});
    $("#rPh",el).onchange=e=>{const f=e.target.files[0]; if(!f) return; if(roomPhoto) URL.revokeObjectURL(roomPhoto); roomPhoto=URL.createObjectURL(f); applyLuz()};
    $("[data-x]",el).onclick=closeDlg;
    $("[data-ok]",el).onclick=()=>{const g=id=>parseN($(id,el).value)/U();
      P.room={on:$("#rOn",el).checked,W:g("#rW")||R.W,H:g("#rH")||R.H,D:g("#rD")||R.D,x:isFinite(g("#rX"))?g("#rX"):R.x,sides,wall,floor};
      save(); closeDlg(); dirty3D=true; if(T){build3D(); cam3D("iso")}};
  });
}
$("#bRoom").onclick=showRoom;
