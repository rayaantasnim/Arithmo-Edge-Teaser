import { renderMathInto } from '../katexHelper.js';

const CONTEST_SCHEDULE = {
  'bdmo-primary-2026': {
    name: 'BdMO Warm-Up Contest : Primary Category',
    schedule: 'Dec 21, 2026 · 60 Mins',
    category: 'Grades 3–5 · 8 Problems',
  },
  'bdmo-junior-2026': {
    name: 'BdMO Warm-Up Contest : Junior Category',
    schedule: 'Dec 21, 2026 · 75 Mins',
    category: 'Grades 6–8 · 8 Problems',
  },
  'bdmo-secondary-2026': {
    name: 'BdMO Warm-Up Contest : Secondary & HS Categories',
    schedule: 'Dec 22, 2026 · 100m (Sec) / 120m (HS)',
    category: 'Grades 9–12 · 6 Problems Each',
  },
};

const SHUFFLED_PROBLEMS_BY_HANDLE = {
  '@euler_2026': [
    {
      slot: 'P1',
      hiddenCode: '[CODE HIDDEN]',
      domain: 'Number Theory',
      pts: 100,
      latex: '\\text{Find } x \\in \\mathbb{Z}^+ : \\; x^3 \\equiv 4 \\pmod{11}',
      expected: '5',
    },
    {
      slot: 'P2',
      hiddenCode: '[CODE HIDDEN]',
      domain: 'Combinatorics',
      pts: 150,
      latex: '\\sum_{k=0}^{6} \\binom{6}{k} 2^k = \\;?',
      expected: '729',
    },
    {
      slot: 'P3',
      hiddenCode: '[CODE HIDDEN]',
      domain: 'Algebra',
      pts: 200,
      latex: 'a+b=10,\\; ab=21 \\implies a^3+b^3 = \\;?',
      expected: '370',
    },
  ],
  '@gauss_bd': [
    {
      slot: 'P1',
      hiddenCode: '[CODE HIDDEN]',
      domain: 'Algebra',
      pts: 200,
      latex: 'a+b=10,\\; ab=21 \\implies a^3+b^3 = \\;?',
      expected: '370',
    },
    {
      slot: 'P2',
      hiddenCode: '[CODE HIDDEN]',
      domain: 'Number Theory',
      pts: 100,
      latex: '\\text{Find } x \\in \\mathbb{Z}^+ : \\; x^3 \\equiv 4 \\pmod{11}',
      expected: '5',
    },
    {
      slot: 'P3',
      hiddenCode: '[CODE HIDDEN]',
      domain: 'Combinatorics',
      pts: 150,
      latex: '\\sum_{k=0}^{6} \\binom{6}{k} 2^k = \\;?',
      expected: '729',
    },
  ],
};

const TAB_ACCENTS = {
  'portal-00': ['border-cyan-400/70', 'bg-cyan-400/12', 'shadow-[0_12px_36px_-12px_rgba(0,240,255,0.3)]'],
  'portal-06': ['border-cyan-400/70', 'bg-cyan-400/12', 'shadow-[0_12px_36px_-12px_rgba(0,240,255,0.3)]'],
  'portal-07': ['border-[#8B5CF6]/70', 'bg-[#8B5CF6]/12', 'shadow-[0_12px_36px_-12px_rgba(139,92,246,0.3)]'],
  'portal-10': ['border-[#F59E0B]/70', 'bg-[#F59E0B]/12', 'shadow-[0_12px_36px_-12px_rgba(245,158,11,0.3)]'],
};

const ALL_ACCENT_CLASSES = [
  'border-cyan-400/70',
  'bg-cyan-400/12',
  'shadow-[0_12px_36px_-12px_rgba(0,240,255,0.3)]',
  'border-[#8B5CF6]/70',
  'bg-[#8B5CF6]/12',
  'shadow-[0_12px_36px_-12px_rgba(139,92,246,0.3)]',
  'border-[#F59E0B]/70',
  'bg-[#F59E0B]/12',
  'shadow-[0_12px_36px_-12px_rgba(245,158,11,0.3)]',
];

