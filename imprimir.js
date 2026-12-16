/* SambaCifra: imprimir a cifra.
   Monta uma folha A4 com nome da música, artista, tom, versão, os desenhos dos acordes e a cifra,
   escolhendo o tamanho da letra (e 2 colunas, quando cabe) para ficar em 1 folha ou, no máximo, 2.
   Também vale para o Ctrl+P do computador na página da música. Roda depois do script principal. */

(function(){const s=document.createElement("style");s.textContent=`
#printarea{display:none}
#prmede{position:absolute;left:-10000px;top:0;visibility:hidden;pointer-events:none}
.prfolha{width:703px;background:#fff;color:#1d1a16;font-family:var(--f-body,system-ui,sans-serif);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.prfolha .prtopo{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;border-bottom:2px solid #1d1a16;padding-bottom:8px}
.prfolha h1{font-family:var(--f-display,inherit);font-size:24px;line-height:1.15;margin:0}
.prfolha .prart{font-size:15px;margin-top:2px}
.prfolha .prinfo{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:6px;font-size:13px}
.prfolha .prinfo b{font-family:var(--f-mono,monospace);color:#1f4fb8}
.prfolha .prmarca{text-align:right;font-size:11px;color:#6b6356;white-space:nowrap;line-height:1.35}
.prfolha .prmarca b{display:block;font-size:15px;color:#e2640f;letter-spacing:-.01em}
.prfolha .pracordes{display:flex;flex-wrap:wrap;gap:2px 6px;padding:8px 0 6px;border-bottom:1px solid #d9d1c4}
.prfolha .pracordes div{display:flex;flex-direction:column;align-items:center;break-inside:avoid}
.prfolha .pracordes span{font-family:var(--f-mono,monospace);font-weight:700;font-size:11px;color:#1f4fb8;white-space:nowrap}
.prfolha .pracordes svg .str{stroke:#8c8474}.prfolha .pracordes svg .fr{stroke:#cfc6b8}.prfolha .pracordes svg .nut{stroke:#1d1a16}
.prfolha .pracordes svg .fd{fill:#1d1a16}.prfolha .pracordes svg .op{fill:none;stroke:#1d1a16;stroke-width:1.4}.prfolha .pracordes svg .ft{fill:#4a443b}
.prfolha .prcifra{margin-top:10px}
.prfolha .prcifra.duas{column-count:2;column-gap:28px;column-rule:1px solid #e6dfd3}
.prfolha .sheet{white-space:pre;font-size:var(--fs);line-height:1.3;color:#1d1a16}
.prfolha .sheet .pl{break-inside:avoid;display:block}
.prfolha .sheet .r{display:block;min-height:1.3em}
.prfolha .sheet .gap{display:block;height:.75em}
.prfolha .c{color:#1f4fb8}.prfolha .b{color:#9d9180}.prfolha .p,.prfolha .rp{color:#c4570c}.prfolha .t{color:#7a3fa0}
.prfolha .prpart img{display:block;width:100%;height:auto;max-height:960px;object-fit:contain;margin:10px 0;break-inside:avoid}
.learn svg.pr{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@page{size:A4;margin:11mm 12mm}
@media print{
  html,body{background:#fff!important}
  body>*:not(#printarea){display:none!important}
  #printarea{display:block!important}
  #printarea .prfolha{width:auto}
}
`;document.head.appendChild(s)})();

const RS0=renderSheet;
const ICO_IMPR='<svg class="pr" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>';
const PR_W=703,PR_H=1000; /* área útil da folha A4 (96 px por polegada, margens de 11–12 mm) */

{const _ce=window.chipsExtras;window.chipsExtras=function(s){return (_ce?_ce.apply(this,arguments):"")+`<button class="learn alt" data-imprimir="1">${ICO_IMPR}Imprimir${!isPro()?`<span class="lock sm">PRO</span>`:""}</button>`}}
try{PREM_WHY.imprimir="Imprimir a cifra é do Premium: sai numa folha A4 com os desenhos dos acordes, no tom e na versão que você escolher.";PREM_IMG.imprimir="impr";if(!PREM_FEAT.some(f=>f.k==="impr"))PREM_FEAT.push({k:"impr",t:"Imprimir a cifra",s:"A cifra numa folha A4, com os desenhos dos acordes, no tom que você escolher.",d:"A cifra sai numa folha A4 (ou duas, nas músicas grandes), com o nome, o tom, a versão e os desenhos de todos os acordes. Do jeito que você deixou na tela: no tom e na versão que escolheu."});PZ_WHY.imprimir="ferr"}catch(e){}

