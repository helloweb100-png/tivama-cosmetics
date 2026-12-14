/* ==========================================================================
   Tivama Cosmetic's · Tienda en línea con pedido por WhatsApp
   JavaScript puro, sin librerías. Lee el catálogo de catalogo.js.
   Vistas (ruta con #): inicio · tienda · categoria · marca · marcas · producto
                        · sucursales · mayoreo · ayuda
   ========================================================================== */
(function () {
  'use strict';

  var D = window.TIVAMA;
  if (!D) { return; }

  /* ------------------------------ utilidades ------------------------------ */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var norm = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var money = function (n) {
    return '$' + Number(n).toLocaleString('es-MX', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  };
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };
  var icon = function (id, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var waUrl = function (num, text) { return 'https://wa.me/' + num + '?text=' + encodeURIComponent(text); };

  /* ------------------------------ catálogo ------------------------------ */
  var catById = {}, marcaById = {}, prodById = {}, sucById = {};
  D.categorias.forEach(function (c) { catById[c.id] = c; });
  D.marcas.forEach(function (m) { marcaById[m.id] = m; });
  D.sucursales.forEach(function (s) { sucById[s.id] = s; });
  var PRODS = D.productos.filter(function (p) { return !p.oculto && marcaById[p.marca] && catById[p.cat]; });
  PRODS.forEach(function (p) { prodById[p.id] = p; });

  function countBy(fn) { return PRODS.filter(fn).length; }
  var MARCAS = D.marcas.filter(function (m) { return countBy(function (p) { return p.marca === m.id; }) > 0; });
  var CATS = D.categorias.filter(function (c) { return countBy(function (p) { return p.cat === c.id; }) > 0; });
  var HAS_PRICES = PRODS.some(function (p) { return p.precio != null; });
  var DEF_SUC = D.sucursales[0];

  /* ------------------------------ dibujos de ejemplo (sin foto) ------------------------------ */
  function hex2rgb(h) {
    h = String(h).replace('#', '');
    if (h.length === 3) { h = h.split('').map(function (c) { return c + c; }).join(''); }
    var n = parseInt(h, 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function mix(h, t, a) {
    var c = hex2rgb(h), d = hex2rgb(t);
    return 'rgb(' + c.map(function (v, i) { return Math.round(v + (d[i] - v) * a); }).join(',') + ')';
  }
  function artSvg(tipo, tono, label) {
    var c = tono || '#C9317F', dk = mix(c, '#000000', 0.35), lt = mix(c, '#ffffff', 0.55);
    var ink = '#2A1F1A', gold = '#D9A441';
    var lbl = function (x, y, w, h) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="#fff" opacity=".93"/>' +
        '<rect x="' + (x + 5) + '" y="' + (y + 8) + '" width="' + (w - 10) + '" height="3" fill="' + ink + '" opacity=".7"/>' +
        '<rect x="' + (x + 5) + '" y="' + (y + 15) + '" width="' + (w - 18) + '" height="2.5" fill="' + ink + '" opacity=".3"/>';
    };
    var g = '';
    switch (tipo) {
      case 'labial':
        g = '<rect x="78" y="112" width="44" height="54" rx="3" fill="' + ink + '"/><rect x="78" y="104" width="44" height="10" fill="' + gold + '"/>' +
          '<path d="M86 104V80l28-26v50z" fill="' + c + '"/><path d="M86 80l28-26v14L86 94z" fill="#fff" opacity=".22"/>';
        break;
      case 'paleta': {
        g = '<rect x="38" y="58" width="124" height="88" rx="4" fill="' + ink + '"/>';
        var cols = [c, lt, dk, mix(c, gold, 0.5), mix(c, '#ffffff', 0.25), mix(c, '#000000', 0.15)];
        for (var j = 0; j < 2; j++) { for (var i = 0; i < 3; i++) {
          g += '<rect x="' + (46 + i * 39) + '" y="' + (66 + j * 40) + '" width="32" height="32" rx="3" fill="' + cols[j * 3 + i] + '"/>';
        } }
        break;
      }
      case 'base':
        g = '<rect x="97" y="54" width="6" height="22" fill="' + ink + '"/><path d="M97 54h16v5H97z" fill="' + ink + '"/><rect x="92" y="74" width="16" height="14" fill="' + ink + '"/>' +
          '<rect x="74" y="88" width="52" height="80" rx="7" fill="' + c + '"/><rect x="79" y="94" width="5" height="68" rx="2.5" fill="#fff" opacity=".28"/>' + lbl(84, 108, 34, 32);
        break;
      case 'delineador':
        g = '<g transform="rotate(-35 100 100)"><rect x="34" y="93" width="104" height="14" rx="2" fill="' + c + '"/><rect x="34" y="93" width="10" height="14" fill="' + dk + '"/>' +
          '<rect x="138" y="93" width="14" height="14" fill="' + gold + '"/><path d="M152 93l26 7-26 7z" fill="#E8D3B4"/><path d="M170 98l8 2-8 2z" fill="' + ink + '"/></g>';
        break;
      case 'rubor':
        g = '<circle cx="100" cy="106" r="56" fill="#F3EBE4" stroke="#D8CCC2" stroke-width="2"/><circle cx="100" cy="106" r="42" fill="' + c + '"/>' +
          '<circle cx="100" cy="106" r="42" fill="none" stroke="' + dk + '" stroke-opacity=".25" stroke-width="2"/>' +
          '<path d="M72 94a32 32 0 0 1 28-18" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>';
        break;
      case 'rimel':
        g = '<rect x="90" y="46" width="20" height="60" rx="4" fill="' + c + '"/><rect x="86" y="104" width="28" height="8" fill="' + gold + '"/>' +
          '<rect x="84" y="112" width="32" height="56" rx="5" fill="' + ink + '"/><rect x="90" y="126" width="20" height="3" fill="' + gold + '"/>';
        break;
      case 'shampoo':
        g = '<rect x="90" y="46" width="20" height="24" rx="3" fill="' + ink + '"/>' +
          '<path d="M90 70h20l14 16v70a10 10 0 0 1-10 10H86a10 10 0 0 1-10-10V86z" fill="' + c + '"/>' +
          '<rect x="81" y="92" width="5" height="64" rx="2.5" fill="#fff" opacity=".26"/>' + lbl(84, 100, 34, 42);
        break;
      case 'mascarilla':
        g = '<rect x="56" y="84" width="88" height="22" rx="4" fill="' + ink + '"/><rect x="60" y="104" width="80" height="62" rx="7" fill="' + c + '"/>' + lbl(72, 116, 56, 38);
        break;
      case 'aceite':
        g = '<rect x="94" y="38" width="12" height="34" rx="6" fill="' + ink + '"/><rect x="86" y="70" width="28" height="9" rx="2" fill="' + gold + '"/>' +
          '<rect x="90" y="79" width="20" height="12" fill="' + dk + '"/><rect x="70" y="90" width="60" height="78" rx="9" fill="' + c + '" opacity=".95"/>' + lbl(80, 108, 40, 36);
        break;
      default:
        g = '<rect x="70" y="70" width="60" height="96" rx="8" fill="' + c + '"/>' + lbl(80, 96, 40, 40);
    }
    return '<svg class="art" viewBox="0 0 200 200" role="img" aria-label="' + esc(label || '') + '" focusable="false">' +
      '<ellipse cx="100" cy="172" rx="46" ry="6" fill="#000" opacity=".08"/>' + g + '</svg>';
  }
  function prodTone(p) { return p.tono || marcaById[p.marca].color; }
  function media(p) {
    if (p.img) {
      return '<img class="pm-img" data-pid="' + esc(p.id) + '" src="' + esc(p.img) + '" alt="' + esc(p.nombre + ' ' + marcaById[p.marca].nombre) + '" loading="lazy" decoding="async" width="600" height="600">';
    }
    return artSvg(p.tipo, prodTone(p), p.nombre + ' (imagen de ejemplo)');
  }
  /* Si una foto no carga (ruta mal escrita), se muestra el dibujo de ejemplo en su lugar. */
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.classList.contains('pm-img')) {
      var p = prodById[t.getAttribute('data-pid')];
      if (p) { var w = document.createElement('span'); w.innerHTML = artSvg(p.tipo, prodTone(p), p.nombre); t.replaceWith(w.firstChild); }
    }
  }, true);

  /* ------------------------------ precios y carrito ------------------------------ */
  var KEY = 'tivama-carrito-v1';
  var st = { items: [], tipo: 'publico', suc: DEF_SUC.id, nombre: '', notas: '' };

  function load() {
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!r) { return; }
      st.items = (r.items || []).filter(function (i) { return prodById[i.id] && i.qty > 0; })
        .map(function (i) { return { id: i.id, qty: Math.min(99, Math.max(1, parseInt(i.qty, 10) || 1)) }; });
      if (r.tipo === 'mayoreo') { st.tipo = 'mayoreo'; }
      if (sucById[r.suc]) { st.suc = r.suc; }
      st.nombre = String(r.nombre || '').slice(0, 60);
      st.notas = String(r.notas || '').slice(0, 300);
    } catch (e) { /* sin almacenamiento: el carrito vive solo en esta visita */ }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* nada */ } }

  function unit(p, qty) {
    if (st.tipo === 'mayoreo' && p.mayoreo && qty >= p.mayoreo.min) { return p.mayoreo.precio; }
    return p.precio;
  }
  function totals() {
    var sum = 0, priced = 0, unpriced = 0, n = 0;
    st.items.forEach(function (i) {
      var p = prodById[i.id], u = unit(p, i.qty);
      n += i.qty;
      if (u == null) { unpriced++; } else { priced++; sum += u * i.qty; }
    });
    return { sum: sum, priced: priced, unpriced: unpriced, n: n };
  }
  function qtyOf(id) { var f = st.items.filter(function (i) { return i.id === id; })[0]; return f ? f.qty : 0; }

  function addToCart(id, qty) {
    var p = prodById[id]; if (!p) { return; }
    var f = st.items.filter(function (i) { return i.id === id; })[0];
    if (f) { f.qty = Math.min(99, f.qty + qty); } else { st.items.push({ id: id, qty: Math.min(99, qty) }); }
    save(); updateBadge(); if (isCartOpen()) { renderCart(); }
    toast('<b>' + esc(p.nombre) + '</b> · ' + esc(marcaById[p.marca].nombre) + ' agregado al carrito');
  }
  function setQty(id, qty) {
    st.items = st.items.map(function (i) { return i.id === id ? { id: id, qty: qty } : i; })
      .filter(function (i) { return i.qty > 0; }).map(function (i) { return { id: i.id, qty: Math.min(99, i.qty) }; });
    save(); updateBadge(); renderCart();
  }

  function message() {
    var s = sucById[st.suc], t = totals();
    var L = ['Hola Tivama Cosmetics, quiero hacer este pedido:', ''];
    st.items.forEach(function (i, k) {
      var p = prodById[i.id], u = unit(p, i.qty);
      L.push((k + 1) + '. ' + p.nombre + ' (' + marcaById[p.marca].nombre + ') x' + i.qty +
        (u != null ? ' - ' + money(u) + ' c/u = ' + money(u * i.qty) : ' - precio por confirmar'));
    });
    L.push('');
    if (t.priced) { L.push('Total estimado: ' + money(t.sum) + (t.unpriced ? ' (+ ' + plural(t.unpriced, 'producto', 'productos') + ' por confirmar)' : '')); }
    else { L.push('Precios por confirmar.'); }
    L.push('Tipo de compra: ' + (st.tipo === 'mayoreo' ? 'Mayoreo' : 'Público'));
    L.push('Sucursal: ' + s.nombre);
    if (st.nombre) { L.push('Nombre: ' + st.nombre); }
    if (st.notas) { L.push('Notas: ' + st.notas); }
    L.push('', '¿Me confirman disponibilidad? Gracias.');
    return L.join('\n');
  }

  /* ------------------------------ carrito: panel lateral ------------------------------ */
  var cartEl = $('#cart'), cartBody = $('#cartBody'), cartFoot = $('#cartFoot'), overlay = $('#overlay');
  var cartBtn = $('#cartBtn'), cartN = $('#cartN'), mbar = $('#mbar'), mbarN = $('#mbarN');
  var lastFocus = null;
  function isCartOpen() { return cartEl.classList.contains('is-open'); }

  function updateBadge() {
    var n = totals().n;
    cartN.textContent = n > 99 ? '99+' : n; cartN.hidden = n === 0;
    cartBtn.setAttribute('aria-label', n ? 'Abrir carrito, ' + plural(n, 'producto', 'productos') : 'Abrir carrito');
    mbarN.textContent = plural(n, 'producto', 'productos');
    var show = n > 0 && !isCartOpen();
    mbar.hidden = !show; document.body.classList.toggle('has-mbar', show);
  }

  function renderCart(focusSel) {
    var t = totals();
    if (!st.items.length) {
      cartBody.innerHTML = '<div class="cart__empty">' + icon('bag', 'ic--xl') + '<h3>Tu carrito está vacío</h3>' +
        '<p>Agrega productos y envía tu pedido por WhatsApp a la sucursal que prefieras.</p>' +
        '<button class="btn btn--primary" type="button" data-go-shop>Seguir comprando</button></div>';
      cartFoot.innerHTML = '';
      return;
    }
    var rows = st.items.map(function (i) {
      var p = prodById[i.id], m = marcaById[p.marca], u = unit(p, i.qty);
      var price = u != null
        ? '<span class="line__price">' + money(u) + ' c/u</span>'
        : '<span class="line__price line__price--ask">Precio por confirmar</span>';
      var mayo = (st.tipo === 'mayoreo' && p.mayoreo && i.qty < p.mayoreo.min)
        ? '<span class="line__hint">Mayoreo desde ' + p.mayoreo.min + ' pzas</span>' : '';
      return '<li class="line">' +
        '<a class="line__img" href="#/producto/' + esc(p.id) + '" data-close-cart>' + media(p) + '</a>' +
        '<div class="line__main">' +
          '<a class="line__brand" href="#/marca/' + esc(m.id) + '" data-close-cart>' + esc(m.nombre) + '</a>' +
          '<a class="line__name" href="#/producto/' + esc(p.id) + '" data-close-cart>' + esc(p.nombre) + '</a>' +
          price + mayo +
          '<div class="line__row">' +
            '<div class="qty" role="group" aria-label="Cantidad de ' + esc(p.nombre) + '">' +
              '<button type="button" data-qty="' + esc(p.id) + '" data-d="-1" aria-label="Quitar una pieza">' + icon('minus') + '</button>' +
              '<span aria-live="polite">' + i.qty + '</span>' +
              '<button type="button" data-qty="' + esc(p.id) + '" data-d="1" aria-label="Agregar una pieza">' + icon('plus') + '</button>' +
            '</div>' +
            '<button class="link-btn" type="button" data-remove="' + esc(p.id) + '">' + icon('trash') + ' Quitar</button>' +
          '</div>' +
        '</div>' +
        (u != null ? '<strong class="line__total">' + money(u * i.qty) + '</strong>' : '') +
      '</li>';
    }).join('');

    var sucOpts = D.sucursales.map(function (s) {
      return '<option value="' + esc(s.id) + '"' + (s.id === st.suc ? ' selected' : '') + '>' + esc(s.nombre) + '</option>';
    }).join('');

    cartBody.innerHTML = '<ul class="lines">' + rows + '</ul>' +
      '<fieldset class="opt"><legend>Tipo de compra</legend>' +
        '<label class="seg"><input type="radio" name="tipo" value="publico"' + (st.tipo === 'publico' ? ' checked' : '') + '><span>Público</span></label>' +
        '<label class="seg"><input type="radio" name="tipo" value="mayoreo"' + (st.tipo === 'mayoreo' ? ' checked' : '') + '><span>Mayoreo</span></label>' +
      '</fieldset>' +
      '<div class="field"><label for="cSuc">Enviar el pedido a</label><select id="cSuc">' + sucOpts + '</select></div>' +
      '<div class="field"><label for="cNombre">Tu nombre <small>(opcional)</small></label><input id="cNombre" type="text" maxlength="60" autocomplete="name" value="' + esc(st.nombre) + '"></div>' +
      '<div class="field"><label for="cNotas">Notas <small>(opcional)</small></label><textarea id="cNotas" rows="2" maxlength="300" placeholder="Tonos, colores, dudas…">' + esc(st.notas) + '</textarea></div>';

    var notes = '';
    if (t.unpriced) { notes += '<p class="cart__note">' + plural(t.unpriced, 'producto', 'productos') + ' sin precio publicado: te lo confirmamos por WhatsApp.</p>'; }
    if (st.tipo === 'mayoreo') { notes += '<p class="cart__note">El precio de mayoreo se confirma por WhatsApp.</p>'; }
    cartFoot.innerHTML =
      '<div class="sum"><span>' + (t.priced ? (t.unpriced ? 'Subtotal con precio' : 'Total estimado') : 'Total') + '</span><strong>' + (t.priced ? money(t.sum) : 'Por confirmar') + '</strong></div>' + notes +
      '<a class="btn btn--wa btn--block btn--lg" id="sendWa" href="' + esc(waUrl(sucById[st.suc].wa, message())) + '" target="_blank" rel="noopener">' + icon('wa', 'ic--fill') + ' Enviar pedido por WhatsApp</a>' +
      '<button class="link-btn link-btn--center" type="button" data-clear>Vaciar carrito</button>';
    if (focusSel) { var f = $(focusSel, cartEl); if (f) { f.focus(); } }
  }
  function refreshSend() { var a = $('#sendWa'); if (a) { a.href = waUrl(sucById[st.suc].wa, message()); } }

  function openCart() {
    if (isCartOpen()) { return; }
    lastFocus = document.activeElement;
    closeMenu(true);
    toastEl.hidden = true; toastEl.classList.remove('is-on');
    renderCart();
    cartEl.classList.add('is-open'); cartEl.setAttribute('aria-hidden', 'false');
    overlay.hidden = false; requestAnimationFrame(function () { overlay.classList.add('is-on'); });
    document.body.classList.add('lock'); cartBtn.setAttribute('aria-expanded', 'true');
    updateBadge();
    setTimeout(function () { var c = $('[data-close-cart]', cartEl); if (c) { c.focus(); } }, 30);
  }
  function closeCart(noFocus) {
    if (!isCartOpen()) { return; }
    cartEl.classList.remove('is-open'); cartEl.setAttribute('aria-hidden', 'true');
    overlay.classList.remove('is-on'); setTimeout(function () { if (!isCartOpen() && !menuOpen()) { overlay.hidden = true; } }, 250);
    if (!menuOpen()) { document.body.classList.remove('lock'); }
    cartBtn.setAttribute('aria-expanded', 'false');
    updateBadge();
    if (!noFocus && lastFocus && document.contains(lastFocus)) { lastFocus.focus(); }
  }

  /* ------------------------------ aviso (toast) ------------------------------ */
  var toastEl = $('#toast'), toastT = null;
  function toast(html) {
    toastEl.innerHTML = icon('check') + '<span>' + html + '</span><button type="button" data-open-cart>Ver carrito</button>';
    toastEl.hidden = false; toastEl.classList.remove('is-on'); void toastEl.offsetWidth; toastEl.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); setTimeout(function () { toastEl.hidden = true; }, 250); }, 3800);
  }

  /* ------------------------------ menú: armado ------------------------------ */
  var GROUPS = []; // [{id,nombre,cats:[]}] y categorías sueltas
  (function () {
    var seen = {};
    CATS.forEach(function (c) {
      if (c.grupo) {
        if (!seen[c.grupo]) { seen[c.grupo] = { id: c.grupo, nombre: c.grupo.charAt(0).toUpperCase() + c.grupo.slice(1), cats: [] }; GROUPS.push(seen[c.grupo]); }
        seen[c.grupo].cats.push(c);
      } else { GROUPS.push({ id: c.id, nombre: c.nombre, cats: [], solo: true }); }
    });
  })();

  function navItems() {
    var items = [{ t: 'Inicio', h: '#/' }];
    GROUPS.forEach(function (g) {
      if (g.solo) { items.push({ t: g.nombre, h: '#/categoria/' + g.id }); return; }
      var subs = [{ t: 'Todo ' + g.nombre.toLowerCase(), h: '#/categoria/' + g.id }].concat(g.cats.map(function (c) { return { t: c.nombre, h: '#/categoria/' + c.id }; }));
      items.push({ t: g.nombre, h: '#/categoria/' + g.id, subs: subs });
    });
    items.push({ t: 'Marcas', h: '#/marcas', subs: MARCAS.map(function (m) { return { t: m.nombre, h: '#/marca/' + m.id }; }).concat([{ t: 'Ver todas las marcas', h: '#/marcas', all: true }]) });
    items.push({ t: 'Mayoreo', h: '#/mayoreo' });
    items.push({ t: 'Sucursales', h: '#/sucursales' });
    return items;
  }
  function buildNav() {
    var items = navItems();
    $('#nav').innerHTML = items.map(function (it) {
      if (!it.subs) { return '<li><a href="' + it.h + '">' + esc(it.t) + '</a></li>'; }
      return '<li class="has-sub"><a href="' + it.h + '">' + esc(it.t) + icon('down', 'ic--sm') + '</a><ul class="sub">' +
        it.subs.map(function (s) { return '<li><a href="' + s.h + '"' + (s.all ? ' class="sub__all"' : '') + '>' + esc(s.t) + '</a></li>'; }).join('') + '</ul></li>';
    }).join('');
    $('#mnavBody').innerHTML =
      '<form class="msearch" id="mSearch" role="search"><label class="sr" for="mq">Buscar</label><input id="mq" type="search" placeholder="Buscar productos o marcas" enterkeyhint="search"><button type="submit" aria-label="Buscar">' + icon('search') + '</button></form>' +
      '<ul class="mlist">' + items.map(function (it) {
        if (!it.subs) { return '<li><a href="' + it.h + '">' + esc(it.t) + '</a></li>'; }
        return '<li><details><summary>' + esc(it.t) + icon('down', 'ic--sm') + '</summary><ul>' +
          it.subs.map(function (s) { return '<li><a href="' + s.h + '">' + esc(s.t) + '</a></li>'; }).join('') + '</ul></details></li>';
      }).join('') + '</ul>' +
      '<div class="mnav__wa">' + D.sucursales.map(function (s) {
        return '<a class="btn btn--wa btn--block" href="' + esc(waUrl(s.wa, 'Hola Tivama Cosmetics, quiero información.')) + '" target="_blank" rel="noopener">' + icon('wa', 'ic--fill') + ' WhatsApp · ' + esc(s.nombre) + '</a>';
      }).join('') + '</div>';
    $('#mSearch').addEventListener('submit', function (e) { e.preventDefault(); var v = $('#mq').value.trim(); closeMenu(); location.hash = v ? '#/tienda?q=' + encodeURIComponent(v) : '#/tienda'; });

    $('#ftrCats').innerHTML = '<li><a href="#/tienda">Todos los productos</a></li>' + CATS.map(function (c) { return '<li><a href="#/categoria/' + c.id + '">' + esc(c.nombre) + '</a></li>'; }).join('');
    $('#ftrBrands').innerHTML = MARCAS.map(function (m) { return '<li><a href="#/marca/' + m.id + '">' + esc(m.nombre) + '</a></li>'; }).join('') + '<li><a href="#/marcas">Todas las marcas</a></li>';
    $('#ftrSuc').innerHTML = D.sucursales.map(function (s) {
      return '<li><strong>' + esc(s.nombre) + '</strong><span>' + esc(s.tel) + '</span><a href="' + esc(waUrl(s.wa, 'Hola Tivama Cosmetics, quiero información.')) + '" target="_blank" rel="noopener">' + icon('wa', 'ic--fill ic--sm') + ' Escribir por WhatsApp</a></li>';
    }).join('');
    $('#year').textContent = new Date().getFullYear();
  }

  var mnav = $('#mnav'), burger = $('#burger');
  function menuOpen() { return mnav.classList.contains('is-open'); }
  function openMenu() {
    lastFocus = document.activeElement;
    mnav.classList.add('is-open'); mnav.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true');
    overlay.hidden = false; requestAnimationFrame(function () { overlay.classList.add('is-on'); }); document.body.classList.add('lock');
    setTimeout(function () { var f = $('#mq'); if (f) { f.focus(); } }, 30);
  }
  function closeMenu(keepOverlay) {
    if (!menuOpen()) { return; }
    mnav.classList.remove('is-open'); mnav.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false');
    if (!keepOverlay && !isCartOpen()) { overlay.classList.remove('is-on'); setTimeout(function () { if (!menuOpen() && !isCartOpen()) { overlay.hidden = true; } }, 250); document.body.classList.remove('lock'); }
  }

  /* ------------------------------ buscador con sugerencias ------------------------------ */
  var searchForm = $('#searchForm'), qIn = $('#q'), sug = $('#suggest');
  function searchProds(q) {
    var terms = norm(q).split(/\s+/).filter(Boolean);
    if (!terms.length) { return PRODS.slice(); }
    return PRODS.filter(function (p) {
      var hay = norm(p.nombre + ' ' + marcaById[p.marca].nombre + ' ' + catById[p.cat].nombre + ' ' + p.cat);
      return terms.every(function (t) { return hay.indexOf(t) > -1; });
    });
  }
  function closeSug() { sug.hidden = true; qIn.setAttribute('aria-expanded', 'false'); }
  function showSug() {
    var v = qIn.value.trim();
    if (v.length < 2) { closeSug(); return; }
    var terms = norm(v);
    var bs = MARCAS.filter(function (m) { return norm(m.nombre).indexOf(terms) > -1; }).slice(0, 3);
    var ps = searchProds(v).slice(0, 5);
    var html = bs.map(function (m) { return '<a role="option" href="#/marca/' + m.id + '"><span class="sug__k">Marca</span>' + esc(m.nombre) + '</a>'; }).join('') +
      ps.map(function (p) { return '<a role="option" href="#/producto/' + esc(p.id) + '"><span class="sug__k">' + esc(marcaById[p.marca].nombre) + '</span>' + esc(p.nombre) + '</a>'; }).join('');
    if (!html) { html = '<p class="sug__none">Sin resultados para «' + esc(v) + '». Escríbenos y lo buscamos.</p>'; }
    else { html += '<a class="sug__all" href="#/tienda?q=' + encodeURIComponent(v) + '">Ver todos los resultados</a>'; }
    sug.innerHTML = html; sug.hidden = false; qIn.setAttribute('aria-expanded', 'true');
  }
  qIn.addEventListener('input', showSug);
  qIn.addEventListener('focus', showSug);
  qIn.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { var a = $('a', sug); if (a) { e.preventDefault(); a.focus(); } }
    if (e.key === 'Escape') { closeSug(); }
  });
  sug.addEventListener('keydown', function (e) {
    var links = $$('a', sug), i = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); (links[i + 1] || links[0]).focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0) { qIn.focus(); } else { links[i - 1].focus(); } }
    if (e.key === 'Escape') { closeSug(); qIn.focus(); }
  });
  sug.addEventListener('click', function () { closeSug(); });
  searchForm.addEventListener('submit', function (e) {
    e.preventDefault(); var v = qIn.value.trim(); closeSug();
    location.hash = v ? '#/tienda?q=' + encodeURIComponent(v) : '#/tienda';
  });
  document.addEventListener('click', function (e) { if (!searchForm.contains(e.target)) { closeSug(); } });

  /* ------------------------------ horario: «abierto ahora» ------------------------------ */
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function hora(n) { return ((n % 12) || 12) + ':00 ' + (n < 12 ? 'a. m.' : 'p. m.'); }
  function openState(s) {
    var now;
    try { now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Merida' })); } catch (e) { now = new Date(); }
    var d = now.getDay(), h = now.getHours() + now.getMinutes() / 60, t = s.horario[d];
    if (!t) { return null; } // día sin horario confirmado (domingo): no se afirma nada
    if (h >= t[0] && h < t[1]) { return { open: true, txt: 'Abierto ahora · cierra ' + hora(t[1]) }; }
    if (h < t[0]) { return { open: false, txt: 'Cerrado · abre hoy ' + hora(t[0]) }; }
    for (var k = 1; k <= 7; k++) {
      var nd = (d + k) % 7, nt = s.horario[nd];
      if (nt) { return { open: false, txt: 'Cerrado · abre ' + (k === 1 ? 'mañana' : 'el ' + DIAS[nd]) + ' ' + hora(nt[0]) }; }
    }
    return null;
  }

  /* ------------------------------ piezas de interfaz ------------------------------ */
  function demoNote() {
    return D.demo ? '<div class="demo"><div class="wrap"><p><b>Vista previa del catálogo:</b> los productos que ves son de ejemplo y se reemplazan por los reales, con foto y precio.</p></div></div>' : '';
  }
  function badge(p) {
    var t = p.etiqueta || (D.demo ? 'Ejemplo' : '');
    return t ? '<span class="tag' + (p.etiqueta ? '' : ' tag--demo') + '">' + esc(t) + '</span>' : '';
  }
  function priceHtml(p) {
    var h = p.precio != null ? '<span class="price">' + money(p.precio) + '</span>' : '<span class="price price--ask">Consultar precio</span>';
    if (p.mayoreo) { h += '<span class="price-w">Mayoreo desde ' + p.mayoreo.min + ' pzas: <b>' + money(p.mayoreo.precio) + '</b> c/u</span>'; }
    return h;
  }
  function card(p) {
    var m = marcaById[p.marca];
    return '<article class="card">' +
      '<a class="card__media" href="#/producto/' + esc(p.id) + '" tabindex="-1" aria-hidden="true">' + media(p) + badge(p) + '</a>' +
      '<div class="card__body">' +
        '<a class="card__brand" href="#/marca/' + esc(m.id) + '">' + esc(m.nombre) + '</a>' +
        '<h3 class="card__name"><a href="#/producto/' + esc(p.id) + '">' + esc(p.nombre) + '</a></h3>' +
        '<div class="card__price">' + priceHtml(p) + '</div>' +
        '<button class="btn btn--primary btn--block" type="button" data-add="' + esc(p.id) + '">Agregar al carrito</button>' +
      '</div></article>';
  }
  function shead(title, href, linkTxt) {
    return '<div class="shead"><h2>' + title + '</h2>' + (href ? '<a class="shead__a" href="' + href + '">' + (linkTxt || 'Ver todo') + icon('right', 'ic--sm') + '</a>' : '') + '</div>';
  }
  function catTile(c) {
    var n = countBy(function (p) { return p.cat === c.id; });
    return '<a class="tile" href="#/categoria/' + c.id + '" style="--tint:' + esc(c.tono) + '"><span class="tile__art">' + artSvg(c.tipo, c.tono, '') + '</span>' +
      '<span class="tile__t">' + esc(c.nombre) + '</span><span class="tile__n">' + plural(n, 'producto', 'productos') + '</span></a>';
  }
  function brandMark(m) {
    return m.logo ? '<img src="' + esc(m.logo) + '" alt="' + esc(m.nombre) + '" loading="lazy" decoding="async">' : '<span class="bmark" style="--b:' + esc(m.color) + '">' + esc(m.nombre) + '</span>';
  }
  function brandTile(m) {
    var n = countBy(function (p) { return p.marca === m.id; });
    return '<a class="btile" href="#/marca/' + m.id + '">' + brandMark(m) + '<span class="btile__n">' + plural(n, 'producto', 'productos') + '</span></a>';
  }
  function waBranchBtn(s, label, cls, msg) {
    return '<a class="btn ' + (cls || 'btn--wa') + '" href="' + esc(waUrl(s.wa, msg || 'Hola Tivama Cosmetics, quiero información.')) + '" target="_blank" rel="noopener">' + icon('wa', 'ic--fill') + ' ' + esc(label) + '</a>';
  }
  function branchCard(s, detailed) {
    var os = openState(s);
    var hrs = s.horarioTxt.map(function (r) { return '<li><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></li>'; }).join('');
    var map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Tivama Cosmetics ' + s.dir);
    return '<article class="branch">' +
      '<div class="branch__top"><h3>' + esc(s.nombre) + '</h3>' + (os ? '<span class="open ' + (os.open ? 'open--on' : 'open--off') + '">' + esc(os.txt) + '</span>' : '') + '</div>' +
      '<p class="branch__row">' + icon('pin') + '<span>' + esc(s.dir) + '</span></p>' +
      '<div class="branch__row">' + icon('clock') + '<ul class="hours">' + hrs + '</ul></div>' +
      '<p class="branch__row">' + icon('phone') + '<a href="tel:+' + esc(s.wa) + '">' + esc(s.tel) + '</a></p>' +
      '<div class="branch__act">' + waBranchBtn(s, 'Escribir por WhatsApp', 'btn--wa') +
      '<a class="btn btn--ghost" href="' + esc(map) + '" target="_blank" rel="noopener">' + icon('pin') + ' Cómo llegar</a></div>' +
      (detailed ? '' : '') + '</article>';
  }

  /* ------------------------------ vistas ------------------------------ */
  var view = $('#view'), cleanup = null;

  function home() {
    var dest = PRODS.filter(function (p) { return p.destacado; }).slice(0, 5);
    var shelves = MARCAS.map(function (m) {
      var ps = PRODS.filter(function (p) { return p.marca === m.id; });
      return '<section class="block"><div class="wrap">' +
        shead(esc(m.nombre), '#/marca/' + m.id, 'Ver los ' + ps.length + ' productos') +
        '<div class="shelf">' + ps.slice(0, 5).map(card).join('') + '</div></div></section>';
    }).join('');
    var branchStrip = D.sucursales.map(function (s) { return branchCard(s); }).join('');

    view.innerHTML = demoNote() +
      '<section class="hero" aria-roledescription="carrusel" aria-label="Destacados"><div class="wrap">' +
        '<div class="hero__stage">' +
          '<div class="hero__slide is-active" id="hs0">' +
            '<div class="hero__txt">' +
              '<p class="hero__script">Porque nos encanta consentirles</p>' +
              '<h1>Tu tienda de cosméticos y cuidado capilar</h1>' +
              '<p class="hero__lead">Elige tus productos, arma tu carrito y envía tu pedido por WhatsApp. Precio de público y de mayoreo.</p>' +
              '<div class="hero__cta"><a class="btn btn--primary btn--lg" href="#/tienda">Ver productos</a><a class="btn btn--ghost btn--lg" href="#/mayoreo">Precios de mayoreo</a></div>' +
            '</div>' +
            '<div class="hero__vis"><img src="assets/img/001-whatsapp-image-20261211-175728.jpg" alt="Interior de una sucursal de Tivama Cosmetics con los exhibidores de maquillaje y cuidado capilar" width="702" height="939" fetchpriority="high"></div>' +
          '</div>' +
          '<div class="hero__slide" id="hs1">' +
            '<div class="hero__txt">' +
              '<p class="hero__script">Cerca de 25 marcas</p>' +
              '<h2>Entra a tu marca favorita y mira sus productos</h2>' +
              '<p class="hero__lead">Maquillaje y cuidado capilar organizados por marca, para encontrar lo que buscas más rápido.</p>' +
              '<div class="hero__cta"><a class="btn btn--primary btn--lg" href="#/marcas">Ver marcas</a><a class="btn btn--ghost btn--lg" href="#/ayuda">Cómo comprar</a></div>' +
            '</div>' +
            '<div class="hero__vis hero__vis--brands">' + MARCAS.slice(0, 4).map(function (m) { return '<a class="btile" href="#/marca/' + m.id + '" tabindex="-1">' + brandMark(m) + '</a>'; }).join('') + '</div>' +
          '</div>' +
          '<div class="hero__ctl">' +
            '<button type="button" class="hero__arrow" data-hero="-1" aria-label="Anterior">' + icon('left') + '</button>' +
            '<div class="hero__dots"><button type="button" class="hero__dot is-on" data-dot="0" aria-label="Ir a la diapositiva 1"></button><button type="button" class="hero__dot" data-dot="1" aria-label="Ir a la diapositiva 2"></button></div>' +
            '<button type="button" class="hero__arrow" data-hero="1" aria-label="Siguiente">' + icon('right') + '</button>' +
            '<button type="button" class="hero__pp" data-pp aria-label="Pausar carrusel">' + icon('minus') + '</button>' +
          '</div>' +
        '</div></div></section>' +

      '<section class="trust"><div class="wrap"><ul>' +
        '<li>' + icon('wa', 'ic--fill') + '<div><b>Pides por WhatsApp</b><span>Tu carrito llega ya armado al chat</span></div></li>' +
        '<li>' + icon('tag') + '<div><b>Público y mayoreo</b><span>Elige tu tipo de compra</span></div></li>' +
        '<li>' + icon('bag') + '<div><b>Cerca de 25 marcas</b><span>Maquillaje y cuidado capilar</span></div></li>' +
        '<li>' + icon('store') + '<div><b>2 sucursales en Mérida</b><span>Visítanos o escríbenos</span></div></li>' +
      '</ul></div></section>' +

      '<section class="block"><div class="wrap">' + shead('Compra por categoría', '#/tienda', 'Todos los productos') +
        '<div class="tiles">' + CATS.map(catTile).join('') + '</div></div></section>' +

      '<section class="block block--soft"><div class="wrap">' + shead('Compra por marca', '#/marcas', 'Todas las marcas') +
        '<div class="btiles">' + MARCAS.map(brandTile).join('') + '</div></div></section>' +

      (dest.length ? '<section class="block"><div class="wrap">' + shead('Productos destacados', '#/tienda', 'Ver todo') + '<div class="shelf">' + dest.map(card).join('') + '</div></div></section>' : '') +

      shelves +

      '<section class="band"><div class="wrap band__in"><div><p class="band__k">Mayoreo</p><h2>¿Compras para revender?</h2><p>Manejamos precio de mayoreo. Arma tu pedido, elige «Mayoreo» en el carrito y te cotizamos por WhatsApp.</p></div>' +
        '<div class="band__act"><a class="btn btn--primary btn--lg" href="#/mayoreo">Cómo funciona</a></div></div></section>' +

      '<section class="block"><div class="wrap">' + shead('Visítanos', '#/sucursales', 'Horarios y mapas') + '<div class="branches">' + branchStrip + '</div></div></section>';

    setDoc('Tivama Cosmetics | Tienda de cosméticos y cuidado capilar en Mérida · Pedidos por WhatsApp');
    cleanup = initHero($('.hero'));
  }

  function initHero(root) {
    var slides = $$('.hero__slide', root), dots = $$('.hero__dot', root), pp = $('[data-pp]', root), i = 0, timer = null, playing = !reduceMotion;
    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    }
    function play() { stop(); if (playing) { timer = setInterval(function () { go(i + 1); }, 7000); } }
    function stop() { clearInterval(timer); timer = null; }
    function setPP() { pp.setAttribute('aria-label', playing ? 'Pausar carrusel' : 'Reanudar carrusel'); pp.innerHTML = icon(playing ? 'minus' : 'right'); }
    root.addEventListener('click', function (e) {
      var a = e.target.closest('[data-hero]'), d = e.target.closest('[data-dot]'), p = e.target.closest('[data-pp]');
      if (a) { go(i + parseInt(a.getAttribute('data-hero'), 10)); play(); }
      if (d) { go(parseInt(d.getAttribute('data-dot'), 10)); play(); }
      if (p) { playing = !playing; setPP(); play(); }
    });
    root.addEventListener('mouseenter', stop); root.addEventListener('mouseleave', play);
    root.addEventListener('focusin', stop); root.addEventListener('focusout', play);
    setPP(); go(0); play();
    return stop;
  }

  /* --- catálogo (tienda, categoría, marca, búsqueda) --- */
  function filterProds(f) {
    var base = PRODS.filter(function (p) {
      if (f.marca && p.marca !== f.marca) { return false; }
      if (f.cat && p.cat !== f.cat && catById[p.cat].grupo !== f.cat) { return false; }
      return true;
    });
    if (f.q) { var ids = {}; searchProds(f.q).forEach(function (p) { ids[p.id] = 1; }); base = base.filter(function (p) { return ids[p.id]; }); }
    var o = f.orden;
    if (o === 'az') { base.sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); }); }
    if (o === 'menor' || o === 'mayor') {
      base.sort(function (a, b) {
        if (a.precio == null && b.precio == null) { return 0; } if (a.precio == null) { return 1; } if (b.precio == null) { return -1; }
        return o === 'menor' ? a.precio - b.precio : b.precio - a.precio;
      });
    }
    return base;
  }
  function qs(f, skip) {
    var parts = [];
    ['cat', 'marca', 'q', 'orden'].forEach(function (k) { if (f[k] && k !== skip) { parts.push(k + '=' + encodeURIComponent(f[k])); } });
    return parts.length ? '?' + parts.join('&') : '';
  }
  function catalogView(f, mode) {
    var PAGE = 12, shown = PAGE;
    var m = f.marca ? marcaById[f.marca] : null;
    var catName = f.cat ? (catById[f.cat] ? catById[f.cat].nombre : (GROUPS.filter(function (g) { return g.id === f.cat; })[0] || {}).nombre) : '';
    var baseHref = function (g) {
      var h = mode === 'marca' && g.marca ? '#/marca/' + g.marca : (g.cat && !g.marca && !g.q && !g.orden ? '#/categoria/' + g.cat : '#/tienda');
      if (h.indexOf('#/categoria/') === 0) { return h; }
      return h + qs(g, mode === 'marca' ? 'marca' : '');
    };
    var title = f.q ? 'Resultados para «' + esc(f.q) + '»' : (m && !f.cat ? esc(m.nombre) : (m ? esc(m.nombre) + ' · ' + esc(catName) : (catName ? esc(catName) : 'Todos los productos')));
    var list = filterProds(f);

    /* barra lateral: categorías y marcas con conteos */
    var inBrand = function (p) { return !f.marca || p.marca === f.marca; };
    var catLinks = '<li><a href="' + baseHref({ marca: f.marca, q: f.q, orden: f.orden }) + '"' + (!f.cat ? ' aria-current="true"' : '') + '>Todas <span>' + countBy(inBrand) + '</span></a></li>' +
      GROUPS.map(function (g) {
        var ids = g.solo ? [g.id] : g.cats.map(function (c) { return c.id; });
        var n = countBy(function (p) { return inBrand(p) && ids.indexOf(p.cat) > -1; });
        if (!n) { return ''; }
        var out = '<li><a href="' + baseHref({ cat: g.id, marca: f.marca, q: f.q, orden: f.orden }) + '"' + (f.cat === g.id ? ' aria-current="true"' : '') + '>' + esc(g.nombre) + ' <span>' + n + '</span></a>';
        if (!g.solo) {
          out += '<ul>' + g.cats.map(function (c) {
            var k = countBy(function (p) { return inBrand(p) && p.cat === c.id; });
            return k ? '<li><a href="' + baseHref({ cat: c.id, marca: f.marca, q: f.q, orden: f.orden }) + '"' + (f.cat === c.id ? ' aria-current="true"' : '') + '>' + esc(c.nombre) + ' <span>' + k + '</span></a></li>' : '';
          }).join('') + '</ul>';
        }
        return out + '</li>';
      }).join('');
    var inCat = function (p) { return !f.cat || p.cat === f.cat || catById[p.cat].grupo === f.cat; };
    var brandLinks = mode === 'marca' ? '' :
      '<li><a href="' + baseHref({ cat: f.cat, q: f.q, orden: f.orden }) + '"' + (!f.marca ? ' aria-current="true"' : '') + '>Todas <span>' + countBy(inCat) + '</span></a></li>' +
      MARCAS.map(function (b) {
        var n = countBy(function (p) { return inCat(p) && p.marca === b.id; });
        return n ? '<li><a href="' + baseHref({ cat: f.cat, marca: b.id, q: f.q, orden: f.orden }) + '"' + (f.marca === b.id ? ' aria-current="true"' : '') + '>' + esc(b.nombre) + ' <span>' + n + '</span></a></li>' : '';
      }).join('');

    var sortOpts = [['', 'Orden del catálogo'], ['az', 'Nombre: A a Z']].concat(HAS_PRICES ? [['menor', 'Precio: menor a mayor'], ['mayor', 'Precio: mayor a menor']] : []);
    var sortSel = '<label class="sr" for="sort">Ordenar por</label><select id="sort">' + sortOpts.map(function (o) { return '<option value="' + o[0] + '"' + ((f.orden || '') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>';

    var crumbs = '<nav class="crumbs" aria-label="Ruta"><a href="#/">Inicio</a>' + icon('right', 'ic--sm') +
      (m ? '<a href="#/marcas">Marcas</a>' + icon('right', 'ic--sm') : '<a href="#/tienda">Tienda</a>' + (catName || f.q ? icon('right', 'ic--sm') : '')) +
      '<span aria-current="page">' + (f.q ? 'Búsqueda' : (m ? esc(m.nombre) : esc(catName || 'Todos los productos'))) + '</span></nav>';

    var head = m ?
      '<div class="bhead" style="--b:' + esc(m.color) + '"><div class="bhead__mark">' + brandMark(m) + '</div><div><h1>' + esc(m.nombre) + '</h1><p>' + plural(countBy(function (p) { return p.marca === m.id; }), 'producto', 'productos') + ' en Tivama Cosmetics</p></div></div>' :
      '<h1 class="ptitle">' + title + '</h1>';

    function gridHtml() {
      if (!list.length) {
        return '<div class="empty">' + icon('search', 'ic--xl') + '<h2>No encontramos productos' + (f.q ? ' para «' + esc(f.q) + '»' : ' aquí') + '</h2><p>Prueba con otra palabra o escríbenos: si lo manejamos, te lo conseguimos en sucursal.</p>' +
          '<div class="empty__act"><a class="btn btn--primary" href="#/tienda">Ver todos los productos</a>' + waBranchBtn(DEF_SUC, 'Preguntar por WhatsApp', 'btn--wa', f.q ? 'Hola Tivama Cosmetics, ¿tienen ' + f.q + '?' : 'Hola Tivama Cosmetics, quiero información.') + '</div></div>';
      }
      return '<div class="grid">' + list.slice(0, shown).map(card).join('') + '</div>' +
        (list.length > shown ? '<div class="more"><p>Mostrando ' + shown + ' de ' + list.length + '</p><button class="btn btn--ghost" type="button" data-more>Ver más productos</button></div>' : '');
    }

    view.innerHTML = demoNote() + '<div class="wrap page">' + crumbs + head +
      '<div class="cat">' +
        '<aside class="filters"><details id="flt"><summary>' + icon('sliders') + ' Filtrar</summary><div class="filters__in">' +
          '<h2>Categoría</h2><ul class="flist">' + catLinks + '</ul>' + (brandLinks ? '<h2>Marca</h2><ul class="flist">' + brandLinks + '</ul>' : '') +
        '</div></details></aside>' +
        '<section class="cat__main" aria-label="Productos"><div class="cat__bar"><p class="count" aria-live="polite">' + plural(list.length, 'producto', 'productos') + '</p><div class="sort">' + sortSel + '</div></div>' +
          '<div id="gridWrap">' + gridHtml() + '</div></section>' +
      '</div></div>';

    var flt = $('#flt'); if (window.matchMedia('(min-width: 900px)').matches) { flt.open = true; }
    $('#sort').addEventListener('change', function (e) {
      var g = { cat: f.cat, marca: f.marca, q: f.q, orden: e.target.value };
      var base = mode === 'marca' ? '#/marca/' + f.marca : '#/tienda';
      location.hash = base + qs(g, mode === 'marca' ? 'marca' : '');
    });
    $('#gridWrap').addEventListener('click', function (e) {
      if (e.target.closest('[data-more]')) { shown += PAGE; $('#gridWrap').innerHTML = gridHtml(); }
    });
    setDoc(m ? m.nombre + ' · Productos' : (f.q ? 'Búsqueda: ' + f.q : (catName || 'Todos los productos')));
  }

  function brandsView() {
    view.innerHTML = demoNote() + '<div class="wrap page"><nav class="crumbs" aria-label="Ruta"><a href="#/">Inicio</a>' + icon('right', 'ic--sm') + '<span aria-current="page">Marcas</span></nav>' +
      '<h1 class="ptitle">Marcas</h1><p class="lead">Cerca de 25 marcas de maquillaje y cuidado capilar. Entra a una para ver sus productos.</p>' +
      '<div class="btiles btiles--lg">' + MARCAS.map(brandTile).join('') + '</div>' +
      '<p class="note">¿No ves tu marca? Escríbenos por WhatsApp: el catálogo en línea se va completando.</p></div>';
    setDoc('Marcas');
  }

  function productView(id) {
    var p = prodById[id];
    if (!p) { return notFound(); }
    var m = marcaById[p.marca], c = catById[p.cat];
    var rel = PRODS.filter(function (x) { return x.id !== p.id && (x.marca === p.marca || x.cat === p.cat); })
      .sort(function (a, b) { return (b.marca === p.marca) - (a.marca === p.marca); }).slice(0, 5);
    var q = qtyOf(p.id);
    var single = 'Hola Tivama Cosmetics, me interesa: ' + p.nombre + ' (' + m.nombre + '). ¿Lo tienen disponible?';
    view.innerHTML = demoNote() + '<div class="wrap page">' +
      '<nav class="crumbs" aria-label="Ruta"><a href="#/">Inicio</a>' + icon('right', 'ic--sm') + '<a href="#/marca/' + esc(m.id) + '">' + esc(m.nombre) + '</a>' + icon('right', 'ic--sm') + '<span aria-current="page">' + esc(p.nombre) + '</span></nav>' +
      '<div class="pd">' +
        '<div class="pd__media">' + media(p) + badge(p) + '</div>' +
        '<div class="pd__info">' +
          '<a class="pd__brand" href="#/marca/' + esc(m.id) + '">' + esc(m.nombre) + '</a>' +
          '<h1>' + esc(p.nombre) + '</h1>' +
          '<div class="pd__price">' + priceHtml(p) + '</div>' +
          (p.precio == null ? '<p class="pd__ask">Escríbenos y te confirmamos precio y disponibilidad. También manejamos precio de mayoreo.</p>' : '<p class="pd__ask">Precio de público. Pregunta por el precio de mayoreo.</p>') +
          '<div class="pd__buy"><div class="qty qty--lg" role="group" aria-label="Cantidad">' +
            '<button type="button" data-pd-step="-1" aria-label="Menos">' + icon('minus') + '</button><input id="pdQty" type="number" min="1" max="99" value="1" inputmode="numeric" aria-label="Cantidad"><button type="button" data-pd-step="1" aria-label="Más">' + icon('plus') + '</button></div>' +
            '<button class="btn btn--primary btn--lg" type="button" data-add-detail="' + esc(p.id) + '">Agregar al carrito</button></div>' +
          (q ? '<p class="pd__in">' + icon('check') + ' Ya tienes ' + plural(q, 'pieza', 'piezas') + ' en tu carrito. <button class="link-btn" type="button" data-open-cart>Ver carrito</button></p>' : '') +
          '<a class="btn btn--wa-o btn--block" href="' + esc(waUrl(DEF_SUC.wa, single)) + '" target="_blank" rel="noopener">' + icon('wa', 'ic--fill') + ' Preguntar por este producto</a>' +
          '<dl class="pd__meta"><div><dt>Marca</dt><dd><a href="#/marca/' + esc(m.id) + '">' + esc(m.nombre) + '</a></dd></div><div><dt>Categoría</dt><dd><a href="#/categoria/' + esc(c.id) + '">' + esc(c.nombre) + '</a></dd></div></dl>' +
          '<ul class="pd__why"><li>' + icon('wa', 'ic--fill') + ' Pides por WhatsApp, sin registro</li><li>' + icon('tag') + ' Precio de público y de mayoreo</li><li>' + icon('store') + ' Recoge o consulta en 2 sucursales</li></ul>' +
        '</div>' +
      '</div>' +
      (rel.length ? '<section class="block block--tight">' + shead('También te puede gustar', '') + '<div class="shelf">' + rel.map(card).join('') + '</div></section>' : '') +
      '</div>';
    setDoc(p.nombre + ' · ' + m.nombre);
  }

  function branchesView() {
    view.innerHTML = '<div class="wrap page"><nav class="crumbs" aria-label="Ruta"><a href="#/">Inicio</a>' + icon('right', 'ic--sm') + '<span aria-current="page">Sucursales</span></nav>' +
      '<h1 class="ptitle">Sucursales</h1><p class="lead">Dos tiendas en Mérida. Pasa por tus productos o escríbenos por WhatsApp a la más cercana.</p>' +
      '<div class="branches">' + D.sucursales.map(function (s) { return branchCard(s, true); }).join('') + '</div>' +
      '<p class="note">Domingo: consulta por WhatsApp si hay atención.</p></div>';
    setDoc('Sucursales y horarios');
  }

  function wholesaleView() {
    var steps = [
      ['Elige tus productos', 'Navega por marca o categoría y agrégalos al carrito.'],
      ['Marca «Mayoreo»', 'En el carrito cambia el tipo de compra de Público a Mayoreo.'],
      ['Envía tu pedido', 'Escoge la sucursal y pulsa «Enviar pedido por WhatsApp».'],
      ['Te cotizamos', 'Te confirmamos precio de mayoreo, mínimos y disponibilidad por el mismo chat.']
    ];
    view.innerHTML = '<div class="wrap page"><nav class="crumbs" aria-label="Ruta"><a href="#/">Inicio</a>' + icon('right', 'ic--sm') + '<span aria-current="page">Mayoreo</span></nav>' +
      '<h1 class="ptitle">Precios de mayoreo</h1><p class="lead">¿Compras para revender? Manejamos precio de mayoreo y de público. Los precios y mínimos se confirman por WhatsApp según la marca y el producto.</p>' +
      '<ol class="steps">' + steps.map(function (s, i) { return '<li><span class="steps__n">' + (i + 1) + '</span><h2>' + s[0] + '</h2><p>' + s[1] + '</p></li>'; }).join('') + '</ol>' +
      '<div class="cta-row"><a class="btn btn--primary btn--lg" href="#/tienda">Armar mi pedido</a>' + D.sucursales.map(function (s) { return waBranchBtn(s, 'Cotizar con ' + s.nombre, 'btn--wa-o', 'Hola Tivama Cosmetics, quiero cotizar precios de mayoreo.'); }).join('') + '</div></div>';
    setDoc('Precios de mayoreo');
  }

  function helpView(wantFaq) {
    var steps = [
      ['Busca o entra a una marca', 'Usa el buscador o el menú de marcas y categorías.'],
      ['Agrega al carrito', 'Pulsa «Agregar al carrito» en cada producto y ajusta las piezas.'],
      ['Elige tipo de compra y sucursal', 'Público o mayoreo, y la sucursal a la que quieres mandar el pedido.'],
      ['Envía por WhatsApp', 'Se abre el chat con tu lista lista para enviar. Ahí confirmamos disponibilidad, precio y los siguientes pasos.']
    ];
    var faq = [
      ['¿Cómo hago un pedido?', 'Agrega tus productos al carrito, elige la sucursal y pulsa «Enviar pedido por WhatsApp». Se abre un chat con tu lista y te confirmamos disponibilidad y precio.'],
      ['¿Manejan precios de mayoreo?', 'Sí. Manejamos precio de público y precio de mayoreo. En el carrito elige «Mayoreo» y te cotizamos por WhatsApp.'],
      ['¿Qué marcas tienen?', 'Trabajamos cerca de 25 marcas de cosméticos y cuidado capilar. Entra a «Marcas» para ver los productos de cada una.'],
      ['¿No encuentro un producto en la tienda?', 'El catálogo en línea se va completando. Escríbenos por WhatsApp y te decimos si lo tenemos.'],
      ['¿Dónde están y en qué horario atienden?', 'Tenemos dos sucursales en Mérida; consulta direcciones y horarios en la sección Sucursales.']
    ];
    view.innerHTML = '<div class="wrap page"><nav class="crumbs" aria-label="Ruta"><a href="#/">Inicio</a>' + icon('right', 'ic--sm') + '<span aria-current="page">Cómo comprar</span></nav>' +
      '<h1 class="ptitle">Cómo comprar</h1><p class="lead">Compras como en cualquier tienda en línea, pero el pedido se envía por WhatsApp.</p>' +
      '<ol class="steps">' + steps.map(function (s, i) { return '<li><span class="steps__n">' + (i + 1) + '</span><h2>' + s[0] + '</h2><p>' + s[1] + '</p></li>'; }).join('') + '</ol>' +
      '<section id="faq" class="faq"><h2>Preguntas frecuentes</h2>' + faq.map(function (q) { return '<details><summary>' + q[0] + icon('down', 'ic--sm') + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</section></div>';
    setDoc('Cómo comprar y preguntas frecuentes');
    if (wantFaq) { var el = $('#faq'); if (el) { setTimeout(function () { el.scrollIntoView(); }, 0); return true; } }
  }

  function notFound() {
    view.innerHTML = '<div class="wrap page"><div class="empty">' + icon('search', 'ic--xl') + '<h1>No encontramos esa página</h1><p>Puede que el producto ya no esté disponible.</p><div class="empty__act"><a class="btn btn--primary" href="#/tienda">Ver todos los productos</a></div></div></div>';
    setDoc('Página no encontrada');
  }

  function setDoc(t) { document.title = (t.indexOf('Tivama') === 0 ? t : t + ' | Tivama Cosmetics'); }

  /* ------------------------------ ruteo ------------------------------ */
  var lastPath = null;
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    var h = location.hash.replace(/^#\/?/, ''), bits = h.split('?'), parts = bits[0].split('/').filter(Boolean).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
    var q = new URLSearchParams(bits[1] || '');
    var keep = false, name = parts[0] || '';
    var f = { cat: q.get('cat') || '', marca: q.get('marca') || '', q: (q.get('q') || '').slice(0, 80), orden: q.get('orden') || '' };

    if (name === '') { home(); }
    else if (name === 'tienda') { catalogView(f, 'tienda'); }
    else if (name === 'categoria') { f.cat = parts[1] || ''; if (f.cat && !catById[f.cat] && !GROUPS.some(function (g) { return g.id === f.cat; })) { notFound(); } else { catalogView(f, 'tienda'); } }
    else if (name === 'marca') { f.marca = parts[1] || ''; if (!marcaById[f.marca]) { notFound(); } else { catalogView(f, 'marca'); } }
    else if (name === 'marcas') { brandsView(); }
    else if (name === 'producto') { productView(parts[1]); }
    else if (name === 'sucursales') { branchesView(); }
    else if (name === 'mayoreo') { wholesaleView(); }
    else if (name === 'ayuda') { keep = helpView(bits[1] === 'faq'); }
    else { notFound(); }

    if (!keep) { window.scrollTo(0, 0); }
    closeMenu(); closeCart(true); closeSug();
    markNav(name, parts[1]);
    lastPath = bits[0];
  }
  function markNav(name, arg) {
    var cur = location.hash || '#/';
    $$('#nav a, #mnavBody a').forEach(function (a) { a.removeAttribute('aria-current'); });
    $$('#nav > li').forEach(function (li) {
      var a = $('a', li), href = a.getAttribute('href');
      var on = href === cur || (name === 'categoria' && (href === '#/categoria/' + arg || ($$('.sub a', li).some(function (s) { return s.getAttribute('href') === '#/categoria/' + arg; })))) ||
        (name === 'marca' && li.classList.contains('has-sub') && href === '#/marcas') || (name === 'marcas' && href === '#/marcas');
      if (on) { a.setAttribute('aria-current', 'page'); }
    });
  }

  /* ------------------------------ eventos ------------------------------ */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var add = t.closest('[data-add]');
    if (add) { addToCart(add.getAttribute('data-add'), 1); return; }
    var addD = t.closest('[data-add-detail]');
    if (addD) { var inp = $('#pdQty'); var n = Math.min(99, Math.max(1, parseInt(inp && inp.value, 10) || 1)); addToCart(addD.getAttribute('data-add-detail'), n); return; }
    var step = t.closest('[data-pd-step]');
    if (step) { var i2 = $('#pdQty'); i2.value = Math.min(99, Math.max(1, (parseInt(i2.value, 10) || 1) + parseInt(step.getAttribute('data-pd-step'), 10))); return; }
    var qb = t.closest('[data-qty]');
    if (qb) {
      var id = qb.getAttribute('data-qty'), d = parseInt(qb.getAttribute('data-d'), 10);
      setQty(id, qtyOf(id) + d);
      var again = $('[data-qty="' + id + '"][data-d="' + d + '"]', cartEl); if (again) { again.focus(); } else { var c = $('[data-close-cart]', cartEl); if (c) { c.focus(); } }
      return;
    }
    var rm = t.closest('[data-remove]');
    if (rm) { setQty(rm.getAttribute('data-remove'), 0); return; }
    if (t.closest('[data-clear]')) { st.items = []; save(); updateBadge(); renderCart(); return; }
    if (t.closest('[data-go-shop]')) { closeCart(true); location.hash = '#/tienda'; return; }
    if (t.closest('[data-open-cart]') || t.closest('#cartBtn') || t.closest('#mbar')) { openCart(); return; }
    if (t.closest('[data-close-cart]')) { closeCart(t.closest('a') ? true : false); return; }
    if (t.closest('[data-close-menu]')) { closeMenu(); if (lastFocus) { lastFocus.focus(); } return; }
    if (t === overlay) { closeCart(); closeMenu(); return; }
    if (t.closest('#burger')) { menuOpen() ? closeMenu() : openMenu(); return; }
  });
  cartBody.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'tipo') { st.tipo = t.value === 'mayoreo' ? 'mayoreo' : 'publico'; save(); renderCart(); var r = $('input[name="tipo"]:checked', cartEl); if (r) { r.focus(); } }
    if (t.id === 'cSuc' && sucById[t.value]) { st.suc = t.value; save(); refreshSend(); }
  });
  cartBody.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'cNombre') { st.nombre = t.value.slice(0, 60); save(); refreshSend(); }
    if (t.id === 'cNotas') { st.notas = t.value.slice(0, 300); save(); refreshSend(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (isCartOpen()) { closeCart(); } else if (menuOpen()) { closeMenu(); if (lastFocus) { lastFocus.focus(); } } }
    if (e.key === 'Tab' && (isCartOpen() || menuOpen())) {
      var box = isCartOpen() ? cartEl : mnav;
      var f = $$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, summary', box).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) { return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); updateBadge(); if (isCartOpen()) { renderCart(); } } });

  /* ------------------------------ arranque ------------------------------ */
  load();
  buildNav();
  updateBadge();
  route();
  document.documentElement.classList.add('is-ready');
})();