function initPortalTabs() {
  const tabBtns = document.querySelectorAll('[data-portal-tab]');
  const panels = document.querySelectorAll('[data-portal-panel]');
  if (tabBtns.length === 0 || panels.length === 0) return;

  function activatePortal(portalId) {
    tabBtns.forEach((btn) => {
      const id = btn.getAttribute('data-portal-tab');
      const active = id === portalId;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.remove(...ALL_ACCENT_CLASSES);
      if (active && TAB_ACCENTS[id]) {
        btn.classList.add(...TAB_ACCENTS[id]);
      }
    });

    panels.forEach((panel) => {
      const match = panel.getAttribute('data-portal-panel') === portalId;
      panel.classList.toggle('hidden', !match);
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-portal-tab');
      activatePortal(id);
      if (id && window.location.hash !== `#${id}`) {
        window.history.replaceState?.(null, '', `#${id}`);
      }
    });
  });

  function syncFromLocation(shouldScroll = false) {
    const params = new URLSearchParams(window.location.search);
    const queryPortal = params.get('portal');
    const hashPortal = window.location.hash ? window.location.hash.replace(/^#/, '') : '';
    const target = queryPortal || hashPortal;
    if (target && TAB_ACCENTS[target]) {
      activatePortal(target);
      if (shouldScroll) {
        const panelEl = document.getElementById(target);
        if (panelEl) {
          window.requestAnimationFrame(() => {
            panelEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }
      }
    }
  }

  syncFromLocation(true);
  window.addEventListener('hashchange', () => syncFromLocation(true));
}

function initPortal00() {
  const authBtns = document.querySelectorAll('[data-auth-stage]');
  const authPanels = document.querySelectorAll('[data-auth-panel]');
  authBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const stage = btn.getAttribute('data-auth-stage');
      authBtns.forEach((b) => {
        const active = b.getAttribute('data-auth-stage') === stage;
        b.className = `ae-tab-3d min-h-[36px] rounded-lg px-3 py-1.5 font-mono text-xs font-semibold cursor-pointer ${
          active ? 'bg-[#00F0FF] text-[#03050C]' : 'text-slate-300 hover:text-white'
        }`;
      });
      authPanels.forEach((p) => {
        p.classList.toggle('hidden', p.getAttribute('data-auth-panel') !== stage);
      });
    });
  });

  const coreBtns = document.querySelectorAll('[data-core-nav]');
  const corePanels = document.querySelectorAll('[data-core-panel]');
  coreBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-core-nav');
      coreBtns.forEach((b) => {
        const active = b.getAttribute('data-core-nav') === tab;
        b.className = `ae-tab-3d min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
          active ? 'bg-[#00F0FF] text-[#03050C] font-semibold' : 'text-slate-300 hover:bg-white/10 hover:text-white'
        }`;
      });
      corePanels.forEach((p) => {
        p.classList.toggle('hidden', p.getAttribute('data-core-panel') !== tab);
      });
    });
  });

  const issueForm = document.getElementById('core-issue-form');
  const issueInput = issueForm?.querySelector('input');
  const issueStatus = document.getElementById('core-issue-status');
  issueForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const summary = (issueInput ? issueInput.value : '').trim();
    if (!issueStatus) return;
    if (!summary) {
      issueStatus.textContent = 'Please describe the issue or glitch before submitting.';
      issueStatus.className = 'mt-3 font-mono text-xs text-[#F59E0B]';
      return;
    }
    if (issueInput) issueInput.value = '';
    issueStatus.textContent = 'Ticket #AE-1042 logged to Core engineering queue.';
    issueStatus.className = 'mt-3 font-mono text-xs text-[#00F0FF]';
  });
}

