const JUNIOR_EXPECTED = '12';
const HYBRID_EXPECTED = { cp1: '2', cp2: '26' };

export function initBdmoPage() {
  const sandboxTabs = document.querySelectorAll('[data-sandbox-tab]');
  if (sandboxTabs.length === 0) return;

  const juniorPanel = document.getElementById('sandbox-panel-junior');
  const hybridPanel = document.getElementById('sandbox-panel-hybrid');

  sandboxTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-sandbox-tab');
      sandboxTabs.forEach((b) => {
        const t = b.getAttribute('data-sandbox-tab');
        const active = t === tab;
        b.className = `ae-tab-3d min-h-[38px] rounded-lg px-3.5 py-2 font-mono text-xs font-semibold cursor-pointer whitespace-nowrap ${
          active
            ? t === 'junior'
              ? 'bg-[#8B5CF6] text-white'
              : 'bg-[#F59E0B] text-[#03050C]'
            : 'text-slate-300 hover:text-white'
        }`;
      });
      juniorPanel?.classList.toggle('hidden', tab !== 'junior');
      hybridPanel?.classList.toggle('hidden', tab !== 'hybrid');
    });
  });

  // Interactive SVG ELO Convergence Curve Milestones
  initEloConvergenceChart();

  // Junior Dual-Mode
  let juniorMcqUnlocked = false;
  const juniorForm = document.getElementById('junior-numeric-form');
  const juniorInput = document.getElementById('junior-numeric-input');
  const juniorSubmitBtn = document.getElementById('junior-numeric-submit');
  const juniorStatusLabel = document.getElementById('junior-mode-status');
  const juniorUnlockBtn = document.getElementById('junior-unlock-btn');
  const juniorConfirmBox = document.getElementById('junior-confirm-box');
  const juniorConfirmBtn = document.getElementById('junior-confirm-unlock');
  const juniorCancelBtn = document.getElementById('junior-cancel-unlock');
  const juniorMcqBox = document.getElementById('junior-mcq-box');
  const juniorMcqBtns = document.querySelectorAll('[data-junior-mcq]');
  const juniorResultBox = document.getElementById('junior-result-box');
  const juniorResultText = document.getElementById('junior-result-text');
  const juniorResetBtn = document.getElementById('junior-reset-btn');
  const juniorResetResultBtn = document.getElementById('junior-reset-result');

  function showJuniorResult(isGood, msg) {
    if (!juniorResultBox || !juniorResultText) return;
    juniorResultText.textContent = msg;
    juniorResultBox.className = `rounded-xl border ${
      isGood
        ? 'border-cyan-400/45 bg-cyan-400/10 text-[#00F0FF]'
        : 'border-[#F59E0B]/45 bg-[#F59E0B]/10 text-[#F59E0B]'
    } p-3.5 font-mono text-xs flex items-center justify-between gap-2`;
  }

  function resetJunior() {
    juniorMcqUnlocked = false;
    if (juniorInput) {
      juniorInput.disabled = false;
      juniorInput.value = '';
      juniorInput.placeholder = 'Enter integer (e.g. 12)';
    }
    if (juniorSubmitBtn) juniorSubmitBtn.disabled = false;
    if (juniorStatusLabel) juniorStatusLabel.textContent = '10 Points Max';
    juniorUnlockBtn?.classList.remove('hidden');
    juniorConfirmBox?.classList.add('hidden');
    juniorMcqBox?.classList.add('hidden');
    juniorResultBox?.classList.add('hidden');
    juniorMcqBtns.forEach((b) => {
      b.className =
        'min-h-[44px] rounded-xl border px-3.5 py-2 text-left font-mono text-xs cursor-pointer border-white/10 bg-slate-950 text-slate-300 hover:border-white/25';
    });
  }

  juniorForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (juniorMcqUnlocked) return;
    const val = (juniorInput?.value || '').trim();
    if (!val) return;
    if (val === JUNIOR_EXPECTED) {
      showJuniorResult(true, 'Exact Numeric Accepted: +10 Points (0 Time Penalty)');
    } else {
      showJuniorResult(false, 'Wrong Answer: 0 Points + Time Penalty logged.');
    }
  });

  juniorUnlockBtn?.addEventListener('click', () => {
    juniorUnlockBtn.classList.add('hidden');
    juniorConfirmBox?.classList.remove('hidden');
  });

  juniorCancelBtn?.addEventListener('click', () => {
    juniorConfirmBox?.classList.add('hidden');
    juniorUnlockBtn?.classList.remove('hidden');
  });

  juniorConfirmBtn?.addEventListener('click', () => {
    juniorMcqUnlocked = true;
    juniorConfirmBox?.classList.add('hidden');
    juniorMcqBox?.classList.remove('hidden');
    juniorResultBox?.classList.add('hidden');
    if (juniorInput) {
      juniorInput.disabled = true;
      juniorInput.placeholder = 'Locked after MCQ unlock';
    }
    if (juniorSubmitBtn) juniorSubmitBtn.disabled = true;
    if (juniorStatusLabel) juniorStatusLabel.textContent = 'LOCKED (MCQ Mode Active)';
  });

  juniorMcqBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.getAttribute('data-junior-mcq');
      juniorMcqBtns.forEach((b) => {
        const active = b.getAttribute('data-junior-mcq') === chosen;
        b.className = `min-h-[44px] rounded-xl border px-3.5 py-2 text-left font-mono text-xs cursor-pointer ${
          active
            ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-white'
            : 'border-white/10 bg-slate-950 text-slate-300 hover:border-white/25'
        }`;
      });
      if (chosen === JUNIOR_EXPECTED) {
        showJuniorResult(true, 'MCQ Accepted: +5 Points (Risk-Reduced Mode)');
      } else {
        showJuniorResult(false, 'Wrong MCQ Choice: 0 Points + Time Penalty logged.');
      }
    });
  });

  juniorResetBtn?.addEventListener('click', resetJunior);
  juniorResetResultBtn?.addEventListener('click', resetJunior);

  // Secondary / HS Hybrid Checkpoints
  document.querySelectorAll('[data-cp-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const cpId = form.getAttribute('data-cp-form');
      const input = form.querySelector(`[data-cp-input="${cpId}"]`);
      const resEl = document.getElementById(`cp-result-${cpId}`);
      const val = (input?.value || '').trim();
      if (!val || !resEl) return;
      const ok = val === HYBRID_EXPECTED[cpId];
      resEl.textContent = ok ? 'Accepted: +5 pts (Direct Numeric)' : 'Wrong Answer: 0 pts + Time Penalty';
      resEl.className = `font-mono text-[11px] ${ok ? 'text-[#00F0FF]' : 'text-[#F59E0B]'}`;
      resEl.classList.remove('hidden');
    });
  });

  document.querySelectorAll('[data-cp-unlock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cpId = btn.getAttribute('data-cp-unlock');
      document.getElementById(`cp-numeric-wrap-${cpId}`)?.classList.add('hidden');
      document.getElementById(`cp-mcq-wrap-${cpId}`)?.classList.remove('hidden');
      document.getElementById(`cp-result-${cpId}`)?.classList.add('hidden');
      const badge = document.getElementById(`cp-mode-badge-${cpId}`);
      if (badge) badge.textContent = 'MCQ: 3 pts';
    });
  });

  document.querySelectorAll('[data-cp-mcq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [cpId, val] = btn.getAttribute('data-cp-mcq').split(':');
      document.querySelectorAll(`[data-cp-mcq^="${cpId}:"]`).forEach((b) => {
        const active = b.getAttribute('data-cp-mcq') === `${cpId}:${val}`;
        b.className = `min-h-[36px] rounded-lg border px-2 py-1.5 font-mono text-xs cursor-pointer ${
          active ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-white' : 'border-white/10 bg-slate-950 text-slate-300'
        }`;
      });
      const resEl = document.getElementById(`cp-result-${cpId}`);
      if (resEl) {
        const ok = val === HYBRID_EXPECTED[cpId];
        resEl.textContent = ok ? 'Accepted: +3 pts (MCQ Mode)' : 'Wrong MCQ: 0 pts + Time Penalty';
        resEl.className = `font-mono text-[11px] ${ok ? 'text-[#00F0FF]' : 'text-[#F59E0B]'}`;
        resEl.classList.remove('hidden');
      }
    });
  });

  const fileInput = document.getElementById('proof-file-input');
  const fileLabel = document.getElementById('proof-file-label');
  fileInput?.addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (fileLabel) {
      fileLabel.textContent = f ? `Selected: ${f.name}` : 'Simulate Select Proof Photo';
    }
  });

  let graceSeconds = 120;
  let graceTimerId = null;
  const graceBtn = document.getElementById('warmup-grace-toggle');
  const graceReadout = document.getElementById('warmup-grace-readout');

  graceBtn?.addEventListener('click', () => {
    if (graceTimerId !== null) {
      window.clearInterval(graceTimerId);
      graceTimerId = null;
      graceBtn.textContent = 'Start 2-Minute Upload Grace Countdown';
      if (graceReadout) {
        graceReadout.classList.remove('text-[#F59E0B]');
        graceReadout.classList.add('text-slate-300');
      }
      return;
    }
    graceBtn.textContent = 'Pause 2-Minute Grace Countdown';
    graceTimerId = window.setInterval(() => {
      graceSeconds = graceSeconds <= 0 ? 120 : graceSeconds - 1;
      if (graceReadout) {
        const m = String(Math.floor(graceSeconds / 60)).padStart(2, '0');
        const s = String(graceSeconds % 60).padStart(2, '0');
        graceReadout.textContent = `Grace: ${m}:${s}`;
        graceReadout.classList.add('text-[#F59E0B]');
        graceReadout.classList.remove('text-slate-300');
      }
    }, 1000);
  });
}

