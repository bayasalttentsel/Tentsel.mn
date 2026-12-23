/* Сайтын нийтлэг код: цэс ба хүсэлтийн маягт */
var CONFIG = {
  // Маягтыг info@ руу хүргэх үйлчилгээ (web3forms.com). Хоосон үед имэйлийн программ нээгдэнэ.
  FORM_ENDPOINT: 'https://api.web3forms.com/submit',
  FORM_KEY: '91ddce2f-dfaf-416a-9807-9c460c0fd9cb',
  EMAIL: 'info@tentsel.mn',
  PHONE: '9923-9893'
};
(function () {
  var nav = document.getElementById('nav'), burger = document.querySelector('.burger');
  function toggle(open) { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open)); }
  burger.addEventListener('click', function () { toggle(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a, .close')) toggle(false); });
  document.addEventListener('click', function (e) { if (nav.classList.contains('open') && !e.target.closest('#nav, .burger')) toggle(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { toggle(false); } });

  // data-until огноо өнгөрсөн зарыг автоматаар нууна
  document.querySelectorAll('[data-until]').forEach(function (el) {
    if (new Date() > new Date(el.getAttribute('data-until') + 'T23:59:59+08:00')) {
      el.hidden = true;
      el.querySelectorAll('[data-topic]').forEach(function (a) {
        document.querySelectorAll('option').forEach(function (o) { if (o.value === a.getAttribute('data-topic')) o.remove(); });
      });
    }
  });

  // data-after огноо өнгөрсний дараа л харагдах мэдээлэл
  document.querySelectorAll('[data-after]').forEach(function (el) {
    if (new Date() > new Date(el.getAttribute('data-after') + 'T23:59:59+08:00')) el.hidden = false;
  });

  // form: маягт, subject: гарчиг, lines: [[нэр, утга], ...]
  window.sendForm = function (form, subject, lines, done) {
    var status = form.querySelector('.status'), btn = form.querySelector('[type=submit]');
    if (form.website && form.website.value) return; // спам робот
    var text = lines.filter(function (l) { return l[1]; }).map(function (l) { return l[0] + ': ' + l[1]; }).join('\n');
    if (!CONFIG.FORM_ENDPOINT) {
      window.location.href = 'mailto:' + CONFIG.EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      status.textContent = 'Имэйлийн программ нээгдэнэ. Захидлаа илгээснээр хүсэлт хүрнэ. Нээгдэхгүй бол ' + CONFIG.PHONE + ' дугаарт залгана уу.';
      if (done) done();
      return;
    }
    btn.disabled = true; status.textContent = 'Илгээж байна…';
    fetch(CONFIG.FORM_ENDPOINT, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: CONFIG.FORM_KEY, from_name: 'tentsel.mn', subject: subject, message: text, replyto: form.email.value || undefined })
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) {
      if (d.success === false) throw new Error('form');
      form.reset(); status.textContent = 'Хүсэлтийг хүлээн авлаа. Бид тантай удахгүй холбогдоно.'; if (done) done();
    }).catch(function () {
      status.textContent = 'Илгээж чадсангүй. ' + CONFIG.PHONE + ' дугаарт залгах эсвэл ';
      var a = document.createElement('a');
      a.href = 'mailto:' + CONFIG.EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      a.textContent = 'имэйлээр илгээнэ үү'; status.append(a, '.');
    }).then(function () { btn.disabled = false; });
  };

  var contact = document.getElementById('contactForm');
  if (contact) {
    document.querySelectorAll('[data-topic]').forEach(function (a) {
      a.addEventListener('click', function () { contact.topic.value = a.getAttribute('data-topic'); });
    });
    // Сонгосон үйлчилгээний нэрийг бүтнээр (урт бол 2 мөрөөр) харуулна
    var sel = contact.querySelector('.sel'), shown = contact.querySelector('.selt');
    var paint = function () { setTimeout(function () { shown.textContent = contact.topic.value; }, 0); };
    sel.classList.add('on'); paint();
    contact.topic.addEventListener('change', paint); document.addEventListener('click', paint);
    addEventListener('hashchange', paint); addEventListener('pageshow', paint);
    contact.addEventListener('submit', function (e) {
      e.preventDefault();
      sendForm(contact, 'Сайтаас ирсэн хүсэлт: ' + contact.topic.value, [['Нэр', contact.name.value], ['Утас', contact.phone.value], ['И-мэйл', contact.email.value], ['Байгууллага', contact.org.value], ['Чиглэл', contact.field.value], ['Үйлчилгээ', contact.topic.value]]);
    });
  }

  // Сургалтад бүртгүүлэх маягт
  var sign = document.getElementById('signForm');
  if (sign) {
    document.querySelectorAll('[data-surgalt]').forEach(function (a) {
      a.addEventListener('click', function () { sign.course.value = a.getAttribute('data-surgalt'); });
    });
    sign.addEventListener('submit', function (e) {
      e.preventDefault();
      var info = [sign.course.value, sign.name.value.trim(), sign.phone.value.trim()];
      sendForm(sign, 'Сургалтын бүртгэл: ' + sign.course.value, [['Сургалт', sign.course.value], ['Нэр', sign.name.value], ['Утас', sign.phone.value], ['Имэйл', sign.email.value]], showPay);
      function showPay() {
        var pay = document.getElementById('tulbur');
        if (!pay || pay.hasAttribute('data-dutuu')) return;
        var hyam = new Date() <= new Date(pay.getAttribute('data-duus') + 'T23:59:59+08:00');
        pay.querySelector('.paysent').textContent = sign.querySelector('.status').textContent;
        document.getElementById('payCourse').textContent = info[0];
        document.getElementById('payUne').textContent = pay.getAttribute(hyam ? 'data-hyam' : 'data-undsen');
        document.getElementById('payUtga').textContent = info[1] + ' ' + info[2] + ' ' + info[0];
        sign.hidden = true; pay.hidden = false; pay.focus({ preventScroll: true });
        document.getElementById('burtgel').scrollIntoView();
      }
    });
    document.querySelectorAll('.copy').forEach(function (b) {
      b.addEventListener('click', function () {
        var el = document.getElementById(b.getAttribute('data-copy')), v = el.getAttribute('data-v') || el.textContent;
        function ok() { b.textContent = 'Хууллаа'; setTimeout(function () { b.textContent = 'Хуулах'; }, 2000); }
        function old() {
          var t = document.createElement('textarea'); t.value = v; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;opacity:0';
          document.body.appendChild(t); t.select(); t.setSelectionRange(0, v.length);
          var done = false; try { done = document.execCommand('copy'); } catch (e) {}
          t.remove(); if (done) ok(); else b.textContent = 'Дарж сонгоод хуулна уу';
        }
        if (navigator.clipboard) navigator.clipboard.writeText(v).then(ok, old); else old();
      });
    });
    function back() { document.getElementById('tulbur').hidden = true; sign.hidden = false; }
    document.querySelector('.pay .back').addEventListener('click', back);
    document.querySelectorAll('[data-surgalt]').forEach(function (a) { a.addEventListener('click', back); });
  }

  var demo = document.getElementById('demoForm');
  if (demo) {
    var soon = document.getElementById('soon');
    demo.addEventListener('change', function (e) {
      if (e.target.name === 'sector') soon.hidden = e.target.getAttribute('data-lending') === '1';
    });
    demo.addEventListener('submit', function (e) {
      e.preventDefault();
      sendForm(demo, 'Тэнцэл санхүү демо захиалга: ' + demo.sector.value, [['Салбар', demo.sector.value], ['Нэр', demo.name.value], ['Байгууллага', demo.org.value], ['Утас', demo.phone.value], ['И-мэйл', demo.email.value], ['Хэрэгцээ', demo.need.value]]);
    });
  }
})();