function initPortal06() {
  const contestBtns = document.querySelectorAll('[data-contest-pick]');
  const arenaHeaderContest = document.getElementById('arena-selected-contest-name');
  const contractContestTitle = document.getElementById('contract-contest-title');
  const contractContestMeta = document.getElementById('contract-contest-meta');
  const contractEligibility = document.getElementById('contract-eligibility-meta');

  contestBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-contest-pick');
      const c = CONTEST_SCHEDULE[id];
      if (!c) return;

      contestBtns.forEach((b) => {
        const active = b.getAttribute('data-contest-pick') === id;
        b.classList.toggle('border-cyan-400/60', active);
        b.classList.toggle('bg-cyan-400/10', active);
        b.classList.toggle('shadow-[0_12px_36px_-10px_rgba(0,240,255,0.22)]', active);
        b.classList.toggle('border-white/10', !active);
        b.classList.toggle('bg-[#03050C]/75', !active);
      });

      if (arenaHeaderContest) arenaHeaderContest.textContent = `Interactive Preview · ${c.name}`;
      if (contractContestTitle) contractContestTitle.textContent = c.name;
      if (contractContestMeta) contractContestMeta.textContent = `${c.schedule} · ${c.category}`;
      if (contractEligibility) {
        contractEligibility.textContent = `Verified Core Identity · Eligible for ${c.category}`;
      }
    });
  });

  const modeBtns = document.querySelectorAll('[data-arena-mode]');
  const modePanels = document.querySelectorAll('[data-arena-panel]');
  const enterArenaBtn = document.getElementById('enter-live-arena-btn');

  function setArenaMode(mode) {
    modeBtns.forEach((b) => {
      const m = b.getAttribute('data-arena-mode');
      const active = m === mode;
      let cls = 'ae-tab-3d min-h-[38px] rounded-lg px-3 py-1.5 font-mono text-xs font-semibold cursor-pointer whitespace-nowrap ';
      if (active) {
        cls += m === 'hacking' ? 'bg-[#8B5CF6] text-white' : 'bg-[#00F0FF] text-[#03050C]';
      } else {
        cls += 'text-slate-300 hover:text-white';
      }
      b.className = cls;
    });
    modePanels.forEach((p) => {
      p.classList.toggle('hidden', p.getAttribute('data-arena-panel') !== mode);
    });
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => setArenaMode(btn.getAttribute('data-arena-mode')));
  });
  enterArenaBtn?.addEventListener('click', () => setArenaMode('arena'));

  // Left arena tabs
  const leftBtns = document.querySelectorAll('[data-left-tab]');
  const leftPanels = document.querySelectorAll('[data-left-panel]');
  leftBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-left-tab');
      leftBtns.forEach((b) => {
        const active = b.getAttribute('data-left-tab') === t;
        b.className = `ae-tab-3d min-h-[34px] px-2.5 py-1 rounded-lg capitalize cursor-pointer ${
          active ? 'bg-[#00F0FF] text-[#03050C] font-semibold' : 'text-slate-400 hover:text-white'
        }`;
      });
      leftPanels.forEach((p) => {
        p.classList.toggle('hidden', p.getAttribute('data-left-panel') !== t);
      });
    });
  });

  // Shuffled problem switching
  let arenaHandle = '@euler_2026';
  let arenaProblemIdx = 0;
  const arenaProgress = new Map();

  function getProgress(handle, slot) {
    const key = `${handle}:${slot}`;
    if (!arenaProgress.has(key)) {
      arenaProgress.set(key, { attempts: 0, solved: false });
    }
    return arenaProgress.get(key);
  }

  const handleBtns = document.querySelectorAll('[data-shuffle-handle]');
  const probBtns = document.querySelectorAll('[data-arena-prob]');
  const katexBox = document.getElementById('arena-katex-box');
  const probSlotLabel = document.getElementById('arena-prob-slot-label');
  const probMetaLabel = document.getElementById('arena-prob-meta-label');
  const answerInput = document.getElementById('arena-answer-input');
  const submitMsgEl = document.getElementById('arena-submit-msg');
  const standingsHandleEl = document.getElementById('arena-standings-handle');
  const arenaForm = document.getElementById('arena-submit-form');
  const arenaSubmitBtn = arenaForm?.querySelector('button[type="submit"]');

  function setArenaFeedback(kind, message) {
    if (!submitMsgEl) return;
    if (!kind) {
      submitMsgEl.classList.add('hidden');
      submitMsgEl.textContent = '';
      return;
    }
    submitMsgEl.textContent = message;
    submitMsgEl.className =
      kind === 'success'
        ? 'rounded-xl border border-cyan-400/40 bg-cyan-400/10 p-3.5 font-mono text-xs text-[#00F0FF]'
        : 'rounded-xl border border-[#F59E0B]/45 bg-[#F59E0B]/10 p-3.5 font-mono text-xs text-[#F59E0B]';
  }

  function syncArenaProblem() {
    const set = SHUFFLED_PROBLEMS_BY_HANDLE[arenaHandle] || SHUFFLED_PROBLEMS_BY_HANDLE['@euler_2026'];
    const prob = set[arenaProblemIdx] || set[0];
    const progress = getProgress(arenaHandle, prob.slot);

    probBtns.forEach((btn, idx) => {
      const p = set[idx];
      if (!p) return;
      const pState = getProgress(arenaHandle, p.slot);
      const active = idx === arenaProblemIdx;
      btn.className = `ae-tab-3d w-full text-left rounded-xl border p-3.5 text-xs cursor-pointer transition-all ${
        active
          ? 'border-cyan-400/60 bg-cyan-400/10 text-white'
          : 'border-white/10 bg-slate-950/70 text-slate-300 hover:border-white/25'
      }`;
      const titleSpan = btn.querySelector('[data-prob-slot]');
      const domainDiv = btn.querySelector('[data-prob-domain]');
      if (titleSpan) titleSpan.textContent = `${p.slot} · ${p.pts} pts${pState.solved ? ' ✓' : ''}`;
      if (domainDiv) domainDiv.textContent = p.domain;
    });

    if (probSlotLabel) probSlotLabel.textContent = `${prob.slot} · ${prob.domain}`;
    if (probMetaLabel) {
      probMetaLabel.textContent = `Code: ${prob.hiddenCode} · Attempts: ${progress.attempts}/3${progress.solved ? ' · Accepted' : ''}`;
    }
    const locked = progress.solved || progress.attempts >= 3;
    if (answerInput) {
      answerInput.value = '';
      answerInput.disabled = locked;
      answerInput.placeholder = progress.solved
        ? `Accepted (${prob.expected})`
        : progress.attempts >= 3
        ? 'Max attempts (3/3) reached'
        : `Integer answer (e.g. ${prob.expected})`;
    }
    if (arenaSubmitBtn) {
      arenaSubmitBtn.disabled = locked;
      arenaSubmitBtn.classList.toggle('opacity-50', locked);
      arenaSubmitBtn.classList.toggle('cursor-not-allowed', locked);
    }
    if (progress.solved) {
      setArenaFeedback('success', `Accepted (+${prob.pts} pts) for ${arenaHandle}.`);
    } else if (progress.attempts >= 3) {
      setArenaFeedback('error', `Submission limit (3/3) reached for ${prob.slot} under ${arenaHandle}.`);
    } else {
      setArenaFeedback(null, '');
    }
    if (standingsHandleEl) standingsHandleEl.textContent = arenaHandle;
    if (katexBox) renderMathInto(katexBox, prob.latex, true);
  }

  handleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      arenaHandle = btn.getAttribute('data-shuffle-handle');
      arenaProblemIdx = 0;
      handleBtns.forEach((b) => {
        const active = b.getAttribute('data-shuffle-handle') === arenaHandle;
        b.className = `ae-tab-3d min-h-[34px] rounded-lg px-2.5 py-1 cursor-pointer ${
          active ? 'bg-cyan-400/20 text-[#00F0FF]' : 'text-slate-400 hover:text-white'
        }`;
      });
      syncArenaProblem();
    });
  });

  probBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      arenaProblemIdx = Number(btn.getAttribute('data-arena-prob'));
      syncArenaProblem();
    });
  });

  arenaForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = (answerInput ? answerInput.value : '').trim();
    if (!val) return;
    const set = SHUFFLED_PROBLEMS_BY_HANDLE[arenaHandle] || SHUFFLED_PROBLEMS_BY_HANDLE['@euler_2026'];
    const prob = set[arenaProblemIdx] || set[0];
    const progress = getProgress(arenaHandle, prob.slot);
    if (progress.solved || progress.attempts >= 3) return;

    progress.attempts = Math.min(3, progress.attempts + 1);
    if (val === prob.expected) {
      progress.solved = true;
      syncArenaProblem();
      setArenaFeedback('success', `Accepted (+${prob.pts} pts) for ${arenaHandle}.`);
    } else {
      syncArenaProblem();
      if (progress.attempts >= 3) {
        setArenaFeedback('error', `Wrong Answer on ${prob.slot}. Max attempts (3/3) reached.`);
      } else {
        setArenaFeedback('error', `Wrong Answer on ${prob.slot}. Unsolved attempt penalty applied.`);
      }
    }
  });

  // 2-Minute Upload Grace Timer
  let graceSeconds = 120;
  let graceTimerId = null;
  const graceBtn = document.getElementById('toggle-grace-demo');
  const graceReadout = document.getElementById('grace-clock-readout');

  graceBtn?.addEventListener('click', () => {
    if (graceTimerId !== null) {
      window.clearInterval(graceTimerId);
      graceTimerId = null;
      graceBtn.textContent = 'Simulate 2m Grace';
      if (graceReadout) {
        graceReadout.classList.remove('text-[#F59E0B]');
        graceReadout.classList.add('text-white');
      }
      return;
    }
    graceBtn.textContent = 'Pause Grace';
    graceTimerId = window.setInterval(() => {
      graceSeconds = graceSeconds <= 0 ? 120 : graceSeconds - 1;
      if (graceReadout) {
        const mins = String(Math.floor(graceSeconds / 60)).padStart(2, '0');
        const secs = String(graceSeconds % 60).padStart(2, '0');
        graceReadout.textContent = `${mins}:${secs} (${graceSeconds}s)`;
        graceReadout.classList.add('text-[#F59E0B]');
        graceReadout.classList.remove('text-white');
      }
    }, 1000);
  });

  // Hacking & 2-Tier Appeals
  const HACK_DESCS = {
    open: 'Select "Flag Flawed Proof" to test community peer-hacking and watch the 2-tier appeal state machine advance.',
    flagged:
      'Proof flagged by Community Hacking. Owner can submit an Appeal to any non-competing HQ member across all 5 tiers.',
    appealed:
      'Appeal reviewed by non-competing HQ judge. If contested, owner may Re-Appeal (Escalate) to top arbiters.',
    escalated:
      'Re-Appeal (Escalated) routed to top arbiters for binding final ruling before All Papers Passed settlement.',
  };

  const hackBtns = document.querySelectorAll('[data-hack-action]');
  const hackStatusEl = document.getElementById('hack-status-label');
  const hackDescEl = document.getElementById('hack-status-desc');
  hackBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-hack-action');
      if (hackStatusEl) hackStatusEl.textContent = next;
      if (hackDescEl && HACK_DESCS[next]) hackDescEl.textContent = HACK_DESCS[next];
    });
  });

  syncArenaProblem();
}

