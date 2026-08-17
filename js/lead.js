/* CancelComply — lead capture.
 * Tries POST /api/lead (the local `server.py` handler appends to leads/leads.json).
 * On static hosts (GitHub Pages etc.) the POST 404s -> falls back to storing the
 * lead in localStorage and queues it for later hook-up (Formspree/Buttondown).
 * Never fabricates leads: only records what the form actually submits.
 */
(function () {
  'use strict';

  var LS_KEY = 'cancelcomply_leads_v1';

  function nowISO() { return new Date().toISOString(); }

  function urlFor(path) {
    // Support both site deployed at root and under /cancelcomply/ subpath.
    var base = (window.location.pathname || '/');
    if (base.indexOf('cancelcomply') !== -1) {
      return window.location.origin + '/' + base.split('/').filter(Boolean).slice(0, 1).join('/') + '/' + path;
    }
    return window.location.origin + '/' + path;
  }

  function queueLead(lead) {
    try {
      var arr = [];
      try { arr = JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch (e) { arr = []; }
      arr.push(lead);
      localStorage.setItem(LS_KEY, JSON.stringify(arr));
    } catch (e) { /* storage unavailable; nothing we can do statically */ }
  }

  function postLead(lead) {
    return fetch(urlFor('api/lead'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead)
    }).then(function (r) {
      if (!r.ok) throw new Error('status ' + r.status);
      return r.json();
    });
  }

  function capture(opts, cb) {
    opts = opts || {};
    var lead = {
      email: (opts.email || '').trim().toLowerCase(),
      source: opts.source || 'scorecard',
      page: window.location.pathname,
      captured_at: nowISO()
    };
    if (!lead.email || lead.email.indexOf('@') < 1) {
      if (cb) cb({ ok: false, error: 'invalid email' });
      return;
    }
    postLead(lead).then(function (res) {
      if (cb) cb({ ok: true, queued: false, server: res });
    }).catch(function () {
      queueLead(lead); // static host fallback
      if (cb) cb({ ok: true, queued: true, server: null });
    });
  }

  function queuedCount() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]').length; } catch (e) { return 0; }
  }

  window.CancelComplyLead = { capture: capture, queuedCount: queuedCount };
})();