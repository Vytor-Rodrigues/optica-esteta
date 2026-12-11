/* =========================================================
   Esteta Óptico Eliseu Fernandes — comportamento da página
   ========================================================= */

/* ---------- DADOS DA LOJA: edite aqui ----------
   Enquanto um campo estiver vazio, a página esconde o que depende dele
   (mapa, "aberta agora") e os botões de contato levam para a seção Contato. */
const LOJA = {
  // Só há telefone fixo no Google: os botões ligam para a loja.
  // WhatsApp com DDI + DDD, só dígitos (ex.: '5551999998888')
  whatsapp: '',
  // Telefone para ligar, com DDI (ex.: '+555133334444'). Usado se não houver WhatsApp.
  telefone: '+555135735995',
  // Endereço completo, usado no mapa e no link "Como chegar"
  // (só o endereço: com o nome da loja junto, o Google às vezes não acha o lugar)
  mapa: 'Rua Dona Laura, 228 - Rio Branco, Porto Alegre - RS, 90430-090',
  // Horário por dia da semana (0 = domingo). Cada dia é uma lista de períodos [abre, fecha]
  // em horas decimais (8.5 = 8h30); null = fechado.
  horario: [
    null,            // domingo
    [[9, 19]], // segunda
    [[9, 19]], // terça
    [[9, 19]], // quarta
    [[9, 19]], // quinta
    [[9, 19]], // sexta
    [[9, 13]],     // sábado
  ],
};

/* ---------- PRODUTOS da coleção ----------
   tipo: 'grau' ou 'sol'. destaque: aparece na faixa escura do topo.
   Preços são exemplos: ajuste à vontade. */
const PRODUTOS = [
  { id: 'harmonia',  nome: 'Harmonia',  tipo: 'grau', material: 'Acetato tartaruga', preco: 690, destaque: true,
    img: 'photo-1552942361-b4aaa841ac5e', alt: 'Close de mulher usando óculos de grau de acetato tartaruga' },
  { id: 'contraste', nome: 'Contraste', tipo: 'sol',  material: 'Acetato · quadrado', preco: 790, destaque: true,
    img: 'photo-1659506425360-f04a041e90df', alt: 'Óculos de sol preto de armação quadrada' },
  { id: 'linha',     nome: 'Linha',     tipo: 'grau', material: 'Metal · redondo', preco: 590, destaque: true,
    img: 'photo-1634046873488-4c088fd62ed3', alt: 'Óculos de grau redondo com aro fino de metal' },
  { id: 'forma',     nome: 'Forma',     tipo: 'grau', material: 'Acetato preto', preco: 620,
    img: 'photo-1686165862816-ed104011f9a9', alt: 'Óculos de grau redondo de acetato preto' },
  { id: 'silhueta',  nome: 'Silhueta',  tipo: 'sol',  material: 'Metal · aviador', preco: 890,
    img: 'photo-1747731141445-7656d7467969', alt: 'Óculos de sol aviador com lente rosada' },
  { id: 'simetria',  nome: 'Simetria',  tipo: 'grau', material: 'Metal dourado', preco: 740,
    img: 'photo-1760337871482-9dd93e75fa88', alt: 'Óculos de grau com aro de metal dourado' },
  { id: 'perfil',    nome: 'Perfil',    tipo: 'sol',  material: 'Metal · lente verde', preco: 820,
    img: 'photo-1615854215399-02ca34f414cd', alt: 'Óculos de sol de metal com lente verde' },
  { id: 'detalhe',   nome: 'Detalhe',   tipo: 'grau', material: 'Acetato cristal', preco: 650,
    img: 'photo-1760446031723-e03702a3386d', alt: 'Óculos de grau de acetato cristal transparente' },
  { id: 'proporcao', nome: 'Proporção', tipo: 'sol',  material: 'Acetato tartaruga', preco: 760,
    img: 'photo-1587310311582-aa7610e90826', alt: 'Óculos de sol de acetato tartaruga' },
];

const fmtPreco = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const temWhats = Boolean(LOJA.whatsapp);
const linkContato = (msg) => temWhats
  ? `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(msg)}`
  : LOJA.telefone ? `tel:${LOJA.telefone}` : '#contato';
const iconeCoracao = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 3 5 6.4 5c2 0 3.4 1.1 4.1 2.4h3C14.2 6.1 15.6 5 17.6 5 21 5 22.7 8.4 21.2 11.4 19 15.6 12 20 12 20z"/></svg>';

/* ---------- Favoritos (guardados no navegador) ---------- */
const CHAVE_FAVS = 'esteta-favoritos';
let favoritos = new Set(JSON.parse(localStorage.getItem(CHAVE_FAVS) || '[]'));

function salvarFavoritos() {
  localStorage.setItem(CHAVE_FAVS, JSON.stringify([...favoritos]));
  const n = favoritos.size;
  document.querySelectorAll('[data-favs-count]').forEach((el) => {
    el.textContent = n;
    el.classList.toggle('on', n > 0);
  });
}

