(function () {
  'use strict';

  function initScrollProgressAndHeader() {
    var hdr = document.querySelector('.site-header');
    var bar = document.querySelector('.jc-scroll-progress') || document.getElementById('scrollProgress');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'jc-scroll-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);
    }
    var topBtn = document.getElementById('backToTop');
    if (!topBtn) {
      topBtn = document.createElement('button');
      topBtn.id = 'backToTop';
      topBtn.type = 'button';
      topBtn.setAttribute('aria-label', 'Subir al inicio');
      topBtn.textContent = '↑ Subir';
      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      document.body.appendChild(topBtn);
    }

    var ticking = false;
    function updateScroll() {
      ticking = false;
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      if (hdr) {
        if (y > 12) hdr.classList.add('is-scrolled');
        else hdr.classList.remove('is-scrolled');
      }
      var max = (document.documentElement.scrollHeight - window.innerHeight) || 1;
      var pct = Math.min(100, Math.max(0, (y / max) * 100));
      bar.style.width = pct.toFixed(1) + '%';
      if (y > 420) topBtn.classList.add('visible');
      else topBtn.classList.remove('visible');
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScroll);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    updateScroll();
  }

  function initScrollReveal() {
    var els = document.querySelectorAll('.card, .service-card, section h2, .hero-actions, .kpi-grid > div, .timeline-item, .faq-item');
    if (!els.length) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    els.forEach(function (el, idx) {
      el.classList.add('reveal-up');
      el.style.transitionDelay = Math.min(240, (idx % 4) * 60) + 'ms';
      obs.observe(el);
    });
  }

  function updateLabStatus() {
    var badges = document.querySelectorAll('.js-lab-status');
    if (!badges.length) return;
    try {
      var now = new Date();
      var fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Lima',
        weekday: 'short',
        hour: 'numeric',
        minute: 'numeric',
        hour12: false
      });
      var parts = fmt.formatToParts(now);
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      var wd = map.weekday || '';
      var hr = parseInt(map.hour || '0', 10);
      var mn = parseInt(map.minute || '0', 10);
      if (hr === 24) hr = 0;
      var mins = hr * 60 + mn;
      var openDay = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(wd) !== -1;
      var isOpen = openDay && mins >= 450 && mins < 1200;

      badges.forEach(function (el) {
        if (isOpen) {
          el.classList.remove('is-closed');
          el.classList.add('is-open');
          el.innerHTML = '<span class="status-dot" aria-hidden="true"></span> Abierto ahora';
        } else {
          el.classList.remove('is-open');
          el.classList.add('is-closed');
          el.innerHTML = '<span class="status-dot" aria-hidden="true"></span> Cerrado ahora &middot; Abre 07:30 a. m.';
        }
      });
    } catch (_) {}
  }

  function initTabs() {
    var tabBtns = document.querySelectorAll('[data-tab-target]');
    if (!tabBtns.length) return;
    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-tab-target');
        var group = btn.closest('[data-tabs-root]') || document;
        group.querySelectorAll('[data-tab-target]').forEach(function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        group.querySelectorAll('.tab-panel').forEach(function (p) {
          p.classList.remove('active');
          p.hidden = true;
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        var panel = document.getElementById(targetId);
        if (panel) {
          panel.classList.add('active');
          panel.hidden = false;
        }
      });
    });
  }

  function initPriceFilter() {
    var inp = document.getElementById('priceSearchInput');
    if (!inp) return;
    var sections = document.querySelectorAll('.js-price-section');
    var emptyBox = document.getElementById('priceEmptyState');
    var countBox = document.getElementById('priceMatchCount');

    function filterRows() {
      var q = inp.value.trim().toLowerCase();
      var totalVisible = 0;
      sections.forEach(function (sec) {
        var rows = sec.querySelectorAll('tbody tr');
        var secVisible = 0;
        rows.forEach(function (tr) {
          var txt = (tr.textContent || '').toLowerCase();
          var match = !q || txt.indexOf(q) !== -1;
          tr.style.display = match ? '' : 'none';
          if (match) {
            secVisible++;
            totalVisible++;
          }
        });
        sec.style.display = secVisible > 0 ? '' : 'none';
      });
      if (emptyBox) emptyBox.style.display = totalVisible === 0 ? 'block' : 'none';
      if (countBox) countBox.textContent = q ? (totalVisible + ' estudio(s) encontrado(s)') : '';
    }

    inp.addEventListener('input', filterRows);
  }

  function initCopyHandlers() {
    var copyEls = document.querySelectorAll('[data-copy]');
    if (!copyEls.length) return;
    copyEls.forEach(function (el) {
      el.addEventListener('click', function () {
        var val = el.getAttribute('data-copy');
        if (!val || !navigator.clipboard) return;
        navigator.clipboard.writeText(val).then(function () {
          var badge = el.querySelector('.copy-toast');
          if (!badge) {
            badge = document.createElement('span');
            badge.className = 'copy-toast';
            el.appendChild(badge);
          }
          badge.textContent = 'Copiado';
          badge.classList.add('show');
          setTimeout(function () { badge.classList.remove('show'); }, 1800);
        }).catch(function () {});
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateLabStatus();
    initScrollReveal();
    initScrollProgressAndHeader();
    setInterval(updateLabStatus, 60000);
    initTabs();
    initPriceFilter();
    initCopyHandlers();
  });
})();