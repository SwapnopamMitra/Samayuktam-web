(function () {
  var root = document.querySelector('.fp');
  if (!root) return;

  function flash(btn, cls) {
    btn.classList.add(cls);
    clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.classList.remove(cls); }, 1600);
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      ok ? resolve() : reject();
    });
  }

  root.querySelectorAll('.fp-copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var code = btn.parentNode.querySelector('code');
      copy(code.textContent.trim()).then(function () { flash(btn, 'done'); });
    });
  });

  var all = root.querySelector('.fp__all');
  if (all) {
    all.addEventListener('click', function () {
      var lines = Array.prototype.map.call(root.querySelectorAll('.fp-cmd code'), function (c) { return c.textContent.trim(); });
      copy(lines.join('\n')).then(function () {
        var label = all.querySelector('span');
        var prev = label.textContent;
        label.textContent = 'Copied';
        flash(all, 'done');
        setTimeout(function () { label.textContent = prev; }, 1600);
      });
    });
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { root.classList.add('in'); io.disconnect(); }
      });
    }, { threshold: 0.12 });
    io.observe(root);
  } else {
    root.classList.add('in');
  }
})();
