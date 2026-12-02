/* SambaCifra: Repertório da banda, Minha versão, rolagem por voz (beta), sem internet e busca por voz ou link do YouTube.
   Roda depois do script principal e usa as funções e o estado dele (store, st, sb, USER, isPro, save, go, openDrawer...). */

/* ---------- estilos ---------- */
(function(){const css=`
.micq{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:38px;height:38px;border-radius:50%;border:0;background:transparent;color:var(--muted);display:grid;place-items:center;cursor:pointer}
.micq svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.micq.on{background:var(--orange);color:#fff;animation:micp 1.2s ease-in-out infinite}
@keyframes micp{50%{box-shadow:0 0 0 8px rgba(232,118,43,.18)}}
.search.big{position:relative}.search.big input#q{padding-right:48px}
.rtag{font-weight:700;color:var(--orange)}.rtag.off{color:#1f8a4c}
.bandabox{display:grid;gap:4px;margin:12px 0 2px;padding:12px 14px;border-radius:12px;background:var(--orange-soft);border:1px solid rgba(232,118,43,.35)}
.bandabox b{display:flex;align-items:center;gap:7px}.bandabox small{color:var(--ink);opacity:.8;line-height:1.35}
.bandabox .dot{width:9px;height:9px;border-radius:50%;background:#e23c3c;box-shadow:0 0 0 3px rgba(226,60,60,.2)}
.repmais{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.repmais .ghost{min-height:38px}
.repmais .ok{border-color:#1f8a4c;color:#1f8a4c}
.learn .beta{font-size:9px;font-weight:800;letter-spacing:.06em;background:var(--orange);color:#fff;border-radius:999px;padding:1px 5px;margin-left:2px}
.learn.live{background:var(--orange)}
.learn svg.st{fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#sheet .vozcur{background:var(--orange-soft);border-radius:6px;box-shadow:-6px 0 0 var(--orange-soft),6px 0 0 var(--orange-soft);transition:background .2s}
#vozbar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 86px);z-index:60;display:flex;align-items:center;gap:10px;background:var(--ink);color:var(--paper);border-radius:999px;padding:8px 8px 8px 14px;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:calc(100vw - 32px);font-size:14px}
#vozbar .pulse{width:10px;height:10px;border-radius:50%;background:#e23c3c;animation:micp 1.2s ease-in-out infinite;flex:none}
#vozbar small{opacity:.75}#vozbar>span:nth-child(2){white-space:nowrap}
#vozbar button{border:0;border-radius:999px;padding:6px 12px;font-weight:700;background:var(--paper);color:var(--ink);cursor:pointer}
.ytinfo{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:12px;background:var(--orange-soft);margin:4px 0 6px}
.ytinfo svg{width:34px;height:24px;flex:none}
.ytinfo div{display:grid;min-width:0}.ytinfo b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ytinfo small{color:var(--muted)}
.bdsw{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;margin:14px 0 4px;padding:12px 0;border-top:1px solid var(--line,rgba(0,0,0,.1))}
.bdsw input{width:22px;height:22px;flex:none;accent-color:var(--orange)}
`;const s=document.createElement("style");s.textContent=css;document.head.appendChild(s)})();

const RC_MIC='<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const RC_MINHA='<svg class="st" viewBox="0 0 24 24"><path d="M4 20h4l10-10-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/><circle cx="19" cy="19" r="2.2"/></svg>';
const RC_MICS='<svg class="st" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const RC_YT='<svg viewBox="0 0 34 24"><rect width="34" height="24" rx="6" fill="#e62117"/><path d="M14 7l8 5-8 5z" fill="#fff"/></svg>';

try{Object.assign(PREM_WHY,{
  minha:"No plano grátis você guarda 1 versão sua. No Premium, guarde a sua versão de quantas músicas quiser.",
  voz:"A rolagem por voz é do Premium: você canta e a cifra acompanha.",
  banda:"Tocar com a banda ao vivo é do Premium. Quem recebe o link acompanha de graça."})}catch(e){}

const rcPalavras=t=>norm(String(t||"")).replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(w=>w.length>1);
const rcVozR=()=>window.SpeechRecognition||window.webkitSpeechRecognition;

/* ============ Minha versão ============ */
function minhasAtivas(){return Object.values(store.minhas||{}).filter(m=>m&&m.texto&&!m.del).length}
function chipsExtras(s){
  const mine=curVer(s).mine;
  return (mine?"":`<button class="learn alt" data-tool="minha">${RC_MINHA}Minha versão${!isPro()&&minhasAtivas()>=1&&!minhaDe(s.id)?`<span class="lock sm">PRO</span>`:""}</button>`)+
    `<button class="learn alt ${VOZ.on?"live":""}" data-tool="voz">${RC_MICS}${VOZ.on?"Parar a voz":"Rolagem por voz"}<span class="beta">BETA</span>${!isPro()?`<span class="lock sm">PRO</span>`:""}</button>`;
}
function abrirMinha(s){if(!s)return;
  const m=minhaDe(s.id),tem=m&&m.texto&&!m.del;
  if(!tem&&!isPro()&&minhasAtivas()>=1) return openDrawer("upsell",{why:"minha"});
  const v=curVer(s),base=v.mine?((m&&m.base)||"Completa"):v.label;
  const texto=tem?m.texto:linesToText(v.lines),tom=tem?(m.tom||songKey(s)):songKey(s);
  go("edit",{ed:{song:s.id,ver:base,texto,orig:texto,otom:tom,tom,origem:null,minha:true}});
  if(!tem)setTimeout(()=>toast("Mude o que quiser. Só você vê esta versão."),300);
}
function salvarMinha(s,e){
  store.minhas=store.minhas||{};store.minhas[s.id]={texto:e.texto,tom:e.tom||"",base:e.ver,t:Date.now()};
  delete s.vers;st.ver="minha";save();
  toast(USER?"Minha versão salva na sua conta":"Minha versão salva neste aparelho. Entre na conta para levar para outros.");
  go("song",{id:s.id});
}
function apagarMinha(s){
  if(!confirm("Apagar a sua versão desta música? A cifra original continua no app."))return;
  store.minhas[s.id]={del:true,t:Date.now()};delete s.vers;if(st.ver==="minha")st.ver="completa";save();
  toast("Sua versão foi apagada");go("song",{id:s.id});
}

