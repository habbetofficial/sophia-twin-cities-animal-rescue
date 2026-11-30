'use strict';

const STORAGE_KEY = 'tcar-touchstone4-interest';

const INTERESTS = Object.freeze({
  adopt: {
    title: 'Your next step: adopt',
    detail: 'Start with an adoption inquiry. The team can talk through your household and help arrange a meet-and-greet.',
    label: 'Ask about adoption'
  },
  foster: {
    title: 'Your next step: foster',
    detail: 'Tell the rescue when you could provide temporary care. The team can discuss household fit, supplies, and the expected time commitment.',
    label: 'Ask about fostering'
  },
  volunteer: {
    title: 'Your next step: volunteer',
    detail: 'Tell the rescue when you are available. Ask about transport, event support, or preparing supplies for foster homes.',
    label: 'Ask about volunteering'
  }
});

const FIELD_RULES = Object.freeze({
  'full-name': value => value.length < 2 ? 'Enter a name with at least two characters.' : '',
  email: (value, field) => {
    if (!value) return 'Enter your email address.';
    return field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
      ? 'Enter an email address like name@example.com.' : '';
  },
  'interest-type': value => isInterest(value) ? '' : 'Choose adoption, fostering, or volunteering.',
  availability: value => value.length < 4 ? 'Enter at least four characters, such as “Sat mornings.”' : '',
  experience: value => value ? '' : 'Choose the option that best describes your experience.',
  message: value => value.length > 500 ? 'Keep your message to 500 characters or fewer.' : ''
});

function isInterest(value) {
  return Object.prototype.hasOwnProperty.call(INTERESTS, value);
}

function loadInterest() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return isInterest(value) ? value : '';
  } catch {
    return '';
  }
}

function rememberInterest(value) {
  try {
    if (isInterest(value)) localStorage.setItem(STORAGE_KEY, value);
    else localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

function renderRecommendation(value, storageMessage = '') {
  const heading = document.querySelector('#recommendation-heading');
  const detail = document.querySelector('#recommendation-detail');
  const link = document.querySelector('#recommendation-link');
  const status = document.querySelector('#preference-status');
  const data = isInterest(value) ? INTERESTS[value] : null;
  heading.textContent = data?.title ?? 'Find the right next step';
  detail.textContent = data?.detail ?? 'Choose an interest to see guidance before opening the form.';
  link.textContent = data?.label ?? 'Open the interest form';
  status.textContent = storageMessage;
}

function setupSelector() {
  const selector = document.querySelector('#preferred-interest');
  if (!selector) return;
  const reset = document.querySelector('#clear-interest');
  const previous = loadInterest();
  selector.value = previous;
  renderRecommendation(previous, previous ? 'Your saved interest was restored.' : '');
  selector.addEventListener('change', () => {
    const choice = selector.value;
    const saved = rememberInterest(choice);
    renderRecommendation(choice, saved
      ? (choice ? 'Saved on this browser.' : 'Saved interest cleared.')
      : 'Browser storage is unavailable. Your choice was not saved.');
  });
  reset.addEventListener('click', () => {
    selector.value = '';
    const cleared = rememberInterest('');
    renderRecommendation('', cleared ? 'Saved interest cleared.' : 'Browser storage is unavailable.');
    selector.focus();
  });
}

function updateError(field, error) {
  document.getElementById(field.id + '-error').textContent = error;
  if (error) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
}

function validateField(field) {
  const error = FIELD_RULES[field.id](field.value.trim(), field);
  updateError(field, error);
  return !error;
}

function setupForm() {
  const form = document.querySelector('#rescue-interest-form');
  if (!form) return;
  const fields = Object.keys(FIELD_RULES).map(id => document.getElementById(id));
  const status = document.querySelector('#form-status');
  const storageStatus = document.querySelector('#stored-interest-status');
  const saved = loadInterest();
  const interest = document.querySelector('#interest-type');
  form.noValidate = true;
  if (saved && !interest.value) {
    interest.value = saved;
    storageStatus.textContent = 'Restored from this browser: ' + interest.selectedOptions[0].textContent + '.';
  }
  interest.addEventListener('change', () => { storageStatus.textContent = ''; });
  fields.forEach(field => {
    function checkEditedField() {
      status.textContent = '';
      if (field.hasAttribute('aria-invalid')) validateField(field);
    }
    field.addEventListener('input', checkEditedField);
    field.addEventListener('change', checkEditedField);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = fields.filter(field => !validateField(field));
    if (invalid.length) {
      status.textContent = 'Please correct the highlighted fields. Your entries have been kept.';
      invalid[0].focus();
      return;
    }
    status.textContent = 'Your form passed validation. This is a demonstration; nothing was sent.';
  });
}

setupSelector();
setupForm();
