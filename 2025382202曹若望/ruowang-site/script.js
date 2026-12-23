(function () {
  var slides = [].slice.call(document.querySelectorAll('.slide'));
  var dots = [].slice.call(document.querySelectorAll('.dots a'));
  var counter = document.getElementById('cur');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var index = -1;

  function setActive(i) {
    if (i < 0 || i === index) return;
    index = i;
    dots.forEach(function (d, k) {
      d.classList.toggle('on', k === i);
    });
    if (counter) counter.textContent = String(i + 1).padStart(2, '0');
    var light = slides[i].classList.contains('quote') || slides[i].classList.contains('contact');
    document.body.classList.toggle('on-light', light);
  }

  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    slides[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && en.intersectionRatio > 0.5) {
          setActive(slides.indexOf(en.target));
        }
      });
    }, { threshold: [0.55] });
    slides.forEach(function (s) { io.observe(s); });
  } else {
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset;
      var best = 0;
      slides.forEach(function (s, i) {
        if (Math.abs(s.offsetTop - y) < Math.abs(slides[best].offsetTop - y)) best = i;
      });
      setActive(best);
    }, { passive: true });
  }

  dots.forEach(function (d, i) {
    d.addEventListener('click', function (e) {
      e.preventDefault();
      go(i);
    });
  });

  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      go(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      go(slides.length - 1);
    }
  });

  var toast = document.getElementById('toast');
  var timer = null;
  function say(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('on'); }, 2000);
  }

  [].slice.call(document.querySelectorAll('[data-copy]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          say('邮箱已复制：' + text);
        }).catch(function () { fallback(text); });
      } else {
        fallback(text);
      }
    });
  });

  function fallback(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    say(ok ? '邮箱已复制：' + text : '复制没成功，请手动选中邮箱');
  }

  setActive(0);
})();