/* ============ Rolagem por voz (beta) ============ */
window.VOZ={on:false,rec:null,cur:-1,falhas:0};
function vozLinhas(){return [...document.querySelectorAll("#sheet span.r:not(.cr)")].map(el=>({el,w:rcPalavras(el.textContent)})).filter(x=>x.w.length)}
function vozToggle(){
  if(VOZ.on) return vozParar();
  if(!isPro()) return openDrawer("upsell",{why:"voz"});
  const R=rcVozR();
  if(!R) return toast("Este navegador não reconhece voz. No Android, use o Chrome. No iPhone, o Safari.");
  if(typeof play!=="undefined"&&play.on&&typeof stopPlay==="function")stopPlay();
  vozIniciar(R);
}
function vozIniciar(R){
  const r=new R();r.lang="pt-BR";r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
  Object.assign(VOZ,{rec:r,on:true,cur:-1,falhas:0});
  r.onresult=ev=>{
    if(st.view!=="song") return vozParar(true);
    let txt="";for(let i=ev.resultIndex;i<ev.results.length;i++)txt+=" "+ev.results[i][0].transcript;
    const q=rcPalavras(txt).slice(-6);if(q.length<2)return;
    const L=vozLinhas();if(!L.length)return;
    const ini=VOZ.cur<0?0:Math.max(0,VOZ.cur-1),fim=VOZ.cur<0?L.length:Math.min(L.length,VOZ.cur+9);
    let best=-1,bs=0;
    for(let i=ini;i<fim;i++){
      const ws=new Set(L[i].w.concat(L[i+1]?L[i+1].w.slice(0,2):[]));
      let sc=0;for(const w of q)if(ws.has(w))sc+=w.length>3?1.2:1;
      if(i<VOZ.cur)sc-=.6;if(i>VOZ.cur+4)sc-=.3;
      if(sc>bs){bs=sc;best=i}
    }
    const minimo=VOZ.cur<0?3:2;
    if(best>=0&&bs>=Math.min(minimo,q.length))vozIr(L,best);
  };
  r.onerror=e=>{
    if(e.error==="not-allowed"||e.error==="service-not-allowed"){toast("Libere o microfone para usar a rolagem por voz.");return vozParar()}
    if(e.error==="network"){toast("A rolagem por voz precisa de internet.");return vozParar()}
    if(e.error==="audio-capture"){toast("Não encontramos o microfone deste aparelho.");return vozParar()}
  };
  r.onend=()=>{if(!VOZ.on||VOZ.rec!==r)return;
    if(++VOZ.falhas>40){toast("A rolagem por voz parou. Toque de novo para continuar.");return vozParar()}
    setTimeout(()=>{if(VOZ.on&&VOZ.rec===r)try{r.start()}catch(_){}},150)};
  r.onspeechstart=()=>{VOZ.falhas=0};
  try{r.start()}catch(e){toast("Não deu para ligar o microfone agora.");VOZ.on=false;VOZ.rec=null}
  vozBarra();if(st.view==="song")drawSongHead();
  
}
function vozIr(L,i){
  const it=L[i];if(!it)return;
  if(VOZ.cur!==i){document.querySelectorAll("#sheet .vozcur").forEach(e=>e.classList.remove("vozcur"));it.el.classList.add("vozcur");VOZ.cur=i}
  const rc=it.el.getBoundingClientRect(),alvo=innerHeight*.3;
  if(Math.abs(rc.top-alvo)>innerHeight*.08)window.scrollBy({top:rc.top-alvo,behavior:"smooth"});
}
function vozParar(quieto){
  if(!VOZ.on)return;VOZ.on=false;const r=VOZ.rec;VOZ.rec=null;try{r&&r.abort()}catch(_){}
  document.querySelectorAll("#sheet .vozcur").forEach(e=>e.classList.remove("vozcur"));
  vozBarra();if(!quieto&&st.view==="song")drawSongHead();
}
function vozBarra(){
  let b=document.getElementById("vozbar");
  if(!VOZ.on){if(b)b.remove();return}
  if(!b){b=document.createElement("div");b.id="vozbar";b.setAttribute("role","status");document.body.appendChild(b)}
  b.innerHTML=`<span class="pulse"></span><span><b>Ouvindo…</b> <small>cante que a cifra acompanha</small></span><button type="button">Parar</button>`;
  b.querySelector("button").onclick=()=>vozParar();
}

/* ============ Busca por voz ============ */
function micBtnHTML(){return rcVozR()?`<button class="micq" id="micQ" type="button" aria-label="Buscar falando">${RC_MIC}</button>`:""}
function phRoda(inp){
  clearInterval(window._phT);const L=["Buscar música ou artista","Buscar um trecho da letra","Colar link do YouTube"];let i=0;inp.placeholder=L[0];
  window._phT=setInterval(()=>{if(!document.body.contains(inp)){clearInterval(window._phT);return}const m=$("micQ");if(m&&m.classList.contains("on"))return;i=(i+1)%L.length;inp.placeholder=L[i]},2600);
}
function buscaVozBind(){
  if($("q"))phRoda($("q"));
  const b=$("micQ"),inp=$("q");if(!b||!inp)return;
  b.onclick=()=>{
    const R=rcVozR();if(!R)return;
    if(b.classList.contains("on")){try{b._r&&b._r.stop()}catch(_){}return}
    if(VOZ.on)vozParar(true);
    const r=new R();r.lang="pt-BR";r.interimResults=true;r.continuous=false;r.maxAlternatives=1;b._r=r;
    const ph=inp.placeholder;b.classList.add("on");inp.placeholder="Fale o nome da música ou do artista…";
    r.onresult=ev=>{let t="";for(let i=0;i<ev.results.length;i++)t+=ev.results[i][0].transcript;t=t.trim();inp.value=t;st.q=t;
      if(ev.results[ev.results.length-1].isFinal)drawTab()};
    r.onerror=e=>{if(e.error==="not-allowed"||e.error==="service-not-allowed")toast("Libere o microfone para buscar falando.");else if(e.error==="no-speech")toast("Não ouvimos nada. Toque no microfone e fale.");else if(e.error==="network")toast("A busca por voz precisa de internet.")};
    r.onend=()=>{b.classList.remove("on");inp.placeholder="Buscar música ou artista";if(st.q.trim())drawTab()};
    try{r.start()}catch(_){b.classList.remove("on");inp.placeholder=ph}
  };
}

