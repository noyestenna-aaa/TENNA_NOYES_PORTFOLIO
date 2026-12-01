(() => {
  const setCurrentYear = () => {
    const yearElement = document.getElementById('year');
    if (yearElement) yearElement.textContent = new Date().getFullYear();
  };

  const getPageKey = () => {
    const filename = window.location.pathname.split('/').pop();
    return (filename || 'index.html').replace(/\.html$/i, '') || 'index';
  };

  const initInnerPageEffects = () => {
    const pageKey = getPageKey();
    if (pageKey === 'index') return;

    document.body.classList.add('inner-page-effects', `page-${pageKey}`);
    const main = document.querySelector('main.content');
    if (!main) return;

    const addStylesheet = (href) => {
      if (document.querySelector(`link[href="${href}"]`)) return;
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    };
    addStylesheet('inner-page-effects.css');
    addStylesheet('page-themes.css');

    main.querySelectorAll('.eyebrow, h1, h2, h3').forEach((heading) => {
      if (!heading.querySelector('*')) heading.setAttribute('data-word-reveal', '');
    });
    main.querySelectorAll('.card, .sample-card, .education-item, .citi-training').forEach((card, index) => {
      card.setAttribute('data-reveal-card', '');
      card.style.setProperty('--card-delay', `${(index % 4) * 90}ms`);
    });
  };

  const initCursor = () => {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let cursor = document.querySelector('.cursor');
    if (!cursor) {
      cursor = document.createElement('div');
      cursor.className = 'cursor';
      document.body.appendChild(cursor);
    }

    document.addEventListener('pointermove', (event) => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
    }, { passive: true });

    document.querySelectorAll('a, button, input, textarea, select, .button, .card, .sample-card, nav a').forEach((element) => {
      element.addEventListener('mouseenter', () => cursor.classList.add('is-hovering'));
      element.addEventListener('mouseleave', () => cursor.classList.remove('is-hovering'));
    });
    document.body.classList.add('is-ready');
  };

  const initWordReveals = () => {
    const revealElements = [...document.querySelectorAll('[data-word-reveal]')];
    revealElements.forEach((element) => {
      // Preserve any inline markup and split only plain text nodes into animated words.
      element.setAttribute('aria-label', element.textContent.trim());
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);

      textNodes.forEach((textNode) => {
        const pieces = textNode.textContent.split(/(\s+)/);
        if (pieces.length < 2) return;
        const fragment = document.createDocumentFragment();
        let wordIndex = 0;
        pieces.forEach((piece) => {
          if (!piece) return;
          if (/^\s+$/.test(piece)) {
            fragment.append(document.createTextNode(piece));
          } else {
            const word = document.createElement('span');
            word.className = 'reveal-word';
            word.setAttribute('aria-hidden', 'true');
            word.style.setProperty('--word-index', wordIndex++);
            word.textContent = piece;
            fragment.append(word);
          }
        });
        textNode.replaceWith(fragment);
      });
    });

    const revealCards = [...document.querySelectorAll('[data-reveal-card]')];
    const revealTargets = [...revealElements, ...revealCards];
    if (!revealTargets.length) return;

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealTargets.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealTargets.forEach((element) => observer.observe(element));
  };

  const initPageTransitions = () => {
    document.querySelectorAll('a[href]').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      const isPageLink = href.endsWith('.html') || !href.includes('://');
      if (!isPageLink) return;

      link.addEventListener('click', (event) => {
        if (link.target === '_blank' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        document.body.classList.remove('is-ready');
        document.body.classList.add('page-transition');
        window.setTimeout(() => { window.location.href = href; }, 220);
      });
    });
  };

  window.addEventListener('pageshow', () => {
    document.body.classList.remove('page-transition');
    document.body.classList.add('is-ready');
  });

  document.addEventListener('DOMContentLoaded', () => {
    setCurrentYear();
    initInnerPageEffects();
    initCursor();
    initWordReveals();
    initPageTransitions();
  });
})();