function prTopo(s){
  const cv=curVer(s),part=typeof partOn==="function"&&partOn(s);
  return `<div class="prtopo"><div><h1>${esc(s.title)}</h1><div class="prart">${esc(s.artist)}</div>
    <div class="prinfo">${part?`<span>Partitura</span>`:`<span>Tom: <b>${esc(keyOf(s,st.delta))}</b></span><span>Versão: ${esc(cv.mine?"Minha versão":cv.label)}</span>`}</div></div>
    <div class="prmarca"><b>sambacifra</b>sambacifra.com.br</div></div>`;
}
function prAcordes(used){
  used=used.filter(c=>!(typeof NAO_ACORDE!=="undefined"&&NAO_ACORDE.test(c)));return used.length?`<div class="pracordes">${used.map(c=>`<div>${svgShape(shapes(c)[0],40)}<span>${esc(c)}</span></div>`).join("")}</div>`:"";
}
/* a cifra, linha a linha: cada linha (acordes + letra) fica junta, sem quebrar entre colunas ou folhas */
function prCifra(lines,sp,width,fs){
  const fit=st.fit;st.fit=true;let h="",used=new Set();
  try{for(const l of lines){if(l.t==="gap"){h+=`<span class="gap"></span>`;continue}
    const r=RS0([l],sp,width,fs);r.used.forEach(c=>used.add(c));h+=`<span class="pl">${r.html}</span>`}}
  finally{st.fit=fit}
  return{html:h,used:[...used]};
}
function prMonta(){
  const s=byId(st.id);if(!s||st.view!=="song"||!songReady(s))return null;
  if(typeof partOn==="function"&&partOn(s)&&typeof PARTITURA==="object"&&PARTITURA[s.id])
    return `<div class="prfolha">${prTopo(s)}<div class="prpart">${PARTITURA[s.id].map(u=>`<img src="${u}" alt="">`).join("")}</div></div>`;
  const cv=curVer(s),sp=makeSpeller(cv.key||s.key,st.delta);
  const M=document.createElement("div");M.id="prmede";document.body.appendChild(M);
  const mede=(cols,fs)=>{
    const w=cols===2?Math.floor((PR_W-28)/2):PR_W,c=prCifra(cv.lines,sp,w,fs);
    M.innerHTML=`<div class="prfolha">${prTopo(s)}${prAcordes(c.used)}<div class="prcifra"><pre class="sheet" style="--fs:${fs}px;width:${w}px">${c.html}</pre></div></div>`;
    const top=M.querySelector(".prcifra").offsetTop,alt=M.querySelector(".sheet").offsetHeight;
    const total=top+(cols===2?alt/2*1.08+24:alt);
    return{cols,fs,c,folhas:Math.ceil(total/PR_H)};
  };
  /* ordem de preferência: 1 folha em 1 coluna com letra boa, 1 folha em 2 colunas, 2 folhas em 1 coluna, o que der */
  let tent=[[1,14,1],[1,13,1],[1,12,1],[2,12,1],[2,11.5,1],[2,11,1],[1,11.5,1],[1,14,2],[1,13,2],[1,12,2],[2,12,2],[2,11.5,2],[1,11.5,2],[2,11,2],[1,11,2]];
  /* quem está vendo em 2 colunas na tela imprime em 2 colunas também */
  const duas=typeof col2On==="function"&&col2On(col2Larg());
  if(duas)tent=[[2,13,1],[2,12,1],[2,11.5,1],[2,11,1],[2,13,2],[2,12,2],[2,11.5,2],[2,11,2]];
  let esc_=null;
  try{for(const[cols,fs,max] of tent){const r=mede(cols,fs);if(r.folhas<=max){esc_=r;break}}
    if(!esc_)esc_=mede(2,11);}
  finally{M.remove()}
  const {cols,fs,c}=esc_;
  return `<div class="prfolha">${prTopo(s)}${prAcordes(c.used)}<div class="prcifra ${cols===2?"duas":""}"><pre class="sheet" style="--fs:${fs}px">${c.html}</pre></div></div>`;
}
function prPrepara(){const h=prMonta();if(!h)return false;let a=$("printarea");if(!a){a=document.createElement("div");a.id="printarea";document.body.appendChild(a)}a.innerHTML=h;return true}
function prLimpa(){const a=$("printarea");if(a)a.remove()}
function imprimirCifra(){
  if(!isPro())return openDrawer("upsell",{why:"imprimir"});
  if(!prPrepara())return toast("Abra a cifra para imprimir");
  const imgs=[...$("printarea").querySelectorAll("img")];
  Promise.all(imgs.map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r}))).then(()=>{
    try{window.print()}catch(e){toast("Não deu para abrir a impressão neste aparelho")}
  });
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-imprimir]");if(b){e.preventDefault();imprimirCifra()}});
/* Ctrl+P no computador, na página da música, também sai no formato de impressão */
addEventListener("beforeprint",()=>{if($("printarea")||st.view!=="song")return;
  if(isPro())return prPrepara();
  const a=document.createElement("div");a.id="printarea";a.innerHTML=`<div class="prfolha"><div class="prtopo"><div><h1>Imprimir a cifra é do Premium</h1><div class="prart">No SambaCifra Premium a cifra sai numa folha A4, com os desenhos dos acordes.</div></div><div class="prmarca"><b>sambacifra</b>sambacifra.com.br</div></div></div>`;document.body.appendChild(a)});
