/* CodeCrafix admin panel, part 4: Google sign-in return + start. Loaded last. */
  var gb = $('#gbtn');
  if (gb) { gb.onclick = function () { location.href = U + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent('https://codecrafix.shop/admin.html'); }; }
  if (location.hash && location.hash.indexOf('access_token=') >= 0) {
    var hp = {};
    location.hash.slice(1).split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) { hp[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); } });
    if (hp.access_token) {
      var gs = { access_token: hp.access_token, refresh_token: hp.refresh_token || '', token_type: 'bearer', expires_in: Number(hp.expires_in || 3600) };
      gs.exp = Date.now() + gs.expires_in * 1000 - 60000; save(gs);
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
    }
  }
  var opening = $('#opening');
  function start() {
    if (!S) { document.documentElement.classList.remove('has-login'); return; }
    document.documentElement.classList.add('has-login');
    opening.innerHTML = '<p class="muted">Admin panel khul raha hai…</p>';
    enter().then(function () { document.documentElement.classList.remove('has-login'); }).catch(function (er) {
      if (er.ended || !S) { save(null); document.documentElement.classList.remove('has-login'); var m = $('#lm'); m.hidden = false; m.className = 'form-msg err'; m.textContent = er.message; return; }
      /* network or server problem: keep the login, just offer to try again */
      opening.innerHTML = '<p class="muted">' + esc(/fetch|network/i.test(er.message) ? 'Internet nahi chal raha. Login save hai.' : er.message) + '</p><button class="btn btn-primary btn-block" type="button" style="margin-top:14px">Dobara koshish karo</button>';
      opening.querySelector('button').onclick = start;
    });
  }
  start();
