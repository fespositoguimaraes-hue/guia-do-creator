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

/* =========================================================
   PROSPECÇÃO EM 4 ETAPAS
   O capítulo vira uma trilha: Prepare → Encontre marcas → Candidate-se → Proposta.
   Só a etapa escolhida aparece; o conteúdo continua vindo do guia.json.
   ========================================================= */
(function(){
  const css = `
  .pp-track{display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; margin:0 0 22px;}
  .pp-step{all:unset; box-sizing:border-box; cursor:pointer; background:#fff; border:1px solid var(--line); border-radius:14px;
    padding:14px; display:flex; flex-direction:column; gap:6px; transition:transform .15s ease, box-shadow .15s ease;}
  .pp-step:hover{transform:translateY(-2px); box-shadow:0 8px 20px rgba(42,39,36,0.08);}
  .pp-step:focus-visible{outline:2px solid var(--rec); outline-offset:2px;}
  .pp-step.on{border:2px solid var(--rec); padding:13px; background:#FBF3F3;}
  .pp-n{width:30px; height:30px; border-radius:50%; background:#EADFCF; color:#8A6B4A; display:flex; align-items:center;
    justify-content:center; font-family:'IBM Plex Mono',monospace; font-size:13px; font-weight:600;}
  .pp-step.on .pp-n{background:var(--rec); color:#fff;}
  .pp-name{font-family:'Big Shoulders Display',sans-serif; font-weight:800; text-transform:uppercase; font-size:21px;
    line-height:1; color:var(--graphite);}
  .pp-sub{font-size:12.5px; color:rgba(58,54,47,0.6); line-height:1.3;}
  .pp-pane{display:none;}
  .pp-pane.on{display:block;}
  .pp-next{all:unset; cursor:pointer; display:inline-block; margin-top:8px; background:var(--graphite); color:#fff;
    font-size:13.5px; font-weight:600; padding:10px 16px; border-radius:10px;}
  .pp-next:hover{filter:brightness(1.15);}
  .pp-where{display:grid; grid-template-columns:repeat(auto-fill,minmax(170px,1fr)); gap:12px;}
  .pp-wcard{background:#fff; border:1px solid var(--line); border-radius:14px; padding:16px; display:flex; flex-direction:column; gap:8px;}
  .pp-wico{width:42px; height:42px; border-radius:11px; display:flex; align-items:center; justify-content:center;}
  .pp-wico svg{width:22px; height:22px;}
  .pp-wtitle{font-size:15px; font-weight:600; color:var(--graphite);}
  .pp-wtext{font-size:13px; line-height:1.45; color:rgba(58,54,47,0.7); margin:0;}
  @media (max-width:640px){
    .pp-track{grid-template-columns:repeat(2,minmax(0,1fr));}
    .pp-name{font-size:18px;}
  }`;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);
})();

const PP_STEPS = [
  { name: "Prepare",      sub: "Deixe tudo pronto" },
  { name: "Encontre",     sub: "Onde estão as marcas" },
  { name: "Candidate-se", sub: "Mensagem em 5 linhas" },
  { name: "Proposta",     sub: "Perguntas e valores" }
];
const PP_ICONS = [
  '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M8 14h3"/>',
  '<path d="M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0z"/><path d="M9 12l2 2 4-4"/>',
  '<path d="M3 11l18-8-8 18-2-8-8-2z"/>',
  '<path d="M4 4h16v12H8l-4 4V4z"/>'
];
function ppWhereHTML(b){
  const title = b.title ? `<h2 class="blk-title">${b.title}</h2>` : '';
  const cards = (b.items || []).map((it, i) => {
    const m = String(it).match(/^\s*<strong>(.*?):?<\/strong>:?\s*([\s\S]*)$/);
    const t = m ? m[1].replace(/:$/, '') : '';
    const body = (m ? m[2] : String(it)).replace(/^\s*(\S)/, c => c.toUpperCase());
    return `<div class="pp-wcard">
      <span class="pp-wico lc-c${i % 3}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${PP_ICONS[i % PP_ICONS.length]}</svg></span>
      ${t ? `<div class="pp-wtitle">${t}</div>` : ''}
      <p class="pp-wtext">${body}</p>
    </div>`;
  }).join('');
  return `<section class="blk">${title}<div class="pp-where">${cards}</div></section>`;
}
function prospHTML(s){
  const B = s.blocks;
  const idx = t => B.findIndex(b => b.title && b.title.toLowerCase().startsWith(t));
  const cuts = [0, idx('onde encontrar'), idx('a mensagem de candidatura'), idx('antes de falar de valores'), B.length];
  if (cuts.some(c => c < 0) || !cuts.every((c, i) => i === 0 || c > cuts[i - 1])) return null;
  const panes = PP_STEPS.map((st, i) => {
    const part = B.slice(cuts[i], cuts[i + 1]);
    const html = part.map(b => (b.type === 'bullets' && i === 1) ? ppWhereHTML(b) : blocksHTML([b])).join('');
    const next = i < PP_STEPS.length - 1
      ? `<button type="button" class="pp-next" data-pp="${i + 1}">Próxima etapa: ${PP_STEPS[i + 1].name} →</button>` : '';
    return `<div class="pp-pane${i === 0 ? ' on' : ''}" data-pane="${i}">${html}${next}</div>`;
  }).join('');
  const track = PP_STEPS.map((st, i) => `
    <button type="button" class="pp-step${i === 0 ? ' on' : ''}" data-pp="${i}">
      <span class="pp-n">${i + 1}</span><span class="pp-name">${st.name}</span><span class="pp-sub">${st.sub}</span>
    </button>`).join('');
  return `<div class="pp-track">${track}</div>${panes}`;
}
const _renderPanelBodyOriginal = renderPanelBody;
renderPanelBody = function(s){
  if (s && s.id === 'prospeccao' && s.kind === 'blocks' && Array.isArray(s.blocks)) {
    const html = prospHTML(s);
    if (html) return html;
  }
  return _renderPanelBodyOriginal(s);
};
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-pp]');
  if (!btn) return;
  const panel = btn.closest('.panel') || btn.closest('[id^="panel-"]');
  if (!panel) return;
  const n = btn.dataset.pp;
  panel.querySelectorAll('.pp-step').forEach(x => x.classList.toggle('on', x.dataset.pp === n));
  panel.querySelectorAll('.pp-pane').forEach(x => x.classList.toggle('on', x.dataset.pane === n));
  if (btn.classList.contains('pp-next')) panel.querySelector('.pp-track').scrollIntoView({behavior:'smooth', block:'start'});
});

