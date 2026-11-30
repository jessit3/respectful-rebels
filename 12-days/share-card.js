/* 12 Days of Rebels: share picture generator.
   Draws a 1080x1080 PNG in the browser: the tree with 12 doors, the chosen day's door open
   with its Rebel badge inside, the day's share line and the challenge link.
   Used by the full-pack page and the rebels.quest taster (via taster-fix.js).
   window.RebelShare.make(n, shareText) -> Promise<{url, file}> */
(function () {
  if (window.RebelShare) return;
  var OUT = '#2b1a12', GOLD = '#fbbf1c', NIGHT = '#0f2233', TEAL = '#05ABC4';
  var ARCH = ['Advocate', 'Inquirer', 'Connector', 'Trailblazer', 'Pathfinder', 'Innovator', 'Catalyst', 'Explorer', 'Skills lab', 'Story lab', 'Goals lab', 'Changemaker'];
  var SIG = { 1: 'adv', 2: 'inq', 3: 'con', 4: 'tra', 5: 'pat', 6: 'inn', 7: 'cat', 8: 'exp', 12: 'chg' };
  var DOOR = ['#3bb8e8', '#7fb83a', '#e5322d', '#f4c542', '#b57be0', '#1aa5b8', '#ff8a5b', '#f4c542', '#1d6fa5', '#e5322d', '#7a45b8', '#fbbf1c'];
  // door centres (x, y) for days 1 to 12, top of the tree to the bottom
  var POS = [[540, 345], [480, 465], [600, 465], [420, 575], [540, 575], [660, 575], [400, 680], [540, 680], [680, 680], [360, 780], [540, 780], [720, 780]];
  var STROKE = 'fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"';
  var cache = {};

  function label(n) { var a = ARCH[n - 1]; return /lab$/.test(a) ? a : 'The ' + a; }

  function icon(n) {
    if (SIG[n]) {
      var el = document.getElementById('g-' + SIG[n]);
      if (el) { var c = el.cloneNode(true); c.removeAttribute('id'); return c.outerHTML; }
    }
    if (n === 9) return '<g ' + STROKE + '><rect x="-17" y="-8" width="34" height="22" rx="3"/><path d="M-7 -8L-7 -14L7 -14L7 -8M-17 2L17 2"/></g>';
    if (n === 10) return '<g ' + STROKE + '><path d="M0 -19Q12 -6 9 6Q7 15 0 16Q-7 15 -9 6Q-11 -4 -3 -10Q-2 -3 2 -1Q4 -9 0 -19Z"/><path d="M-14 19L14 19"/></g>';
    if (n === 11) return '<g ' + STROKE + '><path d="M6 -17A15 15 0 1 0 16 7A11 11 0 1 1 6 -17Z"/><path d="M-11 -15L-9 -10L-4 -9L-9 -7L-11 -2L-13 -7L-18 -9L-13 -10Z"/></g>';
    // fallback star
    return '<g ' + STROKE + '><path d="M0 -19L5 -6L19 -6L8 3L12 17L0 9L-12 17L-8 3L-19 -6L-5 -6Z"/></g>';
  }

  function sparkle(x, y, r) {
    return '<path d="M' + x + ' ' + (y - r) + 'L' + (x + r * .28) + ' ' + (y - r * .28) + 'L' + (x + r) + ' ' + y + 'L' + (x + r * .28) + ' ' + (y + r * .28) + 'L' + x + ' ' + (y + r) + 'L' + (x - r * .28) + ' ' + (y + r * .28) + 'L' + (x - r) + ' ' + y + 'L' + (x - r * .28) + ' ' + (y - r * .28) + 'Z" fill="' + GOLD + '"/>';
  }

  function closedDoor(k) {
    var p = POS[k - 1], c = DOOR[k - 1];
    return '<g transform="translate(' + p[0] + ' ' + p[1] + ')">' +
      '<rect x="-37" y="-42" width="74" height="84" rx="9" fill="' + c + '" stroke="' + OUT + '" stroke-width="3"/>' +
      '<rect x="-29" y="-34" width="58" height="68" rx="6" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="2"/>' +
      '<circle cx="0" cy="-4" r="17" fill="#ffffff" stroke="' + OUT + '" stroke-width="2"/>' +
      '<text x="0" y="3" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="20" fill="' + OUT + '">' + k + '</text>' +
      '<circle cx="24" cy="22" r="3.5" fill="' + GOLD + '" stroke="' + OUT + '" stroke-width="1.5"/></g>';
  }

  function openDoor(n) {
    var p = POS[n - 1], c = DOOR[n - 1];
    return '<g transform="translate(' + p[0] + ' ' + p[1] + ') scale(1.7)">' +
      '<circle r="62" fill="url(#glow)"/>' +
      // frame and glowing inside
      '<rect x="-37" y="-42" width="74" height="84" rx="9" fill="url(#inside)" stroke="' + OUT + '" stroke-width="3"/>' +
      '<circle cx="0" cy="0" r="27" fill="#fffaf0" stroke="' + GOLD + '" stroke-width="3.5"/>' +
      '<g style="color:' + OUT + '" transform="scale(1.05)">' + icon(n) + '</g>' +
      // door swung open on its left hinge
      '<path d="M-37 -42L-62 -50L-62 50L-37 42Z" fill="' + c + '" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="-56" cy="10" r="3" fill="' + GOLD + '" stroke="' + OUT + '" stroke-width="1.2"/>' +
      '<text x="-49.5" y="-18" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="13" fill="#ffffff" stroke="' + OUT + '" stroke-width=".6">' + n + '</text>' +
      sparkle(44, -40, 9) + sparkle(-70, -58, 6) + sparkle(50, 38, 6) + '</g>';
  }

  function svg(n) {
    var stars = '', i;
    var sp = [[70, 90], [160, 210], [960, 120], [1010, 260], [90, 420], [995, 470], [130, 640], [975, 690], [260, 140], [830, 210], [60, 780], [1020, 840]];
    for (i = 0; i < sp.length; i++) stars += '<circle cx="' + sp[i][0] + '" cy="' + sp[i][1] + '" r="' + (2 + i % 3) + '" fill="#ffffff" opacity="' + (.35 + (i % 4) * .12) + '"/>';
    var doors = '';
    for (i = 1; i <= 12; i++) if (i !== n) doors += closedDoor(i);
    var lights = '', L = [[470, 300, '#ff6b6b'], [612, 318, '#6bd6ff'], [395, 515, '#ffd166'], [690, 520, '#ff6b6b'], [330, 630, '#6bd6ff'], [748, 630, '#ffd166'], [300, 740, '#ff6b6b'], [785, 735, '#6bd6ff'], [610, 410, '#ffd166'], [460, 410, '#6bd6ff']];
    for (i = 0; i < L.length; i++) lights += '<circle cx="' + L[i][0] + '" cy="' + L[i][1] + '" r="8" fill="' + L[i][2] + '"/><circle cx="' + L[i][0] + '" cy="' + L[i][1] + '" r="15" fill="' + L[i][2] + '" opacity=".25"/>';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">' +
      '<defs><radialGradient id="glow"><stop offset="0" stop-color="#ffe58a" stop-opacity=".95"/><stop offset=".55" stop-color="#ffd166" stop-opacity=".35"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="inside"><stop offset="0" stop-color="#fff6c9"/><stop offset="1" stop-color="#f6c94a"/></radialGradient>' +
      '<radialGradient id="sky" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#1b3a55"/><stop offset="1" stop-color="' + NIGHT + '"/></radialGradient></defs>' +
      '<rect width="1080" height="1080" fill="url(#sky)"/>' + stars +
      '<ellipse cx="540" cy="905" rx="620" ry="70" fill="#cddbe6" opacity=".18"/>' +
      '<rect x="505" y="830" width="70" height="62" fill="#6b4226" stroke="' + OUT + '" stroke-width="3"/>' +
      '<polygon points="540,460 215,835 865,835" fill="#359670" stroke="#1f5e45" stroke-width="3" stroke-linejoin="round"/>' +
      '<polygon points="540,300 290,590 790,590" fill="#2f8a64" stroke="#1f5e45" stroke-width="3" stroke-linejoin="round"/>' +
      '<polygon points="540,180 355,405 725,405" fill="#2a7a58" stroke="#1f5e45" stroke-width="3" stroke-linejoin="round"/>' +
      lights + doors + openDoor(n) +
      '<g transform="translate(540 172)"><circle r="44" fill="url(#glow)"/><path d="M0 -32L9 -10L32 -10L14 4L21 27L0 13L-21 27L-14 4L-32 -10L-9 -10Z" fill="' + GOLD + '" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/></g>' +
      '</svg>';
  }

  function wrap(ctx, text, max) {
    var words = text.split(' '), lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var t = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width > max && line) { lines.push(line); line = words[i]; } else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }

  function pill(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5); ctx.closePath();
  }

  function make(n, shareText) {
    if (cache[n]) return Promise.resolve(cache[n]);
    var quote = String(shareText || '').replace(/^Day \d+:\s*/, '');
    var fontReady = (document.fonts && document.fonts.ready) ? document.fonts.ready.catch(function () {}) : Promise.resolve();
    return fontReady.then(function () {
      return new Promise(function (resolve, reject) {
        var img = new Image();
        img.onload = function () {
          try {
            var cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1080;
            var ctx = cv.getContext('2d');
            ctx.drawImage(img, 0, 0, 1080, 1080);
            var head = '"Bricolage Grotesque", "Atkinson Hyperlegible", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = GOLD; ctx.font = '700 30px ' + head;
            ctx.fillText('1 2   D A Y S   O F   R E B E L S', 540, 62);
            ctx.fillStyle = '#ffffff'; ctx.font = '800 58px ' + head;
            ctx.fillText('Day ' + n + ' · ' + label(n), 540, 126);
            if (quote) {
              ctx.font = 'italic 700 40px ' + head;
              var lines = wrap(ctx, '“' + quote + '”', 940), y0 = 960 - (lines.length - 1) * 46;
              ctx.fillStyle = '#ffffff';
              for (var i = 0; i < lines.length; i++) ctx.fillText(lines[i], 540, y0 + i * 46);
            }
            ctx.fillStyle = TEAL; pill(ctx, 205, 993, 670, 60, 30); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.font = '700 30px ' + head;
            ctx.fillText('Crack the code: rebels.quest/freebie', 540, 1033);
            cv.toBlob(function (blob) {
              if (!blob) { reject(new Error('no blob')); return; }
              var name = '12-days-of-rebels-day-' + n + '.png', file = null;
              try { file = new File([blob], name, { type: 'image/png' }); } catch (e) {}
              cache[n] = { url: URL.createObjectURL(blob), file: file, name: name };
              resolve(cache[n]);
            }, 'image/png');
          } catch (e) { reject(e); }
        };
        img.onerror = reject;
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(n));
      });
    });
  }

  function canShareFile(file) {
    try { return !!(file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })); } catch (e) { return false; }
  }

  /* Fill a share block: <div data-share-day="N" data-share-text="..."> */
  function fill(box) {
    var n = parseInt(box.getAttribute('data-share-day'), 10), text = box.getAttribute('data-share-text') || '';
    if (!n || box.getAttribute('data-share-done') === String(n)) return;
    box.setAttribute('data-share-done', String(n));
    box.innerHTML = '<a class="rs-thumb" target="_blank" rel="noopener" aria-label="Open the Day ' + n + ' share picture in a new tab"><span class="rs-wait">Making your picture…</span></a>' +
      '<div class="row rs-btns"></div>';
    make(n, text).then(function (r) {
      var a = box.querySelector('.rs-thumb');
      a.href = r.url;
      a.innerHTML = '<img src="' + r.url + '" width="260" height="260" alt="Share picture: Day ' + n + ', ' + label(n) + '. ' + text.replace(/"/g, '') + '">';
      var btns = box.querySelector('.rs-btns');
      btns.innerHTML = '<a class="btn alt" href="' + r.url + '" download="' + r.name + '">Download picture</a>' +
        (canShareFile(r.file) ? '<button type="button" class="btn alt rs-share">Share</button>' : '');
      var sb = btns.querySelector('.rs-share');
      if (sb) sb.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        navigator.share({ files: [r.file], title: '12 Days of Rebels', text: text + ' rebels.quest/freebie' }).catch(function () {});
      });
    }).catch(function () {
      box.innerHTML = '<p>“' + text.replace(/</g, '&lt;') + '”</p>';
    });
  }

  function scan() {
    var boxes = document.querySelectorAll('[data-share-day]');
    for (var i = 0; i < boxes.length; i++) fill(boxes[i]);
  }

  var css = document.createElement('style');
  css.textContent = '.rs-thumb{display:inline-block;border-radius:16px;overflow:hidden;border:2px solid rgba(0,0,0,.15);box-shadow:0 6px 18px rgba(0,0,0,.18);transition:transform .15s;line-height:0;min-width:120px;min-height:40px}' +
    '.rs-thumb:hover{transform:scale(1.03)}.rs-thumb img{display:block;width:260px;height:260px;max-width:70vw;max-height:70vw}' +
    '.rs-wait{display:inline-block;padding:12px 16px;line-height:1.4;font-size:.9rem}.rs-btns{margin-top:10px}';
  (document.head || document.documentElement).appendChild(css);

  window.RebelShare = { make: make, scan: scan, label: label };
})();
