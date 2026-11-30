const planner = document.querySelector('[data-planner]');

if (planner) {
  const raceTime = planner.elements.raceTime;
  const targets = document.querySelectorAll('[data-target]');
  const paces = document.querySelectorAll('[data-pace]');
  const sessionTarget = document.querySelector('[data-session-target]');

  raceTime.addEventListener('input', () => raceTime.setCustomValidity(''));
  planner.addEventListener('submit', (event) => {
    event.preventDefault();
    const [minutes, seconds] = raceTime.value.split(':').map(Number);
    const raceSeconds = 60 * minutes + seconds;
    if (!raceSeconds) {
      raceTime.setCustomValidity('Enter a race time greater than zero.');
      raceTime.reportValidity();
      return;
    }

    const baseDistance = planner.elements.distance.valueAsNumber;
    const hardSessions = Number(planner.elements.intensity.value);
    const multipliers = [1, 1.1, 1.15, 0.7];

    targets.forEach((target, index) => {
      const distance = Math.round(baseDistance * multipliers[index]);
      target.textContent = distance + ' km';
      target.parentElement.style.setProperty('--bar', distance / (baseDistance * 1.2) * 100 + '%');
    });

    sessionTarget.textContent = 'The builder aims for ' + hardSessions + ' hard AM ' +
      (hardSessions === 1 ? 'session and 1 hard PM session' : 'sessions and ' + hardSessions + ' hard PM sessions') + ' each week.';

    paces.forEach((pace) => {
      const secondsPerKilometre = Math.round(1000 / (800 / raceSeconds * Number(pace.dataset.pace)));
      const minutes = Math.floor(secondsPerKilometre / 60);
      const seconds = String(secondsPerKilometre % 60).padStart(2, '0');
      pace.textContent = minutes + ':' + seconds + '/km';
    });
  });
}

const dormRequest = document.querySelector('[data-dorm-request]');

if (dormRequest) {
  const required = dormRequest.querySelector('[data-required-check]');
  const submit = dormRequest.querySelector('[data-request-action="submit"]');
  const confirm = dormRequest.querySelector('[data-request-action="confirm"]');
  const approve = dormRequest.querySelector('[data-request-action="approve"]');
  const reset = dormRequest.querySelector('[data-request-action="reset"]');
  const status = dormRequest.querySelector('[data-request-status]');
  let stage = 'draft';
  let confirmed = false;

  function updateRequest() {
    const pending = stage === 'pending';
    submit.disabled = stage !== 'draft';
    required.disabled = stage === 'approved';
    confirm.disabled = !pending || !required.checked || confirmed;
    approve.disabled = !pending || (required.checked && !confirmed);

    if (stage === 'draft') {
      status.textContent = 'Draft in the resident view. Staff have no request to approve yet.';
    } else if (stage === 'approved') {
      status.textContent = 'Approved by staff. The resident can see the decision in their request history.';
    } else if (required.checked && !confirmed) {
      status.textContent = 'Pending in the staff queue. Record guardian confirmation before approving.';
    } else {
      status.textContent = 'Pending staff approval. The resident still sees the request as pending.';
    }
  }

  required.addEventListener('change', updateRequest);

  submit.addEventListener('click', () => {
    stage = 'pending';
    updateRequest();
    (confirm.disabled ? approve : confirm).focus();
  });

  confirm.addEventListener('click', () => {
    confirmed = true;
    updateRequest();
    approve.focus();
  });

  approve.addEventListener('click', () => {
    stage = 'approved';
    updateRequest();
    reset.focus();
  });

  reset.addEventListener('click', () => {
    stage = 'draft';
    confirmed = false;
    required.checked = true;
    updateRequest();
    submit.focus();
  });
}

const browserLayouts = document.querySelector('[data-browser-layouts]');

if (browserLayouts) {
  const layouts = browserLayouts.querySelectorAll('[data-layout]');
  browserLayouts.addEventListener('change', (event) => {
    for (const layout of layouts) {
      layout.hidden = layout.dataset.layout !== event.target.value;
    }
  });
}

const coordinateWorkflow = document.querySelector('[data-coordinate-workflow]');

if (coordinateWorkflow) {
  const form = coordinateWorkflow.querySelector('form');
  const feedback = coordinateWorkflow.querySelector('[data-coordinate-feedback]');
  const response = coordinateWorkflow.querySelector('.coordinate-response');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const time = form.elements.time.valueAsNumber;
    const distance = form.elements.distance.valueAsNumber;
    const timeMatches = time === 2;
    const distanceMatches = distance === 10;
    response.style.setProperty('--point-x', time / 6 * 100 + '%');
    response.style.setProperty('--point-y', distance / 50 * 100 + '%');
    response.hidden = false;

    const point = '(' + time + ' s, ' + distance + ' m). ';
    if (timeMatches && distanceMatches) {
      feedback.textContent = 'Correct. ' + point + 'At 5 metres per second, the cart travels 10 metres in 2 seconds.';
    } else if (timeMatches) {
      feedback.textContent = 'Try again. ' + point + 'The time is correct. Multiply the speed by 2 seconds to get 10 metres.';
    } else if (distanceMatches) {
      feedback.textContent = 'Try again. ' + point + 'The distance is correct. Use the requested time, 2 seconds, on the horizontal axis.';
    } else {
      feedback.textContent = 'Try again. ' + point + 'Use the requested time, 2 seconds, and scale the given distance to get 10 metres.';
    }
  });
}

const gradeWorkflow = document.querySelector('[data-grade-workflow]');

if (gradeWorkflow) {
  const form = gradeWorkflow.querySelector('form');
  const finalize = gradeWorkflow.querySelector('[data-finalize]');
  const reset = gradeWorkflow.querySelector('[data-grade-reset]');
  const total = gradeWorkflow.querySelector('[data-grade-total]');
  const status = gradeWorkflow.querySelector('[data-grade-status]');
  let savedReview;

  form.addEventListener('input', () => {
    form.elements.transcription.setCustomValidity('');
    if (savedReview) {
      finalize.disabled = true;
      status.textContent = 'Unsaved changes. Save the review before finalizing.';
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const transcription = form.elements.transcription.value.trim();
    if (!transcription) {
      form.elements.transcription.setCustomValidity('Enter the answer as seen on the scan.');
      form.elements.transcription.reportValidity();
      return;
    }

    savedReview = {
      transcription,
      points: Number(form.elements.points.value),
      reason: form.elements.reason.value,
    };
    total.textContent = (18 + savedReview.points) + ' of 20';
    status.textContent = 'Review saved. Recorded answer: ' + savedReview.transcription + '. ' +
      savedReview.points + ' of 2 points, with reason “' + savedReview.reason + '.”';
    finalize.disabled = false;
  });

  finalize.addEventListener('click', () => {
    status.textContent = 'Finalized sample. The report uses ' + savedReview.transcription + ' and the reviewed total of ' + total.textContent + '.';
    finalize.disabled = true;
    for (const control of form.elements) control.disabled = true;
    reset.focus();
  });

  reset.addEventListener('click', () => {
    savedReview = undefined;
    form.reset();
    form.elements.transcription.setCustomValidity('');
    for (const control of form.elements) control.disabled = false;
    finalize.disabled = true;
    total.textContent = '18 of 20';
    status.textContent = 'Pending teacher review.';
    form.elements.transcription.focus();
  });
}
