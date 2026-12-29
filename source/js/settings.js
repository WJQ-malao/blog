(function () {
  var THEMES = [
    { id: 'light', zh: '浅色模式', en: 'Light', dot: '#FFFFFF' },
    { id: 'dark', zh: '暗夜黑', en: 'Midnight', dot: '#161922' },
    { id: 'cobalt', zh: '钴蓝琥珀', en: 'Cobalt', dot: '#1554A6' },
    { id: 'emerald', zh: '翡翠珊瑚绿', en: 'Emerald', dot: '#0F6B57' },
    { id: 'coral', zh: '熔岩珊瑚红', en: 'Coral', dot: '#D43318' },
    { id: 'ink', zh: '墨石暖铜', en: 'Obsidian', dot: '#C9A85C' },
    { id: 'purple', zh: '暗夜紫', en: 'Night', dot: '#B9A2F2' },
    { id: 'blue', zh: '深海蓝', en: 'Ocean', dot: '#7FB3F0' }
  ];
  var KEY = 'site-theme-v3';
  var CHECK_SVG = '<svg class="ui-ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8"/></svg>';
  var ICO_PALETTE = '<svg class="ui-ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="14" height="14" rx="3"/><circle cx="7.2" cy="7.5" r="1" fill="currentColor" stroke="none"/><circle cx="12.8" cy="7.5" r="1" fill="currentColor" stroke="none"/><circle cx="7.2" cy="12.5" r="1" fill="currentColor" stroke="none"/></svg>';
  var ICO_CHEVRON = '<svg class="ui-ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5"/></svg>';

  function cur() { return localStorage.getItem(KEY) || 'light'; }
  function lang() { return localStorage.getItem('site-lang') || 'zh'; }

  var panel = null;

  function apply(id) {
    document.documentElement.dataset.theme = id;
    localStorage.setItem(KEY, id);
    if (id !== "light") localStorage.setItem("site-dark-theme", id);
    renderChecks();
    closePanel();
    document.dispatchEvent(new CustomEvent("themechange", { detail: { id: id } }));
  }
  window.WJQTheme = { get: cur, set: apply };

  function buildPanel() {
    panel = document.createElement('div');
    panel.className = 'settings-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', lang() === 'en' ? 'Style' : '风格');
    panel.innerHTML =
      '<button type="button" class="settings-item settings-parent">' +
        '<span class="settings-ico">' + ICO_PALETTE + '</span>' +
        '<span data-zh="风格" data-en="Style">' + (lang() === 'en' ? 'Style' : '风格') + '</span>' +
        '<span class="settings-arrow">' + ICO_CHEVRON + '</span>' +
      '</button>' +
      '<div class="settings-sub">' +
        THEMES.map(function (t) {
          return '<button type="button" class="settings-item" data-id="' + t.id + '">' +
            '<span class="settings-dot" style="background:' + t.dot + '"></span>' +
            '<span>' + (lang() === 'en' ? t.en : t.zh) + '</span>' +
            '<span class="settings-check"></span>' +
            '</button>';
        }).join('') +
      '</div>';
    document.body.appendChild(panel);
    renderChecks();

    panel.querySelector('.settings-parent').addEventListener('click', function () {
      panel.classList.toggle('sub-open');
    });
    panel.querySelector('.settings-sub').addEventListener('click', function (e) {
      var b = e.target.closest('.settings-item[data-id]');
      if (b) apply(b.dataset.id);
    });
  }

  function renderChecks() {
    if (!panel) return;
    panel.querySelectorAll('.settings-item[data-id]').forEach(function (b) {
      var on = cur() === b.dataset.id;
      b.classList.toggle('current', on);
      b.querySelector('.settings-check').innerHTML = on ? CHECK_SVG : '';
    });
  }

  function closePanel() {
    if (panel) panel.classList.remove('open');
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('.lang-toggle') && panel) {
      panel.remove();
      panel = null;
    }
    var t = e.target.closest('.settings-toggle');
    if (t) {
      e.preventDefault();
      if (!panel) buildPanel();
      var willOpen = !panel.classList.contains('open');
      document.querySelectorAll('nav.open').forEach(function (n) {
        n.classList.remove('open');
        n.querySelectorAll('.menu-toggle').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      });
      var nav = t.closest('nav');
      var r = nav ? nav.getBoundingClientRect() : t.getBoundingClientRect();
      if (window.innerWidth < 980) {
        panel.style.top = (r.bottom + 10) + 'px';
        panel.style.left = '16px';
        panel.style.right = '16px';
      } else {
        panel.style.top = (r.bottom + 10) + 'px';
        panel.style.right = Math.max(16, window.innerWidth - r.right) + 'px';
        panel.style.left = 'auto';
      }
      panel.classList.toggle('open', willOpen);
      return;
    }
    if (panel && !e.target.closest('.settings-panel')) closePanel();
  });
})();
