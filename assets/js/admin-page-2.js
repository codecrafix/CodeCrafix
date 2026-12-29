/* CodeCrafix admin panel, part 2 of 3. Load order: admin-page-1, 2, 3 (they share one page scope). */
  /* ---------- app tracking (per-booking progress + console screenshots) ---------- */
  var STAGES = ['Not started', 'App file mil gaya', 'Listing taiyaar ho rahi hai', 'Review me bheja gaya', 'App LIVE', 'Transfer ho gaya'];
  function uuid() {
    if (window.crypto && crypto.randomUUID) { return crypto.randomUUID(); }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8); return v.toString(16); });
  }
  function signShot(path) {
    return api('/storage/v1/object/sign/app-shots/' + path.split('/').map(encodeURIComponent).join('/'), { method: 'POST', body: { expiresIn: 3600 } })
      .then(function (d) { return d && d.signedURL ? U + '/storage/v1' + d.signedURL : ''; })
      .catch(function () { return ''; });
  }
  function toggleTracking(bid) {
    var box = $('#trk-' + bid); if (!box) { return; }
    if (box.getAttribute('data-open') === '1') { box.innerHTML = ''; box.setAttribute('data-open', '0'); return; }
    box.setAttribute('data-open', '1'); loadTracking(bid);
  }
  function loadTracking(bid) {
    var box = $('#trk-' + bid); if (!box) { return; }
    box.innerHTML = '<div class="trkbox"><span class="hint">Loading tracking…</span></div>';
    Promise.all([
      api('/rest/v1/app_tracking?booking_id=eq.' + bid + '&select=*').catch(function () { return []; }),
      api('/rest/v1/app_shots?booking_id=eq.' + bid + '&select=*&order=created_at.desc').catch(function () { return []; })
    ]).then(function (r) { renderTracking(bid, (r[0] && r[0][0]) || null, r[1] || []); });
  }
  function renderTracking(bid, t, shots) {
    var box = $('#trk-' + bid); if (!box) { return; }
    t = t || {};
    var st = Number(t.stage || 0);
    box.innerHTML = '<div class="trkbox"><h3>&#128205; App Tracking <span class="hint">— user ko uske dashboard me yahi progress dikhegi (sirf isi app ki)</span></h3>' +
      '<div class="field"><label>Stage</label><select class="select" id="tk-stage-' + bid + '">' + STAGES.map(function (s, i) { return '<option value="' + i + '"' + (i === st ? ' selected' : '') + '>' + i + ' — ' + s + '</option>'; }).join('') + '</select></div>' +
      '<div class="form-row"><div class="field"><label>Console status</label><input class="input" id="tk-cs-' + bid + '" maxlength="200" placeholder="e.g. Live on Play Store / In review" value="' + esc(t.console_status || '') + '"></div>' +
      '<div class="field"><label>Installs / downloads</label><input class="input" id="tk-in-' + bid + '" maxlength="60" placeholder="e.g. 500+ installs" value="' + esc(t.installs || '') + '"></div></div>' +
      '<div class="form-row"><div class="field"><label>Rating</label><input class="input" id="tk-ra-' + bid + '" maxlength="60" placeholder="e.g. 4.5 ★" value="' + esc(t.rating || '') + '"></div>' +
      '<div class="field"><label>Note (user ko dikhega)</label><input class="input" id="tk-no-' + bid + '" maxlength="400" placeholder="e.g. Review chal raha hai, 1-2 din lagega" value="' + esc(t.note || '') + '"></div></div>' +
      '<div class="acts"><button class="btn btn-primary btn-sm" data-tksave="' + bid + '" type="button">Save tracking</button><span class="hint" id="tk-msg-' + bid + '">' + (t.updated_at ? 'Last updated: ' + new Date(t.updated_at).toLocaleString() : '') + '</span></div>' +
      '<div class="field" style="margin-top:14px"><label>Console screenshot bhejo (user ko dashboard me dikhega)</label>' +
      '<input class="input" type="file" accept="image/*" id="tk-file-' + bid + '">' +
      '<input class="input" id="tk-cap-' + bid + '" maxlength="200" placeholder="Caption (optional) — pehle likho, phir photo choose karo" style="margin-top:8px">' +
      '<div class="hint">Photo choose karte hi upload ho jayegi.</div></div>' +
      '<div class="tkshots" id="tk-shots-' + bid + '">' + shots.map(function (sh) {
        return '<div class="tkshot"><a href="#" target="_blank" rel="noopener" data-tka="' + esc(sh.image_path) + '"><img data-tkimg="' + esc(sh.image_path) + '" alt=""></a>' +
          (sh.caption ? '<p>' + esc(sh.caption) + '</p>' : '') +
          '<button class="btn btn-danger btn-sm" data-tkdel="' + sh.id + '" data-bid="' + bid + '" data-path="' + esc(sh.image_path) + '" type="button">Delete</button></div>';
      }).join('') + '</div></div>';
    shots.forEach(function (sh) {
      signShot(sh.image_path).then(function (url) {
        if (!url) { return; }
        var img = box.querySelector('img[data-tkimg="' + CSS.escape(sh.image_path) + '"]');
        if (img) { img.src = url; }
        var a = box.querySelector('a[data-tka="' + CSS.escape(sh.image_path) + '"]');
        if (a) { a.href = url; }
      });
    });
    var fi = $('#tk-file-' + bid);
    if (fi) { fi.onchange = function () {
      var f = fi.files[0]; if (!f) { return; }
      var ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      var path = bid + '/' + uuid() + '.' + ext;
      var capEl = $('#tk-cap-' + bid), cap = capEl ? capEl.value.trim() || null : null;
      var m = $('#tk-msg-' + bid); if (m) { m.textContent = 'Uploading screenshot…'; }
      upload('app-shots', path, f).then(function () {
        return api('/rest/v1/app_shots', { method: 'POST', body: { booking_id: bid, image_path: path, caption: cap }, prefer: 'return=minimal' });
      }).then(function () { loadTracking(bid); }).catch(function (er) { alert(er.message); if (m) { m.textContent = ''; } });
    }; }
  }
  function saveTracking(bid) {
    var g = function (id) { return $('#tk-' + id + '-' + bid); };
    var row = { booking_id: bid, stage: parseInt(g('stage').value, 10) || 0,
      console_status: g('cs').value.trim() || null, installs: g('in').value.trim() || null,
      rating: g('ra').value.trim() || null, note: g('no').value.trim() || null,
      updated_at: new Date().toISOString() };
    var m = $('#tk-msg-' + bid); if (m) { m.textContent = 'Saving…'; }
    api('/rest/v1/app_tracking?on_conflict=booking_id', { method: 'POST', body: row, prefer: 'resolution=merge-duplicates,return=minimal' })
      .then(function () { if (m) { m.textContent = 'Saved ✓ — ' + new Date().toLocaleString(); } })
      .catch(function (er) { if (m) { m.textContent = er.message; } alert(er.message); });
  }
  async function delShot(bid, shotId, path) {
    if (!(await cfConfirm('Delete this screenshot?'))) { return; }
    api('/storage/v1/object/app-shots', { method: 'DELETE', body: { prefixes: [path] } })
      .catch(function () { return null; })
      .then(function () { return api('/rest/v1/app_shots?id=eq.' + shotId, { method: 'DELETE' }); })
      .then(function () { loadTracking(bid); })
      .catch(fail);
  }

  function save(s) { S = s; window.CF_ADMIN_SESSION.write(s); }
  function tok(r, d) { if (!r.ok) { throw new Error(d.error_description || d.msg || 'Login failed'); } d.exp = Date.now() + d.expires_in * 1000 - 60000; save(d); }
  function login(email, pw) {
    return fetch(U + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: K, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, password: pw }) })
      .then(function (r) { return r.json().then(function (d) { tok(r, d); }); });
  }
  function fresh() {
    return window.CF_ADMIN_SESSION.fresh(U, K).then(function (d) { S = d; }, function (e) { if (e.ended && S) { S = null; location.reload(); } throw e; });
  }
  function api(path, o) {
    o = o || {};
    return fresh().then(function () {
      var h = { apikey: K, Authorization: 'Bearer ' + S.access_token, 'Content-Type': 'application/json' };
      if (o.prefer) { h.Prefer = o.prefer; }
      return fetch(U + path, { method: o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined });
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) { throw new Error((d && (d.message || d.error)) || ('Error ' + r.status)); }
        return d;
      });
    });
  }
  function upload(bucket, path, file, onp) {
    return fresh().then(function () {
      return new Promise(function (res, rej) {
        var x = new XMLHttpRequest();
        x.open('POST', U + '/storage/v1/object/' + bucket + '/' + path.split('/').map(encodeURIComponent).join('/'));
        x.setRequestHeader('apikey', K); x.setRequestHeader('Authorization', 'Bearer ' + S.access_token); x.setRequestHeader('x-upsert', 'true');
        if (file.type) { x.setRequestHeader('Content-Type', file.type); }
        x.upload.onprogress = function (e) { if (e.lengthComputable && onp) { onp(Math.round(e.loaded / e.total * 100)); } };
        x.onload = function () { x.status < 300 ? res(path) : rej(new Error('Upload failed: ' + x.responseText)); };
        x.onerror = function () { rej(new Error('Network error during upload')); };
        x.send(file);
      });
    });
  }
  var slugify = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60); };
  var safeName = function (n) { return n.toLowerCase().replace(/[^a-z0-9._-]+/g, '-'); };
  var fail = function (er) { alert(er.message); };

  /* ---------- auth + navigation ---------- */
  function enter() {
    return api('/rest/v1/rpc/is_admin', { method: 'POST', body: {} }).then(function (ok) {
      if (ok !== true) { save(null); var na = new Error('This account is not an admin.'); na.ended = true; throw na; }
      $('#login').hidden = true; $('#app').hidden = false; $('#who').textContent = 'Signed in'; show();
    });
  }
  $('#lf').addEventListener('submit', function (e) {
    e.preventDefault(); var m = $('#lm'); m.hidden = false; m.className = 'form-msg'; m.textContent = 'Signing in…';
    login($('#em').value.trim(), $('#pw').value).then(enter).catch(function (er) { m.className = 'form-msg err'; m.textContent = er.message; });
  });
  $('#out').onclick = function () {
    var t = S && S.access_token, done = function () { save(null); location.reload(); };
    if (!t) { done(); return; }
    /* end this device's login on the server too; other devices stay signed in */
    Promise.race([fetch(U + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + t } }).catch(function () {}), new Promise(function (r) { setTimeout(r, 2500); })]).then(done);
  };
  /* logged out in another tab: this tab closes too */
  window.addEventListener('storage', function (e) { if (e.key === window.CF_ADMIN_SESSION.key && !e.newValue && S) { S = null; location.reload(); } });
  function go(t) {
    tab = t;
    Array.prototype.forEach.call(document.querySelectorAll('#tabs .filter-btn'), function (x) { x.classList.toggle('active', x.getAttribute('data-t') === t); });
    show();
  }
  $('#tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { var tb = $('#tabs'); tb.classList.remove('open'); var mb = $('#menu-btn'); if (mb) { mb.setAttribute('aria-expanded', 'false'); } go(b.getAttribute('data-t')); } });
  var menuBtn = $('#menu-btn');
  if (menuBtn) { menuBtn.onclick = function () { var tb = $('#tabs'); var open = tb.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); }; }
  function show() {
    var v = $('#view'); v.onclick = null; v.innerHTML = '<div class="empty-state">Loading…</div>';
    ({ dash: vDash, bookings: vBookings, appbookings: vAppBookings, users: vUsers, inbox: vInbox, reviews: vReviews, tutorials: vTutorials, blog: vBlog, subscribers: function () { box = 'newsletter_subscribers'; return vInbox(); }, settings: vSettings })[tab]().catch(function (er) { v.innerHTML = '<div class="form-msg err">' + esc(er.message) + '</div>'; });
  }

  /* ---------- dashboard ---------- */
  function vDash() {
    var q = function (p) { return api('/rest/v1/' + p).catch(function () { return []; }); };
    return Promise.all([
      q('products?select=id,is_published'), q('orders?select=amount_inr,status'), q('contact_messages?select=id&is_read=eq.false'),
      q('custom_orders?select=id&is_read=eq.false'), q('app_submissions?select=id&is_read=eq.false'), q('reviews?select=id&status=eq.pending'),
      q('newsletter_subscribers?select=id'), q('tutorials?select=id'), q('blog_posts?select=id'),
      q('bookings?select=*&limit=500'), q('profiles?select=id,email,full_name,phone')
    ]).then(function (r) {
      var paid = r[1].filter(function (o) { return o.status === 'paid'; }), rev = paid.reduce(function (a, o) { return a + Number(o.amount_inr); }, 0);
      var live = r[0].filter(function (p) { return p.is_published; }).length;
      var inbox = r[2].length + r[3].length + r[4].length;
      var profsD = {}; r[10].forEach(function (p) { profsD[p.id] = p; });
      var realBk = r[9].filter(function (b) { return !isOwnBk(b, profsD); });
      var bkPend = realBk.filter(function (b) { return isMoneyBk(b) && b.payment_status !== 'paid'; }).length;
      var renewDue = renewalEntries(realBk, profsD).filter(function (e) { return e.r.daysLeft <= 7; }).length;
      var realUsers = r[10].filter(function (p) { return !isOwnEmail(p.email); }).length;
      var card = function (n, label, t, alert) { return '<div class="card' + (alert && n > 0 ? ' alert' : '') + '" data-go="' + t + '"><b>' + n + '</b>' + label + '</div>'; };
      $('#view').innerHTML = '<h2 class="mb-1">Needs your attention</h2><div class="stat">' +
        card(r[5].length, 'reviews waiting for approval', 'reviews', true) + card(inbox, 'new messages / requests', 'inbox', true) + card(bkPend, 'bookings waiting for payment', 'bookings', true) + card(renewDue, '🔔 hosting renewal due / 7 din me due', 'bookings', true) + '</div>' +
        '<h2 class="mb-1">Overview</h2><div class="stat">' +
        card(dedupePaid(realBk.filter(isMoneyBk)).length, 'real bookings (admin/test chhodkar)', 'bookings') + card(realUsers, 'real registered users', 'users') +
        card(r[7].length, 'tutorials', 'tutorials') + card(r[8].length, 'blog posts', 'blog') + card(r[6].length, 'subscribers', 'subscribers') + '</div>';
      $('#view').onclick = function (e) { var c = e.target.closest('[data-go]'); if (c) { go(c.getAttribute('data-go')); } };
    });
  }

  /* ---------- products ---------- */
  function vProducts() {
    return api('/rest/v1/products?select=*&order=created_at.desc').then(function (list) {
      var v = $('#view');
      v.innerHTML = '<div class="bar"><h2>Products (' + list.length + ')</h2><button class="btn btn-primary btn-sm" id="add" type="button">+ Add product</button></div><div id="form"></div><div id="plist"></div>';
      $('#add').onclick = function () { form(null); };
      $('#plist').innerHTML = list.map(function (p) {
        var free = !(Number(p.price_inr) > 0);
        return '<div class="card item">' + (p.cover_url ? '<img src="' + esc(p.cover_url) + '" alt="">' : '<div class="ph">&#128230;</div>') +
          '<div class="grow"><h3>' + esc(p.title) + '</h3><div class="mt-1"><span class="pill2">' + esc(p.category) + '</span><span class="pill2 ' + (free ? '' : 'warn') + '">' + (free ? 'FREE' : money(p.price_inr)) + '</span><span class="pill2 ' + (p.is_published ? '' : 'bad') + '">' + (p.is_published ? 'Published' : 'Draft') + '</span></div>' +
          '<p>Shown on: ' + esc((p.placements || []).join(', ') || 'nowhere') + ' &middot; ' + (p.delivery_type === 'file' ? 'File: ' + esc(p.file_path) : 'Link') + ' &middot; ' + p.downloads + ' downloads</p>' +
          '<div class="acts"><button class="btn btn-outline btn-sm" data-e="' + p.id + '" type="button">Edit</button><button class="btn btn-outline btn-sm" data-pub="' + p.id + '" data-v="' + (p.is_published ? 0 : 1) + '" type="button">' + (p.is_published ? 'Unpublish' : 'Publish') + '</button><button class="btn btn-danger btn-sm" data-d="' + p.id + '" type="button">Delete</button></div></div></div>';
      }).join('') || '<div class="empty-state">No products yet. Click “Add product”.</div>';
      $('#plist').onclick = async function (e) {
        var b = e.target.closest('button'); if (!b) { return; }
        var id = b.getAttribute('data-e') || b.getAttribute('data-pub') || b.getAttribute('data-d');
        var p = list.filter(function (x) { return x.id === id; })[0];
        if (b.hasAttribute('data-e')) { form(p); window.scrollTo(0, 0); }
        else if (b.hasAttribute('data-pub')) { api('/rest/v1/products?id=eq.' + id, { method: 'PATCH', body: { is_published: b.getAttribute('data-v') === '1' } }).then(show).catch(fail); }
        else if (b.hasAttribute('data-d')) { if (await cfConfirm('Delete “' + p.title + '”? Products with orders cannot be deleted — unpublish them instead.')) { api('/rest/v1/products?id=eq.' + id, { method: 'DELETE' }).then(show).catch(fail); } }
      };
    });
  }
  function form(p) {
    p = p || {};
    var pl = p.placements || ['store'];
    $('#form').innerHTML = '<form id="pf" class="card card-flat form-card" style="margin-bottom:22px" novalidate><h2>' + (p.id ? 'Edit product' : 'Add a new product') + '</h2>' +
      '<div class="form-row"><div class="field"><label>Title *</label><input class="input" id="f-title" maxlength="140" value="' + esc(p.title || '') + '"></div><div class="field"><label>URL slug</label><input class="input" id="f-slug" value="' + esc(p.slug || '') + '" placeholder="auto from title"></div></div>' +
      '<div class="form-row"><div class="field"><label>Category *</label><select class="select" id="f-cat">' + CATS.map(function (c) { return '<option value="' + c[0] + '"' + (p.category === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></div><div class="field"><label>Version</label><input class="input" id="f-ver" value="' + esc(p.version || '') + '" placeholder="v1.0"></div></div>' +
      '<div class="field"><label>Short description (shown on cards)</label><input class="input" id="f-short" maxlength="300" value="' + esc(p.short_desc || '') + '"></div>' +
      '<div class="field"><label>Full description</label><textarea class="textarea" id="f-desc">' + esc(p.description || '') + '</textarea></div>' +
      '<div class="form-row"><div class="field"><label>Price in ₹ (0 = Free)</label><input class="input" id="f-price" type="number" min="0" step="1" value="' + (p.price_inr != null ? Number(p.price_inr) : 0) + '"><div class="hint">0 shows a green “Free” badge. Above 0 shows the price and a Buy button.</div></div><div class="field"><label>Old price (optional, shown struck-through)</label><input class="input" id="f-cmp" type="number" min="0" step="1" value="' + (p.compare_price_inr != null ? Number(p.compare_price_inr) : '') + '"></div></div>' +
      '<div class="field"><label>Poster / product image</label><input class="input" id="f-cover" type="file" accept="image/*">' + (p.cover_url ? '<img class="prev" id="f-prev" src="' + esc(p.cover_url) + '" alt="">' : '<img class="prev" id="f-prev" alt="" hidden>') + '<div class="hint">PNG, JPG or WebP, up to 5 MB. 16:9 looks best.</div></div>' +
      '<div class="field"><label>How is it delivered?</label><select class="select" id="f-del"><option value="file"' + (p.delivery_type === 'file' ? ' selected' : '') + '>Upload a file (ZIP, PDF, APK, code, prompt pack…)</option><option value="link"' + (p.delivery_type !== 'file' ? ' selected' : '') + '>Link (Drive, Mega, store page, any URL)</option></select></div>' +
      '<div class="field" id="d-file"><label>File (up to 50 MB)</label><input class="input" id="f-file" type="file">' + (p.file_path ? '<div class="hint">Current file: ' + esc(p.file_path) + ' (choose a new file to replace it)</div>' : '') + '<div class="prog" id="prog" hidden><i></i></div></div>' +
      '<div class="field" id="d-link"><label>Download / redirect URL</label><input class="input" id="f-url" placeholder="https://…" value="' + esc(p.external_url || '') + '"><div class="hint">Free: the user is sent here. Paid: it is revealed only after a successful payment.</div></div>' +
      '<div class="field"><label>Format label (shown on the card)</label><input class="input" id="f-fmt" value="' + esc(p.file_format || '') + '" placeholder="ZIP, PDF, APK, Link…"></div>' +
      '<div class="field"><label>Show this product on</label><div class="chk">' + PL.map(function (x) { return '<label><input type="checkbox" name="pl" value="' + x[0] + '"' + (pl.indexOf(x[0]) > -1 ? ' checked' : '') + '> ' + x[1] + '</label>'; }).join('') + '</div></div>' +
      '<div class="form-row"><div class="field"><label>Pin order (higher = earlier on Store)</label><input class="input" id="f-sort" type="number" step="1" value="' + (p.sort_order || 0) + '"></div><div class="field"><label>Visibility</label><div class="chk"><label><input type="checkbox" id="f-pub"' + (p.is_published ? ' checked' : '') + '> Published (visible to everyone)</label></div></div></div>' +
      '<div class="acts"><button class="btn btn-primary" type="submit">Save product</button><button class="btn btn-outline" id="cancel" type="button">Cancel</button></div><div class="form-msg" id="pm" hidden></div></form>';
    var sync = function () { $('#d-file').hidden = $('#f-del').value !== 'file'; $('#d-link').hidden = $('#f-del').value !== 'link'; };
    $('#f-del').onchange = sync; sync();
    $('#cancel').onclick = function () { $('#form').innerHTML = ''; };
    $('#f-cover').onchange = function () { var f = this.files[0]; if (f) { var pv = $('#f-prev'); pv.src = URL.createObjectURL(f); pv.hidden = false; } };
    $('#f-file').onchange = function () { var f = this.files[0]; if (f && !$('#f-fmt').value) { $('#f-fmt').value = (f.name.split('.').pop() || '').toUpperCase(); } };
    $('#pf').onsubmit = function (e) { e.preventDefault(); saveP(p); };
  }
  function saveP(p) {
    var m = $('#pm'), say = function (t, bad) { m.hidden = false; m.className = 'form-msg' + (bad ? ' err' : ''); m.textContent = t; };
    var title = $('#f-title').value.trim(); if (title.length < 2) { return say('Please enter a title.', true); }
    var price = parseFloat($('#f-price').value || '0'); if (isNaN(price) || price < 0) { return say('Price must be 0 or more.', true); }
    var cmp = $('#f-cmp').value === '' ? null : parseFloat($('#f-cmp').value);
    var slug = slugify($('#f-slug').value || title); if (!slug) { return say('Could not make a URL slug. Enter one.', true); }
    var del = $('#f-del').value, cover = $('#f-cover').files[0], file = $('#f-file').files[0];
    var pls = Array.prototype.map.call(document.querySelectorAll('input[name=pl]:checked'), function (x) { return x.value; });
    var row = { title: title, slug: slug, category: $('#f-cat').value, version: $('#f-ver').value.trim() || null, short_desc: $('#f-short').value.trim(), description: $('#f-desc').value.trim(),
      price_inr: price, compare_price_inr: cmp, delivery_type: del, file_format: $('#f-fmt').value.trim() || null, placements: pls, sort_order: parseInt($('#f-sort').value || '0', 10) || 0, is_published: $('#f-pub').checked };
    if (del === 'link') { row.external_url = $('#f-url').value.trim(); if (!/^https?:\/\//.test(row.external_url)) { return say('Enter a valid link starting with https://', true); } row.file_path = null; }
    else { row.external_url = null; if (!file && !p.file_path) { return say('Please choose a file to upload.', true); } }
    var btn = $('#pf button[type=submit]'); btn.disabled = true; say('Saving…');
    var chain = Promise.resolve();
    if (cover) { chain = chain.then(function () { var path = slug + '/' + Date.now() + '-' + safeName(cover.name); say('Uploading image…'); return upload('product-covers', path, cover).then(function () { row.cover_url = U + '/storage/v1/object/public/product-covers/' + path; }); }); }
    if (del === 'file' && file) {
      chain = chain.then(function () {
        var path = slug + '/' + Date.now() + '-' + safeName(file.name), pr = $('#prog'); pr.hidden = false; say('Uploading file…');
        return upload('product-files', path, file, function (n) { $('i', pr).style.width = n + '%'; }).then(function () { row.file_path = path; });
      });
    } else if (del === 'file') { row.file_path = p.file_path; }
    chain.then(function () {
      return p.id ? api('/rest/v1/products?id=eq.' + p.id, { method: 'PATCH', body: row, prefer: 'return=minimal' }) : api('/rest/v1/products', { method: 'POST', body: row, prefer: 'return=minimal' });
    }).then(function () { show(); }).catch(function (er) { btn.disabled = false; say(er.message.indexOf('duplicate') > -1 ? 'That URL slug is already used. Change the slug.' : er.message, true); });
  }

  /* ---------- orders ---------- */
  function vOrders() {
    return api('/rest/v1/orders?select=*,products(title)&order=created_at.desc&limit=200').then(function (l) {
      var paid = l.filter(function (o) { return o.status === 'paid' && !isOwnEmail(o.buyer_email); }), rev = paid.reduce(function (a, o) { return a + Number(o.amount_inr); }, 0);
      var STs = ['created', 'paid', 'failed', 'refunded'];
      $('#view').innerHTML = '<div class="stat"><div class="card"><b>' + paid.length + '</b>real paid orders</div><div class="card"><b>' + money(rev) + '</b>real revenue</div><div class="card"><b>' + l.length + '</b>all attempts</div></div>' +
        (l.map(function (o) {
          return '<div class="card item"><div class="grow"><h3>' + esc((o.products && o.products.title) || 'Product') + ' &middot; ' + money(o.amount_inr) + '</h3><div class="mt-1"><span class="pill2 ' + (o.status === 'paid' ? '' : o.status === 'created' ? 'warn' : 'bad') + '">' + o.status + '</span></div>' +
            '<p class="kv"><b>Buyer:</b> ' + esc(o.buyer_name || '') + ' &lt;' + esc(o.buyer_email) + '&gt;</p><p class="kv"><b>Razorpay:</b> ' + esc(o.razorpay_payment_id || o.razorpay_order_id || '-') + ' &middot; ' + new Date(o.created_at).toLocaleString() + '</p>' +
            '<div class="acts"><select class="select" data-os="' + o.id + '" style="max-width:170px">' + STs.map(function (s) { return '<option' + (s === o.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div></div></div>';
        }).join('') || '<div class="empty-state">No orders yet.</div>');
      $('#view').onchange = async function (e) {
        var s = e.target.closest('[data-os]'); if (!s) { return; }
        if (!(await cfConfirm('Change order status to “' + s.value + '”?'))) { show(); return; }
        var body = { status: s.value }; if (s.value === 'paid') { body.paid_at = new Date().toISOString(); }
        api('/rest/v1/orders?id=eq.' + s.getAttribute('data-os'), { method: 'PATCH', body: body }).then(show).catch(function (er) { alert(er.message); show(); });
      };
    });
  }


  var consoleUid = null, appUid = null;
  var PLAN_NAMES = { standard:'Standard Publishing', admob:'Publishing + AdMob', starter:'Starter Pack', creator:'Creator Pack', growth:'Growth Pack', pro:'Pro Pack', renewal:'Console Renewal', transfer:'Transfer Add-on', 'app-simple':'Simple App', 'app-business':'Business App', 'app-growth':'Growth App' };
  function groupUsers(list, profs) {
    var groups = {}, order = [], byEmail = {};
    Object.keys(profs || {}).forEach(function (k) { var e9 = String(profs[k].email || '').toLowerCase().trim(); if (e9) { byEmail[e9] = k; } });
    list.forEach(function (b) {
      var me = manualEmailOf(b);
      if (me && byEmail[me]) { me = null; var linked = byEmail[manualEmailOf(b)]; } else { linked = null; }
      var uid = linked ? linked : me ? 'manual:' + me : (b.user_id || 'unknown');
      if (!groups[uid]) { groups[uid] = { uid: uid, user: me ? { full_name: manualTagOf(b, 'MANUALNAME') || me, email: me, phone: manualTagOf(b, 'MANUALPHONE') || '' } : (profs[uid] || {}), bookings: [] }; order.push(groups[uid]); }
      groups[uid].bookings.push(b);
    });
    return order;
  }
  function userListCards(groups, attr) {
    if (!groups.length) { return '<div class="empty-state">Abhi koi booking nahi hai.</div>'; }
    return groups.map(function (g) {
      var u = g.user, plans = [], statuses = [];
      g.bookings.forEach(function (b) {
        var pn = PLAN_NAMES[b.plan] || b.plan;
        if (plans.indexOf(pn) < 0) { plans.push(pn); }
        var st = b.status || 'booked';
        if (statuses.indexOf(st) < 0) { statuses.push(st); }
      });
      var pend = g.bookings.filter(function (b) { return b.payment_status !== 'paid'; }).length;
      return '<div class="card item ucard"><div class="grow"><h3>' + esc(u.full_name || '(no name)') + '</h3>' +
        '<p class="kv"><b>Email:</b> ' + esc(u.email || g.uid) + '</p>' +
        (u.phone ? '<p class="kv"><b>Phone:</b> ' + esc(u.phone) + '</p>' : '') +
        '<p class="kv"><b>Bookings:</b> ' + g.bookings.length + ' &middot; <b>Plan:</b> ' + esc(plans.join(', ')) + '</p>' +
        (isOwnEmail(u.email) ? '<div class="mt-1"><span class="pill2 warn">Admin / Test account — revenue me count nahi hota</span></div>' : '') +
        '<div class="mt-1">' + statuses.map(function (st) { return '<span class="pill2' + (st === 'published' || st === 'completed' ? '' : ' warn') + '">' + esc(st) + '</span>'; }).join('') +
        (pend ? '<span class="pill2 warn">payment pending: ' + pend + '</span>' : '<span class="pill2">payment paid</span>') + '</div>' +
        '<div class="acts"><button class="btn btn-primary btn-sm" ' + attr + '="' + esc(g.uid) + '" type="button">Is user ki bookings dekho →</button></div>' +
        '</div></div>';
    }).join('');
  }
  function userDetailHead(g, backAttr, title) {
    var u = g.user;
    var ini = (u.full_name || u.email || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
    return '<div class="bar"><button class="btn btn-outline btn-sm" ' + backAttr + '="1" type="button">← Saare users</button><h2 style="margin:0">' + title + '</h2></div>' +
      '<div class="card uhead"><div class="a5-ava">' + esc(ini) + '</div><div><h3 style="margin:0">' + esc(u.full_name || '(no name)') + '</h3>' +
      '<p class="kv"><b>Email:</b> ' + esc(u.email || g.uid) + (u.phone ? ' &middot; <b>Phone:</b> ' + esc(u.phone) : '') + '</p>' +
      '<p class="kv"><b>Bookings:</b> ' + g.bookings.length + ' (sirf isi user ki neeche dikh rahi hain)</p></div></div>';
  }

  /* ---------- bookings (website service bookings) ---------- */
  function vBookings() {
    return Promise.all([
      api('/rest/v1/bookings?select=*&order=created_at.desc&limit=200'),
      api('/rest/v1/profiles?select=id,email,full_name,phone').catch(function () { return []; })
    ]).then(function (res) {
      var l = res[0].filter(function (b) { return !isAppPlanBk(b); }), profs = {};
      res[1].forEach(function (p) { profs[p.id] = p; });
      var realL = l.filter(function (b) { return !isOwnBk(b, profs); });
      var moneyL = realL.filter(isMoneyBk);
      var paid = dedupePaid(moneyL.filter(function (b) { return b.payment_status === 'paid'; }));
      var rev = paid.reduce(function (a, b) { return a + revAmtOf(b); }, 0);
      var pend = dedupePaid(moneyL.filter(function (b) { return b.payment_status !== 'paid'; })).length;
      var groups = groupUsers(l, profs);
      var sel = consoleUid ? groups.filter(function (g) { return String(g.uid) === String(consoleUid); })[0] : null;
      if (consoleUid && !sel) { consoleUid = null; }
      if (sel) {
        $('#view').innerHTML = userDetailHead(sel, 'data-cback', 'Console Bookings') +
          renewalPanelHtml(sel.bookings, profs, true) +
          sel.bookings.map(function (b) { return bookingCard(b, profs, l, { hideUser: true }); }).join('');
      } else {
        $('#view').innerHTML = '<h2 class="mb-1">Console Bookings</h2><div class="stat"><div class="card"><b>' + paid.length + '</b>real bookings (paid)</div><div class="card"><b>' + money(rev) + '</b>real revenue (asal client se aaya paisa)</div><div class="card"><b>' + pend + '</b>payment pending</div></div>' +
          '<p class="hint" style="margin:-6px 0 14px">Admin/test accounts ki booking neeche list me dikhegi, par upar ke number aur revenue me count nahi hoti. Ek payment = ek entry. Same client ka dusra app alag entry aur alag payment ginta hai. Dusra quota publish alag booking nahi ginta, isliye paid bookings aur kul bookings ek hi number hai.</p>' +
          '<div class="card" style="padding:16px;margin-bottom:16px"><h3 style="margin:0 0 6px">➕ Manual Booking Add Karo (paisa website ke bahar aaya ho)</h3>' +
          '<p class="hint">Har app ki alag nayi entry banti hai. Same client, same plan, dusra app ho to bhi purani entry nahi badlegi. Validity khaali chhodo to plan ke hisab se khud lagegi.</p>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">' +
          '<label>Client naam<input class="input" id="mb-name" placeholder="Client ka naam"></label>' +
          '<label>Client email<input class="input" id="mb-email" placeholder="client@example.com"></label>' +
          '<label>WhatsApp number<input class="input" id="mb-phone" placeholder="+91"></label>' +
          '<label>Plan<select class="select" id="mb-plan"><option value="starter">Starter</option><option value="creator" selected>Creator</option><option value="growth">Growth</option><option value="pro">Pro</option></select></label>' +
          '<label>Paisa aaya (₹)<input class="input" id="mb-amt" type="number" min="0" placeholder="Asal payment"></label>' +
          '<label>App naam<input class="input" id="mb-app" placeholder="Jaise: My App"></label>' +
          '<label>Package naam<input class="input" id="mb-pkg" placeholder="com.example.app (optional)"></label>' +
          '<label>Payment date<input class="input" id="mb-paid" type="date"></label>' +
          '<label>App publish date<input class="input" id="mb-pub" type="date"></label>' +
          '<label>Hosting ₹/mahina<input class="input" id="mb-host" type="number" min="0" value="599"></label>' +
          '<label>Validity kab tak<input class="input" id="mb-valid" type="date"></label>' +
          '<label>Note (optional)<input class="input" id="mb-note" maxlength="200" placeholder="Jaise: ads haan, in-app payment nahi"></label>' +
          '<label style="align-self:end"><input type="checkbox" id="mb-free"> 1 transfer FREE (sirf Pro plan me)</label>' +
          '</div><div class="acts"><button class="btn btn-primary" data-mbadd="mb" type="button">Nayi Entry Add Karo</button></div></div>' +
          renewalPanelHtml(l, profs) +
          '<h2 class="mb-1">User chuno — usi ki bookings khulengi</h2>' + userListCards(groups, 'data-cuser');
      }
      wireBookingView();
    });
  }


