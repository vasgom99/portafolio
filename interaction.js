(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.getElementById('year').textContent = new Date().getFullYear();
  document.documentElement.classList.add('motion-ready');

  // Reveal once, without hiding content in browsers that lack IntersectionObserver.
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.section-heading, .services article, .project-feature, .project-secondary, .mobile-project, .gallery-project, .technology-grid article, .process article, .about, .contact').forEach(element => {
      element.classList.add('reveal');
      if (element.parentElement.matches('.services, .process')) {
        element.style.setProperty('--delay', `${Array.from(element.parentElement.children).indexOf(element) * 80}ms`);
      }
      observer.observe(element);
    });
  }

  const progress = document.querySelector('.reading-progress');
  const header = document.querySelector('header');
  const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
  let scheduled = false;
  function updateScroll() {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0})`;
    header.classList.toggle('scrolled', window.scrollY > 20);
    let active = null;
    navLinks.forEach(link => {
      const section = document.querySelector(link.getAttribute('href'));
      if (section && section.getBoundingClientRect().top <= header.offsetHeight + 100) active = link;
    });
    navLinks.forEach(link => {
      if (link === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    scheduled = false;
  }
  function requestScrollUpdate() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); }
  }
  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });
  updateScroll();

  // Subtle pointer depth only for fine pointing devices, never for touch scrolling.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(element => {
      element.addEventListener('pointermove', event => {
        if (reducedMotion.matches) return;
        const rect = element.getBoundingClientRect();
        element.style.setProperty('--ry', `${((event.clientX - rect.left) / rect.width - 0.5) * 7}deg`);
        element.style.setProperty('--rx', `${((event.clientY - rect.top) / rect.height - 0.5) * -5}deg`);
      });
      element.addEventListener('pointerleave', () => {
        element.style.setProperty('--rx', '0deg');
        element.style.setProperty('--ry', '0deg');
      });
    });
  }

  // These samples are illustrative, not live store data.
  const modules = {
    inventario: { label: 'CONTROL DE PRODUCTOS', title: 'Todo bajo control.', symbol: '▦', rows: [['Producto de ejemplo A', '24 unidades'], ['Producto de ejemplo B', '18 unidades'], ['Producto de ejemplo C', '32 unidades']], description: 'Consulta existencias y organiza tus productos en un mismo lugar.' },
    ventas: { label: 'REGISTRO DE VENTAS', title: 'Cada venta, en su lugar.', symbol: '▧', rows: [['Venta de ejemplo A', 'Q 125.00'], ['Venta de ejemplo B', 'Q 240.00'], ['Venta de ejemplo C', 'Q 85.00']], description: 'Una vista conceptual para consultar las operaciones de tu tienda.' },
    reportes: { label: 'INFORMACIÓN ORGANIZADA', title: 'Mira el panorama completo.', symbol: '▥', rows: [['Reporte de ventas', 'Operaciones'], ['Reporte de inventario', 'Existencias'], ['Movimientos de caja', 'Ingresos y egresos']], description: 'Reúne información de la operación para revisar lo que pasa en tu negocio.' }
  };
  const tabs = [...document.querySelectorAll('[data-module]')];
  const panel = document.getElementById('demo-panel');
  let panelAnimation;
  function activateTab(tab) {
    const data = modules[tab.dataset.module];
    tabs.forEach(item => {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tab.id);
    panel.querySelector('small').textContent = data.label;
    panel.querySelector('h4').textContent = data.title;
    panel.querySelector('.demo-symbol').textContent = data.symbol;
    panel.querySelectorAll('.demo-table > div').forEach((row, index) => {
      row.querySelector('span').textContent = data.rows[index][0];
      row.querySelector('b').textContent = data.rows[index][1];
    });
    panel.querySelector('.demo-description').textContent = data.description;
    if (!reducedMotion.matches && panel.animate) {
      panelAnimation?.cancel();
      panelAnimation = panel.animate([{ opacity: 0.3, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
    }
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[next].focus();
      activateTab(tabs[next]);
    });
  });

  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const projectCards = [...document.querySelectorAll('[data-project]')];
  function filterProjects(category) {
    let count = 0;
    projectCards.forEach(card => {
      const visible = category === 'all' || card.dataset.project === category;
      card.hidden = !visible;
      if (visible) { count++; card.classList.add('is-visible'); }
    });
    filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    document.querySelector('.project-gallery').hidden = !document.querySelector('.project-gallery [data-project]:not([hidden])');
    document.querySelector('.project-count').textContent = `${count} ${count === 1 ? 'proyecto' : 'proyectos'} · ${category === 'all' ? 'Distintas formas de resolver problemas' : filterButtons.find(button => button.dataset.filter === category).textContent}`;
    requestScrollUpdate();
  }
  filterButtons.forEach(button => button.addEventListener('click', () => filterProjects(button.dataset.filter)));
  // An in-page project link also restores a card hidden by an earlier filter.
  document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', () => {
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (target?.matches('[data-project]') && target.hidden) filterProjects('all');
  }));
  const linkedProject = document.getElementById(location.hash.slice(1));
  if (linkedProject?.matches('[data-project]')) linkedProject.classList.add('is-visible');

  document.querySelector('.copy-email').addEventListener('click', async () => {
    const status = document.querySelector('.copy-status');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText('vasquezmoises62@gmail.com');
      status.textContent = 'Correo copiado. ¡Hablemos de tu idea!';
    } catch {
      status.textContent = 'Selecciona el correo de arriba para copiarlo o haz clic para escribir.';
    }
  });
})();
