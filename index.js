(function () {
  'use strict';

  // 1. Logo image fallback if opened outside the asset folder
  var logoImg = document.getElementById('brand-logo');
  var logoFallback = document.getElementById('brand-fallback');
  if (logoImg && logoFallback) {
    logoImg.addEventListener('error', function () {
      logoImg.style.display = 'none';
      logoFallback.style.display = 'inline-flex';
    });
  }

  // 2. Footer copyright year
  var yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 3. Header Notify button focus/scroll
  var headerNotifyBtn = document.getElementById('header-notify-btn');
  if (headerNotifyBtn) {
    headerNotifyBtn.addEventListener('click', function () {
      var input = document.getElementById('waitlist-email');
      if (input) {
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(function () {
          input.focus();
        }, 220);
        return;
      }
      var section = document.getElementById('notify');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  // 4. Interactive JS Constellation Particles (particles.js-style)
  (function initParticles() {
    var canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var nodeColors = [
      'rgba(15, 23, 42, 0.24)',
      'rgba(100, 116, 139, 0.28)',
      'rgba(124, 58, 237, 0.34)',
      'rgba(14, 165, 233, 0.30)',
    ];

    var width = 0;
    var height = 0;
    var dpr = 1;
    var animationFrameId = 0;
    var particles = [];
    var pointer = { x: -9999, y: -9999, active: false };

    function createParticles(w, h) {
      var area = w * h;
      var count = Math.min(80, Math.max(30, Math.floor(area / 17000)));
      var list = [];
      for (var i = 0; i < count; i++) {
        var angle = (i * 2.39996) % (Math.PI * 2);
        var speed = 0.22 + (i % 5) * 0.07;
        var colorIndex = i % 6 === 0 ? 2 : i % 8 === 0 ? 3 : i % 2;
        list.push({
          x: (((i * 7919) % 1000) / 1000) * w,
          y: (((i * 6271) % 1000) / 1000) * h,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: i % 4 === 0 ? 2.6 : 1.9,
          color: nodeColors[colorIndex],
        });
      }
      return list;
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width || window.innerWidth);
      height = Math.max(1, rect.height || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles = createParticles(width, height);
    }

    function drawFrame(animate) {
      ctx.clearRect(0, 0, width, height);

      var linkDistance = width < 640 ? 115 : 150;
      var pointerDistance = 175;
      var i, j, p, a, b, dx, dy, distSq, dist, alpha, force;

      if (animate) {
        for (i = 0; i < particles.length; i++) {
          p = particles[i];
          if (pointer.active) {
            dx = p.x - pointer.x;
            dy = p.y - pointer.y;
            distSq = dx * dx + dy * dy;
            if (distSq > 1 && distSq < pointerDistance * pointerDistance) {
              dist = Math.sqrt(distSq);
              force = ((pointerDistance - dist) / pointerDistance) * 0.04;
              p.x += (dx / dist) * force * 8;
              p.y += (dy / dist) * force * 8;
            }
          }

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) {
            p.x = 0;
            p.vx = Math.abs(p.vx);
          } else if (p.x > width) {
            p.x = width;
            p.vx = -Math.abs(p.vx);
          }

          if (p.y < 0) {
            p.y = 0;
            p.vy = Math.abs(p.vy);
          } else if (p.y > height) {
            p.y = height;
            p.vy = -Math.abs(p.vy);
          }
        }
      }

      ctx.lineWidth = 0.85;
      for (i = 0; i < particles.length; i++) {
        a = particles[i];
        for (j = i + 1; j < particles.length; j++) {
          b = particles[j];
          dx = a.x - b.x;
          dy = a.y - b.y;
          distSq = dx * dx + dy * dy;
          if (distSq < linkDistance * linkDistance) {
            dist = Math.sqrt(distSq);
            alpha = (1 - dist / linkDistance) * 0.22;
            ctx.strokeStyle = 'rgba(100, 116, 139, ' + alpha.toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        if (pointer.active) {
          var pdx = a.x - pointer.x;
          var pdy = a.y - pointer.y;
          var pDistSq = pdx * pdx + pdy * pdy;
          if (pDistSq < pointerDistance * pointerDistance) {
            var pDist = Math.sqrt(pDistSq);
            var pAlpha = (1 - pDist / pointerDistance) * 0.34;
            ctx.strokeStyle = 'rgba(124, 58, 237, ' + pAlpha.toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      for (i = 0; i < particles.length; i++) {
        p = particles[i];
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function tick() {
      drawFrame(true);
      animationFrameId = window.requestAnimationFrame(tick);
    }

    resize();
    if (prefersReducedMotion) {
      drawFrame(false);
    } else {
      animationFrameId = window.requestAnimationFrame(tick);
    }

    window.addEventListener('resize', resize);
    window.addEventListener(
      'pointermove',
      function (event) {
        var rect = canvas.getBoundingClientRect();
        pointer.x = event.clientX - rect.left;
        pointer.y = event.clientY - rect.top;
        pointer.active =
          pointer.x >= 0 &&
          pointer.x <= rect.width &&
          pointer.y >= 0 &&
          pointer.y <= rect.height;
      },
      { passive: true },
    );
    document.addEventListener('mouseleave', function () {
      pointer.active = false;
    });
    window.addEventListener('beforeunload', function () {
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
    });
  })();

  // 5. 12-Day Countdown Timer (December 15, 2026 8:00 PM NPT)
  (function initCountdown() {
    var TARGET_ISO = '2026-12-15T20:00:00+05:45';
    var targetMs = Date.parse(TARGET_ISO);

    var timerEl = document.getElementById('countdown-timer');
    var daysEl = document.getElementById('cd-days');
    var hoursEl = document.getElementById('cd-hours');
    var minutesEl = document.getElementById('cd-minutes');
    var secondsEl = document.getElementById('cd-seconds');
    var captionEl = document.getElementById('cd-caption');

    function pad(val) {
      var safe = Math.max(0, Math.floor(val));
      return safe < 10 ? '0' + safe : String(safe);
    }

    function formatLabel(ms) {
      try {
        var date = new Date(ms);
        var datePart = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Kathmandu',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }).format(date);
        var timePart = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Kathmandu',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }).format(date);
        return 'Target Launch · ' + datePart + ' · ' + timePart + ' NPT (Kathmandu)';
      } catch (e) {
        return 'Target Launch · December 15, 2026 · 8:00 PM NPT (Kathmandu)';
      }
    }

    function update() {
      var diffMs = targetMs - Date.now();
      var isExpired = !isFinite(diffMs) || diffMs <= 0;
      var totalSeconds = isExpired ? 0 : Math.floor(diffMs / 1000);
      var days = Math.floor(totalSeconds / 86400);
      var hours = Math.floor((totalSeconds % 86400) / 3600);
      var minutes = Math.floor((totalSeconds % 3600) / 60);
      var seconds = totalSeconds % 60;

      if (daysEl) daysEl.textContent = pad(days);
      if (hoursEl) hoursEl.textContent = pad(hours);
      if (minutesEl) minutesEl.textContent = pad(minutes);
      if (secondsEl) secondsEl.textContent = pad(seconds);

      if (timerEl) {
        timerEl.setAttribute(
          'aria-label',
          'Countdown to portal launch: ' +
            days +
            ' days, ' +
            hours +
            ' hours, ' +
            minutes +
            ' minutes, ' +
            seconds +
            ' seconds',
        );
      }

      if (captionEl) {
        captionEl.textContent = isExpired
          ? 'Portal launch window reached · Kathmandu, Nepal'
          : formatLabel(targetMs);
      }
    }

    update();
    window.setInterval(update, 1000);
  })();

  // 6. Waitlist Notification Form with Validation & LocalStorage Persistence
  (function initWaitlist() {
    var STORAGE_KEY = 'taxnepal_waitlist_email_v1';
    var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var form = document.getElementById('waitlist-form');
    var input = document.getElementById('waitlist-email');
    var hintEl = document.getElementById('waitlist-hint');
    var errorEl = document.getElementById('waitlist-error');
    var confirmBox = document.getElementById('waitlist-confirmation');
    var savedEmailEl = document.getElementById('waitlist-saved-email');
    var resetBtn = document.getElementById('waitlist-reset-btn');

    function validate(raw) {
      var normalized = String(raw || '').trim().toLowerCase();
      if (!normalized) {
        return { valid: false, normalized: normalized, error: 'Please enter your email address.' };
      }
      if (!EMAIL_PATTERN.test(normalized)) {
        return { valid: false, normalized: normalized, error: 'Please enter a valid email address.' };
      }
      return { valid: true, normalized: normalized };
    }

    function showError(msg) {
      if (errorEl) {
        errorEl.textContent = msg;
        errorEl.classList.remove('hidden');
      }
      if (hintEl) hintEl.classList.add('hidden');
      if (input) {
        input.classList.add('is-invalid');
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', 'waitlist-error');
      }
    }

    function clearError() {
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.add('hidden');
      }
      if (hintEl) hintEl.classList.remove('hidden');
      if (input) {
        input.classList.remove('is-invalid');
        input.setAttribute('aria-invalid', 'false');
        input.setAttribute('aria-describedby', 'waitlist-hint');
      }
    }

    function showConfirmed(email) {
      if (savedEmailEl) savedEmailEl.textContent = email;
      if (form) form.classList.add('hidden');
      if (confirmBox) confirmBox.classList.remove('hidden');
    }

    function showForm() {
      if (confirmBox) confirmBox.classList.add('hidden');
      if (form) form.classList.remove('hidden');
      clearError();
    }

    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        var check = validate(stored);
        if (check.valid) {
          showConfirmed(check.normalized);
        }
      }
    } catch (e) {
      // Ignore private-mode storage errors
    }

    if (input) {
      input.addEventListener('input', function () {
        if (errorEl && !errorEl.classList.contains('hidden')) {
          clearError();
        }
      });
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var result = validate(input ? input.value : '');
        if (!result.valid) {
          showError(result.error);
          return;
        }
        try {
          window.localStorage.setItem(STORAGE_KEY, result.normalized);
        } catch (e) {
          // Ignore storage quota errors
        }
        if (input) input.value = '';
        clearError();
        showConfirmed(result.normalized);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch (e) {
          // Ignore storage errors
        }
        showForm();
        if (input) input.focus();
      });
    }
  })();

  // 7. Quick-Copy Contact Buttons
  (function initCopyButtons() {
    var buttons = document.querySelectorAll('.btn-copy');
    var timers = new WeakMap();

    function copyText(value) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(value).then(
          function () {
            return true;
          },
          function () {
            return fallbackCopy(value);
          },
        );
      }
      return Promise.resolve(fallbackCopy(value));
    }

    function fallbackCopy(value) {
      try {
        var textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        return ok;
      } catch (e) {
        return false;
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var value = btn.getAttribute('data-copy');
        if (!value) return;

        copyText(value).then(function (ok) {
          if (!ok) return;
          var idleIcon = btn.querySelector('.copy-icon-idle');
          var doneIcon = btn.querySelector('.copy-icon-done');
          var label = btn.querySelector('.copy-label');

          if (idleIcon) idleIcon.classList.add('hidden');
          if (doneIcon) doneIcon.classList.remove('hidden');
          if (label) label.textContent = 'Copied';

          var prevTimer = timers.get(btn);
          if (prevTimer) window.clearTimeout(prevTimer);

          timers.set(
            btn,
            window.setTimeout(function () {
              if (idleIcon) idleIcon.classList.remove('hidden');
              if (doneIcon) doneIcon.classList.add('hidden');
              if (label) label.textContent = 'Copy';
            }, 2000),
          );
        });
      });
    });
  })();
})();
