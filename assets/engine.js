/*!
 * Northline rules-only FAQ engine.
 * Zero dependencies, zero network: every answer is computed in the visitor's browser
 * from the Q&A pairs it is given. Exposes window.NLFAQ.
 */
(function (root) {
  'use strict';

  var STOP = new Set(
    ('a an the and or but if then else when while of to in on at by for with from into over under again further once ' +
     'here there all any both each few more most other some such no nor not only own same so than too very can will ' +
     'just should now i me my myself we our ours ourselves you your yours yourself yourselves he him his himself she her ' +
     'hers herself it its itself they them their theirs themselves what which who whom whose this that these those am is ' +
     'are was were be been being have has had having do does did doing would could ought might must shall may ' +
     'dont doesnt didnt isnt arent wasnt werent wont cant couldnt shouldnt wouldnt havent hasnt hadnt im ive id ill ' +
     'youre youve youll youd hes shes its thats theres whats whos lets please thanks thank hello hi hey also about ' +
     'tell know need needs needed want get got give show explain many much more go going gone come coming work works working company companies ' +
     'cover covers covered offer offers offered provide provides provided sell sells carry carries handle handles deal deals ' +
     'thing things kind kinds sort way ways type types actually really exactly currently still even ever always usually ' +
     'typically anyone everyone someone somebody anybody').split(/\s+/)
  );

  // Words that should match each other are mapped to one canonical term.
  var SYN_GROUPS = [
    ['price', 'cost', 'costs', 'pricing', 'priced', 'rate', 'rates', 'fee', 'fees', 'charge', 'charges', 'expensive'],
    ['estimate', 'estimates', 'quote', 'quotes', 'quotation', 'quotations', 'ballpark', 'bid', 'bids'],
    ['book', 'booking', 'schedule', 'scheduling', 'appointment', 'appointments', 'visit', 'visits', 'reserve', 'reservation', 'consultation'],
    ['area', 'serve', 'serves', 'served', 'serving', 'location', 'locations', 'city', 'cities', 'town', 'towns', 'zip', 'zips', 'nearby', 'near', 'county', 'region', 'radius'],
    ['travel', 'travels', 'traveling', 'travelling', 'far', 'distance', 'miles', 'mile'],
    ['warranty', 'warranties', 'guarantee', 'guarantees', 'guaranteed'],
    ['insurance', 'claim', 'claims', 'adjuster', 'adjusters'],
    ['finance', 'financing', 'loan', 'loans', 'payment', 'payments', 'pay', 'installment', 'installments'],
    ['hours', 'open', 'opens', 'opening', 'available', 'availability'],
    ['emergency', 'urgent', 'asap', 'tonight', 'rush', 'sameday', 'afterhours'],
    ['clean', 'cleaning', 'cleaner', 'cleaners', 'cleanings', 'cleaned'],
    ['move', 'moving', 'mover', 'movers', 'relocation', 'relocate'],
    ['roof', 'roofing', 'roofer', 'roofers', 'roofs'],
    ['shingle', 'shingles', 'asphalt'],
    ['replace', 'replaces', 'replacing', 'replaced', 'replacement', 'replacements'],
    ['repair', 'repairs', 'repairing', 'repaired', 'fix', 'fixes', 'fixing', 'fixed', 'mend', 'patch'],
    ['install', 'installs', 'installing', 'installed', 'installation', 'installations'],
    ['ac', 'aircon'],
    ['cancel', 'cancellation', 'cancellations', 'reschedule', 'rescheduling', 'refund', 'refunds'],
    ['duration', 'long', 'fast', 'quick', 'soon', 'timeline', 'take'],
    ['licensed', 'license', 'insured', 'bonded', 'certified', 'vetted', 'checked'],
    ['supplies', 'equipment', 'products', 'tools', 'supply'],
    ['packing', 'pack', 'boxes', 'packaging', 'packed'],
    ['weekend', 'saturday', 'sunday', 'weekends'],
    ['maintenance', 'tuneup', 'tune', 'checkup', 'inspection', 'inspections', 'tuneups'],
    ['pet', 'pets', 'dog', 'dogs', 'cat', 'cats']
  ];

  var SYN = Object.create(null);
  SYN_GROUPS.forEach(function (group) {
    var canon = group[0];
    group.forEach(function (w) { SYN[w] = canon; });
  });

  function stem(w) {
    if (w.length < 4) return w;
    if (w.length > 4 && w.charAt(w.length - 1) === 's' && w.slice(-2) !== 'ss' && w.slice(-2) !== 'us' && w.slice(-2) !== 'is') {
      w = w.slice(0, -1);
    }
    if (w.length > 5 && w.slice(-3) === 'ing') {
      w = w.slice(0, -3);
      if (/([b-df-hj-np-tv-z])\1$/.test(w)) w = w.slice(0, -1);
    } else if (w.length > 4 && w.slice(-2) === 'ed') {
      w = w.slice(0, -2);
      if (/([b-df-hj-np-tv-z])\1$/.test(w)) w = w.slice(0, -1);
    }
    return w;
  }

  function canonical(word) {
    if (SYN[word]) return SYN[word];
    var s = stem(word);
    if (SYN[s]) return SYN[s];
    return s;
  }

  function normalize(text) {
    return String(text == null ? '' : text).toLowerCase()
      .replace(/[\u2018\u2019\u02bc`]/g, "'")
      .replace(/[^\p{L}\p{N}'\s-]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokenize(text) {
    var t = normalize(text)
      .replace(/\bhow much\b/g, 'price')
      .replace(/\bhow long\b/g, 'duration')
      .replace(/\bhow far\b/g, 'travel')
      .replace(/\bhow (?:often|many times)\b/g, 'often')
      .replace(/\bhow soon\b/g, 'duration')
      .replace(/\bair ?condition(?:ing|er)s?\b/g, 'ac')
      .replace(/\bdo you (?:guys |all )?(?:offer|have|provide)\b/g, ' ')
      .replace(/\bcan i\b/g, ' ')
      .replace(/\bcan you\b/g, ' ')
      .replace(/\bis there\b/g, ' ')
      .replace(/\bare there\b/g, ' ')
      .replace(/\bwhat (?:is|are)\b/g, ' ')
      .replace(/\bwhats\b/g, ' ')
      .replace(/\bdoes (?:it|this)\b/g, ' ')
      .replace(/\bdo you\b/g, ' ');
    var raw = t.split(/[\s-]+/);
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var w = raw[i].replace(/^'+|'+$/g, '');
      if (!w) continue;
      w = w.replace(/'s$/, '').replace(/'/g, '');
      if (!w || STOP.has(w)) continue;
      var c = canonical(w);
      if (!c || c.length < 2 || STOP.has(c)) continue;
      out.push(c);
    }
    return out;
  }

  /* ---------------- FAQEngine ---------------- */

  function FAQEngine(pairs, opts) {
    var list = [];
    (pairs || []).forEach(function (p) {
      var q = String((p && p.q) || '').trim();
      var a = String((p && p.a) || '').trim();
      if (q && a) list.push({ q: q, a: a });
    });
    this.pairs = list;
    this.minScore = (opts && typeof opts.minScore === 'number') ? opts.minScore : 0.4;
    this._build();
  }

  FAQEngine.prototype._build = function () {
    var df = Object.create(null);
    var n = this.pairs.length;
    this.pairs.forEach(function (p) {
      var qt = tokenize(p.q);
      var at = tokenize(p.a);
      var w = Object.create(null);
      var qw = Object.create(null);
      qt.forEach(function (t) { w[t] = 2; qw[t] = 2; });
      at.forEach(function (t) { if (!(t in w)) w[t] = 1; });
      p._w = w;
      p._qw = qw;
      p._count = Object.keys(w).length;
      Object.keys(w).forEach(function (t) { df[t] = (df[t] || 0) + 1; });
    });
    this._df = df;
    this._n = n;
    var self = this;
    this.pairs.forEach(function (p) {
      var sum = 0;
      Object.keys(p._qw).forEach(function (t) { sum += self._idf(t); });
      p._qSum = sum;
    });
  };

  FAQEngine.prototype._idf = function (t) {
    var df = this._df[t] || 0;
    var base = Math.log(1 + (this._n + 1) / (df + 0.5)) + 0.4;
    // Words the FAQ has never seen cannot help pick a pair — count them heavily against coverage.
    return df === 0 ? base * 1.25 : base;
  };

  function exactKey(text) {
    return String(text == null ? '' : text).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim();
  }

  FAQEngine.prototype.ask = function (query) {
    var raw = String(query == null ? '' : query).trim();
    if (!this.pairs.length) {
      return { ok: false, reason: 'no-faq', query: raw, score: 0, confidence: 0, best: null };
    }
    // Fast path: the visitor typed one of the FAQ questions word for word.
    var qKey = exactKey(raw);
    if (qKey) {
      for (var k = 0; k < this.pairs.length; k++) {
        if (exactKey(this.pairs[k].q) === qKey) {
          var p0 = this.pairs[k];
          return { ok: true, query: raw, score: 1, confidence: 99, matched: [], best: { index: k, pair: p0, score: 1, matched: [] }, index: k, q: p0.q, a: p0.a };
        }
      }
    }
    var toks = tokenize(raw);
    var uniq = [];
    var seen = Object.create(null);
    toks.forEach(function (t) {
      if (!seen[t]) { seen[t] = 1; uniq.push(t); }
    });
    if (!uniq.length) {
      return { ok: false, reason: 'empty', query: raw, score: 0, confidence: 0, best: null };
    }
    var self = this;
    var total = 0;
    var qw = uniq.map(function (t) {
      var w = self._idf(t);
      total += w;
      return { t: t, w: w };
    });
    var best = null;
    this.pairs.forEach(function (p, i) {
      var hit = 0;
      var qHit = 0;
      var matched = [];
      qw.forEach(function (item) {
        if (p._w[item.t]) {
          // Words from the question text matter more than words only found in the answer.
          var mult = p._w[item.t] === 2 ? 1 : 0.4;
          hit += item.w * mult;
          if (p._w[item.t] === 2) qHit += item.w;
          matched.push(item.t);
        }
      });
      if (!matched.length) return;
      // coverage: how much of the question the entry explains
      // recall:   how much of the entry's own question the visitor asked about
      var coverage = hit / total;
      var recall = p._qSum > 0 ? Math.min(1, qHit / p._qSum) : 0;
      // Slightly prefer compact entries when scores are otherwise tied.
      var brevity = 1 - 0.03 * Math.min(1, Math.max(0, p._count - 8) / 24);
      var score = Math.min(1, coverage * (0.8 + 0.2 * recall) * brevity);
      if (!best || score > best.score) {
        best = { index: i, pair: p, score: score, matched: matched };
      }
    });
    if (!best) {
      return { ok: false, reason: 'nomatch', query: raw, score: 0, confidence: 0, best: null };
    }
    var conf = Math.max(1, Math.min(99, Math.round(best.score * 100)));
    if (best.score < this.minScore) {
      return { ok: false, reason: 'low', query: raw, score: best.score, confidence: conf, best: best, matched: best.matched };
    }
    return {
      ok: true, query: raw, score: best.score, confidence: conf, matched: best.matched,
      best: best, index: best.index, q: best.pair.q, a: best.pair.a
    };
  };

  /* ---------------- FAQ text parser ---------------- */

  function parseFAQ(text) {
    var src = String(text == null ? '' : text).replace(/\r\n?/g, '\n').trim();
    if (!src) return [];
    var hasMarkers = /^\s*(?:q(?:uestion)?|a(?:nswer)?)\s*[:.)\-]/im.test(src);
    var pairs = [];
    var i, cur, field, line, mq, ma;

    if (hasMarkers) {
      var lines = src.split('\n');
      cur = null; field = null;
      for (i = 0; i < lines.length; i++) {
        line = lines[i].trim();
        mq = line.match(/^(?:q(?:uestion)?)\s*[:.)\-]\s*(.*)$/i);
        ma = line.match(/^(?:a(?:nswer)?)\s*[:.)\-]\s*(.*)$/i);
        if (mq) {
          if (cur && cur.q && cur.a) pairs.push(cur);
          cur = { q: mq[1].trim(), a: '' };
          field = 'q';
        } else if (ma) {
          if (!cur) cur = { q: '', a: '' };
          cur.a = cur.a ? (cur.a + ' ' + ma[1].trim()) : ma[1].trim();
          field = 'a';
        } else if (line === '') {
          if (cur && cur.q && cur.a) { pairs.push(cur); cur = null; field = null; }
        } else if (cur) {
          if (field === 'a') cur.a += (cur.a ? ' ' : '') + line;
          else cur.q += (cur.q ? ' ' : '') + line;
        }
      }
      if (cur && cur.q && cur.a) pairs.push(cur);
      return pairs.filter(function (p) { return p.q && p.a; });
    }

    // No Q:/A: markers — a line that ends with "?" starts a question; lines after it are its answer.
    var rawLines = src.split('\n');
    cur = null;
    for (i = 0; i < rawLines.length; i++) {
      line = rawLines[i].trim();
      if (!line) continue;
      var clean = line.replace(/^(?:\d+\s*[.)]|[-*\u2022])\s*/, '');
      if (clean.slice(-1) === '?' && (!cur || cur.a)) {
        if (cur && cur.q && cur.a) pairs.push(cur);
        cur = { q: clean, a: '' };
      } else if (cur) {
        cur.a += (cur.a ? ' ' : '') + clean;
      }
    }
    if (cur && cur.q && cur.a) pairs.push(cur);
    return pairs.filter(function (p) { return p.q && p.a; });
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  root.NLFAQ = {
    FAQEngine: FAQEngine,
    parse: parseFAQ,
    tokenize: tokenize,
    escapeHtml: escapeHtml,
    normalize: normalize
  };
})(typeof window !== 'undefined' ? window : this);
