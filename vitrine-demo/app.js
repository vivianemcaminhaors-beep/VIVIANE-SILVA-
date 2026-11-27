(function () {
  "use strict";
  var CFG = window.VITRINE, NS = "http://www.w3.org/2000/svg";
  var KEY = "vitrine_demo_v1", state = { niche: "beleza", cart: [] };
  var $ = function (id) { return document.getElementById(id); };
  var money = function (v) { return "R$ " + v.toFixed(2).replace(".", ","); };
  var niche = function () { return CFG.niches[state.niche]; };

  // --- Segurança: só texto (textContent), nunca HTML vindo de dados ---
  function h(tag, props, kids) {
    var e = document.createElement(tag);
    for (var k in (props || {})) { if (k === "text") e.textContent = props[k]; else e.setAttribute(k, props[k]); }
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }
  function s(tag, a, kids) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }
  var HEX = /^#[0-9a-fA-F]{6}$/;
  function safeColor(c, fb) { return HEX.test(c) ? c : fb; }

  // --- Desenho dos produtos (SVG gerado, sem imagens externas) ---
  function art(shape, color) {
    var c = safeColor(color, "#999999"), g = [];
    var sh = { fill: "rgba(255,255,255,.35)" }, dk = "rgba(0,0,0,.18)";
    switch (shape) {
      case "tube": g = [s("rect", { x: 30, y: 30, width: 40, height: 92, rx: 8, fill: c }), s("rect", { x: 34, y: 12, width: 32, height: 20, rx: 4, fill: "#f2f2f2" }), s("rect", { x: 36, y: 40, width: 6, height: 72, rx: 3, fill: sh.fill })]; break;
      case "jar": g = [s("rect", { x: 20, y: 74, width: 60, height: 44, rx: 9, fill: c }), s("rect", { x: 18, y: 56, width: 64, height: 20, rx: 6, fill: "#c9c9c9" }), s("rect", { x: 26, y: 82, width: 6, height: 28, rx: 3, fill: sh.fill })]; break;
      case "lipstick": g = [s("rect", { x: 33, y: 86, width: 34, height: 36, rx: 4, fill: "#2b2b2b" }), s("rect", { x: 36, y: 62, width: 28, height: 26, fill: "#b9b9b9" }), s("path", { d: "M38 62 V36 Q50 22 62 36 V62 Z", fill: c })]; break;
      case "perfume": g = [s("rect", { x: 22, y: 62, width: 56, height: 62, rx: 10, fill: c, opacity: ".9" }), s("rect", { x: 42, y: 48, width: 16, height: 16, fill: "#c9c9c9" }), s("rect", { x: 34, y: 22, width: 32, height: 28, rx: 5, fill: "#2b2b2b" }), s("rect", { x: 28, y: 70, width: 6, height: 46, rx: 3, fill: sh.fill })]; break;
      case "ring": g = [s("circle", { cx: 50, cy: 86, r: 28, fill: "none", stroke: c, "stroke-width": 9 }), s("polygon", { points: "50,36 62,50 50,62 38,50", fill: "#e8f2ff", stroke: c, "stroke-width": 3 })]; break;
      case "necklace": g = [s("path", { d: "M14 28 Q50 120 86 28", fill: "none", stroke: c, "stroke-width": 4 }), s("path", { d: "M50 84 Q62 100 50 116 Q38 100 50 84 Z", fill: c })]; break;
      case "earring": g = [s("path", { d: "M50 14 Q66 14 66 30 Q66 40 56 44", fill: "none", stroke: c, "stroke-width": 4 }), s("path", { d: "M56 46 A26 26 0 1 0 56 100 A18 18 0 1 1 56 46 Z", fill: c })]; break;
      case "dress": g = [s("path", { d: "M38 14 L50 28 L62 14 L72 40 L62 56 L82 128 H18 L38 56 L28 40 Z", fill: c }), s("path", { d: "M38 56 H62", stroke: dk, "stroke-width": 3 })]; break;
      case "bag": g = [s("path", { d: "M34 52 Q34 20 50 20 Q66 20 66 52", fill: "none", stroke: c, "stroke-width": 5 }), s("rect", { x: 18, y: 50, width: 64, height: 66, rx: 8, fill: c }), s("rect", { x: 18, y: 66, width: 64, height: 5, fill: dk })]; break;
      default: g = [s("rect", { x: 32, y: 58, width: 36, height: 64, rx: 9, fill: c }), s("rect", { x: 44, y: 44, width: 12, height: 16, fill: "#c9c9c9" }), s("ellipse", { cx: 50, cy: 32, rx: 9, ry: 14, fill: "#2b2b2b" }), s("rect", { x: 37, y: 66, width: 5, height: 46, rx: 2.5, fill: sh.fill })];
    }
    return s("svg", { viewBox: "0 0 100 140", role: "img", "aria-hidden": "true" }, g);
  }

  // --- Carrinho: guarda só id, opção e quantidade; preço vem sempre do catálogo ---
  function find(id) { return niche().products.filter(function (p) { return p.id === id; })[0]; }
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || "{}");
      if (CFG.niches[d.niche]) state.niche = d.niche;
      state.cart = (Array.isArray(d.cart) ? d.cart : []).filter(function (l) {
        var p = find(String(l.id));
        return p && p.variants.indexOf(l.v) > -1 && Number.isInteger(l.q) && l.q > 0 && l.q <= 20;
      });
    } catch (e) { state.cart = []; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ niche: state.niche, cart: state.cart })); } catch (e) {} }
  function total() { return state.cart.reduce(function (a, l) { return a + find(l.id).price * l.q; }, 0); }
  function add(id, v) {
    var l = state.cart.filter(function (x) { return x.id === id && x.v === v; })[0];
    if (l) l.q = Math.min(20, l.q + 1); else state.cart.push({ id: id, v: v, q: 1 });
    save(); renderCart();
  }

  // --- Telas ---
  function renderNiche() {
    var n = niche(), r = document.documentElement.style;
    r.setProperty("--bg", safeColor(n.palette.bg, "#f6efe9"));
    r.setProperty("--accent", safeColor(n.palette.accent, "#a8456a"));
    r.setProperty("--ink", safeColor(n.palette.ink, "#2a1f22"));
    $("brand").textContent = n.brand; $("eyebrow").textContent = n.eyebrow;
    $("headline").textContent = n.headline; $("sub").textContent = n.sub;
    $("ritualTitle").textContent = n.ritualTitle; $("ritualSub").textContent = n.ritualSub;
    document.title = n.brand + " · Vitrine demo";
    var shelf = $("shelf"); shelf.textContent = "";
    n.products.forEach(function (p) {
      var b = h("button", { class: "item", type: "button", "aria-label": p.name + ", " + money(p.price) }, [
        art(p.shape, p.color),
        h("span", { class: "tag" }, [h("span", { text: p.name }), h("em", { text: money(p.price) })])
      ]);
      b.addEventListener("click", function () { openProduct(p.id); });
      shelf.appendChild(b);
    });
    var chips = $("niches"); chips.textContent = "";
    Object.keys(CFG.niches).forEach(function (k) {
      var c = h("button", { type: "button", "aria-pressed": String(k === state.niche), text: CFG.niches[k].label });
      c.addEventListener("click", function () { state.niche = k; state.cart = []; save(); renderNiche(); renderCart(); });
      chips.appendChild(c);
    });
  }
  var cur = null;
  function openProduct(id) {
    var p = find(id); cur = p;
    $("pName").textContent = p.name; $("pPrice").textContent = money(p.price); $("pDesc").textContent = p.desc;
    $("pVarLbl").textContent = niche().variantLabel;
    var sel = $("pVar"); sel.textContent = "";
    p.variants.forEach(function (v) { sel.appendChild(h("option", { value: v, text: v })); });
    var im = $("pImg"); im.textContent = ""; im.appendChild(art(p.shape, p.color));
    var rv = $("pRev"); rv.textContent = "";
    CFG.reviews.forEach(function (r) {
      rv.appendChild(h("li", {}, [h("b", { text: "★".repeat(r.s) + " " }), h("span", { text: r.n + ": " + r.t })]));
    });
    $("prodDlg").showModal();
  }
  function renderCart() {
    var ul = $("cItems"); ul.textContent = "";
    state.cart.forEach(function (l, i) {
      var p = find(l.id);
      var minus = h("button", { type: "button", "aria-label": "Menos", text: "−" }),
          plus = h("button", { type: "button", "aria-label": "Mais", text: "+" });
      minus.addEventListener("click", function () { l.q--; if (l.q < 1) state.cart.splice(i, 1); save(); renderCart(); });
      plus.addEventListener("click", function () { l.q = Math.min(20, l.q + 1); save(); renderCart(); });
      ul.appendChild(h("li", {}, [art(p.shape, p.color),
        h("span", { text: p.name + " (" + l.v + ") · " + money(p.price) }),
        h("span", { class: "qty" }, [minus, h("span", { text: String(l.q) }), plus])]));
    });
    var n = state.cart.reduce(function (a, l) { return a + l.q; }, 0), t = money(total());
    $("cartCount").textContent = String(n); $("cTotal").textContent = t; $("miniTotal").textContent = t;
    $("cEmpty").hidden = state.cart.length > 0;
  }

  // --- Fechamento pelo WhatsApp (nenhum dado de cartão) ---
  var last = 0;
  $("ckForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var err = $("fErr"); err.textContent = "";
    if ($("fHp").value) return;                                 // robô preencheu o campo escondido
    if (Date.now() - last < 4000) { err.textContent = "Aguarde um instante."; return; }
    var nome = $("fNome").value.trim().replace(/[\r\n]+/g, " ");
    var tel = $("fTel").value.replace(/\D/g, "");
    if (!state.cart.length) { err.textContent = "Sua cesta está vazia."; return; }
    if (nome.length < 2) { err.textContent = "Escreva seu nome."; return; }
    if (!/^\d{10,11}$/.test(tel)) { err.textContent = "WhatsApp inválido. Use DDD + número."; return; }
    var lines = state.cart.map(function (l) { var p = find(l.id); return "- " + l.q + "x " + p.name + " (" + l.v + ") " + money(p.price * l.q); });
    var msg = "Olá! Pedido de " + nome + " (" + tel + "):\n" + lines.join("\n") + "\nTotal: " + money(total());
    last = Date.now();
    var w = window.open("https://wa.me/" + encodeURIComponent(CFG.whatsapp) + "?text=" + encodeURIComponent(msg), "_blank", "noopener,noreferrer");
    if (!w) err.textContent = "Libere o pop-up para abrir o WhatsApp.";
  });
  $("fTel").addEventListener("input", function (e) {
    var d = e.target.value.replace(/\D/g, "").slice(0, 11);
    e.target.value = d.length > 6 ? d.replace(/(\d{2})(\d{4,5})(\d{4})/, "$1 $2-$3") : d;
  });

  // --- Eventos gerais ---
  $("pAdd").addEventListener("click", function () { add(cur.id, $("pVar").value); $("prodDlg").close(); $("cartDlg").showModal(); });
  ["openCart", "openCart2"].forEach(function (i) { $(i).addEventListener("click", function () { $("cartDlg").showModal(); }); });
  document.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", function () { b.closest("dialog").close(); }); });
  document.querySelectorAll("dialog").forEach(function (d) { d.addEventListener("click", function (e) { if (e.target === d) d.close(); }); });
  $("brand").addEventListener("click", function (e) { e.preventDefault(); });

  load(); renderNiche(); renderCart();
})();