function sincronizarCoracoes() {
  document.querySelectorAll('.card-prod[data-id]').forEach((card) => {
    const btn = card.querySelector('.fav');
    if (btn) btn.setAttribute('aria-pressed', favoritos.has(card.dataset.id));
  });
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.fav');
  if (!btn) return;
  const id = btn.closest('.card-prod').dataset.id;
  favoritos.has(id) ? favoritos.delete(id) : favoritos.add(id);
  salvarFavoritos();
  sincronizarCoracoes();
  if (filtroAtual === 'favs') renderGrade();
});

/* ---------- Cards ---------- */
const urlFoto = (p, w) => `https://images.unsplash.com/${p.img}?w=${w}&q=80&auto=format&fit=crop`;
const tipoNome = (p) => (p.tipo === 'sol' ? 'Solar' : 'Grau');

function cardDestaque(p) {
  return `
    <article class="card-prod" data-id="${p.id}">
      <header><span class="tag">${p.nome}</span>
        <button class="fav" aria-pressed="false" aria-label="Favoritar ${p.nome}">${iconeCoracao}</button>
      </header>
      <img src="${urlFoto(p, 600)}" alt="${p.alt}" loading="lazy">
      <footer><span class="ref">${tipoNome(p)}</span><strong>${fmtPreco(p.preco)}</strong></footer>
    </article>`;
}

function cardGrade(p) {
  const acao = temWhats ? 'Consultar no WhatsApp' : LOJA.telefone ? 'Ligar e consultar disponibilidade' : 'Consultar disponibilidade na loja';
  const msg = `Olá! Tenho interesse no modelo ${p.nome} (${tipoNome(p)}). Ele está disponível na loja?`;
  return `
    <article class="card-prod" data-id="${p.id}">
      <header>
        <span class="tag">${p.nome}</span>
        <button class="fav" aria-pressed="false" aria-label="Favoritar ${p.nome}">${iconeCoracao}</button>
      </header>
      <img src="${urlFoto(p, 800)}" alt="${p.alt}" loading="lazy">
      <footer><span class="ref">${tipoNome(p)} · ${p.material}</span><strong>${fmtPreco(p.preco)}</strong></footer>
      <a class="zap" href="${linkContato(msg)}"${temWhats ? ' target="_blank" rel="noopener"' : ''}>
        ${acao} <span aria-hidden="true">↗</span>
      </a>
    </article>`;
}

document.getElementById('destaques')
  .insertAdjacentHTML('afterbegin', PRODUTOS.filter((p) => p.destaque).slice(0, 3).map(cardDestaque).join(''));

/* ---------- Grade da coleção ---------- */
const grade = document.getElementById('grade');
const vazio = document.getElementById('vazio');
let filtroAtual = 'todos';

function renderGrade() {
  const lista = PRODUTOS.filter((p) =>
    filtroAtual === 'todos' ? true :
    filtroAtual === 'favs' ? favoritos.has(p.id) :
    p.tipo === filtroAtual);
  grade.innerHTML = lista.map(cardGrade).join('');
  vazio.hidden = !(filtroAtual === 'favs' && lista.length === 0);
  sincronizarCoracoes();
}

function aplicarFiltro(f) {
  filtroAtual = f;
  document.querySelectorAll('[data-filtro]').forEach((b) =>
    b.setAttribute('aria-selected', b.dataset.filtro === f));
  renderGrade();
}

document.querySelectorAll('[data-filtro]').forEach((b) =>
  b.addEventListener('click', () => aplicarFiltro(b.dataset.filtro)));
document.querySelectorAll('[data-filtro-link]').forEach((a) =>
  a.addEventListener('click', () => aplicarFiltro(a.dataset.filtroLink)));
document.querySelector('.favs').addEventListener('click', () => { if (favoritos.size) aplicarFiltro('favs'); });