/* =========================================================
   AVISOS CURTOS
   Avisos ("note") viram uma linha com ícone; se forem longos, só a primeira
   frase aparece e o resto fica em "ver mais". Textos corridos longos
   ("text" com mais de 45 palavras) seguem a mesma regra.
   ========================================================= */
(function(){
  const css = `
  .nt{display:flex; gap:12px; align-items:flex-start; background:#fff; border:1px solid var(--line); border-radius:14px;
    padding:12px 14px; margin:18px 0 26px; font-size:14px; line-height:1.5; color:var(--graphite);}
  .panel > .nt{margin:0 0 30px;}
  .nt-ico{width:32px; height:32px; border-radius:50%; flex-shrink:0; display:flex; align-items:center; justify-content:center;}
  .nt-ico svg{width:17px; height:17px;}
  .nt-body{padding-top:5px; min-width:0;}
  .nt-more summary, .tx-more summary{display:inline; cursor:pointer; color:var(--rec); font-weight:600; list-style:none; font-size:13px;}
  .nt-more summary::-webkit-details-marker, .tx-more summary::-webkit-details-marker{display:none;}
  .nt-more[open] summary, .tx-more[open] summary{display:none;}
  .nt-more{display:inline;}
  .tx-more p{margin:8px 0 0;}
  `;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);
})();