addEventListener("afterprint",()=>setTimeout(prLimpa,300));

/* ---------- Ver em 2 colunas (telas largas: tablet, computador, celular deitado) ---------- */
(function(){const c=document.createElement("style");c.textContent=`
#sheet.duas{column-count:2;column-gap:36px;column-rule:1px solid var(--line)}
#sheet.duas .pl{display:block;break-inside:avoid}
`;document.head.appendChild(c)})();
const COL2_MIN=600,COL2_GAP=36;
const col2Cabe=w=>(w||0)>=COL2_MIN;
const col2On=w=>!!store.cols2&&col2Cabe(w);
const col2Larg=()=>{const w=document.querySelector("#view .sheetwrap");return w?w.clientWidth:innerWidth-32};
window.renderSheet=function(lines,sp,width,fs){
  if(!col2On(width))return RS0.apply(this,arguments);
  const w=Math.floor((width-COL2_GAP)/2),fit=st.fit;st.fit=true;let h="",used=new Set(),n=0;
  try{for(const l of lines){if(l.t==="gap"){h+=`<span class="gap"></span>`;continue}
    const r=RS0([l],sp,w,fs);r.used.forEach(c=>used.add(c));
    h+=`<span class="pl">${n?r.html.replace(/data-m="(\d+)"/g,(x,m)=>`data-m="${+m+n}"`):r.html}</span>`;n+=r.n}}
  finally{st.fit=fit}
  return{html:h,used,n};
};
function col2Marca(){const sh=$("sheet");if(sh)sh.classList.toggle("duas",st.view==="song"&&col2On(col2Larg()))}
{const _ds=window.drawSong;window.drawSong=function(){_ds.apply(this,arguments);col2Marca()}}
{const _rs=window.redrawSheet;window.redrawSheet=function(){_rs.apply(this,arguments);col2Marca()}}
{const _sh=window.drawSongHead;window.drawSongHead=function(){_sh.apply(this,arguments);try{
  if(!col2Cabe(col2Larg()))return;const f=document.querySelector("#shead [data-fit]");if(!f)return;
  f.insertAdjacentHTML("afterend",`<button class="chip ${store.cols2?"on":""}" data-cols2 aria-pressed="${!!store.cols2}">${ICO_COL2}2 colunas</button>`);
  if(store.cols2)f.hidden=true; /* em 2 colunas as linhas já se ajustam à coluna */
}catch(e){}}}
const ICO_COL2='<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round"><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/></svg>';
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-cols2]");if(!b)return;
  store.cols2=!store.cols2;save();drawSong();toast(store.cols2?"Cifra em 2 colunas":"Cifra em 1 coluna")});
