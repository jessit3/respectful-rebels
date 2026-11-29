/* Fix-up for the 12 Days of Rebels taster on rebels.quest/freebie (FEA Create page).
   Loaded by one <script src> line in that page. Edit here, push to GitHub, done.
   - Countdown and wording: gifts open at midnight in each visitor's own time (1 Dec 2026)
   - Adds INTL Education link-in-bio to the header and footer */
(function () {
  var BIO = 'https://go.intl.education/bio';
  var START = new Date(2026, 11, 1).getTime(); // local midnight, 1 December 2026

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(t) {
    try { return new Date(t).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }); }
    catch (e) { return new Date(t).toString(); }
  }
  function cd() {
    var s = Math.max(0, Math.floor((START - Date.now()) / 1000)),
      d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    return (d ? d + 'd ' : '') + pad(h) + ':' + pad(m) + ':' + pad(s % 60);
  }

  var REPL = [
    [/12:00 am New Zealand time/g, 'midnight, your time'],
    [/ ?That is 11:00 am on 30 November in the UK, 6:00 am Eastern and 3:00 am Pacific\./g, '']
  ];

  function fixText(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var v = n.nodeValue, o = v;
      for (var i = 0; i < REPL.length; i++) v = v.replace(REPL[i][0], REPL[i][1]);
      if (v !== o) n.nodeValue = v;
    }
  }

  function fixCountdown() {
    if (Date.now() >= START) return;
    var panels = document.querySelectorAll('section.count');
    for (var i = 0; i < panels.length; i++) {
      var p = panels[i];
      if (!p.getAttribute('data-ie')) {
        p.setAttribute('data-ie', '1');
        p.innerHTML = '<p class="eyebrow">The full 12 Days opens in</p>' +
          '<div class="clock" data-ie-clock="1" aria-hidden="true">' + cd() + '</div>' +
          '<p class="small mute" style="margin:0">Day 1 opens at midnight, your time. That is <b>' + fmt(START) + '</b>.</p>';
      } else {
        var c = p.querySelector('[data-ie-clock]');
        if (c && c.textContent !== cd()) c.textContent = cd();
      }
    }
  }

  function link(text, cls) {
    var a = document.createElement('a');
    a.href = BIO; a.target = '_blank'; a.rel = 'noopener';
    a.className = cls; a.textContent = text;
    return a;
  }

  function fixLinks() {
    var headers = document.querySelectorAll('header.hud');
    for (var i = 0; i < headers.length; i++) {
      var h = headers[i];
      if (h.querySelector('.ie-head')) continue;
      var nav = h.querySelector('nav') || h.querySelector('.chips') || h;
      var btn = nav.querySelector('.btn');
      var a = link('INTL Edu ↗', 'ie-head');
      if (btn) nav.insertBefore(a, btn); else nav.appendChild(a);
    }
    var foots = document.querySelectorAll('.foot');
    for (var j = 0; j < foots.length; j++) {
      var f = foots[j];
      if (f.querySelector('.ie-made')) continue;
      var span = document.createElement('span');
      span.className = 'ie-made';
      span.appendChild(document.createTextNode('Made by '));
      span.appendChild(link('INTL Education CIC', 'ie-foot-link'));
      f.insertBefore(span, f.firstChild);
    }
  }

  var obs, busy = false;
  function apply() {
    if (busy) return;
    busy = true;
    if (obs) obs.disconnect();
    try { fixText(document.body); fixCountdown(); fixLinks(); } catch (e) {}
    if (obs) obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    busy = false;
  }

  function start() {
    obs = new MutationObserver(apply);
    apply();
    setInterval(apply, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
