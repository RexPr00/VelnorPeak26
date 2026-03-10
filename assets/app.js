(() => {
  const body = document.body;
  const focusableSel = 'a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])';
  let activeTrap = null;

  const lock = () => body.style.overflow = 'hidden';
  const unlock = () => body.style.overflow = '';

  function trapFocus(container) {
    activeTrap = container;
    const focusables = [...container.querySelectorAll(focusableSel)];
    if (!focusables.length) return;
    focusables[0].focus();
    container.addEventListener('keydown', onTrap);
    function onTrap(e) {
      if (e.key !== 'Tab') return;
      const items = [...container.querySelectorAll(focusableSel)];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    container._onTrap = onTrap;
  }

  function releaseFocus(container) {
    if (container?._onTrap) container.removeEventListener('keydown', container._onTrap);
    if (activeTrap === container) activeTrap = null;
  }

  document.querySelectorAll('.lang-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.lang');
      parent.classList.toggle('open');
    });
  });

  document.addEventListener('click', e => {
    document.querySelectorAll('.lang.open').forEach(node => {
      if (!node.contains(e.target)) node.classList.remove('open');
    });
  });

  const drawer = document.querySelector('.drawer');
  const openBtn = document.querySelector('.mobile-toggle');
  const closeBtn = document.querySelector('.drawer-close');

  const openDrawer = () => {
    drawer.classList.add('open');
    lock();
    trapFocus(drawer.querySelector('.drawer-panel'));
  };

  const closeDrawer = () => {
    drawer.classList.remove('open');
    unlock();
    releaseFocus(drawer.querySelector('.drawer-panel'));
    openBtn.focus();
  };

  openBtn?.addEventListener('click', openDrawer);
  closeBtn?.addEventListener('click', closeDrawer);
  drawer?.querySelector('.drawer-backdrop')?.addEventListener('click', closeDrawer);

  const policyModal = document.querySelector('#policyModal');
  const openPolicy = document.querySelectorAll('.open-policy');
  const closePolicy = document.querySelectorAll('.close-policy');

  const openModal = () => {
    policyModal.classList.add('open');
    lock();
    trapFocus(policyModal.querySelector('.modal-box'));
  };
  const closeModal = () => {
    policyModal.classList.remove('open');
    unlock();
    releaseFocus(policyModal.querySelector('.modal-box'));
  };

  openPolicy.forEach(btn => btn.addEventListener('click', e => {
    e.preventDefault();
    openModal();
  }));

  closePolicy.forEach(btn => btn.addEventListener('click', closeModal));
  policyModal?.addEventListener('click', e => {
    if (e.target === policyModal) closeModal();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (drawer?.classList.contains('open')) closeDrawer();
      if (policyModal?.classList.contains('open')) closeModal();
      document.querySelectorAll('.lang.open').forEach(x => x.classList.remove('open'));
    }
  });

  const details = [...document.querySelectorAll('.faq details')];
  details.forEach(d => {
    d.addEventListener('toggle', () => {
      if (d.open) details.forEach(other => other !== d && (other.open = false));
    });
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.card,.form-card,details').forEach(el => {
    el.style.transform = 'translateY(10px)';
    el.style.transition = 'transform .45s ease';
    io.observe(el);
  });
})();
