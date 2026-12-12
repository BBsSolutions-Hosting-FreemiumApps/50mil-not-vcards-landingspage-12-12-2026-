/* ============================================================
   BBs Solutions - gedeelde shell (kern-laag)
   Laadt per pagina data/<pagina>.json en rendert de secties
   in de bestaande shell. Bestaande class-namen ongewijzigd.
   ============================================================ */
(function () {
  var NAV = [
    { label: 'Overzicht', href: 'index.html', id: 'index' },
    { label: 'Gutenberg', href: 'gutenberg.html', id: 'gutenberg' },
    { label: 'Elementor', href: 'elementor.html', id: 'elementor' },
    { label: 'Divi 5.0', href: 'divi.html', id: 'divi' },
    { label: 'CrocoBuilder', href: 'crocobuilder.html', id: 'crocobuilder' },
    { label: 'Astro & CRM', href: 'astro-crm.html', id: 'astro-crm' },
    { label: 'Chatbots', href: 'chatbots.html', id: 'chatbots' },
    { label: 'Vcards', href: 'vcards.html', id: 'vcards' },
    { label: 'Agents', href: 'agents.html', id: 'agents' }
  ];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function renderNav(meta) {
    var inner = document.getElementById('topnav-inner');
    if (!inner) return;
    inner.textContent = '';
    var brand = el('span', 'brand');
    brand.appendChild(document.createTextNode('BBs'));
    brand.appendChild(el('span', null, 'Solutions'));
    inner.appendChild(brand);
    NAV.forEach(function (item) {
      var a = el('a', 'navlink' + (meta.navActief === item.id ? ' actief' : ''), item.label);
      a.href = item.href;
      inner.appendChild(a);
    });
  }

  function renderHero(hero, main) {
    var s = el('section', 'hero');
    s.appendChild(el('h1', null, hero.h1));
    s.appendChild(el('p', null, hero.tekst));
    var regel = el('div', 'badgeregel');
    (hero.badges || []).forEach(function (b) {
      regel.appendChild(el('span', 'badge' + (b.kleur ? ' ' + b.kleur : ''), b.tekst));
    });
    s.appendChild(regel);
    main.appendChild(s);
  }

  function renderBlok(blok) {
    if (blok.type === 'paragraaf') return el('p', null, blok.tekst);
    if (blok.type === 'punten') {
      var punten = el('div', 'punten');
      (blok.items || []).forEach(function (p) {
        punten.appendChild(el('div', 'punt' + (p.kleur ? ' ' + p.kleur : ''), p.tekst));
      });
      return punten;
    }
    if (blok.type === 'lijst') {
      var ul = el('ul');
      (blok.items || []).forEach(function (item) { ul.appendChild(el('li', null, item)); });
      return ul;
    }
    if (blok.type === 'grid') return renderGrid(blok);
    if (blok.type === 'tabel') return renderTabel(blok);
    return el('p', null, blok.tekst || '');
  }

  function renderGrid(g) {
    var grid = el('div', 'grid grid-' + (g.aantal || 3));
    (g.kaarten || []).forEach(function (k) {
      var kaart = el('div', 'kaart');
      kaart.appendChild(el('h4', null, k.titel));
      if (k.tekst) kaart.appendChild(el('p', null, k.tekst));
      if (k.prijs) kaart.appendChild(el('span', 'prijs', k.prijs));
      if (k.lijst) {
        var ul = el('ul');
        k.lijst.forEach(function (item) { ul.appendChild(el('li', null, item)); });
        kaart.appendChild(ul);
      }
      grid.appendChild(kaart);
    });
    return grid;
  }

  function renderTabel(t) {
    var table = el('table');
    var thead = el('thead');
    var hr = el('tr');
    (t.kopregel || []).forEach(function (k) { hr.appendChild(el('th', null, k)); });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = el('tbody');
    (t.rijen || []).forEach(function (rij) {
      var tr = el('tr');
      rij.forEach(function (cel) { tr.appendChild(el('td', null, cel)); });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    return table;
  }

  function renderSwipe(items, main) {
    var wrap = el('div', 'swipe-wrap');
    wrap.setAttribute('data-swipe', '');
    var spoor = el('div', 'swipe-spoor');
    items.forEach(function (item) {
      var art = el('article', 'subpagina');
      if (item.nr) art.appendChild(el('span', 'subnr', item.nr));
      art.appendChild(el('h3', null, item.titel));
      (item.blokken || []).forEach(function (b) { art.appendChild(renderBlok(b)); });
      spoor.appendChild(art);
    });
    wrap.appendChild(spoor);
    var ui = el('div', 'swipe-ui');
    var prev = el('button', 'knop secundair', '← Vorige');
    prev.type = 'button';
    prev.setAttribute('data-prev', '');
    var teller = el('span', 'teller', '1 / ' + items.length);
    var next = el('button', 'knop', 'Volgende →');
    next.type = 'button';
    next.setAttribute('data-next', '');
    ui.appendChild(prev);
    ui.appendChild(teller);
    ui.appendChild(next);
    wrap.appendChild(ui);
    main.appendChild(wrap);
  }

  function renderSecties(secties, main) {
    secties.forEach(function (sectie) {
      if (sectie.type === 'demo') {
        var s = el('section', 'demo-sectie');
        s.id = sectie.id || 'demo';
        s.setAttribute('data-demo', sectie.demo || '');
        main.appendChild(s);
        return;
      }
      if (sectie.titel) main.appendChild(el('h2', null, sectie.titel));
      if (sectie.type === 'grid') main.appendChild(renderGrid(sectie));
      else if (sectie.type === 'tabel') main.appendChild(renderTabel(sectie));
    });
  }

  function renderCta(cta, main) {
    var s = el('section', 'cta');
    s.appendChild(el('h2', null, cta.h2));
    s.appendChild(el('p', 'muted', cta.tekst));
    var a = el('a', 'knop', cta.knopLabel);
    a.href = cta.knopLink;
    s.appendChild(a);
    main.appendChild(s);
  }

  var pagina = document.body.getAttribute('data-pagina') || 'index';
  fetch('data/' + pagina + '.json')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      if (data.meta) {
        if (data.meta.titel) document.title = data.meta.titel;
        var md = document.querySelector('meta[name="description"]');
        if (md && data.meta.description) md.setAttribute('content', data.meta.description);
        renderNav(data.meta);
      }
      var main = document.getElementById('main') || document.querySelector('main');
      main.textContent = '';
      if (data.hero) renderHero(data.hero, main);
      if (data.swipe) renderSwipe(data.swipe, main);
      if (data.secties) renderSecties(data.secties, main);
      if (data.cta) renderCta(data.cta, main);
      var footer = document.getElementById('footer') || document.querySelector('footer');
      footer.textContent = '';
      if (data.footer) footer.appendChild(el('p', null, data.footer.tekst));
      document.dispatchEvent(new CustomEvent('shell:gereed', { detail: data }));
      document.dispatchEvent(new Event('DOMContentLoaded'));
    })
    .catch(function (err) {
      var main = document.getElementById('main') || document.querySelector('main');
      main.appendChild(el('p', 'muted', 'De pagina kon niet geladen worden: ' + err.message));
    });
})();