const NT_KINDS = [
  [/em constru[cç][aã]o|em breve/i, 'lc-c2', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'],
  [/afiliad|comiss/i,               'lc-c0', '<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.3"/>'],
  [/^\s*(<[^>]+>)*\s*dica/i,        'lc-c1', '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2.3h6c0-1.1.4-1.8 1-2.3A7 7 0 0 0 12 2z"/>'],
  [/evite|nunca|antes de decidir|cuidado/i, 'lc-c0', '<path d="M12 3l10 18H2L12 3z"/><path d="M12 10v4"/><path d="M12 17.5v.5"/>'],
  [/./,                             'lc-c1', '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5v.5"/>']
];
function ntWords(h){ return String(h || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length; }
function ntSplit(h){
  const m = String(h).match(/^([\s\S]+?[.!?])\s+([\s\S]+)$/);
  return m ? [m[1], m[2]] : [String(h), ''];
}
function noteHTML(b){
  const text = String(b.text || '');
  const kind = NT_KINDS.find(([re]) => re.test(text));
  let body = text;
  if (ntWords(text) > 25) {
    const [first, rest] = ntSplit(text);
    if (rest) body = `${first} <details class="nt-more"><summary>ver mais</summary>${rest}</details>`;
  }
  return `<div class="nt"><span class="nt-ico ${kind[1]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${kind[2]}</svg></span><div class="nt-body">${body}</div></div>`;
}
function longTextHTML(b){
  const paras = b.paragraphs || [];
  const [first, rest] = ntSplit(paras[0] || '');
  const hidden = [rest, ...paras.slice(1)].filter(Boolean).map(p => `<p class="blk-p">${p}</p>`).join('');
  const title = b.title ? `<h2 class="blk-title">${b.title}</h2>` : '';
  return `<section class="blk">${title}<p class="blk-p">${first}</p>${hidden ? `<details class="tx-more"><summary>ver mais</summary>${hidden}</details>` : ''}</section>`;
}
const _blockHTMLBeforeNotes = blockHTML;
blockHTML = function(b){
  if (b && b.type === 'note' && b.text) return noteHTML(b);
  if (b && b.type === 'text' && Array.isArray(b.paragraphs) && ntWords(b.paragraphs.join(' ')) > 45) return longTextHTML(b);
  return _blockHTMLBeforeNotes(b);
};
/* avisos que não vêm de blocos (ex.: na aba de Hooks) ganham o mesmo visual */
const _buildGuideBeforeNotes = buildGuide;
buildGuide = function(){
  _buildGuideBeforeNotes();
  document.querySelectorAll('.note').forEach(el => {
    const tmp = document.createElement('div');
    tmp.innerHTML = noteHTML({ text: el.innerHTML });
    el.replaceWith(tmp.firstElementChild);
  });
};

/* =========================================================
   FRASES CURTAS DOS CARTÕES DA PÁGINA DE BOAS-VINDAS
   Cada cartão mostra a frase abaixo (inteira, sem cortar com "...").
   Capítulo sem frase aqui mostra a descrição completa dele.
   ========================================================= */
const WELCOME_SHORT = {
  "formatos": "Roteiros e vídeos de referência por formato",
  "prospeccao": "Como chegar às marcas e fechar jobs",
  "plataformas": "Onde se cadastrar para pegar campanhas",
  "meus-conteudos": "Seu perfil também é portfólio",
  "hooks": "Frases prontas para os 3 primeiros segundos",
  "fotos": "Exemplos de fotos que as marcas pedem",
  "checklist-entrega": "Grave e entregue sem retrabalho",
  "equipamentos": "O que eu uso e onde comprar",
  "afiliados": "Ganhe comissão indicando produtos",
  "burocracia": "Nota fiscal, CNPJ e MEI sem susto"
};
(function(){
  const st = document.createElement('style');
  st.textContent = `.wl-desc{display:block; -webkit-line-clamp:unset; overflow:visible;}`;
  document.head.appendChild(st);
})();
const _welcomeHTMLOriginal = welcomeHTML;
welcomeHTML = function(s){
  const saved = SECTIONS.map(x => x.dek);
  SECTIONS.forEach(x => { if (x !== s && WELCOME_SHORT[x.id]) x.dek = WELCOME_SHORT[x.id]; });
  try { return _welcomeHTMLOriginal(s); }
  finally { SECTIONS.forEach((x, i) => { x.dek = saved[i]; }); }
};

/* =========================================================
   BIBLIOTECA DE VÍDEOS EM "MÓDULOS"
   Os formatos viram capas verticais numa fileira que arrasta pro lado.
   FOTOS DAS CAPAS: coloque o ID do Google Drive de cada foto abaixo, usando o
   "id" do formato. Sem foto, a capa aparece com fundo escuro e o nome do formato.
   ========================================================= */
const FORMAT_COVERS = {
  // "unboxing": "ID_DO_DRIVE",
  // "review": "ID_DO_DRIVE",
  // "testimonial": "ID_DO_DRIVE",
  // "antes-depois": "ID_DO_DRIVE",
  // "tutorial": "ID_DO_DRIVE",
  // "dia-na-vida": "ID_DO_DRIVE",
  // "solucao-problema": "ID_DO_DRIVE",
  // "sensorial": "ID_DO_DRIVE",
  // "tela-verde": "ID_DO_DRIVE",
  // "quebra-expectativa": "ID_DO_DRIVE",
  // "pov": "ID_DO_DRIVE",
};
const FORMAT_HANDLE = "@byfeguimaraes";

(function(){
  const css = `
  .fm-wrap{position:relative; margin:0 0 10px;}
  .fm-top{display:flex; align-items:center; justify-content:space-between; margin:0 0 12px;}
  .fm-label{font-family:'IBM Plex Mono',monospace; font-size:12px; letter-spacing:.12em; text-transform:uppercase;
    color:rgba(58,54,47,0.5); margin:0;}
  .fm-arrows{display:flex; gap:8px;}
  .fm-arrow{all:unset; cursor:pointer; width:36px; height:36px; border-radius:50%; background:#fff; border:1px solid var(--line);
    display:flex; align-items:center; justify-content:center; color:var(--graphite);}
  .fm-arrow:hover{background:var(--graphite); color:#fff;}
  .fm-arrow svg{width:18px; height:18px;}
  #fmt-grid[hidden]{display:none !important;}
  .fm-top:has(+ #fmt-grid[hidden]){display:none;}
  #fmt-grid.fm-row:not([hidden]){display:flex !important; grid-template-columns:none;}
  #fmt-grid.fm-row{gap:14px; overflow-x:auto; scroll-snap-type:x mandatory;
    scroll-behavior:smooth; padding:2px 2px 14px; margin:0; scrollbar-width:thin;}
  #fmt-grid.fm-row .fmt-card.fm-card{all:unset; box-sizing:border-box; cursor:pointer; flex:0 0 210px; aspect-ratio:2/3;
    scroll-snap-align:start; position:relative; border-radius:16px; overflow:hidden; background:#2E2A26; color:#fff;
    transition:transform .2s ease, box-shadow .2s ease;}
  #fmt-grid.fm-row .fmt-card.fm-card:hover{transform:translateY(-4px); box-shadow:0 14px 28px rgba(42,39,36,0.25);}
  #fmt-grid.fm-row .fmt-card.fm-card:focus-visible{outline:3px solid var(--rec); outline-offset:3px;}
  .fm-bg{position:absolute; inset:0; background:radial-gradient(120% 80% at 50% 30%, #5A534C 0%, #2E2A26 70%);}
  .fm-bg img{position:absolute; inset:0; width:100%; height:100%; object-fit:cover;}
  .fm-shade{position:absolute; inset:0; background:linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.65) 100%);}
  .fm-deco{position:absolute; top:-30px; right:-30px; width:120px; height:120px; border-radius:50%; border:14px solid var(--rec); opacity:.85;}
  .fm-mid{position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center;
    text-align:center; padding:0 16px; gap:12px;}
  .fm-kicker{font-family:'IBM Plex Mono',monospace; font-size:11px; letter-spacing:.3em; color:rgba(255,255,255,0.75);}
  .fm-title{font-family:'Big Shoulders Display',sans-serif; font-weight:800; text-transform:uppercase; font-size:34px;
    line-height:.92; color:#F4E7D6; max-width:100%; overflow-wrap:anywhere;}
  .fm-handle{position:absolute; bottom:16px; left:0; right:0; text-align:center; font-size:11px; letter-spacing:.08em;
    color:rgba(255,255,255,0.6);}
  .fm-card.has-photo .fm-mid{justify-content:flex-end; align-items:flex-start; text-align:left; padding:0 16px 18px;}
  .fm-card.has-photo .fm-title{font-size:26px;}
  .fm-card.has-photo .fm-deco, .fm-card.has-photo .fm-handle{display:none;}
  @media (max-width:640px){
    #fmt-grid.fm-row .fmt-card.fm-card{flex-basis:62%;}
    .fm-arrows{display:none;}
  }`;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);
})();

function fmCoverHTML(f, i){
  const photo = FORMAT_COVERS[f.id];
  const img = photo ? `<img src="https://drive.google.com/thumbnail?id=${esc(photo)}&sz=w800" alt="" loading="lazy">` : '';
  return `<span class="fm-bg">${img}</span>${photo ? '<span class="fm-shade"></span>' : '<span class="fm-deco"></span>'}
    <span class="fm-mid">
      <span class="fm-kicker">FORMATO ${String(i + 1).padStart(2, '0')}</span>
      <span class="fm-title">${String(f.title).replace(/\//g, '/<wbr>')}</span>
    </span>
    <span class="fm-handle">${esc(FORMAT_HANDLE)}</span>`;
}
function fmApply(){
  const grid = document.getElementById('fmt-grid');
  const s = SECTIONS.find(x => x.kind === 'formats');
  if (!grid || !s || grid.classList.contains('fm-row')) return;
  grid.classList.add('fm-row');
  grid.querySelectorAll('.fmt-card').forEach(card => {
    const i = s.formats.findIndex(f => f.id === card.dataset.fmt);
    if (i < 0) return;
    card.classList.add('fm-card');
    if (FORMAT_COVERS[card.dataset.fmt]) card.classList.add('has-photo');
    card.setAttribute('aria-label', s.formats[i].title);
    card.innerHTML = fmCoverHTML(s.formats[i], i);
  });
  const arrow = d => `<button type="button" class="fm-arrow" data-fm="${d}" aria-label="${d < 0 ? 'Voltar' : 'Avançar'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d < 0 ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'}"/></svg></button>`;
  const top = document.createElement('div');
  top.className = 'fm-top';
  top.innerHTML = `<p class="fm-label">Arraste para ver todos os formatos</p><div class="fm-arrows">${arrow(-1)}${arrow(1)}</div>`;
  grid.parentNode.insertBefore(top, grid);
}
const _buildGuideBeforeCovers = buildGuide;
buildGuide = function(){
  _buildGuideBeforeCovers();
  fmApply();
};
document.addEventListener('click', e => {
  const btn = e.target.closest('.fm-arrow');
  if (!btn) return;
  const grid = document.getElementById('fmt-grid');
  if (grid) grid.scrollBy({ left: Number(btn.dataset.fm) * grid.clientWidth * 0.8, behavior: 'smooth' });
});
/* =========================================================
   VÍDEOS DE CADA FORMATO EM "MÓDULOS"
   Dentro de cada formato, os vídeos ficam numa fileira de capas verticais
   que arrasta pro lado. Vídeo que ainda não foi enviado aparece como capa
   escura "Vídeo em breve". Os botões do topo continuam iguais.
   ========================================================= */
(function(){
  const css = `
  .fv-top{display:flex; align-items:center; justify-content:space-between; margin:26px 0 12px;}
  .fv-label{font-family:'IBM Plex Mono',monospace; font-size:12px; letter-spacing:.12em; text-transform:uppercase;
    color:rgba(58,54,47,0.5); margin:0;}
  .fmt-pane .video-gallery.fv-row{display:flex; justify-content:flex-start; flex-wrap:nowrap; gap:14px; overflow-x:auto;
    scroll-snap-type:x mandatory; scroll-behavior:smooth; padding:2px 2px 16px; margin:0; scrollbar-width:thin;}
  .fmt-pane .fv-row .video-item{flex:0 0 auto; scroll-snap-align:start; align-items:flex-start; gap:8px;}
  .fmt-pane .fv-row .screen,
  .fmt-pane .fv-row .screen.native,
  .fmt-pane .fv-row .screen.placeholder,
  .fmt-pane .video-gallery.multi.fv-row .screen,
  .fmt-pane .video-gallery.multi.fv-row .screen.native,
  .fmt-pane .video-gallery.multi.fv-row .screen.placeholder{width:200px; height:356px; margin:0; border-radius:16px; border:none;}
  .fmt-pane .fv-row .screen.placeholder{position:relative; overflow:hidden; box-shadow:none; padding:0;
    background:radial-gradient(120% 80% at 50% 30%, #5A534C 0%, #2E2A26 70%);
    font-family:'Big Shoulders Display',sans-serif; font-weight:800; text-transform:uppercase; font-size:26px;
    line-height:.95; letter-spacing:0; color:#F4E7D6;}
  .fmt-pane .fv-row .screen.placeholder::before{content:""; position:absolute; top:-30px; right:-30px; width:110px; height:110px;
    border-radius:50%; border:13px solid var(--rec); opacity:.85;}
  .fmt-pane .fv-row .screen.placeholder::after{content:"@byfeguimaraes"; position:absolute; bottom:16px; left:0; right:0;
    font-family:'IBM Plex Mono',monospace; font-weight:400; text-transform:none; font-size:11px; letter-spacing:.08em;
    color:rgba(255,255,255,0.6);}
  .fmt-pane .fv-row .screen.placeholder span{max-width:120px;}
  .fmt-pane .fv-row .video-label{font-family:'Inter',sans-serif; font-size:13px; font-weight:600; letter-spacing:0;
    color:var(--graphite); padding-left:2px;}
  .fmt-pane .video-gallery.has-cards.fv-row{margin:0; padding:2px 2px 16px;}
  @media (max-width:640px){
    .fmt-pane .fv-row .screen,
    .fmt-pane .fv-row .screen.native,
    .fmt-pane .fv-row .screen.placeholder,
    .fmt-pane .video-gallery.multi.fv-row .screen,
    .fmt-pane .video-gallery.multi.fv-row .screen.native,
    .fmt-pane .video-gallery.multi.fv-row .screen.placeholder{width:170px; height:302px;}
  }`;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);
})();