const ELO_MILESTONES = [
  {
    x: 90,
    title: 'Pre-Round · Backend Seed: 500',
    elo: '0',
    desc: 'Displays 0 visibly while backend anchors System Expectation at 500.',
    accent: '#8B5CF6',
  },
  {
    x: 230,
    title: 'Contest #1 (Example) · Backend Seed: 500',
    elo: '118',
    desc: 'Illustrative settlement after All Papers Passed against the 500 backend seed.',
    accent: '#00F0FF',
  },
  {
    x: 370,
    title: 'Contest #2 (Example) · Backend Seed: 500',
    elo: '245',
    desc: 'Illustrative calibration step after second verified round.',
    accent: '#00F0FF',
  },
  {
    x: 510,
    title: 'Contest #3 (Example) · Backend Seed: 500',
    elo: '362',
    desc: 'Backend expectation dynamically refines as match history builds.',
    accent: '#00F0FF',
  },
  {
    x: 650,
    title: 'Contest #4 (Example) · Backend Seed: 500',
    elo: '448',
    desc: 'Rating converges smoothly toward true competitive performance.',
    accent: '#00F0FF',
  },
  {
    x: 790,
    title: 'Contest #6 (Example) · Backend Seed: Calibrated',
    elo: '564',
    desc: '5–6 contest calibration window completes; rating stabilizes.',
    accent: '#F59E0B',
  },
];

