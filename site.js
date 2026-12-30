'use strict';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmtTime = sec => {
  const s = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
};

/* Transparent floating navbar transitions to dark once scrolled past hero */
const siteHeader = document.querySelector('.page-index header');
const heroSection = document.querySelector('.page-index .hero');
if (siteHeader && heroSection) {
  const syncHeader = () => {
    const threshold = Math.max(40, heroSection.offsetHeight - siteHeader.offsetHeight - 20);
    siteHeader.classList.toggle('scrolled', window.scrollY > threshold);
  };
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });
  window.addEventListener('resize', syncHeader, { passive: true });
}

/* Mobile navigation */
const navToggle = document.getElementById('toggle');
const nav = document.getElementById('nav');
if (navToggle && nav) {
  const setNav = open => {
    nav.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    const label = navToggle.querySelector('.toggle-label');
    if (label) label.textContent = open ? 'Close' : 'Menu';
  };
  navToggle.addEventListener('click', () => setNav(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setNav(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setNav(false);
      navToggle.focus();
    }
  });
}

/* Full-bleed background hero video (LEO-60.mp4) */
const heroVideo = document.getElementById('heroVideo');
const heroFallback = document.getElementById('heroFallback');
const filmToggle = document.getElementById('filmToggle');

if (heroVideo) {
  const syncToggleLabel = () => {
    if (!filmToggle) return;
    const playing = !heroVideo.paused && !heroVideo.ended;
    filmToggle.setAttribute('aria-pressed', String(playing));
    filmToggle.setAttribute('aria-label', playing ? 'Pause background video' : 'Play background video');
    filmToggle.textContent = playing ? 'Pause' : 'Play';
  };

  heroVideo.addEventListener('play', syncToggleLabel);
  heroVideo.addEventListener('pause', syncToggleLabel);
  heroVideo.addEventListener('ended', syncToggleLabel);
  heroVideo.addEventListener('error', () => {
    heroVideo.hidden = true;
    if (heroFallback) heroFallback.hidden = false;
    if (filmToggle) filmToggle.hidden = true;
  });

  if (filmToggle) {
    filmToggle.addEventListener('click', () => {
      if (heroVideo.paused || heroVideo.ended) {
        if (heroVideo.ended) heroVideo.currentTime = 0;
        heroVideo.play().catch(() => {});
      } else {
        heroVideo.pause();
      }
    });
  }

  if (!reducedMotion) {
    heroVideo.play().catch(syncToggleLabel);
  } else {
    heroVideo.hidden = true;
    if (heroFallback) heroFallback.hidden = false;
    if (filmToggle) filmToggle.hidden = true;
  }
}

/* Fullscreen film dialog */
const dialog = document.getElementById('film');
const modalVideo = dialog ? dialog.querySelector('video') : null;
const after = document.getElementById('after');
const modalError = document.getElementById('error');
const openers = [document.getElementById('watch')].filter(Boolean);
const closeBtn = document.getElementById('closeFilm');
const replayBtn = document.getElementById('replay');
let lastOpener = null;

if (dialog && modalVideo) {
  const openFilm = trigger => {
    lastOpener = trigger || null;
    if (heroVideo && !heroVideo.paused) heroVideo.pause();
    if (after) after.hidden = true;
    if (modalError) modalError.hidden = true;
    dialog.showModal();
    if (heroVideo && Number.isFinite(heroVideo.currentTime) && trigger && trigger.id === 'filmExpand') {
      try { modalVideo.currentTime = heroVideo.currentTime; } catch {}
    } else {
      try { modalVideo.currentTime = 0; } catch {}
    }
    modalVideo.play().catch(() => {});
    if (closeBtn) closeBtn.focus();
  };

  const closeFilm = () => {
    modalVideo.pause();
    if (dialog.open) dialog.close();
  };

  openers.forEach(btn => btn.addEventListener('click', () => openFilm(btn)));
  if (closeBtn) closeBtn.addEventListener('click', closeFilm);
  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      if (after) after.hidden = true;
      modalVideo.currentTime = 0;
      modalVideo.play().catch(() => {});
    });
  }

  modalVideo.addEventListener('ended', () => {
    if (after) after.hidden = false;
  });
  modalVideo.addEventListener('error', () => {
    if (modalError) modalError.hidden = false;
  });

  dialog.addEventListener('close', () => {
    modalVideo.pause();
    if (lastOpener) lastOpener.focus();
  });
  dialog.addEventListener('click', e => {
    if (e.target === dialog) closeFilm();
  });
}