const _renderVideoPanelOriginal = renderVideoPanel;
renderVideoPanel = function(s){
  const html = _renderVideoPanelOriginal(s);
  const n = (s.videos || []).length;
  const top = `<div class="fv-top"><p class="fv-label">Vídeos de referência${n > 1 ? ' · arraste para o lado' : ''}</p></div>`;
  return html.replace('<div class="viewer video-gallery', top + '<div class="viewer fv-row video-gallery');
};

/* sem o cartão "Roteiro" dentro dos formatos; "Quando usar" ocupa a linha inteira */
const _buildGuideBeforeNoScript = buildGuide;
buildGuide = function(){
  _buildGuideBeforeNoScript();
  document.querySelectorAll('.fmt-pane .card h3').forEach(h => {
    if (h.textContent.trim() !== 'Roteiro') return;
    const card = h.closest('.card');
    const grid = card.parentElement;
    card.remove();
    const first = grid.querySelector('.card');
    if (first) first.classList.add('full');
  });
};

/* =========================================================
   "VER ROTEIRO" EMBAIXO DE CADA VÍDEO
   Aparece só nos vídeos que têm o campo "transcript" no guia.json
   (o texto falado no vídeo). Abre uma janela com o texto e "Copiar roteiro".
   ========================================================= */
(function(){
  const css = `
  .fv-script-btn{all:unset; cursor:pointer; display:inline-flex; align-items:center; gap:6px; margin-top:2px;
    background:#fff; border:1px solid var(--line); border-radius:20px; padding:6px 12px; font-size:12.5px; font-weight:600;
    color:var(--graphite);}
  .fv-script-btn:hover{background:var(--graphite); color:#fff;}
  .fv-script-btn svg{width:14px; height:14px;}
  .fv-modal{position:fixed; inset:0; z-index:1000; background:rgba(42,39,36,0.55); display:flex; align-items:center;
    justify-content:center; padding:20px;}
  .fv-modal[hidden]{display:none;}
  .fv-box{background:var(--paper, #F4EFE7); border-radius:18px; width:min(560px,100%); max-height:85vh; display:flex;
    flex-direction:column; overflow:hidden; box-shadow:0 20px 50px rgba(0,0,0,0.3);}
  .fv-head{display:flex; align-items:flex-start; justify-content:space-between; gap:12px; padding:20px 22px 12px;}
  .fv-kicker{font-family:'IBM Plex Mono',monospace; font-size:11px; letter-spacing:.14em; color:var(--rec); margin:0 0 4px;}
  .fv-title{font-family:'Big Shoulders Display',sans-serif; font-weight:800; text-transform:uppercase; font-size:30px;
    line-height:.95; margin:0; color:var(--graphite);}
  .fv-close{all:unset; cursor:pointer; width:34px; height:34px; border-radius:50%; display:flex; align-items:center;
    justify-content:center; background:#fff; border:1px solid var(--line); flex-shrink:0;}
  .fv-close svg{width:16px; height:16px;}
  .fv-text{margin:0 22px; padding:16px 18px; background:#fff; border:1px solid var(--line); border-radius:12px; overflow:auto;
    font-size:14.5px; line-height:1.6; color:var(--graphite); white-space:pre-wrap;}
  .fv-foot{display:flex; align-items:center; gap:12px; padding:14px 22px 20px;}
  .fv-copy{all:unset; cursor:pointer; background:var(--rec); color:#fff; font-size:13.5px; font-weight:600; padding:10px 16px;
    border-radius:10px;}
  .fv-copy:hover{filter:brightness(0.94);}
  .fv-ok{font-size:12.5px; color:#5E7357;}`;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);
})();