/* ============ Busca por link do YouTube ============ */
window.YTB={id:null,state:null,res:null};
function ytBuscaHTML(q){
  if(!/youtu\.?be/i.test(q))return null;
  const id=ytIdFrom(q);if(!id)return `<div class="empty">Esse link do YouTube não abriu. Copie o link do vídeo e cole aqui de novo.</div>`;
  if(YTB.id!==id){YTB.id=id;YTB.state="busca";YTB.res=null;ytBuscar(id)}
  if(YTB.state==="busca")return `<div class="empty">Procurando a música do vídeo…</div>`;
  if(YTB.state==="erro")return `<div class="empty">Não deu para ler esse link agora. Confira a internet e tente de novo.</div>`;
  const r=YTB.res;
  let h=`<div class="ytinfo">${RC_YT}<div><small>Do vídeo</small><b>${esc(r.titulo||"Vídeo do YouTube")}</b>${r.canal?`<small>${esc(r.canal)}</small>`:""}</div></div>`;
  if(r.songs.length)h+=`<div class="sec">${r.songs.length>1?"Músicas":"Música"} no SambaCifra</div><div class="rows" style="padding-bottom:0">${r.songs.map(s=>songRow(s)).join("")}</div><div class="pedlink"><span>Não é essa?</span><button class="linkbtn" id="pedirIt">Pedir a cifra</button></div>`;
  else h+=`<div class="empty">Ainda não temos a cifra desse vídeo.</div><div class="pedbox"><b>Quer essa cifra?</b><small>Peça e a gente coloca no app. As mais pedidas entram primeiro.</small><button class="primary" id="pedirIt">Pedir “${esc((r.busca||"essa música").slice(0,40))}”</button></div>`;
  return h;
}
function ytLimpa(t){
  return String(t||"").replace(/\([^)]*\)|\[[^\]]*\]|\{[^}]*\}/g," ")
    .replace(/\b(ao vivo|clipe oficial|v[ií]deo oficial|videoclipe|official( music)? video|official|oficial|lyric video|lyrics?|letra|[áa]udio|visualizer|dvd|cd|ep|hd|4k|feat\.?|ft\.?|part\.?|participa[cç][aã]o( especial)?)\b.*$/i," ")
    .replace(/[|•–—]/g," - ").replace(/\s+/g," ").trim();
}
function ytAcha(titulo,canal){
  const T=" "+rcPalavras(ytLimpa(titulo)).join(" ")+" ",tudo=" "+rcPalavras(titulo).join(" ")+" ";
  const A=new Set(rcPalavras(canal.replace(/\s*-\s*topic$/i,"")+" "+titulo));
  const out=[];
  for(const s of SONGS){
    const tw=rcPalavras(s.title);if(!tw.length)continue;
    const frase=" "+tw.join(" ")+" ";
    let sc=0;
    if(T.includes(frase))sc=tw.length*3+2;else if(tudo.includes(frase))sc=tw.length*3;else continue;
    const aw=rcPalavras(s.artist).filter(w=>!["grupo","banda","de","do","da","e"].includes(w));
    const hit=aw.filter(w=>A.has(w)).length;
    if(hit)sc+=4+hit;else if(tw.length<2)continue;
    out.push([sc,s]);
  }
  return out.sort((a,b)=>b[0]-a[0]).slice(0,8).map(x=>x[1]);
}
async function ytBuscar(id){
  try{
    const r=await fetch(SB_URL+"/functions/v1/yt-titulo",{method:"POST",headers:{"Content-Type":"application/json",apikey:SB_KEY,Authorization:"Bearer "+SB_KEY},body:JSON.stringify({id})});
    if(!r.ok)throw new Error(r.status);
    const d=await r.json();if(YTB.id!==id)return;
    const songs=[];for(const sid of d.songs||[]){const s=byId(sid);if(s&&!songs.includes(s))songs.push(s)}
    for(const s of ytAcha(d.titulo||"",d.canal||""))if(!songs.includes(s))songs.push(s);
    YTB.res={titulo:d.titulo||"",canal:String(d.canal||"").replace(/\s*-\s*Topic$/i,""),songs:songs.slice(0,8),busca:ytLimpa(d.titulo||"")||"essa música"};YTB.state="ok";
  }catch(e){if(YTB.id===id)YTB.state="erro"}
  if(st.view==="home"&&ytIdFrom(st.q)===id)drawTab();
}

/* ============ Repertórios: nuvem, banda e sem internet ============ */
function repsAjuda(){
  return USER?`<p class="help">Seus repertórios ficam salvos na sua conta e abrem em qualquer aparelho em que você entrar.</p>`
    :`<p class="help">Seus repertórios estão só neste aparelho. <button class="linkbtn" id="repEntrar">Entre na sua conta</button> para guardar na nuvem e abrir no celular, no tablet ou no computador.</p>`;
}
function repsAjudaBind(){const b=$("repEntrar");if(b)b.onclick=()=>openDrawer("conta")}
function repBadges(r){
  let b="";
  if(r.banda)b+=` · <span class="rtag">${r.dono?"com a banda":"da banda"}</span>`;
  if(r.offline)b+=` · <span class="rtag off">sem internet ✓</span>`;
  return b;
}
function repSoLeitura(r){return !!(r&&r.banda&&!r.dono&&(!r.editavel||!USER))}
function repExtras(r,ready,ro){
  if(ready)return "";
  let h="";
  if(r.banda&&r.dono)h+=`<div class="bandabox"><b><span class="dot"></span>Ao vivo com a banda</b><small>Quem abrir o link vê a lista na ordem e no tom, e recebe na hora cada mudança.${r.editavel?" A banda também pode mudar a lista.":""}</small></div>`;
  else if(r.banda)h+=`<div class="bandabox"><b><span class="dot"></span>Repertório da banda</b><small>${ro?(r.editavel&&!USER?"Entre na sua conta para poder mudar a lista.":"Só quem criou muda a lista. As mudanças chegam aqui sozinhas."):"A banda toda pode mudar a lista. O que você mudar chega para todos na hora."}</small></div>`;
  h+=`<div class="repmais">`;
  if(r.banda&&r.dono)h+=`<button class="ghost" id="bandaLink">Convidar a banda</button>`;
  else if(!r.banda)h+=`<button class="ghost" id="bandaOn">Tocar com a banda${!isPro()?`<span class="lock sm">PRO</span>`:""}</button>`;
  if(r.items.length)h+=`<button class="ghost ${r.offline?"ok":""}" id="offBtn">${r.offline?"Pronto para usar sem internet ✓":"Baixar para tocar sem internet"}</button>`;
  return h+`</div>`;
}
function repExtrasBind(r,ready,ro){
  if(ready)return;
  if($("bandaOn"))$("bandaOn").onclick=()=>bandaCriar(r);
  if($("bandaLink"))$("bandaLink").onclick=()=>openDrawer("banda",{id:r.id});
  if($("offBtn"))$("offBtn").onclick=()=>baixarOffline(r);
  if(r.banda){bandaCanal(r.banda);bandaAtualizar(r.banda)}
  if(r.offline)offlineConfere(r);
}

