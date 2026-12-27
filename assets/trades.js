/* Northline Live Demo Wall — sample business data (fictional), FAQ pairs and price tables.
   All four businesses are invented samples. Prices are illustrations, not offers. */
(function () {
  "use strict";

  function commas(n) {
    var neg = n < 0;
    var s = String(Math.round(Math.abs(n)));
    var out = "";
    while (s.length > 3) { out = "," + s.slice(-3) + out; s = s.slice(0, -3); }
    return (neg ? "-" : "") + s + out;
  }
  function money(n) { return "$" + commas(n); }
  function roundTo(x, step) { return Math.round(x / step) * step; }
  function minus(v) { return "\u2212" + money(v); }
  function plus(v) { return "+" + money(v); }
  function list(v) { return commas(v); }

  var ICONS = {
    roof: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 11.5 12 4l9.5 7.5"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M10 20v-5h4v5"/></svg>',
    hvac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2.2"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/></svg>',
    cleaning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5l1.7 4.8 4.8 1.7-4.8 1.7L10 16.5l-1.7-4.8L3.5 10l4.8-1.7z"/><path d="M18 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>',
    moving: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.5h11V16h-11z"/><path d="M13.5 9.5h4l3 3V16h-7z"/><circle cx="6.5" cy="18" r="1.8"/><circle cx="16.5" cy="18" r="1.8"/></svg>'
  };

  var TRADES = {};

  /* ============================ ROOFING ============================ */
  TRADES.roofing = {
    key: "roofing",
    trade: "Roofing",
    business: "Northline Roofing",
    icon: ICONS.roof,
    phone: "555-0101",
    blurb: "A licensed roofing crew serving the greater Lakeside area. Free inspections, clear written quotes and no pressure.",
    hours: "Mon\u2013Sat 7am\u20137pm \u00b7 24/7 storm tarping",
    area: "Lakeside + surrounding counties (25-mile radius)",
    services: [
      "Roof replacement \u2014 asphalt, metal, tile",
      "Leak repair and storm damage",
      "Insurance claim support",
      "Free roof inspections"
    ],
    greeting: "Hi! I'm the Northline Roofing demo assistant. Ask me about roof costs, service area, warranty or insurance claims \u2014 or tap Instant estimate for a ballpark in 4 quick taps.",
    quick: [
      ["Roof replacement cost", "How much does a roof replacement cost?"],
      ["Do you serve my area?", "What areas do you serve?"],
      ["Insurance claims", "Do you help with insurance claims for storm damage?"],
      ["Warranty", "What warranty do you offer?"],
      ["Leak repair", "Can you repair a leak?"],
      ["Financing", "Do you offer financing?"]
    ],
    faq: [
      { q: "How much does a roof replacement cost?",
        a: "Most asphalt shingle roofs cost between $7,000 and $12,000 for a 1,500\u20132,500 sq ft home, depending on pitch, layers of old shingles and material. Metal runs $15,000\u2013$28,000 and tile $18,000\u2013$35,000. Use the Instant estimate button for a ballpark from our 2026 price table \u2014 the final price is set after a free inspection." },
      { q: "Do you offer free roof inspections?",
        a: "Yes. Inspections and written quotes are free within our service area. We send photos of anything we find and never pressure you to sign on the spot." },
      { q: "What areas do you serve?",
        a: "We serve Lakeside, Cedar Grove, Brookfield and the surrounding counties within a 25-mile radius of Lakeside. If you are just outside that range, ask us \u2014 we usually can still help." },
      { q: "Do you help with insurance claims for storm damage?",
        a: "Yes. We document hail and wind damage, meet your adjuster on site, and provide the scope and photos your insurer needs. You pay your deductible only; we never ask you to pay us directly for the covered portion." },
      { q: "What warranty do you offer?",
        a: "All new roofs include a 10-year workmanship warranty and the manufacturer's material warranty (25\u201350 years depending on the shingle). Repairs come with a 2-year workmanship warranty." },
      { q: "Can you repair a leak?",
        a: "Yes. Most leak repairs cost $350\u2013$900, including flashing, pipe boots and minor decking. We can often get to you within 48 hours, and we offer emergency tarping after storms." },
      { q: "Do you offer financing?",
        a: "Yes. We offer 0% APR for 12 months on approved credit, or monthly plans up to 10 years. Ask for details during your free inspection \u2014 checking your options does not affect your credit score." },
      { q: "How long does a roof replacement take?",
        a: "Most single-family homes are torn off and re-roofed in one to two days, weather permitting. Larger or steeper roofs can take three days. We protect landscaping and haul away all debris." },
      { q: "What roofing materials do you install?",
        a: "We install asphalt shingles (architectural), standing-seam metal, clay and concrete tile, and synthetic underlayment. We are certified installers for two major shingle brands." },
      { q: "How long does a new roof last?",
        a: "Architectural asphalt shingles last 20\u201330 years, standing-seam metal 40\u201360 years, and tile 50+ years. Proper attic ventilation and flashing work are the biggest factors in how long it lasts." },
      { q: "Do you take care of permits?",
        a: "Yes. We pull the required building permits and schedule the inspection for you. Permit fees are included in your written quote." },
      { q: "Should I repair or replace my roof?",
        a: "If your roof is under 15 years old and damage is localized, a repair usually makes sense. If it is over 20 years old, has sagging, widespread curling or multiple leaks, replacement is usually more cost-effective. A free inspection will give you a clear answer." }
    ],
    estimate: {
      name: "roof replacement",
      cta: "Get a firm quote",
      intro: "Let's get you a ballpark for a roof replacement. Four quick taps \u2014 no contact details needed yet.",
      steps: [
        { id: "area", type: "range", prompt: "About how big is your roof?", sub: "Drag the slider or tap a size. A typical 3-bedroom home is about 2,000 sq ft of roof.",
          min: 1000, max: 4000, step: 100, value: 2000,
          presets: [{ label: "1,200", value: 1200 }, { label: "2,000", value: 2000 }, { label: "3,000", value: 3000 }],
          fmt: function (v) { return list(v) + " sq ft"; } },
        { id: "pitch", type: "choices", prompt: "How steep is the roof?",
          options: [
            { value: "low", label: "Low", hint: "Walkable \u2014 most ranch homes" },
            { value: "medium", label: "Medium", hint: "Most two-story homes" },
            { value: "steep", label: "Steep", hint: "Hard to walk \u2014 needs extra safety gear" }
          ] },
        { id: "material", type: "choices", prompt: "Which material do you want?",
          options: [
            { value: "asphalt", label: "Asphalt shingles", hint: "Most common \u00b7 20\u201330 year life" },
            { value: "metal", label: "Standing-seam metal", hint: "40\u201360 year life" },
            { value: "tile", label: "Clay or concrete tile", hint: "50+ year life \u00b7 heavy" }
          ] },
        { id: "stories", type: "choices", prompt: "How many stories is the house?",
          options: [
            { value: 1, label: "Single story", hint: "One level" },
            { value: 2, label: "Two stories", hint: "Extra setup and safety" }
          ] }
      ],
      calc: function (a) {
        var RATE = { asphalt: 3.60, metal: 6.80, tile: 8.90 };
        var PITCH = { low: { m: 1.00, label: "Low pitch", mult: "1.00" }, medium: { m: 1.10, label: "Medium pitch", mult: "1.10" }, steep: { m: 1.25, label: "Steep pitch", mult: "1.25" } };
        var MAT = { asphalt: "Asphalt shingles", metal: "Standing-seam metal", tile: "Clay or concrete tile" };
        var STORY = { 1: { m: 1.00, label: "Single story" }, 2: { m: 1.08, label: "Two stories" } };
        var rate = RATE[a.material];
        var rawBase = a.area * rate;
        var base = Math.max(rawBase, 4500);
        var afterPitch = base * PITCH[a.pitch].m;
        var story = STORY[a.stories];
        var total = afterPitch * story.m;
        var low = roundTo(total * 0.88, 100);
        var high = roundTo(total * 1.12, 100);
        var breakdown = [{ label: list(a.area) + " sq ft \u00d7 $" + rate.toFixed(2) + "/sq ft", value: money(rawBase) }];
        if (rawBase < 4500) breakdown.push({ label: "Minimum job price applied", value: money(base) });
        breakdown.push({ label: PITCH[a.pitch].label + " \u00d7" + PITCH[a.pitch].mult, value: afterPitch > base ? plus(afterPitch - base) : "\u2014" });
        breakdown.push({ label: story.label + " \u00d7" + story.m.toFixed(2), value: total > afterPitch ? plus(total - afterPitch) : "\u2014" });
        var detail = list(a.area) + " sq ft \u00b7 " + PITCH[a.pitch].label + " \u00b7 " + MAT[a.material] + " \u00b7 " + story.label;
        return {
          low: low, high: high, unit: "",
          sub: "Roof replacement \u00b7 " + detail,
          breakdown: breakdown,
          note: "Ballpark from our 2026 price table. Final quote after a free inspection.",
          summary: detail
        };
      }
    },
    lead: {
      title: "Get a firm quote",
      blurb: "Where should we send it? This is a sample form \u2014 nothing is sent.",
      button: "Request my quote"
    }
  };

  /* ============================ HVAC ============================ */
  TRADES.hvac = {
    key: "hvac",
    trade: "HVAC",
    business: "Northline Heating & Air",
    icon: ICONS.hvac,
    phone: "555-0102",
    blurb: "Heating, cooling and indoor air quality for Lakeside homes. Same-day repairs, honest replacement advice.",
    hours: "Mon\u2013Sat 7am\u20137pm \u00b7 24/7 emergency service",
    area: "Lakeside + surrounding communities (30-mile radius)",
    services: [
      "AC & furnace repair",
      "System replacement \u2014 heat pumps, furnaces, AC",
      "Tune-ups & maintenance plans",
      "Duct and thermostat checks"
    ],
    greeting: "Hi! I'm the Northline Heating & Air demo assistant. Ask me about AC costs, tune-ups, emergency service or heat pumps \u2014 or tap Instant estimate for a ballpark.",
    quick: [
      ["New AC or furnace cost", "How much does a new AC or furnace cost?"],
      ["AC not cooling", "Why is my AC not cooling?"],
      ["Emergency service", "Do you offer emergency service?"],
      ["Tune-ups", "How often should I have my system tuned up?"],
      ["Heat pumps", "Do you service heat pumps and mini-splits?"],
      ["Financing", "Do you offer financing on a new system?"]
    ],
    faq: [
      { q: "How much does a new AC or furnace cost?",
        a: "A full system replacement is usually $5,500\u2013$12,500 for a 2,000 sq ft home, depending on system size, efficiency and ductwork. Choose Replacement in the Instant estimate for a ballpark from our 2026 price table \u2014 we confirm after a free in-home assessment." },
      { q: "Why is my AC not cooling?",
        a: "Common causes are a dirty filter, low refrigerant from a leak, a failed capacitor or compressor, or a thermostat setting. Check or replace the filter first, and if that does not fix it, book a repair visit \u2014 diagnostic visits are $89." },
      { q: "Do you offer emergency service?",
        a: "Yes. We offer 24/7 emergency service for no-heat or no-cool calls, with dispatch within about 2 hours in our service area. After-hours emergency calls carry a 35% urgency rate." },
      { q: "How often should I have my system tuned up?",
        a: "We recommend one tune-up a year for each system \u2014 AC in spring and the furnace in fall. Regular maintenance keeps the manufacturer's warranty valid and typically lowers energy use by 5\u201315%." },
      { q: "Do you service heat pumps and mini-splits?",
        a: "Yes. We install and repair all types of heat pumps, including ductless mini-splits, and we are a factory-authorized service provider for two heat-pump brands." },
      { q: "How much is a tune-up?",
        a: "A single-system tune-up and safety check is $129. If you are on a maintenance plan ($19 per month), tune-ups are included." },
      { q: "Do you offer financing on a new system?",
        a: "Yes. We offer 0% APR for 18 months on approved credit, or low monthly payments up to 10 years. Qualifying customers can get a monthly payment close to what they already pay for energy." },
      { q: "How long does a new system installation take?",
        a: "Most residential system replacements are completed in one day. Heat pumps or systems that need new ductwork or electrical work can take two to three days." },
      { q: "What brands do you install?",
        a: "We install Carrier, Trane, Lennox, Mitsubishi and Rheem equipment. We recommend the best fit for your home and budget, not just the most expensive option." },
      { q: "What areas do you serve?",
        a: "We serve Lakeside and the surrounding communities within 30 miles, including Cedar Grove, Brookfield and Riverside." },
      { q: "How long does a furnace or AC last?",
        a: "A well-maintained furnace lasts 15\u201320 years and an air conditioner 12\u201318 years. If your system is over 15 years old and needs a major repair, replacement is usually more cost-effective." },
      { q: "Will you check my ducts and thermostat too?",
        a: "Yes. Every replacement estimate includes a load calculation, a visual duct inspection and a thermostat check. Duct sealing, if needed, is quoted separately." }
    ],
    estimate: {
      name: "HVAC",
      cta: "Book a visit",
      intro: "Let's get you a ballpark. Pick the service, then a few quick details \u2014 no contact details needed yet.",
      steps: [
        { id: "service", type: "choices", prompt: "What do you need help with?",
          options: [
            { value: "repair", label: "Repair", hint: "Something isn't working \u00b7 $89 diagnostic visit" },
            { value: "replace", label: "Replacement", hint: "New system installed \u00b7 free in-home assessment" },
            { value: "tuneup", label: "Tune-up", hint: "Maintenance and safety check \u00b7 $129 per system" }
          ] },
        { id: "size", type: "range", when: function (a) { return a.service === "replace"; },
          prompt: "How big is your home?", sub: "Square footage of the heated and cooled area.",
          min: 800, max: 4000, step: 100, value: 2000,
          presets: [{ label: "1,200", value: 1200 }, { label: "2,000", value: 2000 }, { label: "3,000", value: 3000 }],
          fmt: function (v) { return list(v) + " sq ft"; } },
        { id: "age", type: "choices", prompt: "How old is your current system?",
          options: [
            { value: "under5", label: "Under 5 years", hint: "Recent installation" },
            { value: "5-10", label: "5\u201310 years", hint: "Middle of its life" },
            { value: "11-15", label: "11\u201315 years", hint: "Repairs getting more likely" },
            { value: "15plus", label: "Over 15 years", hint: "Nearing end of life" }
          ] },
        { id: "urgency", type: "choices", prompt: "How soon do you need us?",
          options: [
            { value: "today", label: "Today \u2014 emergency", hint: "After-hours dispatch" },
            { value: "week", label: "This week", hint: "Standard scheduling" },
            { value: "flexible", label: "Flexible", hint: "Best price, next available" }
          ] }
      ],
      calc: function (a) {
        var AGE = {
          "under5": { f: 1.00, label: "Under 5 yrs", rep: [180, 420] },
          "5-10": { f: 1.02, label: "5\u201310 yrs", rep: [220, 520] },
          "11-15": { f: 1.05, label: "11\u201315 yrs", rep: [280, 680] },
          "15plus": { f: 1.08, label: "Over 15 yrs", rep: [360, 860] }
        };
        var URG = {
          today: { f: 1.15, repF: 1.35, label: "Today \u00b7 emergency", short: "Emergency today" },
          week: { f: 1.05, repF: 1.08, label: "This week", short: "This week" },
          flexible: { f: 1.00, repF: 1.00, label: "Flexible timing", short: "Flexible" }
        };
        var age = AGE[a.age];
        var urg = URG[a.urgency];

        if (a.service === "replace") {
          var rate = 4.20;
          var rawBase = a.size * rate;
          var base = Math.max(rawBase, 5200);
          var afterAge = base * age.f;
          var total = afterAge * urg.f;
          var low = roundTo(total * 0.90, 100);
          var high = roundTo(total * 1.10, 100);
          var breakdown = [{ label: list(a.size) + " sq ft \u00d7 $" + rate.toFixed(2) + "/sq ft", value: money(rawBase) }];
          if (rawBase < 5200) breakdown.push({ label: "Minimum system price applied", value: money(base) });
          breakdown.push({ label: "System age " + age.label + " \u00d7" + age.f.toFixed(2), value: afterAge > base ? plus(afterAge - base) : "\u2014" });
          breakdown.push({ label: "Timing: " + urg.label + " \u00d7" + urg.f.toFixed(2), value: total > afterAge ? plus(total - afterAge) : "\u2014" });
          var detail = "Full system replacement \u00b7 " + list(a.size) + " sq ft home \u00b7 " + age.label + " system \u00b7 " + urg.label;
          return {
            low: low, high: high, unit: "",
            sub: detail,
            breakdown: breakdown,
            note: "Ballpark for a full system replacement from our 2026 price table. Final quote after a free in-home assessment.",
            summary: detail
          };
        }

        if (a.service === "repair") {
          var diag = 89;
          var rl = age.rep[0] * urg.repF;
          var rh = age.rep[1] * urg.repF;
          var lowR = roundTo(diag + rl, 5);
          var highR = roundTo(diag + rh, 5);
          var detailR = "Repair visit \u00b7 " + age.label + " system \u00b7 " + urg.short;
          return {
            low: lowR, high: highR, unit: "",
            sub: detailR,
            breakdown: [
              { label: "Diagnostic visit", value: "$89" },
              { label: "Typical repair \u00b7 " + age.label + " system", value: money(rl) + " \u2013 " + money(rh) },
              { label: urg.short + " timing \u00d7" + urg.repF.toFixed(2), value: urg.repF === 1 ? "\u2014" : "included above" }
            ],
            note: "Ballpark for a common repair. Your $89 diagnostic fee is waived when you approve the repair.",
            summary: detailR
          };
        }

        // tune-up
        var tBase = 129;
        var tF = a.urgency === "today" ? 1.25 : 1.00;
        var tTotal = tBase * tF;
        var detailT = "Tune-up & safety check \u00b7 1 system \u00b7 " + urg.label;
        return {
          low: roundTo(tTotal, 5), high: roundTo(tTotal * 1.15, 5), unit: "",
          sub: detailT,
          breakdown: [
            { label: "Tune-up & 21-point safety check", value: "$129" },
            { label: "Timing: " + urg.label + " \u00d7" + tF.toFixed(2), value: tF === 1 ? "\u2014" : plus(tTotal - tBase) },
            { label: "Possible minor parts (quoted before any work)", value: "up to " + money(tTotal * 0.15) }
          ],
          note: "Tune-up starts at $129 per system. Older systems may need minor parts \u2014 quoted before any work.",
          summary: detailT
        };
      }
    },
    lead: {
      title: "Book a visit",
      blurb: "Pick a day and we will confirm a 2-hour arrival window. Sample form \u2014 nothing is sent.",
      button: "Request a visit"
    }
  };

  /* ============================ CLEANING ============================ */
  TRADES.cleaning = {
    key: "cleaning",
    trade: "Cleaning",
    business: "Northline Clean",
    icon: ICONS.cleaning,
    phone: "555-0103",
    blurb: "A small local house-cleaning team. Background-checked cleaners, insured, and your supplies stay yours.",
    hours: "Mon\u2013Fri 8am\u20135pm \u00b7 Sat 9am\u20132pm",
    area: "Lakeside, Cedar Grove, Brookfield, Riverside",
    services: [
      "Recurring & one-time home cleaning",
      "Deep cleans and move-in / move-out cleans",
      "Kitchen & bathroom detail cleaning",
      "Add-ons: fridge, oven, windows, laundry"
    ],
    greeting: "Hi! I'm the Northline Clean demo assistant. Ask me what's included, about our cleaners or cancellation policy \u2014 or tap Instant estimate for a ballpark per visit.",
    quick: [
      ["House cleaning cost", "How much does a house cleaning cost?"],
      ["What's included", "What is included in a standard cleaning?"],
      ["Insured & vetted", "Are your cleaners insured and background-checked?"],
      ["Supplies", "Do you bring your own supplies and equipment?"],
      ["Cancellation policy", "What is your cancellation policy?"],
      ["Satisfaction", "What if I am not happy with the clean?"]
    ],
    faq: [
      { q: "How much does a house cleaning cost?",
        a: "Most homes cost $150\u2013$300 per visit. The price depends on the number of bedrooms and bathrooms, how often we come, and extras like inside the oven or fridge. Use the Instant estimate button for a range from our 2026 rate card." },
      { q: "What is included in a standard cleaning?",
        a: "A standard clean includes dusting all reachable surfaces, vacuuming and mopping floors, wiping kitchen counters and cabinet fronts, cleaning sinks, toilets, tubs and showers, emptying trash, and making beds." },
      { q: "Are your cleaners insured and background-checked?",
        a: "Yes. Every clean is done by a trained employee who is background-checked and covered by our $1M liability insurance and bonding." },
      { q: "Do I need to be home during the cleaning?",
        a: "No. Many clients give us entry instructions or a lockbox code. Your cleaner will text you when they arrive and when they finish." },
      { q: "Do you bring your own supplies and equipment?",
        a: "Yes. We bring all cleaning products, HEPA vacuums and microfiber supplies. If you prefer we use your products or eco-friendly options, just let us know." },
      { q: "What is your cancellation policy?",
        a: "You can cancel or reschedule free of charge up to 24 hours before your appointment. Cancellations within 24 hours are charged 50% of the visit price, and a no-show is charged in full." },
      { q: "What about pets?",
        a: "We are happy to work around friendly pets. If your pet is nervous, let us know and we can plan around a crate or a separate room." },
      { q: "Do I need to tidy up before the cleaners arrive?",
        a: "No. Just pick up personal items and valuables from floors and counters so we can clean surfaces thoroughly. Dishes in the sink are fine \u2014 we leave them alone unless you add the dishes add-on." },
      { q: "Do you do commercial cleaning?",
        a: "We are a small local team and focus on residential cleaning. We do clean small offices on a monthly plan \u2014 ask for a quote." },
      { q: "Do you clean carpets and furniture?",
        a: "Routine vacuuming of carpets and rugs is included. Deep carpet extraction and upholstery shampooing are separate services we can quote on request." },
      { q: "What areas do you serve?",
        a: "We serve Lakeside, Cedar Grove, Brookfield and Riverside. All our cleaners live locally, so we can usually fit you in within the same week." },
      { q: "What if I am not happy with the clean?",
        a: "Tell us within 24 hours and we will come back and re-clean the affected areas for free. Your satisfaction is guaranteed." }
    ],
    estimate: {
      name: "house cleaning",
      cta: "Book a cleaning",
      intro: "Let's get you a ballpark per visit. Four quick taps \u2014 no contact details needed yet.",
      steps: [
        { id: "bedrooms", type: "choices", prompt: "How many bedrooms?",
          options: [
            { value: 1, label: "1 bedroom" }, { value: 2, label: "2 bedrooms" }, { value: 3, label: "3 bedrooms" },
            { value: 4, label: "4 bedrooms" }, { value: 5, label: "5+ bedrooms" }
          ] },
        { id: "bathrooms", type: "choices", prompt: "How many bathrooms?",
          options: [
            { value: 1, label: "1 bathroom" }, { value: 2, label: "2 bathrooms" },
            { value: 3, label: "3 bathrooms" }, { value: 4, label: "4+ bathrooms" }
          ] },
        { id: "frequency", type: "choices", prompt: "How often would you like us to clean?",
          options: [
            { value: "once", label: "One-time clean", hint: "No commitment" },
            { value: "monthly", label: "Monthly", hint: "Save 8%" },
            { value: "biweekly", label: "Every 2 weeks", hint: "Save 12%" },
            { value: "weekly", label: "Weekly", hint: "Save 15%" }
          ] },
        { id: "extras", type: "multi", prompt: "Any extras?", sub: "Select all that apply, then tap Next. You can skip this step.",
          options: [
            { value: "fridge", label: "Fridge interior", hint: "+$35" },
            { value: "oven", label: "Oven interior", hint: "+$40" },
            { value: "windows", label: "Interior windows", hint: "+$45" },
            { value: "laundry", label: "Laundry", hint: "+$30" },
            { value: "cabinets", label: "Inside cabinets", hint: "+$50" }
          ] }
      ],
      calc: function (a) {
        var EXTRAS = {
          fridge: { label: "Fridge interior", price: 35 },
          oven: { label: "Oven interior", price: 40 },
          windows: { label: "Interior windows", price: 45 },
          laundry: { label: "Laundry", price: 30 },
          cabinets: { label: "Inside cabinets", price: 50 }
        };
        var FREQ = {
          once: { f: 1.00, label: "One-time clean" },
          monthly: { f: 0.92, label: "Monthly plan" },
          biweekly: { f: 0.88, label: "Every 2 weeks" },
          weekly: { f: 0.85, label: "Weekly plan" }
        };
        var beds = a.bedrooms;
        var baths = a.bathrooms;
        var bedLabel = beds === 5 ? "5+ bedrooms" : beds + (beds === 1 ? " bedroom" : " bedrooms");
        var bathLabel = baths === 4 ? "4+ bathrooms" : baths + (baths === 1 ? " bathroom" : " bathrooms");
        var base = 95 + beds * 25 + baths * 35;
        var freq = FREQ[a.frequency];
        var discounted = base * freq.f;
        var extras = (a.extras || []).map(function (k) { return EXTRAS[k]; }).filter(Boolean);
        var extraSum = extras.reduce(function (s, e) { return s + e.price; }, 0);
        var total = discounted + extraSum;
        var breakdown = [
          { label: "Base: $95 + " + beds + " \u00d7 $25 + " + baths + " \u00d7 $35", value: money(base) },
          { label: freq.label + " \u00d7" + freq.f.toFixed(2), value: freq.f === 1 ? "\u2014" : minus(base - discounted) }
        ];
        if (extras.length) {
          breakdown.push({ label: "Extras: " + extras.map(function (e) { return e.label + " +$" + e.price; }).join(", "), value: plus(extraSum) });
        }
        var detail = bedLabel + " \u00b7 " + bathLabel + " \u00b7 " + freq.label + " \u00b7 " + (extras.length ? extras.map(function (e) { return e.label; }).join(", ") : "no extras");
        return {
          low: roundTo(total * 0.92, 5), high: roundTo(total * 1.08, 5), unit: "per visit",
          sub: detail,
          breakdown: breakdown,
          note: "Estimated per visit from our 2026 rate card. We confirm the final price after a quick walkthrough.",
          summary: detail
        };
      }
    },
    lead: {
      title: "Book a cleaning",
      blurb: "Tell us where and when. Sample form \u2014 nothing is sent.",
      button: "Request my booking"
    }
  };

  /* ============================ MOVING ============================ */
  TRADES.moving = {
    key: "moving",
    trade: "Moving",
    business: "Northline Movers",
    icon: ICONS.moving,
    phone: "555-0104",
    blurb: "Local and long-distance moves with a trained crew, padded blankets and clear pricing.",
    hours: "Mon\u2013Sat 7am\u20136pm \u00b7 booking by message",
    area: "Local: 50 miles around Lakeside \u00b7 Long-distance: continental US",
    services: [
      "Local moves",
      "Long-distance moves",
      "Partial or full packing",
      "Furniture disassembly & reassembly"
    ],
    greeting: "Hi! I'm the Northline Movers demo assistant. Ask me about move costs, packing, insurance or timing \u2014 or tap Instant estimate for a ballpark.",
    quick: [
      ["Move cost", "How much does a local or long-distance move cost?"],
      ["Boxes & packing", "Do you provide boxes and packing?"],
      ["How far do you travel?", "How far do you travel?"],
      ["Insurance", "Are you licensed and insured?"],
      ["How to get a quote", "How do I get an accurate quote?"],
      ["Stairs & pianos", "Do you charge extra for stairs?"]
    ],
    faq: [
      { q: "How much does a local or long-distance move cost?",
        a: "A local move typically runs $500\u2013$1,800 depending on home size and hours. A long-distance move is usually $1,900\u2013$5,500 depending on distance and packing. Use the Instant estimate button for a ballpark from our 2026 rate card." },
      { q: "Do you provide boxes and packing?",
        a: "Yes. We offer partial packing (kitchen and fragile items) or full packing, including boxes, tape, paper and wardrobe boxes. Packing materials are included in the packing price." },
      { q: "How far do you travel?",
        a: "We handle local moves within 50 miles of Lakeside and long-distance moves anywhere in the continental United States. Local moves are charged by the job; long-distance moves include the first 20 miles and $3.25 per mile after that." },
      { q: "Are you licensed and insured?",
        a: "Yes. We are a fully licensed and insured moving company with general liability coverage and cargo protection up to $100,000. Additional valuation coverage is available." },
      { q: "Do you offer free estimates?",
        a: "Yes. We offer free virtual or on-site surveys for local moves and a free video or phone survey for long-distance moves. Your written quote is confirmed after the survey." },
      { q: "How do I get an accurate quote?",
        a: "Use the Instant estimate for a ballpark range, then book a free survey. The more accurate your inventory, the closer the final price will be." },
      { q: "How far in advance should I book?",
        a: "We recommend booking two to four weeks in advance for local moves and four to eight weeks for long-distance moves. Summer and end-of-month weekends fill up fastest." },
      { q: "Do you charge extra for stairs?",
        a: "There is a small surcharge for buildings without an elevator (usually $50\u2013$100 per flight). Let us know about stairs or long carry distances when you request your quote." },
      { q: "Can you move pianos, safes and gym equipment?",
        a: "Yes. Pianos, safes and gym equipment can be moved by our trained crew for an additional fee. Please include them in your inventory so we send the right equipment and crew size." },
      { q: "What happens if my move date changes?",
        a: "You can reschedule free of charge up to 72 hours before your move. Changes within 72 hours depend on availability and may carry a small fee." },
      { q: "Do you disassemble and reassemble furniture?",
        a: "Basic disassembly and reassembly of beds, tables and shelves is included at no extra charge. Complex items like wall units or pool tables are quoted separately." },
      { q: "How do I pay and do you require a deposit?",
        a: "We accept card and bank transfer and require a 10% deposit to hold your date. The remaining balance is due on moving day. This demo site shows no payment links." }
    ],
    estimate: {
      name: "moving",
      cta: "Get my quote",
      intro: "Let's get you a ballpark for your move. Four quick taps \u2014 no contact details needed yet.",
      steps: [
        { id: "size", type: "choices", prompt: "How big is your current home?",
          options: [
            { value: "studio", label: "Studio", hint: "Studio or tiny apartment" },
            { value: "1br", label: "1-bedroom home", hint: "1 bedroom" },
            { value: "2br", label: "2-bedroom home", hint: "2 bedrooms" },
            { value: "3br", label: "3-bedroom home", hint: "3 bedrooms" },
            { value: "4br", label: "4+ bedroom home", hint: "Large home" }
          ] },
        { id: "distance", type: "range", prompt: "How far are you moving?", sub: "Distance to your new home. The first 20 miles are included.",
          min: 5, max: 1500, step: 5, value: 30,
          presets: [{ label: "Local \u00b7 15 mi", value: 15 }, { label: "100 mi", value: 100 }, { label: "300 mi", value: 300 }, { label: "1,000 mi", value: 1000 }],
          fmt: function (v) { return list(v) + (v === 1 ? " mile" : " miles"); } },
        { id: "packing", type: "choices", prompt: "Do you want us to pack?",
          options: [
            { value: "none", label: "No packing", hint: "I'll pack \u2014 you move it" },
            { value: "partial", label: "Partial packing", hint: "+18% \u00b7 kitchen and fragile items" },
            { value: "full", label: "Full packing service", hint: "+40% \u00b7 we pack everything" }
          ] },
        { id: "timing", type: "choices", prompt: "When are you moving?",
          options: [
            { value: "weekday", label: "Weekday \u00b7 flexible", hint: "Save 5%" },
            { value: "weekend", label: "Weekend", hint: "+10%" },
            { value: "rush", label: "Within 7 days", hint: "+20% \u00b7 priority scheduling" }
          ] }
      ],
      calc: function (a) {
        var BASE = {
          studio: { p: 420, label: "Studio" },
          "1br": { p: 620, label: "1-bedroom home" },
          "2br": { p: 980, label: "2-bedroom home" },
          "3br": { p: 1380, label: "3-bedroom home" },
          "4br": { p: 1840, label: "4+ bedroom home" }
        };
        var PACK = {
          none: { f: 0, label: "No packing" },
          partial: { f: 0.18, label: "Partial packing" },
          full: { f: 0.40, label: "Full packing" }
        };
        var TIME = {
          weekday: { f: 0.95, label: "Weekday \u00b7 flexible" },
          weekend: { f: 1.10, label: "Weekend" },
          rush: { f: 1.20, label: "Within 7 days" }
        };
        var home = BASE[a.size];
        var base = home.p;
        var extraMiles = Math.max(0, a.distance - 20);
        var dist = extraMiles * 3.25;
        var pack = PACK[a.packing];
        var packAdd = base * pack.f;
        var subtotal = base + dist + packAdd;
        var time = TIME[a.timing];
        var total = subtotal * time.f;
        var low = roundTo(total * 0.90, 10);
        var high = roundTo(total * 1.10, 10);
        var breakdown = [
          { label: home.label + " base (includes first 20 miles)", value: money(base) },
          { label: list(extraMiles) + " extra " + (extraMiles === 1 ? "mile" : "miles") + " \u00d7 $3.25", value: dist > 0 ? plus(dist) : "\u2014" },
          { label: pack.label + (pack.f ? " +" + Math.round(pack.f * 100) + "% of base" : ""), value: packAdd > 0 ? plus(packAdd) : "\u2014" },
          { label: "Timing: " + time.label + " \u00d7" + time.f.toFixed(2), value: total === subtotal ? "\u2014" : (total > subtotal ? plus(total - subtotal) : minus(subtotal - total)) }
        ];
        var detail = home.label + " \u00b7 " + list(a.distance) + " miles \u00b7 " + pack.label + " \u00b7 " + time.label;
        return {
          low: low, high: high, unit: "",
          sub: "Move estimate \u00b7 " + detail,
          breakdown: breakdown,
          note: "Ballpark from our 2026 rate card. Final quote confirmed after a free virtual or on-site survey.",
          summary: detail
        };
      }
    },
    lead: {
      title: "Get my quote",
      blurb: "Almost done. Sample form \u2014 nothing is sent.",
      button: "Request my quote"
    }
  };

  window.NL_TRADES = TRADES;
})();
