/* CodeCrafix admin panel, part 3 of 3. Load order: admin-page-1, 2, 3 (they share one page scope). */
  /* ---------- app bookings (Simple/Business/Growth app plans) ---------- */
  function vAppBookings() {
    return Promise.all([
      api('/rest/v1/bookings?select=*&order=created_at.desc&limit=500'),
      api('/rest/v1/profiles?select=id,email,full_name,phone&order=created_at.desc&limit=300').catch(function () { return []; })
    ]).then(function (res) {
      var all = res[0], profs = {};
      res[1].forEach(function (p) { profs[p.id] = p; });
      var apps = all.filter(isAppPlanBk);
      var realApps = apps.filter(function (b) { return !isOwnBk(b, profs); });
      var totalAdv = 0, totalBal = 0, liveN = 0;
      realApps.forEach(function (b) { totalAdv += appPay(b, 'ADV').amt; totalBal += appPay(b, 'BAL').amt; if (appStageOf(b) === 'live' || appStageOf(b) === 'handover') { liveN++; } });
      var userOpts = res[1].map(function (p) { return '<option value="' + esc(p.id) + '">' + esc((p.full_name || '(no name)') + ' — ' + (p.email || '') + (p.phone ? ' — ' + p.phone : '')) + '</option>'; }).join('');
      var planOpts = Object.keys(APPPLANS).map(function (k) { var P = APPPLANS[k]; return '<option value="' + k + '">' + esc(P.name + ' — ' + money(P.price) + ' (included console: ' + P.consoleName + ')') + '</option>'; }).join('');
      var form = '<div class="card" style="padding:16px;margin-bottom:16px"><h3 style="margin:0 0 10px">➕ Nayi App Booking</h3>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">' +
        '<label>Client (registered user)<select class="select" id="ab-user">' + userOpts + '</select></label>' +
        '<label>App Plan<select class="select" id="ab-plan">' + planOpts + '</select></label>' +
        '<label>App / Business naam<input class="input" id="ab-app" placeholder="App ka naam"></label>' +
        '<label>Advance aaya (₹)<input class="input" id="ab-adv" type="number" min="0" placeholder="50% advance"></label>' +
        '<label>Advance tareekh<input class="input" id="ab-advdate" type="date" value="' + todayIso() + '"></label>' +
        '<label>Delivery date (5 din)<input class="input" id="ab-delivery" type="date"></label>' +
        '</div><label style="display:block;margin-top:10px">Note<textarea class="textarea" id="ab-note" rows="2" placeholder="Client ki requirement / note"></textarea></label>' +
        '<div class="acts"><button class="btn btn-primary" id="ab-create" type="button">App Booking Banao</button></div>' +
        '<p class="hint">Client pehle website par register kare, phir yaha booking banao — tabhi use dashboard me sab dikhega. Advance 50% aane par hi kaam shuru.</p></div>';
      var cardsById = {};
      apps.forEach(function (b) {
        var P = APPPLANS[b.plan], u = profs[b.user_id] || {};
        var adv = appPay(b, 'ADV'), bal = appPay(b, 'BAL');
        var paidAmt = adv.amt + bal.amt, baki = Math.max(0, P.price - paidAmt);
        var stage = appStageOf(b), pub = appTag(b, 'PUBLISHED'), consId = appTag(b, 'CONSOLEBOOKING');
        var consRow = consId ? all.filter(function (x) { return String(x.id) === String(consId); })[0] : all.filter(function (x) { return (x.description || '').indexOf('[APPPLANLINK:' + b.id + ']') >= 0; })[0];
        var stageOpts = APP_STAGES.map(function (st) { return '<option value="' + st[0] + '"' + (st[0] === stage ? ' selected' : '') + '>' + esc(st[1]) + '</option>'; }).join('');
        var consInfo = consRow
          ? '<span class="pill2">🟢 Console ACTIVE: ' + esc(P.consoleName) + '</span> <span class="kv">Publish: <b>' + esc(pub || liveOf(consRow) || '-') + '</b> · ' + esc(newInfoBk(consRow).replace(/&middot;/g, '·').replace(/<[^>]+>/g, '')) + '</span>'
          : '<span class="pill2 warn">Console plan abhi active nahi — Publish Complete mark karte hi ' + esc(P.consoleName) + ' active ho jayega</span>';
        cardsById[b.id] = '<div class="card item" data-appbk="' + esc(b.id) + '"><div class="grow">' +
          '<h3>' + esc(b.app_name || P.name) + ' <span class="pill2">' + esc(P.name + ' · ' + money(P.price)) + '</span> <span class="pill2 ' + (stage === 'live' || stage === 'handover' ? '' : 'warn') + '">' + esc(appStageLabel(stage)) + '</span></h3>' +
          '<p class="kv"><b>Client:</b> ' + esc(u.full_name || '-') + ' · ' + esc(u.email || '-') + (u.phone ? ' · ' + esc(u.phone) : '') + '<br>' +
          '<b>Kul:</b> ' + money(P.price) + ' · <b>Advance:</b> ' + money(adv.amt) + (adv.date ? ' (' + esc(adv.date) + ')' : '') + ' · <b>Baki payment:</b> ' + money(bal.amt) + (bal.date ? ' (' + esc(bal.date) + ')' : '') + ' · <b>Bacha hua:</b> ' + money(baki) + '<br>' +
          '<b>Delivery date:</b> ' + esc(appTag(b, 'DELIVERY') || '-') + ' · <b>Included console:</b> ' + esc(P.consoleName) + '</p>' +
          '<p style="margin-top:8px">' + consInfo + '</p>' +
          (appNotesOf(b) ? '<p class="kv">📝 ' + esc(appNotesOf(b)) + '</p>' : '') +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:12px">' +
          '<label>Status<select class="select" data-ab-stage>' + stageOpts + '</select></label>' +
          '<label>Advance ₹<input class="input" data-ab-adv type="number" min="0" value="' + adv.amt + '"></label>' +
          '<label>Advance date<input class="input" data-ab-advdate type="date" value="' + esc(adv.date) + '"></label>' +
          '<label>Baki payment ₹<input class="input" data-ab-bal type="number" min="0" value="' + bal.amt + '"></label>' +
          '<label>Baki date<input class="input" data-ab-baldate type="date" value="' + esc(bal.date) + '"></label>' +
          '<label>Delivery date<input class="input" data-ab-delivery type="date" value="' + esc(appTag(b, 'DELIVERY') || '') + '"></label>' +
          '<label>Publish date<input class="input" data-ab-pubdate type="date" value="' + esc(pub || todayIso()) + '"></label>' +
          '</div>' +
          '<div class="acts"><button class="btn btn-outline" data-ab-save type="button">Save karo</button>' +
          '<button class="btn btn-primary" data-ab-publish type="button">✅ Publish Complete — Console Active Karo</button>' +
          '<button class="btn btn-danger" data-ab-del type="button">Delete booking</button></div>' +
          '<p class="hint">Publish Complete dabate hi included console plan usi publish date se active: validity + hosting ₹599/mahina countdown shuru, dashboard me client ko Publish Complete + Console ACTIVE dikhega. Handover sirf pura payment aane ke baad.</p>' +
          '</div></div>';
      });
      var agroups = groupUsers(apps, profs);
      var asel = appUid ? agroups.filter(function (g) { return String(g.uid) === String(appUid); })[0] : null;
      if (appUid && !asel) { appUid = null; }
      if (asel) {
        var myCards = apps.filter(function (b) { return String(b.user_id) === String(appUid); });
        $('#view').innerHTML = userDetailHead(asel, 'data-aback', 'App Bookings') +
          myCards.map(function (b) { return cardsById[b.id] || ''; }).join('');
      } else {
        $('#view').innerHTML = '<h2 class="mb-1">App Bookings</h2><div class="stat">' +
          '<div class="card"><b>' + realApps.length + '</b>real app bookings</div><div class="card"><b>' + money(totalAdv) + '</b>real advance aaya</div>' +
          '<div class="card"><b>' + money(totalBal) + '</b>real baki payment aaya</div><div class="card"><b>' + liveN + '</b>real publish complete</div></div>' + '<p class="hint" style="margin:-6px 0 14px">Admin/test accounts ki app booking upar ke number aur paise me count nahi hoti.</p>' +
          form + (apps.length ? '<h2 class="mb-1">User chuno — usi ki app bookings khulengi</h2>' + userListCards(agroups, 'data-auser') : '<div class="empty-state">Abhi koi app booking nahi hai. Upar se pehli booking banao.</div>');
      }
      document.querySelectorAll('[data-auser]').forEach(function (btn) { btn.onclick = function () { appUid = btn.getAttribute('data-auser'); show(); }; });
      var abk = document.querySelector('[data-aback]'); if (abk) { abk.onclick = function () { appUid = null; show(); }; }
      var byId = {}; apps.forEach(function (b) { byId[b.id] = b; });
      var patchApp = function (b, desc, extra) {
        var body = { description: desc }; if (extra) { Object.keys(extra).forEach(function (k) { body[k] = extra[k]; }); }
        return api('/rest/v1/bookings?id=eq.' + b.id, { method: 'PATCH', body: body });
      };
      if ($('#ab-create')) { $('#ab-create').onclick = function () {
        var uid = $('#ab-user').value, plan = $('#ab-plan').value, appName = $('#ab-app').value.trim();
        var advAmt = Number($('#ab-adv').value) || 0, advDate = $('#ab-advdate').value || todayIso();
        var delivery = $('#ab-delivery').value, note = $('#ab-note').value.trim();
        if (!uid) { alert('Pehle client select karo'); return; }
        var P = APPPLANS[plan];
        var dupApp = apps.filter(function (x) { return String(x.user_id) === String(uid) && x.plan === plan && x.status !== 'cancelled' && String(x.app_name || '').toLowerCase() === String(appName || P.name).toLowerCase(); })[0];
        if (dupApp) { alert('Is client ki ye app booking pehle se hai — duplicate nahi banegi, revenue double nahi hoga. Neeche user kholkar wahi booking update karo.'); return; }
        this.disabled = true;
        var desc = 'APPPLAN:' + plan + ' [APPSTAGE:' + (advAmt > 0 ? 'working' : 'advance-pending') + ']' +
          (advAmt > 0 ? ' [ADV:' + advAmt + ':' + advDate + ']' : '') +
          (delivery ? ' [DELIVERY:' + delivery + ']' : '') + (note ? '\n' + note : '');
        api('/rest/v1/bookings', { method: 'POST', body: { user_id: uid, plan: plan, app_name: appName || P.name, description: desc, status: 'booked', payment_status: advAmt >= P.price ? 'paid' : 'pending' } })
          .then(show).catch(function (er) { alert(er.message); });
      }; }
      document.querySelectorAll('[data-appbk]').forEach(function (cardEl) {
        var b = byId[cardEl.getAttribute('data-appbk')]; if (!b) { return; }
        var q = function (sel) { return cardEl.querySelector(sel); };
        var collectDesc = function () {
          var d = b.description || '';
          d = setAppTag(d, 'APPSTAGE', q('[data-ab-stage]').value);
          var av = Number(q('[data-ab-adv]').value) || 0;
          d = setAppTag(d, 'ADV', av > 0 ? av + ':' + (q('[data-ab-advdate]').value || todayIso()) : null);
          var bv = Number(q('[data-ab-bal]').value) || 0;
          d = setAppTag(d, 'BAL', bv > 0 ? bv + ':' + (q('[data-ab-baldate]').value || todayIso()) : null);
          d = setAppTag(d, 'DELIVERY', q('[data-ab-delivery]').value || null);
          return d;
        };
        q('[data-ab-save]').onclick = function () {
          var st = q('[data-ab-stage]').value;
          var P = APPPLANS[b.plan];
          var paidAmt = (Number(q('[data-ab-adv]').value) || 0) + (Number(q('[data-ab-bal]').value) || 0);
          if (st === 'handover' && paidAmt < P.price) { alert('Handover abhi nahi — pura payment baki hai (' + money(P.price - paidAmt) + ' bacha hai). Code/database handover pura payment ke baad hi.'); return; }
          /* Status Publish Complete/Handover save karte hi included console
             automatic active — alag button dabana zaroori nahi. */
          if ((st === 'live' || st === 'handover') && !all.some(function (x) { return (x.description || '').indexOf('[APPPLANLINK:' + b.id + ']') >= 0; })) { q('[data-ab-publish]').click(); return; }
          patchApp(b, collectDesc(), { payment_status: paidAmt >= P.price ? 'paid' : 'pending' }).then(show).catch(function (er) { alert(er.message); });
        };
        q('[data-ab-publish]').onclick = async function () {
          var P = APPPLANS[b.plan];
          var pubDate = q('[data-ab-pubdate]').value || todayIso();
          var ok = await cfConfirm('Publish Complete mark karna hai?\n\nApp: ' + (b.app_name || P.name) + '\nPublish date: ' + pubDate + '\nIncluded console plan ' + P.consoleName + ' usi din se ACTIVE ho jayega — validity aur hosting ₹599/mahina countdown shuru.');
          if (!ok) { return; }
          try {
            var existing = all.filter(function (x) { return (x.description || '').indexOf('[APPPLANLINK:' + b.id + ']') >= 0; })[0];
            var consId = existing ? existing.id : null;
            if (!existing) {
              var rows = await api('/rest/v1/bookings', { method: 'POST', prefer: 'return=representation', body: {
                user_id: b.user_id, plan: P.console, app_name: b.app_name || P.name,
                description: 'RZP:appplan-included-' + b.id + ' [NEWPLAN:2026-12-18] [APPPLANLINK:' + b.id + '] [LIVE:' + pubDate + '] [DONE:' + pubDate + ']',
                status: 'published', payment_status: 'paid'
              } });
              consId = rows && rows[0] && rows[0].id;
            } else {
              var cd = existing.description || '';
              cd = setAppTag(cd, 'LIVE', pubDate); cd = setAppTag(cd, 'DONE', pubDate);
              await api('/rest/v1/bookings?id=eq.' + existing.id, { method: 'PATCH', body: { description: cd, status: 'published', payment_status: 'paid' } });
            }
            var d = collectDesc();
            d = setAppTag(d, 'APPSTAGE', 'live'); d = setAppTag(d, 'PUBLISHED', pubDate);
            if (consId) { d = setAppTag(d, 'CONSOLEBOOKING', consId); }
            await patchApp(b, d, { status: 'published' });
            show();
          } catch (er) { alert(er.message); }
        };
        q('[data-ab-del]').onclick = async function () {
          if (await cfConfirm('Ye app booking delete karna hai? Included console booking alag se Console Bookings me rahegi.')) {
            api('/rest/v1/bookings?id=eq.' + b.id, { method: 'DELETE' }).then(show).catch(function (er) { alert(er.message); });
          }
        };
      });
    });
  }

  /* ---------- users (registered profiles) ---------- */
  var ADMIN_EMAIL = 'barmanvivek0786@gmail.com';
  function isSelfUser(p) {
    if (!p) { return false; }
    if (p.email && String(p.email).toLowerCase() === ADMIN_EMAIL) { return true; }
    if (S && S.user && S.user.id && p.id === S.user.id) { return true; }
    return false;
  }
  function deleteUserComplete(p) {
    var em = p.email ? encodeURIComponent(p.email) : null;
    var best = function (path) { return api(path, { method: 'DELETE' }).catch(function () { return null; }); };
    var steps = [];
    if (em) {
      steps.push(best('/rest/v1/contact_messages?email=eq.' + em));
      steps.push(best('/rest/v1/custom_orders?email=eq.' + em));
      steps.push(best('/rest/v1/app_submissions?email=eq.' + em));
      steps.push(best('/rest/v1/reviews?email=eq.' + em));
      steps.push(best('/rest/v1/newsletter_subscribers?email=eq.' + em));
    }
    return Promise.all(steps)
      .then(function () { return api('/rest/v1/bookings?user_id=eq.' + p.id, { method: 'DELETE' }); })
      .then(function () { return api('/rest/v1/profiles?id=eq.' + p.id, { method: 'DELETE', prefer: 'return=representation' }); })
      .then(function (rows) {
        if (!rows || !rows.length) { throw new Error('User delete nahi hua — Supabase policy admin ko profiles delete allow nahi kar rahi. SQL policy lagani hogi.'); }
        return rows;
      });
  }
  var usersMode = 'list', profileUid = null;
  function vUsers() {
    return Promise.all([
      api('/rest/v1/profiles?select=*&order=created_at.desc&limit=300'),
      api('/rest/v1/bookings?select=*&order=created_at.desc&limit=500').catch(function () { return []; })
    ]).then(function (res) {
      var l = res[0], all = res[1], profs = {};
      l.forEach(function (p) { profs[p.id] = p; });
      if (usersMode === 'profile' && profileUid && profs[profileUid]) { renderUserProfile(profs[profileUid], all, profs); return; }
      usersMode = 'list';
      var counts = {};
      all.forEach(function (b) { counts[b.user_id] = (counts[b.user_id] || 0) + 1; });
      $('#view').innerHTML = '<div class="bar"><h2>Registered users (' + l.length + ')</h2></div>' +
        (l.map(function (p) {
          return '<div class="card item"><div class="grow"><h3>' + esc(p.full_name || '(no name)') + '</h3>' +
            '<p class="kv"><b>Email:</b> ' + esc(p.email || '') + '</p>' +
            (p.phone ? '<p class="kv"><b>Phone:</b> ' + esc(p.phone) + '</p>' : '') +
            (p.address ? '<p class="kv"><b>Address:</b> ' + esc(p.address) + '</p>' : '') +
            '<p class="kv"><b>Bookings:</b> ' + (counts[p.id] || 0) + ' &middot; <b>Joined:</b> ' + new Date(p.created_at).toLocaleString() + '</p>' +
            '<div class="acts"><button class="btn btn-primary btn-sm" data-uprof="' + p.id + '" type="button">Profile dekho →</button>' + (p.email ? '<a class="btn btn-outline btn-sm" href="mailto:' + esc(p.email) + '">Email user</a>' : '') + (isSelfUser(p) ? '<span class="pill2">Admin (aap)</span>' : '<button class="btn btn-danger btn-sm" data-udel="' + p.id + '" type="button">Delete user</button>') + '</div>' +
            '</div></div>';
        }).join('') || '<div class="empty-state">No users yet.</div>');
      $('#view').onchange = null;
      $('#view').onclick = async function (e) {
        var del = e.target.closest('[data-udel]');
        if (del) {
          var p = profs[del.getAttribute('data-udel')];
          if (!p) { return; }
          if (isSelfUser(p)) { alert('Admin apne aap ko delete nahi kar sakta.'); return; }
          var ok = await cfConfirm('Pakka delete karna hai?\n\nUser: ' + (p.full_name || '(no name)') + '\nEmail: ' + (p.email || '-') + '\nBookings: ' + (counts[p.id] || 0) + '\n\nIs user ka record, uski bookings aur messages sab delete ho jayenge. Wapas nahi aayega.');
          if (!ok) { return; }
          del.disabled = true; del.textContent = 'Delete ho raha hai…';
          deleteUserComplete(p).then(function () { alert('User delete ho gaya: ' + (p.email || p.full_name || '')); show(); })
            .catch(function (er) { alert(er.message); show(); });
          return;
        }
        var b = e.target.closest('[data-uprof]'); if (b) { usersMode = 'profile'; profileUid = b.getAttribute('data-uprof'); show(); }
      };
    });
  }
  function renderUserProfile(p, all, profs) {
    var mine = all.filter(function (b) { return b.user_id === p.id; });
    var packs = mine.filter(isPackBuyBk).sort(function (x, y) { return x.created_at < y.created_at ? 1 : -1; });
    var others = mine.filter(function (b) { return !isPackBuyBk(b) && (b.description || '').indexOf('PACKAPP:') !== 0; });
    var ini = (p.full_name || p.email || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
    var PN = { starter: 'Starter Pack', creator: 'Creator Pack', growth: 'Growth Pack', pro: 'Pro Pack' };
    var html = '<div class="bar"><button class="btn btn-outline btn-sm" data-uback="1" type="button">← Saare users</button><h2 style="margin:0">User Profile</h2></div>' +
      '<div class="card" style="margin-bottom:16px"><div class="a5-uphead"><div class="a5-ava">' + esc(ini) + '</div><div><h3 style="margin:0">' + esc(p.full_name || '(no name)') + '</h3>' +
      '<p class="kv"><b>Email:</b> ' + esc(p.email || '') + (p.phone ? ' &middot; <b>Phone:</b> ' + esc(p.phone) : '') + '</p>' +
      (p.address ? '<p class="kv"><b>Address:</b> ' + esc(p.address) + '</p>' : '') +
      '<p class="kv"><b>Joined:</b> ' + new Date(p.created_at).toLocaleString() + ' &middot; <b>Total bookings:</b> ' + mine.length + '</p></div></div></div>';
    var purchases = mine.filter(function (b) { return (b.description || '').indexOf('RZP:') === 0 || isPackBuyBk(b); }).sort(function (x, y) { return x.created_at < y.created_at ? 1 : -1; });
    var PLN = { starter: 'Starter Pack', creator: 'Creator Pack', growth: 'Growth Pack', pro: 'Pro Pack', renewal: 'Console Renewal', transfer: 'Transfer Add-on', standard: 'Standard Publishing', admob: 'Publishing + AdMob' };
    html += '<div class="card" style="margin-bottom:16px"><h3 style="margin:0 0 8px">&#129513; Plan Manager</h3>' +
      (purchases.length ? purchases.map(function (b) {
        return '<p class="kv"><b>' + (PLN[b.plan] || b.plan) + ' &middot; ' + money(priceOfBk(b)) + '</b> &middot; ' + esc(b.app_name || '') + ' <span class="pill2 ' + (b.payment_status === 'paid' ? '' : 'warn') + '">' + esc(b.payment_status || 'pending') + '</span> <span class="pill2">' + esc(b.status || 'booked') + '</span> &middot; Kharida: ' + new Date(b.created_at).toLocaleString() + '</p>';
      }).join('') : '<p class="kv">Abhi is user ka koi plan/purchase nahi hai.</p>') +
      '<div class="acts" style="margin-top:10px"><select class="select" id="pm-plan" style="max-width:240px">' +
      [['starter', 'Starter Pack &middot; &#8377;999'], ['creator', 'Creator Pack &middot; &#8377;1,499'], ['growth', 'Growth Pack &middot; &#8377;1,999'], ['pro', 'Pro Pack &middot; &#8377;2,499'], ['renewal', 'Hosting Renewal &middot; &#8377;599'], ['transfer', 'Transfer Add-on &middot; &#8377;599 (Pro 1 FREE)']].map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') +
      '</select><input class="input" id="pm-app" maxlength="120" placeholder="App ka naam (har app ki alag entry)" style="max-width:260px"><button class="btn btn-primary btn-sm" id="pm-go" type="button">Plan Active Karo</button></div>' +
      '<p class="tiny muted" style="margin-top:6px">Plan active karne par user ke dashboard me ye plan turant ACTIVE dikhega (payment: paid mark hoga) aur NAYE system (validity/hosting/transfer/update-limit rules) se chalega. Hosting/transfer sab users (purane + naye) par &#8377;599 hi chalega, Pro me 1 transfer FREE phir &#8377;599. Kisi bhi plan/app ka status (booked / published / completed / transferred / expired / cancelled) aur payment neeche uske card ke dropdown se badal sakte ho.</p></div>';
    if (!packs.length) { html += '<div class="empty-state">Is user ka koi pack nahi hai.</div>'; }
    /* Har entry ka apna status: same plan ki do entries ek saath ACTIVE reh sakti hain. */
    var packLabel = function (pk) {
      if (packStoppedBk(all, pk)) { return ' <span class="pill2 warn">Transferred — plan band</span>'; }
      if (pk.status === 'expired') { return ' <span class="pill2 warn">Expired</span>'; }
      if (pk.status === 'cancelled') { return ' <span class="pill2 warn">Cancelled</span>'; }
      if (pk.payment_status !== 'paid') { return ' <span class="pill2 warn">Payment pending</span>'; }
      return ' <span class="pill2">● ACTIVE</span>';
    };
    packs.forEach(function (pk, i) {
      var c = packCounters(all, pk);
      var pkApps2 = packAppsOf(all, pk.id).filter(function (a) { return !!liveOf(a) && a.status !== 'transferred'; });
      var pkRen = packStoppedBk(all, pk) ? null : pkApps2.length ? renewalOf(pkApps2[0], pk) : renewalOf(pk, pk);
      var pkUpd = updInfo(pkApps2.length ? pkApps2[0] : pk);
      html += '<div class="card" style="margin-bottom:6px"><div class="a5-packhead"><h3 style="margin:0">' + (PN[pk.plan] || pk.plan) + ' &middot; ' + money(priceOfBk(pk)) + ' &middot; ' + esc(pk.app_name || 'App details pending') + packLabel(pk) + '</h3><span class="tiny muted">Kharida: ' + new Date(pk.created_at).toLocaleString() + '</span></div>' +
        '<div class="a5-parts"><b>Service parts:</b> Publish DONE ' + c.pubDone + '/' + c.pubTotal + ' &middot; Transfer ' + c.trDone + '/' + c.trTotal + (c.admob ? ' &middot; AdMob: ' + (c.admobDone ? '<b>DONE ✓</b>' : 'baki hai') : ' &middot; AdMob: nahi hai') + newInfoBk(pk, all) +
        (pkRen ? '<br>🔔 <b>Hosting renewal due: ' + new Date(pkRen.due).toLocaleDateString('en-GB') + '</b> (' + (pkRen.daysLeft < 0 ? (-pkRen.daysLeft) + ' din LATE' : pkRen.daysLeft + ' din bache') + ', ' + money(pkRen.host) + '/30 din)' : '') +
        '<br>🔄 <b>Updates: ' + pkUpd.count + ' ho gaye</b>' + (pkUpd.last ? ' · last update: ' + pkUpd.last : '') + '</div></div>';
      html += bookingCard(pk, profs, all, { hideUser: true, noParts: true });
      var apps = packAppsOf(all, pk.id);
      html += apps.length ? apps.map(function (a) { return bookingCard(a, profs, all, { hideUser: true }); }).join('') : '<div class="empty-state" style="padding:14px">Is pack se abhi koi app submit nahi hua.</div>';
    });
    if (others.length) {
      html += '<h2 class="mb-1" style="margin-top:18px">Baaki bookings</h2>' + others.map(function (b) { return bookingCard(b, profs, all, { hideUser: true }); }).join('');
    }
    $('#view').innerHTML = html;
    wireBookingView();
    var pmGo = $('#pm-go');
    if (pmGo) {
      pmGo.onclick = async function () {
        var plan = $('#pm-plan').value;
        var appName = plan === 'renewal' ? 'Hosting Renewal — ₹599' : (plan === 'transfer' ? 'Transfer Add-on — ₹599' : 'App details pending');
        var dn = new Date(), ymd = '' + dn.getFullYear() + String(dn.getMonth() + 1).padStart(2, '0') + String(dn.getDate()).padStart(2, '0');
        /* 27 Dec 2026: pehle yahan same plan dusri baar poora block hota tha. Ab block sirf
           wahi app + wahi plan dobara hone par hai; alag app = alag nayi entry. */
        if (NEW_PACKQ[plan]) {
          var pmApp = $('#pm-app').value.trim();
          var livePlan = mine.filter(function (x) { return isPackBuyBk(x) && x.plan === plan && x.payment_status === 'paid' && x.status !== 'expired' && x.status !== 'cancelled' && !packStoppedBk(all, x); });
          if (livePlan.length && !pmApp) { alert('Is user ke paas ye plan pehle se hai. Dusre app ke liye App ka naam likho, taaki alag entry bane.'); return; }
          if (pmApp && livePlan.some(function (x) { return sameAppBk(x, pmApp, ''); })) { alert(pmApp + ' par ye plan pehle se ACTIVE hai, isliye dobara nahi lagaya. Dusre app ke liye uska naam likho.'); return; }
          if (pmApp) { appName = pmApp; }
        }
        if (!(await cfConfirm('Is user ke liye ' + plan + ' plan ACTIVE karna hai? Entry: ' + appName + '. Purani entries nahi badlengi. Payment PAID mark hoga aur plan uske dashboard me turant dikhega.'))) { return; }
        pmGo.disabled = true;
        api('/rest/v1/bookings', { method: 'POST', prefer: 'return=minimal', body: { user_id: p.id, plan: plan, app_name: appName, description: 'RZP:manual-admin-activation-' + ymd + '-' + plan + (NEW_PACKQ[plan] ? ' [NEWPLAN:2026-12-18]' : '') + ' [ACTIVATED:' + todayIso() + '] [ENTRY:' + newEntryId() + ']', status: 'booked', payment_status: 'paid' } })
          .then(function () { show(); })
          .catch(function (er) { pmGo.disabled = false; alert(er.message); });
      };
    }
  }

  /* ---------- inbox (contact, custom projects, app submissions, newsletter) ---------- */
  var box = 'contact_messages';
  function vInbox() {
    return api('/rest/v1/' + box + '?select=*&order=created_at.desc&limit=200').then(function (l) {
      var names = [['contact_messages', 'Contact + Chat'], ['custom_orders', 'Custom projects'], ['app_submissions', 'App submissions'], ['newsletter_subscribers', 'Subscribers']];
      $('#view').innerHTML = '<div class="tabs">' + names.map(function (n) { return '<button class="filter-btn' + (n[0] === box ? ' active' : '') + '" data-b="' + n[0] + '" type="button">' + n[1] + '</button>'; }).join('') + '</div>' +
        (box === 'newsletter_subscribers' && l.length ? '<div class="bar"><span class="muted">' + l.length + ' subscribers</span><button class="btn btn-outline btn-sm" id="copyem" type="button">Copy all emails</button></div>' : '') +
        (l.map(function (r) {
          var hasRead = Object.prototype.hasOwnProperty.call(r, 'is_read');
          var fields = Object.keys(r).filter(function (k) { return ['id', 'is_read', 'created_at', 'admin_reply', 'replied_at'].indexOf(k) < 0 && r[k]; }).map(function (k) { return '<p class="kv"><b>' + esc(k) + ':</b> ' + esc(r[k]) + '</p>'; }).join('');
          return '<div class="card item"><div class="grow"><div>' + (hasRead ? '<span class="pill2 ' + (r.is_read ? '' : 'warn') + '">' + (r.is_read ? 'read' : 'new') + '</span>' : '') + '<span class="tiny muted">' + new Date(r.created_at).toLocaleString() + '</span></div>' + fields +
            '<div class="acts">' + (r.email ? '<a class="btn btn-outline btn-sm" href="mailto:' + esc(r.email) + '">Reply</a>' : '') + (hasRead && !r.is_read ? '<button class="btn btn-outline btn-sm" data-r="' + r.id + '" type="button">Mark read</button>' : '') + '<button class="btn btn-danger btn-sm" data-x="' + r.id + '" type="button">Delete</button></div>' +
            (box === 'contact_messages' ? (r.admin_reply ? '<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:8px 10px;margin-top:8px"><p class="kv"><b>Tumhara jawab:</b> ' + esc(r.admin_reply) + '</p></div>' : '') + '<div style="display:flex;gap:8px;margin-top:8px"><input class="input" id="rep-' + r.id + '" placeholder="User ko jawab likho — uske dashboard me dikhega" style="flex:1"><button class="btn btn-primary btn-sm" data-brep="' + r.id + '" type="button">Reply bhejo</button></div>' : '') + '</div></div>';
        }).join('') || '<div class="empty-state">Nothing here yet.</div>');
      var ce = $('#copyem'); if (ce) { ce.onclick = function () { var t = l.map(function (r) { return r.email; }).join(', '); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { ce.textContent = 'Copied!'; }).catch(function () { prompt('Copy these emails:', t); }); }; }
      $('#view').onclick = async function (e) {
        var b = e.target.closest('button'); if (!b) { return; }
        if (b.hasAttribute('data-b')) { box = b.getAttribute('data-b'); show(); }
        else if (b.hasAttribute('data-brep')) { var rid = b.getAttribute('data-brep'); var inp = document.getElementById('rep-' + rid); var val = inp ? inp.value.trim() : ''; if (!val) { alert('Pehle jawab likho.'); return; } api('/rest/v1/contact_messages?id=eq.' + rid, { method: 'PATCH', body: { admin_reply: val, replied_at: new Date().toISOString() } }).then(show).catch(fail); }
        else if (b.hasAttribute('data-r')) { api('/rest/v1/' + box + '?id=eq.' + b.getAttribute('data-r'), { method: 'PATCH', body: { is_read: true } }).then(show).catch(fail); }
        else if (b.hasAttribute('data-x')) { if (await cfConfirm('Delete this entry?')) { api('/rest/v1/' + box + '?id=eq.' + b.getAttribute('data-x'), { method: 'DELETE' }).then(show).catch(fail); } }
      };
    });
  }

  /* ---------- reviews ---------- */
  var rfilter = 'all';
  function vReviews() {
    return api('/rest/v1/reviews?select=*&order=created_at.desc&limit=300').then(function (all) {
      var l = rfilter === 'all' ? all : all.filter(function (r) { return r.status === rfilter; });
      var cnt = function (s) { return all.filter(function (r) { return r.status === s; }).length; };
      var fl = [['all', 'All (' + all.length + ')'], ['pending', 'Pending (' + cnt('pending') + ')'], ['approved', 'Approved (' + cnt('approved') + ')'], ['rejected', 'Rejected (' + cnt('rejected') + ')']];
      $('#view').innerHTML = '<div class="bar"><div class="tabs" style="margin:0">' + fl.map(function (f) { return '<button class="filter-btn' + (f[0] === rfilter ? ' active' : '') + '" data-f="' + f[0] + '" type="button">' + f[1] + '</button>'; }).join('') + '</div><button class="btn btn-primary btn-sm" id="addr" type="button">+ Add review</button></div><div id="rform"></div>' +
        (l.map(function (r) {
          return '<div class="card item"><div class="grow"><h3>' + esc(r.name) + ' &middot; ' + '&#9733;'.repeat(r.rating) + '</h3><div class="mt-1"><span class="pill2 ' + (r.status === 'approved' ? '' : r.status === 'pending' ? 'warn' : 'bad') + '">' + r.status + '</span></div><p>' + esc(r.message) + '</p><p class="kv">' + esc(r.role || '') + ' ' + esc(r.email || '') + '</p>' + (r.app_link ? '<p class="kv"><a href="' + esc(r.app_link) + '" target="_blank" rel="noopener">&#9654; Google Play: ' + esc(r.app_link) + '</a></p>' : '') +
            '<div class="acts"><button class="btn btn-primary btn-sm" data-s="approved" data-id="' + r.id + '" type="button">Approve</button><button class="btn btn-outline btn-sm" data-s="rejected" data-id="' + r.id + '" type="button">Reject</button><button class="btn btn-outline btn-sm" data-s="pending" data-id="' + r.id + '" type="button">Set pending</button><button class="btn btn-danger btn-sm" data-x="' + r.id + '" type="button">Delete</button></div></div></div>';
        }).join('') || '<div class="empty-state">No reviews here.</div>');
      $('#addr').onclick = function () {
        $('#rform').innerHTML = '<form id="rf" class="card card-flat form-card" style="margin-bottom:18px" novalidate><h2>Add a review manually</h2>' +
          '<div class="form-row"><div class="field"><label>Name *</label><input class="input" id="r-name" maxlength="80"></div><div class="field"><label>Role / company</label><input class="input" id="r-role" maxlength="80"></div></div>' +
          '<div class="form-row"><div class="field"><label>Rating *</label><select class="select" id="r-rate"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></div><div class="field"><label>Status</label><select class="select" id="r-stat"><option value="approved">Approved (show on site)</option><option value="pending">Pending</option></select></div></div>' +
          '<div class="field"><label>Review text * (10-1500 characters)</label><textarea class="textarea" id="r-msg" maxlength="1500"></textarea></div>' +
          '<div class="field"><label>Play Store link (optional)</label><input class="input" id="r-app" maxlength="300" placeholder="https://play.google.com/store/apps/details?id=..."></div>' +
          '<div class="acts"><button class="btn btn-primary" type="submit">Save review</button><button class="btn btn-outline" id="rc" type="button">Cancel</button></div><div class="form-msg" id="rm" hidden></div></form>';
        $('#rc').onclick = function () { $('#rform').innerHTML = ''; };
        $('#rf').onsubmit = function (e) {
          e.preventDefault(); var m = $('#rm'); m.hidden = false; m.className = 'form-msg err';
          var name = $('#r-name').value.trim(), msg = $('#r-msg').value.trim();
          if (name.length < 2) { m.textContent = 'Enter a name.'; return; } if (msg.length < 10) { m.textContent = 'Review text must be at least 10 characters.'; return; }
          api('/rest/v1/reviews', { method: 'POST', prefer: 'return=minimal', body: { name: name, role: $('#r-role').value.trim() || null, rating: parseInt($('#r-rate').value, 10), message: msg, app_link: $('#r-app').value.trim() || null, status: $('#r-stat').value } }).then(show).catch(function (er) { m.textContent = er.message; });
        };
      };
      $('#view').onclick = async function (e) {
        var b = e.target.closest('button'); if (!b) { return; }
        if (b.hasAttribute('data-f')) { rfilter = b.getAttribute('data-f'); show(); }
        else if (b.hasAttribute('data-s')) { api('/rest/v1/reviews?id=eq.' + b.getAttribute('data-id'), { method: 'PATCH', body: { status: b.getAttribute('data-s') } }).then(show).catch(fail); }
        else if (b.hasAttribute('data-x')) { if (await cfConfirm('Delete this review?')) { api('/rest/v1/reviews?id=eq.' + b.getAttribute('data-x'), { method: 'DELETE' }).then(show).catch(fail); } }
      };
    });
  }

  /* ---------- tutorials ---------- */
  function ytId(u) { var m = String(u).match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : ''; }
  function vTutorials() {
    return api('/rest/v1/tutorials?select=*&order=sort_order.desc,created_at.desc').then(function (list) {
      $('#view').innerHTML = '<div class="bar"><h2>Tutorials (' + list.length + ')</h2><button class="btn btn-primary btn-sm" id="add" type="button">+ Add tutorial</button></div><div id="form"></div><div id="tl"></div>';
      $('#add').onclick = function () { tForm(null); };
      $('#tl').innerHTML = list.map(function (t) {
        return '<div class="card item"><img src="https://img.youtube.com/vi/' + esc(t.video_id) + '/mqdefault.jpg" alt=""><div class="grow"><h3>' + esc(t.title) + '</h3><div class="mt-1"><span class="pill2 ' + (t.is_published ? '' : 'bad') + '">' + (t.is_published ? 'Published' : 'Hidden') + '</span><span class="pill2">' + esc((t.placements || []).join(', ') || 'nowhere') + '</span></div><p>' + esc(t.description) + '</p>' +
          '<div class="acts"><button class="btn btn-outline btn-sm" data-e="' + t.id + '" type="button">Edit</button><button class="btn btn-outline btn-sm" data-pub="' + t.id + '" data-v="' + (t.is_published ? 0 : 1) + '" type="button">' + (t.is_published ? 'Hide' : 'Show') + '</button><button class="btn btn-danger btn-sm" data-d="' + t.id + '" type="button">Delete</button></div></div></div>';
      }).join('') || '<div class="empty-state">No tutorials yet.</div>';
      $('#tl').onclick = async function (e) {
        var b = e.target.closest('button'); if (!b) { return; }
        var id = b.getAttribute('data-e') || b.getAttribute('data-pub') || b.getAttribute('data-d');
        var t = list.filter(function (x) { return x.id === id; })[0];
        if (b.hasAttribute('data-e')) { tForm(t); window.scrollTo(0, 0); }
        else if (b.hasAttribute('data-pub')) { api('/rest/v1/tutorials?id=eq.' + id, { method: 'PATCH', body: { is_published: b.getAttribute('data-v') === '1' } }).then(show).catch(fail); }
        else if (b.hasAttribute('data-d')) { if (await cfConfirm('Delete “' + t.title + '”?')) { api('/rest/v1/tutorials?id=eq.' + id, { method: 'DELETE' }).then(show).catch(fail); } }
      };
    });
  }
  function tForm(t) {
    t = t || {}; var pl = t.placements || ['tutorials'];
    $('#form').innerHTML = '<form id="tf" class="card card-flat form-card" style="margin-bottom:22px" novalidate><h2>' + (t.id ? 'Edit tutorial' : 'Add a tutorial') + '</h2>' +
      '<div class="field"><label>Title *</label><input class="input" id="t-title" maxlength="160" value="' + esc(t.title || '') + '"></div>' +
      '<div class="field"><label>YouTube link *</label><input class="input" id="t-url" placeholder="https://www.youtube.com/watch?v=…" value="' + esc(t.youtube_url || '') + '"><div class="hint">Paste any YouTube video, Shorts or youtu.be link. The video ID is detected automatically.</div></div>' +
      '<div class="field"><label>Description (max 400 characters)</label><textarea class="textarea" id="t-desc" maxlength="400">' + esc(t.description || '') + '</textarea></div>' +
      '<div class="field"><label>Show on</label><div class="chk">' + TPL.map(function (x) { return '<label><input type="checkbox" name="tpl" value="' + x[0] + '"' + (pl.indexOf(x[0]) > -1 ? ' checked' : '') + '> ' + x[1] + '</label>'; }).join('') + '</div></div>' +
      '<div class="form-row"><div class="field"><label>Pin order (higher = earlier)</label><input class="input" id="t-sort" type="number" step="1" value="' + (t.sort_order || 0) + '"></div><div class="field"><label>Visibility</label><div class="chk"><label><input type="checkbox" id="t-pub"' + (t.is_published === false ? '' : ' checked') + '> Published</label></div></div></div>' +
      '<div class="acts"><button class="btn btn-primary" type="submit">Save tutorial</button><button class="btn btn-outline" id="cancel" type="button">Cancel</button></div><div class="form-msg" id="tm" hidden></div></form>';
    $('#cancel').onclick = function () { $('#form').innerHTML = ''; };
    $('#tf').onsubmit = function (e) {
      e.preventDefault(); var m = $('#tm'); m.hidden = false; m.className = 'form-msg err';
      var title = $('#t-title').value.trim(), url = $('#t-url').value.trim(), vid = ytId(url);
      if (title.length < 2) { m.textContent = 'Enter a title.'; return; } if (!vid) { m.textContent = 'That does not look like a valid YouTube link.'; return; }
      var row = { title: title, youtube_url: url, video_id: vid, description: $('#t-desc').value.trim(), sort_order: parseInt($('#t-sort').value || '0', 10) || 0, is_published: $('#t-pub').checked,
        placements: Array.prototype.map.call(document.querySelectorAll('input[name=tpl]:checked'), function (x) { return x.value; }) };
      (t.id ? api('/rest/v1/tutorials?id=eq.' + t.id, { method: 'PATCH', body: row, prefer: 'return=minimal' }) : api('/rest/v1/tutorials', { method: 'POST', body: row, prefer: 'return=minimal' }))
        .then(show).catch(function (er) { m.textContent = er.message.indexOf('duplicate') > -1 ? 'This video is already added.' : er.message; });
    };
  }

  /* ---------- blog ---------- */
  function vBlog() {
    return api('/rest/v1/blog_posts?select=*&order=sort_order.desc,published_on.desc').then(function (list) {
      $('#view').innerHTML = '<div class="bar"><h2>Blog posts (' + list.length + ')</h2><button class="btn btn-primary btn-sm" id="add" type="button">+ Add post</button></div><div id="form"></div><div id="bl"></div>';
      $('#add').onclick = function () { bForm(null); };
      $('#bl').innerHTML = list.map(function (b) {
        return '<div class="card item"><div class="grow"><h3>' + esc(b.title) + '</h3><div class="mt-1"><span class="pill2">' + esc(b.tag) + '</span><span class="pill2 ' + (b.is_published ? '' : 'bad') + '">' + (b.is_published ? 'Published' : 'Hidden') + '</span><span class="tiny muted">' + esc(b.published_on) + '</span></div><p>' + esc(b.description) + '</p>' + (b.url ? '<p class="kv"><b>Link:</b> ' + esc(b.url) + '</p>' : '') +
          '<div class="acts"><button class="btn btn-outline btn-sm" data-e="' + b.id + '" type="button">Edit</button><button class="btn btn-outline btn-sm" data-pub="' + b.id + '" data-v="' + (b.is_published ? 0 : 1) + '" type="button">' + (b.is_published ? 'Hide' : 'Show') + '</button><button class="btn btn-danger btn-sm" data-d="' + b.id + '" type="button">Delete</button></div></div></div>';
      }).join('') || '<div class="empty-state">No blog posts yet.</div>';
      $('#bl').onclick = async function (e) {
        var x = e.target.closest('button'); if (!x) { return; }
        var id = x.getAttribute('data-e') || x.getAttribute('data-pub') || x.getAttribute('data-d');
        var b = list.filter(function (y) { return y.id === id; })[0];
        if (x.hasAttribute('data-e')) { bForm(b); window.scrollTo(0, 0); }
        else if (x.hasAttribute('data-pub')) { api('/rest/v1/blog_posts?id=eq.' + id, { method: 'PATCH', body: { is_published: x.getAttribute('data-v') === '1' } }).then(show).catch(fail); }
        else if (x.hasAttribute('data-d')) { if (await cfConfirm('Delete “' + b.title + '”?')) { api('/rest/v1/blog_posts?id=eq.' + id, { method: 'DELETE' }).then(show).catch(fail); } }
      };
    });
  }
  function bForm(b) {
    b = b || {}; var today = new Date().toISOString().slice(0, 10);
    $('#form').innerHTML = '<form id="bf" class="card card-flat form-card" style="margin-bottom:22px" novalidate><h2>' + (b.id ? 'Edit post' : 'Add a blog post') + '</h2>' +
      '<div class="field"><label>Title *</label><input class="input" id="b-title" maxlength="160" value="' + esc(b.title || '') + '"></div>' +
      '<div class="form-row"><div class="field"><label>Tag</label><input class="input" id="b-tag" maxlength="40" value="' + esc(b.tag || 'General') + '" placeholder="Publishing, Development…"></div><div class="field"><label>Date</label><input class="input" id="b-date" type="date" value="' + esc(b.published_on || today) + '"></div></div>' +
      '<div class="field"><label>Short description (max 400 characters)</label><textarea class="textarea" id="b-desc" maxlength="400">' + esc(b.description || '') + '</textarea></div>' +
      '<div class="field"><label>Link to the full article (optional)</label><input class="input" id="b-url" placeholder="https://…" value="' + esc(b.url || '') + '"></div>' +
      '<div class="form-row"><div class="field"><label>Pin order (higher = earlier)</label><input class="input" id="b-sort" type="number" step="1" value="' + (b.sort_order || 0) + '"></div><div class="field"><label>Visibility</label><div class="chk"><label><input type="checkbox" id="b-pub"' + (b.is_published === false ? '' : ' checked') + '> Published</label></div></div></div>' +
      '<div class="acts"><button class="btn btn-primary" type="submit">Save post</button><button class="btn btn-outline" id="cancel" type="button">Cancel</button></div><div class="form-msg" id="bm" hidden></div></form>';
    $('#cancel').onclick = function () { $('#form').innerHTML = ''; };
    $('#bf').onsubmit = function (e) {
      e.preventDefault(); var m = $('#bm'); m.hidden = false; m.className = 'form-msg err';
      var title = $('#b-title').value.trim(), url = $('#b-url').value.trim();
      if (title.length < 2) { m.textContent = 'Enter a title.'; return; } if (url && !/^https?:\/\//i.test(url)) { m.textContent = 'Link must start with https://'; return; }
      var row = { title: title, tag: $('#b-tag').value.trim() || 'General', description: $('#b-desc').value.trim(), url: url || null, published_on: $('#b-date').value || today, sort_order: parseInt($('#b-sort').value || '0', 10) || 0, is_published: $('#b-pub').checked };
      (b.id ? api('/rest/v1/blog_posts?id=eq.' + b.id, { method: 'PATCH', body: row, prefer: 'return=minimal' }) : api('/rest/v1/blog_posts', { method: 'POST', body: row, prefer: 'return=minimal' })).then(show).catch(function (er) { m.textContent = er.message; });
    };
  }

  /* ---------- site settings ---------- */
  function vSettings() {
    return api('/rest/v1/site_settings?select=key,value').then(function (rows) {
      var cur = {}; rows.forEach(function (r) { cur[r.key] = r.value; });
      $('#view').innerHTML = '<form id="sf" class="card card-flat form-card" novalidate><h2>Site settings</h2><p class="muted mt-1">These values are used across the website (banner, contact and social links).</p>' +
        SETS.map(function (s) { return '<div class="field"><label>' + esc(s[1]) + '</label><input class="input" data-k="' + s[0] + '" maxlength="500" value="' + esc(cur[s[0]] || '') + '"></div>'; }).join('') +
        '<div class="acts"><button class="btn btn-primary" type="submit">Save settings</button></div><div class="form-msg" id="sm" hidden></div></form>';
      $('#sf').onsubmit = function (e) {
        e.preventDefault(); var m = $('#sm'); m.hidden = false; m.className = 'form-msg'; m.textContent = 'Saving…';
        var body = Array.prototype.map.call(document.querySelectorAll('#sf [data-k]'), function (i) { return { key: i.getAttribute('data-k'), value: i.value.trim(), updated_at: new Date().toISOString() }; });
        api('/rest/v1/site_settings?on_conflict=key', { method: 'POST', body: body, prefer: 'resolution=merge-duplicates,return=minimal' })
          .then(function () { m.textContent = 'Saved ✓'; }).catch(function (er) { m.className = 'form-msg err'; m.textContent = er.message; });
      };
    });
  }
