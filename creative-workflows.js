const roles = document.querySelector('[data-activity-roles]');
if (roles) {
  const selector = roles.querySelector('select');
  const panels = [...roles.querySelectorAll('[data-role]')];
  const updateRole = () => {
    for (const panel of panels) panel.hidden = panel.dataset.role !== selector.value;
  };
  selector.addEventListener('change', updateRole);
  updateRole();
  roles.querySelector('[data-role-control]').hidden = false;
}

const card = document.querySelector('[data-profile-preview]');
if (card) {
  const fields = [...card.querySelectorAll('input[type="checkbox"]')];
  const review = card.querySelector('button');
  const result = card.querySelector('.profile-result');
  const feedback = card.querySelector('[data-preview-status]');
  const values = card.querySelector('dl');
  let reviewed = false;

  function invalidatePreview() {
    review.disabled = !fields.some(field => field.checked);
    values.replaceChildren();
    if (review.disabled) {
      feedback.textContent = 'Select at least one field to review a profile.';
    } else {
      feedback.textContent = reviewed
        ? 'The selection changed. Review the new preview.'
        : 'Review the card to see the selected fields.';
    }
  }

  card.addEventListener('change', invalidatePreview);
  review.addEventListener('click', () => {
    const selected = fields.filter(field => field.checked);
    const entries = selected.flatMap(field => {
      const term = document.createElement('dt');
      const value = document.createElement('dd');
      term.textContent = field.dataset.field;
      value.textContent = field.value;
      return [term, value];
    });
    reviewed = true;
    values.replaceChildren(...entries);
    feedback.textContent = `Prepared preview with ${selected.length} ${selected.length === 1 ? 'field' : 'fields'}.`;
    result.scrollIntoView({block: 'nearest', behavior: 'instant'});
  });
  invalidatePreview();
  card.hidden = false;
}
