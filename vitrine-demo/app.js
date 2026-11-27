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

  // --- Desenho dos produtos: renderização com vidro, metal, brilho e sombra (sem imagens externas) ---
  var uid = 0;
  function mix(hex, to, t) {
    var a = parseInt(hex.slice(1), 16), b = to === "w" ? 255 : 0, o = "#";
    [16, 8, 0].forEach(function (sh) { var v = (a >> sh) & 255; o += ("0" + Math.round(v + (b - v) * t).toString(16)).slice(-2); });
    return o;
  }
  function lg(id, stops, x2, y2) {
    return s("linearGradient", { id: id, x1: 0, y1: 0, x2: x2, y2: y2 }, stops.map(function (st) { return s("stop", { offset: st[0], "stop-color": st[1] }); }));
  }
  var METAL = { silver: [[0, "#7c8086"], [.25, "#f6f7f9"], [.5, "#b4b8be"], [.75, "#eceef1"], [1, "#6b6f75"]],
                gold: [[0, "#8a6a22"], [.25, "#f7e08a"], [.5, "#c9a13e"], [.75, "#f3d77a"], [1, "#7a5b19"]],
                black: [[0, "#0d0d0f"], [.28, "#55565c"], [.5, "#1b1b1f"], [.8, "#34353a"], [1, "#050506"]] };
  function art(shape, color, imgSrc) {
    if (imgSrc && /^[\w\-\/.]+\.(jpe?g|png|webp)$/i.test(imgSrc)) return h("img", { src: imgSrc, alt: "", loading: "lazy" });
    var c = safeColor(color, "#999999"), n = ++uid, P = "g" + n + "_", d = [], g = [];
    var body = [[0, mix(c, "k", .5)], [.2, mix(c, "w", .4)], [.45, c], [.8, mix(c, "k", .3)], [1, mix(c, "k", .55)]];
    d.push(lg(P + "b", body, 1, 0));
    Object.keys(METAL).forEach(function (k) { d.push(lg(P + k, METAL[k], 1, 0)); });
    d.push(lg(P + "d", [[0, mix(c, "w", .55)], [.5, c], [1, mix(c, "k", .45)]], 1, 1));
    d.push(s("radialGradient", { id: P + "s" }, [s("stop", { offset: 0, "stop-color": "#000", "stop-opacity": ".35" }), s("stop", { offset: 1, "stop-color": "#000", "stop-opacity": 0 })]));
    var F = function (k) { return "url(#" + P + k + ")"; };
    var shadow = s("ellipse", { cx: 50, cy: 126, rx: 34, ry: 6, fill: F("s") });
    var gloss = function (x, y, w, hh) { return s("rect", { x: x, y: y, width: w, height: hh, rx: w / 2, fill: "#fff", opacity: ".45" }); };
    var label = function (x, y, w, hh) { return [s("rect", { x: x, y: y, width: w, height: hh, rx: 2, fill: "#fbf8f3", opacity: ".95" }), s("rect", { x: x + w * .2, y: y + hh * .3, width: w * .6, height: 2, fill: "#8b7d78" }), s("rect", { x: x + w * .3, y: y + hh * .55, width: w * .4, height: 1.6, fill: "#b5a8a3" })]; };
    switch (shape) {
      case "tube": g = [s("path", { d: "M30 34 H70 L68 116 H32 Z", fill: F("b") }), s("rect", { x: 31, y: 116, width: 38, height: 6, rx: 1, fill: F("silver") }), s("rect", { x: 33, y: 12, width: 34, height: 24, rx: 4, fill: F("silver") }), gloss(35, 42, 5, 66)].concat(label(36, 64, 28, 30)); break;
      case "jar": g = [s("rect", { x: 20, y: 76, width: 60, height: 46, rx: 10, fill: F("b") }), s("rect", { x: 17, y: 56, width: 66, height: 22, rx: 6, fill: F("silver") }), s("path", { d: "M22 62 H78 M22 67 H78 M22 72 H78", stroke: "rgba(0,0,0,.18)", "stroke-width": 1 }), gloss(25, 84, 5, 30)].concat(label(36, 88, 28, 24)); break;
      case "lipstick": g = [s("rect", { x: 32, y: 84, width: 36, height: 40, rx: 4, fill: F("black") }), s("rect", { x: 34, y: 66, width: 32, height: 20, fill: F("gold") }), s("path", { d: "M37 66 V42 Q37 30 52 26 L63 30 V66 Z", fill: F("b") }), s("path", { d: "M52 26 L63 30 V40 Z", fill: "#fff", opacity: ".25" }), gloss(37, 92, 4, 26)]; break;
      case "perfume": g = [s("rect", { x: 20, y: 62, width: 60, height: 62, rx: 11, fill: F("b"), opacity: ".93" }), s("rect", { x: 26, y: 68, width: 48, height: 50, rx: 8, fill: "none", stroke: "#fff", "stroke-opacity": ".35" }), s("rect", { x: 41, y: 50, width: 18, height: 14, fill: F("silver") }), s("rect", { x: 33, y: 20, width: 34, height: 32, rx: 5, fill: F("black") }), gloss(26, 72, 5, 44)].concat(label(36, 84, 28, 24)); break;
      case "ring": g = [s("circle", { cx: 50, cy: 88, r: 27, fill: "none", stroke: F("gold"), "stroke-width": 9 }), s("circle", { cx: 50, cy: 88, r: 31, fill: "none", stroke: "#fff", "stroke-opacity": ".35", "stroke-width": 1.5 }), s("polygon", { points: "50,32 64,46 50,62 36,46", fill: "#eaf4ff", stroke: F("gold"), "stroke-width": 3 }), s("polygon", { points: "50,32 64,46 50,46", fill: "#fff", opacity: ".8" }), s("polygon", { points: "36,46 50,46 50,62", fill: "#bcd7f0" })]; break;
      case "necklace": g = [s("path", { d: "M14 26 Q50 112 86 26", fill: "none", stroke: F("gold"), "stroke-width": 3.5, "stroke-dasharray": "3 1.5" }), s("path", { d: "M50 80 Q64 98 50 118 Q36 98 50 80 Z", fill: F("d") }), s("path", { d: "M50 84 Q57 96 50 108", fill: "none", stroke: "#fff", "stroke-opacity": ".6", "stroke-width": 2 })]; break;
      case "earring": g = [s("path", { d: "M50 12 Q68 12 68 30 Q68 40 58 44", fill: "none", stroke: F("silver"), "stroke-width": 3.5 }), s("path", { d: "M58 46 A28 28 0 1 0 58 102 A20 20 0 1 1 58 46 Z", fill: F("silver") }), s("path", { d: "M44 58 A20 20 0 0 0 40 84", fill: "none", stroke: "#fff", "stroke-opacity": ".7", "stroke-width": 2 })]; break;
      case "dress": g = [s("path", { d: "M38 12 L50 28 L62 12 L74 40 L63 58 L84 126 H16 L37 58 L26 40 Z", fill: F("d") }), s("path", { d: "M37 58 H63", stroke: "rgba(0,0,0,.3)", "stroke-width": 2.5 }), s("path", { d: "M44 62 L38 124 M56 62 L62 124 M50 62 V124", stroke: "rgba(0,0,0,.15)", "stroke-width": 2 }), s("path", { d: "M30 42 L40 56", stroke: "#fff", "stroke-opacity": ".25", "stroke-width": 3 })]; break;
      case "bag": g = [s("path", { d: "M34 52 Q34 18 50 18 Q66 18 66 52", fill: "none", stroke: mix(c, "k", .35), "stroke-width": 5 }), s("rect", { x: 16, y: 50, width: 68, height: 70, rx: 9, fill: F("d") }), s("path", { d: "M16 68 H84", stroke: "rgba(0,0,0,.28)", "stroke-width": 3 }), s("rect", { x: 44, y: 62, width: 12, height: 12, rx: 2, fill: F("gold") }), gloss(21, 74, 4, 34)]; break;
      default: g = [s("rect", { x: 30, y: 58, width: 40, height: 66, rx: 10, fill: F("b"), opacity: ".94" }), s("rect", { x: 42, y: 44, width: 16, height: 16, fill: F("silver") }), s("ellipse", { cx: 50, cy: 30, rx: 9, ry: 15, fill: F("black") }), s("rect", { x: 41, y: 40, width: 18, height: 5, rx: 1, fill: F("silver") }), gloss(35, 66, 5, 50)].concat(label(38, 82, 24, 26));
    }
    return s("svg", { viewBox: "0 0 100 140", role: "img", "aria-hidden": "true" }, [s("defs", {}, d), shadow].concat(g));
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
        art(p.shape, p.color, p.img),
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
    var im = $("pImg"); im.textContent = ""; im.appendChild(art(p.shape, p.color, p.img));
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
      ul.appendChild(h("li", {}, [art(p.shape, p.color, p.img),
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
