(function () {
  "use strict";

  var L = window.RelojLogic;
  var KEY = "reloj30_state_v1";
  var NS = "http://www.w3.org/2000/svg";

  // ---------- geometría de los dígitos de 7 segmentos (viewBox 64 x 112) ----------
  function H(cy) { return [[10, cy], [15, cy - 5], [49, cy - 5], [54, cy], [49, cy + 5], [15, cy + 5]]; }
  function V(cx, cy) {
    return [[cx, cy - 23.5], [cx + 5, cy - 18.5], [cx + 5, cy + 18.5],
            [cx, cy + 23.5], [cx - 5, cy + 18.5], [cx - 5, cy - 18.5]];
  }
  var SEGS = { a: H(6), b: V(58, 31), c: V(58, 81), d: H(106), e: V(6, 81), f: V(6, 31), g: H(56) };
  var NAMES = ["a", "b", "c", "d", "e", "f", "g"];
  var ON = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];

  function svgRoot(w, h, cls) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 " + w + " " + h);
    s.setAttribute("class", cls);
    s.setAttribute("aria-hidden", "true");
    return s;
  }
  function poly(pts) {
    var p = document.createElementNS(NS, "polygon");
    p.setAttribute("points", pts.map(function (q) { return q[0] + "," + q[1]; }).join(" "));
    return p;
  }
  function dot(cx, cy) {
    var c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", cx); c.setAttribute("cy", cy); c.setAttribute("r", 5.5);
    return c;
  }

  function buildDigit() {
    var wrap = document.createElement("div");
    wrap.className = "digit";
    var ghost = svgRoot(64, 112, "ghost");
    var lit = svgRoot(64, 112, "lit");
    var polys = {};
    NAMES.forEach(function (k) {
      ghost.appendChild(poly(SEGS[k]));
      var p = poly(SEGS[k]);
      p.style.display = "none";
      lit.appendChild(p);
      polys[k] = p;
    });
    wrap.appendChild(ghost);
    wrap.appendChild(lit);
    return { el: wrap, polys: polys, val: -1 };
  }

  function buildColon() {
    var wrap = document.createElement("div");
    wrap.className = "colon";
    var ghost = svgRoot(20, 112, "ghost");
    var lit = svgRoot(20, 112, "lit");
    ghost.appendChild(dot(10, 38)); ghost.appendChild(dot(10, 74));
    lit.appendChild(dot(10, 38)); lit.appendChild(dot(10, 74));
    wrap.appendChild(ghost);
    wrap.appendChild(lit);
    return { el: wrap, lit: lit };
  }

  function setDigit(d, n) {
    if (d.val === n) return;
    d.val = n;
    var on = ON[n];
    NAMES.forEach(function (k) { d.polys[k].style.display = on.indexOf(k) >= 0 ? "" : "none"; });
  }

  // ---------- estado persistente ----------
  function loadState(now) {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY));
      if (raw && Array.isArray(raw.tickets) && typeof raw.day === "string") {
        var tickets = raw.tickets
          .filter(function (t) { return t && typeof t.ts === "number" && isFinite(t.ts); })
          .slice(0, L.MAX_TICKETS)
          .map(function (t) { return { ts: t.ts }; });
        return { tickets: tickets, day: raw.day };
      }
    } catch (e) { /* estado corrupto o sin almacenamiento: se empieza limpio */ }
    return { tickets: [], day: L.dayKey(now) };
  }
  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* sin almacenamiento */ }
  }

  // ---------- elementos ----------
  var clockEl = document.getElementById("clock");
  var dayName = document.getElementById("dayName");
  var dayDate = document.getElementById("dayDate");
  var startBtn = document.getElementById("startBtn");
  var hint = document.getElementById("hint");
  var ticketsEl = document.getElementById("tickets");

  var digits = [];
  var colons = [];
  var state = loadState(new Date());
  var lastDayKey = "";

  function buildClock() {
    for (var i = 0; i < 6; i++) {
      digits.push(buildDigit());
      clockEl.appendChild(digits[i].el);
      if (i === 1 || i === 3) {
        var c = buildColon();
        colons.push(c);
        clockEl.appendChild(c.el);
      }
    }
  }

  function paintClock(now) {
    var t = L.pad2(now.getHours()) + L.pad2(now.getMinutes()) + L.pad2(now.getSeconds());
    for (var i = 0; i < 6; i++) setDigit(digits[i], +t.charAt(i));
    var visible = now.getSeconds() % 2 === 0 ? "visible" : "hidden";
    colons.forEach(function (c) { c.lit.style.visibility = visible; });
  }

  function paintDay(now) {
    dayName.textContent = L.nombreDia(now).toUpperCase();
    dayDate.textContent = L.fechaCorta(now);
  }

  function updateHint() {
    var full = state.tickets.length >= L.MAX_TICKETS;
    hint.textContent = full
      ? "Tickets llenos: al presionar INICIAR se borran y se registra uno nuevo."
      : "Registra la hora actual + 30 minutos";
    hint.className = full ? "hint hint--warn" : "hint";
  }

  function renderTickets(newIdx) {
    var html = "";
    for (var i = 0; i < L.MAX_TICKETS; i++) {
      var t = state.tickets[i];
      if (!t) {
        html += '<div class="slot">TICKET ' + (i + 1) + " · VACÍO</div>";
        continue;
      }
      var d = new Date(t.ts);
      html += '<article class="ticket' + (i === newIdx ? " ticket--new" : "") + '">' +
        '<div class="ticket__head"><span>TICKET ' + (i + 1) + "</span><span>+30 MIN</span></div>" +
        '<div class="ticket__body">' +
        '<div class="ticket__time">' + L.horaCompleta(d) + "</div>" +
        '<div class="ticket__date">' + L.fechaLarga(d) + "</div>" +
        "</div></article>";
    }
    ticketsEl.innerHTML = html;
    updateHint();
  }

  // ---------- reloj ----------
  function tick() {
    var now = new Date();
    paintClock(now);
    var key = L.dayKey(now);
    if (key !== lastDayKey) {
      lastDayKey = key;
      paintDay(now);
      var next = L.rebaseToToday(state, now);
      if (next !== state) {
        state = next;
        saveState();
        renderTickets();
      }
    }
  }

  function loop() {
    tick();
    setTimeout(loop, 1000 - (Date.now() % 1000) + 15);
  }

  // ---------- botón INICIAR ----------
  startBtn.addEventListener("click", function () {
    var now = new Date();
    state = L.rebaseToToday(state, now);
    state = L.addTicket(state, now.getTime());
    saveState();
    renderTickets(state.tickets.length - 1);
  });

  // ---------- arranque ----------
  buildClock();
  renderTickets();
  loop();
  document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });
  window.addEventListener("pageshow", tick);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./service-worker.js").catch(function () {});
    });
  }
})();
