(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js-ready');

  var prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------------------------
     1. Sticky Header Scroll State
  ------------------------------------------------------------------------- */
  var header = document.getElementById('site-header');
  if (header) {
    var updateHeaderShadow = function () {
      if (window.scrollY > 8) {
        header.classList.add('shadow-sm');
      } else {
        header.classList.remove('shadow-sm');
      }
    };
    updateHeaderShadow();
    window.addEventListener('scroll', updateHeaderShadow, { passive: true });
  }

  /* -------------------------------------------------------------------------
     2. Mobile Navigation Drawer
  ------------------------------------------------------------------------- */
  var openBtn = document.getElementById('mobile-menu-open');
  var closeBtn = document.getElementById('mobile-menu-close');
  var backdrop = document.getElementById('mobile-drawer-backdrop');
  var drawer = document.getElementById('mobile-drawer');

  function setDrawer(open) {
    if (!drawer || !openBtn) return;
    drawer.hidden = !open;
    openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && closeBtn) {
      closeBtn.focus();
    } else if (!open) {
      openBtn.focus();
    }
  }

  if (openBtn) {
    openBtn.addEventListener('click', function () {
      setDrawer(true);
    });
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      setDrawer(false);
    });
  }
  if (backdrop) {
    backdrop.addEventListener('click', function () {
      setDrawer(false);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer && !drawer.hidden) {
      setDrawer(false);
    }
  });

  /* -------------------------------------------------------------------------
     3. Before / After Grooming Slider (Mouse, Touch & Keyboard Range)
  ------------------------------------------------------------------------- */
  var pairs = [
    {
      before: 'assets/images/grooming-before-1.jpg',
      after: 'assets/images/grooming-after-1.jpg',
      beforeAlt: 'تصویر نمونه ۱ قبل از آرایش',
      afterAlt: 'تصویر نمونه ۱ بعد از آرایش'
    },
    {
      before: 'assets/images/grooming-before-2.svg',
      after: 'assets/images/grooming-after-2.svg',
      beforeAlt: 'تصویر نمونه ۲ قبل از آرایش',
      afterAlt: 'تصویر نمونه ۲ بعد از آرایش'
    },
    {
      before: 'assets/images/grooming-before-3.svg',
      after: 'assets/images/grooming-after-3.svg',
      beforeAlt: 'تصویر نمونه ۳ قبل از آرایش',
      afterAlt: 'تصویر نمونه ۳ بعد از آرایش'
    }
  ];

  var baContainer = document.getElementById('ba-container');
  var range = document.getElementById('ba-range');
  var beforeWrap = document.getElementById('ba-before-wrap');
  var divider = document.getElementById('ba-divider');
  var beforeImg = document.getElementById('ba-before-img');
  var afterImg = document.getElementById('ba-after-img');
  var tabs = document.querySelectorAll('.ba-tab');

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function updateSlider(val) {
    if (!beforeWrap || !divider) return;
    var num = clamp(parseFloat(val) || 50, 5, 95);
    beforeWrap.style.clipPath = 'inset(0 ' + (100 - num) + '% 0 0)';
    divider.style.left = num + '%';
    if (range && String(range.value) !== String(Math.round(num))) {
      range.value = Math.round(num);
    }
  }

  if (range) {
    updateSlider(range.value || 50);
    range.addEventListener('input', function (e) {
      updateSlider(e.target.value);
    });
    range.addEventListener('change', function (e) {
      updateSlider(e.target.value);
    });
  }

  if (baContainer) {
    var dragging = false;

    var updateFromClientX = function (clientX) {
      var rect = baContainer.getBoundingClientRect();
      if (!rect.width) return;
      var pct = ((clientX - rect.left) / rect.width) * 100;
      updateSlider(pct);
    };

    baContainer.addEventListener('pointerdown', function (e) {
      dragging = true;
      updateFromClientX(e.clientX);
      if (baContainer.setPointerCapture && e.pointerId !== undefined) {
        try {
          baContainer.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    });

    baContainer.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });

    var stopDrag = function () {
      dragging = false;
    };

    baContainer.addEventListener('pointerup', stopDrag);
    baContainer.addEventListener('pointercancel', stopDrag);

    baContainer.addEventListener(
      'touchstart',
      function (e) {
        if (e.touches && e.touches.length > 0) {
          dragging = true;
          updateFromClientX(e.touches[0].clientX);
        }
      },
      { passive: true }
    );

    baContainer.addEventListener(
      'touchmove',
      function (e) {
        if (!dragging || !e.touches || e.touches.length === 0) return;
        updateFromClientX(e.touches[0].clientX);
      },
      { passive: true }
    );

    baContainer.addEventListener('touchend', stopDrag);
  }

  if (tabs.length && beforeImg && afterImg) {
    var activeTabClass =
      'ba-tab rounded-full px-5 py-2 font-label text-label-lg bg-light-primary-container text-light-on-primary-container transition-colors duration-state-change';
    var inactiveTabClass =
      'ba-tab rounded-full px-5 py-2 font-label text-label-lg bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change';

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var idx = parseInt(tab.getAttribute('data-ba-index'), 10);
        if (pairs[idx]) {
          beforeImg.src = pairs[idx].before;
          beforeImg.alt = pairs[idx].beforeAlt;
          afterImg.src = pairs[idx].after;
          afterImg.alt = pairs[idx].afterAlt;
        }
        tabs.forEach(function (t) {
          var active = t === tab;
          t.setAttribute('aria-selected', active ? 'true' : 'false');
          t.className = active ? activeTabClass : inactiveTabClass;
        });
      });
    });
  }

  /* -------------------------------------------------------------------------
     4. FAQ Accordion Group (Cross-browser single-open behavior)
  ------------------------------------------------------------------------- */
  var faqGroup = document.querySelector('[data-component-id="accordion-group"]');
  if (faqGroup) {
    var faqItems = faqGroup.querySelectorAll('details');
    faqItems.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (item.open) {
          faqItems.forEach(function (other) {
            if (other !== item && other.open) {
              other.open = false;
            }
          });
        }
      });
    });
  }

  /* -------------------------------------------------------------------------
     5. Scroll Reveal Animations (Respects prefers-reduced-motion)
  ------------------------------------------------------------------------- */
  var revealItems = document.querySelectorAll('.reveal-item');
  if (revealItems.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach(function (el) {
        el.classList.add('is-visible');
      });
    } else {
      var viewH = window.innerHeight || document.documentElement.clientHeight;
      revealItems.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < viewH * 0.95) {
          el.classList.add('is-visible');
        }
      });

      var obs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );

      revealItems.forEach(function (el) {
        if (!el.classList.contains('is-visible')) {
          obs.observe(el);
        }
      });
    }
  }
})();
