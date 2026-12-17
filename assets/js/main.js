document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  if (toggle && nav) {
    if (!nav.id) nav.id = 'site-navigation';
    toggle.setAttribute('type', 'button');
    toggle.setAttribute('aria-controls', nav.id);
    toggle.setAttribute('aria-expanded', 'false');
    const closeMenu = () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      nav.querySelectorAll('.nav-item.is-open').forEach(item => item.classList.remove('is-open'));
      nav.querySelectorAll('.nav-trigger').forEach(trigger => trigger.setAttribute('aria-expanded', 'false'));
    };
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      if (!isOpen) closeMenu();
    });

    // Mega menu hover intent with grace delay & accidental-skim protection
    const megaItems = nav.querySelectorAll('.nav-has-mega');
    let activeItem = null;
    let leaveTimer = null;
    let enterTimer = null;

    megaItems.forEach(item => {
      item.addEventListener('mouseenter', () => {
        if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = null; }

        if (activeItem && activeItem !== item) {
          // If moving across from another open menu, wait 120ms to prevent accidental switch
          if (enterTimer) clearTimeout(enterTimer);
          enterTimer = setTimeout(() => {
            if (activeItem) activeItem.classList.remove('is-hover');
            activeItem = item;
            item.classList.add('is-hover');
          }, 120);
        } else {
          // Immediate open if no menu is active
          if (enterTimer) clearTimeout(enterTimer);
          activeItem = item;
          item.classList.add('is-hover');
        }
      });

      item.addEventListener('mouseleave', () => {
        if (enterTimer) { clearTimeout(enterTimer); enterTimer = null; }
        if (leaveTimer) clearTimeout(leaveTimer);
        leaveTimer = setTimeout(() => {
          item.classList.remove('is-hover');
          if (activeItem === item) activeItem = null;
        }, 500);
      });

      // Click on parent link or trigger toggles lock-open
      const trigger = item.querySelector('.nav-trigger');
      const parentLink = item.querySelector('.nav-parent');
      if (trigger) {
        trigger.setAttribute('type', 'button');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.addEventListener('click', event => {
          event.preventDefault();
          const open = item.classList.toggle('is-open');
          trigger.setAttribute('aria-expanded', String(open));
          megaItems.forEach(other => { if (other !== item) other.classList.remove('is-open'); });
        });
      }
      if (parentLink) {
        parentLink.addEventListener('click', event => {
          // On desktop, clicking parent item locks it open so it stays permanently open while reading/clicking
          if (window.innerWidth > 980) {
            event.preventDefault();
            const wasOpen = item.classList.contains('is-open');
            megaItems.forEach(other => other.classList.remove('is-open'));
            if (!wasOpen) {
              item.classList.add('is-open');
            }
          }
        });
      }
    });

    // Close all open mega menus when clicking outside
    document.addEventListener('click', event => {
      if (!event.target.closest('.nav-has-mega')) {
        if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = null; }
        if (enterTimer) { clearTimeout(enterTimer); enterTimer = null; }
        activeItem = null;
        megaItems.forEach(item => {
          item.classList.remove('is-open');
          item.classList.remove('is-hover');
          const trigger = item.querySelector('.nav-trigger');
          if (trigger) trigger.setAttribute('aria-expanded', 'false');
        });
      }
    });

    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      if (window.matchMedia('(max-width: 980px)').matches) closeMenu();
    }));
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return; const wasOpen = nav.classList.contains('open') || nav.querySelector('.nav-item.is-open'); if (wasOpen) { closeMenu(); toggle.focus(); }
    });
    document.addEventListener('click', event => {
      if (nav.classList.contains('open') && !nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
    window.addEventListener('resize', () => {
      if (!window.matchMedia('(max-width: 980px)').matches) closeMenu();
    });
  }

  // Gallery thumbnails
  document.querySelectorAll('[data-gallery]').forEach(gallery => {
    const main = gallery.querySelector('.gallery-main img');
    gallery.querySelectorAll('.gallery-thumbs button').forEach(button => {
      button.addEventListener('click', () => {
        gallery.querySelectorAll('.gallery-thumbs button').forEach(item => item.classList.remove('active'));
        button.classList.add('active');
        if (main) {
          main.src = button.dataset.src;
          main.alt = button.dataset.alt || 'Product image';
        }
      });
    });
  });

  // Pre-fill inquiry product name
  const params = new URLSearchParams(location.search);
  const product = params.get('product');
  const productField = document.querySelector('[name="product_name"]');
  if (productField && product) productField.value = product;

  // Smooth scroll for in-page anchors & hash clicks on same page
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href*="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#' || href.startsWith('javascript:')) return;
    try {
      const url = new URL(link.href, window.location.href);
      if (url.origin === window.location.origin && url.pathname.replace(/\/$/, '') === window.location.pathname.replace(/\/$/, '') && url.hash) {
        const target = document.querySelector(url.hash);
        if (target) {
          event.preventDefault();
          history.pushState(null, '', url.hash);
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    } catch (e) {}
  });
});