/* ----- Repertório da banda (link ao vivo) ----- */
window.BANDA={ch:{},sig:{},pend:{},t:null};
const itensBanda=r=>r.items.map(x=>({id:x.id,delta:x.delta||0}));
const sigBanda=r=>JSON.stringify([r.name,itensBanda(r)]);
const repDaBanda=code=>store.reps.find(x=>x.banda===code);
function bandaLinkDe(code){return SITE+"/#banda-"+code}
async function bandaCriar(r){
  if(!sb)return toast("Sem conexão com o servidor agora.");
  if(!USER){openDrawer("conta");setTimeout(()=>toast("Entre na sua conta para tocar com a banda."),300);return}
  if(!isPro())return openDrawer("upsell",{why:"banda"});
  if(!r.items.length)return toast("Adicione músicas antes de chamar a banda.");
  const {data,error}=await sb.rpc("banda_criar",{p_nome:r.name,p_items:itensBanda(r)});
  if(error||!data)return toast("Não deu para ligar agora. Tente de novo em instantes.");
  r.banda=data;r.dono=true;r.editavel=false;BANDA.sig[data]=sigBanda(r);save();bandaCanal(data);
  drawRep();openDrawer("banda",{id:r.id});
}
function bandaDrawer(B){
  const r=repById(dr.id);if(!r||!r.banda){closeDrawer();return}
  const link=bandaLinkDe(r.banda);
  B.innerHTML=`<h3>Tocar com a banda</h3>
   <p class="sub">Mande o link para a banda. Quem abrir vê “${esc(r.name)}” na ordem e no tom de cada música, e recebe na hora cada mudança que você fizer. Para acompanhar não precisa ser Premium.</p>
   ${qrHTML(link)}${copyBox("bdl",link)}
   <a class="primary wa" style="display:block;text-align:center;text-decoration:none" href="${waLink("Repertório da banda no SambaCifra: "+r.name+"\nAbra e acompanhe ao vivo: "+link)}" target="_blank" rel="noopener">Enviar no WhatsApp</a>
   <label class="bdsw"><span><b>A banda também pode mudar a lista</b><br><small style="color:var(--muted)">Quem tiver conta no SambaCifra poderá adicionar, tirar e trocar a ordem das músicas.</small></span><input type="checkbox" id="bdEd" ${r.editavel?"checked":""}></label>
   <button class="linkbtn" id="bdStop" style="color:#c0392b;margin-top:6px">Parar de compartilhar com a banda</button>`;
  $("bdEd").onchange=async e=>{const v=e.target.checked;const {data,error}=await sb.rpc("banda_config",{p_code:r.banda,p_editavel:v});
    if(error||!data){e.target.checked=!v;return toast("Não deu para mudar agora.")}
    r.editavel=v;save();bandaAvisa(r.banda);toast(v?"A banda agora pode mudar a lista":"Só você muda a lista agora");if(st.view==="rep")drawRep()};
  $("bdStop").onclick=async()=>{if(!confirm("Parar de compartilhar? A banda deixa de receber as mudanças. A lista continua com você."))return;
    const code=r.banda;await sb.rpc("banda_parar",{p_code:code});bandaAvisa(code);bandaSolta(code);
    delete r.banda;delete r.dono;delete r.editavel;save();closeDrawer();toast("A banda não recebe mais este repertório");if(st.view==="rep")drawRep()};
}
function bandaCanal(code){
  if(!sb||!code)return null;if(BANDA.ch[code])return BANDA.ch[code];
  try{const ch=sb.channel("banda-"+code,{config:{broadcast:{self:false}}});
    ch.on("broadcast",{event:"mudou"},()=>bandaAtualizar(code));ch.subscribe();BANDA.ch[code]=ch;return ch}catch(e){return null}
}
function bandaSolta(code){const ch=BANDA.ch[code];if(ch){try{sb.removeChannel(ch)}catch(_){}delete BANDA.ch[code]}}
function bandaAvisa(code){const ch=bandaCanal(code);if(ch)try{ch.send({type:"broadcast",event:"mudou",payload:{t:Date.now()}})}catch(_){}}
async function bandaAtualizar(code){
  if(!sb||BANDA.pend[code])return;
  const {data,error}=await sb.rpc("banda_ler",{p_code:code});
  const r=repDaBanda(code);if(!r||error)return;
  if(!data){if(!r.dono){delete r.banda;delete r.editavel;r.dono=true;BANDA.sig[code]=undefined;save();bandaSolta(code);toast(`“${r.name}” deixou de ser compartilhado. A lista ficou salva com você.`);if(st.view==="rep")drawRep()}return}
  const itens=(data.items||[]).filter(x=>x&&byId(x.id)).map(x=>({id:x.id,delta:x.delta||0}));
  const antes=sigBanda(r);
  r.name=data.nome||r.name;r.items=itens;r.editavel=!!data.editavel;if(data.dono)r.dono=true;
  BANDA.sig[code]=sigBanda(r);
  if(sigBanda(r)!==antes){save();
    if(st.view==="rep"&&curRep()===r)drawRep();
    else if(st.view==="song"&&st.rep===r.id){const i=r.items.findIndex(x=>x.id===st.id);if(i>=0)st.idx=i;drawSongTop()}}
}
function bandaAoSalvar(){
  clearTimeout(BANDA.t);BANDA.t=setTimeout(async()=>{
    if(!sb||!USER)return;
    for(const r of store.reps){
      if(!r.banda||!(r.dono||r.editavel)||BANDA.sig[r.banda]===undefined)continue;
      const sg=sigBanda(r);if(sg===BANDA.sig[r.banda])continue;
      const code=r.banda;BANDA.pend[code]=true;
      const {data,error}=await sb.rpc("banda_salvar",{p_code:code,p_nome:r.name,p_items:itensBanda(r)});
      BANDA.pend[code]=false;
      if(!error&&data){BANDA.sig[code]=sg;bandaAvisa(code)}
      else if(!error)toast("Esta lista só pode ser mudada por quem criou.");
    }
  },700);
}
function bandaAoExcluir(r){if(!r||!r.banda)return;const code=r.banda;if(r.dono&&sb)sb.rpc("banda_parar",{p_code:code}).then(()=>bandaAvisa(code));bandaSolta(code)}
async function joinBanda(code){
  code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(!code)return;
  if(!sb)return toast("Sem conexão com o servidor agora.");
  const {data,error}=await sb.rpc("banda_ler",{p_code:code});
  if(error)return toast("Não deu para abrir agora. Tente de novo em instantes.");
  if(!data)return toast("Esse repertório da banda não existe mais.");
  let r=repDaBanda(code);
  const itens=(data.items||[]).filter(x=>x&&byId(x.id)).map(x=>({id:x.id,delta:x.delta||0}));
  if(!r){r={id:"b"+code+Date.now().toString(36),name:data.nome||"Repertório da banda",items:itens,banda:code,dono:!!data.dono,editavel:!!data.editavel};store.reps.push(r)}
  else Object.assign(r,{name:data.nome||r.name,items:itens,editavel:!!data.editavel});
  BANDA.sig[code]=sigBanda(r);save();bandaCanal(code);
  go("rep",{rep:r.id});
  if(!r.dono)setTimeout(()=>toast("Você está acompanhando o repertório da banda"),300);
}
/* ao abrir o app e ao voltar para ele: pega a lista atual de cada repertório da banda */
function bandaTodos(){for(const r of store.reps)if(r.banda){bandaCanal(r.banda);bandaAtualizar(r.banda)}}
setTimeout(bandaTodos,2500);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")setTimeout(bandaTodos,800)});

/* ----- Sem internet: guarda as cifras (e a batucada, no Premium) do repertório ----- */
function offlineArquivos(r){
  const dados=new Set(),midia=new Set();
  for(const it of r.items){const s=byId(it.id);if(!s)continue;
    if(s.c!=null&&CHUNKS[s.c])dados.add("/data/"+CHUNKS[s.c]);
    if(isPro()){const b=bpmSug(s);if(b){try{const ref=bReferencia(BRITMO,b),base=`${BRITMO.pasta}/${ref}`;midia.add(base+"/meta.json");BRITMO.instrumentos.forEach(i=>midia.add(`${base}/${i.id}.mp3`))}catch(_){}}}}
  if(midia.size)midia.add("/batucada/calibra.mp3");
  return{dados:[...dados],midia:[...midia]};
}
async function baixarOffline(r){
  if(!("caches" in window))return toast("Este navegador não guarda cifras para usar sem internet.");
  if(!navigator.onLine)return toast("Conecte na internet para baixar.");
  const b=$("offBtn"),{dados,midia}=offlineArquivos(r),tot=dados.length+midia.length;let n=0,falhou=0;
  const passo=()=>{if(b){b.disabled=true;b.textContent=`Baixando… ${Math.round(n/tot*100)}%`}};passo();
  const guarda=async(cache,u)=>{try{const c=await caches.open(cache);if(!(await c.match(u))){const res=await fetch(u,{cache:"reload"});if(res.ok)await c.put(u,res);else falhou++}}catch(e){falhou++}n++;passo()};
  const fila=[...dados.map(u=>["sambacifra-dados",u]),...midia.map(u=>["sambacifra-midia",u])];
  await Promise.all([0,1,2,3].map(async()=>{while(fila.length){const [c,u]=fila.shift();await guarda(c,u)}}));
  if(falhou){if(b){b.disabled=false;b.textContent="Baixar para tocar sem internet"}return toast("Parte não baixou. Confira a internet e tente de novo.")}
  r.offline=Date.now();save();if(st.view==="rep")drawRep();
  toast(`Pronto: ${r.items.length} música${r.items.length===1?"":"s"} abrem sem internet${midia.length?", com a batucada":""}`);
}
async function offlineConfere(r){
  try{const {dados}=offlineArquivos(r);for(const u of dados){if(!(await caches.match(u))){r.offline=0;save();const b=$("offBtn");if(b&&st.view==="rep"){b.classList.remove("ok");b.textContent="Baixar de novo para usar sem internet"}return}}}catch(_){}
}

