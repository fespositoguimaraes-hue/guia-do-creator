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
    `;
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
/* =========================================================
   LISTAS COM LINKS ("linkcards"): Plataformas e Equipamentos
   Cada item vira um cartão com ícone/inicial, etiquetas curtas e botão.
   A "dica" de cada item fica escondida em "Ver dica" para não pesar a página.
   ========================================================= */
(function(){
  const css = `
  .lc-intro{font-size:14px; line-height:1.5; color:rgba(58,54,47,0.65); margin:-4px 0 14px; max-width:620px;}
  .lc-grid{display:grid; grid-template-columns:repeat(auto-fill,minmax(230px,1fr)); gap:12px;}
  .lc-card{background:#fff; border:1px solid var(--line); border-radius:14px; padding:14px; display:flex; flex-direction:column; gap:9px;}
  .lc-top{display:flex; align-items:center; gap:10px;}
  .lc-ico{width:40px; height:40px; border-radius:10px; flex-shrink:0; display:flex; align-items:center; justify-content:center;
    font-family:'Big Shoulders Display',sans-serif; font-weight:800; font-size:20px;}
  .lc-ico svg{width:22px; height:22px;}
  .lc-name{font-size:15px; font-weight:600; color:var(--graphite); line-height:1.2;}
  .lc-badge{display:inline-block; margin-top:3px; font-family:'IBM Plex Mono',monospace; font-size:10.5px; letter-spacing:.06em;
    text-transform:uppercase; background:#DDE4D8; color:#3F5339; padding:2px 7px; border-radius:20px;}
  .lc-desc{font-size:13px; line-height:1.45; color:rgba(58,54,47,0.72); margin:0;}
  .lc-chips{display:flex; flex-wrap:wrap; gap:5px;}
  .lc-chip{font-size:11.5px; background:var(--paper); color:rgba(58,54,47,0.75); padding:3px 8px; border-radius:20px;}
  .lc-tip{font-size:12.5px; line-height:1.45; color:rgba(58,54,47,0.72);}
  .lc-tip summary{cursor:pointer; color:var(--rec); font-weight:600; list-style:none;}
  .lc-tip summary::-webkit-details-marker{display:none;}
  .lc-tip summary::before{content:"+ ";}
  .lc-tip[open] summary::before{content:"– ";}
  .lc-tip p{margin:6px 0 0;}
  .lc-links{display:flex; flex-wrap:wrap; gap:6px; margin-top:auto; padding-top:2px;}
  .lc-btn{display:inline-block; background:var(--rec); color:#fff; text-decoration:none; font-size:12.5px; font-weight:600;
    padding:7px 12px; border-radius:8px;}
  .lc-btn:hover{filter:brightness(0.94);}
  .lc-btn.ghost{background:transparent; color:var(--graphite); border:1px solid rgba(42,39,36,0.2);}
  .lc-feat{display:flex; align-items:center; gap:16px; background:#F1DCDD; border-radius:16px; padding:18px 20px;}
  .lc-feat .lc-ico{width:56px; height:56px; background:#fff; color:#A8606B;}
  .lc-feat .lc-ico svg{width:28px; height:28px;}
  .lc-feat-text{flex:1; min-width:0;}
  .lc-feat .lc-name{font-size:18px;}
  .lc-feat .lc-desc{margin-top:4px;}
  .lc-feat .lc-links{margin:0; padding:0;}
  .lc-c0{background:#F1DCDD; color:#A8606B;}
  .lc-c1{background:#DDE4D8; color:#5E7357;}
  .lc-c2{background:#EADFCF; color:#8A6B4A;}
  @media (max-width:640px){
    .lc-feat{flex-direction:column; align-items:flex-start;}
  }`;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);
})();

const LC_ICONS = [
  [/c[aâ]mera/i, '<path d="M4 8h3l2-2h6l2 2h3v11H4V8z"/><circle cx="12" cy="13" r="3.2"/>'],
  [/luz|ilumina/i, '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2.3h6c0-1.1.4-1.8 1-2.3A7 7 0 0 0 12 2z"/>'],
  [/[aá]udio|microfone/i, '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v4"/>'],
  [/trip[eé]|suporte/i, '<path d="M12 3v8"/><path d="M12 11l-6 10"/><path d="M12 11l6 10"/><path d="M12 11v10"/><rect x="9" y="2" width="6" height="4" rx="1"/>'],
  [/energia|bateria/i, '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2"/><path d="M11 9l-2 3h4l-2 3"/>'],
  [/rotina|lifestyle/i, '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z"/><path d="M17 10h2a2 2 0 0 1 0 4h-2"/><path d="M8 3v3M12 3v3"/>'],
  [/lista|mercado/i, '<path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/>']
];
function lcIcon(item, i){
  const hit = LC_ICONS.find(([re]) => re.test(item.title || ''));
  const inner = hit
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${hit[1]}</svg>`
    : esc(String(item.title || '?').trim().charAt(0).toUpperCase());
  return `<span class="lc-ico lc-c${i % 3}">${inner}</span>`;
}
function lcLinks(item){
  const links = (item.links || []).filter(l => safeUrl(l.url));
  if (!links.length) return '';
  return `<div class="lc-links">${links.map((l, k) =>
    `<a class="lc-btn${k ? ' ghost' : ''}" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${l.label || 'Abrir'}</a>`).join('')}</div>`;
}
function lcDesc(d){
  if (!d) return '';
  const plain = String(d).replace(/<[^>]+>/g, '');
  if (plain.length <= 120) return `<p class="lc-desc">${d}</p>`;
  return `<details class="lc-tip"><summary>Saiba mais</summary><p>${d}</p></details>`;
}
function linkcardsHTML(b){
  const title = b.title ? `<h2 class="blk-title">${b.title}</h2>` : '';
  const intro = b.intro ? `<p class="lc-intro">${b.intro}</p>` : '';
  const items = b.items || [];
  const featured = items.filter(it => it.featured);
  const rest = items.filter(it => !it.featured);
  const feat = featured.map((it, i) => `
    <div class="lc-feat">${lcIcon(it, i)}
      <div class="lc-feat-text">
        <div class="lc-name">${it.title}</div>
        ${it.badge ? `<span class="lc-badge">${it.badge}</span>` : ''}
        ${it.desc ? `<p class="lc-desc">${it.desc}</p>` : ''}
      </div>
      ${lcLinks(it)}
    </div>`).join('');
  const cards = rest.map((it, i) => `
    <div class="lc-card">
      <div class="lc-top">${lcIcon(it, i)}
        <div><div class="lc-name">${it.title}</div>${it.badge ? `<span class="lc-badge">${it.badge}</span>` : ''}</div>
      </div>
      ${it.chips && it.chips.length ? `<div class="lc-chips">${it.chips.map(c => `<span class="lc-chip">${c}</span>`).join('')}</div>` : ''}
      ${it.tip && it.desc ? `<p class="lc-desc">${it.desc}</p>` : lcDesc(it.desc)}
      ${it.tip ? `<details class="lc-tip"><summary>Ver dica</summary><p>${it.tip}</p></details>` : ''}
      ${lcLinks(it)}
    </div>`).join('');
  return `<section class="blk">${title}${intro}${feat}${cards ? `<div class="lc-grid">${cards}</div>` : ''}</section>`;
}
const _blockHTMLOriginal = blockHTML;
blockHTML = function(b){
  if (b && b.type === 'linkcards') return linkcardsHTML(b);
  return _blockHTMLOriginal(b);
};