const FV_ICON_DOC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h5"/></svg>';
const FV_ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
let FV_LIST = [];

const _videoItemHTMLOriginal = videoItemHTML;
videoItemHTML = function(v){
  const html = _videoItemHTMLOriginal(v);
  if (!v || !v.transcript || !String(v.transcript).trim()) return html;
  const k = FV_LIST.push(v) - 1;
  const btn = `<button type="button" class="fv-script-btn" data-fv="${k}">${FV_ICON_DOC}Ver roteiro</button>`;
  return html.replace(/<\/div>\s*$/, btn + '</div>');
};

function fvModal(){
  let m = document.getElementById('fv-modal');
  if (m) return m;
  m = document.createElement('div');
  m.id = 'fv-modal';
  m.className = 'fv-modal';
  m.hidden = true;
  m.innerHTML = `<div class="fv-box" role="dialog" aria-modal="true" aria-labelledby="fv-title">
    <div class="fv-head"><div><p class="fv-kicker">ROTEIRO DO VÍDEO</p><h2 class="fv-title" id="fv-title"></h2></div>
      <button type="button" class="fv-close" aria-label="Fechar">${FV_ICON_X}</button></div>
    <div class="fv-text"></div>
    <div class="fv-foot"><button type="button" class="fv-copy">Copiar roteiro</button><span class="fv-ok" aria-live="polite"></span></div>
  </div>`;
  document.body.appendChild(m);
  return m;
}
document.addEventListener('click', async e => {
  const open = e.target.closest('.fv-script-btn');
  if (open){
    const v = FV_LIST[Number(open.dataset.fv)];
    if (!v) return;
    const m = fvModal();
    const pane = open.closest('.fmt-pane');
    const fmtTitle = pane && pane.querySelector('.fmt-title') ? pane.querySelector('.fmt-title').textContent : '';
    m.querySelector('.fv-title').textContent = v.label || fmtTitle || 'Vídeo';
    m.querySelector('.fv-text').textContent = String(v.transcript).trim();
    m.querySelector('.fv-ok').textContent = '';
    m.hidden = false;
    m.querySelector('.fv-close').focus();
    return;
  }
  const m = document.getElementById('fv-modal');
  if (!m || m.hidden) return;
  if (e.target === m || e.target.closest('.fv-close')){ m.hidden = true; return; }
  if (e.target.closest('.fv-copy')){
    const text = m.querySelector('.fv-text').textContent;
    try { await navigator.clipboard.writeText(text); }
    catch(err){
      const r = document.createRange(); r.selectNodeContents(m.querySelector('.fv-text'));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); s.removeAllRanges();
    }
    m.querySelector('.fv-ok').textContent = 'Copiado!';
  }
});
document.addEventListener('keydown', e => {
  const m = document.getElementById('fv-modal');
  if (e.key === 'Escape' && m && !m.hidden) m.hidden = true;
});
/* =========================================================
   PÁGINA DE BOAS-VINDAS v2: topo claro com foto em arco + capas coloridas
   - Topo: título, frase, botão "Começar pelo início" e a foto grande num arco.
   - Embaixo: faixa escura com uma capa colorida para cada capítulo,
     numa fileira que arrasta pro lado (setas no computador).

   FOTO DO TOPO: coloque o ID do Google Drive da foto em WELCOME_HERO_PHOTO.
   Sem ID, usa a foto redonda do menu.
   ========================================================= */
