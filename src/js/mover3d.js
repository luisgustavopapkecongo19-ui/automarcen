/* ===================== mover e ajustar móveis no 3D =====================
   Toque num móvel para selecionar. Com ele selecionado, arraste o móvel para mudar de lugar
   (esquerda/direita e altura do chão); arrastar fora dele continua girando a vista.
   O cartão do móvel ajusta medidas e posição, e as setas do teclado também movem. */
let mv3=null; // arrasto em andamento: {id, pid, plane, start, ox, oy, x, y, off, top}
setTimeout(()=>window.mv3Ready=1); // liga depois que a página inteira carregou
const modById=id=>P.items.find(i=>i.id===id&&i.t==="mod");
const sel3D=()=>{const it=selItems(); return it.length===1&&it[0].t==="mod"&&visible(it[0])?it[0]:null};
const fmt3=v=>num(toU(v),P.unit==="mm"?0:1)+" "+P.unit;
const elevOf=m=>-(m.y+m.H); // altura do chão até a base do móvel (cm)
function say3D(t){const l=$("#live3d"); if(l){l.textContent=""; requestAnimationFrame(()=>l.textContent=t)}}

/* liga os toques no canvas: roda antes do giro da câmera e só fica com o toque quando é para mover */
function setupMove3D(canvas){
  const ray=new THREE.Raycaster(), stage=canvas.parentElement; let tap=null;
  const ndc=e=>{const r=canvas.getBoundingClientRect(); return new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1)};
  function pick(e){
    ray.setFromCamera(ndc(e),T.camera);
    for(const h of ray.intersectObjects(T.group.children,true)){
      let o=h.object; if(!o.isMesh) continue;
      while(o&&o.parent!==T.group) o=o.parent;
      if(o&&o.userData.mid) return {id:o.userData.mid,point:h.point};
    }
    return null;
  }
  function hitPlane(e){ray.setFromCamera(ndc(e),T.camera); return ray.ray.intersectPlane(mv3.plane,new THREE.Vector3())}
  stage.addEventListener("pointerdown",e=>{
    if(e.target!==canvas) return;
    if(mv3){cancelMove3D(); return} // segundo dedo: desiste de mover e deixa girar/aproximar
    if(e.button>0) return;
    const h=pick(e), m=sel3D();
    tap={x:e.clientX,y:e.clientY,id:h&&h.id};
    if(!h||!m||h.id!==m.id) return; // primeiro toque só seleciona; o giro segue normal
    if(!editable(m)){toast("Este móvel está numa camada travada"); return}
    e.stopPropagation(); e.preventDefault();
    // de cima (Topo) arrasta no plano do chão; de frente ou 3/4, no plano da parede
    const dir=T.camera.getWorldDirection(new THREE.Vector3()), top=Math.abs(dir.y)>.8;
    const plane=top?new THREE.Plane(new THREE.Vector3(0,1,0),-h.point.y):new THREE.Plane(new THREE.Vector3(0,0,1),-h.point.z);
    mv3={id:m.id,pid:e.pointerId,plane,top,start:null,ox:m.x,oy:m.y,x:m.x,y:m.y,off:new THREE.Vector3(),moved:false};
    mv3.start=hitPlane(e); if(!mv3.start){mv3=null; return}
    try{canvas.setPointerCapture(e.pointerId)}catch(_){}
    T.controls.enabled=false;
  },true);
  canvas.addEventListener("pointermove",e=>{
    if(!mv3||e.pointerId!==mv3.pid) return;
    const p=hitPlane(e); if(!p) return; const m=modById(mv3.id); if(!m) return cancelMove3D();
    let nx=mv3.ox+(p.x-mv3.start.x), ny=mv3.oy-(mv3.top?0:p.y-mv3.start.y);
    [nx,ny]=snapMod3D(m,nx,ny);
    if(nx===mv3.x&&ny===mv3.y) return;
    mv3.x=nx; mv3.y=ny; mv3.moved=true; mv3.off.set(nx-mv3.ox,-(ny-mv3.oy),0); applyOpen();
    const a=$("#ctx3d [data-q=x]"), b=$("#ctx3d [data-q=elev]");
    if(a) a.value=toU(nx); if(b) b.value=toU(-(ny+m.H));
  });
  const end=e=>{
    if(mv3&&e.pointerId===mv3.pid){
      const d=mv3; mv3=null; T.controls.enabled=true;
      if(d.moved){const m=modById(d.id); if(m){m.x=d.ox; m.y=d.oy; pushUndo(); m.x=d.x; m.y=d.y; afterEdit(); say3D(`${m.name||"Móvel"} em ${fmt3(m.x)} da esquerda, ${fmt3(elevOf(m))} do chão`)}}
      else applyOpen();
      tap=null; return;
    }
    if(e.type==="pointerup"&&tap&&e.target===canvas&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<7){
      const id=tap.id; tap=null; select3D(id||null);
      if(id&&!lsGet("am-dica-mover3d")){lsSet("am-dica-mover3d","1"); toast("Arraste o móvel para mudar de lugar")}
    }
    tap=null;
  };
  addEventListener("pointerup",end); addEventListener("pointercancel",end);
  canvas.addEventListener("keydown",key3D);
}
function cancelMove3D(){if(!mv3) return; mv3=null; if(T) T.controls.enabled=true; applyOpen()}