/* ============ Busca pelo trecho da letra ============ */
window.LTR={estado:null,dados:null};
function letraCarregar(){
  if(LTR.estado)return;LTR.estado="carregando";
  fetch("data/"+LETRAS).then(r=>{if(!r.ok)throw 0;return r.json()}).then(o=>{
    const d=[];for(const k in o){const s=byId("s"+k);if(!s)continue;const linhas=o[k].split("\n");
      const ln=linhas.map(l=>" "+norm(l).replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim()+" ");
      d.push({s,linhas,ln,tudo:ln.join("").replace(/\s+/g," ")})}
    LTR.dados=d;LTR.estado="ok";
  }).catch(e=>{console.warn("letras",e);LTR.estado="erro"}).finally(()=>{if(st.view==="home"&&st.q.trim())drawTab()});
}
function letraAcha(q,fora){
  const nq=" "+norm(q).replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();
  const ws=nq.trim().split(" ").filter(Boolean),res=[],usados=new Set();
  const linhaDe=(x,p)=>{let acc=0;for(let i=0;i<x.ln.length;i++){acc+=x.ln[i].length-1;if(acc>p)return i}return 0};
  /* 1) o trecho exato, mesmo passando de uma linha para a outra */
  for(const x of LTR.dados){if(fora.has(x.s.id))continue;const p=x.tudo.indexOf(nq);if(p>=0){const tw=rcPalavras(x.s.title);res.push({s:x.s,sc:tw.length&&tw.filter(w=>nq.includes(" "+w)).length>=Math.ceil(tw.length*.6)?4:3,linha:x.linhas[linhaDe(x,p)]});usados.add(x)}}
  /* 2) se não achou: todas as palavras na mesma linha, em qualquer ordem */
  if(!res.length)for(const x of LTR.dados){if(fora.has(x.s.id)||usados.has(x))continue;
    const i=x.ln.findIndex(l=>ws.every(w=>l.includes(" "+w+" ")));if(i>=0){res.push({s:x.s,sc:2,linha:x.linhas[i]});usados.add(x)}}
  /* 3) ainda nada: as palavras principais espalhadas na música */
  const fortes=ws.filter(w=>w.length>3);
  if(!res.length&&fortes.length>=3)for(const x of LTR.dados){if(fora.has(x.s.id)||usados.has(x))continue;
    if(fortes.every(w=>x.tudo.includes(" "+w+" "))){const i=x.ln.findIndex(l=>l.includes(" "+fortes[0]+" "));res.push({s:x.s,sc:1,linha:x.linhas[Math.max(0,i)]})}}
  return res.sort((a,b)=>b.sc-a.sc||a.s.title.localeCompare(b.s.title,"pt"));
}
function letraTrecho(linha,ws){
  const n=[...linha].map(c=>{const x=norm(c);return /^[a-z0-9]$/.test(x[0]||"")?x[0]:" "}).join("");
  const re=new RegExp("(^|[^a-z0-9])"+ws.map(w=>w.replace(/[^a-z0-9]/g,"")).join("[^a-z0-9]+"));
  const m=re.exec(n);if(!m)return linha;
  let i=m.index+m[1].length;if(i<28)return linha;
  let k=i,pal=0;while(k>0&&pal<2){k--;if(n[k]===" "&&n[k-1]!==" ")pal++}
  return "…"+linha.slice(k).trim();
}
function letraHTML(q,jaListadas){
  if(typeof LETRAS==="undefined"||!/\S/.test(q))return "";
  const nq=norm(q).trim(),ws=nq.split(/\s+/).filter(Boolean);
  if(ws.length<2||nq.length<7)return "";
  if(LTR.estado!=="ok"){letraCarregar();return LTR.estado==="erro"?"":`<div class="sec">Na letra</div><div class="empty" style="padding:14px">Procurando esse trecho nas letras…</div>`}
  const fora=new Set(jaListadas.map(s=>s.id)),r=letraAcha(q,fora);
  if(!r.length)return "";
  return `<div class="sec">Na letra${r.length>1?` · ${r.length>40?"40+":r.length} músicas`:""}</div><div class="rows" style="padding-bottom:0">${r.slice(0,40).map(x=>songRow(x.s).replace("</small>",`</small><small class="letq">“${esc(letraTrecho(x.linha,ws))}”</small>`)).join("")}</div>`;
}
(function(){const s=document.createElement("style");s.textContent=`.letq{display:block;font-style:italic;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;margin-top:2px}`;document.head.appendChild(s)})();

/* ============ Pausa do SambaCifra (plano grátis) ============
   A 1ª e a 2ª cifra do dia são livres. Da 3ª em diante, a cada 3 cifras novas, entra um vídeo curto do Premium.
   "Pular" libera aos 15 s (regra do Google Play para tela cheia). A partir da 2ª pausa do dia, quem não tem
   conta precisa entrar para continuar grátis. Nada disso aparece no Premium, no palco, na roda, no repertório
   da banda de outra pessoa nem no meio da sequência de um repertório. Desliga pela chave app_cfg "pausa" = false. */
const PZ_VID={raiz:"p01_raiz",p90:"p02_pagode90",atual:"p03_atual",bat:"p04_batucada",reps:"p05_repertorios_banda",mao:"p06_mao_no_instrumento",ferr:"p07_ferramentas",roda:"p08_roda",preco:"p09_preco"};
const PZ_ROD=["bat","reps","mao","ferr","roda"];
const PZ_EST={
  raiz:["fundo de quintal","jorge aragao","zeca pagodinho","arlindo cruz","almir guineto","beth carvalho","cartola","paulinho da viola","martinho da vila","jovelina","dona ivone lara","nelson cavaquinho","candeia","noel rosa","samba de raiz","sombrinha","bezerra da silva","diogo nogueira","joao nogueira","clara nunes","alcione","leci brandao","arlindinho","luiz carlos da vila","monarco","wilson das neves","benito de paula","agepe","reinaldo"],
  p90:["exaltasamba","revelacao","so pra contrariar","raca negra","turma do pagode","katinguele","negritude junior","art popular","molejo","pixote","os morenos","soweto","kiloucura","sensacao","belo","sorriso maroto","grupo raca","karametade","malicia","fundo de quintal e","jeito moleque","bom gosto","pique novo","doce encontro","samprazer","envolvencia","di proposito","rodriguinho","netinho de paula"],
  atual:["menos e mais","thiaguinho","ferrugem","pericles","marvvila","dilsinho","mumuzinho","suel","vitinho","tiee","matheusinho","lucas morato","xande de pilares","diggo","grupo vou pro sereno","vou pro sereno","sorriso e","glauber","gabriel do borel","tiago bendo","ludmilla"]};
