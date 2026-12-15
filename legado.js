/* SambaCifra: lançamento do CD "Legado: Ferrugem canta Alcione" e a Partitura das músicas.
   Pop-up ao entrar no app, destaque na página inicial e nas músicas, repertório pronto na ordem do CD (Premium)
   e a versão "Partitura" ao lado da Completa e da Simplificada.
   Roda depois do script principal e do recursos.js. Desligar o pop-up sem publicar: app_cfg "legado" = {"popup":false}. */

const LEG={
  nome:"Legado: Ferrugem canta Alcione",
  capa:"img/legado/capa.jpg",capaP:"img/legado/capa-p.jpg",
  /* id da cifra no catálogo, na ordem do CD, e as páginas da partitura */
  faixas:[
    ["gtmxdzr3ue",["p01"]],["gtmxdzr3u9",["p02"]],["gtmxdzr3uf",["p03"]],["gtmxdzr3ui",["p04"]],
    ["gtmxdzr3ub",["p05"]],["gtmxdzr3ud",["p06"]],["gtmxdzr3uk",["p07"]],["gtmxdzr3ua",["p08"]],
    ["gtmxdzr3uh",["p09"]],["gtmxdzr3uc",["p10"]],["gtmxdzr3u8",["p11"]],["gtmxdzr3ug",["p12"]],
    ["gtmxdzr3uj",["p13a","p13b"]]]
};
/* partituras por música (id do app). Outras músicas ganham partitura só incluindo aqui. */
const PARTITURA={};
LEG.faixas.forEach(([id,pp])=>PARTITURA["c-"+id]=pp.map(p=>"img/legado/"+p+".webp"));
const legIds=()=>LEG.faixas.map(([id])=>"c-"+id);
const legFaixa=id=>legIds().indexOf(id)+1;
const legSongs=()=>legIds().map(byId).filter(Boolean);
const legCfg=()=>Object.assign({popup:true},(typeof CFG==="object"&&CFG&&CFG.legado)||{});

/* coloca as músicas do CD no repertório pronto (o catálogo é recarregado de tempos em tempos, então repete) */
function legAplica(){legIds().forEach((id,i)=>{const s=byId(id);if(s&&!(s.cols&&s.cols[LEG.nome]===i+1))s.cols=Object.assign({},s.cols,{[LEG.nome]:i+1})})}
{const _lc=loadCatalog;window.loadCatalog=async function(){const r=await _lc.apply(this,arguments);legAplica();return r}}

try{Object.assign(PREM_WHY,{legado:"O repertório do CD Legado, prontinho na ordem do disco, é do Premium. As cifras de cada música continuam abertas para todos."});PREM_IMG.legado="reps";PZ_WHY.legado="reps"}catch(e){}

