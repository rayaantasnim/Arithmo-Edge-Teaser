/**
 * KaTeX Safe Rendering Utility
 * Renders LaTeX expressions via window.katex when available,
 * with clean readable fallback typography before/without CDN hydration.
 */

const pendingQueue = new Map();
let watcherInstalled = false;

function formatFallbackTex(tex) {
  return tex
    .replace(/\\equiv/g, '≡')
    .replace(/\\implies/g, '⇒')
    .replace(/\\therefore/g, '∴')
    .replace(/\\to/g, '→')
    .replace(/\\cdot/g, '·')
    .replace(/\\pmod\{([^}]+)\}/g, '(mod $1)')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\quad/g, '  ')
    .replace(/\\;/g, ' ')
    .replace(/\\mathcal\{P\}/g, 'P')
    .replace(/\\mathbb\{Z\}\^\{?\+\}?/g, 'Z⁺')
    .replace(/\\mathbb\{Z\}/g, 'Z')
    .replace(/\\binom\{([^}]+)\}\{([^}]+)\}/g, 'C($1,$2)')
    .replace(/\\sum_\{([^}]+)\}/g, '∑($1)')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
    .replace(/\\in/g, '∈')
    .replace(/\\\{/g, '{')
    .replace(/\\\}/g, '}')
    .replace(/\^\{([^}]+)\}/g, '^$1');
}

function flushQueue() {
  if (typeof window === 'undefined' || !window.katex) return;
  pendingQueue.forEach((entry, el) => {
    if (el && el.isConnected) {
      try {
        window.katex.render(entry.tex, el, {
          displayMode: entry.displayMode,
          throwOnError: false,
          strict: false,
        });
      } catch {
        // Keep fallback text
      }
    }
  });
  pendingQueue.clear();
}

function ensureWatcher() {
  if (watcherInstalled || typeof window === 'undefined') return;
  if (window.katex) {
    flushQueue();
    return;
  }
  watcherInstalled = true;

  const checkInterval = window.setInterval(() => {
    if (window.katex) {
      window.clearInterval(checkInterval);
      watcherInstalled = false;
      flushQueue();
    } else if (pendingQueue.size === 0) {
      window.clearInterval(checkInterval);
      watcherInstalled = false;
    }
  }, 120);

  window.setTimeout(() => {
    window.clearInterval(checkInterval);
    watcherInstalled = false;
  }, 10000);
}

export function renderMathInto(el, tex, displayMode = false) {
  if (!el) return;
  if (typeof window !== 'undefined' && window.katex) {
    try {
      pendingQueue.delete(el);
      window.katex.render(tex, el, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
      return;
    } catch {
      // Fallback below
    }
  }
  el.textContent = formatFallbackTex(tex);
  pendingQueue.set(el, { tex, displayMode });
  ensureWatcher();
}

export function hydrateAllKatex(root = document) {
  const nodes = root.querySelectorAll('[data-katex]');
  nodes.forEach((el) => {
    const tex = el.getAttribute('data-katex');
    if (!tex) return;
    const displayMode = el.getAttribute('data-katex-display') !== 'false';
    renderMathInto(el, tex, displayMode);
  });
}
