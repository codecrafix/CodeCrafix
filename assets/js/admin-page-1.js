/* CodeCrafix admin panel, part 1 of 3. Load order: admin-page-1, 2, 3 (they share one page scope). */
  var C = (window.CODECRAFIX_CONFIG || {}).supabase || {}, U = C.url.replace(/\/$/, ''), K = C.anonKey;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  /* v15: native confirm dialog ki jagah in-page modal — Muse ka browser native
     confirm dialog auto-dismiss kar deta hai, isliye OK/Cancel page ke andar ke
     button hain. Esc ya bahar (backdrop) click = Cancel. Ek ke baad ek
     confirm aaye to queue me ek-ek karke dikhega. */
  var cfQueue = Promise.resolve();
  function cfConfirm(message) {
    var run = function () {
      return new Promise(function (resolve) {
        var back = document.getElementById('cf-confirm');
        var msg = document.getElementById('cf-confirm-msg');
        var okBtn = document.getElementById('cf-confirm-ok');
        var cancelBtn = document.getElementById('cf-confirm-cancel');
        if (!back || !msg || !okBtn || !cancelBtn) { resolve(false); return; }
        msg.textContent = String(message == null ? '' : message);
        back.hidden = false;
        var done = function (val) {
          back.hidden = true;
          okBtn.onclick = null; cancelBtn.onclick = null; back.onclick = null;
          document.removeEventListener('keydown', onKey, true);
          resolve(val);
        };
        var onKey = function (e) { if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); done(false); } };
        okBtn.onclick = function () { done(true); };
        cancelBtn.onclick = function () { done(false); };
        back.onclick = function (e) { if (e.target === back) { done(false); } };
        document.addEventListener('keydown', onKey, true);
        cancelBtn.focus();
      });
    };
    cfQueue = cfQueue.then(run, run);
    return cfQueue;
  }
  var money = function (n) { return '₹' + Number(n).toLocaleString('en-IN'); };
  var PL = [['home', 'Home page (shows the newest 4)'], ['store', 'Store page'], ['featured', 'Store page – Featured row'], ['tutorials', 'Tutorials page – Resources']];
  var TPL = [['tutorials', 'Tutorials page'], ['home', 'Home page']];
  var CATS = [['game', 'Game'], ['app', 'App'], ['tool', 'Tool'], ['prompt', 'Prompt'], ['code', 'Code / Source'], ['other', 'Other']];
  var SETS = [['announcement', 'Announcement banner text (leave empty to hide)'], ['contact_email', 'Contact email'], ['whatsapp', 'WhatsApp link or number'], ['youtube', 'YouTube channel link'], ['instagram', 'Instagram link']];
  var S = window.CF_ADMIN_SESSION.read();
  var tab = 'dash';
  var PRICE = { standard: 799, admob: 1499, starter: 799, creator: 999, growth: 1499, pro: 1999, renewal: 599, transfer: 599 };
  var PACKQ = { starter: { pub: 1, tr: 0, admob: false }, creator: { pub: 1, tr: 0, admob: false }, growth: { pub: 1, tr: 0, admob: true }, pro: { pub: 2, tr: 1, admob: true } };
  /* 19 Dec 2026 Vivek ka order: SAB users (purane + naye) par NEW plan terms hi chalenge —
     hosting/renewal 599/mahina per app, transfer sab plans me 599,
     Pro 1 FREE phir 599, validity/quota/update final plan ke hisab se.
     Purana system (399 hosting / 199 renewal / free transfer) kahin nahi dikhega.
     Sirf asal paid amount revenue me waisa hi rahega (price historical). */
  var PACKQ_20261216 = { starter: { price: 999, pub: 1, tr: 0, admob: false, validity: 15, hosting: 599, trPrice: 599, upd: 1 }, creator: { price: 1499, pub: 1, tr: 0, admob: false, validity: 15, hosting: 599, trPrice: 599, upd: 2 }, growth: { price: 1999, pub: 1, tr: 0, admob: true, validity: 30, hosting: 599, trPrice: 599, upd: 3 }, pro: { price: 2499, pub: 2, tr: 1, admob: true, validity: 30, hosting: 599, trPrice: 599, upd: 5 } };
  var PACKQ_20261217 = { starter: { price: 999, pub: 1, tr: 0, admob: false, validity: 15, hosting: 599, trPrice: 599, upd: 1 }, creator: { price: 1499, pub: 1, tr: 0, admob: false, validity: 15, hosting: 599, trPrice: 599, upd: 2 }, growth: { price: 1999, pub: 1, tr: 0, admob: true, validity: 30, hosting: 599, trPrice: 599, upd: 3 }, pro: { price: 2499, pub: 2, tr: 1, admob: true, validity: 30, hosting: 599, trPrice: 599, upd: 5 } };
  /* 18 Dec 2026 11:45 IST se (Vivek ka order): Growth me 2 ki jagah 1 App/Game.
     Usse pehle kharide Growth pack par 2 publish hi rahega. */
  var NEW_PACKQ = { starter: { price: 999, pub: 1, tr: 0, admob: false, validity: 30, hosting: 599, trPrice: 599, upd: 1 }, creator: { price: 1499, pub: 1, tr: 0, admob: false, validity: 30, hosting: 599, trPrice: 599, upd: 2 }, growth: { price: 1999, pub: 1, tr: 0, admob: true, validity: 30, hosting: 599, trPrice: 599, upd: 3 }, pro: { price: 2499, pub: 2, tr: 1, admob: true, validity: 30, hosting: 599, trPrice: 599, upd: 5 } };
  var packTermsOldBk = function (b) { if (!b || !NEW_PACKQ[b.plan]) { return null; } var d = b.description || '', t = new Date(b.created_at).getTime(); if (d.indexOf('[NEWPLAN:2026-12-18]') >= 0 || (!isNaN(t) && t >= new Date('2026-12-18T11:45:00+05:30').getTime())) { return NEW_PACKQ[b.plan]; } if (d.indexOf('[NEWPLAN:2026-12-17]') >= 0 || (!isNaN(t) && t >= new Date('2026-12-17T00:00:00+05:30').getTime())) { return PACKQ_20261217[b.plan]; } if (d.indexOf('[NEWPLAN') >= 0 || (!isNaN(t) && t >= new Date('2026-12-13T00:00:00+05:30').getTime())) { return PACKQ_20261216[b.plan]; } return null; };
  var packTermsBk = function (b) { if (!b || !NEW_PACKQ[b.plan]) { return null; } var o = packTermsOldBk(b); var t = {}; for (var k in NEW_PACKQ[b.plan]) { t[k] = NEW_PACKQ[b.plan][k]; } t.price = (o && o.price) ? o.price : (PRICE[b.plan] || t.price); if (!o && b.plan === 'creator') { t.pub = 2; } return t; };
  var isNewPackBk = function (b) { return !!packTermsBk(b); };
  var specBk = function (b) { return packTermsBk(b) || PACKQ[b.plan]; };
  /* 29 Dec 2026 (Vivek): sab plans ki validity 30 din, purani bookings par bhi (live/booking date + 30).
     Isse pehle ki bookings me 15 din ke hisab se likhi purani VALIDTILL date 30 din se kam ho to nahi chalegi. */
  var oldValidTill = function (b, vt, end) { return new Date(b.created_at).getTime() < new Date('2026-12-29T13:15:00+05:30').getTime() && new Date(vt + 'T23:59:59').getTime() < end; };
  var newInfoBk = function (b, all) { if (!isNewPackBk(b)) { return ''; } if (packStoppedBk(all, b)) { return STOP_TXT; } var n = packTermsBk(b), ld = liveOf(b), t = ld ? new Date(ld + 'T00:00:00').getTime() : new Date(b.created_at).getTime(); if (isNaN(t)) { return ''; } var vt = manualTagOf(b, 'VALIDTILL'); var actD = activatedOf(b); var vt0 = ld ? t : (actD ? new Date(actD + 'T00:00:00').getTime() : t); var ve = (vt && !oldValidTill(b, vt, vt0 + n.validity * 86400000)) ? new Date(vt + 'T23:59:59') : new Date(vt0 + n.validity * 86400000), daysLeft = Math.ceil((ve.getTime() - Date.now()) / 86400000); var due = t + 30 * 86400000; while (due <= Date.now()) { due += 30 * 86400000; } return ' &middot; <b>NAYA SYSTEM</b> &middot; Validity ' + n.validity + ' din (' + (daysLeft > 0 ? daysLeft + ' din bache, ' + ve.toLocaleDateString('en-GB') + ' tak' : '<b>KHATM — quota band</b>') + ') &middot; Hosting ' + money(n.hosting) + '/mahina per App (due ' + new Date(due).toLocaleDateString('en-GB') + ') &middot; Transfer charge ' + money(n.trPrice) + ' &middot; Update: har update ' + money(299) + '/update'; };
  var BK_STS = ['booked', 'in-progress', 'published', 'transferred', 'completed', 'cancelled', 'expired'];
  var todayIso = function () { var n = new Date(); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); };
  var doneOf = function (b) { var m = (b.description || '').match(/\[DONE:(\d{4}-\d{2}-\d{2})\]/); return m ? m[1] : null; };
  var dispDesc = function (d) { if (!d || d.indexOf('RZP:') === 0) { return ''; } return d.replace(/^PACKAPP:[^\n]*(\n|$)/, '').replace(/\[(LIVE|UPD|DONE|PACKDONE|ADMOBDONE):\d{4}-\d{2}-\d{2}\]/g, '').replace(/\[UPDCOUNT:\d+\]/g, '').replace(/\[NEWPLAN[^\]]*\]/g, '').replace(/\[(MANUAL|MANUALEMAIL|MANUALNAME|MANUALPHONE|PAIDAMT|HOSTAMT|VALIDTILL|FREETRANSFER|ACTIVATED|ENTRY|TRANSFERRED)[^\]]*\]/g, '').trim(); };
  var isPackBuyBk = function (b) { return !!PACKQ[b.plan] && ((b.description || '').indexOf('RZP:') === 0 || (b.description || '').indexOf('[MANUAL:') >= 0); };
  var packAppsOf = function (all, packId) { return all.filter(function (x) { return (x.description || '').indexOf('PACKAPP:' + packId) === 0; }); };
  /* Price pack ke version se: naya pack naya rate (Growth 1999), purana buyer purana rate. */
  var priceOfBk = function (b) { var n = packTermsBk(b); if (n && n.price) { return n.price; } if (b.plan === 'transfer') { return 599; } if (b.plan === 'renewal') { return 599; } return PRICE[b.plan] || 0; };
  /* Vivek ke apne/admin/test accounts — revenue aur booking count me kabhi count nahi honge */
  var OWN_EMAILS = ['barmanvivek0786@gmail.com','codecrafix.official@gmail.com','test@codecrafix.shop','mrvivekbarmansom@gmail.com','mispinki0786@gmail.com'];
  var isOwnEmail = function (em) { return OWN_EMAILS.indexOf(String(em || '').toLowerCase().trim()) >= 0; };
  var manualEmailOf = function (b) { var m = ((b && b.description) || '').match(/\[MANUALEMAIL:([^\]]+)\]/); return m ? m[1].toLowerCase().trim() : null; };
  var manualTagOf = function (b, tag) { var m = ((b && b.description) || '').match(new RegExp('\\[' + tag + ':([^\\]]+)\\]')); return m ? m[1] : null; };
  var isOwnBk = function (b, profs) { var me = manualEmailOf(b); if (me) { return isOwnEmail(me); } var u = (profs && profs[b.user_id]) || {}; return isOwnEmail(u.email); };
  /* Revenue sirf asal payment wali row se: pack-buy (RZP:) ya manual paid entry.
     PACKAPP quota row aur app-plan included console row ka paisa dobara nahi gina jayega
     (Sayan: 1 payment ₹999, quota 2 — revenue ek baar). */
  var isMoneyBk = function (b) { var d = (b && b.description) || ''; if (d.indexOf('PACKAPP:') === 0) { return false; } if (d.indexOf('[APPPLANLINK:') >= 0) { return false; } return d.indexOf('RZP:') === 0 || d.indexOf('[MANUAL:') >= 0 || !!PACKQ[b.plan]; };
  var revAmtOf = function (b) { if (!isMoneyBk(b)) { return 0; } var m = ((b && b.description) || '').match(/\[PAIDAMT:(\d+)\]/); return m ? parseInt(m[1], 10) : priceOfBk(b); };
  /* Ek payment = ek revenue: same Razorpay payment id ya same manual entry
     (email+plan+amount) ki duplicate paid row dobara nahi ginegi. */
  var payKeyOf = function (b) { var d = (b && b.description) || ''; if (d.indexOf('[ENTRY:') >= 0) { return 'row:' + b.id; } var rz = d.match(/^RZP:([^\s\[]+)/); if (rz && rz[1].indexOf('manual-admin-activation') !== 0) { return 'rzp:' + rz[1]; } var me = manualEmailOf(b); if (me) { return 'manual:' + me + ':' + b.plan + ':' + revAmtOf(b); } return 'row:' + b.id; };
  /* 27 Dec 2026 (Vivek ka order): same user + same plan + alag app = alag entry.
     [ENTRY:id] wali har row apne aap me ek payment hai. Purani rows ka hisaab waisa hi rahega. */
  var newEntryId = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  var appKey = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ''); };
  var emailOfBk = function (b, profs) { return (manualEmailOf(b) || String(((profs && profs[b.user_id]) || {}).email || '')).toLowerCase().trim(); };
  var sameAppBk = function (b, app, pkg) { if (pkg && b.package_name) { return String(b.package_name).toLowerCase().trim() === String(pkg).toLowerCase().trim(); } return !!appKey(app) && appKey(b.app_name) === appKey(app); };
  /* Transfer ho chuki entry: plan band, validity/hosting/renewal ka koi charge nahi. */
  var packStoppedBk = function (all, pk) {
    if (!pk) { return false; }
    if (pk.status === 'transferred') { return true; }
    var apps = packAppsOf(all || [], pk.id).filter(function (x) { return x.status !== 'cancelled'; });
    var n = specBk(pk);
    return apps.length > 0 && apps.length >= ((n && n.pub) || 1) && apps.every(function (x) { return x.status === 'transferred'; });
  };
  var STOP_TXT = ' &middot; <b>TRANSFERRED — plan band</b> &middot; Validity: band &middot; Hosting/renewal: band, koi charge nahi';
  var dedupePaid = function (rows) { var seen = {}, out = []; rows.forEach(function (b) { var k = payKeyOf(b); if (seen[k]) { return; } seen[k] = 1; out.push(b); }); return out; };
  var activatedOf = function (b) { var m = ((b && b.description) || '').match(/\[ACTIVATED:(\d{4}-\d{2}-\d{2})\]/); return m ? m[1] : null; };
  var tagDates = function (b, tag) { var out = [], re = new RegExp('\\[' + tag + ':(\\d{4}-\\d{2}-\\d{2})\\]', 'g'), m; var d = (b && b.description) || ''; while ((m = re.exec(d))) { out.push(m[1]); } return out; };
  var liveOf = function (b) { var m = ((b && b.description) || '').match(/\[LIVE:(\d{4}-\d{2}-\d{2})\]/); return m ? m[1] : null; };
  /* Updates: [UPD:date] har update par, [UPDCOUNT:n] admin ka set kiya total (override). */
  var updInfo = function (b) { var dates = tagDates(b, 'UPD'); var m = ((b && b.description) || '').match(/\[UPDCOUNT:(\d+)\]/); var count = m ? parseInt(m[1], 10) : dates.length; return { count: count, dates: dates, last: dates.length ? dates[dates.length - 1] : null }; };
  var packCounters = function (all, pack) {
    var PQ = specBk(pack); if (!PQ) { return null; }
    var apps = packAppsOf(all, pack.id);
    var appDone = apps.filter(function (x) { return !!doneOf(x); }).length;
    /* Quota fix (18 Dec): pack par hi publish mark kiya ho (app submit nahi hua)
       to wo bhi DONE count hoga. Purana [DONE:] tag pack par = 1 publish (app DONE
       se double count nahi), naye [PACKDONE:] tag har ek alag publish. */
    var legacyPackDone = doneOf(pack) ? 1 : 0;
    var packDone = tagDates(pack, 'PACKDONE').length;
    var pubDone = Math.min(PQ.pub, Math.max(appDone, legacyPackDone) + packDone);
    return { pubDone: pubDone, pubTotal: PQ.pub, trDone: Math.max(apps.filter(function (x) { return x.status === 'transferred'; }).length, pack.status === 'transferred' ? 1 : 0), trTotal: PQ.tr, admob: PQ.admob, admobDone: /\[ADMOBDONE:/.test(pack.description || '') };
  };
  /* Hosting renewal due: LIVE date se 30 din ka cycle. */
  var renewalOf = function (b, pack) {
    var ld = liveOf(b); if (!ld || b.status === 'transferred' || b.status === 'cancelled' || b.status === 'expired') { return null; }
    var due = new Date(ld + 'T00:00:00').getTime() + 30 * 86400000;
    var host = 599;
    return { live: ld, due: due, daysLeft: Math.ceil((due - Date.now()) / 86400000), host: host };
  };
  /* Renewal + update notification panel data: har live app/pack ek entry. */
  var renewalEntries = function (all, profs) {
    var packs = all.filter(isPackBuyBk), out = [];
    packs.forEach(function (pk) {
      if (packStoppedBk(all, pk)) { return; }
      var apps = packAppsOf(all, pk.id).filter(function (a) { return a.status !== 'cancelled'; });
      var liveApps = apps.filter(function (a) { return !!liveOf(a) && a.status !== 'transferred'; });
      var u = (profs && profs[pk.user_id]) || {};
      var c = packCounters(all, pk);
      if (liveApps.length) {
        liveApps.forEach(function (a) { var r = renewalOf(a, pk); if (r) { out.push({ user: u, pack: pk, app: a, name: a.app_name || 'App', r: r, upd: updInfo(a), c: c }); } });
      } else {
        var r2 = renewalOf(pk, pk);
        if (r2) { out.push({ user: u, pack: pk, app: null, name: (pk.app_name && pk.app_name !== 'App details pending') ? pk.app_name : 'App (details pending)', r: r2, upd: updInfo(pk), c: c }); }
      }
    });
    /* pack ke bina wale live app rows (purane standalone) */
    all.filter(function (b) { return (b.description || '').indexOf('PACKAPP:') !== 0 && !isPackBuyBk(b) && !!liveOf(b) && b.status !== 'transferred' && b.status !== 'cancelled'; }).forEach(function (b) {
      var r = renewalOf(b, null); if (r) { out.push({ user: (profs && profs[b.user_id]) || {}, pack: null, app: b, name: b.app_name || 'App', r: r, upd: updInfo(b), c: null }); }
    });
    out.sort(function (x, y) { return x.r.due - y.r.due; });
    return out;
  };
  var renewalPanelHtml = function (all, profs, includeOwn) {
    var es = renewalEntries(all, profs).filter(function (e) { return includeOwn || !isOwnEmail(e.user && e.user.email); });
    var dueSoon = es.filter(function (e) { return e.r.daysLeft <= 7; }).length;
    var dueNow = es.filter(function (e) { return e.r.daysLeft <= 0; }).length;
    var rows = es.map(function (e) {
      var dl = e.r.daysLeft;
      var badge = dl < 0 ? '<span class="pill2 bad">🔴 Renewal DUE — ' + (-dl) + ' din late</span>' : (dl === 0 ? '<span class="pill2 bad">🔴 Renewal AAJ due hai</span>' : (dl <= 7 ? '<span class="pill2 warn">⏳ Renewal me ' + dl + ' din bache</span>' : '<span class="pill2">🟢 Renewal me ' + dl + ' din bache</span>'));
      return '<p class="kv" style="border-top:1px dashed #e2e8f0;padding-top:8px;' + (dl <= 0 ? 'background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:8px 10px' : dl <= 7 ? 'background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:8px 10px' : '') + '">' + badge + ' <b>' + esc(e.name) + '</b> — ' + esc(e.user.full_name || '') + ' &lt;' + esc(e.user.email || '') + '&gt;' + (e.user.phone ? ' · ' + esc(e.user.phone) : '') +
        '<br>Plan: ' + esc(e.pack ? e.pack.plan : '-') + (e.c ? ' · Publish DONE ' + e.c.pubDone + '/' + e.c.pubTotal : '') + ' · LIVE: ' + e.r.live + ' · <b>Renewal due: ' + new Date(e.r.due).toLocaleDateString('en-GB') + '</b> (' + money(e.r.host) + '/30 din)' +
        '<br>🔄 Updates: <b>' + e.upd.count + ' ho gaye</b>' + (e.upd.last ? ' · last update: ' + e.upd.last : ' · abhi koi update nahi') + (e.upd.dates.length ? ' · dates: ' + e.upd.dates.join(', ') : '') + ' · ' + 'har update <b>' + money(299) + '</b>' + '</p>';
    }).join('');
    return '<div class="card" style="margin-bottom:16px;border-color:' + (dueSoon ? '#fca5a5' : '#bbf7d0') + '"><h3 style="margin:0 0 4px">🔔 Renewal &amp; Update Notifications' + (dueNow ? ' — <span style="color:#b91c1c">' + dueNow + ' renewal DUE hai, paisa lena hai!</span>' : (dueSoon ? ' — <span style="color:#b91c1c">' + dueSoon + ' renewal jaldi due hai!</span>' : '')) + '</h3>' +
      (es.length ? rows : '<p class="kv">Abhi koi live app nahi hai — publish mark karte hi yahan renewal date aur update detail khud dikhne lagegi.</p>') + '</div>';
  };

  /* ===== APP PLANS (19 Dec 2026) — app booking + included console plan =====
     App booking = bookings row, plan app-simple/app-business/app-growth,
     description tags: [ADV:amt:date] [BAL:amt:date] [APPSTAGE:x]
     [DELIVERY:date] [PUBLISHED:date] [CONSOLEBOOKING:id]
     Publish Complete par included console plan ki alag bookings row banti hai
     (RZP:appplan-included + [NEWPLAN:2026-12-18] + [LIVE:date] + [DONE:date]
     + [APPPLANLINK:appBookingId]) — isiliye console validity/hosting/quota
     purane proper system se hi chalta hai, random naya system nahi. */
  var APPPLANS = {
    'app-simple': { name: 'Simple App', price: 5000, console: 'starter', consoleName: 'Starter ₹999' },
    'app-business': { name: 'Business App', price: 10000, console: 'creator', consoleName: 'Creator ₹1,499' },
    'app-growth': { name: 'Growth App', price: 15000, console: 'growth', consoleName: 'Growth ₹1,999' }
  };
  var APP_STAGES = [['advance-pending','Advance pending'],['working','Kaam chal raha hai'],['ready','App ready'],['review','Review me hai'],['live','Publish Complete / Live'],['handover','Handover ho gaya']];
  var isAppPlanBk = function (b) { return !!APPPLANS[b && b.plan]; };
  var appTag = function (b, tag) { var m = ((b && b.description) || '').match(new RegExp('\\[' + tag + ':([^\\]]+)\\]')); return m ? m[1] : null; };
  var appPay = function (b, tag) { var v = appTag(b, tag); if (!v) { return { amt: 0, date: '' }; } var p = v.split(':'); return { amt: Number(p[0]) || 0, date: p[1] || '' }; };
  var appStageOf = function (b) { return appTag(b, 'APPSTAGE') || 'advance-pending'; };
  var appStageLabel = function (st) { for (var i = 0; i < APP_STAGES.length; i++) { if (APP_STAGES[i][0] === st) { return APP_STAGES[i][1]; } } return st; };
  var setAppTag = function (desc, tag, val) {
    var d = String(desc || '');
    var re = new RegExp('\\[' + tag + ':[^\\]]*\\]');
    if (val === null || val === '') { return d.replace(re, '').replace(/\s{2,}/g, ' ').trim(); }
    if (re.test(d)) { return d.replace(re, '[' + tag + ':' + val + ']'); }
    return (d + ' [' + tag + ':' + val + ']').trim();
  };
  var appNotesOf = function (b) { return String((b && b.description) || '').replace(/^APPPLAN:[^\n]*(\n|$)/, '').replace(/\[(ADV|BAL|APPSTAGE|DELIVERY|PUBLISHED|CONSOLEBOOKING):[^\]]*\]/g, '').trim(); };
  function bookingCard(b, profs, all, opts) {
    opts = opts || {};
    var u = (profs && profs[b.user_id]) || {};
    var PLN2 = { standard: 'Standard Publishing', admob: 'Publishing + AdMob', starter: 'Starter Pack', creator: 'Creator Pack', growth: 'Growth Pack', pro: 'Pro Pack', renewal: 'Console Renewal', transfer: 'Transfer Add-on' };
    var plan = (PLN2[b.plan] || PLN2.standard) + ' &middot; ' + money(priceOfBk(b)) + ((b.plan === 'standard' || b.plan === 'admob') ? '/mo' : '');
    var doneD = doneOf(b);
    var PQ = specBk(b), partsLine = '', admobBtn = '';
    var stopped = isPackBuyBk(b) && packStoppedBk(all, b);
    if (PQ && isPackBuyBk(b)) {
      var c = packCounters(all, b);
      if (!opts.noParts) { partsLine = '<div class="kv" style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:8px 10px;line-height:1.7"><b>Publish quota:</b> DONE ' + c.pubDone + '/' + c.pubTotal + '<br><b>Transfer:</b> ' + c.trDone + '/' + c.trTotal + (PQ.admob ? '<br><b>AdMob:</b> ' + (c.admobDone ? '<b>DONE ✓</b>' : 'baki hai') : '') + newInfoBk(b, all).replace(/ &middot; /g, '<br>') + '</div>'; }
      if (PQ.admob && !c.admobDone) { admobBtn = '<div class="acts"><button class="btn btn-sm" data-badmob="' + b.id + '" type="button">AdMob DONE mark karo</button></div>'; }
      if (!stopped && c.pubDone < c.pubTotal) { admobBtn += '<div class="acts"><button class="btn btn-primary btn-sm" data-bpackdone="' + b.id + '" type="button">✓ Publish ho gaya — mark karo (quota DONE hoga)</button></div>'; }
    }
    var isAppOrPack = (b.description || '').indexOf('PACKAPP:') === 0 || (PQ && isPackBuyBk(b));
    var updLine = '';
    if (isAppOrPack) {
      var ui = updInfo(b);
      updLine = '<p class="kv" style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:8px 10px">🔄 <b>Updates: ' + ui.count + ' ho gaye</b>' + (ui.last ? ' · last update: ' + ui.last : '') + (ui.dates.length ? ' · dates: ' + ui.dates.join(', ') : '') + ' · har update ' + money(299) + '/update</p>' +
        '<div class="acts"><button class="btn btn-sm" data-bupd="' + b.id + '" type="button">+1 Update ho gaya mark karo</button>' +
        '<input class="input" type="number" min="0" max="99" value="' + ui.count + '" data-updcount="' + b.id + '" style="max-width:80px" title="Total updates set karo">' +
        '<button class="btn btn-outline btn-sm" data-bupdset="' + b.id + '" type="button">Update count set karo</button></div>';
    }
    var admob = (b.admob_email || b.admob_app_id || b.admob_pub_id || b.admob_ad_types) ? '<p class="kv"><b>AdMob:</b> ' + esc(b.admob_email || '-') + (b.admob_app_id ? ' &middot; App ID: ' + esc(b.admob_app_id) : '') + (b.admob_pub_id ? ' &middot; Pub ID: ' + esc(b.admob_pub_id) : '') + (b.admob_ad_types ? ' &middot; Ads: ' + esc(b.admob_ad_types) : '') + '</p>' : '';
    return '<div class="card item"><div class="grow"><h3>' + esc(b.app_name || 'App details pending') + '</h3>' +
      '<div class="mt-1"><span class="pill2">' + plan + '</span> <span class="pill2 ' + (b.payment_status === 'paid' ? '' : 'warn') + '">' + esc(b.payment_status || 'pending') + '</span> <span class="pill2">' + esc(b.status || 'booked') + '</span></div>' +
      (opts.hideUser ? '' : '<p class="kv"><b>User:</b> ' + esc(u.full_name || '') + ' &lt;' + esc(u.email || b.user_id) + '&gt;' + (u.phone ? ' &middot; ' + esc(u.phone) : '') + '</p>') +
      (b.package_name ? '<p class="kv"><b>Package:</b> ' + esc(b.package_name) + '</p>' : '') +
      (b.category ? '<p class="kv"><b>Category:</b> ' + esc(b.category) + '</p>' : '') +
      (dispDesc(b.description) ? '<p class="kv"><b>Details:</b> ' + esc(dispDesc(b.description)) + '</p>' : '') +
      (b.file_links ? '<p class="kv"><b>Files:</b> ' + esc(b.file_links) + '</p>' : '') + admob +
      partsLine + admobBtn + updLine +
      '<p class="kv"><b>Booked:</b> ' + new Date(b.created_at).toLocaleString() + (liveOf(b) ? ' &middot; <b>📅 App publish date: ' + liveOf(b) + '</b> (hosting/validity isi date se active)' : '') + '</p>' +
      (isAppOrPack ? '<div class="acts" style="align-items:center"><label style="font-size:.85rem">📅 Publish date (apni marzi ki date chuno): <input class="input" type="date" data-pubdate="' + b.id + '" value="' + (liveOf(b) || todayIso()) + '" style="max-width:170px;display:inline-block"></label><button class="btn btn-outline btn-sm" data-setlive="' + b.id + '" type="button">Publish date set karo</button></div><p class="hint">Date set karte hi user dashboard me yahi publish date dikhegi aur hosting/validity/renewal isi date se gina jayega.</p>' : '') +
      '<div class="acts"><select class="select" data-bs="' + b.id + '" style="max-width:170px">' + BK_STS.map(function (st) { return '<option' + (st === b.status ? ' selected' : '') + '>' + st + '</option>'; }).join('') + '</select>' +
                  (isMoneyBk(b) ? '<select class="select" data-bpay="' + b.id + '" style="max-width:120px" title="Payment status"><option value="paid"' + (b.payment_status === 'paid' ? ' selected' : '') + '>paid</option><option value="pending"' + (b.payment_status === 'paid' ? '' : ' selected') + '>pending</option></select>' : '') +
                  (b.description && b.description.indexOf('PACKAPP:') === 0 ? (doneD ? '<span class="pill2">DONE ✓ ' + doneD + '</span>' : '<button class="btn btn-sm" data-bdone="' + b.id + '" type="button">✓ Publish ho gaya — mark karo</button>') : '') +
      '<button class="btn btn-outline btn-sm" data-trk="' + b.id + '" type="button">&#128205; App Tracking</button>' +
      '<button class="btn btn-danger btn-sm" data-bx="' + b.id + '" type="button">Delete</button></div>' +
      '<div id="trk-' + b.id + '"></div></div></div>';
  }
  function wireBookingView() {
    $('#view').onchange = async function (e) {
      var ps = e.target.closest('[data-bpay]');
      if (ps) {
        if (!(await cfConfirm('Change payment status to \u201C' + ps.value + '\u201D?'))) { show(); return; }
        var pbid = ps.getAttribute('data-bpay');
        if (ps.value !== 'paid') { api('/rest/v1/bookings?id=eq.' + pbid, { method: 'PATCH', body: { payment_status: ps.value } }).then(show).catch(function (er) { alert(er.message); show(); }); return; }
        /* Booking ACTIVE/paid karte hi automatic setup: activation date aaj se,
           naya pack hai to naye terms tag — validity/hosting/quota/dashboard
           sab isi row se khud chalega, alag se kuch set nahi karna. */
        api('/rest/v1/bookings?id=eq.' + pbid + '&select=description,plan,created_at').then(function (rows) {
          var r0 = (rows && rows[0]) || {}; var d0 = r0.description || '';
          if (!/\[ACTIVATED:/.test(d0)) { d0 = (d0 + ' [ACTIVATED:' + todayIso() + ']').trim(); }
          if (NEW_PACKQ[r0.plan] && d0.indexOf('[NEWPLAN') < 0 && new Date(r0.created_at).getTime() >= new Date('2026-12-18T11:45:00+05:30').getTime()) { d0 += ' [NEWPLAN:2026-12-18]'; }
          return api('/rest/v1/bookings?id=eq.' + pbid, { method: 'PATCH', body: { payment_status: 'paid', description: d0 } });
        }).then(show).catch(function (er) { alert(er.message); show(); });
        return;
      }
      var st = e.target.closest('[data-bs]'); if (!st) { return; }
      if (!(await cfConfirm(st.value === 'transferred' ? 'Ye app client ke console par TRANSFER ho gaya hai?\n\nSirf isi entry ka plan band hoga: user dashboard me plan ruk jayega, aur validity, hosting aur renewal charge band ho jayenge. User ki baaki entries par koi asar nahi hoga.' : 'Change booking status to \u201C' + st.value + '\u201D?'))) { show(); return; }
      var bid = st.getAttribute('data-bs');
      var patch = { status: st.value };
      var go = function () { api('/rest/v1/bookings?id=eq.' + bid, { method: 'PATCH', body: patch }).then(show).catch(function (er) { alert(er.message); show(); }); };
      if (st.value !== 'published') {
        api('/rest/v1/bookings?id=eq.' + bid + '&select=description').then(function (rows) {
          var d9 = (rows && rows[0] && rows[0].description) || '';
          var n9 = d9.replace(/\s*\[TRANSFERRED:[^\]]*\]/g, '');
          if (st.value === 'transferred') { n9 = (n9 ? n9 + '\n' : '') + '[TRANSFERRED:' + todayIso() + ']'; }
          if (n9 !== d9) { patch.description = n9; }
          go();
        }).catch(function (er) { alert(er.message); show(); });
      } else if (st.value === 'published') {
        api('/rest/v1/bookings?id=eq.' + bid + '&select=description').then(function (rows) {
          var d = ((rows && rows[0] && rows[0].description) || '').replace(/\s*\[TRANSFERRED:[^\]]*\]/g, '');
          var iso = todayIso();
          var nd2 = /\[LIVE:\d{4}-\d{2}-\d{2}\]/.test(d) ? d : (d ? d + '\n[LIVE:' + iso + ']' : '[LIVE:' + iso + ']');
          if (d.indexOf('PACKAPP:') === 0) { if (!/\[DONE:/.test(nd2)) { nd2 = nd2 + '\n[DONE:' + iso + ']'; } }
          else if (d.indexOf('RZP:') === 0 || d.indexOf('[MANUAL:') >= 0) { if (!/\[(DONE|PACKDONE):/.test(nd2)) { nd2 = nd2 + '\n[PACKDONE:' + iso + ']'; } }
          else if (!/\[DONE:/.test(nd2)) { nd2 = nd2 + '\n[DONE:' + iso + ']'; }
          patch.description = nd2;
          go();
        }).catch(function (er) { alert(er.message); show(); });
      }
    };
    $('#view').onclick = async function (e) {
      var sl = e.target.closest('[data-setlive]');
      if (sl) {
        var slid = sl.getAttribute('data-setlive');
        var inp = document.querySelector('[data-pubdate="' + slid + '"]');
        var pdate = inp ? inp.value : '';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(pdate)) { alert('Pehle publish date chuno.'); return; }
        if (!(await cfConfirm('App publish date ' + pdate + ' set karna hai? User dashboard me yahi date dikhegi aur hosting/validity/renewal isi date se gina jayega.'))) { return; }
        api('/rest/v1/bookings?id=eq.' + slid + '&select=description,status').then(function (rows) {
          var d = (rows && rows[0] && rows[0].description) || '';
          var nd = /\[LIVE:\d{4}-\d{2}-\d{2}\]/.test(d) ? d.replace(/\[LIVE:\d{4}-\d{2}-\d{2}\]/, '[LIVE:' + pdate + ']') : (d ? d + '\n[LIVE:' + pdate + ']' : '[LIVE:' + pdate + ']');
          if (d.indexOf('PACKAPP:') === 0) { nd = /\[DONE:\d{4}-\d{2}-\d{2}\]/.test(nd) ? nd.replace(/\[DONE:\d{4}-\d{2}-\d{2}\]/, '[DONE:' + pdate + ']') : nd + '\n[DONE:' + pdate + ']'; }
          else if (!/\[(DONE|PACKDONE):/.test(nd)) { nd = nd + '\n[PACKDONE:' + pdate + ']'; }
          return api('/rest/v1/bookings?id=eq.' + slid, { method: 'PATCH', body: { description: nd, status: rows && rows[0] && rows[0].status === 'transferred' ? 'transferred' : 'published' } });
        }).then(show).catch(function (er) { alert(er.message); show(); });
        return;
      }
      var mba = e.target.closest('[data-mbadd]');
      if (mba) {
        var mp = mba.getAttribute('data-mbadd') || 'mb';
        var g = function (id) { var el = document.getElementById(mp + '-' + id); return el ? el.value.trim() : ''; };
        var mEmail = g('email').toLowerCase(), mName = g('name'), mPhone = g('phone'), mPlan = g('plan');
        var mAmt = parseInt(g('amt') || '0', 10), mApp = g('app'), mPkg = g('pkg'), mPub = g('pub'), mHost = g('host'), mValid = g('valid');
        var mFreeEl = document.getElementById(mp + '-free');
        var mFree = mPlan === 'pro' && mFreeEl && mFreeEl.checked; mHost = '599';
        if (!mEmail || mEmail.indexOf('@') < 0) { alert('Client ka sahi email likho — login par usi email se dashboard me plan dikhega.'); return; }
        if (!mApp) { alert('App ka naam likho — har app ki alag entry banti hai.'); return; }
        var mPay = g('paid');
        if (!mAmt || mAmt <= 0) { alert('Kitna paisa aaya hai wo likho.'); return; }
        mba.disabled = true;
        /* 27 Dec 2026: pehle email+plan match hone par purani entry OVERWRITE hoti thi.
           Ab har app ki nayi alag row banti hai. Purani row me kuch nahi likha jata;
           sirf wahi app dobara bharne par, poochkar, use client ke account se joda jata hai. */
        try {
          var rr = await Promise.all([
            api('/rest/v1/profiles?select=id,email,full_name,phone&email=ilike.' + encodeURIComponent(mEmail.replace(/([\\%_*])/g, '\\$1'))),
            api('/rest/v1/bookings?select=id,user_id,plan,app_name,package_name,status,description&plan=eq.' + encodeURIComponent(mPlan) + '&order=created_at.desc&limit=1000')
          ]);
          var prof = rr[0].filter(function (p) { return String(p.email || '').toLowerCase().trim() === mEmail; })[0];
          var mine = rr[1].filter(function (b) { return isPackBuyBk(b) && b.status !== 'cancelled' && (manualEmailOf(b) === mEmail || (prof && b.user_id === prof.id)); });
          var same = mine.filter(function (b) { return sameAppBk(b, mApp, mPkg); })[0];
          if (same && prof && same.user_id !== prof.id) {
            if (await cfConfirm(mApp + ' ki ' + mPlan + ' entry pehle se hai, par client ke account se judi nahi hai.\n\nUsi entry ko ' + mEmail + ' ke account se jod dein? Entry ki aur koi detail nahi badlegi.')) {
              await api('/rest/v1/bookings?id=eq.' + same.id, { method: 'PATCH', body: { user_id: prof.id } });
              alert('Entry client ke account se jud gayi. Baaki details waisi hi hain.'); show(); return;
            }
            mba.disabled = false; return;
          }
          var warn = same ? 'DHYAN DO: isi app (' + mApp + ') ki ' + mPlan + ' entry pehle se hai. Naya payment aaya ho tabhi aage badho.\n\n' :
            (mine.length ? 'Is client ke paas ' + mPlan + ' plan ki ' + mine.length + ' entry pehle se hai. Ye alag nayi entry banegi, purani waisi hi rahegi.\n\n' : '');
          if (!(await cfConfirm(warn + 'NAYI entry: ' + mApp + '\nClient: ' + mName + ' (' + mEmail + ')\nPlan: ' + mPlan + ' · ' + money(mAmt) + ' paid\n\nRevenue me alag count hogi. Add karna hai?'))) { mba.disabled = false; return; }
          var desc = '[MANUAL:1][ENTRY:' + newEntryId() + '][MANUALEMAIL:' + mEmail + '][MANUALNAME:' + mName + '][MANUALPHONE:' + mPhone + '][PAIDAMT:' + mAmt + ']' +
            (mHost ? '[HOSTAMT:' + mHost + ']' : '') + (mValid ? '[VALIDTILL:' + mValid + ']' : '') + (mFree ? '[FREETRANSFER:1]' : '') +
            ' [NEWPLAN:2026-12-18] [ACTIVATED:' + (/^\d{4}-\d{2}-\d{2}$/.test(mPay) ? mPay : todayIso()) + ']' + (mPub ? ' [LIVE:' + mPub + '] [PACKDONE:' + mPub + ']' : '') +
            '\nManual booking — paisa website ke bahar aaya (UPI/QR). App: ' + mApp + (mPkg ? ' (' + mPkg + ')' : '') + (g('note') ? '. ' + g('note').replace(/[\[\]]/g, '') : '');
          var uidNew = prof ? prof.id : (S && S.user ? S.user.id : null);
          if (!uidNew) { throw new Error('Admin login nahi mila'); }
          await api('/rest/v1/bookings', { method: 'POST', body: { user_id: uidNew, plan: mPlan, app_name: mApp, package_name: mPkg || null, description: desc, status: mPub ? 'published' : 'booked', payment_status: 'paid' } });
          alert('Nayi entry add ho gayi: ' + mApp + '. ' + (prof ? 'Client ke dashboard me dikhegi.' : 'Is email ka account abhi nahi mila. Client register kare, phir yahi app dobara bharne par entry uske account se jud jayegi.'));
          show();
        } catch (er) { mba.disabled = false; alert('Add nahi hua: ' + er.message); }
        return;
      }
      var ub = e.target.closest('[data-uback]');
      if (ub) { usersMode = 'list'; profileUid = null; show(); return; }
      var cb = e.target.closest('[data-cback]');
      if (cb) { consoleUid = null; show(); return; }
      var cu = e.target.closest('[data-cuser]');
      if (cu) { consoleUid = cu.getAttribute('data-cuser'); show(); return; }
      var tk = e.target.closest('[data-trk]');
      if (tk) { toggleTracking(tk.getAttribute('data-trk')); return; }
      var sv = e.target.closest('[data-tksave]');
      if (sv) { saveTracking(sv.getAttribute('data-tksave')); return; }
      var dl = e.target.closest('[data-tkdel]');
      if (dl) { delShot(dl.getAttribute('data-bid'), dl.getAttribute('data-tkdel'), dl.getAttribute('data-path')); return; }
      var db = e.target.closest('[data-bdone]');
      if (db) {
        if (!(await cfConfirm('App Play Store par publish ho gaya hai? Mark karne se: 1 publish quota use hoga, app LIVE dikhega, aur customer ke dashboard me aaj se 30 din ka hosting renewal timer khud chalu ho jayega.'))) { return; }
        var did = db.getAttribute('data-bdone');
        api('/rest/v1/bookings?id=eq.' + did + '&select=description').then(function (rows) {
          var dd2 = (rows && rows[0] && rows[0].description) || '';
          var iso = todayIso(), nd = dd2;
          if (!/\[DONE:/.test(nd)) { nd = (nd ? nd + '\n' : '') + '[DONE:' + iso + ']'; }
          if (!/\[LIVE:/.test(nd)) { nd = nd + '\n[LIVE:' + iso + ']'; }
          return api('/rest/v1/bookings?id=eq.' + did, { method: 'PATCH', body: { description: nd, status: 'published' } });
        }).then(show).catch(function (er) { alert(er.message); show(); });
        return;
      }
      var ab = e.target.closest('[data-badmob]');
      if (ab) {
        if (!(await cfConfirm('Is pack ka AdMob setup pura ho gaya hai? DONE mark karne se user ke profile me AdMob part band (done) ho jayega.'))) { return; }
        var aid = ab.getAttribute('data-badmob');
        api('/rest/v1/bookings?id=eq.' + aid + '&select=description').then(function (rows) {
          var dd3 = (rows && rows[0] && rows[0].description) || '';
          if (/\[ADMOBDONE:/.test(dd3)) { return null; }
          return api('/rest/v1/bookings?id=eq.' + aid, { method: 'PATCH', body: { description: (dd3 ? dd3 + '\n' : '') + '[ADMOBDONE:' + todayIso() + ']' } });
        }).then(show).catch(function (er) { alert(er.message); show(); });
        return;
      }
      var pd = e.target.closest('[data-bpackdone]');
      if (pd) {
        if (!(await cfConfirm('App Play Store par publish ho gaya hai? Mark karne se: 1 publish quota DONE hoga, app LIVE dikhega, aur customer ke dashboard me aaj se 30 din ka hosting renewal timer khud chalu ho jayega.'))) { return; }
        var pid = pd.getAttribute('data-bpackdone');
        api('/rest/v1/bookings?id=eq.' + pid + '&select=description').then(function (rows) {
          var dd4 = (rows && rows[0] && rows[0].description) || '';
          var iso2 = todayIso(), nd3 = dd4;
          nd3 = (nd3 ? nd3 + '\n' : '') + '[PACKDONE:' + iso2 + ']';
          if (!/\[LIVE:/.test(nd3)) { nd3 = nd3 + '\n[LIVE:' + iso2 + ']'; }
          return api('/rest/v1/bookings?id=eq.' + pid, { method: 'PATCH', body: { description: nd3, status: 'published' } });
        }).then(show).catch(function (er) { alert(er.message); show(); });
        return;
      }
      var ub2 = e.target.closest('[data-bupd]');
      if (ub2) {
        if (!(await cfConfirm('Ek update ho gaya mark karna hai? Customer ke dashboard me update count +1 aur aaj ki date dikhegi.'))) { return; }
        var uid = ub2.getAttribute('data-bupd');
        api('/rest/v1/bookings?id=eq.' + uid + '&select=description').then(function (rows) {
          var dd5 = (rows && rows[0] && rows[0].description) || '';
          var nd4 = (dd5 ? dd5 + '\n' : '') + '[UPD:' + todayIso() + ']';
          var m5 = nd4.match(/\[UPDCOUNT:(\d+)\]/);
          if (m5) { nd4 = nd4.replace(/\[UPDCOUNT:\d+\]/, '[UPDCOUNT:' + (parseInt(m5[1], 10) + 1) + ']'); }
          return api('/rest/v1/bookings?id=eq.' + uid, { method: 'PATCH', body: { description: nd4 } });
        }).then(show).catch(function (er) { alert(er.message); show(); });
        return;
      }
      var us = e.target.closest('[data-bupdset]');
      if (us) {
        var sid = us.getAttribute('data-bupdset');
        var inp = document.querySelector('[data-updcount="' + sid + '"]');
        var nv = inp ? parseInt(inp.value, 10) : NaN;
        if (isNaN(nv) || nv < 0) { alert('Sahi update count likho (0 ya usse zyada).'); return; }
        if (!(await cfConfirm('Total updates ' + nv + ' set karna hai? Customer ke dashboard me yahi count dikhega.'))) { return; }
        api('/rest/v1/bookings?id=eq.' + sid + '&select=description').then(function (rows) {
          var dd6 = (rows && rows[0] && rows[0].description) || '';
          var nd5 = /\[UPDCOUNT:\d+\]/.test(dd6) ? dd6.replace(/\[UPDCOUNT:\d+\]/, '[UPDCOUNT:' + nv + ']') : (dd6 ? dd6 + '\n' : '') + '[UPDCOUNT:' + nv + ']';
          return api('/rest/v1/bookings?id=eq.' + sid, { method: 'PATCH', body: { description: nd5 } });
        }).then(show).catch(function (er) { alert(er.message); show(); });
        return;
      }
      var b = e.target.closest('[data-bx]'); if (!b) { return; }
      if (await cfConfirm('Delete this booking?')) { api('/rest/v1/bookings?id=eq.' + b.getAttribute('data-bx'), { method: 'DELETE' }).then(show).catch(fail); }
    };
  }


