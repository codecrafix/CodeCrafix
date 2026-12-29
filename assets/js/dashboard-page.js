(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ini(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join(''); }
  function fmtDate(v) { try { return new Date(v).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
  function inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }
  var PACKS = {
    starter: { name: 'Starter Pack', price: 799, pub: 1, tr: 0, admob: false, fast: false },
    creator: { name: 'Creator Pack', price: 999, pub: 1, tr: 0, admob: false, fast: true },
    growth: { name: 'Growth Pack', price: 1499, pub: 1, tr: 0, admob: true, fast: true },
    pro: { name: 'Pro Pack', price: 1999, pub: 2, tr: 1, admob: true, fast: true }
  };
  /* 19 Dec 2026 Vivek ka order: SAB users (purane + naye) par NEW plan terms hi chalenge —
     hosting/renewal 599/mahina per app, transfer sab plans me 599,
     Pro 1 FREE phir 599, validity/quota/update final plan ke hisab se.
     Purana system (399/199/free transfer) kahin nahi dikhega. Paid amount historical rahega. */
  var PACKS_20261216 = {
    starter: { price: 999, pub: 1, tr: 0, validity: 15, hosting: 599, trPrice: 599, upd: 1 },
    creator: { price: 1499, pub: 1, tr: 0, validity: 15, hosting: 599, trPrice: 599, upd: 2 },
    growth: { price: 1999, pub: 1, tr: 0, validity: 30, hosting: 599, trPrice: 599, upd: 3 },
    pro: { price: 2499, pub: 2, tr: 1, validity: 30, hosting: 599, trPrice: 599, upd: 5 }
  };
  var PACKS_20261217 = {
    starter: { price: 999, pub: 1, tr: 0, validity: 15, hosting: 599, trPrice: 599, upd: 1 },
    creator: { price: 1499, pub: 1, tr: 0, validity: 15, hosting: 599, trPrice: 599, upd: 2 },
    growth: { price: 1999, pub: 1, tr: 0, validity: 30, hosting: 599, trPrice: 599, upd: 3 },
    pro: { price: 2499, pub: 2, tr: 1, validity: 30, hosting: 599, trPrice: 599, upd: 5 }
  };
  /* 18 Dec 2026 11:45 IST se (Vivek ka order): Growth me 2 ki jagah 1 App/Game.
     Usse pehle kharide Growth pack par 2 publish hi rahega — purane buyer ke terms nahi badlenge. */
  var NEW_PACKS = {
    starter: { price: 999, pub: 1, tr: 0, validity: 30, hosting: 599, trPrice: 599, upd: 1 },
    creator: { price: 1499, pub: 1, tr: 0, validity: 30, hosting: 599, trPrice: 599, upd: 2 },
    growth: { price: 1999, pub: 1, tr: 0, validity: 30, hosting: 599, trPrice: 599, upd: 3 },
    pro: { price: 2499, pub: 2, tr: 1, validity: 30, hosting: 599, trPrice: 599, upd: 5 }
  };
  function packTermsOld(p) {
    if (!p || !NEW_PACKS[p.plan]) { return null; }
    var d = descOf(p), t = new Date(p.created_at).getTime();
    if (d.indexOf('[NEWPLAN:2026-12-18]') >= 0 || (!isNaN(t) && t >= new Date('2026-12-18T11:45:00+05:30').getTime())) { return NEW_PACKS[p.plan]; }
    if (d.indexOf('[NEWPLAN:2026-12-17]') >= 0 || (!isNaN(t) && t >= new Date('2026-12-17T00:00:00+05:30').getTime())) { return PACKS_20261217[p.plan]; }
    if (d.indexOf('[NEWPLAN') >= 0 || (!isNaN(t) && t >= new Date('2026-12-13T00:00:00+05:30').getTime())) { return PACKS_20261216[p.plan]; }
    return null;
  }
  function packTerms(p) {
    if (!p || !NEW_PACKS[p.plan]) { return null; }
    var o = packTermsOld(p), t = {};
    for (var k in NEW_PACKS[p.plan]) { t[k] = NEW_PACKS[p.plan][k]; }
    /* 29 Dec 2026 (Vivek): sab plans ki validity 30 din, purani bookings par bhi. */
    var paidM = descOf(p).match(/\[PAIDAMT:(\d+)\]/);
    t.price = paidM ? parseInt(paidM[1], 10) : ((o && o.price) ? o.price : PACKS[p.plan].price);
    /* Purane Creator buyers (13 Dec 2026 se pehle, Sayan/Anil) ko 2 publish quota mila tha —
       new terms ke baad bhi dusra quota baki dikhega, gayab nahi hoga. */
    if (!o && p.plan === 'creator') { t.pub = 2; }
    return t;
  }
  function isNewPack(p) { return !!packTerms(p); }
  function specOf(p) { var base = PACKS[p.plan]; var n = packTerms(p); if (!n) { return base; } return { name: base.name, price: (n.price || base.price), pub: n.pub, tr: n.tr, admob: base.admob, fast: base.fast, validity: n.validity, hosting: n.hosting, trPrice: n.trPrice, upd: n.upd, isNew: true }; }
  function validityEndOf(p) { var vt = (descOf(p).match(/\[VALIDTILL:(\d{4}-\d{2}-\d{2})\]/) || [])[1]; var n = packTerms(p); if (!n) { return vt ? new Date(vt + 'T23:59:59') : null; } var ld = liveDateOf(p); var ad = (descOf(p).match(/\[ACTIVATED:(\d{4}-\d{2}-\d{2})\]/) || [])[1]; var t = ld ? new Date(ld + 'T00:00:00').getTime() : (ad ? new Date(ad + 'T00:00:00').getTime() : new Date(p.created_at).getTime()); var end = t + n.validity * 86400000;
    /* 15 din ke purane hisab se likhi VALIDTILL date (29 Dec 2026 se pehle ki booking) 30 din se kam ho to nahi chalegi. */
    if (vt) { var vtE = new Date(vt + 'T23:59:59'); if (isNaN(end) || new Date(p.created_at).getTime() >= new Date('2026-12-29T13:15:00+05:30').getTime() || vtE.getTime() >= end) { return vtE; } }
    return isNaN(t) ? null : new Date(end); }
  function validityLeftMs(p) { var e = validityEndOf(p); return e ? e.getTime() - Date.now() : null; }
  function hostingDueOf(p) { var ld2 = liveDateOf(p); var t = ld2 ? new Date(ld2 + 'T00:00:00').getTime() : new Date(p.created_at).getTime(); if (isNaN(t)) { return null; } var due = t + 30 * 86400000; while (due <= Date.now()) { due += 30 * 86400000; } return new Date(due); }
  var LINKS = { starter: 'https://rzp.io/rzp/codecrafix-starter', creator: 'https://rzp.io/rzp/codecrafix-creator', growth: 'https://rzp.io/rzp/codecrafix-growth', pro: 'https://rzp.io/rzp/codecrafix-pro', renewal: 'https://rzp.io/rzp/codecrafix-renewal', transfer: 'https://rzp.io/rzp/codecrafix-transfer' };
  var LEGACY_LABEL = { standard: 'Play Publishing Standard — ₹799/mo', admob: 'Publishing + AdMob — ₹1,499/mo', renewal: 'Console Renewal — ₹599', transfer: 'Transfer Add-on — ₹599' };
  var STATUS_LABEL = { booked: 'Details mil gayi', 'in-progress': 'Kaam chal raha hai', published: 'LIVE ✓', completed: 'Complete', cancelled: 'Cancelled', transferred: 'Transferred ✓', expired: 'Expired' };
  function descOf(b) { return String((b && b.description) || ''); }
  function isPackBuy(b) { return !!PACKS[b.plan] && (descOf(b).indexOf('RZP:') === 0 || descOf(b).indexOf('[MANUAL:') >= 0); }
  function isAppRow(b) { return descOf(b).indexOf('PACKAPP:') === 0; }
  function appPackId(b) { var m = descOf(b).match(/^PACKAPP:([^\n]+)/); return m ? m[1].trim() : ''; }
  function liveDateOf(b) { var m = descOf(b).match(/\[LIVE:(\d{4}-\d{2}-\d{2})\]/); return m ? m[1] : null; }
  function doneDateOf(b) { var m = descOf(b).match(/\[DONE:(\d{4}-\d{2}-\d{2})\]/); return m ? m[1] : null; }
  function tagDatesOf(b, tag) { var out = [], re = new RegExp('\\[' + tag + ':(\\d{4}-\\d{2}-\\d{2})\\]', 'g'), m; var d = descOf(b); while ((m = re.exec(d))) { out.push(m[1]); } return out; }
  /* Updates: admin [UPD:date] har update par lagata hai, [UPDCOUNT:n] set kiya total. */
  function updInfoOf(b) { var dates = tagDatesOf(b, 'UPD'); var m = descOf(b).match(/\[UPDCOUNT:(\d+)\]/); return { count: m ? parseInt(m[1], 10) : dates.length, dates: dates, last: dates.length ? dates[dates.length - 1] : null }; }
  /* Quota fix (18 Dec): pack par publish mark ([PACKDONE:]/purana [DONE:]) bhi DONE count hoga. */
  function packUsedOf(p, myApps) {
    var live = (myApps || []).filter(function (a) { return a.status !== 'cancelled'; });
    var appDone = live.filter(function (a) { return !!doneDateOf(a); }).length;
    var legacy = doneDateOf(p) ? 1 : 0;
    var packDone = tagDatesOf(p, 'PACKDONE').length;
    return Math.min(specOf(p).pub, Math.max(appDone, legacy) + packDone);
  }
  /* 27 Dec 2026: transfer ho chuki entry ka plan band — validity, hosting, renewal kuch nahi. */
  function packStopped(p, myApps) {
    if (p.status === 'transferred') { return true; }
    var live = (myApps || []).filter(function (a) { return a.status !== 'cancelled'; });
    return live.length > 0 && live.length >= specOf(p).pub && live.every(function (a) { return a.status === 'transferred'; });
  }
  function transferDateOf(p, myApps) { var m = null; [p].concat(myApps || []).forEach(function (b) { var x = descOf(b).match(/\[TRANSFERRED:(\d{4}-\d{2}-\d{2})\]/); if (x) { m = x[1]; } }); return m; }
  function admobDoneOf(b) { return /\[ADMOBDONE:\d{4}-\d{2}-\d{2}\]/.test(descOf(b)); }
  function winEndOf(p) { var t = new Date(p && p.created_at).getTime(); return isNaN(t) ? null : new Date(t + 30 * 86400000); }
  function fmtCd(ms) { if (!ms || ms <= 0) { return '0 din 00:00:00'; } var sec = Math.floor(ms / 1000), d = Math.floor(sec / 86400); sec -= d * 86400; var h = Math.floor(sec / 3600); sec -= h * 3600; var m = Math.floor(sec / 60), ss = sec - m * 60; function z(n) { return (n < 10 ? '0' : '') + n; } return d + ' din ' + z(h) + ':' + z(m) + ':' + z(ss); }
  function d8Tick() {
    var now = Date.now();
    document.querySelectorAll('[data-d8-cd]').forEach(function (el) { var until = Date.parse(el.getAttribute('data-d8-cd')); if (!isNaN(until)) { el.textContent = fmtCd(until - now); } });
    document.querySelectorAll('[data-d8-twin]').forEach(function (el) {
      var until = Date.parse(el.getAttribute('data-d8-twin')); if (isNaN(until)) { return; }
      var open = until - now > 0;
      var o = el.querySelector('.d8-win-open'), c = el.querySelector('.d8-win-closed');
      if (o) { o.style.display = open ? '' : 'none'; }
      if (c) { c.style.display = open ? 'none' : ''; }
      el.classList.toggle('open', open); el.classList.toggle('closed', !open);
    });
  }
  setInterval(d8Tick, 1000);
  function cleanDesc(b) { var d = descOf(b); if (d.indexOf('RZP:') === 0) { return ''; } d = d.replace(/^PACKAPP:[^\n]*(\n|$)/, ''); d = d.replace(/\[NEWPLAN[^\]]*\]/g, ''); d = d.replace(/\[LIVE:\d{4}-\d{2}-\d{2}\]/g, '').replace(/\[UPD:\d{4}-\d{2}-\d{2}\]/g, '').replace(/\[DONE:\d{4}-\d{2}-\d{2}\]/g, '').replace(/\[PACKDONE:\d{4}-\d{2}-\d{2}\]/g, '').replace(/\[UPDCOUNT:\d+\]/g, '').replace(/\[ADMOBDONE:\d{4}-\d{2}-\d{2}\]/g, '').replace(/\[(MANUAL|MANUALEMAIL|MANUALNAME|MANUALPHONE|PAIDAMT|HOSTAMT|VALIDTILL|FREETRANSFER|ACTIVATED|ENTRY|TRANSFERRED)[^\]]*\]/g, '').trim(); return d; }
  function detailLines(b) {
    var det = [];
    var cd = cleanDesc(b);
    if (cd) { det.push('<div>' + esc(cd) + '</div>'); }
    if (b.file_links) {
      String(b.file_links).split(' | ').forEach(function (seg) {
        seg = seg.trim(); if (!seg) { return; }
        if (/^https?:\/\//i.test(seg)) { det.push('<div>📎 <a href="' + esc(seg) + '" target="_blank" rel="noopener">App files / screenshots ↗</a></div>'); }
        else if (seg.indexOf('storage:') === 0) { det.push('<div>📎 <a href="#" data-storage="' + esc(seg.slice(8)) + '">Uploaded AAB/APK file — Download ↗</a></div>'); }
        else { det.push('<div>📎 ' + esc(seg) + '</div>'); }
      });
    }
    if (b.admob_email || b.admob_app_id || b.admob_pub_id || b.admob_ad_types) {
      var am = [];
      if (b.admob_email) { am.push(esc(b.admob_email)); }
      if (b.admob_app_id) { am.push('App: ' + esc(b.admob_app_id)); }
      if (b.admob_pub_id) { am.push('Pub: ' + esc(b.admob_pub_id)); }
      if (b.admob_ad_types) { am.push('Ads: ' + esc(b.admob_ad_types)); }
      det.push('<div>📢 AdMob — ' + am.join(' · ') + '</div>');
    }
    return det;
  }
  document.getElementById('btn-logout').addEventListener('click', function () { CF_AUTH.signOut(); location.href = 'index.html'; });
  document.getElementById('btn-logout-2').addEventListener('click', function () { CF_AUTH.signOut(); location.href = 'index.html'; });
  function switchView(v) {
    var card = document.getElementById('app-form-card');
    if (v === 'submit' && card.style.display === 'none') { v = 'packs'; }
    document.querySelectorAll('.d3-item[data-view]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === v); });
    document.querySelectorAll('.d3-panel').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-panel') === v); });
    try { history.replaceState({}, '', 'dashboard.html#' + v); } catch (e) {}
  }
  document.querySelectorAll('.d3-item[data-view]').forEach(function (b) { b.addEventListener('click', function () { switchView(b.getAttribute('data-view')); window.scrollTo({ top: 0, behavior: 'smooth' }); }); });
  CF_AUTH.ensure().then(function (s) {
    if (!s || !s.user) { location.replace('login.html?next=dashboard.html'); return; }
    var u = s.user, name = CF_AUTH.displayName(u), m = u.user_metadata || {};
    document.getElementById('pf-name').textContent = name;
    document.getElementById('pf-email').textContent = u.email || '';
    document.getElementById('dash-title').textContent = 'Welcome, ' + name.split(' ')[0];
    document.getElementById('sb-name').textContent = name;
    document.getElementById('sb-email').textContent = u.email || '';
    var av = document.getElementById('pf-avatar');
    if (m.avatar_url || m.picture) { av.innerHTML = '<img src="' + esc(m.avatar_url || m.picture) + '" alt="">'; } else { av.textContent = ini(name); }
    var sbAv = document.getElementById('sb-avatar');
    if (m.avatar_url || m.picture) { sbAv.innerHTML = '<img src="' + esc(m.avatar_url || m.picture) + '" alt="">'; } else { sbAv.textContent = ini(name); }
    if (u.created_at) { try { var sd = document.getElementById('pf-since'); sd.textContent = 'Member since ' + new Date(u.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); sd.style.display = 'inline-block'; } catch (e) {} }
    function dmsg(id, text, ok) { var e = document.getElementById(id); e.textContent = text; e.className = 'd-msg ' + (ok ? 'ok' : 'err'); }
    document.getElementById('pf-f-email').value = u.email || '';
    document.getElementById('pf-f-name').value = name;
    fetch(CF_AUTH.base + '/rest/v1/profiles', { method: 'POST', headers: Object.assign({}, CF_AUTH.headers(), { Prefer: 'resolution=merge-duplicates' }), body: JSON.stringify({ id: u.id, email: u.email, full_name: name, avatar_url: m.avatar_url || m.picture || null }) })
      .then(function () { return fetch(CF_AUTH.base + '/rest/v1/profiles?id=eq.' + u.id + '&select=full_name,phone,address', { headers: CF_AUTH.headers() }); })
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        if (rows && rows[0]) {
          if (rows[0].full_name) { document.getElementById('pf-f-name').value = rows[0].full_name; }
          document.getElementById('pf-f-phone').value = rows[0].phone || '';
          document.getElementById('pf-f-address').value = rows[0].address || '';
        }
      })
      .catch(function () {});
    document.getElementById('btn-profile-save').addEventListener('click', function () {
      var nm = document.getElementById('pf-f-name').value.trim();
      var ph = document.getElementById('pf-f-phone').value.trim();
      var ad = document.getElementById('pf-f-address').value.trim();
      if (nm.length < 2) { dmsg('profile-msg', 'Naam sahi se daalo.'); return; }
      var b = document.getElementById('btn-profile-save'); b.disabled = true; b.textContent = 'Save ho raha hai…';
      fetch(CF_AUTH.base + '/auth/v1/user', { method: 'PUT', headers: CF_AUTH.headers(), body: JSON.stringify({ data: { full_name: nm } }) })
        .then(function () { return fetch(CF_AUTH.base + '/rest/v1/profiles?id=eq.' + u.id, { method: 'PATCH', headers: Object.assign({}, CF_AUTH.headers(), { Prefer: 'return=minimal' }), body: JSON.stringify({ full_name: nm, phone: ph, address: ad }) }); })
        .then(function (r) {
          b.disabled = false; b.textContent = 'Save profile';
          if (r.ok) {
            dmsg('profile-msg', 'Profile save ho gaya.', true);
            document.getElementById('pf-name').textContent = nm;
            document.getElementById('dash-title').textContent = 'Welcome, ' + nm.split(' ')[0];
            var mm = u.user_metadata || {}; if (!mm.avatar_url && !mm.picture) { document.getElementById('pf-avatar').textContent = ini(nm); document.getElementById('sb-avatar').textContent = ini(nm); } document.getElementById('sb-name').textContent = nm;
          } else { dmsg('profile-msg', 'Profile save nahi hua. Dobara try karo.'); }
        })
        .catch(function () { b.disabled = false; b.textContent = 'Save profile'; dmsg('profile-msg', 'Network error. Dobara try karo.'); });
    });
    document.getElementById('btn-pass-save').addEventListener('click', function () {
      var p1 = document.getElementById('sec-pass').value, p2 = document.getElementById('sec-pass2').value;
      if (p1.length < 6) { dmsg('sec-msg', 'Password kam se kam 6 characters ka ho.'); return; }
      if (p1 !== p2) { dmsg('sec-msg', 'Dono password match nahi ho rahe.'); return; }
      var b = document.getElementById('btn-pass-save'); b.disabled = true; b.textContent = 'Change ho raha hai…';
      fetch(CF_AUTH.base + '/auth/v1/user', { method: 'PUT', headers: CF_AUTH.headers(), body: JSON.stringify({ password: p1 }) })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          b.disabled = false; b.textContent = 'Change password';
          if (d && d.id) { dmsg('sec-msg', 'Password badal gaya.', true); document.getElementById('sec-pass').value = ''; document.getElementById('sec-pass2').value = ''; }
          else { dmsg('sec-msg', (d && (d.error_description || d.msg || d.message)) || 'Password change nahi hua.'); }
        })
        .catch(function () { b.disabled = false; b.textContent = 'Change password'; dmsg('sec-msg', 'Network error. Dobara try karo.'); });
    });
    document.getElementById('btn-forgot').addEventListener('click', function () {
      var b = document.getElementById('btn-forgot'); b.disabled = true; b.textContent = 'Bhej rahe hain…';
      fetch(CF_AUTH.base + '/auth/v1/recover?redirect_to=' + encodeURIComponent(location.origin + '/login.html?mode=reset'), { method: 'POST', headers: { apikey: CF_AUTH.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: u.email }) })
        .then(function () { b.disabled = false; b.textContent = 'Forgot password? Email reset link'; dmsg('sec-msg', 'Reset link tumhare email (' + u.email + ') par bhej diya hai. Email kholkar link se naya password set karo.', true); })
        .catch(function () { b.disabled = false; b.textContent = 'Forgot password? Email reset link'; dmsg('sec-msg', 'Network error. Dobara try karo.'); });
    });
    function loadMessages() {
      return fetch(CF_AUTH.base + '/rest/v1/contact_messages?email=eq.' + encodeURIComponent(u.email) + '&order=created_at.desc&limit=20', { headers: CF_AUTH.headers() })
        .then(function (r) { return r.json(); })
        .then(function (rows) {
          var box = document.getElementById('msg-list');
          var cbox = document.getElementById('chat-list');
          var mc = document.getElementById('nav-cnt-msg'); if (rows && rows.length) { mc.textContent = rows.length; mc.style.display = ''; }
          rows = rows || [];
          function msgCard(mm2) {
            return '<div class="bk"><div class="row"><b>' + esc(mm2.topic || 'Message') + '</b><span class="pill ' + (mm2.admin_reply ? 'green' : 'amber') + '">' + (mm2.admin_reply ? 'jawab mil gaya ✓' : 'sent') + '</span></div>' +
              '<div class="meta">Sent on ' + fmtDate(mm2.created_at) + '</div>' +
              (mm2.message ? '<div class="details"><div>' + esc(mm2.message) + '</div></div>' : '') +
              (mm2.admin_reply ? '<div class="details" style="background:#f0f9f2;border-color:#cfe8d6"><div><b>💬 CodeCrafix ka jawab:</b></div><div>' + esc(mm2.admin_reply) + '</div>' + (mm2.replied_at ? '<div class="meta" style="margin-top:4px">' + fmtDate(mm2.replied_at) + '</div>' : '') + '</div>' : '') + '</div>';
          }
          var formMsgs = rows.filter(function (mm2) { return mm2.topic !== 'Dashboard chat'; });
          var chatMsgs = rows.filter(function (mm2) { return mm2.topic === 'Dashboard chat'; });
          box.innerHTML = formMsgs.length ? formMsgs.map(msgCard).join('') : '<div class="empty">Contact Us form se abhi koi message nahi bheja.</div>';
          cbox.innerHTML = chatMsgs.length ? chatMsgs.map(msgCard).join('') : '<div class="empty">Abhi koi chat nahi hui — neeche wale box se pehla message bhejo, jawab yahi milega.</div>';
        })
        .catch(function () { document.getElementById('msg-list').innerHTML = '<div class="empty">Messages load nahi ho paye. Page refresh karke dobara dekho.</div>'; });
    }
    loadMessages();
    var chatSend = document.getElementById('chat-send');
    if (chatSend) { chatSend.addEventListener('click', function () {
      var ta = document.getElementById('chat-text'), cm = document.getElementById('chat-msg');
      var text = (ta.value || '').trim();
      if (text.length < 2) { cm.style.color = '#b91c1c'; cm.textContent = 'Pehle message likho.'; return; }
      chatSend.disabled = true; cm.style.color = '#61766a'; cm.textContent = 'Bhej rahe hain…';
      fetch(CF_AUTH.base + '/rest/v1/contact_messages', { method: 'POST', headers: CF_AUTH.headers(), body: JSON.stringify({ name: name || u.email, email: u.email, topic: 'Dashboard chat', message: text }) })
        .then(function (r) { if (!r.ok) { throw new Error(r.status); } ta.value = ''; cm.style.color = '#0a7a4b'; cm.textContent = 'Message bhej diya ✓ Jawab yahi milega.'; return loadMessages(); })
        .catch(function () { cm.style.color = '#b91c1c'; cm.textContent = 'Message nahi gaya. Dobara try karo.'; })
        .then(function () { chatSend.disabled = false; });
    }); }
    /* ---------------- bookings: packs, apps, orders ---------------- */
    var ROWS = [];
    function statusPill(st) { return '<span class="pill ' + (st === 'published' || st === 'transferred' || st === 'completed' ? 'green' : 'amber') + '">' + esc(STATUS_LABEL[st] || st || 'booked') + '</span>'; }
    function renewBlock(a, p) {
      /* Hosting renewal timer: admin jaise hi 'Publish ho gaya' mark karega (LIVE date lagegi),
         usi din se is app ka 30 din ka hosting timer yahan khud chalu ho jayega. */
      if (a.status === 'transferred') { return '<div class="d2-renew ok"><span>✅ Ye app tumhare apne console par transfer ho gaya hai — <b>hosting renewal khatm</b>, ab koi charge nahi.</span></div>'; }
      var ld = liveDateOf(a);
      if (a.status !== 'published' && !ld) { return ''; }
      var hostAmt = 599;
      var renewBtn = '<a href="https://wa.me/916262262913?text=' + encodeURIComponent('Hi CodeCrafix! Meri hosting renewal ₹' + hostAmt + ' karni hai') + '" target="_blank" rel="noopener">Renew ₹' + hostAmt + ' — WhatsApp karo</a>';
      if (!ld) { return '<div class="d2-renew ok"><span>🟢 App Play Store par <b>LIVE</b> hai. Hosting renewal countdown yahan jald dikhega.</span></div>'; }
      var expiry = new Date(new Date(ld + 'T00:00:00').getTime() + 30 * 86400000);
      var leftMs = expiry.getTime() - Date.now();
      var cd = '<b class="d8-cd" data-d8-cd="' + expiry.toISOString() + '">' + fmtCd(leftMs) + '</b>';
      if (leftMs > 10 * 86400000) { return '<div class="d2-renew ok"><span>🟢 Console hosting active — renewal me ' + cd + ' bache (₹' + hostAmt + ' / 30 din, due ' + fmtDate(expiry) + ').</span></div>'; }
      if (leftMs > 0) { return '<div class="d2-renew warn"><span>⏳ Hosting renewal me sirf ' + cd + ' bache hain — app live rakhne ke liye renew kar lo (₹' + hostAmt + ').</span>' + renewBtn + '</div>'; }
      return '<div class="d2-renew due"><span>🔴 <b>Hosting renewal due hai!</b> App ko hamare console par live rakhne ke liye abhi renew karo (₹' + hostAmt + ' / 30 din).</span>' + renewBtn + '</div>';
    }
    function updBlock(a, p) {
      var ui = updInfoOf(a);
      if (!ui.count && !ui.dates.length) { return ''; }
      var lim = '';
      return '<div class="d2-host"><span>🔄 <b>Updates: ' + ui.count + ' ho gaye</b>' + (ui.last ? ' · last update: <b>' + fmtDate(ui.last + 'T00:00:00') + '</b>' : '') + (ui.dates.length > 1 ? ' · saari dates: ' + ui.dates.join(', ') : '') + lim + ' · har update ₹299/update</span></div>';
    }
    function transferNote(a, p) {
      if (!p || !PACKS[p.plan] || specOf(p).tr <= 0) { return ''; }
      if (a.status !== 'published') { return ''; }
      var we = winEndOf(p);
      if (!we || we.getTime() - Date.now() > 0) { return ''; }
      var ld = liveDateOf(a);
      if (!ld) { return ''; }
      var cycEnd = new Date(new Date(ld + 'T00:00:00').getTime() + 30 * 86400000);
      if (cycEnd.getTime() - Date.now() <= 0) { return ''; }
      return '<div class="d8-trnote">✅ Transfer ke liye taiyaar (renewal cycle chal raha hai) — is app ka transfer plan quota se ho sakta hai.</div>';
    }
    function appRowHtml(a, p) {
      var det = detailLines(a);
      var doneD = doneDateOf(a);
      return '<div class="d2-app"><div class="row"><b>' + esc(a.app_name || 'App') + '</b>' + statusPill(a.status) + (doneD ? '<span class="pill green">DONE ✓</span>' : '') + '</div>' +
        '<div class="meta">' + (a.package_name ? esc(a.package_name) + ' · ' : '') + (a.category ? esc(a.category) + ' · ' : '') + 'Submitted ' + fmtDate(a.created_at) + '</div>' +
        (det.length ? '<div class="details" style="margin-top:8px;padding-top:8px;border-top:1px dashed #d8e4dc;color:#33463b;font-size:.86rem;line-height:1.6">' + det.join('') + '</div>' : '') +
        updBlock(a, p) + renewBlock(a, p) + transferNote(a, p) + trkHtml(a) + '</div>';
    }
    function transferWindowHtml(p) {
      var P = specOf(p);
      if (!P || P.tr <= 0 || P.isNew) { return ''; }
      var we = winEndOf(p);
      if (!we) { return ''; }
      var open = we.getTime() - Date.now() > 0;
      return '<div class="d8-twin ' + (open ? 'open' : 'closed') + '" data-d8-twin="' + we.toISOString() + '">' +
        '<span class="d8-win-open" style="display:' + (open ? '' : 'none') + '">🟢 <b>Free Transfer window:</b> <span class="d8-cd" data-d8-cd="' + we.toISOString() + '">' + fmtCd(we.getTime() - Date.now()) + '</span> baki — is time me transfer FREE hai (plan quota se).</span>' +
        '<span class="d8-win-closed" style="display:' + (open ? 'none' : '') + '">🔴 <b>Free transfer ka time khatm ho gaya</b> — ab transfer ke liye pehle app ka Renewal (₹599) karana hoga.<br><a href="' + LINKS.renewal + '" target="_blank" rel="noopener">Renewal Buy Karo →</a></span></div>';
    }

  /* ===== APP PLANS (19 Dec 2026) — app plan card + included console ===== */
  var APPPLANS = {
    'app-simple': { name: 'Simple App', price: 5000, consoleName: 'Starter Pack ₹999' },
    'app-business': { name: 'Business App', price: 10000, consoleName: 'Creator Pack ₹1,499' },
    'app-growth': { name: 'Growth App', price: 15000, consoleName: 'Growth Pack ₹1,999' }
  };
  var APP_STAGE_LBL = { 'advance-pending': 'Advance pending', working: 'Kaam chal raha hai', ready: 'App ready', review: 'Review me hai', live: 'Publish Complete / Live ✓', handover: 'Handover ho gaya ✓' };
  function isAppPlan(b) { return !!APPPLANS[b && b.plan]; }
  function appTagOf(b, tag) { var m = descOf(b).match(new RegExp('\\[' + tag + ':([^\\]]+)\\]')); return m ? m[1] : null; }
  function appPayOf(b, tag) { var v = appTagOf(b, tag); if (!v) { return { amt: 0, date: '' }; } var x = v.split(':'); return { amt: Number(x[0]) || 0, date: x[1] || '' }; }
  function appPlanCard(b) {
    var P = APPPLANS[b.plan];
    var adv = appPayOf(b, 'ADV'), bal = appPayOf(b, 'BAL');
    var paidAmt = adv.amt + bal.amt, baki = Math.max(0, P.price - paidAmt);
    var stage = appTagOf(b, 'APPSTAGE') || 'advance-pending';
    var stages = ['advance-pending', 'working', 'ready', 'review', 'live', 'handover'];
    var idx = stages.indexOf(stage); if (idx < 0) { idx = 0; }
    var pub = appTagOf(b, 'PUBLISHED'), delivery = appTagOf(b, 'DELIVERY');
    var steps = stages.map(function (st, i) {
      var cls = i < idx ? 'done' : (i === idx ? 'now' : '');
      return '<div class="step ' + cls + '"><span class="dot">' + (i < idx ? '✓' : (i + 1)) + '</span><span class="lbl">' + esc(APP_STAGE_LBL[st]) + '</span></div>';
    }).join('');
    return '<div class="bk" style="border:2px solid #16a34a">' +
      '<div class="row"><b>📱 ' + esc(b.app_name || P.name) + '</b><span class="pill ' + (stage === 'live' || stage === 'handover' ? 'green' : 'amber') + '">' + esc(APP_STAGE_LBL[stage] || stage) + '</span></div>' +
      '<div class="meta"><b>' + esc(P.name) + ' — ' + inr(P.price) + '</b> · Included console plan: <b>' + esc(P.consoleName) + '</b>' +
      (pub ? '<br>✅ <b>Publish Complete:</b> ' + fmtDate(pub + 'T00:00:00') + ' — console plan ACTIVE hai, neeche uska card dekho (validity + hosting countdown wahi hai).' : '<br>Console plan app publish hote hi active hoga.') +
      (delivery && !pub ? '<br>🗓️ Delivery date: <b>' + fmtDate(delivery + 'T00:00:00') + '</b>' : '') +
      '<br>💰 Advance diya: <b>' + inr(adv.amt) + '</b>' + (adv.date ? ' (' + fmtDate(adv.date + 'T00:00:00') + ')' : '') +
      ' · Baki payment diya: <b>' + inr(bal.amt) + '</b>' + (bal.date ? ' (' + fmtDate(bal.date + 'T00:00:00') + ')' : '') +
      ' · <b>Bacha hua: ' + inr(baki) + '</b>' + (baki > 0 ? ' (app ready par dena hai, uske baad code/database handover)' : ' — pura payment ho gaya ✓') +
      '</div><div class="trk"><h4>📍 App Progress</h4><div class="steps">' + steps + '</div></div></div>';
  }
    function appStatusOf(p, myApps) {
      var apps = (myApps || []).filter(function (a) { return a.status !== 'cancelled'; });
      var used = packUsedOf(p, myApps);
      if (p.status === 'transferred' || apps.some(function (a) { return a.status === 'transferred'; })) { return { done: true, label: 'Transfer ho gaya ✓ — app tumhare apne console par hai' }; }
      if (p.status === 'published' || p.status === 'completed' || used > 0) { return { done: true, label: 'Publish Complete / LIVE ✓' }; }
      if (p.status === 'in-progress' || apps.some(function (a) { return a.status === 'in-progress'; })) { return { done: false, label: 'Review / kaam chal raha hai — publish abhi nahi hua' }; }
      return { done: false, label: 'Booked / Pending — publish abhi nahi hua, review ka wait karo' };
    }
    function summaryBox(p, P, vLeft, vExpired, trLeft, myApps) {
      var ve = P.isNew ? validityEndOf(p) : null;
      var hd = P.isNew ? hostingDueOf(p) : null;
      var hostAmt = 599;
      var upd = (typeof updInfoOf === 'function') ? updInfoOf(p) : null;
      var rows = [];
      var pubD = liveDateOf(p);
      if (pubD) { rows.push('<div>📅 <b>App publish date:</b> ' + fmtDate(pubD + 'T00:00:00') + ' — hosting aur validity isi date se active hai</div>'); }
      var ast = appStatusOf(p, myApps);
      rows.push('<div>' + (ast.done ? '✅' : '⏳') + ' <b>App status:</b> ' + ast.label + '</div>');
      rows.push('<div>📌 <b>Plan status:</b> ' + (vExpired ? 'Validity khatm' : 'ACTIVE') + ' — ' + esc(P.name) + '</div>');
      if (P.isNew && ve) { rows.push('<div>⏳ <b>Validity:</b> ' + (vExpired ? 'khatm ho gayi' : Math.max(0, Math.ceil(vLeft / 86400000)) + ' din bachi hai') + ' (' + fmtDate(ve) + ' tak)</div>'); }
      rows.push('<div>🗓️ <b>Hosting:</b> ₹' + hostAmt + ' / mahina per app' + (hd ? ' · agli due date <b>' + fmtDate(hd) + '</b>' : ' · app LIVE hone ke baad 30 din ke cycle se') + '</div>');
      rows.push('<div>🔄 <b>Update:</b> har update ₹299/update</div>');
      rows.push('<div>🔁 <b>Transfer:</b> ' + ((P.tr > 0 && trLeft > 0 ? trLeft + ' transfer FREE bacha hai' : '₹' + (P.trPrice || 599) + ' per app')) + ' · apne console par transfer ke baad hosting khatm</div>');
      return '<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:10px 12px;margin-bottom:12px;line-height:1.9;font-size:.9rem;color:#33463b"><b style="color:#14532d">📋 Tumhara plan ek nazar me</b>' + rows.join('') + '</div>';
    }
    function packCard(p, myApps, isActive) {
      var P = specOf(p);
      if (packStopped(p, myApps)) {
        var trD = transferDateOf(p, myApps), stopApps = myApps.filter(function (a) { return a.status !== 'cancelled'; });
        return '<div class="d2-pack"><div class="d2-pack-head"><span class="nm">' + esc(P.name) + (p.app_name && p.app_name !== 'App details pending' ? ' · ' + esc(p.app_name) : '') + '<span class="d2-badge blue">TRANSFERRED — plan band</span></span><span class="pr">' + inr(P.price) + '</span></div><div class="d2-pack-body">' +
          '<div class="d2-renew ok"><span>✅ Ye app tumhare apne console par transfer ho gaya hai' + (trD ? ' (' + fmtDate(trD + 'T00:00:00') + ')' : '') + '. <b>Ye plan ab band hai</b>: validity, hosting aur renewal khatm, koi charge nahi.</span></div>' +
          stopApps.map(function (a) { return appRowHtml(a, p); }).join('') + trkHtml(p) + '</div></div>';
      }
      var live = myApps.filter(function (a) { return a.status !== 'cancelled'; });
      var used = packUsedOf(p, myApps), left = Math.max(0, P.pub - used);
      var transferred = Math.max(myApps.filter(function (a) { return a.status === 'transferred'; }).length, p.status === 'transferred' ? 1 : 0);
      var trLeft = Math.max(0, P.tr - transferred);
      var pct = Math.min(100, Math.round(used / P.pub * 100));
      var badges = (isActive ? '<span class="d2-badge" style="background:#16a34a;color:#fff">● ACTIVE</span>' : '') + (descOf(p).indexOf('[APPPLANLINK:') >= 0 ? '<span class="d2-badge blue">App plan ke saath included</span>' : '') + (P.fast ? '<span class="d2-badge">⚡ FAST</span>' : '') + (P.admob ? '<span class="d2-badge blue">AdMob</span>' : '');
      var trStat = P.tr > 0 ? '<div class="d2-stat"><b>' + trLeft + ' / ' + P.tr + '</b>Free transfer bache</div>' : '<div class="d2-stat"><b>₹' + (P.trPrice || 599) + '</b>Transfer charge</div>';
      var vLeft = validityLeftMs(p), vExpired = P.isNew && vLeft !== null && vLeft <= 0;
      if (vExpired && used === 0) { left = 0; }
      var newBlock = '';
      if (P.isNew) { var ve = validityEndOf(p), hd = hostingDueOf(p); newBlock = '<div class="d8-twin ' + (vExpired ? 'closed' : 'open') + '" data-d8-twin="' + ve.toISOString() + '">' +
        '<span class="d8-win-open" style="display:' + (vExpired ? 'none' : '') + '">🟢 <b>Plan ACTIVE hai</b> — validity me <span class="d8-cd" data-d8-cd="' + ve.toISOString() + '">' + fmtCd(vLeft) + '</span> bache hain (' + P.validity + ' din ki validity, ' + fmtDate(ve) + ' tak). Isi time me publish hoga' + (P.tr > 0 ? ' + ' + P.tr + ' transfer FREE' : ', transfer ₹' + P.trPrice + ' per App') + '.</span>' +
        '<span class="d8-win-closed" style="display:' + (vExpired ? '' : 'none') + '">🔴 <b>Validity khatm ho gayi</b> — is pack ka publish quota band ho gaya hai. Aage ke liye naya pack lo.</span></div>' +
        '<div class="d2-host"><span>🗓️ <b>Hosting (per App):</b> ₹' + P.hosting + ' / mahina · Agli due date: <b>' + fmtDate(hd) + '</b>' + (trLeft <= 0 ? ' · Transfer charge: <b>₹' + P.trPrice + '</b>' : '') + '</span></div>' +
        '<div class="d2-host"><span>🔄 <b>Update:</b> Har update <b>₹299/update</b> (jab tak hamare console me hai)</span></div>'; }
      var html = '<div class="d2-pack"><div class="d2-pack-head"><span class="nm">' + esc(P.name) + (p.app_name && p.app_name !== 'App details pending' ? ' · ' + esc(p.app_name) : '') + badges + '</span><span class="pr">' + inr(P.price) + ' <span style="font-size:.78rem;color:#a7c9b4;font-weight:600">one-time</span></span></div>' +
        '<div class="d2-pack-body">' +
        '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:.85rem;color:#42534a;margin-bottom:12px"><span>🛒 Kharida: ' + fmtDate(p.created_at) + '</span><span>Payment: <span class="pill ' + ((p.payment_status || 'pending') === 'paid' ? 'green' : 'amber') + '">' + esc(p.payment_status || 'pending') + '</span></span></div>' +
        '<div class="d2-quota"><span>Publish quota (DONE hue apps)</span><span>' + used + ' / ' + P.pub + ' done</span></div>' +
        '<div class="d2-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="d2-stats"><div class="d2-stat"><b>' + left + ' / ' + P.pub + '</b>Publish bache hain</div>' + trStat + '<div class="d2-stat"><b>' + (P.admob ? (admobDoneOf(p) ? 'Ho gaya ✓' : 'Shamil hai') : 'Nahi hai') + '</b>AdMob setup</div></div>' +
        summaryBox(p, P, vLeft, vExpired, trLeft, myApps) + newBlock + transferWindowHtml(p) +
        (!P.isNew && live.some(function (a) { return !!liveDateOf(a) && a.status !== 'transferred'; }) ? '<div class="d2-host"><span>🗓️ <b>Console Hosting:</b> App LIVE hone ke baad har app ka <b>30 din ka cycle</b> chalta hai · Renewal: <b>₹599 / app</b></span><a href="' + LINKS.renewal + '" target="_blank" rel="noopener">Renewal Buy Karo →</a></div>' : '');
      if (live.length) { html += live.map(function (a) { return appRowHtml(a, p); }).join(''); }
      else if (used > 0) {
        var pdDates = tagDatesOf(p, 'PACKDONE'); var pdLast = pdDates.length ? pdDates[pdDates.length - 1] : doneDateOf(p);
        html += '<div class="d2-app"><div class="row"><b>' + esc(p.app_name && p.app_name !== 'App details pending' ? p.app_name : 'Tumhara App') + '</b>' + statusPill('published') + '<span class="pill green">DONE ✓</span></div>' +
          '<div class="meta">Publish ho gaya' + (pdLast ? ' · ' + fmtDate(pdLast + 'T00:00:00') : '') + '</div>' + updBlock(p, p) + renewBlock(p, p) + '</div>';
      }
      else { var ast2 = appStatusOf(p, myApps); html += '<div class="d2-app"><div class="row"><b>' + esc(p.app_name && p.app_name !== 'App details pending' ? p.app_name : 'Tumhara App') + '</b>' + statusPill(p.status || 'booked') + '</div><div class="meta">⏳ ' + ast2.label + '. Publish complete hote hi yahi LIVE dikhega.</div></div>'; }
      if (live.length) { html += updBlock(p, p); }
      if (left > 0) { html += '<div style="margin-top:14px"><a href="#app-form-card" data-pack-link="' + p.id + '" style="display:inline-block;background:#0a7a4b;color:#fff;font-weight:700;padding:10px 18px;border-radius:10px;text-decoration:none;font-size:.9rem">➕ Is pack se app submit karo</a></div>'; }
      if (P.tr === 0) { html += '<div style="margin-top:12px;font-size:.87rem;color:#42534a">Transfer chahiye? Charge ₹' + (P.trPrice || 599) + ' lagega — ' + '<a href="https://wa.me/916262262913?text=' + encodeURIComponent('Hi CodeCrafix! Mujhe app transfer karwana hai (₹' + (P.trPrice || 599) + ')') + '" target="_blank" rel="noopener" style="color:#0a7a4b;font-weight:700">Transfer ke liye baat karo →</a>' + '</div>'; }
      return html + trkHtml(p) + '</div></div>';
    }
    function legacyCard(b) {
      var plan = PACKS[b.plan] ? PACKS[b.plan].name + ' — ' + inr(PACKS[b.plan].price) : (LEGACY_LABEL[b.plan] || 'Play Publishing Standard — ₹799/mo');
      var paid = (b.payment_status || 'pending') === 'paid';
      var title = b.app_name && b.app_name !== 'App details pending' ? b.app_name : plan;
      var det = detailLines(b);
      return '<div class="bk"><div class="row"><b>' + esc(title) + '</b><span class="pill ' + (b.status === 'expired' ? 'red' : 'green') + '">' + (b.status === 'expired' ? 'Expired' : esc(b.status || 'booked')) + '</span></div>' +
        '<div class="meta">' + (title !== plan ? plan + ' · ' : '') + (b.package_name ? esc(b.package_name) + ' · ' : '') + (b.category ? esc(b.category) + ' · ' : '') + 'Ordered on ' + fmtDate(b.created_at) + ' · Payment: <span class="pill ' + (paid ? 'green' : 'amber') + '">' + esc(b.payment_status || 'pending') + '</span>' + (b.app_name === 'App details pending' && !PACKS[b.plan] ? '<br>App details pending — hamari team tumse details legi.' : '') + '</div>' +
        (det.length ? '<div class="details">' + det.join('') + '</div>' : '') + trkHtml(b) + '</div>';
    }
    /* ---------------- per-app publishing tracker (sirf user ke apne apps) ----------------
       Data loadBookings() me sirf user ki apni booking ids se aata hai aur RLS
       ownership double-check karta hai — koi user dusre ka data nahi dekh sakta. */
    var STAGE_LBL = ['App file mil gaya', 'Listing taiyaar ho rahi hai', 'Review me bheja gaya', 'App LIVE', 'Transfer ho gaya'];
    var TRK = {}, SHOTS = {};
    function trkHtml(b) {
      var t = TRK[b.id], shots = SHOTS[b.id] || [];
      var stage = t ? Number(t.stage || 0) : 0;
      var hasText = !!(t && (t.console_status || t.installs || t.rating || t.note));
      if (stage <= 0 && !shots.length && !hasText) { return ''; }
      var h = '<div class="trk"><h4>📍 App Progress</h4>';
      if (stage > 0) {
        h += '<div class="steps">' + STAGE_LBL.map(function (lbl, i) {
          var n = i + 1;
          var cls = (n < stage || (stage === 5 && n === 5)) ? 'done' : (n === stage ? 'now' : '');
          return '<div class="step ' + cls + '"><span class="dot">' + (cls === 'done' ? '✓' : n) + '</span><span class="lbl">' + lbl + '</span></div>';
        }).join('') + '</div>';
      }
      var cons = [];
      if (t) {
        if (t.console_status) { cons.push('<div>🖥️ <b>Console status:</b> ' + esc(t.console_status) + '</div>'); }
        if (t.installs) { cons.push('<div>⬇️ <b>Installs:</b> ' + esc(t.installs) + '</div>'); }
        if (t.rating) { cons.push('<div>⭐ <b>Rating:</b> ' + esc(t.rating) + '</div>'); }
        if (t.note) { cons.push('<div>📝 ' + esc(t.note) + '</div>'); }
      }
      if (cons.length) { h += '<div class="console-box">' + cons.join('') + '</div>'; }
      if (t && t.updated_at) { h += '<div class="upd">Last updated: ' + fmtDate(t.updated_at) + '</div>'; }
      if (shots.length) {
        h += '<div class="shots">' + shots.map(function (s2) {
          return '<div><a href="#" data-shot="' + esc(s2.image_path) + '" target="_blank" rel="noopener"><img alt="Console screenshot"></a>' + (s2.caption ? '<div class="cap">' + esc(s2.caption) + '</div>' : '') + '</div>';
        }).join('') + '</div>';
      }
      return h + '</div>';
    }
    function renderBookings() {
      var box = document.getElementById('bk-list');
      if (!ROWS.length) { box.innerHTML = '<div class="empty">Abhi tak koi order nahi hai.<br>Niche se apna pehla pack lo — app publish karwana ab bahut asaan hai.</div>'; renderAppForm(); return; }
      var packs = ROWS.filter(isPackBuy);
      var apps = ROWS.filter(isAppRow);
      var appPlans = ROWS.filter(isAppPlan);
      var others = ROWS.filter(function (b) { return !isPackBuy(b) && !isAppRow(b) && !isAppPlan(b); });
      var html = '';
      if (appPlans.length) { html += '<h3 style="margin:4px 0 10px;font-size:1.05rem;color:#33463b">📱 Mera App Plan</h3>' + appPlans.map(appPlanCard).join('') + (packs.length ? '<h3 style="margin:22px 0 10px;font-size:1.05rem;color:#33463b">🖥️ Console Plan (App plan ke saath included)</h3>' : '<div class="empty" style="margin-top:16px">🖥️ Console plan app publish complete hote hi yahi ACTIVE dikhega — validity, hosting, transfer, update sab ke saath.</div>'); }
      /* Har entry alag: same plan do apps ke liye ho to dono ACTIVE dikhte hain. */
      var appsOfPack = function (p) { return apps.filter(function (a) { return appPackId(a) === String(p.id); }); };
      var actives = packs.filter(function (p) {
        if (p.status === 'expired' || p.status === 'cancelled' || p.status === 'transferred' || packStopped(p, appsOfPack(p))) { return false; }
        if ((p.payment_status || 'pending') !== 'paid') { return false; }
        return !(isNewPack(p) && validityLeftMs(p) <= 0) || packUsedOf(p, appsOfPack(p)) > 0;
      });
      var actIdx = -1;
      packs.forEach(function (p, i) { if (actIdx < 0 && actives.indexOf(p) >= 0) { actIdx = i; } });
      if (actIdx < 0) { packs.forEach(function (p, i) { if (actIdx < 0 && p.status !== 'expired' && p.status !== 'cancelled' && !packStopped(p, appsOfPack(p))) { actIdx = i; } }); }
      packs = actives.concat(packs.filter(function (p) { return actives.indexOf(p) < 0; }));
      if (actives.length) { actIdx = 0; } else if (actIdx > 0) { packs.unshift(packs.splice(actIdx, 1)[0]); actIdx = 0; }
      var histShown = false;
      packs.forEach(function (p, i) {
        var myA = apps.filter(function (a) { return appPackId(a) === String(p.id); });
        if (actives.indexOf(p) >= 0) { html += packCard(p, myA, true); return; }
        if (i === actIdx) { html += packCard(p, myA, false); return; }
        if (!histShown) { histShown = true; html += '<h3 style="margin:22px 0 4px;font-size:1.05rem;color:#33463b">📜 Plan History <span style="font-weight:500;font-size:.82rem;color:#61766a">(Purane plans — pura dekhne ke liye kisi plan par click karo)</span></h3>'; }
        var P2 = specOf(p); var dn = packUsedOf(p, myA);
        html += '<button type="button" class="d2-hist-row" data-hist="' + p.id + '"><span><b>' + esc(P2.name) + '</b>' + (p.app_name && p.app_name !== 'App details pending' ? ' · ' + esc(p.app_name) : '') + ' · ' + inr(P2.price) + ' · Kharida: ' + fmtDate(p.created_at) + ' · Publish ' + dn + '/' + P2.pub + ' done' + (packStopped(p, myA) ? ' · <span class="pill green">Transferred — plan band</span>' : p.status === 'expired' ? ' · <span class="pill red">Expired</span>' : '') + '</span><span class="tag">PURA DEKHO ▾</span></button>' +
          '<div id="hist-' + p.id + '" style="display:none">' + packCard(p, myA, false) + '</div>';
      });
      if (actIdx >= 0 && !(isNewPack(packs[actIdx]) && validityLeftMs(packs[actIdx]) <= 0)) {
        var AP = PACKS[packs[actIdx].plan];
        var waText = encodeURIComponent('Namaste CodeCrafix team, maine ' + AP.name + ' liya hai. Mujhe apna app publish karna hai — main apni AAB file aur app ka naam bhej raha hu.');
        html += '<div class="d2-submit"><h4>📤 Naya App Submit Karo</h4><p>Form bharne ki tension nahi. Button dabao, WhatsApp par humari team ko apni <b>AAB file aur app ka naam</b> bhej do — baaki sab (listing, screenshots, privacy policy) hum kar denge. Status tumhe yahi dashboard me dikhta rahega.</p><a class="d2-wa-go" href="https://wa.me/916262262913?text=' + waText + '" target="_blank" rel="noopener">💬 WhatsApp par App Submit Karo</a><button type="button" class="d2-up-go" id="d2-go-form">📁 Ya Yahi se File Upload Karo</button></div>';
      }
      others.forEach(function (b) { html += legacyCard(b); });
      apps.filter(function (a) { return !packs.some(function (p) { return String(p.id) === appPackId(a); }); }).forEach(function (a) { html += legacyCard(a); });
      box.innerHTML = html || '<div class="empty">Abhi tak koi order nahi hai.</div>';
      box.querySelectorAll('[data-hist]').forEach(function (btn) { btn.addEventListener('click', function () { var el = document.getElementById('hist-' + btn.getAttribute('data-hist')); var open = el.style.display !== 'none'; el.style.display = open ? 'none' : ''; btn.querySelector('.tag').textContent = open ? 'PURA DEKHO ▾' : 'BAND KARO ▴'; }); });
      var gf = document.getElementById('d2-go-form'); if (gf) { gf.addEventListener('click', function () { switchView('submit'); }); }
      box.querySelectorAll('a[data-storage]').forEach(function (a) {
        var path = a.getAttribute('data-storage');
        fetch(CF_AUTH.base + '/storage/v1/object/sign/app-files/' + path, { method: 'POST', headers: CF_AUTH.headers(), body: JSON.stringify({ expiresIn: 3600 }) })
          .then(function (r) { return r.json(); })
          .then(function (d) { if (d && d.signedURL) { a.href = CF_AUTH.base + '/storage/v1' + d.signedURL; a.target = '_blank'; a.rel = 'noopener'; } })
          .catch(function () {});
      });
      box.querySelectorAll('a[data-shot]').forEach(function (a) {
        var path = a.getAttribute('data-shot');
        fetch(CF_AUTH.base + '/storage/v1/object/sign/app-shots/' + path, { method: 'POST', headers: CF_AUTH.headers(), body: JSON.stringify({ expiresIn: 3600 }) })
          .then(function (r) { return r.json(); })
          .then(function (d) { if (d && d.signedURL) { var url = CF_AUTH.base + '/storage/v1' + d.signedURL; a.href = url; var im = a.querySelector('img'); if (im) { im.src = url; } } })
          .catch(function () {});
      });
      d8Tick();
      renderAppForm();
    }
    function loadBookings() {
      return fetch(CF_AUTH.base + '/rest/v1/bookings?user_id=eq.' + u.id + '&order=created_at.desc', { headers: CF_AUTH.headers() })
        .then(function (r) { return r.json(); })
        .then(function (rows) {
          ROWS = rows || [];
          if (!ROWS.length) { TRK = {}; SHOTS = {}; renderBookings(); return null; }
          /* tracker data bhi sirf inhi (user ki apni) booking ids ke liye */
          var ids = ROWS.map(function (b) { return b.id; }).join(',');
          function jget(url) { return fetch(url, { headers: CF_AUTH.headers() }).then(function (r) { return r.json(); }).catch(function () { return []; }); }
          return Promise.all([
            jget(CF_AUTH.base + '/rest/v1/app_tracking?booking_id=in.(' + ids + ')&select=*'),
            jget(CF_AUTH.base + '/rest/v1/app_shots?booking_id=in.(' + ids + ')&select=*&order=created_at.asc')
          ]).then(function (ex) {
            TRK = {}; SHOTS = {};
            (ex[0] || []).forEach(function (t) { TRK[t.booking_id] = t; });
            (ex[1] || []).forEach(function (s2) { (SHOTS[s2.booking_id] = SHOTS[s2.booking_id] || []).push(s2); });
            renderBookings();
          });
        })
        .catch(function () { document.getElementById('bk-list').innerHTML = '<div class="empty">Orders load nahi ho paye. Page refresh karke dobara dekho.</div>'; });
    }
    /* ---------------- app details form ---------------- */
    function packLeft(p) {
      if (p.status === 'cancelled' || packStopped(p, ROWS.filter(function (a) { return isAppRow(a) && appPackId(a) === String(p.id); }))) { return 0; }
      var used = packUsedOf(p, ROWS.filter(function (a) { return isAppRow(a) && appPackId(a) === String(p.id); }));
      if (isNewPack(p) && validityLeftMs(p) <= 0) { return 0; }
      return specOf(p).pub - used;
    }
    function syncWaLink() {
      var sel = document.getElementById('af-pack');
      var a = document.getElementById('af-wa');
      if (!sel || !a) { return; }
      var p = ROWS.filter(function (r) { return String(r.id) === sel.value; })[0];
      var pn = p && PACKS[p.plan] ? PACKS[p.plan].name : 'pack';
      var waText = 'Namaste CodeCrafix team, main ' + name + ' — maine ' + pn + ' liya hai. Mujhe apna app publish karna hai — main apni AAB file aur app ka naam bhej raha hu.';
      a.href = 'https://wa.me/916262262913?text=' + encodeURIComponent(waText);
    }
    function renderAppForm() {
      var card = document.getElementById('app-form-card');
      var packs = ROWS.filter(isPackBuy).filter(function (p) { return p.status !== 'expired' && packLeft(p) > 0; });
      var navS = document.getElementById('nav-submit');
      if (!packs.length) { card.style.display = 'none'; navS.style.display = 'none'; return; }
      card.style.display = ''; navS.style.display = '';
      var sel = document.getElementById('af-pack');
      var cur = sel.value;
      sel.innerHTML = packs.map(function (p) { return '<option value="' + p.id + '">' + esc(PACKS[p.plan].name) + (p.app_name && p.app_name !== 'App details pending' ? ' (' + esc(p.app_name) + ')' : '') + ' — ' + packLeft(p) + ' publish bacha</option>'; }).join('');
      if (cur && packs.some(function (p) { return String(p.id) === cur; })) { sel.value = cur; }
      syncWaLink();
    }
    document.getElementById('af-pack').addEventListener('change', syncWaLink);
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-pack-link]') : null;
      if (!a) { return; }
      var sel = document.getElementById('af-pack');
      sel.value = a.getAttribute('data-pack-link');
      syncWaLink();
      switchView('submit');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    function afMsg(t, ok) { dmsg('af-msg', t, ok); }
    function selectedPack() {
      var sel = document.getElementById('af-pack');
      var pack = ROWS.filter(function (r) { return String(r.id) === sel.value; })[0];
      if (!pack || !PACKS[pack.plan]) { afMsg('Pehle ek pack select karo.'); return null; }
      if (packLeft(pack) <= 0) { afMsg('Is pack ka publish quota khatam ho gaya hai. Naya pack lo ya dusra pack select karo.'); return null; }
      return pack;
    }
    function postAppRow(pack, appName, fileLinks, btn) {
      var row = {
        user_id: u.id, plan: pack.plan, app_name: appName,
        package_name: null,
        category: 'Utility / Tool',
        description: 'PACKAPP:' + pack.id,
        file_links: fileLinks,
        admob_email: null,
        admob_app_id: null,
        admob_pub_id: null,
        admob_ad_types: null,
        status: 'booked', payment_status: 'paid'
      };
      var oldLabel = btn.textContent;
      btn.disabled = true; btn.textContent = 'Save ho raha hai…';
      fetch(CF_AUTH.base + '/rest/v1/bookings', { method: 'POST', headers: Object.assign({}, CF_AUTH.headers(), { Prefer: 'return=minimal' }), body: JSON.stringify(row) })
        .then(function (r) {
          btn.disabled = false; btn.textContent = oldLabel;
          if (r.ok) {
            afMsg('✅ App details mil gayi! Tumhara app upar My Packs me dikh raha hai. Hamari team 24 ghante ke andar kaam shuru karegi.', true);
            document.getElementById('af-drive').value = '';
            var fi = document.getElementById('af-file'); if (fi) { fi.value = ''; }
            loadBookings();
          } else { afMsg('Details save nahi hui (' + r.status + '). Dobara try karo.'); }
        })
        .catch(function () { btn.disabled = false; btn.textContent = oldLabel; afMsg('Network error. Dobara try karo.'); });
    }
    document.getElementById('af-drive-btn').addEventListener('click', function () {
      var pack = selectedPack(); if (!pack) { return; }
      var link = document.getElementById('af-drive').value.trim();
      if (!link) { afMsg('Pehle Google Drive ka link paste karo.'); return; }
      postAppRow(pack, 'App (Drive Link)', link, this);
    });
    document.getElementById('af-upload-btn').addEventListener('click', function () {
      var pack = selectedPack(); if (!pack) { return; }
      var fileInput = document.getElementById('af-file');
      var file = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
      if (!file) { afMsg('Pehle AAB / APK file select karo.'); return; }
      if (file.size > 50 * 1024 * 1024) { afMsg('File 50MB se badi hai — Drive link wala tareeka use karo, ya WhatsApp par bhej do.'); return; }
      var btn = this, oldLabel = btn.textContent;
      btn.disabled = true; btn.textContent = 'File upload ho rahi hai…';
      var safe = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
      var path = u.id + '/' + Date.now() + '-' + safe;
      var sess = CF_AUTH.getSession();
      fetch(CF_AUTH.base + '/storage/v1/object/app-files/' + path, { method: 'POST', headers: { apikey: CF_AUTH.key, Authorization: 'Bearer ' + (sess && sess.access_token ? sess.access_token : CF_AUTH.key), 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'false' }, body: file })
        .then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); })
        .then(function () {
          btn.disabled = false; btn.textContent = oldLabel;
          postAppRow(pack, file.name.replace(/\.[^.]+$/, ''), 'storage:' + path, btn);
        })
        .catch(function () { btn.disabled = false; btn.textContent = oldLabel; afMsg('File upload nahi hui. Drive link use karo ya WhatsApp par bhej do.'); });
    });
    /* ---------------- payment return ---------------- */
    var q = new URLSearchParams(location.search);
    var KNOWN = { standard: 1, admob: 1, starter: 1, creator: 1, growth: 1, pro: 1, renewal: 1, transfer: 1 };
    var paidPlan = KNOWN[q.get('paid')] ? q.get('paid') : null;
    var payId = q.get('razorpay_payment_id') || '';
    function getJson(url) { return fetch(url, { headers: CF_AUTH.headers() }).then(function (r) { return r.json(); }); }
    function bannerFor(plan) {
      var t = document.getElementById('pay-banner-text');
      if (PACKS[plan]) { var P = PACKS[plan]; var N = NEW_PACKS[plan]; t.innerHTML = 'Tumhara <b>' + esc(P.name) + '</b> turant ACTIVE ho gaya hai — ' + N.pub + ' App/Game publish, validity ' + N.validity + ' din (aaj se shuru)' + (N.tr ? ', ' + N.tr + ' transfer FREE (phir ₹' + N.trPrice + ' per App)' : ', transfer ₹' + N.trPrice + ' per App') + ', hosting ₹' + N.hosting + '/mahina (per App), har update ₹299/update' + (P.admob ? ', AdMob setup shamil' : '') + '. Neeche wale form se apne app ki details bhej do, hamari team 24 ghante ke andar kaam shuru karegi.'; }
      else if (plan === 'renewal') { t.innerHTML = 'Tumhara <b>console renewal</b> ho gaya hai — live app ka hosting time 30 din badha diya gaya hai. Countdown niche app ke saath dikh raha hai.'; }
      else if (plan === 'transfer') { t.innerHTML = 'Tumhara <b>Transfer Add-on</b> activate ho gaya hai. Hamari team 24 ghante ke andar tumse sampark karke transfer process shuru karegi.'; }
      else { t.innerHTML = 'Tumhari booking niche <b>My Packs &amp; Orders</b> me sari details ke saath dikh rahi hai. Hamari team 24 ghante ke andar tumse sampark karke kaam shuru karegi.'; }
      document.getElementById('pay-banner').style.display = '';
    }
    function finishReturn() {
      bannerFor(paidPlan);
      switchView('packs');
      try { history.replaceState({}, '', 'dashboard.html'); } catch (e) {}
      loadBookings();
    }
    function createFallbackOrder() {
      var tag = (payId ? 'RZP:' + payId : 'RZP:page-return') + (PACKS[paidPlan] ? ' [NEWPLAN:2026-12-18]' : '');
      var appName = paidPlan === 'renewal' ? 'Hosting Renewal'  : (paidPlan === 'transfer' ? 'Transfer Add-on — ₹599' : 'App details pending');
      var checkUrl = payId
        ? CF_AUTH.base + '/rest/v1/bookings?user_id=eq.' + u.id + '&description=eq.' + encodeURIComponent(tag) + '&select=id'
        : CF_AUTH.base + '/rest/v1/bookings?user_id=eq.' + u.id + '&plan=eq.' + paidPlan + '&payment_status=eq.paid&created_at=gte.' + encodeURIComponent(new Date(Date.now() - 30 * 60000).toISOString()) + '&select=id';
      return getJson(checkUrl).then(function (found) {
        if (found && found.length) { return 'exists'; }
        return fetch(CF_AUTH.base + '/rest/v1/bookings', { method: 'POST', headers: Object.assign({}, CF_AUTH.headers(), { Prefer: 'return=minimal' }), body: JSON.stringify({ user_id: u.id, plan: paidPlan, app_name: appName, description: tag, status: 'booked', payment_status: 'paid' }) }).then(function () { return 'created'; });
      });
    }
    function isoLocal(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    function extendRenewal() {
      var cands = ROWS.filter(function (b) { return isAppRow(b) && b.status === 'published' && liveDateOf(b); }).map(function (b) {
        var start = new Date(liveDateOf(b) + 'T00:00:00');
        return { b: b, expiry: new Date(start.getTime() + 30 * 86400000) };
      }).sort(function (x, y) { return x.expiry - y.expiry; });
      if (!cands.length) { return Promise.resolve(); }
      var c = cands[0];
      var today = new Date(); today.setHours(0, 0, 0, 0);
      var newExpiry = new Date(Math.max(c.expiry.getTime(), today.getTime()) + 30 * 86400000);
      var newAnchor = new Date(newExpiry.getTime() - 30 * 86400000);
      var nd = descOf(c.b).replace(/\[LIVE:\d{4}-\d{2}-\d{2}\]/, '[LIVE:' + isoLocal(newAnchor) + ']');
      return fetch(CF_AUTH.base + '/rest/v1/bookings?id=eq.' + c.b.id, { method: 'PATCH', headers: Object.assign({}, CF_AUTH.headers(), { Prefer: 'return=minimal' }), body: JSON.stringify({ description: nd }) }).catch(function () {});
    }
    if (paidPlan) {
      if (paidPlan === 'standard' || paidPlan === 'admob') {
        getJson(CF_AUTH.base + '/rest/v1/bookings?user_id=eq.' + u.id + '&plan=eq.' + paidPlan + '&payment_status=eq.pending&order=created_at.desc&limit=1&select=id')
          .then(function (rows) {
            if (rows && rows.length) {
              return fetch(CF_AUTH.base + '/rest/v1/bookings?id=eq.' + rows[0].id, { method: 'PATCH', headers: Object.assign({}, CF_AUTH.headers(), { Prefer: 'return=minimal' }), body: JSON.stringify({ payment_status: 'paid' }) });
            }
            return getJson(CF_AUTH.base + '/rest/v1/bookings?user_id=eq.' + u.id + '&plan=eq.' + paidPlan + '&payment_status=eq.paid&created_at=gte.' + encodeURIComponent(new Date(Date.now() - 2 * 3600000).toISOString()) + '&select=id')
              .then(function (found) {
                if (found && found.length) { return null; }
                return createFallbackOrder();
              });
          })
          .then(finishReturn)
          .catch(function () { loadBookings(); });
      } else if (paidPlan === 'renewal') {
        loadBookings().then(function () {
          return createFallbackOrder().then(function (res) {
            if (res === 'created') { return extendRenewal().then(function () { return loadBookings(); }); }
            return null;
          });
        }).then(finishReturn).catch(function () { loadBookings(); });
      } else {
        getJson(CF_AUTH.base + '/rest/v1/bookings?user_id=eq.' + u.id + '&plan=eq.' + paidPlan + '&payment_status=eq.paid&created_at=gte.' + encodeURIComponent(new Date(Date.now() - 2 * 3600000).toISOString()) + '&select=id,description')
          .then(function (found) {
            /* 2 ghante me same plan do baar kharida ho to dusra payment bhi alag entry hai:
               sirf wahi payment id (ya bina id wali row) mile tabhi skip. */
            var seen = (found || []).filter(function (x) { var pid = (descOf(x).match(/pay_[A-Za-z0-9]+/) || [])[0]; if (pid) { return !payId || pid === payId; } return !/^PACKAPP:|\[(ENTRY|MANUAL|APPPLANLINK):|manual-admin-activation/.test(descOf(x)); });
            if (seen.length) { return null; }
            return createFallbackOrder();
          })
          .then(finishReturn)
          .catch(function () { loadBookings(); });
      }
    } else {
      loadBookings();
    }
    var hv = (location.hash || '').replace('#', '');
    if (['packs', 'submit', 'messages', 'buy', 'profile'].indexOf(hv) >= 0) { switchView(hv); }
  });
})();