const pzCfg=()=>{const c=(typeof CFG==="object"&&CFG&&CFG.pausa);return Object.assign({on:true,a_partir:3,cada:3,pular:15,conta_na:2,preco_cada:3},typeof c==="object"&&c?c:{},c===false?{on:false}:{})};
const pzHoje=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
function pzLe(){let o={};try{o=JSON.parse(localStorage.getItem("sc-pausa")||"{}")||{}}catch(e){}
  if(o.d!==pzHoje())o={d:pzHoje(),abertas:[],ult:0,hoje:0,total:o.total||0,rod:o.rod||0,quando:o.quando||0,vistos:o.vistos||[]};return o}
function pzGrava(o){try{localStorage.setItem("sc-pausa",JSON.stringify(o))}catch(e){}}
function pausaLigada(){return pzCfg().on}
function pausaRecente(){const o=pzLe();return Date.now()-(o.quando||0)<5*60000}
function pzEstilo(){
  const ids=[...(store.hist||[]),...pzLe().abertas],c={raiz:0,p90:0,atual:0};
  for(const id of ids){const s=byId(id);if(!s)continue;const a=norm(s.artist||"");
    for(const k in PZ_EST)if(PZ_EST[k].some(x=>a.includes(x))){c[k]++;break}}
  const top=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return top[1]>=2?top[0]:null;
}
/* o que a pessoa tentou usar e é do Premium (toque num recurso com cadeado) diz qual vídeo mostrar */
const PZ_WHY={bt:"bat",rol:"mao",voz:"mao",roda:"roda",reps:"reps",songs:"reps",ready:"reps",banda:"reps",met:"ferr",af:"ferr",tom:"ferr",minha:"ferr",ac:"ferr"};
function pzIntLe(){try{return JSON.parse(localStorage.getItem("sc-pausa-int")||"{}")||{}}catch(e){return{}}}
function pzIntGrava(o){try{localStorage.setItem("sc-pausa-int",JSON.stringify(o))}catch(e){}}
function pzInteresse(why){const k=PZ_WHY[why];if(!k)return;const o=pzIntLe(),x=o[k]||{n:0};x.n++;x.t=Date.now();x.mostrado=0;o[k]=x;pzIntGrava(o)}
function pzInteresses(){const o=pzIntLe(),agora=Date.now();
  return Object.entries(o).filter(([k,x])=>x&&agora-x.t<14*864e5&&(x.mostrado||0)<2).sort((a,b)=>b[1].t-a[1].t||b[1].n-a[1].n).map(([k])=>k)}
function pzEscolhe(o){
  const c=pzCfg(),vistos=o.vistos||[],recente=k=>vistos.slice(-2).includes(k);
  const pega=k=>{o.vistos=[...vistos,k].slice(-6);const it=pzIntLe();if(it[k]){it[k].mostrado=(it[k].mostrado||0)+1;pzIntGrava(it)}return k};
  // 1) quem já viu várias pausas: o vídeo do preço, de 3 em 3
  if(o.total>=3&&(o.total-3)%c.preco_cada===0&&!recente("preco"))return pega("preco");
  // 2) o recurso Premium que a pessoa tentou usar nos últimos 14 dias
  for(const k of pzInteresses())if(!recente(k))return pega(k);
  // 3) o estilo que ela mais toca: na 1ª pausa do dia e depois a cada 2 pausas
  const e=pzEstilo();if(e&&(o.hoje===0||o.hoje%2===0)&&!recente(e))return pega(e);
  // 4) rodízio dos recursos, começando pelo que combina com o uso (quem monta repertório vê o de repertórios e banda)
  const rod=PZ_ROD.slice();try{if((store.reps||[]).length){rod.splice(rod.indexOf("reps"),1);rod.unshift("reps")}}catch(_){}
  for(let i=0;i<rod.length;i++){const k=rod[(o.rod+i)%rod.length];if(!recente(k)){o.rod=o.rod+i+1;return pega(k)}}
  return pega(e||rod[0]);
}
function pzIsento(opts){
  try{
    if(isPro()||(typeof isAdmin!=="undefined"&&isAdmin))return true;
    if(st.stage||roda.following||roda.host)return true;
    if(typeof gateOn==="function"&&gateOn())return true;
    if(!navigator.onLine)return true;
    const s=byId(opts.id);if(!s||s.pending)return true;
    if(opts.rep&&st.view==="song"&&opts.rep===st.rep)return true;            // seguindo a sequência do repertório
    const r=opts.rep&&repById(opts.rep);if(r&&r.banda&&!r.dono)return true;   // repertório da banda de outra pessoa
  }catch(e){return true}
  return false;
}
/* conta a música aberta hoje e diz se esta abertura pede a pausa */
function pzConta(id,opts){
  const o=pzLe(),c=pzCfg();
  if(!o.abertas.includes(id)){o.abertas.push(id);if(o.abertas.length>80)o.abertas=o.abertas.slice(-80)}
  pzGrava(o);
  if(!c.on||pzIsento(Object.assign({id},opts||{})))return false;
  const n=o.abertas.length;
  return n>=c.a_partir&&n-o.ult>=c.cada;
}
function pzEvento(ad,tipo,song){try{if(/^(localhost|127\.)/.test(location.hostname))return;if(sb)sb.rpc("registrar_anuncio",{p_device:typeof DEVICE==="string"?DEVICE:null,p_ad:("v-"+ad).slice(0,60),p_tipo:tipo,p_local:"pausa",p_song:song?String(song):null}).then(()=>{},()=>{})}catch(e){}}

