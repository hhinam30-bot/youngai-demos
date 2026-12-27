/* Northline Live Demo Wall — trade demo page: info column + working chat widget
   (FAQ answers + step-by-step instant estimate + demo-only lead form).
   Nothing here sends or stores data. */
(function () {
  "use strict";

  var NL = window.NLFAQ;
  var TRADES = window.NL_TRADES;
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var DELAY = reduceMotion ? 30 : 340;

  function h(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k === "html") node.innerHTML = v;
        else if (k.slice(0, 2) === "on" && typeof v === "function") node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? "" : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) {
        c.forEach(function (x) { if (x != null) node.appendChild(typeof x === "string" ? document.createTextNode(x) : x); });
      } else {
        node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      }
    }
    return node;
  }

  function commas(n) {
    var neg = n < 0;
    var s = String(Math.round(Math.abs(n)));
    var out = "";
    while (s.length > 3) { out = "," + s.slice(-3) + out; s = s.slice(0, -3); }
    return (neg ? "-" : "") + s + out;
  }

  function rangeText(r) {
    return "$" + commas(r.low) + " \u2013 $" + commas(r.high);
  }

  function mount(key) {
    var t = TRADES && TRADES[key];
    if (!t || !NL) return;
    document.body.classList.add("t-" + key);
    var chatRoot = document.getElementById("chat-root");
    var infoCol = document.getElementById("info-col");
    if (!chatRoot) return;
    var api = buildChat(chatRoot, t);
    renderInfo(infoCol, t, api);
  }

  /* ------------------------------------------------------------------ */
  /* Chat widget                                                         */
  /* ------------------------------------------------------------------ */

  function buildChat(root, t) {
    var engine = new NL.FAQEngine(t.faq);
    var gen = 0;
    var queue = Promise.resolve();
    var typingEl = null;
    var flow = null;
    var estChip = null;

    var logEl = h("div", { class: "chat-log", role: "log", "aria-live": "polite", "aria-relevant": "additions", tabindex: "0", "aria-label": "Chat messages" });
    var chipsEl = h("div", { class: "chat-chips", role: "group", "aria-label": "Quick questions" });
    var input = h("input", { type: "text", class: "chat-text", placeholder: "Ask about pricing, area, warranty\u2026", "aria-label": "Type your question", maxlength: "200", autocomplete: "off", enterkeyhint: "send" });
    var sendBtn = h("button", { type: "submit", class: "chat-send", text: "Send" });
    var form = h("form", { class: "chat-form", novalidate: true }, input, sendBtn);

    var head = h("div", { class: "chat-head" },
      h("span", { class: "avatar lg", html: t.icon }),
      h("div", { class: "chat-id" },
        h("strong", { text: t.business + " Assistant" }),
        h("span", { class: "chat-sub", html: '<i class="dot"></i>Demo \u00b7 answers from a sample FAQ' })
      ),
      h("button", { type: "button", class: "chat-reset", "aria-label": "Restart conversation", text: "Restart" })
    );
    head.querySelector(".chat-reset").addEventListener("click", reset);

    var chat = h("div", { class: "chat", role: "region", "aria-label": "Chat demo for " + t.business },
      head,
      logEl,
      chipsEl,
      form,
      h("div", { class: "chat-note", text: "Demo mode: nothing is sent. Fictional sample business \u2014 answers come from a local rules engine in your browser." })
    );
    root.appendChild(chat);

    /* ---- chips ---- */
    estChip = h("button", { type: "button", class: "chip chip-primary", text: "Instant estimate" });
    estChip.addEventListener("click", function () { if (!estChip.disabled) startFlow(); });
    chipsEl.appendChild(estChip);
    t.quick.forEach(function (item) {
      var chip = h("button", { type: "button", class: "chip", text: item[0] });
      chip.addEventListener("click", function () { ask(item[1]); });
      chipsEl.appendChild(chip);
    });

    function setEstimateChip(active) {
      if (!estChip) return;
      estChip.disabled = !!active;
      estChip.textContent = active ? "Estimate in progress\u2026" : "Instant estimate";
    }

    /* ---- message helpers ---- */
    function scrollEnd() { logEl.scrollTop = logEl.scrollHeight; }

    function showTyping() {
      if (typingEl) return;
      typingEl = h("div", { class: "msg bot typing-row", "aria-hidden": "true" },
        h("span", { class: "avatar", html: t.icon }),
        h("div", { class: "bubble typing" }, h("span"), h("span"), h("span"))
      );
      logEl.appendChild(typingEl);
      scrollEnd();
    }

    function hideTyping() {
      if (typingEl) { typingEl.remove(); typingEl = null; }
    }

    function appendBotNow(bubble) {
      hideTyping();
      var row = h("div", { class: "msg bot" }, h("span", { class: "avatar", html: t.icon }), bubble);
      logEl.appendChild(row);
      scrollEnd();
      return bubble;
    }

    function runBot(builder, delay) {
      var myGen = gen;
      queue = queue.then(function () {
        return new Promise(function (resolve) {
          if (myGen !== gen) { resolve(null); return; }
          showTyping();
          setTimeout(function () {
            hideTyping();
            if (myGen !== gen) { resolve(null); return; }
            var bubble = builder();
            if (!bubble) { resolve(null); return; }
            appendBotNow(bubble);
            resolve(bubble);
          }, delay == null ? DELAY : delay);
        });
      });
      return queue;
    }

    function userSay(text) {
      hideTyping();
      logEl.appendChild(h("div", { class: "msg user" }, h("div", { class: "bubble", text: text })));
      scrollEnd();
    }

    /* ---- free text questions ---- */
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = input.value.trim();
      if (!q) return;
      input.value = "";
      ask(q);
    });

    function ask(q) {
      q = String(q || "").trim();
      if (!q) return;
      userSay(q);
      var low = q.toLowerCase();
      if (/^(hi|hello|hey|howdy|yo|good (morning|afternoon|evening))\b/.test(low)) {
        runBot(function () {
          return h("div", { class: "bubble", text: "Hi! Ask me about our services, pricing, service area or warranty \u2014 or tap Instant estimate above for a ballpark." });
        });
        return;
      }
      if (low.split(/\s+/).length <= 4 && /^(thanks|thank you|thx|great|ok|okay|bye|goodbye|got it|perfect)\b/.test(low)) {
        runBot(function () {
          return h("div", { class: "bubble", text: "Happy to help! If you'd like a ballpark, tap Instant estimate above \u2014 or ask me anything else." });
        });
        return;
      }
      var res = engine.ask(q);
      if (res.ok) {
        runBot(function () { return h("div", { class: "bubble", text: res.a }); });
      } else {
        runBot(function () {
          var b = h("div", { class: "bubble" });
          b.appendChild(document.createTextNode("I don't have that in our FAQ, so I won't guess. Try one of the quick questions above, or call us at "));
          b.appendChild(h("a", { href: "tel:" + t.phone.replace(/\D/g, ""), text: t.phone + " (demo number)" }));
          b.appendChild(document.createTextNode(" \u2014 or tap Instant estimate for a ballpark."));
          return b;
        });
      }
    }

    /* ---- estimate flow ---- */
    function disarm(card, noteText) {
      var ctrl = card.querySelector(".card-controls");
      if (ctrl) ctrl.replaceWith(h("p", { class: "picked", text: noteText }));
    }

    function disarmOpenCards(noteText) {
      logEl.querySelectorAll(".card .card-controls").forEach(function (c) {
        c.replaceWith(h("p", { class: "picked", text: noteText }));
      });
      logEl.querySelectorAll(".bubble.lead-card").forEach(function (c) {
        c.replaceWith(h("div", { class: "bubble card" }, h("div", { class: "card-body" }, h("p", { class: "picked", text: noteText }))));
      });
    }

    function startFlow() {
      disarmOpenCards("Closed");
      flow = { answers: {}, step: 0, active: true };
      var myFlow = flow;
      setEstimateChip(true);
      runBot(function () { return h("div", { class: "bubble", text: t.estimate.intro }); }, DELAY);
      queue.then(function () { if (myFlow === flow) renderStep(); });
    }

    function renderStep() {
      if (!flow) return;
      var myFlow = flow;
      var steps = t.estimate.steps;
      var s = null;
      while (flow.step < steps.length) {
        var cand = steps[flow.step];
        if (!cand.when || cand.when(flow.answers)) { s = cand; break; }
        flow.step++;
      }
      if (!s) { showResult(myFlow); return; }

      var active = steps.filter(function (x) { return !x.when || x.when(flow.answers); });
      var n = active.indexOf(s) + 1;

      var body = h("div", { class: "card-body" });
      body.appendChild(h("div", { class: "card-kicker", text: "Instant estimate \u00b7 Step " + n + " of " + active.length }));
      body.appendChild(h("p", { class: "card-q", text: s.prompt }));
      if (s.sub) body.appendChild(h("p", { class: "card-sub", text: s.sub }));
      var ctrl = h("div", { class: "card-controls" });
      body.appendChild(ctrl);
      var card = h("div", { class: "bubble card flow-card" }, body);

      if (s.type === "choices") {
        var list = h("div", { class: "opt-list", role: "group", "aria-label": s.prompt });
        s.options.forEach(function (o) {
          var b = h("button", { type: "button", class: "opt-btn" },
            h("span", { class: "opt-label", text: o.label }),
            o.hint ? h("small", { class: "opt-hint", text: o.hint }) : null
          );
          b.addEventListener("click", function () { choose(s, o.value, o.label, card, myFlow); });
          list.appendChild(b);
        });
        ctrl.appendChild(list);
      } else if (s.type === "range") {
        var out = h("output", { class: "range-out", text: s.fmt(s.value) });
        var range = h("input", { type: "range", class: "range", min: s.min, max: s.max, step: s.step, value: s.value, "aria-label": s.prompt });
        range.addEventListener("input", function () { out.textContent = s.fmt(Number(range.value)); });
        ctrl.appendChild(out);
        ctrl.appendChild(range);
        if (s.presets && s.presets.length) {
          var row = h("div", { class: "preset-row" });
          s.presets.forEach(function (p) {
            var pb = h("button", { type: "button", class: "preset-btn", text: p.label });
            pb.addEventListener("click", function () {
              range.value = String(p.value);
              out.textContent = s.fmt(p.value);
            });
            row.appendChild(pb);
          });
          ctrl.appendChild(row);
        }
        var nextR = h("button", { type: "button", class: "btn btn-primary btn-block", text: "Next" });
        nextR.addEventListener("click", function () {
          var v = Number(range.value);
          choose(s, v, s.fmt(v), card, myFlow);
        });
        ctrl.appendChild(nextR);
      } else if (s.type === "multi") {
        var picked = [];
        var list2 = h("div", { class: "opt-list", role: "group", "aria-label": s.prompt });
        s.options.forEach(function (o) {
          var b2 = h("button", { type: "button", class: "opt-btn opt-toggle", "aria-pressed": "false" },
            h("span", { class: "opt-label", text: o.label }),
            o.hint ? h("small", { class: "opt-hint", text: o.hint }) : null
          );
          b2.addEventListener("click", function () {
            var i = picked.indexOf(o.value);
            if (i >= 0) { picked.splice(i, 1); b2.setAttribute("aria-pressed", "false"); }
            else { picked.push(o.value); b2.setAttribute("aria-pressed", "true"); }
          });
          list2.appendChild(b2);
        });
        ctrl.appendChild(list2);
        var nextM = h("button", { type: "button", class: "btn btn-primary btn-block", text: "Next" });
        nextM.addEventListener("click", function () {
          var labels = s.options.filter(function (o) { return picked.indexOf(o.value) >= 0; }).map(function (o) { return o.label; });
          choose(s, picked.slice(), labels.length ? labels.join(", ") : "None", card, myFlow);
        });
        ctrl.appendChild(nextM);
      }

      runBot(function () { return card; }, 260);
    }

    function choose(step, value, label, card, myFlow) {
      if (!flow || myFlow !== flow) return;
      disarm(card, "\u2713 " + label);
      flow.answers[step.id] = value;
      flow.step++;
      userSay(label);
      queue.then(function () { if (myFlow === flow) renderStep(); });
    }

    function showResult(myFlow) {
      if (!flow || myFlow !== flow) return;
      var r = t.estimate.calc(flow.answers);
      flow.active = false;
      setEstimateChip(false);
      runBot(function () { return resultCard(r); }, 300);
    }

    function resultCard(r) {
      var body = h("div", { class: "card-body" });
      body.appendChild(h("div", { class: "card-kicker", text: "Your ballpark estimate" }));
      var big = h("div", { class: "range-big" });
      big.appendChild(document.createTextNode(rangeText(r)));
      if (r.unit) big.appendChild(h("span", { class: "range-unit", text: r.unit }));
      body.appendChild(big);
      body.appendChild(h("div", { class: "range-sub", text: r.sub }));
      var ul = h("ul", { class: "breakdown" });
      r.breakdown.forEach(function (row) {
        ul.appendChild(h("li", {}, h("span", { text: row.label }), h("b", { text: row.value })));
      });
      body.appendChild(ul);
      body.appendChild(h("p", { class: "fine", text: r.note }));
      var ctrl = h("div", { class: "card-controls card-actions" });
      var leadBtn = h("button", { type: "button", class: "btn btn-primary", text: t.estimate.cta });
      var againBtn = h("button", { type: "button", class: "btn btn-quiet", text: "Start over" });
      ctrl.appendChild(leadBtn);
      ctrl.appendChild(againBtn);
      body.appendChild(ctrl);
      var bubble = h("div", { class: "bubble card result" }, body);
      leadBtn.addEventListener("click", function () {
        disarm(bubble, "\u2713 " + t.estimate.cta);
        openLead(r);
      });
      againBtn.addEventListener("click", function () { startFlow(); });
      return bubble;
    }

    function openLead(r) {
      runBot(function () { return leadCard(r); }, 260);
    }

    var uid = 0;
    function leadCard(r) {
      uid++;
      var form = h("form", { class: "card-body lead-form", novalidate: true });
      form.appendChild(h("div", { class: "card-kicker", text: t.lead.title + " \u00b7 demo" }));
      form.appendChild(h("p", { class: "card-q", text: t.lead.blurb }));

      function field(labelText, placeholder, attrs) {
        uid++;
        var inputEl = h("input", attrs);
        inputEl.id = "nl-f-" + uid;
        inputEl.name = "nl-f-" + uid;
        var wrap = h("label", {}, labelText, inputEl);
        return { wrap: wrap, input: inputEl };
      }
      var nameF = field("Name", "Alex Morgan", { type: "text", placeholder: "Alex Morgan", maxlength: "60", autocomplete: "off" });
      var phoneF = field("Phone", "555-0142", { type: "tel", placeholder: "555-0142", maxlength: "20", inputmode: "tel", autocomplete: "off" });
      var zipF = field("ZIP code", "28401", { type: "text", placeholder: "28401", maxlength: "5", inputmode: "numeric", autocomplete: "off" });
      form.appendChild(nameF.wrap);
      form.appendChild(phoneF.wrap);
      form.appendChild(zipF.wrap);

      var err = h("p", { class: "form-err", role: "alert", hidden: true });
      form.appendChild(err);

      var ctrl = h("div", { class: "card-controls card-actions" });
      var submitBtn = h("button", { type: "submit", class: "btn btn-primary", text: t.lead.button });
      var sampleBtn = h("button", { type: "button", class: "btn btn-quiet", text: "Fill sample details" });
      sampleBtn.addEventListener("click", function () {
        nameF.input.value = "Alex Morgan";
        phoneF.input.value = "555-0142";
        zipF.input.value = "28401";
        err.hidden = true;
      });
      ctrl.appendChild(submitBtn);
      ctrl.appendChild(sampleBtn);
      form.appendChild(ctrl);

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = nameF.input.value.trim();
        var phone = phoneF.input.value.trim();
        var zip = zipF.input.value.trim();
        var digits = phone.replace(/\D/g, "");
        var msg = "";
        var target = null;
        if (name.length < 2) { msg = "Please enter your name."; target = nameF.input; }
        else if (digits.length < 7) { msg = "Please enter a phone number with at least 7 digits (555-0142 is fine for this demo)."; target = phoneF.input; }
        else if (!/^\d{5}$/.test(zip)) { msg = "Please enter a 5-digit ZIP code (for example 28401)."; target = zipF.input; }
        if (msg) {
          err.textContent = msg;
          err.hidden = false;
          if (target) target.focus();
          return;
        }
        var row = form.closest(".msg");
        if (row && row.parentNode) row.parentNode.removeChild(row);
        userSay(name + " \u00b7 " + phone + " \u00b7 " + zip);
        var details = {
          name: name, phone: phone, zip: zip,
          range: rangeText(r) + (r.unit ? " " + r.unit : ""),
          summary: r.summary
        };
        runBot(function () { return summaryCard(details); }, 260);
      });

      return h("div", { class: "bubble card lead-card" }, form);
    }

    function summaryCard(d) {
      var body = h("div", { class: "card-body" });
      body.appendChild(h("div", { class: "card-kicker", text: "Request summary \u00b7 demo only" }));
      body.appendChild(h("p", { class: "card-q", text: "Thanks, " + d.name + " \u2014 here is what would be sent to " + t.business + ":" }));
      var dl = h("dl", { class: "summary" });
      function row(k, v) { dl.appendChild(h("div", {}, h("dt", { text: k }), h("dd", { text: v }))); }
      row("Estimate", d.range);
      row("Details", d.summary);
      row("Name", d.name);
      row("Phone", d.phone);
      row("ZIP", d.zip);
      body.appendChild(dl);
      body.appendChild(h("div", { class: "demo-flag", text: "This is a demo: nothing is sent. No data leaves your browser and no request was created." }));
      var ctrl = h("div", { class: "card-controls card-actions" });
      var again = h("button", { type: "button", class: "btn btn-primary", text: "Try another estimate" });
      again.addEventListener("click", function () { startFlow(); });
      ctrl.appendChild(again);
      body.appendChild(ctrl);
      return h("div", { class: "bubble card result" }, body);
    }

    function reset() {
      gen++;
      queue = Promise.resolve();
      hideTyping();
      logEl.textContent = "";
      flow = null;
      setEstimateChip(false);
      appendBotNow(h("div", { class: "bubble", text: t.greeting }));
    }

    reset();
    return { ask: ask };
  }

  /* ------------------------------------------------------------------ */
  /* Left info column                                                    */
  /* ------------------------------------------------------------------ */

  function renderInfo(container, t, api) {
    if (!container) return;

    var card = h("div", { class: "info-card business-card" });
    card.appendChild(h("div", { class: "bc-head" },
      h("span", { class: "icon-tile sm", html: t.icon }),
      h("div", {}, h("strong", { text: t.business }), h("br"), h("span", { class: "bc-tag", text: "Sample business \u00b7 fictional" }))
    ));
    card.appendChild(h("p", { class: "bc-blurb", text: t.blurb }));
    var meta = h("ul", { class: "bc-meta" });
    var phoneLi = h("li", {}, h("span", { text: "Phone" }));
    var phWrap = h("span", {});
    phWrap.appendChild(h("a", { href: "tel:" + t.phone.replace(/\D/g, ""), text: t.phone }));
    phWrap.appendChild(h("em", { text: "demo number" }));
    phoneLi.appendChild(phWrap);
    meta.appendChild(phoneLi);
    meta.appendChild(h("li", {}, h("span", { text: "Hours" }), h("b", { text: t.hours })));
    meta.appendChild(h("li", {}, h("span", { text: "Area" }), h("b", { text: t.area })));
    card.appendChild(meta);
    var svc = h("ul", { class: "bc-services" });
    t.services.forEach(function (s) { svc.appendChild(h("li", { text: s })); });
    card.appendChild(svc);
    container.appendChild(card);

    var faqCard = h("div", { class: "info-card faq-card" });
    faqCard.appendChild(h("h2", { class: "info-title" }, "Sample FAQ", h("span", { class: "count", text: String(t.faq.length) })));
    faqCard.appendChild(h("p", { class: "info-sub", text: "Tap a question to ask it in the chat." }));
    var list = h("div", { class: "faq-list" });
    t.faq.forEach(function (item) {
      var b = h("button", { type: "button", class: "faq-q", text: item.q });
      b.addEventListener("click", function () {
        api.ask(item.q);
        if (window.matchMedia && window.matchMedia("(max-width: 940px)").matches) {
          var chat = document.getElementById("chat-root");
          if (chat && chat.scrollIntoView) chat.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        }
      });
      list.appendChild(b);
    });
    faqCard.appendChild(list);
    container.appendChild(faqCard);

    var about = h("div", { class: "info-card about-card" });
    about.appendChild(h("h2", { class: "info-title" }, "About this demo"));
    var p1 = h("p", {});
    p1.appendChild(h("strong", { text: "Fictional sample business. " }));
    p1.appendChild(document.createTextNode("Answers come only from the sample FAQ above, matched by a rules-only engine that runs in your browser. Nothing is sent or stored, and the prices are illustrations from an invented 2026 price table."));
    about.appendChild(p1);
    about.appendChild(h("p", { text: "In the real build, your own FAQ and price table replace these, the lead form goes to your email (or Google Sheets + Telegram), and AI mode with your own key handles paraphrased questions." }));
    about.appendChild(h("p", { text: "Demo mode: nothing is sent." }));
    container.appendChild(about);
  }

  window.NorthlineDemo = { mount: mount };
})();