/* encaixe: no chão, nas bordas dos outros móveis e nas paredes do cômodo (até 3 cm); senão, na grade */
function snapMod3D(m,nx,ny){
  const others=P.items.filter(o=>o.t==="mod"&&o.id!==m.id&&visible(o)), tol=3, g=opt.grid?(P.grid||1):1;
  const best=(v,cands)=>{let b=null,bd=tol; for(const c of cands){const d=Math.abs(v-c); if(d<bd){bd=d; b=c}} return b};
  // horizontal: a borda esquerda ou a direita encosta numa borda de outro móvel
  const xs=[]; for(const o of others){xs.push(o.x,o.x+o.W)}
  if(P.room&&P.room.on){xs.push(+P.room.x||0,(+P.room.x||0)+(+P.room.W||0))}
  const l=best(nx,xs), r=best(nx+m.W,xs);
  if(l!==null&&(r===null||Math.abs(nx-l)<=Math.abs(nx+m.W-r))) nx=l; else if(r!==null) nx=r-m.W; else nx=Math.round(nx/g)*g;
  // vertical (altura da base): chão, base ou topo de outro móvel, ou o topo alinhado
  let el=-(ny+m.H); const es=[0]; for(const o of others){const b=-(o.y+o.H), t=-o.y; es.push(b,t,t-m.H)}
  const e=best(el,es); el=e!==null?e:Math.round(el/g)*g; el=Math.max(0,el);
  return [+nx.toFixed(2),+(-(el+m.H)).toFixed(2)];
}

/* seleção e caixa laranja em volta do móvel */
function select3D(id){
  sel=id?new Set([id]):new Set(); renderPanel(); updCtx(); render3DCard(); updSelBox3D();
  const m=id&&modById(id); if(m) say3D(`${m.name||"Móvel"} selecionado. ${fmt3(m.W)} de largura, ${fmt3(m.x)} da esquerda, ${fmt3(elevOf(m))} do chão.`);
}
function updSelBox3D(){
  if(!T) return; const m=curView==="3d"?sel3D():null;
  if(!T.selBox){const h=new THREE.Box3Helper(new THREE.Box3(),0xe2580b); h.material.depthTest=false; h.material.transparent=true; h.renderOrder=10; h.visible=false; T.scene.add(h); T.selBox=h}
  const h=T.selBox; h.visible=false; if(!m) {need3D=true; return}
  const b=new THREE.Box3(); for(const o of T.group.children) if(o.userData.mid===m.id) o.traverse(x=>{if(x.isMesh&&!x.userData.hw) b.expandByObject(x)});
  if(b.isEmpty()) return; b.expandByScalar(.6); h.box.copy(b); h.visible=true; need3D=true;
}
/* depois de editar (inclusive Desfazer/Refazer) com o 3D aberto: refaz sem mexer na câmera */
function refresh3D(){
  if(typeof curView==="undefined"||curView!=="3d"||!T) return;
  build3D(); render3DCard();
}

