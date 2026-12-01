(() => {
  const setCurrentYear = () => {
    const yearElement = document.getElementById('year');
    if (yearElement) {
      yearElement.textContent = new Date().getFullYear();
    }
  };

  const initCursor = () => {
    if (window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    let cursor = document.querySelector('.cursor');
    if (!cursor) {
      cursor = document.createElement('div');
      cursor.className = 'cursor';
      document.body.appendChild(cursor);
    }

    const moveCursor = (event) => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
    };

    document.addEventListener('pointermove', moveCursor, { passive: true });

    const clickableSelectors = [
      'a',
      'button',
      'input',
      'textarea',
      'select',
      '.button',
      '.card',
      '.brand',
      'nav a'
    ];

    clickableSelectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((element) => {
        element.addEventListener('mouseenter', () => cursor.classList.add('is-hovering'));
        element.addEventListener('mouseleave', () => cursor.classList.remove('is-hovering'));
      });
    });

    document.body.classList.add('is-ready');
  };

  const initWordReveals = () => {
    const revealElements = document.querySelectorAll('[data-word-reveal]');
    if (!revealElements.length) return;

    revealElements.forEach((element) => {
      const originalText = element.textContent.trim();
      element.setAttribute('aria-label', originalText);
      element.replaceChildren();
      const pieces = originalText.split(/(\s+)/);
      let wordIndex = 0;

      pieces.forEach((piece) => {
        if (/^\s+$/.test(piece)) {
          element.append(document.createTextNode(piece));
          return;
        }
        if (!piece) return;
        const word = document.createElement('span');
        word.className = 'reveal-word';
        word.setAttribute('aria-hidden', 'true');
        word.style.setProperty('--word-index', wordIndex++);
        word.textContent = piece;
        element.append(word);
      });
    });

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealElements.forEach((element) => element.classList.add('is-visible'));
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

    revealElements.forEach((element) => observer.observe(element));
  };

  const initPageTransitions = () => {
    document.querySelectorAll('a[href]').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }

      const isPageLink = href.endsWith('.html') || !href.includes('://');
      if (!isPageLink) {
        return;
      }

      link.addEventListener('click', (event) => {
        if (link.target === '_blank') {
          return;
        }

        event.preventDefault();
        document.body.classList.remove('is-ready');
        document.body.classList.add('page-transition');

        window.setTimeout(() => {
          window.location.href = href;
        }, 220);
      });
    });
  };

  // A page restored from the browser's back/forward cache keeps its old classes.
  // Clear the outgoing transition overlay so the restored page is visible again.
  window.addEventListener('pageshow', () => {
    document.body.classList.remove('page-transition');
    document.body.classList.add('is-ready');
  });

  document.addEventListener('DOMContentLoaded', () => {
    setCurrentYear();
    initCursor();
    initWordReveals();
    initPageTransitions();
  });
})();
