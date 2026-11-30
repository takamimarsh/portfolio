// The section links remain visible when JavaScript is unavailable.
{
  const nav = document.querySelector('.site-nav');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'nav-toggle';
  toggle.innerHTML = '<span>Menu</span><i aria-hidden="true"></i>';
  nav.id = 'section-navigation';
  toggle.setAttribute('aria-controls', nav.id);
  nav.before(toggle);
  const phone = matchMedia('(max-width: 640px)');

  function closeMenu() {
    toggle.setAttribute('aria-expanded', 'false');
    nav.hidden = phone.matches;
  }
  function syncSize() {
    const focusedLink = nav.contains(document.activeElement);
    toggle.hidden = !phone.matches;
    closeMenu();
    if (phone.matches && focusedLink) toggle.focus();
  }
  toggle.addEventListener('click', () => {
    nav.hidden = !nav.hidden;
    toggle.setAttribute('aria-expanded', String(!nav.hidden));
  });
  document.addEventListener('click', event => {
    if (!phone.matches || nav.hidden || toggle.contains(event.target)) return;
    if (nav.contains(event.target)) {
      const link = event.target.closest('a');
      if (!link) return;
      if (link.hash && link.pathname === location.pathname) {
        const target = document.getElementById(link.hash.slice(1));
        if (target) {
          target.tabIndex = -1;
          target.focus({preventScroll: true});
        }
      }
    }
    closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && phone.matches && !nav.hidden) {
      closeMenu();
      toggle.focus();
    }
  });
  nav.closest('.site-header').addEventListener('focusout', event => {
    if (phone.matches && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
  });
  phone.addEventListener('change', syncSize);
  syncSize();
}