/* cartão do móvel selecionado */
const ARW=[["left","Mover para a esquerda","M15 6l-6 6 6 6"],["right","Mover para a direita","M9 6l6 6-6 6"],["up","Subir","M6 15l6-6 6 6"],["down","Descer","M6 9l6 6 6-6"]];
function render3DCard(){
  const c=$("#ctx3d"); if(!c) return; const m=curView==="3d"?sel3D():null;
  $("#v-3d .stage").classList.toggle("has-sel",!!m);
  fill3DSelect();
  if(!m){c.hidden=true; c.innerHTML=""; fit3DToCard(); return}
  if(c.contains(document.activeElement)&&document.activeElement.dataset.q&&c.dataset.mid===m.id) return; // não apaga o que está sendo digitado
  const u=P.unit, f=v=>num(toU(v),u==="mm"?0:1), lock=!editable(m);
  c.dataset.mid=m.id;
  const inp=(k,l,full,v)=>`<label>${l}<input class="in n" data-q="${k}" value="${v}" inputmode="decimal" enterkeyhint="done" aria-label="${full} (${u})"></label>`;
  c.innerHTML=`<div class="ch"><div><b>${esc(m.name||"Móvel")}</b><small>${f(m.W)} × ${f(m.H)} × ${f(m.D)} ${u}</small></div><button type="button" class="cx" data-c3="close" aria-label="Tirar a seleção"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  ${lock?`<p class="note">Este móvel está numa camada travada. Destrave a camada no Desenho para mudar.</p>`:`
  <div class="cgrid">${inp("W","Largura","Largura",toU(m.W))}${inp("H","Altura","Altura",toU(m.H))}${inp("D","Profund.","Profundidade",toU(m.D))}${inp("x","Da esquerda","Distância da esquerda",toU(m.x))}${inp("elev","Do chão","Altura do chão",toU(elevOf(m)))}</div>
  <p class="note hint">Medidas em ${u}. Arraste o móvel no 3D para mudar de lugar: ele encaixa no chão e encosta nos outros móveis.</p>`}
  <div class="cacts">${lock?"":`<div class="arrows" role="group" aria-label="Mover ${P.unit==="mm"?(opt.grid?P.grid*10:10)+" mm":(opt.grid?P.grid:1)+" cm"} por toque">${ARW.map(([k,l,d])=>`<button type="button" data-mv="${k}" aria-label="${l}" title="${l}"><svg class="i" viewBox="0 0 24 24"><path d="${d}"/></svg></button>`).join("")}</div>`}<button type="button" class="pri" data-c3="edit" aria-label="Editar portas, gavetas e cor" title="Editar portas, gavetas e cor"><svg class="i" viewBox="0 0 24 24"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg>Editar</button>${lock?"":`<button type="button" class="io" data-c3="dup" aria-label="Duplicar" title="Duplicar"><svg class="i" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg></button><button type="button" class="io del" data-c3="del" aria-label="Excluir" title="Excluir"><svg class="i" viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg></button>`}</div>`;
  c.hidden=false; fit3DToCard();
}
/* no celular o cartão cobre a parte de baixo: o 3D encolhe para cima dele e a câmera vai até o móvel se ele ficar escondido */
function fit3DToCard(){
  const cv=$("#c3d"), c=$("#ctx3d"); if(!cv) return;
  const h=!c.hidden&&isNarrow()?c.offsetHeight+16:0, want=h?`calc(100% - ${h}px)`:"";
  if(cv.style.height!==want){cv.style.height=want; size3D()}
  const m=h?sel3D():null; if(!m||!T) return;
  const b=new THREE.Box3(); for(const o of T.group.children) if(o.userData.mid===m.id) b.expandByObject(o); if(b.isEmpty()) return;
  const p=b.getCenter(new THREE.Vector3()).project(T.camera);
  if(Math.abs(p.x)>.8||Math.abs(p.y)>.8||p.z>1){const c0=b.getCenter(new THREE.Vector3()), d=c0.clone().sub(T.controls.target); T.controls.target.add(d); T.camera.position.add(d); T.controls.update(); need3D=true}
}
function fill3DSelect(){
  const s=$("#s3d"); if(!s) return; const mods=P.items.filter(i=>i.t==="mod"&&visible(i)), m=sel3D();
  s.hidden=!mods.length;
  s.innerHTML=`<option value="">${mods.length?"Escolher móvel…":""}</option>`+mods.map((o,i)=>`<option value="${o.id}"${m&&m.id===o.id?" selected":""}>${esc(o.name||"Móvel "+(i+1))}</option>`).join("");
}
function nudge3D(m,dx,dy){
  if(!m||!editable(m)) return; pushUndo();
  let nx=m.x+dx, el=Math.max(0,elevOf(m)+dy); m.x=+nx.toFixed(2); m.y=+(-(el+m.H)).toFixed(2); afterEdit();
  say3D(`${fmt3(m.x)} da esquerda, ${fmt3(elevOf(m))} do chão`);
}
const step3D=big=>(opt.grid?(P.grid||1):1)*(big?10:1);
function key3D(e){
  const k=e.key, m=sel3D();
  if(k==="Escape"){if(m){e.preventDefault(); e.stopPropagation(); select3D(null)} return}
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[k]; if(!dir) return;
  e.preventDefault(); e.stopPropagation();
  if(!m){const first=P.items.find(i=>i.t==="mod"&&visible(i)); if(first) select3D(first.id); return}
  const s=step3D(e.shiftKey); nudge3D(m,dir[0]*s,dir[1]*s);
}
$("#ctx3d").addEventListener("click",e=>{
  const m=sel3D(); if(!m) return;
  const mv=e.target.closest("[data-mv]")?.dataset.mv;
  if(mv){const s=step3D(false); nudge3D(m,mv==="left"?-s:mv==="right"?s:0,mv==="up"?s:mv==="down"?-s:0); return}
  const a=e.target.closest("[data-c3]")?.dataset.c3; if(!a) return;
  if(a==="close"){select3D(null); if(!e.detail) $("#c3d").focus({preventScroll:true}); return}
  if(a==="edit"){setView("draw"); openPanel("props"); return}
  if(a==="dup"){dupSel(); say3D("Móvel duplicado ao lado"); return}
  if(a==="del"){const n=m.name||"Móvel"; delSel(); render3DCard(); updSelBox3D(); say3D(n+" excluído. Use Desfazer para voltar."); if(!e.detail) $("#c3d").focus({preventScroll:true})}
});
$("#ctx3d").addEventListener("change",e=>{
  const k=e.target.dataset.q, m=sel3D(); if(!k||!m) return;
  const cm=parseN(e.target.value)/U();
  if(["W","H","D"].includes(k)&&!(cm>=10)){e.target.value=toU(m[k]); return toast("Use uma medida a partir de 10 cm")}
  if(k==="elev"&&!(cm>=0)){e.target.value=toU(elevOf(m)); return toast("A altura do chão não pode ser negativa")}
  if(k==="x"&&!isFinite(cm)){e.target.value=toU(m.x); return}
  pushUndo();
  if(k==="H"){const bottom=m.y+m.H; m.H=cm; m.y=bottom-cm}
  else if(k==="elev") m.y=-(cm+m.H);
  else m[k]=cm;
  e.target.blur(); afterEdit();
});
$("#ctx3d").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.dataset.q){e.preventDefault(); e.target.blur()} if(e.key==="Escape"){e.stopPropagation(); select3D(null); $("#c3d").focus({preventScroll:true})}});
$("#s3d").onchange=e=>{select3D(e.target.value||null); if(e.target.value&&T) need3D=true};
/* Desfazer e Refazer pelo teclado também na aba 3D */
addEventListener("keydown",e=>{
  if(typeof curView==="undefined"||curView!=="3d"||openDlg) return;
  const tag=(e.target.tagName||"").toLowerCase(); if(tag==="input"||tag==="textarea"||tag==="select") return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault(); e.shiftKey?doRedo():doUndo()}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="y"){e.preventDefault(); doRedo()}
});
