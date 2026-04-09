'use strict';

const CHAPTERS = [
  'chapter-1', 'chapter-2', 'chapter-3',
  'chapter-4', 'chapter-5', 'chapter-6'
];
const PROGRESS_KEY = 'la4ai_progress';

function getProgress() {
  return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
}

function markComplete(chapterId) {
  const p = getProgress();
  p[chapterId] = true;
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  updateProgressUI();
  updateSidebarLinks();
}

function isComplete(chapterId) {
  return !!getProgress()[chapterId];
}

function getCompletedCount() {
  const p = getProgress();
  return CHAPTERS.filter(c => p[c]).length;
}

function updateProgressUI() {
  const total = CHAPTERS.length;
  const done  = getCompletedCount();
  const pct   = Math.round((done / total) * 100);

  document.querySelectorAll('.progress-bar-fill').forEach(el => {
    el.style.width = pct + '%';
  });
  document.querySelectorAll('.progress-text').forEach(el => {
    el.textContent = `${done} of ${total} chapters complete`;
  });
}

function updateSidebarLinks() {
  const p = getProgress();
  document.querySelectorAll('.sidebar-link[data-chapter]').forEach(link => {
    const id = link.dataset.chapter;
    if (p[id]) {
      link.classList.add('done');
    }
  });
  // Mark chapter cards on index
  document.querySelectorAll('.chapter-card[data-chapter]').forEach(card => {
    const id = card.dataset.chapter;
    if (p[id]) card.classList.add('completed');
  });
}

// Mark complete button
document.addEventListener('DOMContentLoaded', () => {
  updateProgressUI();
  updateSidebarLinks();

  // Mobile sidebar toggle
  const toggle = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('sidebar');
  if (toggle && sidebar) {
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
    // Close on outside click
    document.addEventListener('click', e => {
      if (sidebar.classList.contains('open') &&
          !sidebar.contains(e.target) && e.target !== toggle) {
        sidebar.classList.remove('open');
      }
    });
  }

  // Highlight active sidebar link
  const path = window.location.pathname.split('/').pop().replace('.html', '');
  document.querySelectorAll('.sidebar-link').forEach(link => {
    const href = link.getAttribute('href').replace('.html', '').replace('./', '');
    if (href === path || (path === '' && href === 'index')) {
      link.classList.add('active');
    }
  });

  // Mark complete button
  const btn = document.getElementById('mark-complete');
  if (btn) {
    const chapter = btn.dataset.chapter;
    if (isComplete(chapter)) {
      btn.textContent = '✓ Chapter Complete';
      btn.classList.add('done');
      btn.disabled = true;
    }
    btn.addEventListener('click', () => {
      markComplete(chapter);
      btn.textContent = '✓ Chapter Complete!';
      btn.classList.add('done');
      btn.disabled = true;
    });
  }
});

// Multiple choice helper
function initMCQ(containerId, correctIndex, explanation) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const options = container.querySelectorAll('.ex-option');
  const feedback = container.querySelector('.ex-feedback');
  options.forEach((opt, i) => {
    opt.addEventListener('click', () => {
      options.forEach(o => o.disabled = true);
      if (i === correctIndex) {
        opt.classList.add('correct');
        if (feedback) {
          feedback.textContent = '✓ Correct! ' + explanation;
          feedback.className = 'ex-feedback show correct';
        }
      } else {
        opt.classList.add('wrong');
        options[correctIndex].classList.add('correct');
        if (feedback) {
          feedback.textContent = '✗ Not quite. ' + explanation;
          feedback.className = 'ex-feedback show wrong';
        }
      }
    });
  });
}

// Numeric answer helper
function initNumericCheck(inputId, btnId, feedbackId, correct, explanation) {
  const input    = document.getElementById(inputId);
  const btn      = document.getElementById(btnId);
  const feedback = document.getElementById(feedbackId);
  if (!input || !btn) return;
  function check() {
    const val = parseFloat(input.value);
    if (Math.abs(val - correct) < 0.01) {
      input.classList.add('correct');
      input.classList.remove('wrong');
      if (feedback) {
        feedback.textContent = '✓ Correct! ' + explanation;
        feedback.className = 'ex-feedback show correct';
      }
    } else {
      input.classList.add('wrong');
      input.classList.remove('correct');
      if (feedback) {
        feedback.textContent = `✗ Not quite — the answer is ${correct}. ${explanation}`;
        feedback.className = 'ex-feedback show wrong';
      }
    }
  }
  btn.addEventListener('click', check);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
}
