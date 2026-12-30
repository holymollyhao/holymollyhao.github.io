/* TalkFold Minimalist Interactive Figures (haewonc.github.io / Tufte Open-Frame Style) */
(function () {
  "use strict";

  function el(tag, attrs, html) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "className") node.className = attrs[k];
        else if (k === "style") node.style.cssText = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function assetUrl(filename) {
    if (window.TALKFOLD_INLINE_IMAGES && window.TALKFOLD_INLINE_IMAGES[filename]) {
      return window.TALKFOLD_INLINE_IMAGES[filename];
    }
    var base = window.TALKFOLD_ASSET_BASE || "/assets/blog/talkfold/renders/";
    return base.replace(/\/?$/, "/") + filename;
  }

  /* -----------------------------------------------------------------------
   * 1. CHART_AA2AR_ENSEMBLE — Open-Frame 25-Sample Strip Plot (Zero Card Box)
   * ----------------------------------------------------------------------- */
  function mountAA2AR(container, data) {
    if (!container || !data) return;
    var rows = [
      { key: "vanilla", label: "Unsteered Mol-1", sub: "0 / 25 ≤ 2 Å", color: "var(--tf-gray)" },
      { key: "confornet", label: "+ ConforNet", sub: "0 / 25 ≤ 2 Å", color: "var(--tf-confornet)" },
      { key: "ours", label: "+ TalkFold", sub: "25 / 25 ≤ 2 Å", color: "var(--tf-accent-vivid)" },
    ];

    var wrap = el("figure", { className: "tf-figure", "data-tf-widget": "aa2ar" });
    var topRow = el(
      "div",
      { style: "display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;margin-bottom:4px;" },
      '<div class="tf-fig-title" style="margin:0;">AA2AR TM6 backbone RMSD across all 25 samples (Mol-1)</div>' +
        '<div id="tf-aa2ar-readout" style="font-size:0.82rem;color:var(--tf-muted);font-variant-numeric:tabular-nums;"></div>'
    );
    wrap.appendChild(topRow);

    var svgNS = "http://www.w3.org/2000/svg";
    var W = 680,
      H = 176,
      L = 132,
      R = 660,
      maxA = 6.4;
    var xOf = function (v) {
      return L + (Math.min(maxA, Math.max(0, v)) / maxA) * (R - L);
    };

    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("class", "tf-svg");

    var cutX = xOf(2.0);
    var zone = document.createElementNS(svgNS, "rect");
    zone.setAttribute("x", L);
    zone.setAttribute("y", 10);
    zone.setAttribute("width", cutX - L);
    zone.setAttribute("height", 132);
    zone.setAttribute("fill", "var(--tf-accent-wash)");
    svg.appendChild(zone);

    var cutLine = document.createElementNS(svgNS, "line");
    cutLine.setAttribute("x1", cutX);
    cutLine.setAttribute("x2", cutX);
    cutLine.setAttribute("y1", 10);
    cutLine.setAttribute("y2", 142);
    cutLine.setAttribute("stroke", "var(--tf-accent)");
    cutLine.setAttribute("stroke-width", "1");
    cutLine.setAttribute("stroke-dasharray", "3 3");
    svg.appendChild(cutLine);

    var zoneLbl = document.createElementNS(svgNS, "text");
    zoneLbl.setAttribute("x", L + 6);
    zoneLbl.setAttribute("y", 23);
    zoneLbl.setAttribute("fill", "var(--tf-accent)");
    zoneLbl.setAttribute("font-size", "10.5");
    zoneLbl.textContent = "≤ 2.0 Å strict active cutoff";
    svg.appendChild(zoneLbl);

    // Thin single bottom axis
    var axis = document.createElementNS(svgNS, "line");
    axis.setAttribute("x1", L);
    axis.setAttribute("x2", R);
    axis.setAttribute("y1", 142);
    axis.setAttribute("y2", 142);
    axis.setAttribute("stroke", "var(--tf-line)");
    svg.appendChild(axis);

    [0, 1, 2, 3, 4, 5, 6].forEach(function (tick) {
      var tx = xOf(tick);
      var gl = document.createElementNS(svgNS, "line");
      gl.setAttribute("x1", tx);
      gl.setAttribute("x2", tx);
      gl.setAttribute("y1", 142);
      gl.setAttribute("y2", 147);
      gl.setAttribute("stroke", "var(--tf-line)");
      svg.appendChild(gl);

      var tt = document.createElementNS(svgNS, "text");
      tt.setAttribute("x", tx);
      tt.setAttribute("y", 162);
      tt.setAttribute("text-anchor", "middle");
      tt.setAttribute("fill", "var(--tf-muted)");
      tt.setAttribute("font-size", "11");
      tt.textContent = tick + " Å";
      svg.appendChild(tt);
    });

    var readout = topRow.querySelector("#tf-aa2ar-readout");

    rows.forEach(function (row, rIdx) {
      var cy = 48 + rIdx * 37;
      var guide = document.createElementNS(svgNS, "line");
      guide.setAttribute("x1", L);
      guide.setAttribute("x2", R);
      guide.setAttribute("y1", cy);
      guide.setAttribute("y2", cy);
      guide.setAttribute("stroke", "var(--tf-faint)");
      svg.appendChild(guide);

      var rl = document.createElementNS(svgNS, "text");
      rl.setAttribute("x", 0);
      rl.setAttribute("y", cy - 1);
      rl.setAttribute("fill", "var(--tf-ink)");
      rl.setAttribute("font-size", "12");
      rl.setAttribute("font-weight", rIdx === 2 ? "600" : "400");
      rl.textContent = row.label;
      svg.appendChild(rl);

      var sub = document.createElementNS(svgNS, "text");
      sub.setAttribute("x", 0);
      sub.setAttribute("y", cy + 12);
      sub.setAttribute("fill", "var(--tf-muted)");
      sub.setAttribute("font-size", "10.5");
      sub.textContent = row.sub;
      svg.appendChild(sub);

      var samples = data[row.key].samples.slice().sort(function (a, b) {
        return a.rt - b.rt;
      });
      samples.forEach(function (s, i) {
        var jitter = ((i % 5) - 2) * 2.7;
        var c = document.createElementNS(svgNS, "circle");
        c.setAttribute("cx", xOf(s.rt).toFixed(1));
        c.setAttribute("cy", (cy + jitter).toFixed(1));
        c.setAttribute("r", s.top1 ? "5.2" : "3.8");
        c.setAttribute("fill", row.color);
        c.setAttribute("fill-opacity", s.top1 ? "1" : "0.68");
        if (s.top1) {
          c.setAttribute("stroke", "var(--tf-ink)");
          c.setAttribute("stroke-width", "1.5");
        }
        c.style.cursor = "pointer";
        c.addEventListener("mouseenter", function () {
          readout.textContent =
            row.label + (s.top1 ? " (Top-1)" : "") + " · active RMSD " + s.rt.toFixed(2) + " Å · inactive " + s.ra.toFixed(2) + " Å";
        });
        svg.appendChild(c);
      });
    });

    wrap.appendChild(svg);
    wrap.appendChild(
      el(
        "figcaption",
        { className: "tf-fig-caption" },
        "One dot per generated sample (25 per method). Outlined dots mark each method’s confidence-ranked Top-1 prediction."
      )
    );
    container.replaceWith(wrap);
  }

  /* -----------------------------------------------------------------------
   * 2. WIDGET_1_TRACE_NOTEBOOK — Clean Prompt -> Cycles Render -> Verbatim Quote
   * ----------------------------------------------------------------------- */
  function mountNotebook(container, cases, binCenters) {
    if (!container || !cases || !cases.length) return;
    var imageFiles = ["audit_ccr5.webp", "audit_pamsba.webp", "audit_8a44.webp", "audit_f1.webp"];
    // Cleanest self-explanatory verbatim biological quotes from decision_summary.json (zero cryptic chain-ID soup)
    var cleanQuotes = {
      ccr5: "Class A activation typically moves cytoplasmic TM6 outward and Y7.53 inward toward TM3 and Y5.58. Conserved DRY, P5.50, W6.48/P6.50 and NPxxY landmarks suggest R105, Y193, W227/P229 and Y276; R209 at putative 6.30 is basic, so a canonical acidic ionic lock is unlikely.",
      pamsba:
        "The function and fold suggest MsbA. In an outward-occluded state the ATPase domains engage and the outward pathway seals while the cytoplasmic gate stays closed.",
      abag: "C resembles an antibody heavy chain and D a light chain. C97–112 is a candidate H3 loop. The segment between the conserved heavy variable domain cysteine and framework tryptophan commonly contributes to antigen recognition.",
      f1atpase:
        "Beta GGAGVGKT binds phosphate, Thr176 can coordinate Mg, alpha Arg373 is the trans arginine finger and beta DELSDED couples to gamma. A roughly 40 degree hydrolysis substep can couple partial opening of the product site to partial closure of the ATP uptake site while a third beta stays closed.",
    };
    var cleanOutcomes = {
      ccr5: "TM6 cytosolic rim opens from 6.3 Å to 15.8 Å while TM7 Tyr276 repacks inward toward TM3.",
      pamsba:
        "Eight symmetric gate clauses seal the outer periplasmic Leu309 gate from 22.8 Å (unsteered open) to 9.5 Å (3.66 Å RMSD to 9BD6; asking for outward-open instead emits an empty NO-OP).",
      abag: "Pairs supplied antigen Phe47 & Ser120 with heavy-chain CDR-H3 (C97–112) via soft exists windows while clearing B32–39.",
      f1atpase: "Rotates central γ shaft +29.0° CCW (−3.5° → +25.6°; 3.72 Å best-of-5), arresting midway toward the full +45.0° dwell.",
    };

    var idx = 0;

    var wrap = el("figure", { className: "tf-figure", "data-tf-widget": "notebook" });
    var controls = el("div", { className: "tf-controls" });
    var prevBtn = el("button", { type: "button", className: "tf-btn" }, "← Previous");
    var selectEl = el("select", { className: "tf-select", "aria-label": "Select decision audit example" });
    cases.forEach(function (c, i) {
      selectEl.appendChild(el("option", { value: String(i) }, c.tab.replace(/^\d+\s*·\s*/, "")));
    });
    var counterEl = el("span", { className: "tf-counter" });
    var nextBtn = el("button", { type: "button", className: "tf-btn" }, "Next →");
    controls.append(prevBtn, selectEl, counterEl, nextBtn);

    var promptBlock = el("div", { className: "tf-prompt-block" });
    var imgWrap = el("div", { className: "tf-render-surface" });
    var imgEl = el("img", { className: "tf-render-img", alt: "Structural audit view" });
    imgWrap.appendChild(imgEl);

    var lowerEl = el("div", { className: "tf-audit-lower" });
    wrap.append(controls, promptBlock, imgWrap, lowerEl);
    wrap.appendChild(
      el(
        "figcaption",
        { className: "tf-fig-caption" },
        "Verbatim motif rationale from <code>decision_summary.json</code> alongside a representative 64-bin distogram preference profile <em>w(b)</em> from <code>edit.json</code>."
      )
    );

    function renderDistoSVG(dg) {
      var W = 310,
        H = 160,
        L = 26,
        R = 298,
        T = 18,
        B = 128;
      var xOf = function (d) {
        return L + ((Math.min(23, Math.max(2, d)) - 2) / 21) * (R - L);
      };
      function gaussCurve(mu, sig) {
        var raw = binCenters.map(function (d) {
          return Math.exp(-0.5 * Math.pow((d - mu) / sig, 2));
        });
        var mx = Math.max.apply(null, raw) || 1;
        return binCenters
          .map(function (d, i) {
            return (i === 0 ? "M" : "L") + xOf(d).toFixed(1) + "," + (B - (raw[i] / mx) * (B - T - 8)).toFixed(1);
          })
          .join(" ");
      }
      var prefPts = ["M" + xOf(binCenters[0]).toFixed(1) + "," + B];
      binCenters.forEach(function (d, i) {
        var w = dg.pref_w && dg.pref_w[i] !== undefined ? dg.pref_w[i] : 0;
        prefPts.push("L" + xOf(d).toFixed(1) + "," + (B - w * (B - T - 8)).toFixed(1));
      });
      prefPts.push("L" + xOf(binCenters[binCenters.length - 1]).toFixed(1) + "," + B + " Z");

      var ticks = [4, 8, 12, 16, 20]
        .map(function (t) {
          var tx = xOf(t).toFixed(1);
          return (
            '<line x1="' +
            tx +
            '" x2="' +
            tx +
            '" y1="' +
            B +
            '" y2="' +
            (B + 4) +
            '" stroke="var(--tf-line)"/>' +
            '<text x="' +
            tx +
            '" y="' +
            (B + 16) +
            '" text-anchor="middle" font-size="10" fill="var(--tf-muted)">' +
            t +
            " Å</text>"
          );
        })
        .join("");

      return (
        '<svg viewBox="0 0 ' +
        W +
        " " +
        H +
        '" class="tf-svg">' +
        '<path d="' +
        prefPts.join(" ") +
        '" fill="var(--tf-accent-wash)"/>' +
        '<path d="' +
        gaussCurve(dg.initial_mean_A, dg.initial_sigma_A) +
        '" fill="none" stroke="var(--tf-gray)" stroke-width="1.8" stroke-dasharray="4 3"/>' +
        '<path d="' +
        gaussCurve(dg.steered_mean_A, dg.steered_sigma_A) +
        '" fill="none" stroke="var(--tf-accent-vivid)" stroke-width="2.2"/>' +
        '<line x1="' +
        L +
        '" x2="' +
        R +
        '" y1="' +
        B +
        '" y2="' +
        B +
        '" stroke="var(--tf-line)"/>' +
        ticks +
        '<text x="' +
        L +
        '" y="11" font-size="9.8" fill="var(--tf-gray)">Initial DI₀ (' +
        dg.initial_mean_A +
        " Å)</text>" +
        '<text x="' +
        R +
        '" y="11" text-anchor="end" font-size="9.8" fill="var(--tf-accent)">Steered (' +
        dg.steered_mean_A +
        " Å)</text>" +
        '<text x="' +
        (L + R) / 2 +
        '" y="' +
        (H - 2) +
        '" text-anchor="middle" font-size="9.5" fill="var(--tf-muted)">Shaded: requested window w(b)</text>' +
        "</svg>"
      );
    }

    function show(i) {
      idx = i;
      selectEl.value = String(i);
      prevBtn.disabled = i === 0;
      nextBtn.disabled = i === cases.length - 1;
      counterEl.textContent = i + 1 + " / " + cases.length;

      var c = cases[i];
      promptBlock.innerHTML = '<div class="tf-eyebrow">Prompt</div>' + '<p class="tf-prompt-text">“' + esc(c.prompt) + "”</p>";

      imgEl.src = assetUrl(imageFiles[i]);
      imgEl.alt = c.tab + " structural overview and named motifs";

      var quoteText = cleanQuotes[c.id] || c.hypothesis;
      var outcomeText = cleanOutcomes[c.id] || c.outcome;

      lowerEl.innerHTML =
        "<div>" +
        '<div class="tf-eyebrow">Astra · decision_summary.json</div>' +
        '<blockquote class="tf-audit-quote">' +
        esc(quoteText) +
        "</blockquote>" +
        '<p class="tf-audit-outcome"><strong>Result:</strong> ' +
        esc(outcomeText) +
        "</p>" +
        "</div>" +
        "<div>" +
        '<div class="tf-eyebrow">Representative distogram clause</div>' +
        '<div class="tf-disto-pair">' +
        esc(c.distogram.pair_label) +
        "</div>" +
        '<div class="tf-disto-clause">' +
        esc(c.distogram.clause_tag) +
        "</div>" +
        renderDistoSVG(c.distogram) +
        "</div>";
    }

    prevBtn.addEventListener("click", function () {
      if (idx > 0) show(idx - 1);
    });
    nextBtn.addEventListener("click", function () {
      if (idx < cases.length - 1) show(idx + 1);
    });
    selectEl.addEventListener("change", function () {
      show(Number(selectEl.value));
    });

    show(0);
    container.replaceWith(wrap);
  }

  /* -----------------------------------------------------------------------
   * 3. WIDGET_2_CCR5_DIAL — Blender Cycles CCR5 Ribbon Slider (6.5 -> 25 Å)
   * ----------------------------------------------------------------------- */
  function mountCCR5Dial(container, dial) {
    if (!container || !dial || !dial.length) return;
    var wrap = el("figure", { className: "tf-figure", "data-tf-widget": "ccr5-dial" });

    // Preload all 6 Cycles ribbon frames for zero-flicker scrubbing
    dial.forEach(function (_, i) {
      var pre = new Image();
      pre.src = assetUrl("ccr5_" + i + ".webp");
    });

    wrap.innerHTML =
      '<div class="tf-prompt-block">' +
      '<div class="tf-eyebrow">Prompt</div>' +
      '<p class="tf-prompt-text">“Set the intracellular distance between TM3 and TM6 to <strong id="tf-dial-target" style="color:var(--tf-accent);font-style:normal;">11.2 Å</strong>.”</p>' +
      "</div>" +
      '<div class="tf-ccr5-layout">' +
      '<div class="tf-render-surface"><img id="tf-ccr5-img" class="tf-ccr5-img" alt="CCR5 structure at requested TM3-TM6 opening"></div>' +
      "<div>" +
      '<div class="tf-eyebrow">Measured 3D separation (Arg105–Arg209 Cβ)</div>' +
      '<div class="tf-ccr5-big" id="tf-dial-obs">9.2 Å</div>' +
      '<div class="tf-ccr5-sub" id="tf-dial-meta"></div>' +
      '<div id="tf-dial-note" style="font-size:0.85rem;color:var(--tf-muted);margin-top:0.7rem;line-height:1.55;"></div>' +
      "</div></div>" +
      '<input id="tf-dial-slider" class="tf-slider" type="range" min="0" max="5" step="1" value="2" aria-label="Requested TM3-TM6 distance">' +
      '<div class="tf-ticks" id="tf-dial-ticks"></div>' +
      '<figcaption class="tf-fig-caption">Six independent TalkFold predictions on CCR5 (frozen Mol-1), aligned on the 7TM scaffold. Orange ribbon: steered TM6; faint gray ribbon: closed TM6 reference; spheres and dashed line: Arg105 (3.50) and Arg209 (6.30).</figcaption>';

    var slider = wrap.querySelector("#tf-dial-slider");
    var ticksEl = wrap.querySelector("#tf-dial-ticks");
    var imgEl = wrap.querySelector("#tf-ccr5-img");

    dial.forEach(function (frame, i) {
      var sp = el("span", {}, frame.prompt_A + " Å");
      sp.addEventListener("click", function () {
        slider.value = String(i);
        update(i);
      });
      ticksEl.appendChild(sp);
    });

    function update(i) {
      var f = dial[i];
      imgEl.src = assetUrl("ccr5_" + i + ".webp");
      wrap.querySelector("#tf-dial-target").textContent = f.prompt_A + " Å";
      wrap.querySelector("#tf-dial-obs").textContent = f.realized_A.toFixed(1) + " Å";
      wrap.querySelector("#tf-dial-meta").innerHTML =
        "<div>Requested in prompt: <strong>" +
        f.prompt_A.toFixed(1) +
        " Å</strong></div>" +
        "<div>Distogram expectation: <strong>" +
        (f.overflow ? "&gt;21.7 Å (overflow bin)" : f.distogram_A.toFixed(1) + " Å") +
        "</strong></div>";
      wrap.querySelector("#tf-dial-note").textContent = f.overflow
        ? "At 25 Å, optimization saturates Mol-1’s final distogram bin (>21.69 Å), while the decoded 3D structure plateaus near the natural active opening (~16–17 Å) with intact seven-helix geometry."
        : "Across 30 Class A GPCRs, realized 3.50–6.30 separation tracks the requested distance with mean within-receptor r = 0.935.";
      Array.prototype.forEach.call(ticksEl.children, function (c, j) {
        c.className = j === i ? "is-active" : "";
      });
    }

    slider.addEventListener("input", function () {
      update(Number(slider.value));
    });
    update(2);
    container.replaceWith(wrap);
  }

  /* -----------------------------------------------------------------------
   * 4. WIDGET_GPCR_TABLE — Unified Matched Mol-1 GPCR Table (n = 50)
   * ----------------------------------------------------------------------- */
  function mountGPCRTable(container, gt) {
    if (!container || !gt) return;
    var wrap = el("figure", { className: "tf-figure", "data-tf-widget": "gpcr-table" });

    var state = {
      effort: true,
      fewshot: true,
      models: false,
    };

    var toggleBar = el("div", { className: "tf-toggle-bar" });
    toggleBar.appendChild(el("span", { className: "tf-toggle-lead" }, "Expand:"));

    var checks = {};
    [
      { key: "models", label: "Model family" },
      { key: "effort", label: "Reasoning effort" },
      { key: "fewshot", label: "Few-shot .cif" },
    ].forEach(function (opt) {
      var lbl = el("label", { className: "tf-check-label" });
      var cb = el("input", { type: "checkbox" });
      cb.checked = state[opt.key];
      cb.addEventListener("change", function () {
        state[opt.key] = cb.checked;
        renderTable();
      });
      checks[opt.key] = cb;
      lbl.append(cb, document.createTextNode(opt.label));
      toggleBar.appendChild(lbl);
    });

    var allBtn = el("button", { type: "button", className: "tf-link-action" }, "Expand all");
    allBtn.addEventListener("click", function () {
      var anyOff = !state.effort || !state.fewshot || !state.models;
      ["models", "effort", "fewshot"].forEach(function (k) {
        state[k] = anyOff;
        checks[k].checked = anyOff;
      });
      renderTable();
    });
    toggleBar.appendChild(allBtn);

    var tableWrap = el("div", { className: "tf-gpcr-table-wrap" });
    var capEl = el(
      "figcaption",
      { className: "tf-fig-caption" },
      "Matched evaluation on frozen Mol-1 across all 50 active GPCRs (25 samples per receptor, fixed one-sentence GPCR mechanism prompt). Green tick marks supervised ConforNet (50.0%); bar lengths scale dynamically to the active view’s maximum."
    );
    wrap.append(toggleBar, tableWrap, capEl);

    function barColor(kind) {
      if (kind === "baseline") return "var(--tf-gray)";
      if (kind === "supervised") return "var(--tf-confornet)";
      if (kind === "ours_muted" || kind === "gemini_muted") return "#e7b287";
      if (kind === "gemini") return "#df7318";
      if (kind === "fewshot") return "#c6550e";
      if (kind === "ours_main") return "var(--tf-accent-vivid)";
      return "#ed8b36";
    }

    function renderTable() {
      var allOn = state.effort && state.fewshot && state.models;
      allBtn.textContent = allOn ? "Collapse all" : "Expand all";

      // Assemble single ordered list around the +TalkFold (GPT-6.3 Astra, Medium, 0-shot) anchor row!
      var entries = [];
      gt.baselines.forEach(function (r) {
        entries.push({ row: r, cls: "", prefix: "" });
      });

      var firstTalkfold = true;
      function pushTF(r, cls, prefix) {
        var c = cls + (firstTalkfold ? " is-divider" : "");
        firstTalkfold = false;
        entries.push({ row: r, cls: c.trim(), prefix: prefix });
      }

      if (state.models) {
        gt.models_before_astra.forEach(function (r) {
          pushTF(r, "", "");
        });
      }

      if (state.effort) {
        pushTF(gt.effort_low, "is-sub is-astra-child", "↑");
      }

      pushTF(gt.anchor_ours, "is-ours-main", "");

      if (state.effort) {
        pushTF(gt.effort_high, "is-sub is-astra-child" + (gt.effort_high.best ? " is-best" : ""), "↓");
      }

      if (state.fewshot) {
        gt.fewshot_after.forEach(function (r) {
          pushTF(r, "is-sub is-astra-child" + (r.best ? " is-best" : ""), "↳");
        });
      }

      if (state.models) {
        gt.models_after_astra.forEach(function (r) {
          pushTF(r, (r.best ? "is-best " : "") + (state.effort || state.fewshot ? "is-divider" : ""), "");
        });
      }

      // Dynamic bar scale: max visible row fills ~96% of track so gains stand out sharply!
      var maxPct = 50.0;
      entries.forEach(function (e) {
        if (e.row.pct > maxPct) maxPct = e.row.pct;
      });
      var scaleMax = maxPct * 1.04;
      var refLeft = ((50.0 / scaleMax) * 100).toFixed(1);

      var html =
        '<table class="tf-gpcr-table">' +
        "<thead><tr>" +
        '<th style="text-align:left;">Mol-1 GPCR setting (n = 50)</th>' +
        '<th class="tf-bar-cell">Strict Top-1</th>' +
        "<th>Med. RMSD</th>" +
        "<th>Clause Err</th>" +
        "<th>Reasoning / Realization</th>" +
        "</tr></thead><tbody>";

      entries.forEach(function (e) {
        var r = e.row;
        var col = barColor(r.kind || "ours");
        var sub = r.sub ? '<span class="tf-sub-note">' + esc(r.sub) + "</span>" : "";
        var wPct = Math.min(100, (r.pct / scaleMax) * 100).toFixed(1);
        var pfx = e.prefix ? '<span style="color:var(--tf-muted);margin-right:5px;">' + e.prefix + "</span>" : "";
        html +=
          '<tr class="' +
          e.cls +
          '">' +
          '<td style="text-align:left;">' +
          pfx +
          esc(r.label) +
          sub +
          "</td>" +
          '<td class="tf-bar-cell">' +
          '<div class="tf-inline-metric">' +
          '<span class="tf-mini-track">' +
          '<span class="tf-mini-fill" style="display:block;width:' +
          wPct +
          "%;background:" +
          col +
          ';"></span>' +
          '<span class="tf-mini-ref" style="left:' +
          refLeft +
          '%;" title="ConforNet (50.0%)"></span>' +
          "</span>" +
          '<span style="text-align:right;">' +
          esc(r.hits) +
          " (" +
          r.pct.toFixed(1) +
          "%)</span>" +
          "</div>" +
          "</td>" +
          "<td>" +
          esc(r.rmsd) +
          "</td>" +
          "<td>" +
          esc(r.clause_err) +
          "</td>" +
          '<td class="tf-diag-cell">' +
          esc(r.diag) +
          "</td>" +
          "</tr>";
      });

      html += "</tbody></table>";
      tableWrap.innerHTML = html;
    }

    renderTable();
    container.replaceWith(wrap);
  }

  /* -----------------------------------------------------------------------
   * 5. WIDGET_3_MULTICHAIN_3D — Unsteered -> +TalkFold 3D Morph + Exp. Overlay + 360° Rotate
   * ----------------------------------------------------------------------- */
  function mountMultichain(container, multimers) {
    if (!container || !multimers || !multimers.length) return;
    var ANGLES = 12;
    var MORPH_MAX = 11; // 0 = Unsteered, 1..10 = 3D SE(3) morph, 11 = +TalkFold
    var idx = 0;
    var activeState = "van"; // starts on Unsteered so clicking +TalkFold animates into Experimental overlay
    var morphStep = 0; // 0..11
    var targetMorph = 0; // 0 or 11
    var angleIdx = 0; // 0..11 (30 deg steps)
    var showOverlay = true; // Experimental target contour-glass overlay ON by default
    var autoLoop = false; // Optional continuous morph loop
    var autoSpin = false;
    var animTimer = null;

    var wrap = el("figure", { id: container.id || "tf-widget-multichain", className: "tf-figure", "data-tf-widget": "multichain" });
    var controls = el("div", { className: "tf-controls" });
    var prevBtn = el("button", { type: "button", className: "tf-btn" }, "← Previous");
    var selectEl = el("select", { className: "tf-select", "aria-label": "Select multi-chain assembly" });
    multimers.forEach(function (m, i) {
      selectEl.appendChild(el("option", { value: String(i) }, m.title));
    });
    var counterEl = el("span", { className: "tf-counter" });
    var nextBtn = el("button", { type: "button", className: "tf-btn" }, "Next →");
    controls.append(prevBtn, selectEl, counterEl, nextBtn);

    var promptBlock = el("div", { className: "tf-prompt-block" });

    var toolbar = el("div", { className: "tf-mm-toolbar" });
    var statesBar = el("div", { className: "tf-mm-states" });
    var btnVan = el(
      "button",
      { type: "button", className: "tf-state-tab", style: "color:var(--tf-charcoal);" },
      '<span class="tf-dot" style="background:#383D45;"></span><span>Unsteered</span>'
    );
    var dirArrow = el("span", { className: "tf-mm-arrow", "aria-hidden": "true" }, "→");
    var btnTf = el(
      "button",
      { type: "button", className: "tf-state-tab", style: "color:var(--tf-accent);" },
      '<span class="tf-dot" style="background:#F08022;"></span><span>+ TalkFold</span>'
    );
    statesBar.append(btnVan, dirArrow, btnTf);

    var modesBar = el("div", { className: "tf-mm-modes" });
    var btnOvl = el(
      "button",
      { type: "button", className: "tf-pill-toggle is-on", title: "Toggle Experimental target contour overlay" },
      "⧉ Exp. Overlay"
    );
    var btnLoop = el("button", { type: "button", className: "tf-pill-toggle", title: "Continuously animate 3D transition back and forth" }, "⇄ Loop");
    var btnSpin = el("button", { type: "button", className: "tf-pill-toggle", title: "Continuously rotate 360° in 3D" }, "↻ Spin 3D");
    modesBar.append(btnOvl, btnLoop, btnSpin);
    toolbar.append(statesBar, modesBar);

    // Persistent zero-flicker DOM stage
    var stage = el("div", { className: "tf-mm-stage tf-render-surface" });
    var singleWrap = el("div", { className: "tf-mm-single" });
    var mainImg = el("img", { alt: "Multi-chain 3D structure" });
    var ovlImg = el("img", { className: "tf-mm-overlay", alt: "Experimental target contour overlay" });
    singleWrap.append(mainImg, ovlImg);
    var readoutEl = el("div", { className: "tf-mm-readout" });
    stage.append(singleWrap, readoutEl);

    var footer = el("div", { className: "tf-mm-footer" });
    var legendEl = el("div", { className: "tf-mm-legend" });
    var hintEl = el("div", { style: "font-variant-numeric:tabular-nums;" });
    footer.append(legendEl, hintEl);

    var capLine = el("figcaption", { className: "tf-fig-caption" });
    wrap.append(controls, promptBlock, toolbar, stage, footer, capLine);

    function ttSrc(mKey, stKey, aIdx) {
      return assetUrl("tt_" + mKey + "_" + stKey + "_" + (((aIdx % ANGLES) + ANGLES) % ANGLES) + ".webp");
    }

    function ovlSrc(mKey, aIdx) {
      return assetUrl("ovl_" + mKey + "_" + (((aIdx % ANGLES) + ANGLES) % ANGLES) + ".webp");
    }

    function morphSrc(mKey, step) {
      if (step <= 0) return ttSrc(mKey, "van", 0);
      if (step >= MORPH_MAX) return ttSrc(mKey, "tf", 0);
      return assetUrl("mf_" + mKey + "_" + step + ".webp");
    }

    function preloadComplex(mKey) {
      ["van", "tf"].forEach(function (sk) {
        for (var a = 0; a < ANGLES; a++) {
          var im = new Image();
          im.src = ttSrc(mKey, sk, a);
        }
      });
      for (var a2 = 0; a2 < ANGLES; a2++) {
        var oim = new Image();
        oim.src = ovlSrc(mKey, a2);
      }
      for (var ms = 1; ms < MORPH_MAX; ms++) {
        var mim = new Image();
        mim.src = morphSrc(mKey, ms);
      }
    }

    function stopAnimTimer() {
      if (animTimer) {
        clearInterval(animTimer);
        animTimer = null;
      }
    }

    function animateToState(destState) {
      autoSpin = false;
      stopAnimTimer();

      var destMorph = destState === "tf" ? MORPH_MAX : 0;
      activeState = destState;
      targetMorph = destMorph;

      animTimer = setInterval(function () {
        if (angleIdx !== 0) {
          var diff = angleIdx <= ANGLES / 2 ? -1 : 1;
          angleIdx = (((angleIdx + diff) % ANGLES) + ANGLES) % ANGLES;
          renderStage();
          return;
        }
        if (morphStep < targetMorph) {
          morphStep++;
          renderStage();
        } else if (morphStep > targetMorph) {
          morphStep--;
          renderStage();
        } else {
          stopAnimTimer();
          renderStage();
        }
      }, 42);
    }

    function renderStage() {
      var m = multimers[idx];
      prevBtn.disabled = idx === 0;
      nextBtn.disabled = idx === multimers.length - 1;
      selectEl.value = String(idx);
      counterEl.textContent = idx + 1 + " / " + multimers.length;

      promptBlock.innerHTML =
        '<div class="tf-eyebrow">Prompt (Unsteered → + TalkFold)</div>' + '<p class="tf-prompt-text">“' + esc(m.prompt) + "”</p>";

      btnVan.className = "tf-state-tab" + (activeState === "van" ? " is-active" : "");
      btnTf.className = "tf-state-tab" + (activeState === "tf" ? " is-active" : "");

      btnOvl.className = "tf-pill-toggle" + (showOverlay ? " is-on" : "");
      btnLoop.className = "tf-pill-toggle" + (autoLoop ? " is-on" : "");
      btnSpin.className = "tf-pill-toggle" + (autoSpin ? " is-on" : "");

      if (angleIdx === 0) {
        mainImg.src = morphSrc(m.key, morphStep);
      } else {
        mainImg.src = ttSrc(m.key, morphStep >= MORPH_MAX / 2 ? "tf" : "van", angleIdx);
      }

      if (showOverlay) {
        ovlImg.src = ovlSrc(m.key, angleIdx);
        ovlImg.style.opacity = "1";
        ovlImg.style.display = "block";
      } else {
        ovlImg.style.opacity = "0";
        ovlImg.style.display = "none";
      }

      var cur = m.states[activeState];
      var col = activeState === "van" ? "var(--tf-charcoal)" : "var(--tf-accent)";
      readoutEl.innerHTML =
        '<strong style="color:' +
        col +
        ';">' +
        esc(cur.label) +
        "</strong> &nbsp;·&nbsp; " +
        '<span style="color:var(--tf-muted);">' +
        esc(cur.metric) +
        "</span>" +
        (showOverlay ? ' &nbsp;<span style="color:#0D9488;font-size:0.8rem;font-weight:500;">(teal contour: Experimental target)</span>' : "");

      legendEl.innerHTML = m.legend
        .map(function (lg) {
          return '<span class="tf-mm-swatch"><i style="background:' + lg.color + ';"></i>' + esc(lg.text) + "</span>";
        })
        .join("");
      hintEl.textContent = "Click Unsteered → +TalkFold to animate · Drag to rotate (" + angleIdx * 30 + "°)";
      capLine.textContent = m.caption;
    }

    btnVan.addEventListener("click", function () {
      autoLoop = false;
      animateToState("van");
    });
    btnTf.addEventListener("click", function () {
      autoLoop = false;
      animateToState("tf");
    });

    btnOvl.addEventListener("click", function () {
      showOverlay = !showOverlay;
      renderStage();
    });

    btnLoop.addEventListener("click", function () {
      autoLoop = !autoLoop;
      if (autoLoop) {
        animateToState(activeState === "tf" ? "van" : "tf");
      } else {
        stopAnimTimer();
        renderStage();
      }
    });

    btnSpin.addEventListener("click", function () {
      autoLoop = false;
      stopAnimTimer();
      morphStep = activeState === "tf" ? MORPH_MAX : 0;
      autoSpin = !autoSpin;
      renderStage();
    });

    function switchComplex(newIdx) {
      stopAnimTimer();
      idx = newIdx;
      angleIdx = 0;
      activeState = "van";
      morphStep = 0;
      targetMorph = 0;
      preloadComplex(multimers[idx].key);
      renderStage();
    }

    prevBtn.addEventListener("click", function () {
      if (idx > 0) switchComplex(idx - 1);
    });
    nextBtn.addEventListener("click", function () {
      if (idx < multimers.length - 1) switchComplex(idx + 1);
    });
    selectEl.addEventListener("change", function () {
      switchComplex(Number(selectEl.value));
    });

    // Smooth horizontal pointer drag to rotate 360°
    var dragging = false;
    var startX = 0;
    var startAngle = 0;
    stage.addEventListener("pointerdown", function (e) {
      dragging = true;
      startX = e.clientX;
      startAngle = angleIdx;
      autoSpin = false;
      autoLoop = false;
      stopAnimTimer();
      morphStep = activeState === "tf" ? MORPH_MAX : 0;
      try {
        stage.setPointerCapture(e.pointerId);
      } catch (_) {}
    });
    stage.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      var step = Math.round(dx / 24);
      var nextA = (((startAngle + step) % ANGLES) + ANGLES) % ANGLES;
      if (nextA !== angleIdx) {
        angleIdx = nextA;
        renderStage();
      }
    });
    function endDrag() {
      dragging = false;
    }
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    // Optional continuous 3D morph loop & 360° spin timers
    setInterval(function () {
      if (autoLoop && !dragging && !animTimer && !document.hidden) {
        animateToState(activeState === "tf" ? "van" : "tf");
      }
    }, 1500);

    setInterval(function () {
      if (autoSpin && !dragging && !document.hidden) {
        angleIdx = (angleIdx + 1) % ANGLES;
        renderStage();
      }
    }, 220);

    preloadComplex(multimers[0].key);
    renderStage();
    container.replaceWith(wrap);
  }

  /* -----------------------------------------------------------------------
   * 6. CHART_ABAG_CROSSOVER — Open-Frame Crossover Line Plot (Zero Card Box)
   * ----------------------------------------------------------------------- */
  function mountAbAgCrossover(container, sweep) {
    if (!container || !sweep) return;
    var wrap = el("figure", { className: "tf-figure", "data-tf-widget": "abag-crossover" });
    var head = el(
      "div",
      { style: "display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;margin-bottom:4px;" },
      '<div class="tf-fig-title" style="margin:0;">Full-site contact recovery vs. supplied epitope coverage (60 AbAg complexes)</div>' +
        '<div id="tf-abag-readout" style="font-size:0.82rem;color:var(--tf-muted);font-variant-numeric:tabular-nums;"></div>'
    );
    wrap.appendChild(head);

    var W = 640,
      H = 205,
      L = 46,
      R = 618,
      T = 20,
      B = 166;
    var xOf = function (c) {
      return L + (c / 100) * (R - L);
    };
    var yOf = function (v) {
      return B - ((v - 74) / (93 - 74)) * (B - T);
    };

    var cPts = sweep.coverages
      .map(function (c, i) {
        return (i ? "L" : "M") + xOf(c).toFixed(1) + "," + yOf(sweep.constraint[i]).toFixed(1);
      })
      .join(" ");
    var oPts = sweep.coverages
      .map(function (c, i) {
        return (i ? "L" : "M") + xOf(c).toFixed(1) + "," + yOf(sweep.talkfold[i]).toFixed(1);
      })
      .join(" ");

    var yTicks = [75, 80, 85, 90]
      .map(function (yv) {
        var yy = yOf(yv).toFixed(1);
        return (
          '<line x1="' +
          L +
          '" x2="' +
          R +
          '" y1="' +
          yy +
          '" y2="' +
          yy +
          '" stroke="var(--tf-faint)"/>' +
          '<text x="' +
          (L - 7) +
          '" y="' +
          (Number(yy) + 3.5) +
          '" text-anchor="end" font-size="10.5" fill="var(--tf-muted)">' +
          yv +
          "%</text>"
        );
      })
      .join("");

    var xTicks = sweep.coverages
      .map(function (c) {
        var xx = xOf(c).toFixed(1);
        return (
          '<line x1="' +
          xx +
          '" x2="' +
          xx +
          '" y1="' +
          B +
          '" y2="' +
          (B + 4) +
          '" stroke="var(--tf-line)"/>' +
          '<text x="' +
          xx +
          '" y="' +
          (B + 17) +
          '" text-anchor="middle" font-size="10.8" fill="var(--tf-muted)">' +
          c +
          "%</text>"
        );
      })
      .join("");

    var svgHtml =
      '<svg viewBox="0 0 ' +
      W +
      " " +
      H +
      '" class="tf-svg">' +
      yTicks +
      '<line x1="' +
      L +
      '" x2="' +
      R +
      '" y1="' +
      B +
      '" y2="' +
      B +
      '" stroke="var(--tf-line)"/>' +
      xTicks +
      '<text x="' +
      (L + R) / 2 +
      '" y="' +
      (H - 3) +
      '" text-anchor="middle" font-size="10.5" fill="var(--tf-muted)">Supplied antigen epitope residues (%)</text>' +
      '<path d="' +
      cPts +
      '" fill="none" stroke="var(--tf-gray)" stroke-width="2" stroke-dasharray="5 3"/>' +
      '<path d="' +
      oPts +
      '" fill="none" stroke="var(--tf-accent-vivid)" stroke-width="2.3"/>' +
      '<text x="' +
      (xOf(100) - 6) +
      '" y="' +
      (yOf(sweep.constraint[4]) - 8) +
      '" text-anchor="end" font-size="10.5" font-weight="600" fill="var(--tf-gray)">Native +Constraint</text>' +
      '<text x="' +
      (xOf(100) - 6) +
      '" y="' +
      (yOf(sweep.talkfold[4]) + 15) +
      '" text-anchor="end" font-size="10.5" font-weight="600" fill="var(--tf-accent)">+ TalkFold</text>' +
      '<g id="tf-abag-dots"></g>' +
      "</svg>";

    var stage = el("div", {}, svgHtml);
    wrap.appendChild(stage);
    var dotsG = wrap.querySelector("#tf-abag-dots");
    var readout = head.querySelector("#tf-abag-readout");
    var svgNS = "http://www.w3.org/2000/svg";

    sweep.coverages.forEach(function (c, i) {
      [
        { val: sweep.constraint[i], col: "var(--tf-gray)" },
        { val: sweep.talkfold[i], col: "var(--tf-accent-vivid)" },
      ].forEach(function (pt) {
        var dot = document.createElementNS(svgNS, "circle");
        dot.setAttribute("cx", xOf(c).toFixed(1));
        dot.setAttribute("cy", yOf(pt.val).toFixed(1));
        dot.setAttribute("r", "4.4");
        dot.setAttribute("fill", pt.col);
        dot.style.cursor = "pointer";
        var show = function () {
          readout.textContent =
            c + "% coverage · TalkFold " + sweep.talkfold[i].toFixed(1) + "% vs. +Constraint " + sweep.constraint[i].toFixed(1) + "%";
        };
        dot.addEventListener("mouseenter", show);
        dot.addEventListener("click", show);
        dotsG.appendChild(dot);
      });
    });

    wrap.appendChild(
      el("figcaption", { className: "tf-fig-caption" }, "Top-1 full-site contact recovery (≤ 4.5 Å) across 25 samples per target on Mol-1.")
    );
    container.replaceWith(wrap);
  }

  function initTocScrollSpy() {
    // On the live Jekyll site, common.js runs Toc.init($("#toc-sidebar")) and Bootstrap scrollspy.
    // Only build the TOC manually in standalone offline preview builds (TALKFOLD_INLINE_IMAGES).
    if (!window.TALKFOLD_INLINE_IMAGES) return;
    var toc = document.getElementById("toc-sidebar");
    if (!toc) return;
    if (!toc.querySelector("a.nav-link")) {
      var scope = document.querySelector(".post-content") || document.querySelector(".post");
      var heads = scope ? Array.prototype.slice.call(scope.querySelectorAll("h2[id], h3[id]")) : [];
      if (heads.length) {
        toc.setAttribute("data-toggle", "toc");
        var rootUl = el("ul", { className: "nav navbar-nav" });
        var lastLi = null;
        var subUl = null;
        heads.forEach(function (h) {
          var a = el("a", { className: "nav-link", href: "#" + h.id });
          a.textContent = h.textContent.trim();
          var li = el("li");
          li.appendChild(a);
          if (h.tagName === "H2" || !lastLi) {
            rootUl.appendChild(li);
            lastLi = li;
            subUl = null;
          } else {
            if (!subUl) {
              subUl = el("ul", { className: "nav navbar-nav" });
              lastLi.appendChild(subUl);
            }
            subUl.appendChild(li);
          }
        });
        toc.appendChild(rootUl);
      }
    }
    if (window.jQuery) return; // live Jekyll site runs bootstrap scrollspy
    var links = Array.prototype.slice.call(toc.querySelectorAll("a.nav-link[href^='#']"));
    if (!links.length) return;
    var targets = links
      .map(function (a) {
        var id = a.getAttribute("href").slice(1);
        return { link: a, el: document.getElementById(id) };
      })
      .filter(function (x) {
        return !!x.el;
      });
    if (!targets.length) return;

    function onScroll() {
      var y = window.scrollY + 135;
      var active = targets[0];
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].el.getBoundingClientRect().top + window.scrollY <= y) {
          active = targets[i];
        }
      }
      links.forEach(function (a) {
        a.classList.remove("active");
      });
      if (active) active.link.classList.add("active");
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initTalkFoldWidgets() {
    var D = window.TALKFOLD_BLOG_DATA;
    if (!D) return;
    mountAA2AR(document.getElementById("tf-chart-aa2ar"), D.aa2ar);
    mountNotebook(document.getElementById("tf-widget-notebook"), D.notebook_cases, D.bin_centers);
    mountGPCRTable(document.getElementById("tf-widget-gpcr-table"), D.gpcr_table);
    mountCCR5Dial(document.getElementById("tf-widget-ccr5-dial"), D.ccr5_dial);
    mountMultichain(document.getElementById("tf-widget-multichain"), D.multimers);
    mountAbAgCrossover(document.getElementById("tf-chart-abag"), D.abag_sweep);
    initTocScrollSpy();
  }

  window.initTalkFoldWidgets = initTalkFoldWidgets;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTalkFoldWidgets);
  } else {
    initTalkFoldWidgets();
  }
})();
