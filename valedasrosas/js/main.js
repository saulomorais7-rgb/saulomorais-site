// Vale das Rosas · interações do site
(() => {
  const header = document.querySelector('.site-header');
  const menu = document.getElementById('menu');
  const toggle = document.querySelector('.menu-toggle');

  // Cabeçalho fica sólido depois do topo
  const onScroll = () => header.classList.toggle('solid', scrollY > 40);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  // Vídeo da capa: só no celular e só se a pessoa não pediu menos movimento
  const heroVideo = document.querySelector('.hero-video');
  if (matchMedia('(max-width:700px) and (prefers-reduced-motion: no-preference)').matches) {
    heroVideo.src = heroVideo.dataset.src;
    heroVideo.play().catch(() => {});
  }

  // Menu do celular
  const setMenu = open => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Aparecer ao rolar
  const reveals = document.querySelectorAll('.reveal');
  const still = /[?&]static\b/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still) document.documentElement.classList.add('js');
  if ('IntersectionObserver' in window && !still) {
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); io.unobserve(entry.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('visible'));
  }

  // Abas das plantas
  const tabs = [...document.querySelectorAll('.tabs [role="tab"]')];
  const select = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        select(next); next.focus();
      }
    });
  });

  // Lightbox das imagens
  const box = document.getElementById('lightbox');
  const big = box.querySelector('img');
  let list = [], index = 0;
  const show = i => {
    index = (i + list.length) % list.length;
    big.src = list[index].currentSrc || list[index].src;
    big.alt = list[index].alt;
    if (!box.open) box.showModal();
  };
  document.addEventListener('click', e => {
    const img = e.target.closest('.zoomable');
    if (!img) return;
    list = [...document.querySelectorAll('.zoomable')].filter(el => el.offsetParent !== null);
    show(list.indexOf(img));
  });
  document.querySelectorAll('.zoomable').forEach(img => {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); img.click(); } });
  });
  box.querySelector('.lb-close').addEventListener('click', () => box.close());
  box.querySelector('.lb-prev').addEventListener('click', () => show(index - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(index + 1));
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
  });

  // Formulário: envia por e-mail (Web3Forms); se falhar, oferece o WhatsApp
  const WEB3_KEY = '3d03a926-b694-4559-abfd-80771b773b19';
  const WHATSAPP = '5535999088020';
  const form = document.getElementById('lead-form');
  const status = form.querySelector('.form-status');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data.botcheck) return;
    if (!data.nome.trim() || !data.telefone.trim()) {
      status.textContent = 'Preencha seu nome e telefone, por favor.';
      status.classList.add('error');
      return;
    }
    status.classList.remove('error');
    status.textContent = 'Enviando…';
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    const text = `Interesse no Vale das Rosas\nNome: ${data.nome}\nTelefone: ${data.telefone}\nE-mail: ${data.email || '-'}\nInteresse: ${data.interesse}\nMensagem: ${data.mensagem || '-'}`;
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: WEB3_KEY, subject: 'Vale das Rosas · novo interessado', from_name: 'Site do Vale das Rosas', replyto: data.email || undefined, message: text })
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      form.reset();
      status.textContent = 'Recebemos seu contato! Em breve falaremos com você.';
    } catch {
      status.classList.add('error');
      status.innerHTML = 'Não foi possível enviar agora. <a href="https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text) + '" target="_blank" rel="noopener">Envie pelo WhatsApp</a>.';
    } finally {
      button.disabled = false;
    }
  });
})();