const WELCOME_HERO_PHOTO = "";

(function(){
  const css = `
  .w2-hero{display:grid; grid-template-columns:minmax(0,1.15fr) minmax(0,1fr); align-items:end; gap:20px;
    background:var(--paper, #F4EFE7); border:1px solid var(--line); border-radius:22px; padding:34px 36px 0; overflow:hidden; margin:0 0 18px;}
  .w2-text{align-self:center; padding-bottom:34px;}
  .w2-kicker{font-family:'IBM Plex Mono',monospace; font-size:12px; letter-spacing:.16em; color:var(--rec); margin:0 0 10px;}
  .w2-title{font-family:'Big Shoulders Display',sans-serif; text-transform:uppercase; font-weight:800; font-size:64px;
    line-height:.9; letter-spacing:0; color:var(--graphite); margin:0 0 14px;}
  .w2-dek{font-size:15.5px; line-height:1.55; color:rgba(58,54,47,0.72); margin:0 0 20px; max-width:430px;}
  .w2-cta{all:unset; cursor:pointer; display:inline-flex; align-items:center; gap:8px; background:var(--graphite); color:#F4EFE7;
    font-size:14.5px; font-weight:600; padding:13px 20px; border-radius:12px;}
  .w2-cta:hover{filter:brightness(1.25);}
  .w2-cta:focus-visible{outline:3px solid var(--rec); outline-offset:3px;}
  .w2-photo{position:relative; height:340px; display:flex; justify-content:center; align-items:flex-end;}
  .w2-blob{position:absolute; bottom:26px; left:50%; transform:translateX(-50%); width:290px; height:290px; border-radius:50%; background:#F1DCDD;}
  .w2-ring{position:absolute; top:14px; right:6%; width:74px; height:74px; border-radius:50%; border:12px solid #DDE4D8;}
  .w2-arch{position:relative; width:240px; height:320px; border-radius:120px 120px 0 0; overflow:hidden; background:#EADFCF;}
  .w2-arch img{width:100%; height:100%; object-fit:cover; object-position:50% 20%; display:block;}

  .w2-band{background:#211E1C; border-radius:22px; padding:22px 0 26px; margin:0 0 30px;}
  .w2-top{display:flex; align-items:center; justify-content:space-between; padding:0 26px; margin:0 0 14px;}
  .w2-label{font-size:17px; font-weight:500; color:#F4E7D6; margin:0;}
  .w2-arrows{display:flex; gap:8px;}
  .w2-arrow{all:unset; cursor:pointer; width:36px; height:36px; border-radius:50%; border:1px solid rgba(244,231,214,0.25);
    color:#F4E7D6; display:flex; align-items:center; justify-content:center;}
  .w2-arrow:hover{background:#F4E7D6; color:#211E1C;}
  .w2-arrow svg{width:18px; height:18px;}
  .w2-row{display:flex; gap:14px; overflow-x:auto; scroll-snap-type:x mandatory; scroll-behavior:smooth;
    padding:4px 26px 6px; scroll-padding:0 26px; scrollbar-width:none;}
  .w2-row::-webkit-scrollbar{display:none;}
  .w2-cover{all:unset; box-sizing:border-box; cursor:pointer; flex:0 0 200px; height:300px; border-radius:16px; position:relative;
    overflow:hidden; scroll-snap-align:start; display:flex; flex-direction:column; justify-content:flex-end; padding:18px 18px 20px;
    transition:transform .18s ease;}
  .w2-cover:hover{transform:translateY(-4px);}
  .w2-cover:focus-visible{outline:3px solid #F4E7D6; outline-offset:3px;}
  .w2-cover img{position:absolute; inset:0; width:100%; height:100%; object-fit:cover;}
  .w2-cover .w2-ico{position:absolute; top:18px; left:18px; opacity:.55;}
  .w2-cover .w2-ico svg{width:26px; height:26px;}
  .w2-deco{position:absolute; top:-34px; right:-34px; width:110px; height:110px; border-radius:50%; border:13px solid currentColor; opacity:.18;}
  .w2-num{position:relative; font-family:'IBM Plex Mono',monospace; font-size:12px; letter-spacing:.24em; margin:0 0 8px; opacity:.85;}
  .w2-name{position:relative; font-family:'Big Shoulders Display',sans-serif; font-weight:800; text-transform:uppercase;
    font-size:30px; line-height:.92; margin:0; overflow-wrap:anywhere;}
  .w2-desc{position:relative; font-size:12.5px; line-height:1.4; margin:9px 0 0; opacity:.85;}
  .w2-c0{background:#C98891; color:#fff;}
  .w2-c1{background:#63745A; color:#fff;}
  .w2-c2{background:#EADFCF; color:#5A4430;}
  .w2-c3{background:#F1DCDD; color:#7A3E48;}
  @media (max-width:860px){
    .w2-title{font-size:50px;}
    .w2-hero{padding:26px 24px 0;}
  }
  @media (max-width:640px){
    .w2-hero{grid-template-columns:1fr; gap:0;}
    .w2-text{padding-bottom:8px;}
    .w2-title{font-size:44px;}
    .w2-photo{height:270px;}
    .w2-blob{width:230px; height:230px;}
    .w2-arch{width:190px; height:255px; border-radius:95px 95px 0 0;}
    .w2-arrows{display:none;}
    .w2-top{padding:0 18px;}
    .w2-row{padding:4px 18px 6px; scroll-padding:0 18px;}
    .w2-cover{flex-basis:170px; height:255px;}
    .w2-name{font-size:26px;}
  }`;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);
})();

