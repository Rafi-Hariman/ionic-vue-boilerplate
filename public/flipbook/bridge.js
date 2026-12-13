/* Isolated iframe bridge: no storage, account details, or network requests. */
(function () {
  var port = null;
  var visited = new Set([cur + 1]);
  var restoring = false;
  var expectedOrigin = new URLSearchParams(location.search).get('parentOrigin');
  function send(type, fields) {
    if (port) port.postMessage(Object.assign({ type: type, version: 1 }, fields));
  }
  function progress() {
    if (!port || restoring) return;
    visited.add(cur + 1);
    send('progress', {
      progress: {
        page: cur + 1,
        total: PG.length,
        visited: Array.from(visited).sort(function (a, b) {
          return a - b;
        }),
        missions: [1, 2, 3, 4, 5].filter(function (mission) {
          return !!state[mission];
        }),
      },
    });
    if (cur === PG.length - 1) send('last-page-reached', { page: cur + 1, total: PG.length });
  }
  var originalGo = go;
  go = function (page) {
    var before = cur;
    originalGo(page);
    if (cur !== before) progress();
  };
  var originalFinish = finish;
  finish = function (mission, source) {
    var before = !!state[mission];
    originalFinish(mission, source);
    if (!before && state[mission]) progress();
  };
  addEventListener('message', function (event) {
    if (
      !expectedOrigin ||
      event.origin !== expectedOrigin ||
      event.source !== parent ||
      !event.data ||
      event.data.type !== 'flipbook:connect' ||
      event.data.version !== 1 ||
      event.ports.length !== 1
    )
      return;
    if (port) port.close();
    port = event.ports[0];
    port.onmessage = function (message) {
      var data = message.data;
      if (!data || typeof data !== 'object' || Array.isArray(data) || data.version !== 1) return;
      if (data.type === 'navigate' && Number.isInteger(data.page) && data.page >= 1 && data.page <= PG.length)
        go(data.page - 1);
      if (data.type === 'restore') {
        var p = data.progress;
        if (
          p &&
          p.total === PG.length &&
          Number.isInteger(p.page) &&
          p.page >= 1 &&
          p.page <= PG.length &&
          Array.isArray(p.visited) &&
          Array.isArray(p.missions)
        ) {
          restoring = true;
          visited = new Set(
            p.visited.filter(function (n) {
              return Number.isInteger(n) && n >= 1 && n <= PG.length;
            }),
          );
          [1, 2, 3, 4, 5].forEach(function (mission) {
            state[mission] = 0;
            $('#toc' + mission).classList.remove('done');
          });
          p.missions.forEach(function (mission) {
            if (!Number.isInteger(mission) || mission < 1 || mission > 5) return;
            state[mission] = 1;
            $('#toc' + mission).classList.add('done');
          });
          var allMissions = [1, 2, 3, 4, 5].every(function (mission) {
            return state[mission];
          });
          $('#cert').classList.toggle('lock', !allMissions);
          if (allMissions) {
            $('#cs').textContent = 'Selamat! Kamu resmi menjadi Guru Penjaga.';
          } else $('#cs').textContent = 'Selesaikan semua misi untuk membuka sertifikat.';
          go(p.page - 1);
          restoring = false;
        }
        progress();
      }
    };
    send('ready', { total: PG.length });
  });
  $('#fin').classList.add('completion-action');
  $('#fin').textContent = 'Konfirmasi selesai membaca';
  $('#fin').onclick = function () {
    if (cur !== PG.length - 1) return;
    progress();
    send('request-complete');
  };
  function scroll(delta, target) {
    if (!port || !Number.isFinite(delta)) return false;
    var remaining = delta;
    // Consume the gesture inside the book first, then hand its remainder to IonContent.
    var inner = target instanceof Element ? target.closest('.pg.cur .pgi') : null;
    if (inner) {
      var before = inner.scrollTop;
      inner.scrollTop = Math.max(0, Math.min(inner.scrollHeight - inner.clientHeight, before + delta));
      remaining -= inner.scrollTop - before;
    }
    if (Math.abs(remaining) > 0.5) send('scroll', { delta: remaining });
    return true;
  }
  document.addEventListener(
    'wheel',
    function (event) {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      var unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
      if (scroll(event.deltaY * unit, event.target)) event.preventDefault();
    },
    { passive: false },
  );
  var touch = null;
  document.addEventListener(
    'touchstart',
    function (event) {
      touch = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
    },
    { passive: true },
  );
  document.addEventListener(
    'touchmove',
    function (event) {
      if (!touch || event.touches.length !== 1) return;
      var point = event.touches[0];
      var delta = touch.y - point.clientY;
      var horizontal = Math.abs(point.clientX - touch.x);
      if (Math.abs(delta) > horizontal && scroll(delta, event.target)) {
        event.preventDefault();
        touch = { x: point.clientX, y: point.clientY };
      }
    },
    { passive: false },
  );
  document.addEventListener(
    'touchend',
    function () {
      touch = null;
    },
    { passive: true },
  );
  document.addEventListener(
    'touchcancel',
    function () {
      touch = null;
    },
    { passive: true },
  );
})();