/* ---------- estilos ---------- */
(function(){const s=document.createElement("style");s.textContent=`
.legban{display:flex;align-items:center;gap:12px;width:100%;text-align:left;margin:4px 0 12px;padding:10px 12px 10px 10px;border-radius:16px;border:1px solid rgba(140,38,30,.25);background:linear-gradient(100deg,#f6ecdc,#fbf4ea);color:var(--ink);cursor:pointer;font:inherit}
.legban img{width:64px;height:64px;border-radius:10px;flex:none;object-fit:cover;box-shadow:0 2px 8px rgba(0,0,0,.15)}
.legban div{display:grid;gap:2px;min-width:0;flex:1}
.legban .k{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#a3281d}
.legban b{font-size:16px;line-height:1.2}.legban small{color:var(--muted);line-height:1.3}
.legban .go{font-size:22px;color:#a3281d;flex:none}
.tag.leg{background:#a3281d;color:#fff}
.legline{display:flex;align-items:center;gap:8px;margin:8px 0 2px;padding:6px 10px 6px 6px;border-radius:999px;border:1px solid rgba(140,38,30,.25);background:#f6ecdc;color:var(--ink);font:inherit;font-size:13px;cursor:pointer;max-width:100%}
.legline img{width:26px;height:26px;border-radius:50%;object-fit:cover;flex:none}
.legline span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.legline b{color:#a3281d}
.card.legcard{display:flex;align-items:center;gap:12px;border-color:rgba(140,38,30,.35);background:#fbf4ea}
.card.legcard img{width:58px;height:58px;border-radius:10px;object-fit:cover;flex:none}
.card.legcard .lt{display:grid;gap:3px;flex:1;min-width:0}
.card.legcard .go{position:static;flex:none}
.legrephead{display:flex;gap:12px;align-items:center;margin:2px 0 8px}
.legrephead img{width:84px;height:84px;border-radius:12px;object-fit:cover;box-shadow:0 2px 10px rgba(0,0,0,.15)}
.legrephead small{color:var(--muted);line-height:1.35}
#legpop{position:fixed;inset:0;z-index:45;background:rgba(20,16,12,.62);display:grid;place-items:center;padding:16px;animation:pzin .2s ease-out}
#legpop .box{position:relative;width:min(420px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:var(--paper,#fffaf3);border-radius:22px;box-shadow:0 18px 50px rgba(0,0,0,.35)}
#legpop .capa{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:22px 22px 0 0;background:#efe4d1}
#legpop .x{position:absolute;top:10px;right:10px;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.92);display:grid;place-items:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2)}
#legpop .x svg{width:18px;height:18px;stroke:#222;stroke-width:2.4;fill:none;stroke-linecap:round}
#legpop .tx{padding:16px 18px 18px;display:grid;gap:8px}
#legpop .k{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#a3281d}
#legpop h3{margin:0;font-family:var(--f-display);font-size:24px;line-height:1.15}
#legpop p{margin:0;line-height:1.45;color:var(--ink)}
#legpop .bt{display:grid;gap:8px;margin-top:6px}
#legpop .bt button{min-height:48px}
#legpop .lista{display:grid;margin-top:4px;border-top:1px solid var(--line,rgba(0,0,0,.1))}
#legpop .fx{display:grid;grid-template-columns:28px 1fr auto;gap:8px;align-items:center;padding:11px 2px;border:0;border-bottom:1px solid var(--line,rgba(0,0,0,.08));background:none;font:inherit;text-align:left;color:var(--ink);cursor:pointer}
#legpop .fx i{font-style:normal;color:var(--muted);font-variant-numeric:tabular-nums;text-align:right}
#legpop .fx b{font-weight:600}#legpop .fx small{font-family:var(--f-mono);color:var(--blue)}
.partwrap{display:grid;gap:12px;padding:4px 0 24px}
.partwrap .ph{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;color:var(--muted);font-size:13px}
.partwrap img{width:100%;height:auto;background:#fff;border-radius:8px;border:1px solid var(--line,rgba(0,0,0,.1));cursor:zoom-in;display:block}
#partzoom{position:fixed;inset:0;z-index:46;background:#fff;display:flex;flex-direction:column}
#partzoom .zb{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 8px) 10px 8px;border-bottom:1px solid #ddd;background:#fff}
#partzoom .zb b{flex:1;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#partzoom .zb button{min-width:44px;min-height:40px;border-radius:10px;border:1px solid #ccc;background:#fff;font:inherit;font-weight:800;font-size:18px;cursor:pointer}
#partzoom .zs{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}
#partzoom .zs img{display:block;margin:0 auto;height:auto;max-width:none}
`;document.head.appendChild(s)})();

const LEG_X='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const ICO_PART='<svg class="st" viewBox="0 0 24 24"><path d="M3 6h18M3 10h18M3 14h18M3 18h18"/><path d="M15 5v11"/><circle cx="13" cy="16.5" r="2.3"/></svg>';