const W2_ARROW_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
const W2_ARROW_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';

welcomeHTML = function(s){
  const avatarEl = document.querySelector('.brand .avatar');
  const heroSrc = WELCOME_HERO_PHOTO
    ? `https://drive.google.com/thumbnail?id=${esc(WELCOME_HERO_PHOTO)}&sz=w900`
    : (avatarEl ? avatarEl.src : '');
  const chapters = SECTIONS.filter(x => x !== s);
  const first = chapters[0];
  const covers = chapters.map((c, i) => {
    const photo = WELCOME_PHOTOS[c.id];
    const desc = (typeof WELCOME_SHORT !== 'undefined' && WELCOME_SHORT[c.id]) || '';
    const media = photo
      ? `<img src="https://drive.google.com/thumbnail?id=${esc(photo)}&sz=w600" alt="" loading="lazy">`
      : `<span class="w2-deco"></span><span class="w2-ico">${sectionIconSVG(c.id)}</span>`;
    return `<button type="button" class="w2-cover w2-c${i % 4}" data-go="${esc(c.id)}">${media}
      <span class="w2-num">${String(i + 1).padStart(2, '0')}</span>
      <span class="w2-name">${c.menu || c.title}</span>
      ${desc ? `<span class="w2-desc">${desc}</span>` : ''}
    </button>`;
  }).join('');
  return `
    <div class="w2-hero">
      <div class="w2-text">
        <p class="w2-kicker">BEM-VINDA AO GUIA</p>
        <h1 class="w2-title">${WELCOME_TITLE}</h1>
        ${s.dek ? `<p class="w2-dek">${s.dek}</p>` : ''}
        ${first ? `<button type="button" class="w2-cta" data-go="${esc(first.id)}">Começar pelo início →</button>` : ''}
      </div>
      <div class="w2-photo">
        <span class="w2-blob"></span><span class="w2-ring"></span>
        <div class="w2-arch">${heroSrc ? `<img src="${heroSrc}" alt="Fernanda Guimarães">` : ''}</div>
      </div>
    </div>
    <div class="w2-band">
      <div class="w2-top">
        <p class="w2-label">Escolha por onde começar</p>
        <div class="w2-arrows">
          <button type="button" class="w2-arrow" data-w2="-1" aria-label="Voltar">${W2_ARROW_L}</button>
          <button type="button" class="w2-arrow" data-w2="1" aria-label="Avançar">${W2_ARROW_R}</button>
        </div>
      </div>
      <div class="w2-row">${covers}</div>
    </div>`;
};