window.PZ=null;
function pausaAbrir(id,seguir,soConta){
  const o=pzLe(),c=pzCfg(),ad=soConta?"conta":pzEscolhe(o);
  if(!soConta){o.ult=o.abertas.length;o.hoje++;o.total++;o.quando=Date.now();pzGrava(o)}
  const pedeConta=soConta||(!USER&&o.hoje>=c.conta_na);
  const el=document.createElement("div");el.id="pausa";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Pausa do SambaCifra");
  el.innerHTML=`<div class="pzbar"><span class="pzlbl">Pausa do SambaCifra</span><button type="button" class="pzsom" id="pzSom" aria-label="Som">${PZ_SOM_ON}</button><button type="button" class="pzpular" id="pzPular" disabled>Sua cifra abre em <b>${c.pular}</b></button></div>
    <div class="pzvid"><video id="pzV" playsinline preload="auto" ${soConta?"":`src="/video/pausa/${PZ_VID[ad]}.mp4"`}></video><div class="pzfim" id="pzFim" hidden></div></div>
    <div class="pzbot"><button type="button" class="pzprem" id="pzPrem">Seja Premium e toque sem pausas</button><small>No anual, menos de R$ 5 por mês</small></div>`;
  document.body.appendChild(el);document.body.classList.add("pzon");
  const V=$("pzV"),P=$("pzPular"),S=$("pzSom");
  const Z=window.PZ={id,ad,seguir,pedeConta,restante:c.pular*1000,ult:performance.now(),liberado:false,t:null,fim:false};
  if(soConta){pzDepois();return}
  pzEvento(ad,"imp",id);
  const tenta=()=>{V.muted=false;const p=V.play();if(p&&p.catch)p.catch(()=>{V.muted=true;S.innerHTML=PZ_SOM_OFF;V.play().catch(()=>{})})};
  tenta();
  S.onclick=()=>{V.muted=!V.muted;S.innerHTML=V.muted?PZ_SOM_OFF:PZ_SOM_ON;if(V.paused)V.play().catch(()=>{})};
  V.onended=()=>{Z.fim=true;pzEvento(ad,"fim",id);pzLibera()};
  V.onerror=()=>{pzEvento(ad,"erro",id);Z.restante=Math.min(Z.restante,3000)};
  P.onclick=()=>{if(!Z.liberado)return;if(!Z.fim)pzEvento(ad,"pular",id);pzDepois()};
  $("pzPrem").onclick=()=>{pzEvento(ad,"clique",id);pzMarcaClique(ad);V.pause();openDrawer("upsell",{why:"tudo"})};
  Z.t=setInterval(()=>{
    const agora=performance.now(),dt=agora-Z.ult;Z.ult=agora;
    const gaveta=typeof dr!=="undefined"&&dr;
    if(gaveta){if(!V.paused)V.pause();return}
    if(isPro()){pzFecha();Z.seguir();return}                                   // assinou: segue sem pausa
    if(V.paused&&!Z.fim&&!Z.liberado&&V.readyState>1)V.play().catch(()=>{});
    if(!Z.liberado){Z.restante-=dt;const r=Math.ceil(Z.restante/1000);if(r<=0)pzLibera();else P.innerHTML=`Sua cifra abre em <b>${r}</b>`}
  },250);
}
const PZ_SOM_ON='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const PZ_SOM_OFF='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
function pzLibera(){const Z=PZ;if(!Z||Z.liberado)return;Z.liberado=true;const P=$("pzPular");if(P){P.disabled=false;P.innerHTML=Z.pedeConta?"Continuar ›":"Pular ›";P.classList.add("on")}}
function pzDepois(){
  const Z=PZ;if(!Z)return;
  if(Z.pedeConta&&!USER){
    const V=$("pzV");if(V)V.pause();pzEvento(Z.ad,"conta",Z.id);clearInterval(Z.t);
    {const o=pzLe();o.conta=1;pzGrava(o)}
    const f=$("pzFim");f.hidden=false;
    f.innerHTML=`<b>Entre na sua conta para continuar grátis</b><small>É de graça e leva poucos segundos. Seus repertórios e favoritas ficam salvos em qualquer aparelho.</small><button type="button" class="pzprem" id="pzEntrar">Entrar e abrir a cifra</button>`;
    $("pzPular").hidden=true;
    $("pzEntrar").onclick=()=>{
      try{sessionStorage.setItem("sc-pausa-abrir",Z.id);const s=byId(Z.id);if(s)history.replaceState(null,"",songPath(s))}catch(e){}
      pzFecha();openDrawer("conta");setTimeout(()=>toast("Entre para continuar abrindo cifras de graça"),300);
    };
    return;
  }
  pzFecha();Z.seguir();
}
function pzFecha(){const Z=PZ;if(Z)clearInterval(Z.t);window.PZ=null;const el=$("pausa");if(el){const v=el.querySelector("video");if(v){v.pause();v.removeAttribute("src");v.load()}el.remove()}document.body.classList.remove("pzon")}
/* depois de entrar na conta, abre a cifra que estava esperando */
setTimeout(()=>{try{sb&&sb.auth.onAuthStateChange((ev,ses)=>{if(!ses)return;let id=null;try{id=sessionStorage.getItem("sc-pausa-abrir");sessionStorage.removeItem("sc-pausa-abrir")}catch(e){}
  if(id&&byId(id))setTimeout(()=>{closeDrawer();_pzGo("song",{id,delta:0,rep:null})},400)})}catch(e){}},1500);

/* toda abertura de música passa por aqui */
const _pzGo=go;
window.go=function(view,opts){
  opts=opts||{};
  if(PZ&&$("pausa"))return;                                                   // com a pausa aberta, nada navega por trás
  if(view==="song"&&opts.id&&!PZ&&!USER&&pzLe().conta&&pzCfg().on&&!pzIsento(opts)){const id=opts.id;pzConta(id,opts);pausaAbrir(id,()=>_pzGo(view,opts),true);return}
  if(view==="song"&&opts.id&&!PZ&&pzConta(opts.id,opts)){
    const id=opts.id;pausaAbrir(id,()=>_pzGo(view,opts));return;
  }
  return _pzGo(view,opts);
};
/* quem chega direto numa cifra (Google, link) também conta */
setTimeout(()=>{try{if(st.view==="song"&&st.id){const o=pzLe();if(!o.abertas.includes(st.id)){o.abertas.push(st.id);pzGrava(o)}}}catch(e){}},800);
(function(){const s=document.createElement("style");s.textContent=`
body.pzon{overflow:hidden}
#pausa{position:fixed;inset:0;z-index:38;background:#14161c;color:#fff;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px calc(env(safe-area-inset-bottom,0px) + 14px);gap:10px;animation:pzin .2s ease-out}
@keyframes pzin{from{opacity:0}to{opacity:1}}
#pausa .pzbar{display:flex;align-items:center;gap:8px;min-height:44px}
#pausa .pzlbl{flex:1;font-size:13px;font-weight:700;letter-spacing:.02em;opacity:.7}
#pausa .pzsom{width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.12);display:grid;place-items:center;cursor:pointer}
#pausa .pzsom svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#pausa .pzpular{border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;border-radius:999px;padding:10px 16px;font:inherit;font-size:14px;min-height:40px}
#pausa .pzpular b{font-variant-numeric:tabular-nums}
#pausa .pzpular.on{background:#fff;color:#14161c;font-weight:800;cursor:pointer;border-color:#fff}
#pausa .pzvid{flex:1;min-height:0;position:relative;display:grid;place-items:center}
#pausa video{max-width:100%;max-height:100%;aspect-ratio:9/16;border-radius:18px;background:#000;object-fit:contain}
#pausa .pzfim{position:absolute;inset:0;display:grid;align-content:center;gap:12px;text-align:center;padding:24px;background:rgba(20,22,28,.92);border-radius:18px}
#pausa .pzfim b{font-size:20px;line-height:1.25}#pausa .pzfim small{opacity:.8;line-height:1.4}
#pausa .pzbot{display:grid;gap:6px;text-align:center}
#pausa .pzprem{border:0;border-radius:14px;background:var(--orange,#e2640f);color:#fff;font:inherit;font-weight:800;font-size:16px;min-height:52px;padding:12px 16px;cursor:pointer}
#pausa .pzbot small{opacity:.7;font-size:13px}
`;document.head.appendChild(s)})();

