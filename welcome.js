/* =========================================================
   PÁGINA DE BOAS-VINDAS (layout "mapa do guia")
   - Troca o topo da primeira seção do guia por: foto redonda + "Seu guia começa aqui"
   - Mostra um cartão com foto para cada capítulo (clicar leva ao capítulo)
   - Esconde o vídeo da página de boas-vindas (os textos continuam embaixo)

   FOTOS DOS CARTÕES: coloque o ID do Google Drive de cada foto abaixo,
   usando o "id" da seção (ex.: formatos, hooks, fotos...). Sem foto, o cartão
   aparece com o ícone do capítulo num fundo colorido.
   ========================================================= */
const WELCOME_PHOTOS = {
  // formatos: "ID_DO_DRIVE",
};
const WELCOME_TITLE = "Seu guia começa aqui";

(function(){
  const css = `
  .wl-hero{display:flex; align-items:center; gap:22px; margin:0 0 30px;}
  .wl-avatar{width:104px; height:104px; border-radius:50%; object-fit:cover; flex-shrink:0;
    border:3px solid #fff; outline:1px solid var(--line);}
  .wl-kicker{font-family:'IBM Plex Mono',monospace; font-size:12px; letter-spacing:.14em; color:var(--rec); margin:0 0 6px;}
  .wl-title{font-family:'Big Shoulders Display',sans-serif; text-transform:uppercase; font-weight:800;
    font-size:clamp(38px,5.4vw,60px); line-height:.92; margin:0 0 10px; color:var(--graphite);}
  .wl-dek{font-size:15.5px; line-height:1.55; color:rgba(58,54,47,0.7); margin:0; max-width:520px;}
  .wl-label{font-family:'IBM Plex Mono',monospace; font-size:12px; letter-spacing:.12em; color:rgba(58,54,47,0.5);
    text-transform:uppercase; margin:0 0 12px;}
  .wl-grid{display:grid; grid-template-columns:repeat(auto-fill,minmax(170px,1fr)); gap:14px; margin:0 0 36px;}
  .wl-card{all:unset; box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column;
    background:#fff; border:1px solid var(--line); border-radius:14px; overflow:hidden;
    transition:transform .18s ease, box-shadow .18s ease;}
  .wl-card:hover{transform:translateY(-3px); box-shadow:0 10px 24px rgba(42,39,36,0.10);}
  .wl-card:focus-visible{outline:2px solid var(--rec); outline-offset:2px;}
  .wl-media{aspect-ratio:4/3; position:relative; display:flex; align-items:center; justify-content:center; overflow:hidden;}
  .wl-media img{position:absolute; inset:0; width:100%; height:100%; object-fit:cover;}
  .wl-media svg{width:40px; height:40px;}
  .wl-t0{background:#F1DCDD; color:#A8606B;}
  .wl-t1{background:#DDE4D8; color:#5E7357;}
  .wl-t2{background:#EADFCF; color:#8A6B4A;}
  .wl-num{position:absolute; top:9px; left:10px; z-index:1; font-family:'IBM Plex Mono',monospace; font-size:11px;
    background:rgba(255,255,255,0.9); color:var(--graphite); padding:2px 7px; border-radius:20px;}
  .wl-body{padding:11px 13px 13px;}
  .wl-name{font-size:14.5px; font-weight:600; color:var(--graphite); margin:0 0 3px;}
  .wl-desc{font-size:12.5px; line-height:1.4; color:rgba(58,54,47,0.62); margin:0;
    display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;}
  .wl-extra{border-top:1px solid var(--line); padding-top:26px;}
  @media (max-width:640px){
    .wl-hero{flex-direction:column; align-items:flex-start; gap:14px;}
    .wl-avatar{width:84px; height:84px;}
    .wl-grid{grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px;}
  }`;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);
})();

function welcomeHTML(s){
  const avatarEl = document.querySelector('.brand .avatar');
  const avatar = avatarEl ? `<img class="wl-avatar" src="${avatarEl.src}" alt="Fernanda Guimarães">` : '';
  const chapters = SECTIONS.filter(x => x !== s);
  const cards = chapters.map((c, i) => {
    const photo = WELCOME_PHOTOS[c.id];
    const media = photo
      ? `<img src="https://drive.google.com/thumbnail?id=${esc(photo)}&sz=w600" alt="" loading="lazy">`
      : sectionIconSVG(c.id);
    return `<button type="button" class="wl-card" data-go="${esc(c.id)}">
      <span class="wl-media wl-t${i % 3}"><span class="wl-num">${String(i + 1).padStart(2, '0')}</span>${media}</span>
      <span class="wl-body"><span class="wl-name" style="display:block">${c.menu || c.title}</span>
      ${c.dek ? `<span class="wl-desc">${c.dek}</span>` : ''}</span>
    </button>`;
  }).join('');
  const blocks = (s.kind === 'blocks' && Array.isArray(s.blocks)) ? s.blocks.filter(b => b.type !== 'video') : [];
  const extra = blocks.length ? `<div class="wl-extra">${blocksHTML(blocks)}</div>`
    : (s.kind !== 'blocks' && s.body ? `<div class="wl-extra">${s.body}</div>` : '');
  return `
    <div class="wl-hero">${avatar}
      <div>
        <p class="wl-kicker">BEM-VINDA AO GUIA</p>
        <h1 class="wl-title">${WELCOME_TITLE}</h1>
        ${s.dek ? `<p class="wl-dek">${s.dek}</p>` : ''}
      </div>
    </div>
    <p class="wl-label">Escolha por onde começar</p>
    <div class="wl-grid">${cards}</div>
    ${extra}`;
}

/* a primeira seção vira a página de boas-vindas; as outras continuam iguais */
const _buildGuideOriginal = buildGuide;
buildGuide = function(){
  _buildGuideOriginal();
  const s = SECTIONS[0];
  if (!s) return;
  const panel = document.getElementById('panel-' + s.id);
  if (!panel) return;
  panel.innerHTML = welcomeHTML(s);
};

document.addEventListener('click', e => {
  const card = e.target.closest('.wl-card');
  if (card) selectSection(card.dataset.go);
});