document.addEventListener('click', e => {
  const go = e.target.closest('.w2-cover, .w2-cta');
  if (go){ selectSection(go.dataset.go); window.scrollTo(0, 0); return; }
  const arrow = e.target.closest('.w2-arrow');
  if (arrow){
    const row = arrow.closest('.w2-band').querySelector('.w2-row');
    row.scrollBy({left: Number(arrow.dataset.w2) * row.clientWidth * 0.8, behavior: 'smooth'});
  }
});

/* página de boas-vindas ocupa a largura toda da tela (as outras páginas continuam com 900px) */
(function(){
  const st = document.createElement('style');
  st.textContent = `
  #main:has(.panel.active .w2-hero){max-width:none; min-width:0; width:auto;}
  @media (min-width:1100px){
    .w2-hero{padding:44px 56px 0; grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);}
    .w2-title{font-size:clamp(64px,5.2vw,92px);}
    .w2-dek{font-size:17px; max-width:520px;}
    .w2-photo{height:400px;}
    .w2-arch{width:290px; height:380px; border-radius:145px 145px 0 0;}
    .w2-blob{width:350px; height:350px;}
    .w2-row{padding-left:32px; padding-right:32px;}
    .w2-top{padding:0 32px;}
  }`;
  document.head.appendChild(st);
})();
