/* ============================================================
   BBs Solutions - vcards pijler-demo (fase 1)
   QR-generator met live aanpasbare digitale kaart.
   Volledig client-side; teksten/data uit data/vcards-demo.json.
   ============================================================ */
(function () {
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function slugify(naam, bedrijf) {
    var s = (naam + '-' + bedrijf).toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return s || 'kaart';
  }

  function init(container, demo) {
    var velden = {};
    container.textContent = '';

    container.appendChild(el('h2', null, demo.sectie.titel));
    container.appendChild(el('p', 'muted', demo.sectie.intro));

    var grid = el('div', 'vcard-demo__grid');

    /* --- Formulier --- */
    var form = el('form', 'vcard-demo__form');
    form.setAttribute('onsubmit', 'return false;');
    demo.velden.forEach(function (v) {
      var veld = el('div', 'vcard-demo__veld');
      var label = el('label', 'vcard-demo__label', v.label);
      label.htmlFor = 'vcard-' + v.id;
      var input = el('input', 'vcard-demo__input');
      input.type = v.type || 'text';
      input.id = 'vcard-' + v.id;
      input.value = v.standaard || '';
      veld.appendChild(label);
      veld.appendChild(input);
      form.appendChild(veld);
      velden[v.id] = input;
      input.addEventListener('input', update);
    });
    grid.appendChild(form);

    /* --- Preview + QR --- */
    var preview = el('div', 'vcard-demo__preview');

    var weerLabel = el('span', 'vcard-demo__label', demo.teksten.weergaveLabel);
    var weerk = el('div', 'vcard-demo__weergaven');
    weerk.appendChild(weerLabel);
    var stage = el('div', 'vcard-demo__stage vcard-demo__stage--desktop');
    demo.weergaven.forEach(function (w, i) {
      var b = el('button', 'knop secundair vcard-demo__weergave-knop' + (i === 0 ? ' actief' : ''), w.label);
      b.type = 'button';
      b.addEventListener('click', function () {
        stage.className = 'vcard-demo__stage vcard-demo__stage--' + w.id;
        weerk.querySelectorAll('.vcard-demo__weergave-knop').forEach(function (x) { x.classList.remove('actief'); });
        b.classList.add('actief');
      });
      weerk.appendChild(b);
    });
    preview.appendChild(weerk);

    var kaartLabel = el('span', 'vcard-demo__label', demo.teksten.kaartLabel);
    preview.appendChild(kaartLabel);
    stage.appendChild(el('div', 'vcard-kaart'));
    preview.appendChild(stage);

    var qrBox = el('div', 'vcard-demo__qr');
    qrBox.appendChild(el('span', 'vcard-demo__label', demo.teksten.qrLabel));
    var qrImg = el('img', 'vcard-demo__qr-afbeelding');
    qrImg.alt = 'QR-code van de kaartlink';
    qrBox.appendChild(qrImg);
    var link = el('span', 'vcard-demo__link');
    qrBox.appendChild(el('span', 'vcard-demo__label', demo.teksten.linkLabel));
    qrBox.appendChild(link);
    preview.appendChild(qrBox);

    grid.appendChild(preview);
    container.appendChild(grid);

    function update() {
      var kaart = stage.querySelector('.vcard-kaart');
      kaart.textContent = '';
      kaart.style.setProperty('--vcard-primair', velden.kleurPrimair.value || '#4da3ff');
      kaart.style.setProperty('--vcard-accent', velden.kleurAccent.value || '#7c5cff');

      var foto = el('div', 'vcard-kaart__foto');
      foto.style.background = 'linear-gradient(135deg, ' + (velden.kleurPrimair.value || '#4da3ff') + ', ' + (velden.fotoKleur.value || '#2fd08a') + ')';
      kaart.appendChild(foto);

      var body = el('div', 'vcard-kaart__body');
      body.appendChild(el('div', 'vcard-kaart__naam', velden.naam.value || 'Uw naam'));
      body.appendChild(el('div', 'vcard-kaart__functie', velden.functie.value));
      body.appendChild(el('div', 'vcard-kaart__bedrijf', velden.bedrijf.value));

      var contact = el('div', 'vcard-kaart__contact');
      if (velden.email.value) {
        var m = el('a', null, velden.email.value);
        m.href = 'mailto:' + velden.email.value;
        contact.appendChild(m);
      }
      if (velden.telefoon.value) {
        var t = el('a', null, velden.telefoon.value);
        t.href = 'tel:' + velden.telefoon.value.replace(/\s/g, '');
        contact.appendChild(t);
      }
      if (velden.website.value) {
        var w = el('a', null, velden.website.value);
        w.href = velden.website.value;
        contact.appendChild(w);
      }
      body.appendChild(contact);

      if (velden.socials.value) {
        body.appendChild(el('div', 'vcard-kaart__socials', '@' + velden.socials.value.replace(/^@/, '')));
      }
      kaart.appendChild(body);

      var kaartlink = demo.linkPattern + slugify(velden.naam.value, velden.bedrijf.value);
      link.textContent = kaartlink;

      if (typeof qrcode === 'function') {
        try {
          var qr = qrcode(0, 'M');
          qr.addData(kaartlink);
          qr.make();
          qrImg.src = qr.createDataURL(8, 4);
        } catch (e) { /* te lange link: QR blijft staan */ }
      }
    }

    update();
  }

  function start() {
    var container = document.querySelector('[data-demo="vcard"]');
    if (!container) return;
    fetch('data/vcards-demo.json')
      .then(function (r) { return r.json(); })
      .then(function (demo) { init(container, demo); })
      .catch(function (err) {
        container.appendChild(el('p', 'muted', 'De demo kon niet geladen worden: ' + err.message));
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('shell:gereed', start);
  } else {
    document.addEventListener('shell:gereed', start);
    if (document.querySelector('[data-demo="vcard"]')) start();
  }
})();
