for (const viewer of document.querySelectorAll('[data-tm-viewer]')) {
  const controls = viewer.querySelector('fieldset');
  const choices = [...controls.querySelectorAll('input[type="radio"]')];
  const views = [...viewer.querySelectorAll('[data-tm-view]')];

  function selectView() {
    const selected = choices.find(choice => choice.checked);
    for (const view of views) view.hidden = view.id !== selected.value;
  }

  controls.addEventListener('change', selectView);
  selectView();
  viewer.classList.add('has-choices');
  controls.hidden = false;
}