/* ---------- pop-up / página do CD ---------- */
function legAbrir(origem){
  legAplica();const ss=legSongs();if(!ss.length)return false;
  if($("legpop"))$("legpop").remove();
  const d=document.createElement("div");d.id="legpop";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label",LEG.nome);
  d.innerHTML=`<div class="box"><button class="x" type="button" data-legx aria-label="Fechar">${LEG_X}</button>
    <img class="capa" src="${LEG.capa}" alt="Capa do CD Legado: Ferrugem e Alcione">
    <div class="tx"><span class="k">Lançamento · Novo CD</span><h3>${esc(LEG.nome)}</h3>
    <p>O novo CD do Ferrugem já está no SambaCifra: as ${ss.length} músicas com cifra completa, simplificada e a partitura.</p>
    <div class="bt"><button class="primary" type="button" data-legrep>Tocar na ordem do CD${!isPro()?`<span class="lock">Premium</span>`:""}</button>
    <button class="ghost" type="button" data-leglist>Ver as ${ss.length} músicas</button></div>
    <div class="lista" id="leglista" ${origem==="entrada"?"hidden":""}>${ss.map(s=>`<button class="fx" type="button" data-legsong="${esc(s.id)}"><i>${legFaixa(s.id)}</i><b>${esc(s.title)}</b><small>${esc(s.key)}</small></button>`).join("")}</div></div></div>`;
  document.body.appendChild(d);
  if(origem!=="entrada")d.querySelector("[data-leglist]").hidden=true;
  const fecha=()=>{d.remove();document.removeEventListener("keydown",esc_)};
  const esc_=e=>{if(e.key==="Escape")fecha()};document.addEventListener("keydown",esc_);
  d.addEventListener("click",e=>{
    const t=e.target;
    if(t===d||t.closest("[data-legx]"))return fecha();
    if(t.closest("[data-leglist]")){$("leglista").hidden=false;t.closest("[data-leglist]").hidden=true;$("leglista").scrollIntoView({behavior:"smooth",block:"start"});return}
    if(t.closest("[data-legrep]")){fecha();return legRepAbrir()}
    const b=t.closest("[data-legsong]");if(b){fecha();go("song",{id:b.dataset.legsong,rep:null,idx:0})}
  });
  return true;
}
function legRepAbrir(){
  legAplica();if(!isPro())return openDrawer("upsell",{why:"legado"});
  st.readyRep={name:LEG.nome,items:legSongs().map(s=>({id:s.id,delta:0}))};go("rep",{rep:"ready"});
}
/* aparece toda vez que a pessoa entra no app (uma vez por abertura) */
const legSess={get(){try{return sessionStorage.getItem("sc-legado")}catch(e){return"1"}},set(){try{sessionStorage.setItem("sc-legado","1")}catch(e){}}};
function legadoNaSessao(){return !!legSess.get()||!!$("legpop")}
function legEntrada(n){
  if(legSess.get()||!legCfg().popup)return;
  if(n>40)return; /* o catálogo não carregou (sem internet): deixa para a próxima abertura */
  const ocupado=st.view!=="home"||location.hash||$("pausa")||document.querySelector(".adpop")||(dr&&$("drawer")&&!$("drawer").hidden)||gateOn();
  if(ocupado||!legSongs().length)return setTimeout(()=>legEntrada(n+1),700);
  try{if(roda.following||roda.host)return}catch(e){}
  legSess.set();legAbrir("entrada");
}
setTimeout(()=>legEntrada(0),1800);

/* ---------- destaque na página inicial ---------- */
{const _dh=drawHome;window.drawHome=function(){_dh.apply(this,arguments);try{
  legAplica();if(st.tab!=="inicio"||!legSongs().length)return;const hero=document.querySelector("#view .hero2");if(!hero)return;
  const b=document.createElement("button");b.type="button";b.className="legban";b.dataset.legopen="1";
  b.innerHTML=`<img src="${LEG.capaP}" alt=""><div><span class="k">Lançamento · Novo CD</span><b>${esc(LEG.nome)}</b><small>${legSongs().length} cifras com partitura · repertório na ordem do CD</small></div><span class="go">›</span>`;
  hero.after(b);
}catch(e){console.warn("legado",e)}}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-legopen]");if(b){e.preventDefault();legAbrir("menu")}});

