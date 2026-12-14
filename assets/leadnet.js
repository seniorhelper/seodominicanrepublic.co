/* Lead form handler: honeypots, timing, js check, keyword filter, own lead server */
(function () {
  var W = window, D = document, T0 = Date.now();
  function endpoint() { return ['https://clients', '.eyetoad.com', '/lead/', 'send.php'].join(''); }
  var BAD = ['viagra','casino','crypto','bitcoin','payday','loan offer','seo services','backlink','link building','guest post','http://','https://','www.','.ru','.cn','click here','free money','best rates','make money','earn extra','telegram','whatsapp group'];
  function spam(s) { s = (s || '').toLowerCase(); return BAD.some(function (k) { return s.indexOf(k) > -1; }); }
  function auto(s) {
    s = s || '';
    if (/[Ѐ-ӿ一-鿿؀-ۿ]/.test(s)) return true;
    if (/\b(?:https?:\/\/|www\.)/i.test(s)) return true;
    return s.length > 1200;
  }
  function isEs() { return (D.documentElement.getAttribute('lang') || 'en').toLowerCase().indexOf('es') === 0; }
  var MSG = {
    en: { fail: "We couldn't confirm that your message was sent. Please call 1-800-481-8638.", wait: 'Please take a moment to review, then send again.', req: 'Please fill in the required fields.' },
    es: { fail: 'No pudimos confirmar el envío. Por favor llama al 1-800-481-8638.', wait: 'Revisa tus datos un momento y envía de nuevo.', req: 'Por favor completa los campos requeridos.' }
  };
  function t(k) { return (isEs() ? MSG.es : MSG.en)[k]; }
  function val(f, n) { var e = f.querySelector('[name="' + n + '"]'); return e ? (e.value || '').trim() : ''; }
  function ensure(f) {
    if (!f.querySelector('[name="_t"]')) { var a = D.createElement('input'); a.type = 'hidden'; a.name = '_t'; f.appendChild(a); }
    if (!f.querySelector('[name="js_check"]')) { var b = D.createElement('input'); b.type = 'hidden'; b.name = 'js_check'; f.appendChild(b); }
    f.querySelector('[name="_t"]').value = String(T0);
    f.querySelector('[name="js_check"]').value = 'human-js-ok';
  }
  /* send(form, onOk, onFail): returns false when a silent spam layer stops it */
  function send(f, onOk, onFail) {
    var traps = ['_honey', 'winnie', 'contact_email_confirm', 'website_url'];
    for (var i = 0; i < traps.length; i++) { var h = f.querySelector('[name="' + traps[i] + '"]'); if (h && (h.value || '').trim() !== '') return false; }
    var js = f.querySelector('[name="js_check"]'); if (!js || js.value !== 'human-js-ok') return false;
    var st = parseInt(val(f, '_t'), 10);
    if (st && (Date.now() - st) < 4000) { if (onFail) onFail(t('wait')); return false; }
    var name = val(f, 'name'), email = val(f, 'email'), phone = val(f, 'phone'), msg = val(f, 'message');
    if (spam(name) || spam(msg) || auto(name) || auto(msg)) return false;
    var extra = [];
    [['business', 'Business'], ['industry', 'Industry'], ['service', 'Service'], ['target_keywords', 'Keywords'], ['website', 'Website']].forEach(function (p) {
      var v = val(f, p[0]); if (v) extra.push(p[1] + ': ' + v);
    });
    var full = (msg ? msg + '\n\n' : '') + extra.join('\n');
    var d = new FormData();
    d.append('name', name); d.append('email', email); d.append('phone', phone); d.append('message', full.trim());
    d.append('site', location.hostname.replace(/^www\./, ''));
    d.append('page', location.pathname.slice(0, 300));
    d.append('_subject', 'New lead - ' + location.hostname.replace(/^www\./, ''));
    d.append('lead_device', W.innerWidth < 760 ? 'phone' : 'desktop');
    fetch(endpoint(), { method: 'POST', body: d, headers: { Accept: 'application/json' }, credentials: 'omit' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (o) { if (!r.ok || !o || !o.ok) throw new Error('x'); }); })
      .then(function () { if (onOk) onOk(); })
      .catch(function () { if (onFail) onFail(t('fail')); });
    return true;
  }
  W.LeadNet = { send: send, ensure: ensure, text: t };
  function init() {
    D.querySelectorAll('form').forEach(ensure);
    D.querySelectorAll('form[data-leadnet]').forEach(function (f) {
      var status = f.querySelector('.ln-status'), btn = f.querySelector('button[type="submit"]'), done = f.parentNode.querySelector('.ln-thanks');
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!f.checkValidity()) { if (f.reportValidity) f.reportValidity(); if (status) status.textContent = t('req'); return; }
        var old = btn ? btn.innerHTML : '';
        if (btn) btn.disabled = true;
        if (status) status.textContent = '';
        var started = send(f, function () {
          f.style.display = 'none'; if (done) { done.hidden = false; }
          if (W.gtag) { try { W.gtag('event', 'generate_lead', { form: 'leadnet' }); } catch (x) {} }
        }, function (m) { if (status) status.textContent = m; if (btn) { btn.disabled = false; btn.innerHTML = old; } });
        if (started === false && btn) btn.disabled = false;
      });
    });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
