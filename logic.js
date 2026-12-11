// Lógica pura (sin DOM): tickets, cambio de día y formatos de fecha/hora.
(function () {
  "use strict";

  var MAX_TICKETS = 2;
  var OFFSET_MS = 30 * 60 * 1000;
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
               "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function dayKey(d) {
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  // Al presionar INICIAR: si ya hay 2 tickets se borran y se registra uno nuevo.
  function addTicket(state, nowMs) {
    var tickets = state.tickets.length >= MAX_TICKETS ? [] : state.tickets.slice();
    tickets.push({ ts: nowMs + OFFSET_MS });
    return { tickets: tickets, day: state.day };
  }

  // Si cambió el día, los tickets guardados conservan su hora pero pasan a la fecha de hoy.
  function rebaseToToday(state, now) {
    var key = dayKey(now);
    if (state.day === key) return state;
    var tickets = state.tickets.map(function (t) {
      var d = new Date(t.ts);
      var n = new Date(now.getTime());
      n.setHours(d.getHours(), d.getMinutes(), d.getSeconds(), 0);
      return { ts: n.getTime() };
    });
    return { tickets: tickets, day: key };
  }

  function horaCompleta(d) {
    return pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
  }
  function nombreDia(d) { return cap(DIAS[d.getDay()]); }
  function fechaCorta(d) {
    return d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear();
  }
  function fechaLarga(d) { return nombreDia(d) + " " + fechaCorta(d); }

  var api = {
    MAX_TICKETS: MAX_TICKETS, OFFSET_MS: OFFSET_MS,
    pad2: pad2, dayKey: dayKey, addTicket: addTicket, rebaseToToday: rebaseToToday,
    horaCompleta: horaCompleta, nombreDia: nombreDia, fechaCorta: fechaCorta, fechaLarga: fechaLarga
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.RelojLogic = api;
})();
