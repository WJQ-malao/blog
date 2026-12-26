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

  function onScroll() {
    var on = window.scrollY > 60;
    document.querySelectorAll('nav.site-nav').forEach(function (n) { n.classList.toggle('scrolled', on); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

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
      }
      return;
    }
    var link = e.target.closest('nav a');
    if (link && !link.classList.contains('settings-toggle')) {
      var parentNav = link.closest('nav');
      if (parentNav) {
        parentNav.classList.remove('open');
        parentNav.querySelectorAll('.menu-toggle').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      }
      return;
    }
    if (!e.target.closest('nav') && !e.target.closest('.settings-panel')) {
      document.querySelectorAll('nav.open').forEach(function (n) {
        n.classList.remove('open');
        n.querySelectorAll('.menu-toggle').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      });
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
