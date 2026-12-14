// Vale das Rosas · aplicativo
(() => {
  const WHATS = '5535999088020';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const AMBIENTES = [
    ['fachada', 'Fachada', 'Cara de casa, do telhado à porta.'],
    ['sala', 'Living', 'Estar e jantar integrados, feitos para viver a dois.'],
    ['cozinha', 'Cozinha', 'Para o café da manhã sem pressa.'],
    ['suite', 'Suíte', 'Aconchego para descansar juntinho.'],
    ['gourmet', 'Espaço gourmet', 'Churrasqueira e mesa grande para celebrar com os amigos.'],
    ['entrada', 'Entrada', 'Rosas no jardim para receber vocês.'],
    ['superior', 'Pavimento superior', 'Telhas cerâmicas e molduras brancas, com o verde em volta.']
  ];

  // Favoritos: guardados só no aparelho
  let favoritos = [];
  try { favoritos = JSON.parse(localStorage.getItem('vale-favoritos')) || []; } catch {}
  let filtro = 'todos';
  const ehFav = id => favoritos.includes(id);
  const coracao = ([id, nome]) => `<button class="amar" type="button" data-amar="${id}" aria-pressed="${ehFav(id)}" aria-label="Favoritar ${nome}"><svg><use href="#i-coracao"/></svg></button>`;
  const cartao = a => `<article class="amb"><button class="abrir" type="button" data-abrir="${a[0]}"><img src="../img/${a[0]}-vertical.jpg" alt="" width="768" height="1376" loading="lazy"><span>${a[1]}</span></button>${coracao(a)}</article>`;

  function grade() {
    const lista = AMBIENTES.filter(a => filtro === 'todos' || ehFav(a[0]));
    $('#grade').innerHTML = lista.map(cartao).join('');
    $('#vazio').hidden = lista.length > 0;
  }
  function marcar() {
    $('#conta').textContent = favoritos.length;
    $$('[data-amar]').forEach(b => b.setAttribute('aria-pressed', ehFav(b.dataset.amar)));
  }
  $('#trilho').innerHTML = AMBIENTES.slice(1, 5).map(cartao).join('');
  $('#visor-trilho').innerHTML = AMBIENTES.map(a => `<div class="slide"><img src="../img/${a[0]}-vertical.jpg" alt="${a[1]}" width="768" height="1376" loading="lazy"><div class="slide-texto"><h2>${a[1]}</h2><p>${a[2]}</p></div>${coracao(a)}</div>`).join('');
  $('#pontos').innerHTML = AMBIENTES.map(() => '<i></i>').join('');
  grade();
  marcar();

  // Tela cheia com deslizar
  const visor = $('#visor'), trilho = $('#visor-trilho');
  const pontos = () => {
    const n = Math.round(trilho.scrollLeft / trilho.clientWidth);
    $$('#pontos i').forEach((p, i) => p.classList.toggle('on', i <= n));
  };
  trilho.addEventListener('scroll', pontos, { passive: true });
  visor.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    trilho.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * trilho.clientWidth, behavior: 'smooth' });
  });
  visor.querySelector('.fechar').addEventListener('click', () => visor.close());
  visor.addEventListener('close', () => { if (filtro === 'favoritos') grade(); });

  document.addEventListener('click', e => {
    const amar = e.target.closest('[data-amar]');
    const abrir = e.target.closest('[data-abrir]');
    const f = e.target.closest('[data-filtro]');
    if (amar) {
      const id = amar.dataset.amar;
      favoritos = ehFav(id) ? favoritos.filter(x => x !== id) : [...favoritos, id];
      try { localStorage.setItem('vale-favoritos', JSON.stringify(favoritos)); } catch {}
      marcar();
      if (filtro === 'favoritos' && !visor.open) grade();
    } else if (abrir) {
      visor.showModal();
      trilho.scrollLeft = AMBIENTES.findIndex(a => a[0] === abrir.dataset.abrir) * trilho.clientWidth;
      pontos();
    } else if (f) {
      filtro = f.dataset.filtro;
      $$('[data-filtro]').forEach(b => b.setAttribute('aria-pressed', b === f));
      grade();
    }
  });

  // Abas (o botão voltar do celular funciona)
  const capa = $('.capa video'), filme = $('#video');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tela() {
    const id = $$('.tela').some(t => '#' + t.id === location.hash) ? location.hash.slice(1) : 'inicio';
    if (visor.open) visor.close();
    $$('.tela').forEach(t => { t.hidden = t.id !== id; });
    $$('.abas a').forEach(a => { if (a.hash === '#' + id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (id !== 'filme') filme.pause();
    if (id === 'inicio' && !calmo && navigator.onLine) {
      if (!capa.src) capa.src = capa.dataset.src;
      capa.play().catch(() => {});
    } else capa.pause();
    $('#sem-rede').hidden = navigator.onLine;
  }
  capa.addEventListener('error', () => { capa.hidden = true; });
  addEventListener('hashchange', tela);
  addEventListener('online', tela);
  addEventListener('offline', tela);
  tela();

  // Visita: próximos 12 dias, sem domingo
  const dias = [];
  for (let i = 1; dias.length < 12; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    if (d.getDay()) dias.push(d);
  }
  const fmt = (d, o) => d.toLocaleDateString('pt-BR', o).replace('.', '');
  $('#dias').innerHTML = dias.map((d, i) => `<label><input type="radio" name="dia" value="${fmt(d, { weekday: 'long', day: '2-digit', month: '2-digit' })}" ${i ? '' : 'checked'}><span>${fmt(d, { weekday: 'short' })}<b>${d.getDate()}</b>${fmt(d, { month: 'short' })}</span></label>`).join('');
  const link = t => `https://wa.me/${WHATS}?text=${encodeURIComponent(t)}`;
  $('#whats').href = link('Olá! Vi o aplicativo do Vale das Rosas e gostaria de mais informações.');
  $('#form-visita').addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (!d.nome.trim()) {
      $('#erro').textContent = 'Escreva seu nome, por favor.';
      e.target.nome.focus();
      return;
    }
    $('#erro').textContent = '';
    const fav = AMBIENTES.filter(a => ehFav(a[0])).map(a => a[1]).join(', ');
    const linhas = [`Olá! Sou ${d.nome.trim()} e gostaria de visitar o Vale das Rosas.`, `Dia: ${d.dia}`, `Período: ${d.periodo}`];
    if (fav) linhas.push(`Mais gostei de: ${fav}`);
    if (d.duvida.trim()) linhas.push(`Dúvida: ${d.duvida.trim()}`);
    open(link(linhas.join('\n')), '_blank', 'noopener');
  });

  // Compartilhar
  $('#compartilhar').addEventListener('click', async e => {
    const url = new URL('./', location.href).href;
    const txt = e.currentTarget.querySelector('span');
    try {
      if (navigator.share) await navigator.share({ title: 'Vale das Rosas', text: 'Olha o Vale das Rosas, em Poços de Caldas:', url });
      else {
        await navigator.clipboard.writeText(url);
        txt.textContent = 'Link copiado!';
        setTimeout(() => { txt.textContent = 'Compartilhar com alguém'; }, 2500);
      }
    } catch {}
  });

  // Instalar
  const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  let convite;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; $('#instalar').hidden = false; });
  if (ios && !instalado) {
    $('#instalar').hidden = false;
    $('#instalar-botao').hidden = true;
    $('#instalar-texto').textContent = 'No Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início".';
  }
  $('#instalar-botao').addEventListener('click', async () => {
    if (!convite) return;
    convite.prompt();
    await convite.userChoice;
    convite = null;
    $('#instalar').hidden = true;
  });
  addEventListener('appinstalled', () => { $('#instalar').hidden = true; });

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
