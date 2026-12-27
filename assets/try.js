/* Northline Live Demo Wall — "Paste Your FAQ Tester".
   Parses Q:/A: text in the browser and answers questions with the same rules-only engine
   used by the trade demos. Nothing is sent or stored. */
(function () {
  "use strict";

  var NL = window.NLFAQ;
  if (!NL) return;
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  var SAMPLES = {
    plumbing: {
      name: "Riverbend Plumbing (sample)",
      text: [
        "Q: Do you charge for estimates?",
        "A: Estimates are free for replacement projects such as water heaters, repipes and sewer line work. For smaller repairs we charge an $89 diagnostic fee, which is waived when you approve the repair.",
        "",
        "Q: What areas do you serve?",
        "A: We serve the greater Cedar Grove area, including Lakeside, Brookfield and Riverside \u2014 about a 25-mile radius. There is no trip charge inside that area.",
        "",
        "Q: Do you offer emergency service?",
        "A: Yes. We answer emergency calls 24/7 for burst pipes, no hot water, sewer backups and gas leaks. Emergency dispatch typically arrives within 90 minutes.",
        "",
        "Q: How much does a water heater replacement cost?",
        "A: A standard 50-gallon gas or electric water heater replacement runs $1,450 to $2,400 installed, depending on tank size, code upgrades and whether the unit is in an attic or basement.",
        "",
        "Q: Do you offer financing?",
        "A: Yes. We offer 0% APR for 12 months on approved credit for projects over $1,000, plus longer monthly payment plans. Checking your options is free and does not affect your credit score.",
        "",
        "Q: Are you licensed and insured?",
        "A: Yes. We are a fully licensed master-plumber company with $2M general liability insurance and workers' compensation coverage for every technician on your property.",
        "",
        "Q: How long does it take to fix a leaking pipe?",
        "A: Most leaks behind a wall or under a sink are repaired in one to three hours. If the leak has damaged drywall, we can recommend a drywall repair partner and include that in the written quote.",
        "",
        "Q: What do you charge for drain cleaning?",
        "A: A standard main-line drain clearing is $189 to $320 depending on the blockage and access point. Camera inspection is $149, waived if you approve recommended repairs.",
        "",
        "Q: Do you guarantee your work?",
        "A: Yes. All repairs come with a 2-year workmanship warranty and water heaters carry a 6-year manufacturer tank warranty plus our 2-year labor warranty.",
        "",
        "Q: What payment methods do you accept?",
        "A: We accept all major credit cards, debit cards, checks and bank transfers. Payment is due when the work is completed, and we never ask for cash up front."
      ].join("\n")
    },
    landscaping: {
      name: "Greenline Lawn Care (sample)",
      text: [
        "Q: Do you offer weekly lawn maintenance?",
        "A: Yes. Weekly mowing, edging and blowing starts at $45 per visit for a typical quarter-acre yard. Biweekly service is also available for $55 per visit.",
        "",
        "Q: What is included in a lawn care visit?",
        "A: Each visit includes mowing at the proper height, edging along walks and driveways, string trimming, and blowing off hard surfaces. Clippings are mulched back into the lawn.",
        "",
        "Q: Do you service commercial properties?",
        "A: Yes. We maintain lawns and grounds for small offices, apartment communities and HOAs, with monthly invoicing and a dedicated crew.",
        "",
        "Q: How much does yard cleanup cost?",
        "A: Spring and fall cleanup typically runs $180 to $450 depending on yard size, leaf volume and how much pruning is needed.",
        "",
        "Q: What areas do you serve?",
        "A: We serve Lakeside, Cedar Grove and Brookfield. Yards farther than 20 miles from Lakeside may carry a small travel fee.",
        "",
        "Q: Do you guarantee your lawn care?",
        "A: Yes. If you are not happy with a visit, tell us within 48 hours and we will come back and re-service the lawn at no charge.",
        "",
        "Q: Do you offer aeration and overseeding?",
        "A: Yes. Core aeration and overseeding runs $0.18 to $0.25 per square foot, usually performed in early fall.",
        "",
        "Q: What happens when it rains?",
        "A: If rain prevents mowing on your scheduled day, we move your visit to the next available dry day at no extra charge."
      ].join("\n")
    }
  };

  var textarea = document.getElementById("faq-text");
  var countEl = document.getElementById("faq-count");
  var timeEl = document.getElementById("engine-time");
  var logEl = document.getElementById("try-log");
  var chipsEl = document.getElementById("try-chips");
  var form = document.getElementById("try-form");
  var input = document.getElementById("try-input");
  var sampleBtns = document.querySelectorAll("[data-sample]");
  if (!textarea || !logEl || !form || !input) return;

  var engine = new NL.FAQEngine([]);
  var pairs = [];
  var typingEl = null;
  var timer = null;

  function h(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k === "html") node.innerHTML = v;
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

  function scrollEnd() { logEl.scrollTop = logEl.scrollHeight; }

  function addSys(text) {
    logEl.appendChild(h("div", { class: "sys-note", text: text }));
    scrollEnd();
  }

  function botRow(bubble) {
    return h("div", { class: "msg bot" },
      h("span", { class: "avatar", html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>' }),
      bubble
    );
  }

  function addBot(bubble) {
    if (typingEl) { typingEl.remove(); typingEl = null; }
    logEl.appendChild(botRow(bubble));
    scrollEnd();
  }

  function addUser(text) {
    if (typingEl) { typingEl.remove(); typingEl = null; }
    logEl.appendChild(h("div", { class: "msg user" }, h("div", { class: "bubble", text: text })));
    scrollEnd();
  }

  function showTyping() {
    if (typingEl) return;
    typingEl = h("div", { class: "msg bot typing-row", "aria-hidden": "true" },
      h("span", { class: "avatar", html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>' }),
      h("div", { class: "bubble typing" }, h("span"), h("span"), h("span"))
    );
    logEl.appendChild(typingEl);
    scrollEnd();
  }

  function greetingBubble() {
    return h("div", { class: "bubble", text: "Hi \u2014 I'm a rules-only FAQ bot. I answer only from the text on the left. Load a sample or paste your own Q&A, then ask me anything." });
  }

  function resetChat(note) {
    logEl.textContent = "";
    typingEl = null;
    logEl.appendChild(botRow(greetingBubble()));
    if (note) addSys(note);
  }

  /* ---- FAQ loading ---- */
  function rebuild(opts) {
    var next = NL.parse(textarea.value);
    var changed = next.length !== pairs.length;
    pairs = next;
    engine = new NL.FAQEngine(pairs);
    countEl.textContent = pairs.length + " Q&A parsed";
    timeEl.textContent = "";
    renderChips();
    if (opts && opts.announce && changed) {
      addSys(pairs.length ? "FAQ updated \u00b7 " + pairs.length + " Q&A loaded" : "No Q&A found yet \u2014 add lines like Q: \u2026 / A: \u2026");
    }
    if (opts && opts.note) addSys(opts.note);
  }

  function renderChips() {
    chipsEl.textContent = "";
    if (!pairs.length) {
      chipsEl.appendChild(h("span", { class: "match-q", text: "Suggestions from your FAQ will appear here." }));
      return;
    }
    pairs.slice(0, 6).forEach(function (p) {
      var label = p.q.length > 46 ? p.q.slice(0, 44).trim() + "\u2026" : p.q;
      var b = h("button", { type: "button", class: "chip", text: label });
      b.addEventListener("click", function () { ask(p.q); });
      chipsEl.appendChild(b);
    });
  }

  /* ---- asking ---- */
  function ask(q) {
    q = String(q || "").trim();
    if (!q) return;
    addUser(q);
    var t0 = (window.performance && window.performance.now) ? window.performance.now() : Date.now();
    var res = engine.ask(q);
    var t1 = (window.performance && window.performance.now) ? window.performance.now() : Date.now();
    var dt = t1 - t0;
    timeEl.textContent = "answered in " + (dt < 1 ? dt.toFixed(2) : dt.toFixed(1)) + " ms";
    showTyping();
    setTimeout(function () {
      if (res.ok) {
        var bubble = h("div", { class: "bubble" });
        bubble.appendChild(h("div", { class: "match-meta" },
          h("span", { class: "match-badge", text: "Match " + res.confidence + "%" }),
          h("span", { class: "match-q", text: "Matched: " + res.q })
        ));
        bubble.appendChild(h("p", { text: res.a }));
        addBot(bubble);
      } else {
        var nb = h("div", { class: "bubble nomatch" });
        nb.appendChild(h("div", { class: "match-meta" }, h("span", { class: "match-badge", text: "Not covered" })));
        if (res.reason === "no-faq") {
          nb.appendChild(h("p", { text: "No FAQ is loaded yet. Paste Q: / A: lines on the left, or tap a sample button." }));
        } else if (res.reason === "empty") {
          nb.appendChild(h("p", { text: "Try a real question \u2014 type one below, or tap a suggestion from your FAQ." }));
        } else {
          nb.appendChild(h("p", { text: "I can't find an answer to that in this FAQ, so I don't guess." }));
          if (res.best) {
            nb.appendChild(h("p", { class: "closest", text: "Closest question: \u201c" + res.best.pair.q + "\u201d \u2014 " + res.confidence + "%, below the 40% match threshold." }));
          }
          nb.appendChild(h("p", { class: "closest", text: "In a real build this is the moment the bot offers a call button or a short lead form instead of guessing." }));
        }
        addBot(nb);
      }
    }, reduceMotion ? 20 : 240);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q) return;
    input.value = "";
    ask(q);
  });

  textarea.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () { rebuild({ announce: true }); }, 220);
  });

  sampleBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-sample");
      clearTimeout(timer);
      if (key === "clear") {
        textarea.value = "";
        rebuild({});
        resetChat("FAQ cleared \u00b7 paste your own Q&A or load a sample");
        timeEl.textContent = "";
      } else if (SAMPLES[key]) {
        textarea.value = SAMPLES[key].text;
        rebuild({});
        resetChat("Sample loaded \u00b7 " + SAMPLES[key].name + " \u00b7 " + pairs.length + " Q&A");
      }
      textarea.focus();
    });
  });

  /* ---- boot ---- */
  textarea.value = SAMPLES.plumbing.text;
  rebuild({});
  resetChat("Sample loaded \u00b7 " + SAMPLES.plumbing.name + " \u00b7 " + pairs.length + " Q&A");
})();