/* ---------- Links de contato e mapa ---------- */
document.querySelectorAll('[data-contato]').forEach((a) => {
  a.href = linkContato(a.dataset.contato);
  if (temWhats) { a.target = '_blank'; a.rel = 'noopener'; }
});
if (temWhats) {
  document.querySelectorAll('[data-contato-rotulo]').forEach((el) => { el.textContent = 'Fale no WhatsApp'; });
  document.querySelectorAll('[data-contato-rotulo-cta]').forEach((el) => { el.textContent = 'Falar no WhatsApp'; });
} else if (LOJA.telefone) {
  // sem WhatsApp: o botão do topo liga para a loja, então mostra um telefone no lugar do ícone do WhatsApp
  document.querySelectorAll('.btn-whats svg').forEach((svg) => {
    svg.innerHTML = '<path d="M6.6 3.5 9 3a1 1 0 0 1 1.1.6l1.2 2.8a1 1 0 0 1-.3 1.2L9.5 8.8a11 11 0 0 0 5.7 5.7l1.2-1.5a1 1 0 0 1 1.2-.3l2.8 1.2a1 1 0 0 1 .6 1.1l-.5 2.4a1.5 1.5 0 0 1-1.5 1.2C10.6 18.6 5.4 13.4 5.4 5a1.5 1.5 0 0 1 1.2-1.5z"/>';
  });
  document.querySelectorAll('[data-contato-rotulo]').forEach((el) => { el.textContent = 'Ligar para a loja'; });
}
const comoChegar = document.getElementById('como-chegar');
if (LOJA.mapa) {
  comoChegar.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(LOJA.mapa)}`;
  const mapa = document.querySelector('.mapa');
  mapa.querySelector('iframe').src = `https://www.google.com/maps?q=${encodeURIComponent(LOJA.mapa)}&output=embed`;
  mapa.hidden = false;
} else {
  comoChegar.hidden = true;
}

/* ---------- Aberto agora? (no horário de Porto Alegre) ---------- */
const fmtHora = (h) => {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return mm ? `${hh}h${String(mm).padStart(2, '0')}` : `${hh}h`;
};

// Devolve { aberta, texto } para um dia da semana (0 = domingo) e uma hora decimal.
function calcularStatus(dia, agora) {
  const hoje = LOJA.horario[dia] || [];
  const periodo = hoje.find(([abre, fecha]) => agora >= abre && agora < fecha);
  if (periodo) return { aberta: true, texto: `Aberta agora · até as ${fmtHora(periodo[1])}` };

  // ainda abre hoje? (antes de abrir ou na pausa do almoço)
  const proximoHoje = hoje.find(([abre]) => abre > agora);
  if (proximoHoje) {
    const jaAbriu = hoje.some(([abre]) => abre <= agora);
    return {
      aberta: false,
      texto: jaAbriu
        ? `Pausa para almoço · reabre às ${fmtHora(proximoHoje[0])}`
        : `Fechada · abre hoje às ${fmtHora(proximoHoje[0])}`,
    };
  }
  for (let i = 1; i <= 7; i++) {
    const d = (dia + i) % 7;
    const periodos = LOJA.horario[d];
    if (!periodos || !periodos.length) continue;
    const quando = i === 1 ? 'amanhã' : ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][d];
    return { aberta: false, texto: `Fechada · abre ${quando} às ${fmtHora(periodos[0][0])}` };
  }
  return { aberta: false, texto: 'Fechada' };
}

function statusLoja() {
  const el = document.querySelector('[data-aberto]');
  if (!el) return;
  if (!LOJA.horario.length) { el.closest('[data-status]').hidden = true; return; }
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date());
  const pega = (t) => partes.find((p) => p.type === t).value;
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(pega('weekday'));
  const agora = Number(pega('hour')) + Number(pega('minute')) / 60;
  const { aberta, texto } = calcularStatus(dia, agora);
  el.classList.toggle('aberta', aberta);
  el.textContent = texto;
}
statusLoja();
setInterval(statusLoja, 60000);

/* ---------- Cabeçalho: fundo ao rolar + item ativo ---------- */
const topo = document.getElementById('topo');
const onScroll = () => topo.classList.toggle('rolado', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const linksMenu = [...document.querySelectorAll('.menu a')];
const secoes = linksMenu.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const obsMenu = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (!en.isIntersecting) return;
    linksMenu.forEach((a) => a.classList.toggle('ativo', a.getAttribute('href') === `#${en.target.id}`));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
secoes.forEach((s) => obsMenu.observe(s));

/* ---------- Menu no celular ---------- */
const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');
toggle.addEventListener('click', () => {
  const aberto = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', !aberto);
  toggle.setAttribute('aria-label', aberto ? 'Abrir menu' : 'Fechar menu');
  menu.classList.toggle('aberto', !aberto);
});
menu.addEventListener('click', (e) => {
  if (e.target.matches('a')) {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
    menu.classList.remove('aberto');
  }
});

/* ---------- Parallax leve na foto do topo ---------- */
const fotoHero = document.querySelector('.hero-foto');
const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
let agendado = false;
function parallax() {
  agendado = false;
  if (semMovimento.matches) return;
  const y = Math.min(window.scrollY, 900);
  fotoHero.style.setProperty('--parallax', `${(y * 0.12).toFixed(1)}px`);
}
window.addEventListener('scroll', () => {
  if (!agendado) { agendado = true; requestAnimationFrame(parallax); }
}, { passive: true });

/* ---------- Revelar ao rolar ---------- */
const obsReveal = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('visto'); obsReveal.unobserve(en.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => obsReveal.observe(el));

/* ---------- Início ---------- */
document.getElementById('ano').textContent = new Date().getFullYear();
renderGrade();
salvarFavoritos();
