(function () {
  var S = window.SITE || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- helpers ---------- */
  // A value is a "blank" while it still holds placeholder text. Blanks get a dashed underline.
  function isBlank(t) {
    return /_{2,}|X{4,}|^(Service name|Service|Short description)$|^(Area|Problem) \d+$/.test((t || "").trim());
  }
  function mark(el, text) { el.textContent = text; if (isBlank(text)) el.classList.add("ph"); else el.classList.remove("ph"); return el; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) mark(e, text); return e; }

  /* ---------- contact wiring ---------- */
  var num = String(window.WHATSAPP_NUMBER || "").replace(/\s+/g, "");
  var waNum = /^\d{8}$|^X{8}$/i.test(num) ? "65" + num : num;
  function waUrl(text) { return "https://wa.me/" + waNum + "?text=" + encodeURIComponent(text || ""); }
  $$("[data-tel]").forEach(function (a) { a.href = "tel:+" + S.phoneIntl; });
  $$("[data-phone-text]").forEach(function (e) { e.textContent = S.phoneDisplay; });
  $$("[data-wa]").forEach(function (a) {
    if (!num) { a.hidden = true; return; }
    a.href = waUrl(a.dataset.msg); a.target = "_blank"; a.rel = "noopener";
  });
  $$("[data-address]").forEach(function (e) { e.textContent = S.address; });
  var mq = encodeURIComponent(S.mapQuery || S.address);
  $$("[data-map-link]").forEach(function (a) { a.href = "https://www.google.com/maps/search/?api=1&query=" + mq; a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-map]").forEach(function (f) { f.src = "https://www.google.com/maps?q=" + mq + "&z=16&output=embed"; });
  $$("[data-hours-row]").forEach(function (r) {
    if (S.hours) { r.hidden = false; mark(r.querySelector("[data-hours]"), S.hours); }
  });

  /* ---------- services, prices, areas, reviews ---------- */
  var sv = $("#svc-list");
  (S.services || []).forEach(function (s) {
    var d = el("article", "card");
    var im = document.createElement("img");
    im.src = "assets/img/" + s.img; im.alt = s.alt || ""; im.loading = "lazy"; im.width = 1600; im.height = 1067;
    var b = el("div", "card__b");
    b.appendChild(el("h3", "", s.name)); b.appendChild(el("p", "", s.text));
    d.appendChild(im); d.appendChild(b); sv.appendChild(d);
  });
  var pl = $("#price-list");
  (S.prices || []).forEach(function (p) {
    var li = el("li"); li.appendChild(el("span", "prices__s", p.service)); li.appendChild(el("span", "prices__p", p.from)); pl.appendChild(li);
  });
  var ar = $("#areas");
  if (ar && S.areas && S.areas.length) {
    ar.hidden = false;
    S.areas.forEach(function (a) { $("ul", ar).appendChild(el("li", "", a)); });
  }
  var rv = $("#reviews");
  if (rv && S.reviews && S.reviews.length) {
    rv.hidden = false;
    S.reviews.forEach(function (r) {
      var q = el("blockquote"); q.appendChild(el("p", "", r.text)); q.appendChild(el("cite", "", r.name));
      $(".quotes", rv).appendChild(q);
    });
  }

  /* ---------- language ---------- */
  var lang = "en";
  var ZH = {
    skip: "跳到内容", h1a: "冷气不够冷？", h1b: "找 Winter Cool。", call: "致电",
    sub: "20 秒告诉我们哪里出问题，然后用 WhatsApp 发送。也可以直接致电。",
    cool: "制冷", lcd: "冷气遥控器显示 18 度，制冷模式",
    addr: "120 Hillview Avenue, #07-01 Kewalram Hillview",
    h_tell: "告诉我们哪里出问题", tell_lead: "选择适用的选项，信息会自动写好。",
    q1: "有什么问题？", choose: "选择问题", q2: "有几台冷气？", q3: "冷气品牌（选填）", q4: "什么时候方便？",
    fewer: "减少台数", more: "增加台数", msg_l: "您的信息",
    send: "用 WhatsApp 发送", call_inst: "改为致电",
    h_services: "我们的服务", h_prices: "价格",
    h_areas: "服务地区", h_reviews: "顾客评价", h_book: "预约服务",
    addr_l: "地址", hours_l: "营业时间", map: "在 Google 地图打开"
  };
  var WHEN = [
    { id: "wd",  en: "Weekday", zh: "平日" },
    { id: "we",  en: "Weekend", zh: "周末" },
    { id: "any", en: "Any time", zh: "都可以" }
  ];
  var MSG = {
    en: { hi: "Hi Winter Cool, I need help with my aircon.", fallback: "Hi Winter Cool, I'd like to book an aircon service.", p: "Problem: ", u: "Aircon units: ", b: "Brand: ", w: "Preferred time: " },
    zh: { hi: "你好 Winter Cool，我的冷气需要帮忙。", fallback: "你好 Winter Cool，我想预约冷气服务。", p: "问题：", u: "冷气数量：", b: "品牌：", w: "方便时间：" }
  };

  var nodes = $$("[data-i18n]"), EN = {};
  nodes.forEach(function (n) { if (!(n.dataset.i18n in EN)) EN[n.dataset.i18n] = n.textContent; });
  var lcd = $("[data-i18n-aria]"), lcdEn = lcd && lcd.getAttribute("aria-label");
  var labelNodes = $$("[data-i18n-label]"), labelEn = {};
  labelNodes.forEach(function (n) { labelEn[n.dataset.i18nLabel] = n.getAttribute("aria-label"); });
  var title = document.title;

  /* ---------- enquiry form ---------- */
  var probs = S.problems || [];
  var st = { problem: -1, units: 1, when: "" };
  var elSel = $("#problem"), elW = $("#chips-when"), elU = $("#u-val"), elB = $("#bubble"), elBrand = $("#brand"), elSend = $("#send-wa");

  function fillSelect() {
    elSel.textContent = "";
    var o0 = document.createElement("option"); o0.value = "-1"; o0.textContent = lang === "zh" ? ZH.choose : "Choose a problem"; elSel.appendChild(o0);
    probs.forEach(function (p, i) {
      var o = document.createElement("option"); o.value = String(i); o.textContent = (lang === "zh" && p.zh) ? p.zh : p.en; elSel.appendChild(o);
    });
    elSel.value = String(st.problem);
  }
  function drawWhen() {
    elW.textContent = "";
    WHEN.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = it[lang];
      b.setAttribute("aria-pressed", st.when === it.id ? "true" : "false");
      b.addEventListener("click", function () { st.when = st.when === it.id ? "" : it.id; draw(); });
      elW.appendChild(b);
    });
  }
  function message() {
    var m = MSG[lang], brand = elBrand.value.trim();
    var p = st.problem > -1 ? probs[st.problem] : null;
    var plabel = p ? ((lang === "zh" && p.zh) ? p.zh : p.en) : "";
    var when = WHEN.filter(function (x) { return x.id === st.when; })[0];
    if (!p && !brand && !when && st.units === 1) return m.fallback;
    var lines = [m.hi];
    if (plabel) lines.push(m.p + plabel);
    lines.push(m.u + st.units);
    if (brand) lines.push(m.b + brand);
    if (when) lines.push(m.w + when[lang]);
    return lines.join("\n");
  }
  function draw() {
    drawWhen();
    elU.textContent = st.units;
    $("#u-minus").disabled = st.units <= 1;
    $("#u-plus").disabled = st.units >= 9;
    var msg = message();
    elB.textContent = msg;
    if (num) elSend.href = waUrl(msg); else elSend.hidden = true;
  }
  elSel.addEventListener("change", function () { st.problem = parseInt(elSel.value, 10); draw(); });
  $("#u-minus").addEventListener("click", function () { st.units = Math.max(1, st.units - 1); draw(); });
  $("#u-plus").addEventListener("click", function () { st.units = Math.min(9, st.units + 1); draw(); });
  elBrand.addEventListener("input", draw);
  $("#composer").addEventListener("submit", function (e) { e.preventDefault(); });

  function setLang(l) {
    lang = l; var zh = l === "zh";
    nodes.forEach(function (n) { n.textContent = zh ? ZH[n.dataset.i18n] : EN[n.dataset.i18n]; });
    labelNodes.forEach(function (n) { n.setAttribute("aria-label", zh ? ZH[n.dataset.i18nLabel] : labelEn[n.dataset.i18nLabel]); });
    if (lcd) lcd.setAttribute("aria-label", zh ? ZH.lcd : lcdEn);
    document.documentElement.lang = zh ? "zh-SG" : "en-SG";
    document.title = zh ? "Winter Cool 冷气服务：Hillview 新加坡" : title;
    $$("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lang === l ? "true" : "false"); });
    try { localStorage.setItem("wc-lang", l); } catch (e) {}
    fillSelect(); draw();
  }
  $$("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang); }); });
  fillSelect(); draw();
  try { if (localStorage.getItem("wc-lang") === "zh") setLang("zh"); } catch (e) {}

  /* ---------- readout cools 25 to 18, once ---------- */
  var read = $("#lcd-num");
  if (read && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var t0 = null, from = 25, to = 18, dur = 1800;
    read.textContent = from;
    var step = function (t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      read.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    };
    setTimeout(function () { requestAnimationFrame(step); }, 500);
  }
})();
