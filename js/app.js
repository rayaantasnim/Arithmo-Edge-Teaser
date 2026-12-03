/**
 * Arithmo-Edge V1.0 Teaser MPA Entrypoint
 * Initializes background math canvas, shared navbar/drawer behavior, KaTeX hydration,
 * and page-specific interactive widgets with safe DOM checks.
 */

import { initMathCanvas } from './mathCanvas.js';
import { initThreeHero } from './threeHero.js';
import { init3DCardTilt, initScrollChoreography } from './effects3d.js';
import { hydrateAllKatex } from './katexHelper.js';
import { initHomePage } from './modules/home.js';
import { initPortalsPage } from './modules/portals.js';
import { initBdmoPage } from './modules/bdmo.js';
import { initRoadmapPage } from './modules/roadmap.js';
import { initGovernancePage } from './modules/governance.js';

function getCurrentPageFile() {
  const path = window.location.pathname || '/';
  const last = (path.split('/').filter(Boolean).pop() || 'index.html').toLowerCase();
  if (last === 'portals' || last === 'portals.html') return 'portals.html';
  if (last === 'bdmo' || last === 'bdmo.html') return 'bdmo.html';
  if (last === 'roadmap' || last === 'roadmap.html') return 'roadmap.html';
  if (last === 'governance' || last === 'governance.html') return 'governance.html';
  return 'index.html';
}

function initNavbar() {
  const header = document.getElementById('site-navbar');
  if (!header) return;

  function syncScrollShadow() {
    if (window.scrollY > 12) {
      header.classList.add('shadow-[0_10px_35px_-12px_rgba(0,240,255,0.22)]');
    } else {
      header.classList.remove('shadow-[0_10px_35px_-12px_rgba(0,240,255,0.22)]');
    }
  }
  window.addEventListener('scroll', syncScrollShadow, { passive: true });
  syncScrollShadow();

  // Highlight active desktop and mobile links matching current .html filename
  const currentFile = getCurrentPageFile();

  header.querySelectorAll('[data-nav-page]').forEach((link) => {
    const page = link.getAttribute('data-nav-page');
    const isActive = page === currentFile;
    link.setAttribute('aria-current', isActive ? 'page' : 'false');

    if (link.hasAttribute('data-nav-desktop')) {
      link.className = `relative rounded-xl px-3 py-2 text-xs lg:text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF] ${
        isActive
          ? 'bg-cyan-400/12 text-[#00F0FF] border border-cyan-400/35 shadow-[0_0_20px_-6px_rgba(0,240,255,0.5)]'
          : 'text-slate-300 border border-transparent hover:text-white hover:bg-white/5'
      }`;
    } else if (link.hasAttribute('data-nav-mobile')) {
      link.className = `flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
        isActive
          ? 'bg-cyan-400/15 text-[#00F0FF] border border-cyan-400/40 shadow-[0_0_20px_-8px_rgba(0,240,255,0.45)]'
          : 'text-slate-200 border border-white/5 bg-slate-900/40 hover:bg-slate-800/70 hover:text-white'
      }`;
    }
  });

  // Mobile hamburger menu drawer toggle
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  const iconOpen = document.getElementById('mobile-icon-open');
  const iconClose = document.getElementById('mobile-icon-close');

  if (toggleBtn && drawer) {
    let mobileOpen = false;
    const setOpen = (next) => {
      mobileOpen = next;
      toggleBtn.setAttribute('aria-expanded', mobileOpen ? 'true' : 'false');
      drawer.classList.toggle('hidden', !mobileOpen);
      iconOpen?.classList.toggle('hidden', mobileOpen);
      iconClose?.classList.toggle('hidden', !mobileOpen);
    };

    toggleBtn.addEventListener('click', () => setOpen(!mobileOpen));
    drawer.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', () => setOpen(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileOpen) setOpen(false);
    });
    document.addEventListener('click', (e) => {
      if (mobileOpen && !header.contains(e.target)) {
        setOpen(false);
      }
    });
  }
}

function bootstrap() {
  initMathCanvas('math-canvas');
  initThreeHero('hero-3d-canvas');
  initNavbar();
  hydrateAllKatex(document);

  initHomePage();
  initPortalsPage();
  initBdmoPage();
  initRoadmapPage();
  initGovernancePage();

  init3DCardTilt();
  initScrollChoreography();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
