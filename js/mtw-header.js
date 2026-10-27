// Shared MTW header disclosure, copied from the website site.js.
(function () {
'use strict';
  /* ---------- 1. Header ---------- */
  var nav = document.querySelector('.site-nav');
  if (nav) {
    var navToggle = nav.querySelector('.nav-toggle');
    var menus = Array.prototype.slice.call(nav.querySelectorAll('.menu'));
    var setMenu = function (menu, open) {
      menu.dataset.open = String(open);
      menu.querySelector('.menu-toggle').setAttribute('aria-expanded', String(open));
    };
    var closeMenus = function () { menus.forEach(function (menu) { setMenu(menu, false); }); };

    var setNav = function (open) {
      nav.dataset.open = String(open);
      navToggle.setAttribute('aria-expanded', String(open));
      if (!open) closeMenus();
    };

    navToggle.addEventListener('click', function () { setNav(nav.dataset.open !== 'true'); });
    // Mega menu groups: collapsible on mobile (their toggles are hidden on desktop, where every group shows).
    Array.prototype.forEach.call(nav.querySelectorAll('.mega-col__toggle'), function (t) {
      t.addEventListener('click', function () {
        var col = t.closest('.mega-col'), open = col.dataset.open !== 'true';
        col.dataset.open = String(open);
        t.setAttribute('aria-expanded', String(open));
      });
    });
    menus.forEach(function (menu) {
      menu.querySelector('.menu-toggle').addEventListener('click', function () {
        var open = menu.dataset.open !== 'true';
        closeMenus();
        setMenu(menu, open);
      });
      menu.addEventListener('focusout', function (e) {
        if (e.relatedTarget && !menu.contains(e.relatedTarget)) setMenu(menu, false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var menu = menus.find(function (item) { return item.dataset.open === 'true'; });
      if (menu) { setMenu(menu, false); menu.querySelector('.menu-toggle').focus(); return; }
      if (nav.dataset.open === 'true') { setNav(false); navToggle.focus(); }
    });
    document.addEventListener('click', function (e) {
      menus.forEach(function (menu) {
        if (menu.dataset.open === 'true' && !menu.contains(e.target)) setMenu(menu, false);
      });
      if (nav.dataset.open === 'true' && !nav.contains(e.target)) setNav(false);
    });
  }

})();
