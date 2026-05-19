/* main.js — RecipeNest ICT203 */

/* ============================================
   GOLDEN RULE 1: STRIVE FOR CONSISTENCY
   - Consistent nav active state on all pages
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {

  // Hamburger menu toggle (mobile nav)
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', navLinks.classList.contains('open'));
    });
  }

  // ============================================
  // RECIPES PAGE — Filter & Sort
  // GOLDEN RULE 8: REDUCE SHORT-TERM MEMORY LOAD
  // (filters visible persistently in sidebar)
  // ============================================
  initRecipeFilters();

  // ============================================
  // RECIPE DETAIL PAGE — Step-by-step navigation
  // ============================================
  initStepNav();

  // ============================================
  // CONTACT PAGE — Form validation
  // GOLDEN RULE 5: OFFER ERROR PREVENTION
  // ============================================
  initContactForm();
});

/* ===============================================
   RECIPE FILTERS
   =============================================== */
function initRecipeFilters() {
  const grid        = document.getElementById('recipeGrid');
  const noResults   = document.getElementById('noResults');
  const resultCount = document.getElementById('resultCount');
  const filterInput = document.getElementById('filterInput');
  const sortSelect  = document.getElementById('sortSelect');
  const clearBtns   = [document.getElementById('clearFilters'), document.getElementById('clearFilters2')];

  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.recipe-card'));

  /* Apply URL params on load (e.g. ?cuisine=Italian) */
  const params = new URLSearchParams(window.location.search);
  if (params.get('cuisine')) {
    const box = document.querySelector(`.cuisine-filter[value="${params.get('cuisine')}"]`);
    if (box) box.checked = true;
  }
  if (params.get('q') && filterInput) filterInput.value = params.get('q');

  function applyFilters() {
    const query      = (filterInput ? filterInput.value : '').toLowerCase().trim();
    const checkedCuisines = Array.from(document.querySelectorAll('.cuisine-filter:checked')).map(c => c.value);
    const diffEl    = document.querySelector('.diff-filter:checked');
    const timeEl    = document.querySelector('.time-filter:checked');
    const diff      = diffEl  ? diffEl.value  : '';
    const maxTime   = timeEl  ? +timeEl.value : 0;

    let visible = 0;
    cards.forEach(card => {
      const title    = card.querySelector('h3').textContent.toLowerCase();
      const desc     = card.querySelector('p').textContent.toLowerCase();
      const cardCuis = card.dataset.cuisine || '';
      const cardDiff = card.dataset.diff    || '';
      const cardTime = +card.dataset.time   || 999;

      const matchQ    = !query || title.includes(query) || desc.includes(query);
      const matchCuis = checkedCuisines.length === 0 || checkedCuisines.includes(cardCuis);
      const matchDiff = !diff || cardDiff === diff;
      const matchTime = !maxTime || cardTime <= maxTime;
      const show      = matchQ && matchCuis && matchDiff && matchTime;

      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    if (resultCount) resultCount.textContent = `Showing ${visible} recipe${visible !== 1 ? 's' : ''}`;
    if (noResults)   noResults.style.display = visible === 0 ? 'block' : 'none';
  }

  function sortCards() {
    if (!sortSelect) return;
    const val = sortSelect.value;
    const sorted = [...cards].sort((a, b) => {
      if (val === 'time-asc')  return (+a.dataset.time   || 0) - (+b.dataset.time   || 0);
      if (val === 'rating')    return (+b.dataset.rating || 0) - (+a.dataset.rating || 0);
      return 0; // featured (original order)
    });
    sorted.forEach(c => grid.appendChild(c));
    applyFilters();
  }

  function clearAll() {
    if (filterInput) filterInput.value = '';
    document.querySelectorAll('.cuisine-filter').forEach(c => c.checked = false);
    const allDiff = document.querySelector('.diff-filter[value=""]');
    const allTime = document.querySelector('.time-filter[value=""]');
    if (allDiff) allDiff.checked = true;
    if (allTime) allTime.checked = true;
    if (sortSelect) sortSelect.value = 'default';
    applyFilters();
  }

  document.querySelectorAll('.cuisine-filter, .diff-filter, .time-filter').forEach(el => {
    el.addEventListener('change', applyFilters);
  });
  if (filterInput) filterInput.addEventListener('input', applyFilters);
  if (sortSelect)  sortSelect.addEventListener('change', sortCards);
  clearBtns.forEach(btn => btn && btn.addEventListener('click', clearAll));

  applyFilters(); // run on load
}

/* ===============================================
   STEP-BY-STEP NAVIGATION
   GOLDEN RULE 4: DESIGN DIALOGUES TO YIELD CLOSURE
   GOLDEN RULE 6: PERMIT EASY REVERSAL OF ACTIONS
   =============================================== */
let currentStepIdx = -1; // -1 = none active yet
let totalSteps = 0;

function initStepNav() {
  const steps   = document.querySelectorAll('.step-item');
  const prevBtn = document.getElementById('prevStep');
  const nextBtn = document.getElementById('nextStep');
  const doneBtn = document.getElementById('doneBtn');
  const fill    = document.getElementById('progressFill');
  const counter = document.getElementById('currentStep');

  if (!steps.length || !prevBtn || !nextBtn) return;
  totalSteps = steps.length;
}

window.changeStep = function(dir) {
  const steps   = document.querySelectorAll('.step-item');
  const prevBtn = document.getElementById('prevStep');
  const nextBtn = document.getElementById('nextStep');
  const doneBtn = document.getElementById('doneBtn');
  const fill    = document.getElementById('progressFill');
  const counter = document.getElementById('currentStep');

  if (!steps.length) return;
  totalSteps = steps.length;

  // Remove all active/done classes
  if (currentStepIdx >= 0) {
    steps[currentStepIdx].classList.remove('active');
    if (dir === 1) steps[currentStepIdx].classList.add('done');
    else           steps[currentStepIdx].classList.remove('done');
  }

  currentStepIdx = Math.max(0, Math.min(totalSteps - 1, currentStepIdx + dir));
  steps[currentStepIdx].classList.add('active');
  steps[currentStepIdx].classList.remove('done');
  steps[currentStepIdx].scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  // Update progress
  const pct = ((currentStepIdx + 1) / totalSteps) * 100;
  if (fill)    fill.style.width = pct + '%';
  if (counter) counter.textContent = currentStepIdx + 1;

  // Update button states (Golden Rule 2: shortcuts / Golden Rule 7: internal locus of control)
  if (prevBtn) prevBtn.disabled = currentStepIdx === 0;

  const isLast = currentStepIdx === totalSteps - 1;
  if (nextBtn) nextBtn.style.display = isLast ? 'none' : '';
  if (doneBtn) doneBtn.style.display = isLast ? 'inline-flex' : 'none';

  // Golden Rule 4: closure — when last step done, show completion toast
  if (doneBtn && isLast) {
    doneBtn.onclick = () => {
      showToast('🎉 Recipe complete! Enjoy your meal.', 'success');
      steps.forEach(s => s.classList.add('done'));
      steps[currentStepIdx].classList.remove('active');
    };
  }
};

/* ===============================================
   SAVE RECIPE BUTTON
   GOLDEN RULE 3: OFFER INFORMATIVE FEEDBACK
   GOLDEN RULE 6: PERMIT EASY REVERSAL (unsave)
   =============================================== */
window.toggleSave = function(btn) {
  const saved = btn.getAttribute('aria-pressed') === 'true';
  if (saved) {
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = '🤍 Save Recipe';
    showToast('Recipe removed from your saved list.', 'info');
  } else {
    btn.setAttribute('aria-pressed', 'true');
    btn.innerHTML = '❤️ Saved!';
    showToast('Recipe saved! You can print or revisit anytime.', 'success');
  }
};

window.shareRecipe = function() {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(window.location.href).then(() => {
      showToast('📋 Link copied to clipboard!', 'success');
    });
  } else {
    showToast('Share this URL: ' + window.location.href, 'info');
  }
};

function showToast(msg, type) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className   = `toast show ${type}`;
  setTimeout(() => { toast.classList.remove('show'); }, 4000);
}

