(function () {
  const cfg = window.SITE_CONFIG || {};

  // --- Toast ---
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  }

  // --- Theme Toggle ---
  function toggleTheme() {
    const html = document.documentElement;
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    showToast(next === 'dark' ? 'Dark mode' : 'Light mode');
  }

  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  // --- Copy Email ---
  document.querySelectorAll('.copy-email').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-email') || cfg.email;
      if (!email) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(() => showToast(`Copied ${email}`));
      } else {
        window.location.href = `mailto:${email}`;
      }
    });
  });

  // --- Reading Progress Bar ---
  const progressBar = document.getElementById('reading-progress');
  if (progressBar) {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // --- Blog Tag Filtering ---
  const tagFilter = document.getElementById('tag-filter');
  const postList = document.getElementById('post-list');
  if (tagFilter && postList) {
    const rows = Array.from(postList.querySelectorAll('.entry-row'));
    tagFilter.addEventListener('click', (e) => {
      const btn = e.target.closest('.tag-pill');
      if (!btn) return;
      const tag = btn.getAttribute('data-tag');
      tagFilter.querySelectorAll('.tag-pill').forEach((p) => p.classList.toggle('is-active', p === btn));
      rows.forEach((row) => {
        const tags = (row.getAttribute('data-tags') || '').split(',').filter(Boolean);
        row.style.display = tag === 'all' || tags.includes(tag) ? '' : 'none';
      });
    });
  }

  // --- Command Palette (⌘K / Ctrl+K) ---
  const backdrop = document.getElementById('cmdk-backdrop');
  const input = document.getElementById('cmdk-input');
  const resultsEl = document.getElementById('cmdk-results');
  const openBtn = document.getElementById('cmdk-open');

  let indexData = null;
  let renderedItems = [];
  let selectedIdx = 0;

  const quickActions = [
    {
      title: 'Download CV',
      sub: 'PDF',
      group: 'Actions',
      run: () => {
        const a = document.createElement('a');
        a.href = cfg.cvUrl || '/cv.pdf';
        a.download = '';
        a.click();
        closeCmdk();
      },
    },
    {
      title: 'Open LinkedIn',
      sub: 'External ↗',
      group: 'Actions',
      run: () => {
        if (cfg.linkedin) window.open(cfg.linkedin, '_blank', 'noopener,noreferrer');
        closeCmdk();
      },
    },
    {
      title: 'Copy Email Address',
      sub: cfg.email || '',
      group: 'Actions',
      run: () => {
        if (cfg.email && navigator.clipboard) {
          navigator.clipboard.writeText(cfg.email).then(() => showToast(`Copied ${cfg.email}`));
        }
        closeCmdk();
      },
    },
    {
      title: 'Toggle Light / Dark Theme',
      sub: 'Shortcut: T',
      group: 'Actions',
      run: () => {
        toggleTheme();
        closeCmdk();
      },
    },
  ];

  async function ensureIndex() {
    if (indexData !== null) return indexData;
    try {
      const res = await fetch(cfg.searchIndex || '/index.json');
      indexData = res.ok ? await res.json() : [];
    } catch {
      indexData = [];
    }
    return indexData;
  }

  function renderCmdk(query) {
    if (!resultsEl) return;
    const q = (query || '').trim().toLowerCase();
    const pages = (indexData || [])
      .filter((p) => {
        if (!q) return true;
        const hay = `${p.title} ${p.summary} ${p.company} ${(p.tags || []).join(' ')} ${p.section}`.toLowerCase();
        return hay.includes(q);
      })
      .map((p) => ({
        title: p.title,
        sub: p.section === 'internships' ? (p.company || 'Internship') : p.date,
        group: p.section === 'internships' ? 'Internships' : (p.section === 'projects' ? 'Projects' : 'Blog'),
        run: () => {
          window.location.href = p.url;
        },
      }));

    const actions = quickActions.filter((a) => !q || `${a.title} ${a.sub}`.toLowerCase().includes(q));
    const combined = [...pages, ...actions];
    renderedItems = combined;
    selectedIdx = 0;

    if (combined.length === 0) {
      resultsEl.innerHTML = '<div class="cmdk-empty">No matching results.</div>';
      return;
    }

    const groups = {};
    combined.forEach((item, idx) => {
      if (!groups[item.group]) groups[item.group] = [];
      groups[item.group].push({ ...item, _idx: idx });
    });

    resultsEl.innerHTML = Object.entries(groups)
      .map(([groupName, items]) => {
        const rows = items
          .map(
            (it) =>
              `<button type="button" class="cmdk-item${it._idx === 0 ? ' is-selected' : ''}" data-idx="${it._idx}">
                <span>${escapeHtml(it.title)}</span>
                <span class="cmdk-item-sub">${escapeHtml(it.sub)}</span>
              </button>`
          )
          .join('');
        return `<div class="cmdk-group-label">${escapeHtml(groupName)}</div>${rows}`;
      })
      .join('');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function updateSelection() {
    if (!resultsEl) return;
    resultsEl.querySelectorAll('.cmdk-item').forEach((el) => {
      const active = Number(el.getAttribute('data-idx')) === selectedIdx;
      el.classList.toggle('is-selected', active);
      if (active) el.scrollIntoView({ block: 'nearest' });
    });
  }

  async function openCmdk() {
    if (!backdrop) return;
    backdrop.hidden = false;
    input.value = '';
    await ensureIndex();
    renderCmdk('');
    input.focus();
  }

  function closeCmdk() {
    if (!backdrop) return;
    backdrop.hidden = true;
  }

  if (openBtn) openBtn.addEventListener('click', openCmdk);
  if (backdrop) {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeCmdk();
    });
  }
  if (input) {
    input.addEventListener('input', () => renderCmdk(input.value));
  }
  if (resultsEl) {
    resultsEl.addEventListener('click', (e) => {
      const item = e.target.closest('.cmdk-item');
      if (!item) return;
      const idx = Number(item.getAttribute('data-idx'));
      if (renderedItems[idx]) renderedItems[idx].run();
    });
  }

  // Global keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    const inInput = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (backdrop && !backdrop.hidden) closeCmdk();
      else openCmdk();
      return;
    }

    if (backdrop && !backdrop.hidden) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCmdk();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (renderedItems.length) {
          selectedIdx = (selectedIdx + 1) % renderedItems.length;
          updateSelection();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (renderedItems.length) {
          selectedIdx = (selectedIdx - 1 + renderedItems.length) % renderedItems.length;
          updateSelection();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (renderedItems[selectedIdx]) renderedItems[selectedIdx].run();
      }
      return;
    }

    if (!inInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (e.key.toLowerCase() === 't') {
        toggleTheme();
      } else if (e.key === '/') {
        e.preventDefault();
        openCmdk();
      }
    }
  });
})();
