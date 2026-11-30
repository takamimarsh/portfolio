// Full-resolution figure links continue to work without the dialog API.
const figureLinks = [...document.querySelectorAll('figure a[href]')].filter(link =>
  /\.(webp|png|jpe?g)$/i.test(link.pathname) && link.querySelector('img'));

if (figureLinks.length && typeof HTMLDialogElement !== 'undefined') {
  const dialog = document.createElement('dialog');
  dialog.className = 'figure-viewer';
  dialog.setAttribute('aria-label', 'Project image viewer');
  dialog.innerHTML = `
    <div class="viewer-bar"><span class="viewer-count"></span><div class="viewer-tools"><button type="button" data-zoom aria-pressed="false">Zoom in</button><button type="button" data-close>Close</button></div></div>
    <div class="viewer-stage"><img alt=""></div>
    <p class="viewer-caption" aria-live="polite"></p>
    <div class="viewer-actions"><button type="button" data-prev>Previous</button><a>Full-size image</a><button type="button" data-next>Next</button></div>`;
  document.body.append(dialog);
  const fullImage = dialog.querySelector('img');
  const stage = dialog.querySelector('.viewer-stage');
  const previous = dialog.querySelector('[data-prev]');
  const next = dialog.querySelector('[data-next]');
  const zoom = dialog.querySelector('[data-zoom]');
  function setZoom(enabled) {
    stage.classList.toggle('zoomed', enabled);
    zoom.setAttribute('aria-pressed', String(enabled));
    zoom.textContent = enabled ? 'Fit image' : 'Zoom in';
    fullImage.style.width = enabled ? Math.max(fullImage.naturalWidth, stage.clientWidth * 2) + 'px' : '';
    stage.scrollTo(0, 0);
  }
  zoom.addEventListener('click', () => setZoom(!stage.classList.contains('zoomed')));
  const desktopLinks = figureLinks.filter(link => !link.closest('.mobile-project-hero'));
  let availableLinks;
  let current;
  let opener;

  function show(index) {
    current = index;
    setZoom(false);
    const link = availableLinks[index];
    fullImage.src = link.href;
    fullImage.alt = link.querySelector('img').alt;
    const caption = link.closest('figure').querySelector('figcaption');
    dialog.querySelector('.viewer-caption').textContent = caption?.innerText || fullImage.alt;
    dialog.querySelector('.viewer-count').textContent = 'Image ' + (index + 1) + ' of ' + availableLinks.length;
    dialog.querySelector('.viewer-actions a').href = link.href;
    previous.disabled = index === 0;
    next.disabled = index === availableLinks.length - 1;
    stage.scrollTop = 0;
  }

  figureLinks.forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      opener = link;
      availableLinks = matchMedia('(max-width: 640px)').matches
        ? figureLinks.filter(item => item.getClientRects().length > 0)
        : desktopLinks;
      show(availableLinks.indexOf(link));
      dialog.showModal();
      dialog.querySelector('[data-close]').focus();
    });
  });
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => opener?.focus({preventScroll:true}));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    }
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' && !previous.disabled) { event.preventDefault(); show(current - 1); }
    if (event.key === 'ArrowRight' && !next.disabled) { event.preventDefault(); show(current + 1); }
  });
}

// Screenshot galleries become swipeable on phones. Custom project inspectors
// keep their own selectors and layout.
document.querySelectorAll('.project-gallery:not([data-browser-layouts]) .project-gallery-grid').forEach((grid, index) => {
  const slides = [...grid.children].filter(child => child.matches('figure'));
  if (slides.length < 2 || slides.some(slide => slide.hidden)) return;
  grid.classList.add('phone-gallery');
  grid.id ||= 'gallery-frames-' + (index + 1);
  const controls = document.createElement('div');
  controls.className = 'gallery-pager';
  controls.innerHTML = '<span class="gallery-position" aria-live="polite" aria-atomic="true"></span><button type="button" aria-label="Previous gallery image">←</button><button type="button" aria-label="Next gallery image">→</button>';
  grid.before(controls);
  const position = controls.querySelector('span');
  const [previous, next] = controls.querySelectorAll('button');
  for (const button of [previous, next]) button.setAttribute('aria-controls', grid.id);
  function currentSlide() {
    const left = grid.getBoundingClientRect().left;
    let nearest = 0;
    slides.forEach((slide, i) => {
      if (Math.abs(slide.getBoundingClientRect().left - left) < Math.abs(slides[nearest].getBoundingClientRect().left - left)) nearest = i;
    });
    return nearest;
  }
  function updatePager() {
    const index = currentSlide();
    const count = 'Image ' + (index + 1) + ' of ' + slides.length;
    if (position.textContent !== count) position.textContent = count;
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
  }
  function step(by) {
    const target = slides[currentSlide() + by];
    if (target) grid.scrollLeft += target.getBoundingClientRect().left - grid.getBoundingClientRect().left;
    updatePager();
  }
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  grid.addEventListener('scroll', updatePager, {passive: true});
  new ResizeObserver(updatePager).observe(grid);
  updatePager();
});