function initPortal07() {
  const catSelect = document.getElementById('st-cat-filter');
  const instSelect = document.getElementById('st-inst-filter');
  const queryInput = document.getElementById('st-query-filter');
  const friendsBtn = document.getElementById('st-friends-toggle');
  const rows = document.querySelectorAll('[data-standings-row]');
  const emptyRow = document.getElementById('standings-empty-row');
  if (!catSelect || !instSelect || !queryInput || !friendsBtn) return;

  let friendsOnly = false;

  function applyFilters() {
    const cat = catSelect.value;
    const inst = instSelect.value;
    const query = queryInput.value.trim().toLowerCase();
    let visibleCount = 0;

    rows.forEach((row) => {
      const rCat = row.getAttribute('data-cat');
      const rInst = row.getAttribute('data-inst');
      const rHandle = (row.getAttribute('data-handle') || '').toLowerCase();
      const rFriend = row.getAttribute('data-friend') === 'true';

      const show =
        (cat === 'All' || rCat === cat) &&
        (inst === 'All' || rInst === inst) &&
        (!friendsOnly || rFriend) &&
        (!query || rHandle.includes(query));

      row.classList.toggle('hidden', !show);
      if (show) visibleCount++;
    });

    emptyRow?.classList.toggle('hidden', visibleCount > 0);
  }

  catSelect.addEventListener('change', applyFilters);
  instSelect.addEventListener('change', applyFilters);
  queryInput.addEventListener('input', applyFilters);
  friendsBtn.addEventListener('click', () => {
    friendsOnly = !friendsOnly;
    friendsBtn.textContent = friendsOnly ? 'Friends Filter: ON' : 'Filter: Friends Only';
    friendsBtn.className = `ae-tab-3d min-h-[44px] w-full rounded-xl border px-3 py-2 font-mono text-xs font-semibold cursor-pointer transition-colors ${
      friendsOnly
        ? 'border-[#00F0FF] bg-cyan-400/15 text-[#00F0FF]'
        : 'border-white/15 bg-slate-900/80 text-slate-300 hover:text-white'
    }`;
    applyFilters();
  });
}

