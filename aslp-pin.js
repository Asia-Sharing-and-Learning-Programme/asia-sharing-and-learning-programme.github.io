/* ASLP PIN sign-in, shared by the main website, the Calendar and CD Strategies. No emails are sent.
   ASLPPin.mount(box, supabaseClient, { onSignedIn })  the sign-in form: registered email + PIN.
     - Admins, CWG leads and view-only accounts: their own PIN (first time: choose one; an admin approves it).
     - CWG members and territory contact persons: their CWG's PIN, which the CWG lead sets and shares with the group.
       It opens only their own territory (profile and CD Strategy).
     - Forgot PIN: an admin resets it in the console (own PIN), or the CWG lead gives the CWG PIN again.
   ASLPPin.setMyPin(db, pin)   change your own PIN, from the console.
   ASLPPin.altPrompt(db)       kept so older pages don't break; does nothing now. */
(function () {
  if (window.ASLPPin) return;
  var css = '.pin{font-family:inherit;color:inherit}.pin *{box-sizing:border-box}' +
    '.pin label{display:block;font-size:14px;font-weight:700;margin:10px 0 4px}' +
    '.pin input{width:100%;font:inherit;font-size:16px;padding:10px 12px;border:1.5px solid rgba(127,127,127,.45);border-radius:10px;background:transparent;color:inherit}' +
    '.pin input:focus{outline:2px solid #005fc0;outline-offset:1px}' +
    '.pin .pin-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}@media(max-width:520px){.pin .pin-row{grid-template-columns:1fr}}' +
    '.pin .pin-go{margin-top:14px;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}' +
    '.pin button.pin-btn{font:inherit;font-weight:700;font-size:15px;border-radius:999px;padding:9px 20px;cursor:pointer;border:1.5px solid #000;background:#000;color:#fff}' +
    '.pin button.pin-btn:disabled{opacity:.55;cursor:default}' +
    '.pin button.pin-link{font:inherit;font-size:14.5px;background:none;border:0;padding:4px 0;color:#005fc0;text-decoration:underline;cursor:pointer}' +
    '.pin .pin-msg{margin-top:10px;font-size:14.5px;line-height:1.45;min-height:1em}.pin .pin-msg.err{color:#b3261e}.pin .pin-msg.ok{color:#1b6e3a}' +
    '.pin .pin-note{font-size:14px;opacity:.85;line-height:1.5;margin:6px 0 0}.pin .pin-k{font-size:12.5px;font-weight:800;color:#e14b1e;margin:0 0 4px}' +
    '.pin ul.pin-list{margin:8px 0 0 18px;padding:0;font-size:14.5px;line-height:1.5}.pin ul.pin-list li{margin-bottom:6px}' +
    '.pin-who{margin-top:16px;border-top:1px solid rgba(127,127,127,.3);padding-top:12px;display:grid;gap:8px}.pin-who p{margin:0;font-size:12.5px;font-weight:800;color:#e14b1e}' +
    '.pin-who div{display:grid;grid-template-columns:36px minmax(0,1fr);gap:10px;align-items:center;font-size:13.5px;line-height:1.4}.pin-who b{display:block;font-size:14px}' +
    '.pin-who svg{width:36px;height:36px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;overflow:visible}' +
    '.pin-who .pd circle{fill:currentColor;stroke:none;opacity:.15;animation:pinDot 2.6s ease-in-out infinite}.pin-who .pd circle:nth-of-type(2){animation-delay:.25s}.pin-who .pd circle:nth-of-type(3){animation-delay:.5s}' +
    '.pin-who .pw{stroke:#e14b1e;opacity:0;animation:pinDot 2.6s .8s ease-in-out infinite}' +
    '.pin-who .pp{animation:pinNod 2.2s ease-in-out infinite}.pin-who .pp2{stroke:#0a84ff;animation-delay:.4s}' +
    '.pin-who .pk{transform-origin:14px 24px;animation:pinTurn 3s ease-in-out infinite}.pin-who .pk circle{fill:#f5c400}' +
    '@keyframes pinDot{0%,100%{opacity:.15}40%,70%{opacity:1}}@keyframes pinNod{0%,100%{transform:none}50%{transform:translateY(-2px)}}@keyframes pinTurn{0%,100%{transform:none}40%,60%{transform:rotate(-30deg)}}' +
    '@media (prefers-reduced-motion:reduce){.pin-who *{animation:none!important;opacity:1!important}}' +
    '.pin .pin-d{display:flex;gap:8px;margin:2px 0 0;max-width:380px}.pin .pin-d input.pin-dg{width:calc((100% - 40px) / 6);max-width:54px;height:56px;padding:0;text-align:center;font-size:24px;font-weight:800;-webkit-text-security:disc;caret-color:#005fc0;transition:border-color .2s,background .2s}' +
    '.pin .pin-d.show input.pin-dg{-webkit-text-security:none}.pin .pin-d input.pin-dg:focus{outline:2px solid #005fc0;outline-offset:1px}' +
    '.pin .pin-d.err input.pin-dg{border-color:#b3261e;background:rgba(179,38,30,.08);color:#b3261e}.pin .pin-d.err{animation:pinShake .4s}' +
    '.pin .pin-d.ok input.pin-dg{border-color:#1b6e3a;background:rgba(27,110,58,.08)}.pin .pin-d.lock input.pin-dg{opacity:.45;cursor:not-allowed}.pin .pin-d.busy input.pin-dg{opacity:.7}' +
    '.pin .pin-dl{display:flex;justify-content:space-between;align-items:baseline;max-width:380px}.pin .pin-dl label{margin-bottom:6px}.pin .pin-show{font:inherit;font-size:13px;background:none;border:0;color:#005fc0;text-decoration:underline;cursor:pointer;padding:0}' +
    '.pin .pin-lock{margin-top:2px;padding:10px 12px;border-radius:10px;background:rgba(179,38,30,.08);border:1px solid rgba(179,38,30,.35);font-size:14.5px;line-height:1.45}.pin .pin-lock b{display:block;margin-bottom:2px}' +
    '@keyframes pinShake{0%,100%{transform:none}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}@media (prefers-reduced-motion:reduce){.pin .pin-d.err{animation:none}}' +
    'html.dark .pin button.pin-btn,[data-theme=dark] .pin button.pin-btn{background:#f5c400;color:#000;border-color:#f5c400}html.dark .pin button.pin-link,[data-theme=dark] .pin button.pin-link{color:#7db7ff}' +
    '@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .pin button.pin-btn{background:#f5c400;color:#000;border-color:#f5c400}:root:not([data-theme=light]) .pin button.pin-link{color:#7db7ff}}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (e) { return String(e || '').trim().toLowerCase(); };
  var okEmail = function (e) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e); };
  var weak = function (a) { return /^(\d)\1+$/.test(a) || /^(012345|123456|234567|345678|456789|654321|password|qwerty)/i.test(a); };
  var REMEMBER = 'aslp-pin-email';
  var NOT_REG = 'This email isn’t registered. CWG members and contact persons: ask your CWG lead to add your email for your territory. Others: please contact the ASLP team.';
  var fn = function (db, name, body) { return db.functions.invoke(name, { body: body }).then(function (r) { return r; }, function (e) { return { error: e }; }); };
  async function fnErr(r) { var m = (r && r.data && r.data.error) || ''; try { if (!m && r && r.error && r.error.context) m = (await r.error.context.json()).error; } catch (e) {} return m; }
  async function setMyPin(db, pin) {
    var r = await fn(db, 'aslp-pin', { action: 'set_my_pin', pin: pin });
    if (r.error || (r.data && r.data.error)) return { ok: false, message: (await fnErr(r)) || 'That didn’t work. Please try again.' };
    return { ok: true };
  }
  function pinCheck(a, b) { return !/^\d{6}$/.test(a) ? 'Your PIN needs exactly 6 numbers.' : weak(a) ? 'That PIN is too easy to guess. Please choose another.' : a !== b ? 'The two PINs don’t match.' : ''; }

  // who signs in with which PIN (CD Strategies and the Calendar; the main site shows its own fuller guide)
  var WHO = '<div class="pin-who"><p>Which PIN do I use?</p>' +
    '<div><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="14" width="28" height="20" rx="5"/><g class="pd"><circle cx="11" cy="24" r="2.4"/><circle cx="18" cy="24" r="2.4"/><circle cx="25" cy="24" r="2.4"/></g><path class="pw" d="M37 18.5c2 3.3 2 7.7 0 11M41.5 14.5c3.6 5.8 3.6 13.2 0 19"/></svg><span><b>CWG members, contact persons and APSG members</b>Your CWG’s PIN from your CWG lead (opens your territory), or the APSG’s PIN from an ASLP admin (opens the APSG page).</span></div>' +
    '<div><svg viewBox="0 0 48 48" aria-hidden="true"><g class="pp"><circle cx="17" cy="17" r="6"/><path d="M6 38c0-7 5-11 11-11s11 4 11 11"/></g><g class="pp pp2"><circle cx="33" cy="19" r="5"/><path d="M26 38c1-6 4-9 8-9s8 3 8 9"/></g></svg><span><b>CWG leads</b>Your own PIN. Then set your CWG’s PIN in the console and share it.</span></div>' +
    '<div><svg viewBox="0 0 48 48" aria-hidden="true"><g class="pk"><circle cx="14" cy="24" r="8"/><path d="M22 24h20M36 24v6M41 24v5"/></g></svg><span><b>Admins and view-only accounts</b>Your own PIN, approved by an ASLP admin.</span></div></div>';
  // six boxes, one number each: typing moves on, Backspace moves back, pasting fills them all
  function digitsHtml(id, label, opts2) {
    opts2 = opts2 || {};
    return '<div class="pin-dl"><label for="' + id + '-0">' + label + '</label>' + (opts2.show ? '<button type="button" class="pin-show" data-show="' + id + '">Show</button>' : '') + '</div>' +
      '<div class="pin-d" id="' + id + '" role="group" aria-label="' + esc(label) + '">' + [0, 1, 2, 3, 4, 5].map(function (i) {
        return '<input class="pin-dg" id="' + id + '-' + i + '" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="' + (i ? 'off' : (opts2.auto || 'one-time-code')) + '" aria-label="Number ' + (i + 1) + ' of 6">'; }).join('') + '</div>';
  }
  function wireDigits(el, onDone) {
    if (!el) return null;
    var ins = [].slice.call(el.querySelectorAll('input'));
    var val = function () { return ins.map(function (i) { return i.value; }).join(''); };
    var put = function (from, digits) { for (var k = 0; k < digits.length && from + k < 6; k++) ins[from + k].value = digits[k]; var nx = Math.min(5, from + digits.length); ins[nx].focus(); if (val().length === 6 && onDone) onDone(val()); };
    ins.forEach(function (inp, i) {
      inp.addEventListener('input', function () { el.classList.remove('err'); var d = inp.value.replace(/\D/g, ''); inp.value = ''; if (d) put(i, d); });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !inp.value && i) { e.preventDefault(); ins[i - 1].value = ''; ins[i - 1].focus(); }
        else if (e.key === 'ArrowLeft' && i) { e.preventDefault(); ins[i - 1].focus(); } else if (e.key === 'ArrowRight' && i < 5) { e.preventDefault(); ins[i + 1].focus(); }
        else if (e.key === 'Enter') { if (val().length === 6 && onDone) { e.preventDefault(); onDone(val()); } }
      });
      inp.addEventListener('paste', function (e) { var t = ((e.clipboardData || window.clipboardData).getData('text') || '').replace(/\D/g, ''); if (!t) return; e.preventDefault(); el.classList.remove('err'); put(i, t.slice(0, 6 - i)); });
      inp.addEventListener('focus', function () { inp.select(); });
    });
    return { value: val, clear: function () { ins.forEach(function (i) { i.value = ''; }); ins[0].focus(); }, focus: function () { var e = ins.find(function (i) { return !i.value; }) || ins[5]; e.focus(); },
      state: function (c) { el.classList.remove('err', 'ok', 'lock', 'busy'); if (c) el.classList.add(c); ins.forEach(function (i) { i.disabled = c === 'lock' || c === 'busy' || c === 'ok'; }); } };
  }
  function lockMsg(c) {
    c = c || {}; var adm = (c.admins || []).filter(Boolean), admTxt = adm.length ? 'an ASLP admin (' + adm.map(esc).join(' or ') + ')' : 'an ASLP admin';
    var who = c.kind === 'cwg' ? (c.name ? '<b>' + esc(c.name) + '</b>, the ' + esc(c.cwg) + ' CWG lead,' : 'your ' + esc(c.cwg || 'CWG') + ' CWG lead') + ' for the ' + esc(c.cwg || 'CWG') + ' PIN'
      : c.kind === 'apsg' ? (c.name ? '<b>' + esc(c.name) + '</b>, the APSG lead,' : 'the APSG lead') + ' for the APSG PIN'
      : admTxt + ' to check or reset your PIN';
    return '<div class="pin-lock"><b>Your PIN is locked after 5 wrong tries.</b>Please contact ' + who + '. You can try again in 30 minutes.</div>';
  }
  function mount(box, db, opts) {
    opts = opts || {}; if (!box) return;
    var email = opts.email || ''; try { email = email || localStorage.getItem(REMEMBER) || ''; } catch (e) {}
    var remember = function () { try { localStorage.setItem(REMEMBER, email); } catch (e) {} };
    var grab = function () { var i = box.querySelector('#pin-email'); if (i) email = norm(i.value) || email; };
    var emailField = function () { return '<label for="pin-email">Your registered email</label><input type="email" id="pin-email" autocomplete="username" value="' + esc(email) + '" placeholder="name@salvationarmy.org">'; };
    function wire(ids) { for (var k in ids) { var b = box.querySelector('#' + k); if (b) b.onclick = (function (f) { return function () { grab(); f(); }; })(ids[k]); } }
    function say(t, cls, html) { var m = box.querySelector('#pin-msg'); if (!m) return; m.className = 'pin-msg ' + (cls || ''); if (html) m.innerHTML = t; else m.textContent = t; }

    function signInView(msg, cls) {
      box.innerHTML = '<form class="pin" novalidate>' + emailField() +
        digitsHtml('pin-dig', 'Your 6-digit PIN', { show: true, auto: 'current-password' }) + '<p class="pin-note">Your own PIN, or your CWG’s or APSG’s PIN. It signs you in as soon as all 6 numbers are in.</p>' +
        '<div class="pin-go"><button type="submit" class="pin-btn" id="pin-in">Sign in</button><button type="button" class="pin-link" id="pin-first">First time? Set up your PIN</button><button type="button" class="pin-link" id="pin-forgot">Forgot your PIN?</button><button type="button" class="pin-link" id="pin-pw">Admin? Sign in with your password</button></div>' +
        '<div class="pin-msg ' + (cls || '') + '" role="status" aria-live="polite" id="pin-msg">' + (msg || '') + '</div>' + (opts.guide ? WHO : '') + '</form>';
      wire({ 'pin-first': function () { setView(); }, 'pin-forgot': function () { forgotView(); }, 'pin-pw': function () { pwView(); } });
      var show = box.querySelector('[data-show]'); if (show) show.onclick = function () { var d = box.querySelector('#pin-dig'); var on = d.classList.toggle('show'); show.textContent = on ? 'Hide' : 'Show'; };
      var busy = false, D = wireDigits(box.querySelector('#pin-dig'), function () { go(); });
      var pinNow = function () { return D.value(); };
      async function go() {
        if (busy) return; grab();
        var pin = pinNow();
        if (!okEmail(email)) { say('Please enter your registered email first.', 'err'); var em = box.querySelector('#pin-email'); if (em) em.focus(); return; }
        if (!/^\d{6}$/.test(pin || '')) return say('Please enter all 6 numbers of your PIN.', 'err');
        busy = true; var b = box.querySelector('#pin-in'); b.disabled = true; if (D) D.state('busy'); say('Checking your PIN…'); remember();
        var c = await fn(db, 'aslp-signin', { action: 'signin', email: email, pin: pin }), d = (c && c.data) || {};
        if (d.ok && d.session) { var s2 = await db.auth.setSession(d.session); if (!s2.error) { if (D) D.state('ok'); say('Signed in.', 'ok'); if (opts.onSignedIn) opts.onSignedIn(email); return; } }
        busy = false; b.disabled = false;
        if (d.reason === 'locked') { if (D) D.state('lock'); b.disabled = true; say(lockMsg(d.contact) + (d.contact && d.contact.kind === 'admin' ? '<p class="pin-note">Admins can still <button type="button" class="pin-link" id="pin-pw2">sign in with their backup password</button>.</p>' : ''), 'err', true); wire({ 'pin-pw2': function () { pwView(); } }); return; }
        if (D) { D.state('err'); setTimeout(function () { if (box.contains(b)) { D.state(''); D.clear(); } }, 900); }
        if (d.reason === 'not_registered') return say(NOT_REG, 'err');
        if (d.reason === 'pin_format') return say('Your PIN is exactly 6 numbers. If yours isn’t, choose “Forgot your PIN?” to set a new one.', 'err');
        if (d.reason !== 'wrong') return say('Something went wrong. Please try again.', 'err');
        var left = typeof d.left === 'number' ? ' ' + (d.left === 1 ? '1 try left' : d.left + ' tries left') + ' before your PIN is locked.' : '';
        if (d.member) return say('Wrong PIN.' + left + ' Check your CWG’s PIN with your CWG lead, or the APSG’s PIN with the APSG lead.', 'err');
        var s = {}; try { s = (await db.rpc('aslp_pin_status', { p_email: email })).data || {}; } catch (e) {}
        if (!s.has_pin && s.request === 'pending') say('Your PIN is waiting for approval by an admin. You can sign in once it’s approved.', 'err');
        else if (!s.has_pin && s.request === 'declined') say('Your PIN request wasn’t approved. Please contact the ASLP team.', 'err');
        else if (!s.has_pin) say('You don’t have a PIN yet. Choose <b>First time? Set up your PIN</b>.', 'err', true);
        else say('Wrong PIN.' + left + ' Try again, or choose <b>Forgot your PIN?</b>', 'err', true);
      }
      box.querySelector('form').onsubmit = function (ev) { ev.preventDefault(); go(); };
      var em = box.querySelector('#pin-email');
      if (em) em.addEventListener('keydown', function (e) { if (e.key === 'Enter' && D) { e.preventDefault(); D.focus(); } });
      if (D && email) setTimeout(function () { D.focus(); }, 30);
    }
    function setView() {
      box.innerHTML = '<form class="pin" novalidate><p class="pin-k">First time: set up your PIN</p>' +
        '<p class="pin-note"><b>CWG members, contact persons and APSG members</b> don’t need their own PIN: sign in with your registered email and your CWG’s or APSG’s PIN.</p>' +
        '<p class="pin-note"><b>Admins, CWG leads and view-only accounts:</b> choose your PIN here. An admin approves it, then you sign in with your email and this PIN.</p>' + emailField() +
        digitsHtml('pin-a', 'Choose a 6-digit PIN', { auto: 'new-password' }) + digitsHtml('pin-b', 'Type it again', { auto: 'new-password' }) +
        '<div class="pin-go"><button type="submit" class="pin-btn" id="pin-send">Send for approval</button><button type="button" class="pin-link" id="pin-back">Back to sign in</button></div>' +
        '<div class="pin-msg" role="status" id="pin-msg"></div></form>';
      wire({ 'pin-back': function () { signInView(); } });
      var A = wireDigits(box.querySelector('#pin-a'), function () { B.focus(); }), B = wireDigits(box.querySelector('#pin-b'), function () { box.querySelector('#pin-send').focus(); });
      box.querySelector('form').onsubmit = async function (ev) {
        ev.preventDefault(); grab();
        var a = A.value(), b2 = B.value();
        if (!okEmail(email)) return say('Please enter your email.', 'err');
        var bad = pinCheck(a, b2); if (bad) return say(bad, 'err');
        var btn = box.querySelector('#pin-send'); btn.disabled = true; say('Sending…');
        var r = await fn(db, 'aslp-signin', { action: 'pin_request', email: email, pin: a }); btn.disabled = false;
        var d = (r && r.data) || {};
        if (r.error || !d.ok) return say(d.reason === 'member' ? 'You’re registered as a CWG member, contact person or APSG member: sign in with your email and your CWG’s or APSG’s PIN (your CWG lead or an ASLP admin gives it to you).' :
          d.reason === 'not_registered' ? NOT_REG : d.reason === 'pin_length' ? 'Your PIN needs exactly 6 numbers.' : d.reason === 'too_many' ? 'You’ve asked several times today. Please contact the ASLP team.' : 'That didn’t work. Please try again.', 'err');
        remember();
        signInView('<b>Sent for approval.</b> An admin will see it in their console. Once it’s approved, sign in here with your email and new PIN.', 'ok');
      };
    }
    // admins only: a backup password for when the PIN is forgotten or locked. It is set in the console (My PIN & password).
    function pwView() {
      box.innerHTML = '<form class="pin" novalidate><p class="pin-k">Admin sign-in with your backup password</p>' + emailField() +
        '<label for="pin-pwd">Backup password</label><input type="password" id="pin-pwd" autocomplete="current-password" maxlength="200">' +
        '<p class="pin-note">For admins whose PIN is forgotten or locked. You set this password in the console under <b>My PIN</b>. Signing in with it also unlocks your PIN.</p>' +
        '<div class="pin-go"><button type="submit" class="pin-btn" id="pin-pwgo">Sign in</button><button type="button" class="pin-link" id="pin-back">Back to PIN sign-in</button></div>' +
        '<div class="pin-msg" role="status" aria-live="polite" id="pin-msg"></div></form>';
      wire({ 'pin-back': function () { signInView(); } });
      var pw = box.querySelector('#pin-pwd'), em = box.querySelector('#pin-email');
      setTimeout(function () { (email ? pw : em).focus(); }, 30);
      box.querySelector('form').onsubmit = async function (ev) {
        ev.preventDefault(); grab();
        if (!okEmail(email)) { say('Please enter your email.', 'err'); em.focus(); return; }
        if (!pw.value) { say('Please enter your password.', 'err'); pw.focus(); return; }
        var btn = box.querySelector('#pin-pwgo'); btn.disabled = true; say('Checking…'); remember();
        var r = await fn(db, 'aslp-signin', { action: 'admin_pw', email: email, password: pw.value }), d = (r && r.data) || {};
        if (d.ok && d.session) { var s2 = await db.auth.setSession(d.session); if (!s2.error) { pw.value = ''; say('Signed in.', 'ok'); if (opts.onSignedIn) opts.onSignedIn(email); return; } }
        btn.disabled = false; pw.value = '';
        if (d.reason === 'no_password') return say('There’s no backup password for this email yet. An admin sets it in the console under My PIN while signed in.', 'err');
        if (d.reason === 'locked') { btn.disabled = true; return say('Locked after 5 wrong tries. Please try again in 30 minutes.', 'err'); }
        if (d.reason === 'wrong') return say('Wrong email or password.' + (typeof d.left === 'number' ? ' ' + (d.left === 1 ? '1 try left.' : d.left + ' tries left.') : ''), 'err');
        say('Something went wrong. Please try again.', 'err');
      };
    }
    function forgotView() {
      box.innerHTML = '<div class="pin"><p class="pin-k">Forgot your PIN?</p><ul class="pin-list">' +
        '<li><b>CWG members and contact persons:</b> ask your CWG lead for your CWG’s PIN.</li>' +
        '<li><b>Admins, CWG leads and view-only accounts:</b> ask an ASLP admin to reset your PIN in the console. Then choose <b>First time? Set up your PIN</b> to pick a new one.</li>' +
        '<li><b>Admins with a backup password:</b> <button type="button" class="pin-link" id="pin-pw3">sign in with your password</button>, then change your PIN in the console.</li></ul>' +
        '<div class="pin-go"><button type="button" class="pin-btn" id="pin-back">Back to sign in</button></div></div>';
      wire({ 'pin-back': function () { signInView(); }, 'pin-pw3': function () { pwView(); } });
    }
    signInView();
  }
  window.ASLPPin = { mount: mount, setMyPin: setMyPin, digitsHtml: digitsHtml, wireDigits: wireDigits, altPrompt: function () {} };
})();