function initEloConvergenceChart() {
  const card = document.getElementById('elo-convergence-chart-card');
  if (!card) return;

  const tipTitle = document.getElementById('elo-tip-title');
  const tipDesc = document.getElementById('elo-tip-desc');
  const tipVal = document.getElementById('elo-tip-value');
  const guideLine = document.getElementById('elo-active-guide');
  const svgNodes = card.querySelectorAll('[data-elo-node]');
  const pills = card.querySelectorAll('[data-elo-pill]');

  function selectMilestone(idx) {
    const m = ELO_MILESTONES[idx];
    if (!m) return;

    if (tipTitle) {
      tipTitle.textContent = m.title;
      tipTitle.style.color = m.accent;
    }
    if (tipDesc) tipDesc.textContent = m.desc;
    if (tipVal) tipVal.textContent = m.elo;
    if (guideLine) {
      guideLine.setAttribute('x1', String(m.x));
      guideLine.setAttribute('x2', String(m.x));
    }

    svgNodes.forEach((node) => {
      const i = Number(node.getAttribute('data-elo-node'));
      const active = i === idx;
      const dot = node.querySelector('[data-node-dot]');
      if (dot) {
        dot.setAttribute('r', active ? '7.5' : '5.5');
        dot.setAttribute('fill', active ? m.accent : '#03050C');
        dot.setAttribute('stroke', active ? '#FFFFFF' : ELO_MILESTONES[i].accent);
      }
    });

    pills.forEach((pill) => {
      const i = Number(pill.getAttribute('data-elo-pill'));
      const active = i === idx;
      pill.setAttribute('aria-pressed', active ? 'true' : 'false');
      pill.className = `ae-tab-3d rounded-xl border p-3 text-left transition-all cursor-pointer ${
        active
          ? i === 5
            ? 'border-[#F59E0B]/60 bg-[#F59E0B]/12 shadow-[0_0_20px_-6px_rgba(245,158,11,0.35)]'
            : 'border-cyan-400/60 bg-cyan-400/12 shadow-[0_0_20px_-6px_rgba(0,240,255,0.3)]'
          : 'border-white/10 bg-[#03050C]/80 hover:border-cyan-400/45'
      }`;
    });
  }

  svgNodes.forEach((node) => {
    const idx = Number(node.getAttribute('data-elo-node'));
    node.addEventListener('mouseenter', () => selectMilestone(idx));
    node.addEventListener('click', () => selectMilestone(idx));
    node.addEventListener('focus', () => selectMilestone(idx));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectMilestone(idx);
      }
    });
  });

  pills.forEach((pill) => {
    const idx = Number(pill.getAttribute('data-elo-pill'));
    pill.addEventListener('mouseenter', () => selectMilestone(idx));
    pill.addEventListener('click', () => selectMilestone(idx));
  });

  selectMilestone(5);
}