function initPortal10() {
  const modeBtns = document.querySelectorAll('[data-forge-mode]');
  const defaultPanel = document.getElementById('forge-mode-default');
  const customPanel = document.getElementById('forge-mode-custom');
  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-forge-mode');
      modeBtns.forEach((b) => {
        const active = b.getAttribute('data-forge-mode') === mode;
        b.className = `ae-tab-3d min-h-[38px] rounded-lg px-3.5 py-1.5 font-mono text-xs font-semibold cursor-pointer ${
          active ? 'bg-[#F59E0B] text-[#03050C]' : 'text-slate-300 hover:text-white'
        }`;
      });
      defaultPanel?.classList.toggle('hidden', mode !== 'default');
      customPanel?.classList.toggle('hidden', mode !== 'custom');
    });
  });

  const subsBtns = document.querySelectorAll('[data-forge-subs]');
  subsBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-forge-subs');
      subsBtns.forEach((b) => {
        const active = b.getAttribute('data-forge-subs') === val;
        b.className = `ae-tab-3d min-h-[34px] min-w-[34px] rounded-lg px-2.5 py-1 font-mono cursor-pointer ${
          active ? 'bg-[#00F0FF] text-[#03050C] font-bold' : 'bg-slate-900 text-slate-300'
        }`;
      });
    });
  });

  let hackingEnabled = true;
  const hackToggle = document.getElementById('forge-hack-toggle');
  hackToggle?.addEventListener('click', () => {
    hackingEnabled = !hackingEnabled;
    hackToggle.textContent = hackingEnabled ? 'Enabled (Custom Hacking Window)' : 'Disabled';
    hackToggle.className = `ae-tab-3d min-h-[34px] rounded-lg px-3 py-1 font-mono font-semibold cursor-pointer ${
      hackingEnabled
        ? 'bg-[#8B5CF6]/20 text-[#8B5CF6] border border-[#8B5CF6]/50'
        : 'bg-slate-900 text-slate-400 border border-white/10'
    }`;
  });

  const answerModes = new Set(['Integer', 'Proof Upload']);
  const modePickBtns = document.querySelectorAll('[data-answer-mode]');
  const resolvedTypeEl = document.getElementById('forge-resolved-type');
  modePickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.getAttribute('data-answer-mode');
      if (answerModes.has(m) && answerModes.size > 1) {
        answerModes.delete(m);
      } else {
        answerModes.add(m);
      }
      const isHybrid = answerModes.size >= 2;
      if (resolvedTypeEl) {
        resolvedTypeEl.textContent = isHybrid
          ? 'Hybrid Contest (Auto-Configured)'
          : `${Array.from(answerModes)[0] || 'Integer'} Only`;
        resolvedTypeEl.className = `font-mono text-xs font-semibold ${
          isHybrid ? 'text-[#00F0FF]' : 'text-slate-300'
        }`;
      }
      modePickBtns.forEach((b) => {
        const name = b.getAttribute('data-answer-mode');
        const on = answerModes.has(name);
        b.textContent = `${on ? '✓ ' : ''}${name}`;
        b.className = `ae-tab-3d min-h-[40px] rounded-xl border px-3.5 py-2 font-mono text-xs font-semibold cursor-pointer ${
          on
            ? 'border-[#00F0FF] bg-cyan-400/15 text-[#00F0FF]'
            : 'border-white/10 bg-slate-950 text-slate-400 hover:text-white'
        }`;
      });
    });
  });

  const pipelineBtns = document.querySelectorAll('[data-pipeline-step]');
  pipelineBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const step = btn.getAttribute('data-pipeline-step');
      pipelineBtns.forEach((b) => {
        const active = b.getAttribute('data-pipeline-step') === step;
        b.className = `ae-tab-3d w-full text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
          active ? 'border-[#F59E0B]/60 bg-[#F59E0B]/10' : 'border-white/10 bg-slate-950/70 hover:border-white/25'
        }`;
        const label = b.querySelector('[data-pipeline-label]');
        if (label) {
          label.className = `font-mono text-xs font-semibold ${active ? 'text-[#F59E0B]' : 'text-slate-300'}`;
        }
      });
    });
  });
}

export function initPortalsPage() {
  if (!document.querySelector('[data-portal-tab]')) return;
  initPortalTabs();
  initPortal00();
  initPortal06();
  initPortal07();
  initPortal10();
}