/* selo nas listas de músicas */
{const _sr=songRow;window.songRow=function(s,rank){let h=_sr.apply(this,arguments);if(s&&legFaixa(s.id))h=h.replace(`<span class="tag new">nova</span>`,"").replace("</b><small>",`<span class="tag leg">CD Legado</span></b><small>`);return h}}

/* repertórios prontos: o CD primeiro, com a capa */
{const _dt=drawTab;window.drawTab=function(){legAplica();_dt.apply(this,arguments);try{
  if(st.view!=="home"||st.tab!=="prontos")return;
  const c=[...document.querySelectorAll("#tabbody [data-colecao]")].find(x=>x.dataset.colecao===LEG.nome);if(!c)return;
  c.classList.add("legcard");const lk=c.querySelector(".lock");
  c.innerHTML=`<img src="${LEG.capaP}" alt=""><span class="lt"><b>${esc(LEG.nome)}${lk?lk.outerHTML:""}</b><small>Novo CD do Ferrugem · ${legSongs().length} músicas na ordem do disco</small></span><span class="go">›</span>`;
  const h=document.querySelector("#tabbody .help");if(h)h.after(c);
}catch(e){}}}
{const _rp=drawRep;window.drawRep=function(){_rp.apply(this,arguments);try{
  const r=curRep();if(!r||r.name!==LEG.nome||repById(st.rep))return;
  const h=document.querySelector(".rephead h2");if(!h)return;
  const w=document.createElement("div");w.className="legrephead";w.innerHTML=`<img src="${LEG.capaP}" alt=""><div><small>Novo CD do Ferrugem<br>Na ordem do disco · cada música tem a partitura</small></div>`;
  h.after(w);
}catch(e){}}}

/* ---------- na música ---------- */
const partOn=s=>!!(s&&PARTITURA[s.id]&&st.partId===s.id);
{const _sh=drawSongHead;window.drawSongHead=function(){_sh.apply(this,arguments);try{
  const s=byId(st.id),H=$("shead");if(!s||!H)return;
  const n=legFaixa(s.id);
  if(n){const b=document.createElement("button");b.type="button";b.className="legline";b.dataset.legopen="1";
    b.innerHTML=`<img src="${LEG.capaP}" alt=""><span>Faixa ${n} do CD <b>Legado</b> · ver o CD ›</span>`;
    const by=H.querySelector(".bylink");if(by)by.after(b);}
  if(PARTITURA[s.id]){
    let c=H.querySelector('[data-tool="versao"]');
    if(!c){const ch=H.querySelector(".chips");if(ch){ch.insertAdjacentHTML("beforeend",`<button class="chip" data-tool="versao">x${IC.caret}</button>`);c=H.querySelector('[data-tool="versao"]')}}
    if(c)c.innerHTML=esc(partOn(s)?"Partitura":curVer(s).label)+IC.caret;
  }
}catch(e){console.warn("legado",e)}}}
{const _ce=chipsExtras;window.chipsExtras=function(s){const h=_ce.apply(this,arguments);
  return (PARTITURA[s.id]?`<button class="learn ${partOn(s)?"":"alt"}" data-part="1">${ICO_PART}${partOn(s)?"Ver a cifra":"Partitura"}</button>`:"")+h}}
function partTroca(on){const s=byId(st.id);if(!s)return;st.partId=on?s.id:null;drawSong();scrollTo(0,0)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-part]");if(b)partTroca(!partOn(byId(st.id)))});

