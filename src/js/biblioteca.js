/* ===================== biblioteca de modelos prontos ===================== */
/* 100 projetos de referência, desenhados para o AutoMarcen e divididos por categoria.
   Cada um vira móveis paramétricos comuns: depois de inserir, tudo se ajusta no painel.
   Formato de cada linha:  Nome | caixa.frentes (índices de FIN) | móvel; móvel; ...
   Móvel:  tipo LxAxP [@altura do piso] [+x] vãos [#puxador] [r=rodapé]   (medidas em cm)
   Vãos (separados por vírgula, "45=" fixa a largura do vão):
     p:n porta com n prateleiras (pE/pD = dobradiça à esquerda/direita) · d:n porta dupla · gN N gavetas
     nN nicho com N prateleiras · vN porta sobre N gavetas · cL portas de correr com L folhas
     /R roupeiro (gavetas, cabide, prateleira) · /C cabide e prateleira · /L cabide longo · /S sapateira */
const BIB_CATS=[["cozinha","Cozinha"],["quarto","Quarto"],["banheiro","Banheiro"],["sala","Sala"],["escritorio","Escritório"],["lavanderia","Lavanderia"],["closet","Closet"],["infantil","Infantil"],["entrada","Entrada"],["gourmet","Área gourmet"]];
const BIB_SRC={
cozinha:`Balcão de pia 1,20 m|0.4|balcao 120x85x60 d:1,40=g4
Balcão de pia 1,50 m com gaveteiro|0.5|balcao 150x85x60 d:1,45=g3,p:1
Balcão de pia 1,80 m|14.6|balcao 180x85x60 45=g4,d:1,45=v2
Aéreo 1,20 m com 2 portas|0.4|aereo 120x70x35@150 p:1,p:1
Aéreo 1,80 m basculante simples|14.2|aereo 180x60x35@155 p:1,p:1,p:1 #perfil
Cozinha linear 2,40 m|0.4|balcao 120x85x60 d:1,40=g4;gaveteiro 60x85x60 g3;balcao 60x85x60 p:1;aereo 120x70x35@150 p:1,p:1;aereo 120x70x35@150+120 p:1,p:1
Cozinha linear 3,00 m sem puxador|14.2|balcao 120x85x60 d:1,40=g4 #cava;gaveteiro 60x85x60 g4 #cava;balcao 120x85x60 d:1 #cava;aereo 150x70x35@150 p:1,p:1,p:1 #perfil;aereo 150x70x35@150+150 p:1,p:1,p:1 #perfil
Cozinha compacta 1,80 m|0.7|balcao 120x85x55 d:1,40=g3;gaveteiro 60x85x55 g3;aereo 180x60x33@150 p:1,p:1,p:1
Cozinha com torre quente|0.5|balcao 120x85x60 d:1,40=g4;gaveteiro 60x75x58 g3;livre 60x105x58@75+120 n1 r=0;aereo 60x40x58@180+120 pD:0;aereo 120x70x35@150 p:1,p:1
Torre de forno e micro-ondas|0.4|gaveteiro 60x75x58 g3;livre 60x105x58@75+0 n1 r=0;aereo 60x45x58@180+0 p:0
Paneleiro alto 60 cm|0.5|armario 60x210x58 d:4
Balcão cooktop com gavetões|2.4|balcao 90x85x60 g3 #cava
Armário de despensa 90 cm|0.4|armario 90x210x58 d:5
Aéreo de canto com nichos|0.10|aereo 90x70x35@150 p:1,30=n2
Balcão ilha 1,60 m|0.6|balcao 160x90x90 d:1,g3,d:1
Cantinho do café|0.5|balcao 90x85x45 g2,p:1;aereo 90x50x30@150 n1,n1`,
quarto:`Roupeiro 2 portas 1,20 m|0.4|roupeiro 120x230x58 d:4/R
Roupeiro 3 portas 1,60 m|0.0|roupeiro 160x230x58 d:4/R,p:4/C
Roupeiro 4 portas 2,00 m|14.5|roupeiro 200x240x60 d:4/R,d:4/C
Roupeiro de correr 2,00 m|0.4|roupcorrer 200x240x62 c2/R #perfil
Roupeiro de correr 2,60 m 3 folhas|14.2|roupcorrer 260x250x62 c3/R #perfil
Roupeiro com maleiro 1,80 m|0.4|roupeiro 180x230x58 d:4/R,p:4/C;aereo 180x40x58@230+0 p:0,p:0,p:0
Cômoda 5 gavetas|0.4|comoda 90x85x45 g5 #cava
Cômoda larga 6 gavetas|14.5|comoda 120x85x45 g3,g3
Criado-mudo 2 gavetas|0.4|gaveteiro 45x55x40 g2 r=5
Criado-mudo suspenso|0.6|livre 50x25x35@45 g1 r=0
Painel de cabeceira com nichos|0.5|livre 180x30x25@90 n0,60=n0,n0 r=0
Penteadeira com gavetas|0.17|escrivaninha 100x75x45 n0,40=g3
Armário de casal 2,40 m|0.6|roupeiro 240x240x60 d:4/R,d:4/C,p:4/L
Sapateira de quarto|0.4|armario 70x120x35 d:6/S`,
banheiro:`Gabinete de banheiro 60 cm|0.5|balcao 60x60x45 d:0 r=0
Gabinete de banheiro 80 cm com gavetas|0.4|balcao 80x60x45 p:0,30=g3 r=0
Gabinete suspenso 1,00 m|14.6|livre 100x45x45@40 g1,g1 r=0 #cava
Gabinete suspenso 1,20 m duas cubas|0.7|livre 120x50x48@35 d:0,d:0 r=0
Espelheira 60 cm|0.0|aereo 60x65x15@120 p:2
Espelheira 80 cm com nicho|0.5|aereo 80x65x15@120 p:2,25=n2
Armário sobre vaso|0.4|aereo 60x65x25@120 d:1
Nicho de banheiro|0.5|livre 40x60x15@110 n2 r=0
Torre de toalhas|0.4|armario 40x180x35 p:4,n0 r=8
Gabinete com nicho aberto|2.4|livre 90x55x45@30 d:0,30=n1 r=0`,
sala:`Rack suspenso 1,80 m|0.4|livre 180x45x45@20 n0,60=g2,n0 r=0
Painel de TV 1,80 m com rack|0.5|kit:tv
Rack baixo 2,00 m|14.6|livre 200x50x45@10 p:0,n0,n0,p:0 r=0 #cava
Estante 90 cm com nichos|0.5|estante 90x180x35 n4,n4
Estante alta 1,40 m|0.6|estante 140x210x35 n5,n5,n5
Buffet 1,60 m|0.6|livre 160x80x45 d:1,g3,d:1 r=10
Aparador 1,20 m|0.4|livre 120x75x40 g1,g1,g1 r=10
Cristaleira|0.6|armario 90x190x40 n4,d:4
Home theater completo|0.5|livre 220x50x45@20 n0,60=g2,n0 r=0;estante 40x180x35+230 n4;estante 40x180x35+-50 n4
Barzinho com adega|0.6|livre 90x110x45 n3,d:1 r=10
Estante de livros baixa|0.4|estante 160x90x30 n2,n2,n2,n2
Painel ripado com nichos|0.5|livre 120x40x30@120 n1,n1 r=0`,
escritorio:`Escrivaninha 1,20 m|0.4|escrivaninha 120x75x55 n0,40=g3
Escrivaninha 1,50 m com dois gaveteiros|14.2|escrivaninha 150x75x60 40=g3,n0,40=g3
Gaveteiro volante|0.2|gaveteiro 40x60x50 g3 r=5
Armário de pastas|0.1|armario 80x160x45 d:3
Estante de escritório|0.5|estante 120x200x35 n5,n5
Mesa em L (2 módulos)|0.4|escrivaninha 150x75x60 n0,40=g3;escrivaninha 100x75x60 n0
Aéreo de escritório|0.4|aereo 120x40x35@150 p:0,p:0
Home office compacto|0.6|escrivaninha 100x75x50 n0,35=g2;aereo 100x40x30@140 n1,p:0
Balcão de atendimento|2.4|balcao 150x105x60 p:1,g3,p:1
Arquivo de gavetões|0.1|gaveteiro 50x100x55 g4`,
lavanderia:`Armário de lavanderia 80 cm|0.0|armario 80x210x45 d:5
Aéreo sobre máquina|0.0|aereo 70x60x35@150 p:1
Gabinete de tanque|0.0|balcao 60x80x55 d:0
Lavanderia linear 1,80 m|0.7|armario 60x210x45 d:5;livre 70x50x55@120 n0 r=0;aereo 70x60x35@170+60 p:1;balcao 50x85x55+130 g3
Armário de vassouras|0.0|armario 50x210x40 p:2
Prateleiras de lavanderia|0.0|estante 80x120x30 n3 r=0
Torre para máquina e secadora|0.2|livre 70x200x65 n1 r=0;armario 40x200x45+70 p:4
Armário de produtos de limpeza|0.0|armario 70x150x35 d:4`,
closet:`Módulo cabideiro duplo|0.4|livre 90x240x58 n0/C r=10
Módulo de gavetas e prateleiras|0.4|livre 60x240x58 n4 r=10;gaveteiro 60x80x58 g4
Closet linear 3,00 m aberto|0.5|livre 100x240x58 n0/C r=10;livre 80x240x58 n6 r=10;livre 120x240x58 n0/L r=10
Closet com portas de correr|14.2|roupcorrer 300x250x62 c3/R #perfil
Sapateira de closet|0.4|livre 80x200x35 n8 r=10
Módulo de bolsas com nichos|0.6|estante 100x200x40 n4,n4
Closet em L com ilha (frente)|0.5|livre 100x240x58 n0/C r=10;livre 100x240x58 n5 r=10;gaveteiro 100x90x60+220 g4
Penteadeira de closet|0.17|escrivaninha 120x75x50 g2,n0,g2`,
infantil:`Guarda-roupa infantil 2 portas|0.17|roupeiro 100x180x55 d:3/C
Cômoda trocador|0.7|comoda 100x90x50 g4
Estante de brinquedos baixa|0.8|estante 120x90x35 n1,n1,n1
Escrivaninha infantil|0.7|escrivaninha 90x65x45 n0,35=g2
Baú organizador com nichos|0.9|livre 90x45x40 n0,n0,n0 r=5
Roupeiro juvenil de correr|0.8|roupcorrer 160x220x58 c2/R #perfil
Estante alta de livros infantil|0.7|estante 60x150x30 n4
Armário de brinquedos|0.17|armario 80x120x40 d:2`,
entrada:`Sapateira de entrada|0.5|livre 80x100x35 d:4/S r=8
Aparador de entrada|0.6|livre 100x80x35 g1,g1 r=10
Banco com sapateira|0.4|livre 100x45x40 n1,n1 r=5
Armário de hall com cabideiro|0.5|livre 90x210x40 n0/L,p:3 r=8
Painel com nicho para chaves|0.4|livre 60x30x20@140 n0 r=0
Sapateira alta|0.6|armario 60x180x35 d:8/S
Móvel de entrada com espelho (nichos)|0.10|livre 120x85x35 p:1,g3,p:1 r=10`,
gourmet:`Balcão gourmet 2,00 m|0.6|balcao 200x90x60 d:1,g3,d:1
Balcão de churrasqueira|2.6|balcao 150x90x60 p:1,45=g3,p:1
Aéreo gourmet com nichos|0.6|aereo 150x60x35@155 p:1,n1,p:1
Bancada de bar|0.5|balcao 120x105x50 n2,d:1
Adega com nichos|0.6|estante 60x180x40 n6
Área gourmet completa|0.5|balcao 150x90x60 d:1,45=g3;balcao 120x90x60 g3,p:1;aereo 150x60x35@155 p:1,p:1;aereo 120x60x35@155+150 n1,p:1
Armário de utensílios|0.6|armario 80x210x55 d:5`
};
function bibSec(tok){
  let w=0, m=/^(\d+)=(.*)$/.exec(tok); if(m){w=+m[1]; tok=m[2]}
  let int=null; m=/^(.*)\/([RCLS])$/.exec(tok); if(m){tok=m[1]; int=m[2]}
  const s={w}; let x;
  if((x=/^p([ED]?):(\d+)$/.exec(tok))){s.type="porta"; s.n=+x[2]; if(x[1]) s.hinge=x[1]}
  else if((x=/^d:(\d+)$/.exec(tok))){s.type="porta2"; s.n=+x[1]}
  else if((x=/^g(\d+)$/.exec(tok))){s.type="gavetas"; s.n=+x[1]}
  else if((x=/^n(\d+)$/.exec(tok))){s.type="nicho"; s.n=+x[1]}
  else if((x=/^v(\d+)$/.exec(tok))){s.type="pgav"; s.n=+x[1]; s.lv=1}
  else if((x=/^c(\d)$/.exec(tok))){s.type="correr"; s.lv=+x[1]}
  else return null;
  if(int==="R") s.int=[{t:"gavetas",h:54,n:3},{t:"cabide",h:0},{t:"prat",h:40,n:0}];
  if(int==="C") s.int=[{t:"cabide",h:0},{t:"prat",h:40,n:0}];
  if(int==="L") s.int=[{t:"cabide",h:0}];
  if(int==="S") s.n=Math.max(s.n,4);
  return s;
}
function bibParse(line,cat,i){
  const [nome,cores,corpo]=line.split("|"); const [fb,ff]=cores.split(".").map(Number);
  if(corpo.startsWith("kit:")) return {id:cat+i,cat,nome,kit:corpo.slice(4),fb,ff};
  const mods=corpo.split(";").map(t=>{
    const p=t.trim().split(/\s+/), tk=TPL[p[0]]?p[0]:"livre", d=/^(\d+)x(\d+)x(\d+)(?:@(\d+))?(?:\+(-?\d+))?$/.exec(p[1]);
    const o={W:+d[1],H:+d[2],D:+d[3],elev:+(d[4]||0)}; if(d[5]!==undefined) o.x=+d[5];
    for(const q of p.slice(2)){
      if(q[0]==="#") o.pull=q.slice(1)==="toque"?"nenhum":q.slice(1);
      else if(/^r=\d+$/.test(q)) o.plinth=+q.slice(2);
      else o.secs=q.split(",").map(bibSec).filter(Boolean);
    }
    return [tk,o];
  });
  return {id:cat+i,cat,nome,mods,fb,ff};
}
let BIB=null;
function bibLista(){
  if(BIB) return BIB; BIB=[];
  for(const [cat] of BIB_CATS) BIB_SRC[cat].split("\n").map(l=>l.trim()).filter(Boolean).forEach((l,i)=>{try{BIB.push(bibParse(l,cat,i+1))}catch(e){console.warn("biblioteca",l,e)}});
  return BIB;
}
/* monta os móveis do modelo: os de baixo lado a lado, os aéreos (a 1 m ou mais do piso) lado a lado por cima */
function bibMods(e,x0){
  if(e.kit){const K=KITS[e.kit]; return K.mods.map(([tk,o])=>{const m=makeModule(tk,Object.assign({},JSON.parse(JSON.stringify(o)),{x:x0+(o.x||0),fb:e.fb,ff:e.ff})); if(/aereo/.test(tk)||(o.elev||0)>0) m.plinth=o.plinth??0; return m})}
  const cur={lo:0,up:0};
  return e.mods.map(([tk,o])=>{
    const k=o.elev>=100?"up":"lo", x=o.x!==undefined?o.x:cur[k];
    const m=makeModule(tk,Object.assign({},JSON.parse(JSON.stringify(o)),{name:e.mods.length>1?TPL[tk].name:e.nome,x:x0+x,fb:e.fb,ff:e.ff}));
    if(o.plinth===undefined&&(tk==="aereo"||o.elev>0)) m.plinth=0;
    if(o.x===undefined) cur[k]=x+o.W; return m;
  });
}
function bibInfo(e){
  const ms=bibMods(e,0); let x0=1e9,x1=-1e9,top=0,bot=1e9,d=0;
  for(const m of ms){x0=Math.min(x0,m.x); x1=Math.max(x1,m.x+m.W); top=Math.max(top,-m.y); bot=Math.min(bot,-(m.y+m.H)); d=Math.max(d,m.D)}
  const A={mods:ms.length,W:x1-x0,H:top-Math.min(bot,top),D:d};
  let pecas=0, portas=0, gav=0;
  for(const m of ms){const g=modGeom(m); pecas+=g.parts.reduce((a,p)=>a+(+p.q||0),0); portas+=g.holes.filter(x=>x.kind==="hinge").length; gav+=g.hw.slide||0}
  A.nivel=ms.length>=4||pecas>=60?"Completo":ms.length>=2||pecas>=25?"Médio":"Simples";
  A.horas=Math.max(.5,Math.round((pecas*HORAS_MIN.peca+ms.length*HORAS_MIN.movel+portas*HORAS_MIN.porta+gav*HORAS_MIN.gaveta)/30)/2);
  return Object.assign(A,{ms});
}
/* vista de frente em miniatura, com as cores do modelo */
function bibSvg(ms){
  const R=[]; let x0=1e9,x1=-1e9,y1=-1e9;
  for(const m of ms){const g=modGeom(m), ox=m.x*10, oy=(-(m.y+m.H))*10, fb=(FIN[m.fb]||FIN[0])[1], ff=(FIN[m.ff]||FIN[0])[1];
    for(const r of g.r2d){if(r.int) continue; const a=ox+r.x, b=oy+r.y+r.h; R.push([a,b,r.w,r.h,r.fill==="front"?ff:r.fill==="body"?fb:r.fill==="ink"?"#3a3f47":r.fill==="groove"?"#6a645d":"none"]); x0=Math.min(x0,a); x1=Math.max(x1,a+r.w); y1=Math.max(y1,b)}}
  if(!R.length) return "";
  const W=x1-x0||1, H=y1||1, pad=Math.max(W,H)*.04;
  return `<svg viewBox="${(x0-pad).toFixed(0)} ${(-pad).toFixed(0)} ${(W+2*pad).toFixed(0)} ${(H+2*pad).toFixed(0)}" aria-hidden="true" preserveAspectRatio="xMidYMid meet" style="stroke:#3a3f47;stroke-width:${(Math.max(W,H)/160).toFixed(1)}">`+
    R.map(([a,b,rw,rh,f])=>`<rect x="${a.toFixed(0)}" y="${(y1-b).toFixed(0)}" width="${rw.toFixed(0)}" height="${rh.toFixed(0)}" fill="${f}"/>`).join("")+"</svg>";
}
const BIB_FAV="automarcen-favoritos";
function bibFavs(){try{return new Set(JSON.parse(lsGet(BIB_FAV)||"[]"))}catch(_){return new Set()}}
function showBiblioteca(){
  const L=bibLista(), info=new Map(), favs=bibFavs(); let cat="", q="", tam="", niv="", soFav=false;
  const inf=e=>{if(!info.has(e.id)) info.set(e.id,bibInfo(e)); return info.get(e.id)};
  const lista=()=>L.filter(e=>{
    if(soFav&&!favs.has(e.id)) return false; if(cat&&e.cat!==cat) return false;
    if(q&&!e.nome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").includes(q)) return false;
    const a=inf(e); if(tam==="p"&&a.W>100) return false; if(tam==="m"&&(a.W<=100||a.W>200)) return false; if(tam==="g"&&a.W<=200) return false;
    if(niv&&a.nivel!==niv) return false; return true});
  const card=e=>{const a=inf(e), fav=favs.has(e.id); return `<div class="bibc"><button class="bibins" data-bi="${e.id}" aria-label="Inserir ${esc(e.nome)}"><span class="bibimg">${bibSvg(a.ms)}</span><b>${esc(e.nome)}</b><span class="note">${fmtL(a.W)} × ${fmtL(a.H)} × ${fmtL(a.D)} ${P.unit} · ${a.nivel} · ~${num(a.horas,1)} h</span></button><button class="bibfav" data-bf="${e.id}" aria-pressed="${fav}" aria-label="${fav?"Tirar dos":"Pôr nos"} favoritos: ${esc(e.nome)}" title="Favorito">${fav?"★":"☆"}</button></div>`};
  const seg=(k,opts,cur)=>`<div class="seg" role="group">${opts.map(([v,l])=>`<button data-${k}="${v}" aria-pressed="${v===cur}">${l}</button>`).join("")}</div>`;
  dlg(`<h2>Biblioteca de modelos</h2><p class="note">${L.length} projetos de referência feitos para o AutoMarcen. Toque para inserir; depois ajuste medidas, vãos e cores no painel. Sempre confira as medidas no local antes de cortar.</p>
    <div class="bibf"><input class="in" id="bQ" type="search" placeholder="Buscar: roupeiro, rack, gabinete…" aria-label="Buscar modelo">
    <div class="bibcats" role="group" aria-label="Categoria">${[["","Todos"],...BIB_CATS].map(([k,l])=>`<button class="chip" data-bc="${k}" aria-pressed="${k===cat}">${l}${k?` <small>${L.filter(e=>e.cat===k).length}</small>`:""}</button>`).join("")}<button class="chip" data-bfo="1" aria-pressed="false">★ Favoritos</button></div>
    <div class="r2"><div class="f"><span class="lb">Largura</span>${seg("bt",[["","Todas"],["p","Até 1 m"],["m","1 a 2 m"],["g","Mais de 2 m"]],tam)}</div>
    <div class="f"><span class="lb">Nível</span>${seg("bn",[["","Todos"],["Simples","Simples"],["Médio","Médio"],["Completo","Completo"]],niv)}</div></div></div>
    <div class="bibl" id="bL" aria-live="polite"></div>
    <div class="row act"><button class="btn ghost" data-x>Fechar</button></div>`,el=>{
    const draw=()=>{const ls=lista(); $("#bL",el).innerHTML=ls.length?ls.map(card).join(""):`<p class="note">Nenhum modelo com esses filtros.</p>`};
    draw();
    $("#bQ",el).addEventListener("input",e=>{q=e.target.value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,""); draw()});
    el.addEventListener("click",e=>{
      const t=e.target.closest("button"); if(!t) return; const d=t.dataset;
      if(d.bc!==undefined){cat=d.bc; $$("[data-bc]",el).forEach(b=>b.setAttribute("aria-pressed",b===t)); draw()}
      else if(d.bfo){soFav=!soFav; t.setAttribute("aria-pressed",soFav); draw()}
      else if(d.bt!==undefined){tam=d.bt; $$("[data-bt]",el).forEach(b=>b.setAttribute("aria-pressed",b===t)); draw()}
      else if(d.bn!==undefined){niv=d.bn; $$("[data-bn]",el).forEach(b=>b.setAttribute("aria-pressed",b===t)); draw()}
      else if(d.bf){favs.has(d.bf)?favs.delete(d.bf):favs.add(d.bf); lsSet(BIB_FAV,JSON.stringify([...favs])); const on=favs.has(d.bf); t.setAttribute("aria-pressed",on); t.textContent=on?"★":"☆"; if(soFav) draw()}
      else if(d.bi) bibInserir(L.find(x=>x.id===d.bi));
    });
    $("[data-x]",el).onclick=closeDlg;
  },"bib");
}
function bibInserir(e){
  if(!e) return; if(e.kit) return insertKit(e.kit,e.nome);
  const mods=P.items.filter(i=>i.t==="mod"), x0=mods.length?Math.max(...mods.map(m=>m.x+m.W))+30:0;
  const ms=bibMods(e,x0); pushUndo(); for(const m of ms) P.items.push(m);
  sel=new Set(ms.map(m=>m.id)); closeDlg(); setView("draw"); setTool("select"); afterEdit(); updCtx(); fit();
  toast(`${e.nome} inserido. Ajuste as medidas no painel`);
}
