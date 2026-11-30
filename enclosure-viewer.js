// Each frame is a 15° camera step around the same closed USDZ assembly.
const viewer = document.querySelector('.enclosure-viewer');
const stage = viewer.querySelector('.enclosure-stage');
const canvas = stage.querySelector('canvas');
const angle = viewer.querySelector('input[type=range]');
const readout = viewer.querySelector('output');
const brush = canvas.getContext('2d');

if (brush) {
  const atlas = new Image();
  let requested = 0;
  let ready = false;
  let pointer;
  let failed = false;
  const views = viewer.querySelector('.assembly-views');
  const internal = viewer.querySelector('.internal-stage');
  const controls = viewer.querySelector('.rotation-controls');
  const caption = viewer.querySelector('.layout-caption');

  function display(value) {
    requested = (value + 24) % 24;
    angle.value = requested;
    readout.textContent = requested * 15 + '°';
    angle.setAttribute('aria-valuetext', requested * 15 + ' degrees');
    if (!ready) {
      if (!atlas.src) atlas.src = 'assets/projects/casing/turntable.webp';
      return;
    }
    const {width, height} = canvas;
    brush.clearRect(0, 0, width, height);
    brush.drawImage(atlas, requested % 6 * width, Math.floor(requested / 6) * height,
      width, height, 0, 0, width, height);
    canvas.hidden = false;
    stage.querySelector('img').style.opacity = '0';
  }

  atlas.onload = () => { ready = true; display(requested); };
  atlas.onerror = () => {
    failed = true;
    stage.querySelector('img').style.opacity = '';
    canvas.hidden = true;
    controls.hidden = true;
    caption.hidden = false;
  };
  angle.addEventListener('input', () => display(Number(angle.value)));
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = {id: event.pointerId, x: event.clientX, start: requested};
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer?.id) return;
    const delta = Math.round((event.clientX - pointer.x) / stage.clientWidth * 24);
    display(((pointer.start + delta) % 24 + 24) % 24);
  });
  stage.addEventListener('lostpointercapture', () => { pointer = undefined; });
  views.addEventListener('change', () => {
    const shell = views.querySelector(':checked').value === 'shell';
    stage.hidden = !shell;
    internal.hidden = shell;
    controls.hidden = !shell || failed;
    caption.hidden = shell && !failed;
    caption.textContent = shell ? 'Straight-wall prototype / Exterior CAD' : 'Straight-wall prototype / Internal CAD';
    if (shell && !failed) display(requested);
  });
  views.hidden = false;
}


const filters = document.querySelector('.project-filters');
const projects = [...document.querySelectorAll('#software [data-area]')];
const moreProjects = document.querySelector('.more-projects');
const phonePortfolio = matchMedia('(max-width: 640px)');
const initialProjects = 3;
let expanded = false;

function updateProjects() {
  const group = filters.querySelector(':checked').value;
  const matches = projects.filter(project => group === 'all' || project.dataset.area === group);
  const shorten = phonePortfolio.matches && group === 'all' && !expanded;
  const visible = shorten ? matches.slice(0, initialProjects) : matches;
  for (const project of projects) project.hidden = !visible.includes(project);
  moreProjects.hidden = !shorten || matches.length <= initialProjects;
  moreProjects.textContent = 'Show all ' + matches.length + ' projects';
  document.getElementById('filter-result').textContent = visible.length + ' projects shown';
}
filters.addEventListener('change', () => {
  expanded = false;
  updateProjects();
});
moreProjects.addEventListener('click', () => {
  expanded = true;
  updateProjects();
  projects[initialProjects].focus();
});
phonePortfolio.addEventListener('change', updateProjects);
updateProjects();
filters.hidden = false;
