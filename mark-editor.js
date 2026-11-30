// A browser implementation of PersonalMarkEditor.swift's row-major drawing algorithm.
const lab = document.querySelector('.mark-lab');
const grid = lab.querySelector('[data-mark-grid]');
const surface = grid.getContext('2d');
const preview = lab.querySelector('[data-mark-preview]');
const previewSurface = preview.getContext('2d');
const erase = lab.querySelector('[data-erase]');
const undo = lab.querySelector('[data-undo]');
const clear = lab.querySelector('[data-clear]');
const readout = lab.querySelector('.mark-readout');
const data = lab.querySelector('pre');
const cells = new Uint8Array(256);
const history = [];
let cursor = {x: 0, y: 0};
let previous;
let pointer;

function drawCells(context, size, drawGrid) {
  const unit = size / 16;
  context.fillStyle = drawGrid ? '#2b2b2b' : '#1d5d73';
  context.fillRect(0, 0, size, size);
  for (let i = 0; i < cells.length; i++) {
    if (!drawGrid && !cells[i]) continue;
    const inset = cells[i] ? .13 : .36;
    context.fillStyle = cells[i] ? 'white' : '#52666a';
    context.fillRect((i % 16 + inset) * unit, (Math.floor(i / 16) + inset) * unit,
      (1 - inset * 2) * unit, (1 - inset * 2) * unit);
  }
}

function showMark() {
  drawCells(surface, grid.width, true);
  drawCells(previewSurface, preview.width, false);
  if (grid.matches(':focus-visible')) {
    const unit = grid.width / 16;
    surface.strokeStyle = '#70d6ee';
    surface.lineWidth = 2;
    surface.strokeRect(cursor.x * unit + 1, cursor.y * unit + 1, unit - 2, unit - 2);
  }
  const index = cursor.y * 16 + cursor.x;
  const count = cells.reduce((sum, bit) => sum + bit, 0);
  readout.textContent = `Column ${cursor.x + 1}, row ${cursor.y + 1} · cells[${index}] = ${cells[index]} · ${count} painted`;
  data.textContent = cells.join('').match(/.{16}/g).join('\n');
  undo.disabled = !history.length;
  clear.disabled = !count;
}

function remember() {
  history.push(cells.slice());
  if (history.length > 40) history.shift();
}

function clamp(n) {
  return Math.max(0, Math.min(15, n));
}

function paint(i, j) {
  cells[j * 16 + i] = erase.checked ? 0 : 1;
}

function stroke(event) {
  const bounds = grid.getBoundingClientRect();
  cursor = {
    x: clamp(Math.floor((event.clientX - bounds.left) * 16 / bounds.width)),
    y: clamp(Math.floor((event.clientY - bounds.top) * 16 / bounds.height))
  };
  const start = previous || cursor;
  const dx = cursor.x - start.x, dy = cursor.y - start.y;
  const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
  for (let i = 0; i <= steps; i++) {
    paint(Math.round(start.x + dx * i / steps), Math.round(start.y + dy * i / steps));
  }
  previous = cursor;
  showMark();
}

grid.addEventListener('pointerdown', event => {
  if (pointer !== undefined || event.button !== 0) return;
  pointer = event.pointerId;
  remember();
  grid.setPointerCapture(pointer);
  stroke(event);
});
grid.addEventListener('pointermove', event => {
  if (event.pointerId === pointer) stroke(event);
});
grid.addEventListener('pointerup', event => {
  if (event.pointerId === pointer) stroke(event);
});
grid.addEventListener('lostpointercapture', () => { pointer = undefined; previous = undefined; });
const directions = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0]};
grid.addEventListener('keydown', event => {
  const delta = directions[event.key];
  if (delta) cursor = {x:clamp(cursor.x + delta[0]), y:clamp(cursor.y + delta[1])};
  else if (event.key === ' ') {
    const index = cursor.y * 16 + cursor.x;
    if (cells[index] !== Number(!erase.checked)) {
      remember();
      paint(cursor.x, cursor.y);
    }
  }
  else return;
  event.preventDefault();
  showMark();
});
grid.addEventListener('focus', showMark);
grid.addEventListener('blur', showMark);
undo.addEventListener('click', () => {
  cells.set(history.pop());
  showMark();
});
clear.addEventListener('click', () => {
  remember();
  cells.fill(0);
  showMark();
});
showMark();
lab.hidden = false;