{const _ds=drawSong;window.drawSong=function(){_ds.apply(this,arguments);try{
  const s=byId(st.id);if(st.view!=="song"||!partOn(s))return;
  const w=document.querySelector("#view .sheetwrap");if(!w)return;
  const st_=$("strip");if(st_)st_.hidden=true;
  const pp=PARTITURA[s.id];
  w.innerHTML=`<div class="partwrap"><div class="ph"><span>Partitura${pp.length>1?` · ${pp.length} páginas`:""} · toque para ampliar</span><button class="linkbtn" type="button" data-part="1">Voltar para a cifra</button></div>`+
    pp.map((u,i)=>`<img src="${u}" alt="Partitura de ${esc(s.title)}${pp.length>1?", página "+(i+1):""}" data-zoom="${i}" loading="${i?"lazy":"eager"}">`).join("")+`</div>`;
}catch(e){console.warn("legado",e)}}}

/* ampliar a partitura */
document.addEventListener("click",e=>{const im=e.target.closest&&e.target.closest(".partwrap [data-zoom]");if(!im)return;
  const s=byId(st.id),pp=PARTITURA[s&&s.id];if(!pp)return;let z=1;
  const d=document.createElement("div");d.id="partzoom";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
  d.innerHTML=`<div class="zb"><b>${esc(s.title)} · partitura</b><button type="button" data-z="-1" aria-label="Diminuir">−</button><button type="button" data-z="1" aria-label="Aumentar">+</button><button type="button" data-zx aria-label="Fechar">${LEG_X.replace("<svg",'<svg width="18" height="18" style="stroke:#222;stroke-width:2.4;fill:none;stroke-linecap:round;vertical-align:-3px"')}</button></div><div class="zs">${pp.map(u=>`<img src="${u}" alt="">`).join("")}</div>`;
  document.body.appendChild(d);
  const zs=d.querySelector(".zs"),ap=()=>d.querySelectorAll(".zs img").forEach(i=>i.style.width=Math.round(100*z)+"%");
  z=innerWidth<700?1.6:1;ap();
  const alvo=zs.querySelectorAll("img")[+im.dataset.zoom];if(alvo)setTimeout(()=>alvo.scrollIntoView({block:"start"}),50);
  const fecha=()=>{d.remove();document.removeEventListener("keydown",k)},k=ev=>{if(ev.key==="Escape")fecha()};document.addEventListener("keydown",k);
  d.addEventListener("click",ev=>{if(ev.target.closest("[data-zx]"))return fecha();const b=ev.target.closest("[data-z]");if(b){z=Math.max(1,Math.min(3,z+ +b.dataset.z*.4));ap()}});
});

/* ao trocar de música, volta para a cifra */
{const _g=go;window.go=function(view,opts){try{if(view!=="song"||!opts||opts.id!==st.id)st.partId=null}catch(e){}return _g.apply(this,arguments)}}

/* escolher "Partitura" junto com Completa e Simplificada */
{const _dd=drawDrawer;window.drawDrawer=function(){_dd.apply(this,arguments);try{
  if(!dr||dr.kind!=="versao")return;const s=byId(st.id);if(!s||!PARTITURA[s.id])return;const B=$("dbody");
  const on=partOn(s);
  B.querySelectorAll("[data-v]").forEach(b=>{if(on)b.classList.remove("on");const o=b.onclick;b.onclick=ev=>{st.partId=null;o&&o.call(b,ev)}});
  const sub=B.querySelector(".sub");if(sub)sub.textContent=(vers(s).length+1)+" versões desta música.";
  B.insertAdjacentHTML("beforeend",`<button class="opt ${on?"on":""}" data-vpart="1"><b>Partitura</b><small>A grade do arranjo, com a melodia, as convenções e os acordes compasso por compasso.</small></button>`);
  B.querySelector("[data-vpart]").onclick=()=>{closeDrawer();partTroca(true)};
}catch(e){console.warn("legado",e)}}}
