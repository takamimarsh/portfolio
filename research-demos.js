// Results embedded with each page also work when the portfolio opens from disk.
const demo = document.querySelector('.research-demo');
const observations = JSON.parse(demo.querySelector('script[type="application/json"]').textContent);
const tableBody = demo.querySelector('tbody');

function row(label, ...values) {
  const tr = document.createElement('tr');
  const th = document.createElement('th');
  th.scope = 'row';
  th.textContent = label;
  tr.append(th);
  for (const value of values) {
    const td = document.createElement('td');
    td.textContent = value;
    tr.append(td);
  }
  return tr;
}

function showDigits() {
  const selected = demo.querySelector('[name="sample"]:checked');
  const digit = Number(selected.value);
  const image = demo.querySelector('.digit-input');
  image.src = selected.closest('label').querySelector('img').src;
  image.alt = 'The original handwritten sample labeled ' + digit;
  image.closest('figure').querySelector('figcaption').textContent = 'Written ' + digit + ' · 28 × 28 pixels';
  const labels = ['Baseline', 'Rotation', 'Rotation + GAN', 'Writer-adapted · 10 per digit'];
  const rows = observations[digit].map((predicted, index) => {
    const result = row(labels[index], predicted + (predicted === digit ? ' · match' : ' · error'));
    result.classList.toggle('reading-error', predicted !== digit);
    return result;
  });
  tableBody.replaceChildren(...rows);
}

function intervalName(symbol) {
  const quality = {P:'Perfect', m:'Minor', M:'Major', A:'Augmented', D:'Diminished'};
  const step = ['', 'unison', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'octave'];
  return quality[symbol[0]] + ' ' + step[Number(symbol.slice(1))];
}

function showCandidates() {
  const reference = demo.querySelector('[name="reference"]').value;
  const direction = demo.querySelector('[name="direction"]').value;
  const candidates = observations[reference][direction];
  demo.querySelector('caption').textContent = candidates.length + ' candidate spellings from C against ' + reference;
  const accidental = {'#':'♯', b:'♭', m:''};
  tableBody.replaceChildren(...candidates.map(([harmonic, melodic, pitch]) =>
    row(pitch[1] + accidental[pitch[0]], intervalName(melodic), intervalName(harmonic))));
}

function showNoise() {
  const sigma = demo.querySelector('[name="noise"]').value;
  const models = {
    digital: 'Digital baseline', amplitude: 'Amplitude',
    amplitude_noiseaware: 'Amplitude · noise-aware',
    phase: 'Phase', phase_noiseaware: 'Phase · noise-aware'
  };
  tableBody.replaceChildren(...Object.entries(models).map(([key, name]) => {
    const percent = observations[key][sigma] * 100;
    const tr = row(name, percent.toFixed(2) + '%');
    const cell = tr.lastElementChild;
    const bar = document.createElement('span');
    bar.className = 'accuracy-bar';
    bar.style.width = percent + '%';
    cell.append(bar);
    return tr;
  }));
}

const update = {digits: showDigits, composer: showCandidates, noise: showNoise}[demo.dataset.demo];
demo.addEventListener('change', update);
update();
demo.hidden = false;
