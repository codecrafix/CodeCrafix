/* CodeCrafix admin: login is kept on this device until "Log out".
   One place for reading, saving and refreshing the session, shared by every admin script and every open tab,
   so two tabs never use the same refresh token twice (the server would end the login). */
(function () {
  var KEY = 'cf_sess', mem = null, busy = null;
  function read() {
    try {
      var v = localStorage.getItem(KEY);
      if (!v) { v = sessionStorage.getItem(KEY); if (v) { localStorage.setItem(KEY, v); sessionStorage.removeItem(KEY); } }
      return JSON.parse(v || 'null');
    } catch (e) { return mem; }
  }
  function write(s) {
    mem = s;
    try { sessionStorage.removeItem(KEY); if (s) { localStorage.setItem(KEY, JSON.stringify(s)); } else { localStorage.removeItem(KEY); } } catch (e) {}
  }
  function ended() { var e = new Error('Login khatm ho gaya. Dobara sign in karo.'); e.ended = true; return e; }
  function renew(U, K) {
    var s = read();
    if (!s) { return Promise.reject(ended()); }
    if (Date.now() < s.exp) { return Promise.resolve(s); }
    if (!s.refresh_token) { write(null); return Promise.reject(ended()); }
    return fetch(U + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: K, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) })
      .catch(function () { throw new Error('Internet nahi chal raha. Thodi der me dobara koshish karo.'); })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (r.ok && d.access_token) { d.exp = Date.now() + d.expires_in * 1000 - 60000; write(d); return d; }
          /* only a real "no" from the server ends the login; a busy server or bad network does not */
          if (r.status === 400 || r.status === 401 || r.status === 403) { var n = read(); if (n && n.refresh_token !== s.refresh_token) { return n; } write(null); throw ended(); }
          throw new Error('Server abhi busy hai. Thodi der me dobara koshish karo.');
        });
      });
  }
  function fresh(U, K) {
    var s = read();
    if (!s) { return Promise.reject(ended()); }
    if (Date.now() < s.exp) { return Promise.resolve(s); }
    if (!busy) {
      var run = function () { return renew(U, K); };
      busy = (navigator.locks && navigator.locks.request ? navigator.locks.request('cf-admin-session', run) : run());
      var off = function () { busy = null; }; busy.then(off, off);
    }
    return busy;
  }
  window.CF_ADMIN_SESSION = { key: KEY, read: read, write: write, fresh: fresh };
})();
