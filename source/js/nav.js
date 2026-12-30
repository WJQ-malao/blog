// 汉堡菜单开关、无障碍展开状态与当前栏目高亮
(function () {
  function markActive() {
    var path = location.pathname;
    document.querySelectorAll('.nav-links a[href]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) !== '/' || a.classList.contains('nav-overflow')) return;
      var on = href === '/' ? path === '/' : path.indexOf(href) === 0;
      if (!on && href === '/blog/' && /^\/\d{4}\//.test(path)) on = true;
      if (on) a.classList.add('active');
    });
  }
  markActive();

  // 手机与平板菜单底部：语言切换 + 一键色点换肤（静态页自动补齐；主题页已带 SVG 链接不冲突）
  var MP_THEMES = [
    { id: 'light', color: '#FFFFFF', label: '浅色模式' },
    { id: 'dark', color: '#161922', label: '暗夜黑' },
    { id: 'cobalt', color: '#1554A6', label: '钴蓝琥珀' },
    { id: 'emerald', color: '#0F6B57', label: '翡翠珊瑚绿' },
    { id: 'coral', color: '#D43318', label: '熔岩珊瑚红' },
    { id: 'ink', color: '#C9A85C', label: '墨石暖铜' },
    { id: 'purple', color: '#B9A2F2', label: '暗夜紫' },
    { id: 'blue', color: '#7FB3F0', label: '深海蓝' }
  ];

  function syncMpLangLabels(lang) {
    document.querySelectorAll('.mp-panel-footer').forEach(function (f) {
      f.querySelectorAll('[data-zh]').forEach(function (el) {
        el.textContent = el.getAttribute('data-' + lang);
      });
      var btn = f.querySelector('.mp-lang-btn');
      if (btn) btn.textContent = lang === 'en' ? '中文' : 'English';
    });
  }

  function syncMpDots() {
    var cur = localStorage.getItem('site-theme-v3') || document.documentElement.dataset.theme || 'light';
    document.querySelectorAll('.mp-theme-dot').forEach(function (d) {
      var on = d.getAttribute('data-mp-theme') === cur;
      d.classList.toggle('is-active', on);
      d.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  document.querySelectorAll('nav.site-nav .nav-overflow-panel').forEach(function (panel) {
    if (panel.querySelector('.mp-panel-footer')) return;
    var lang = localStorage.getItem('site-lang') || 'zh';
    var footer = document.createElement('div');
    footer.className = 'mp-panel-footer';
    footer.innerHTML =
      '<div class="mp-lang-row">' +
        '<span class="mp-label" data-zh="界面语言" data-en="Language">' + (lang === 'en' ? 'Language' : '界面语言') + '</span>' +
        '<button type="button" class="mp-lang-btn lang-toggle">' + (lang === 'en' ? '中文' : 'English') + '</button>' +
      '</div>' +
      '<div class="mp-theme-row">' +
        '<div class="mp-label" data-zh="主题风格（点击色点直接切换）" data-en="Theme (tap a color to switch)">' +
          (lang === 'en' ? 'Theme (tap a color to switch)' : '主题风格（点击色点直接切换）') + '</div>' +
        '<div class="mp-theme-dots">' + MP_THEMES.map(function (t) {
          return '<button type="button" class="mp-theme-dot" data-mp-theme="' + t.id + '" style="background:' + t.color + '" aria-label="' + t.label + '" title="' + t.label + '"></button>';
        }).join('') + '</div>' +
      '</div>';
    panel.appendChild(footer);
  });
  syncMpDots();

  document.addEventListener('click', function (e) {
    var dot = e.target.closest('[data-mp-theme]');
    if (dot) {
      e.preventDefault();
      if (window.WJQTheme) window.WJQTheme.set(dot.getAttribute('data-mp-theme'));
      else {
        document.documentElement.dataset.theme = dot.getAttribute('data-mp-theme');
        localStorage.setItem('site-theme-v3', dot.getAttribute('data-mp-theme'));
        document.dispatchEvent(new CustomEvent('themechange', { detail: { id: dot.getAttribute('data-mp-theme') } }));
      }
      syncMpDots();
      return;
    }
    // lang.js 在文档冒泡阶段执行切换，延后一拍同步菜单内新增的中文标签
    if (e.target.closest('.lang-toggle')) {
      setTimeout(function () {
        syncMpLangLabels(localStorage.getItem('site-lang') || 'zh');
      }, 0);
    }
  });
  document.addEventListener('themechange', syncMpDots);

  function onScroll() {
    var on = window.scrollY > 60;
    document.querySelectorAll('nav.site-nav').forEach(function (n) { n.classList.toggle('scrolled', on); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  // 菜单展开时的遮罩层与背景滚动锁定：外部点击只关菜单，不穿透到下方文章/链接
  var backdrop = document.createElement('div');
  backdrop.className = 'nav-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  document.body.appendChild(backdrop);

  // 不改 body 的 position/overflow，避免隐藏滚动条导致页面宽度变化而左右跳动；
  // 改为在菜单打开期间拦截面板之外的滚轮与触摸滑动。
  var scrollGuardActive = false;

  function blockOutsidePanel(e) {
    if (!scrollGuardActive) return;
    var target = e.target;
    var insidePanel = target && target.nodeType === 1 && target.closest && target.closest('.nav-overflow-panel');
    if (!insidePanel) e.preventDefault();
  }

  function syncMenuModal() {
    var isOpen = !!document.querySelector('nav.site-nav.open');
    backdrop.classList.toggle('open', isOpen);
    if (isOpen !== scrollGuardActive) {
      scrollGuardActive = isOpen;
      if (isOpen) {
        document.addEventListener('wheel', blockOutsidePanel, { passive: false, capture: true });
        document.addEventListener('touchmove', blockOutsidePanel, { passive: false, capture: true });
      } else {
        document.removeEventListener('wheel', blockOutsidePanel, { capture: true });
        document.removeEventListener('touchmove', blockOutsidePanel, { capture: true });
      }
    }
  }

  function closeAllMenus() {
    document.querySelectorAll('nav.site-nav.open').forEach(function (n) {
      n.classList.remove('open');
      n.querySelectorAll('.menu-toggle').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    });
    syncMenuModal();
  }

  backdrop.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();
    closeAllMenus();
  });
  backdrop.addEventListener('touchmove', function (e) {
    e.preventDefault();
  }, { passive: false });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAllMenus();
  });


  if (window.MutationObserver) {
    var menuObserver = new MutationObserver(syncMenuModal);
    document.querySelectorAll('nav.site-nav').forEach(function (n) {
      menuObserver.observe(n, { attributes: true, attributeFilter: ['class'] });
    });
  }

  document.addEventListener('click', function (e) {
    var tt = e.target.closest('.theme-toggle-btn');
    if (tt) {
      e.preventDefault();
      var curTheme = document.documentElement.dataset.theme || 'light';
      var nextTheme = curTheme === 'light' ? 'dark' : 'light';
      if (window.WJQTheme) window.WJQTheme.set(nextTheme);
      return;
    }
    var t = e.target.closest('.menu-toggle');
    if (t) {
      e.preventDefault();
      var nav = t.closest('nav');
      if (nav) {
        var open = nav.classList.toggle('open');
        t.setAttribute('aria-expanded', open ? 'true' : 'false');
        syncMenuModal();
      }
      return;
    }
    var link = e.target.closest('nav a');
    if (link && !link.classList.contains('settings-toggle')) {
      var parentNav = link.closest('nav');
      if (parentNav && parentNav.classList.contains('open')) {
        parentNav.classList.remove('open');
        parentNav.querySelectorAll('.menu-toggle').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
        syncMenuModal();
      }
      return;
    }
    if (!e.target.closest('nav') && !e.target.closest('.settings-panel')) {
      closeAllMenus();
    }
  });
})();

(function () {
  var MOON = "<svg class=\"ico-moon\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><path d=\"M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a6.8 6.8 0 0 0 9.7 9.7Z\" fill=\"#FFFFFF\"/></svg>";
  var SUN = "<svg class=\"ico-sun\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\" fill=\"#FBBF24\"/><g stroke=\"#FBBF24\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6\"/></g></svg>";
  function syncThemeIcon() {
    var isLight = (document.documentElement.dataset.theme || 'light') === 'light';
    document.querySelectorAll('.theme-toggle-btn').forEach(function (b) {
      b.innerHTML = isLight ? MOON : SUN;
      b.setAttribute('aria-label', isLight ? '切换到暗色模式' : '切换到浅色模式');
      b.setAttribute('title', isLight ? '切换到暗色模式' : '切换到浅色模式');
    });
  }
  syncThemeIcon();
  document.addEventListener('themechange', syncThemeIcon);
})();