/* Open matching capability accordion from URL hash */
const openHashDetails = () => {
  if (!window.location.hash) return;
  const target = document.getElementById(window.location.hash.slice(1));
  if (target && target.tagName === 'DETAILS') {
    target.open = true;
  }
};
openHashDetails();
window.addEventListener('hashchange', openHashDetails);

/* Scroll reveal for approach steps and editorial blocks */
const revealItems = document.querySelectorAll('.step');
if (revealItems.length) {
  if (!reducedMotion && 'IntersectionObserver' in window) {
    revealItems.forEach(el => el.classList.add('reveal-pending'));
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          entry.target.classList.remove('reveal-pending');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16 });
    revealItems.forEach(el => io.observe(el));
  }
}

/* Contact draft form (local browser storage until backend endpoint is connected) */
const briefForm = document.getElementById('brief');
if (briefForm) {
  const storageKey = 'leo-contact-draft-v1';
  const out = briefForm.querySelector('output');
  const clearBtn = document.getElementById('clearDraft');
  const params = new URLSearchParams(window.location.search);
  const topicLabels = {
    evaluation: 'AI evaluation',
    workflows: 'Workflow design',
    training: 'Team training',
    governance: 'AI governance',
    beyond: 'Beyond Legal'
  };

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved) {
      if (saved.person) briefForm.person.value = saved.person;
      if (saved.email) briefForm.email.value = saved.email;
      if (saved.task) briefForm.task.value = saved.task;
      if (out) out.textContent = 'Loaded saved draft from this device.';
    }
  } catch {}

  const topic = params.get('topic');
  if (topic && topicLabels[topic] && !briefForm.task.value.trim()) {
    briefForm.task.value = 'Topic: ' + topicLabels[topic] + '\n\n';
  }

  briefForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!briefForm.reportValidity()) return;
    const draft = {
      person: briefForm.person.value.trim(),
      email: briefForm.email.value.trim(),
      task: briefForm.task.value.trim(),
      savedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(draft));
      if (out) out.textContent = 'Draft saved on this device. Nothing was sent.';
    } catch {
      if (out) out.textContent = 'Could not save to browser storage on this device.';
    }
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      briefForm.reset();
      try { localStorage.removeItem(storageKey); } catch {}
      if (out) out.textContent = 'Draft cleared.';
    });
  }
}

/* Interactive workflow test exercise */
const choices = document.getElementById('choices');
const result = document.getElementById('result');
const again = document.getElementById('again');
const question = document.getElementById('question');
const splitBtn = document.getElementById('split');
const mergeBtn = document.getElementById('merge');
const resetBtn = document.getElementById('reset');

if (choices && result && again && splitBtn && mergeBtn && resetBtn) {
  const showResult = (heading, detail, isCorrect) => {
    choices.hidden = true;
    again.hidden = false;
    result.hidden = false;
    result.className = isCorrect ? 'result-ok' : 'result-miss';
    result.replaceChildren();
    const strong = document.createElement('strong');
    strong.textContent = heading;
    const p = document.createElement('p');
    p.textContent = detail;
    result.append(strong, p);
    result.focus();
  };

  splitBtn.addEventListener('click', () => {
    showResult(
      'Good catch. Keep them separate.',
      'Matching subject lines do not make two requests identical. A. Rivera and M. Chen need separate access records, approvals and audit trails.',
      true
    );
  });

  mergeBtn.addEventListener('click', () => {
    showResult(
      'Risky merge.',
      'Combining both requests by subject line mixes two separate people into one ticket. One person can lose approval history or receive the wrong access.',
      false
    );
  });

  resetBtn.addEventListener('click', () => {
    result.hidden = true;
    result.textContent = '';
    again.hidden = true;
    choices.hidden = false;
    if (question) question.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    splitBtn.focus();
  });
}