/* ===============================================
   CONTACT FORM VALIDATION
   GOLDEN RULE 5: ERROR PREVENTION & HANDLING
   GOLDEN RULE 3: INFORMATIVE FEEDBACK
   =============================================== */
function initContactForm() {
  const form      = document.getElementById('contactForm');
  const msgArea   = document.getElementById('message');
  const charCount = document.getElementById('charCount');
  const submitBtn = document.getElementById('submitBtn');
  const resetBtn  = document.getElementById('resetBtn');
  const successEl = document.getElementById('formSuccess');

  if (!form) return;

  /* Char counter for textarea */
  if (msgArea && charCount) {
    msgArea.addEventListener('input', () => {
      const len = msgArea.value.length;
      charCount.textContent = len;
      if (len > 500) {
        msgArea.value = msgArea.value.slice(0, 500);
        charCount.textContent = '500';
      }
    });
  }

  /* Inline validation on blur — error prevention */
  const fields = ['firstName','lastName','email','subject','message'];
  fields.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('blur', () => validateField(id));
  });

  /* Form submit */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    fields.forEach(id => { if (!validateField(id)) valid = false; });

    if (valid) {
      /* Golden Rule 4: closure — clear form, show success */
      form.style.display = 'none';
      if (successEl) successEl.style.display = 'flex';
    } else {
      /* Focus first error */
      const firstErr = form.querySelector('.error');
      if (firstErr) firstErr.focus();
    }
  });

  /* Reset button — Golden Rule 6: reversal */
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      fields.forEach(id => {
        clearFieldError(id);
      });
    });
  }
}

function validateField(id) {
  const el  = document.getElementById(id);
  const err = document.getElementById(id + 'Err');
  if (!el || !err) return true;

  let msg = '';
  const val = el.value.trim();

  if (!val) {
    msg = 'This field is required.';
  } else if (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    msg = 'Please enter a valid email address.';
  } else if (id === 'message' && val.length < 20) {
    msg = 'Please write at least 20 characters.';
  }

  if (msg) {
    el.classList.add('error');
    err.textContent = msg;
    return false;
  } else {
    el.classList.remove('error');
    err.textContent = '';
    return true;
  }
}

function clearFieldError(id) {
  const el  = document.getElementById(id);
  const err = document.getElementById(id + 'Err');
  if (el)  el.classList.remove('error');
  if (err) err.textContent = '';
}