/* ----- quem tocou em "Seja Premium" na pausa e depois assinou: conta para o vídeo ----- */
function pzMarcaClique(ad){try{localStorage.setItem("sc-pausa-clique",JSON.stringify({ad,t:Date.now()}))}catch(e){}}
function pzConfereConv(){try{
  if(!PREMIUM)return;const c=JSON.parse(localStorage.getItem("sc-pausa-clique")||"null");
  if(!c||c.ok||Date.now()-c.t>14*864e5)return;c.ok=1;localStorage.setItem("sc-pausa-clique",JSON.stringify(c));pzEvento(c.ad,"conv",null);
}catch(e){}}
setTimeout(pzConfereConv,8000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")setTimeout(pzConfereConv,4000)});

/* ----- Painel do professor: aba Pausa ----- */
const PZ_NOME={raiz:"Raiz",p90:"Pagode 90/2000",atual:"Atual",bat:"Batucada",reps:"Repertórios e banda",mao:"Mão no instrumento",ferr:"Ferramentas",roda:"Roda ao vivo",preco:"Preço",conta:"Pedido de conta"};
let PZ_ADM=null;
async function admPausa(){
  const box=$("admPz");if(!box)return;
  const dias=st.pzDias||7;
  const {data:d,error}=await sb.rpc("admin_pausa",{p_key:ADMIN_KEY,p_dias:dias});
  if(!$("admPz"))return;
  if(error||!d){box.innerHTML=`<p class="help">Não foi possível carregar.</p>`;return}
  const n=x=>+x||0,pc=(a,b)=>b?Math.round(n(a)/n(b)*100)+"%":"–",dd=x=>{const[y,m,di]=x.split("-");return`${di}/${m}`};
  const V=(d.videos||[]).map(v=>({...v,k:String(v.ad).replace(/^v-/,"")}));
  const vids=V.filter(v=>v.k!=="conta");
  const tot=k=>vids.reduce((a,v)=>a+n(v[k]),0);
  const conta=V.find(v=>v.k==="conta");
  const ctr=v=>n(v.imp)?n(v.clique)/n(v.imp):0;
  const melhor=vids.filter(v=>n(v.imp)>=20).sort((a,b)=>ctr(b)-ctr(a))[0];
  const S=(d.serie||[]).filter(x=>x.dia>=d.inicio),mx=Math.max(1,...S.map(x=>n(x.imp)));
  box.innerHTML=`
   <div class="pzper">${[[1,"Hoje"],[7,"7 dias"],[30,"30 dias"]].map(([k,l])=>`<button data-pzd="${k}" aria-pressed="${dias===k}">${l}</button>`).join("")}</div>
   <div class="admstats ace4"><div><b>${tot("imp")}</b><span>Pausas mostradas</span></div><div><b>${tot("clique")}</b><span>Cliques em Premium</span></div><div><b>${pc(tot("clique"),tot("imp"))}</b><span>Taxa de clique</span></div><div><b>${tot("conv")}</b><span>Assinaram depois</span></div></div>
   <section class="admcard"><h3>Por vídeo <small>${dias===1?"hoje":"últimos "+dias+" dias"}</small></h3>
    ${vids.length?`<div class="pztab"><table><thead><tr><th>Vídeo</th><th>Vezes</th><th>Até o fim</th><th>Cliques</th><th>Assin.</th></tr></thead><tbody>
    ${vids.sort((a,b)=>ctr(b)-ctr(a)||n(b.imp)-n(a.imp)).map(v=>`<tr${melhor&&v===melhor?' class="top"':""}><td>${esc(PZ_NOME[v.k]||v.k)}${melhor&&v===melhor?" ★":""}</td><td>${n(v.imp)}</td><td>${pc(v.fim,v.imp)}</td><td>${n(v.clique)} <small>${pc(v.clique,v.imp)}</small></td><td>${n(v.conv)}</td></tr>`).join("")}
    </tbody></table></div>`:`<p class="admhelp">Ainda nenhuma pausa nesse período.</p>`}
    <p class="admhelp" style="margin:10px 0 0">Ordem: quem mais leva a tocar em Seja Premium. ★ = melhor taxa de clique entre os vídeos com 20 exibições ou mais. “Assin.” conta quem tocou em Seja Premium na pausa e virou Premium em até 14 dias, no mesmo aparelho.${conta?` Pedido de conta apareceu ${n(conta.conta)} vezes.`:""}</p></section>
   <section class="admcard"><h3>Pausas por dia <small>desde ${dd(d.inicio)}</small></h3>
    <div class="acebars" role="img" aria-label="Pausas por dia">${S.map(x=>`<button class="acebar" style="--h:${(n(x.imp)/mx*100).toFixed(1)}%" data-tip="${dd(x.dia)}: ${n(x.imp)} pausas · ${n(x.clique)} cliques · ${n(x.novos)} ${n(x.novos)===1?"assinatura nova":"assinaturas novas"}"><i></i></button>`).join("")}</div>
    <div class="aceaxis"><span>${S.length?dd(S[0].dia):""}</span><span>hoje</span></div><p class="acetip" id="pzTip">Toque numa barra para ver o dia.</p>
    <div class="pztab"><table><thead><tr><th>Dia</th><th>Pausas</th><th>Cliques</th><th>Assinaturas novas</th></tr></thead><tbody>
    ${S.slice().reverse().slice(0,14).map(x=>`<tr><td>${dd(x.dia)}</td><td>${n(x.imp)}</td><td>${n(x.clique)}</td><td>${n(x.novos)}</td></tr>`).join("")}</tbody></table></div></section>
   <section class="admcard"><h3>Antes e depois da pausa</h3>
    <p class="admhelp" style="margin:0">Assinaturas novas (Hotmart e Play): <b>${n(d.novos_antes)}</b> nos 14 dias antes de ${dd(d.inicio)} · <b>${n(d.novos_depois)}</b> em ${n(d.dias_depois)} ${n(d.dias_depois)===1?"dia":"dias"} com a pausa.</p></section>
   <p class="admhelp" style="text-align:center">Cada pausa conta quando aparece na tela. Seus acessos como professor não entram. Ao regravar um vídeo, ele ganha um nome novo aqui para não misturar os números.</p>`;
  box.querySelectorAll("[data-pzd]").forEach(b=>b.onclick=()=>{st.pzDias=+b.dataset.pzd;admPausa()});
  box.querySelectorAll(".acebar").forEach(b=>{const show=()=>{const t=$("pzTip");if(t)t.textContent=b.dataset.tip;box.querySelectorAll(".acebar").forEach(x=>x.classList.toggle("on",x===b))};b.onclick=show;b.onmouseenter=show});
}
(function(){const s=document.createElement("style");s.textContent=`
.pzper{display:flex;gap:6px;margin:0 0 12px}.pzper button{flex:1;border:1px solid var(--line);background:var(--paper);border-radius:999px;padding:8px;font:inherit;font-weight:700;font-size:13px;cursor:pointer}
.pzper button[aria-pressed=true]{background:var(--ink);color:var(--paper);border-color:var(--ink)}
.pztab{overflow-x:auto;margin-top:6px}.pztab table{width:100%;border-collapse:collapse;font-size:12.5px}
.pztab th{text-align:right;font-weight:700;color:var(--muted);padding:6px 3px;border-bottom:1px solid var(--line);white-space:nowrap}
.pztab td{text-align:right;padding:8px 3px;border-bottom:1px solid var(--line);white-space:nowrap;font-variant-numeric:tabular-nums}
.pztab th:first-child,.pztab td:first-child{text-align:left}.pztab td small{color:var(--muted)}
.pztab tr.top td{background:var(--orange-soft);font-weight:700}
`;document.head.appendChild(s)})();

/* registra o recurso do Premium que a pessoa tentou abrir (vira o vídeo da próxima pausa dela) */
{const _od=window.openDrawer;window.openDrawer=function(kind,arg){try{if($("pausa"))return _od.apply(this,arguments);if(kind==="upsell"&&arg&&arg.why)pzInteresse(arg.why);else if(!isPro()&&typeof PRO_DR!=="undefined"&&PRO_DR[kind])pzInteresse(PRO_DR[kind])}catch(e){}return _od.apply(this,arguments)}}
