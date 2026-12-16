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

const ICO_IMPR='<svg class="pr" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>';
const PR_W=703,PR_H=1000; /* área útil da folha A4 (96 px por polegada, margens de 11–12 mm) */

{const _ce=window.chipsExtras;window.chipsExtras=function(s){return (_ce?_ce.apply(this,arguments):"")+`<button class="learn alt" data-imprimir="1">${ICO_IMPR}Imprimir</button>`}}

function prTopo(s){
  const cv=curVer(s),part=typeof partOn==="function"&&partOn(s);
  return `<div class="prtopo"><div><h1>${esc(s.title)}</h1><div class="prart">${esc(s.artist)}</div>
    <div class="prinfo">${part?`<span>Partitura</span>`:`<span>Tom: <b>${esc(keyOf(s,st.delta))}</b></span><span>Versão: ${esc(cv.mine?"Minha versão":cv.label)}</span>`}</div></div>
    <div class="prmarca"><b>sambacifra</b>sambacifra.com.br</div></div>`;
}
function prAcordes(used){
  return used.length?`<div class="pracordes">${used.map(c=>`<div>${svgShape(shapes(c)[0],40)}<span>${esc(c)}</span></div>`).join("")}</div>`:"";
}
/* a cifra, linha a linha: cada linha (acordes + letra) fica junta, sem quebrar entre colunas ou folhas */
function prCifra(lines,sp,width,fs){
  const fit=st.fit;st.fit=true;let h="",used=new Set();
  try{for(const l of lines){if(l.t==="gap"){h+=`<span class="gap"></span>`;continue}
    const r=renderSheet([l],sp,width,fs);r.used.forEach(c=>used.add(c));h+=`<span class="pl">${r.html}</span>`}}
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
  const tent=[[1,14,1],[1,13,1],[1,12,1],[2,12,1],[2,11.5,1],[2,11,1],[1,11.5,1],[1,14,2],[1,13,2],[1,12,2],[2,12,2],[2,11.5,2],[1,11.5,2],[2,11,2],[1,11,2]];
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
  if(!prPrepara())return toast("Abra a cifra para imprimir");
  const imgs=[...$("printarea").querySelectorAll("img")];
  Promise.all(imgs.map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r}))).then(()=>{
    try{window.print()}catch(e){toast("Não deu para abrir a impressão neste aparelho")}
  });
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-imprimir]");if(b){e.preventDefault();imprimirCifra()}});
/* Ctrl+P no computador, na página da música, também sai no formato de impressão */
addEventListener("beforeprint",()=>{if(!$("printarea")&&st.view==="song")prPrepara()});
addEventListener("afterprint",()=>setTimeout(prLimpa,300));
