/*
 * Configurator state and UI. Each step is an entry in STEPS with a body()
 * that returns its options; add the next step there as it's built.
 */
(function () {
  const CFG = window.LANYARD_CONFIG;
  const $ = (sel) => document.querySelector(sel);
  const byId = (list, id) => list.find((x) => x.id === id) || list[0];
  const allAttachments = CFG.attachmentGroups.flatMap((g) => g.items.map((it) => ({ ...it, group: g })));
  const findAttachment = (id) => allAttachments.find((a) => a.id === id) || null;
  const allAddons = CFG.addonGroups.flatMap((g) => g.items.map((it) => ({ ...it, group: g })));
  const findAddon = (id) => allAddons.find((a) => a.id === id) || null;

  // A quote can hold several versions (e.g. staff and visitor colours). `state` is the one being edited.
  const newVersion = (n) => ({
    label: "Version " + n,
    material: CFG.defaults.material,
    width: CFG.defaults.width,
    length: CFG.defaults.length,
    strapColour: CFG.defaults.strapColour,
    designStyle: CFG.defaults.designStyle,
    colour2: CFG.defaults.colour2,
    photo: null,
    photoAspect: 1,
    photoName: "",
    breakaway: "none",
    endFinish: "crimp-l",
    adjuster: "none",
    buckle: "none",
    attachment: "yjh",
    attachGroup: "jhook",
    addon: "none",
    addonGroup: "badge",
    card: null, // the client's badge design (data URL), shown inside holders
    cardName: "",
    quantity: 250,
    // Imprint: "Print on", the imprint type, text and logo are wired up so far.
    sides: "one",
    front: { mode: "text", text: "YOUR BRAND", font: "arial", bold: true, colour: "#f4f4f2", size: "m", spacing: "normal", layout: "repeat", logo: null, logoAspect: 1, logoName: "", logoTint: null },
    back: { mode: "text", text: "www.yourbrand.com", font: "arial", bold: false, colour: "#f4f4f2", size: "m", spacing: "normal", layout: "repeat", logo: null, logoAspect: 1, logoName: "", logoTint: null },
  });
  let versions = [newVersion(1)];
  let active = 0;
  let state = versions[0];
  const ui = { side: "front", editSide: "front", zoom: 1, form: {}, quoteSent: null, msg: "" };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  // Run fn with another version as `state` (for its spec rows, proof page...).
  function withVersion(v, fn) {
    const prev = state;
    state = v;
    try { return fn(); } finally { state = prev; }
  }

  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v != null && v !== false) el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) if (c != null) el.append(c);
    return el;
  }

  const resolved = () => {
    const material = byId(CFG.materials, state.material);
    return {
      ...state,
      material,
      width: byId(CFG.widths, state.width),
      length: byId(CFG.lengths, state.length),
      // Designs only apply on materials that can print them; others are always solid.
      design: material.designs
        ? { style: state.designStyle, colour2: state.colour2, photo: state.photo, photoAspect: state.photoAspect }
        : { style: "solid", colour2: state.colour2 },
      imprint: imprintFor(ui.side),
      side: ui.side,
      breakaway: byId(CFG.breakaways, state.breakaway),
      endFinish: byId(CFG.endFinishes, state.endFinish),
      adjuster: byId(CFG.adjusters, state.adjuster),
      // A buckle combo hook has its own detachable buckle, so the separate one isn't drawn.
      buckle: (findAttachment(state.attachment) || {}).group?.includesBuckle ? null : byId(CFG.buckles, state.buckle),
      attachment: findAttachment(state.attachment),
      // Add-ons hang from the hook, so none without one; the badge only shows in holders.
      ...(() => {
        const addon = state.attachment !== "none" && state.addon !== "none" ? findAddon(state.addon) : null;
        return { addon, card: addon && addon.group.cardMode ? state.card : null };
      })(),
    };
  };

  // Logo colours: "One colour" prints the logo in the imprint colour. Until the
  // customer picks, it follows the material (dye-sub prints full colour).
  const logoTint = (imp) => (imp.logoTint == null ? !byId(CFG.materials, state.material).fullColourLogo : imp.logoTint);

  // What's printed on one side.
  function imprintFor(side) {
    if (side === "back" && state.sides === "one") return null;
    const src = side === "back" && state.sides === "different" ? state.back : state.front;
    if (src.mode === "none") return null;
    return { ...src, text: src.text.trim(), font: byId(CFG.fonts, src.font), logoTint: logoTint(src) };
  }

  function setSide(side) {
    ui.side = side;
    document.querySelectorAll("[data-side]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.side === side)));
  }

  const colourName = (hex) => {
    const c = CFG.colours.find((c) => c.hex.toLowerCase() === hex.toLowerCase());
    return c ? c.name : "Custom " + hex.toUpperCase();
  };

  // ---------- Quantity & quote ----------
  const minQty = () => Math.max(CFG.quote.minQuantity, (CFG.minQuantity || {})[state.material] || 0);

  // The order written out as rows of [label, value], for the summary table (and later the quote).
  function imprintRows(imp, label) {
    const rows = [];
    const mode = { none: "Blank", text: "Text", logo: "Logo", both: "Logo + text" }[imp.mode];
    rows.push([label, mode + (imp.mode === "none" ? "" : `, ${{ s: "small", m: "medium", l: "large" }[imp.size]}, ${imp.layout === "single" ? "once per side" : "repeating"}`)]);
    if (imp.mode === "text" || imp.mode === "both") rows.push([label + " text", `"${imp.text}" (${byId(CFG.fonts, imp.font).name}${imp.bold ? ", bold" : ""})`]);
    if (imp.mode !== "none") rows.push([label + " colour", colourName(imp.colour)]);
    if (imp.mode === "logo" || imp.mode === "both")
      rows.push([label + " logo", (imp.logoName || "Not uploaded yet") + (imp.logo ? (logoTint(imp) ? " (one colour)" : " (full colour)") : "")]);
    return rows;
  }

  function specRows(v) {
    if (v && v !== state) return withVersion(v, () => specRows());
    const s = resolved();
    const rows = [
      ["Material", s.material.name],
      ["Width", s.width.label],
      ["Length", `${s.length.label} (${s.length.note})`],
      ["Strap colour", colourName(state.strapColour)],
    ];
    if (s.material.designs && state.designStyle !== "solid") {
      const style = byId(CFG.designStyles, state.designStyle).name;
      rows.push(["Design", style + (state.designStyle === "photo" ? `: ${state.photoName || "image not uploaded"}` : `, second colour ${colourName(state.colour2)}`)]);
    }
    rows.push(["Print", { one: "One side", same: "Both sides, same design", different: "Both sides, different designs" }[state.sides]]);
    rows.push(...imprintRows(state.front, state.sides === "different" ? "Front" : "Imprint"));
    if (state.sides === "different") rows.push(...imprintRows(state.back, "Back"));
    const hw = (o) => (o && o.code ? `${o.name} (${o.code})` : o ? o.name : "None");
    rows.push(["Safety breakaway", hw(s.breakaway)]);
    rows.push(["End finish", hw(s.endFinish)]);
    rows.push(["Slider / bead", hw(s.adjuster)]);
    rows.push(["Detachable buckle", s.attachment && s.attachment.group.includesBuckle ? "Included in attachment" : hw(byId(CFG.buckles, state.buckle))]);
    rows.push(["Attachment", s.attachment ? hw(s.attachment) : "None"]);
    rows.push(["Add-on", s.addon ? hw(s.addon) : "None"]);
    if (s.card) rows.push(["Badge design", state.cardName || "Uploaded"]);
    rows.push(["Quantity", state.quantity.toLocaleString()]);
    return rows;
  }

  // Price estimate from CFG.pricing; null (shown as "Quote on request") until it's filled in.
  function estimatePrice() {
    const P = CFG.pricing;
    if (!P || !P.enabled) return null;
    const s = resolved();
    const qty = state.quantity;
    let unit = null;
    for (const [min, price] of ((P.base[s.material.id] || {})[s.width.id]) || []) if (qty >= min) unit = price;
    if (unit == null) return null;
    const extras = [s.breakaway, s.endFinish, s.adjuster, s.buckle, s.attachment, s.addon].filter((o) => o && o.id !== "none" && o.id !== "sewn");
    for (const o of extras) {
      const p = P.hardware[o.id];
      if (p == null) return null;
      unit += p;
    }
    if (state.sides !== "one") {
      if (P.secondSide == null) return null;
      unit += P.secondSide;
    }
    const setup = P.setup[s.material.id] || 0;
    return { unit, setup, total: unit * qty + setup, currency: P.currency };
  }
  function fmtMoney(n, cur) {
    try { return new Intl.NumberFormat(undefined, { style: "currency", currency: cur }).format(n); }
    catch { return cur + " " + n.toFixed(2); }
  }

  function addVersion() {
    const v = clone(state);
    v.label = "Version " + (versions.length + 1);
    versions.push(v);
    switchVersion(versions.length - 1);
    ui.msg = v.label + " added as a copy. Change anything you like.";
    render();
  }
  function removeVersion(i) {
    if (!confirm(`Remove ${versions[i].label}? Its design will be deleted.`)) return;
    versions.splice(i, 1);
    active = Math.min(active, versions.length - 1);
    state = versions[active];
    render();
  }
  function switchVersion(i) {
    active = i;
    state = versions[i];
    ui.editSide = "front";
    setSide("front");
    render();
  }

  const totalQty = () => versions.reduce((n, v) => n + Number(v.quantity), 0);
  const specText = () => versions.map((v) => (versions.length > 1 ? `== ${v.label} ==\n` : "") + specRows(v).map(([k, val]) => `${k}: ${val}`).join("\n")).join("\n\n");
  function makeRef() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `LY-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }
  // Message line in the Quantity & quote step (plain stand-in for a toast).
  function say(msg) {
    ui.msg = msg;
    const el = $("#quote-msg");
    if (el) el.textContent = msg;
  }

  // ---------- Share link (uploaded images are left out) ----------
  const stripImages = (v) => {
    const c = clone(v);
    c.photo = null; c.card = null;
    for (const k of ["front", "back"]) c[k].logo = null;
    return c;
  };
  function shareUrl() {
    const json = JSON.stringify({ v: 2, versions: versions.map(stripImages) });
    const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return location.href.split("#")[0] + "#d=" + b64;
  }
  function readShare() {
    const m = location.hash.match(/#d=([\w-]+)/);
    if (!m) return;
    try {
      const data = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")))));
      const list = Array.isArray(data.versions) ? data.versions : [data];
      if (!list.length) return;
      versions = list.map((d, i) => {
        const v = newVersion(i + 1);
        Object.assign(v, d, { front: { ...v.front, ...d.front }, back: { ...v.back, ...d.back } });
        const att = findAttachment(v.attachment); if (att) v.attachGroup = att.group.id;
        const add = findAddon(v.addon); if (add) v.addonGroup = add.group.id;
        return v;
      });
      active = 0;
      state = versions[0];
    } catch (_) { /* bad link: keep the defaults */ }
  }
  async function copyLink() {
    const url = shareUrl();
    try { await navigator.clipboard.writeText(url); say("Link copied. Uploaded images aren't included in links."); }
    catch { say("Couldn't copy automatically. Here's the link: " + url); }
  }

  // ---------- PDF proof (jsPDF, loaded when first needed) ----------
  const dataCache = new Map();
  async function inlineImages(svg) {
    const hrefs = [...new Set([...svg.matchAll(/href="(assets\/[^"]+)"/g)].map((m) => m[1]))];
    for (const href of hrefs) {
      if (!dataCache.has(href)) {
        const blob = await (await fetch(href)).blob();
        dataCache.set(href, await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); }));
      }
      svg = svg.split(`href="${href}"`).join(`href="${dataCache.get(href)}"`);
    }
    return svg;
  }
  const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

  // One version drawn on one side, as a JPEG fitted into maxW × maxH at 2x.
  async function renderPng(v, side, maxW, maxH, bg) {
    const s = withVersion(v, () => {
      const prev = ui.side;
      ui.side = side;
      try { return resolved(); } finally { ui.side = prev; }
    });
    // Parse it the way the preview does, then write strict SVG (an <img> rejects repeated attributes).
    const holder = document.createElement("div");
    holder.innerHTML = window.LanyardRender.renderLanyard(s);
    const svg = new XMLSerializer().serializeToString(holder.firstElementChild);
    const vb = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
    const img = await loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(await inlineImages(svg)));
    const k = Math.min(maxW / vb[2], maxH / vb[3]) * 2;
    const c = document.createElement("canvas");
    c.width = Math.round(vb[2] * k); c.height = Math.round(vb[3] * k);
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return { url: c.toDataURL("image/jpeg", 0.9), w: c.width / 2, h: c.height / 2 };
  }

  let jsPdfPromise;
  function loadJsPdf() {
    if (window.jspdf) return Promise.resolve(window.jspdf);
    jsPdfPromise = jsPdfPromise || new Promise((res, rej) => {
      const sc = document.createElement("script");
      sc.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
      sc.onload = () => res(window.jspdf);
      sc.onerror = () => { jsPdfPromise = null; rej(new Error("jsPDF failed to load")); };
      document.head.append(sc);
    });
    return jsPdfPromise;
  }
  const hexRgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

  // A landscape letter page per version: previews, spec table, colours, artwork and a sign-off line.
  async function proofPdfBlob(ref, contact) {
    const { jsPDF } = await loadJsPdf();
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "letter", compress: true });
    const W = 792, H = 612, M = 36;
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#e4002b";

    for (let i = 0; i < versions.length; i++) {
      const v = versions[i];
      const s = withVersion(v, resolved);
      if (i) doc.addPage();

      doc.setFillColor(...hexRgb(accent)); doc.rect(0, 0, W, 6, "F");
      doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
      doc.text(CFG.brand.company.toUpperCase(), M, M + 6);
      doc.setFontSize(20); doc.text("Lanyard proof" + (versions.length > 1 ? `: ${v.label}` : ""), M, M + 30);
      doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(100, 116, 139);
      doc.text(`Reference ${ref}   ·   ${new Date().toLocaleDateString()}   ·   Page ${i + 1} of ${versions.length}`, M, M + 46);
      if (contact && contact.company) doc.text(`Prepared for ${contact.company}`, W - M, M + 6, { align: "right" });

      // Previews: front, plus the back when both sides are printed.
      const top = M + 64, panelH = H - top - 92, panelW = 330;
      const shots = [["front", "Front"]];
      if (v.sides !== "one") shots.push(["back", "Back"]);
      const colW = (panelW - (shots.length - 1) * 8) / shots.length;
      doc.setFillColor(242, 244, 247); doc.roundedRect(M, top, panelW, panelH, 8, 8, "F");
      for (let j = 0; j < shots.length; j++) {
        const [side, label] = shots[j];
        const png = await renderPng(v, side, colW * 1.6, (panelH - 30) * 1.6, "#f2f4f7");
        const k = Math.min(colW / png.w, (panelH - 30) / png.h);
        const x = M + j * (colW + 8) + (colW - png.w * k) / 2;
        doc.addImage(png.url, "JPEG", x, top + 10, png.w * k, png.h * k, undefined, "FAST");
        doc.setFontSize(8); doc.setTextColor(100, 116, 139);
        doc.text(label, M + j * (colW + 8) + colW / 2, top + panelH - 10, { align: "center" });
      }

      // Spec table
      const x0 = M + panelW + 24, valX = x0 + 120, maxW = W - M - valX;
      let y = top + 8;
      doc.setFontSize(8.5);
      specRows(v).forEach(([k, val], r) => {
        const lines = doc.splitTextToSize(String(val), maxW);
        const rowH = 5 + lines.length * 10;
        if (r % 2 === 0) { doc.setFillColor(248, 250, 252); doc.rect(x0 - 6, y - 9, W - M - x0 + 6, rowH, "F"); }
        doc.setFont("helvetica", "normal"); doc.setTextColor(100, 116, 139); doc.text(k, x0, y);
        doc.setFont("helvetica", "bold"); doc.setTextColor(15, 23, 42); doc.text(lines, valX, y);
        y += rowH;
      });

      // Colour swatches
      y += 8;
      const chips = [["Strap", v.strapColour]];
      if (s.material.designs && !["solid", "photo"].includes(v.designStyle)) chips.push(["Second", v.colour2]);
      if (v.front.mode !== "none") chips.push([v.sides === "different" ? "Front print" : "Print", v.front.colour]);
      if (v.sides === "different" && v.back.mode !== "none") chips.push(["Back print", v.back.colour]);
      let cx = x0;
      doc.setFontSize(8);
      chips.forEach(([label, hex]) => {
        doc.setFillColor(...hexRgb(hex)); doc.setDrawColor(203, 213, 225); doc.roundedRect(cx, y, 22, 22, 3, 3, "FD");
        doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold"); doc.text(label, cx + 28, y + 9);
        doc.setFont("helvetica", "normal"); doc.setTextColor(100, 116, 139); doc.text(hex.toUpperCase(), cx + 28, y + 19);
        cx += 112;
        if (cx > W - M - 100) { cx = x0; y += 28; }
      });
      y += cx === x0 ? 6 : 34;

      // Uploaded artwork
      const art = [["Logo", v.front.logo], ["Back logo", v.sides === "different" ? v.back.logo : null], ["Badge", s.card ? v.card : null]].filter(([, u]) => u);
      let ax = x0;
      for (const [label, url] of art) {
        try {
          const im = await loadImg(url);
          const k = Math.min(110 / im.naturalWidth, 50 / im.naturalHeight);
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(im.naturalWidth * k * 3)); c.height = Math.max(1, Math.round(im.naturalHeight * k * 3));
          const ctx = c.getContext("2d"); ctx.fillStyle = "#e2e8f0"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(im, 0, 0, c.width, c.height);
          if (y + 58 < H - 66) {
            doc.setFontSize(8); doc.setTextColor(100, 116, 139); doc.text(label, ax, y);
            doc.addImage(c.toDataURL("image/png"), "PNG", ax, y + 5, c.width / 3, c.height / 3);
            ax += 130;
          }
        } catch (_) { /* skip an unreadable image */ }
      }

      // Approval footer
      const fy = H - 64;
      doc.setDrawColor(203, 213, 225); doc.line(M, fy, W - M, fy);
      doc.setFontSize(9); doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold");
      doc.text("Approval", M, fy + 18);
      doc.setFont("helvetica", "normal");
      doc.text("Signature ______________________________     Name ______________________     Date ______________", M + 60, fy + 18);
      doc.setFontSize(7.5); doc.setTextColor(148, 163, 184);
      doc.text("Preview for illustration. Colours on screen and in print vary; final colours are matched to Pantone (PMS). Hardware shown is representative.", M, fy + 36);
    }
    return doc.output("blob");
  }

  async function downloadProof(e) {
    const btn = e.currentTarget;
    const ref = makeRef();
    btn.disabled = true; btn.textContent = "Building proof...";
    try {
      const blob = await proofPdfBlob(ref, ui.form);
      const a = h("a", { href: URL.createObjectURL(blob), download: `AZX-lanyard-proof-${ref}.pdf` });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      say(`Proof downloaded (reference ${ref}).`);
    } catch (err) {
      console.error(err);
      say("Sorry, the proof couldn't be generated. Please check your connection and try again.");
    } finally {
      btn.disabled = false; btn.textContent = "Download PDF proof";
    }
  }

  // ---------- Quote request ----------
  function dataUrlToBlob(url) {
    const [head, b64] = url.split(",");
    const mime = (head.match(/:(.*?);/) || [])[1] || "application/octet-stream";
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }

  async function submitQuote(e) {
    e.preventDefault();
    const form = e.target;
    const data = Object.fromEntries(new FormData(form).entries());
    const errors = [];
    if (!data.name.trim()) errors.push("name");
    if (!/^\S+@\S+\.\S+$/.test(data.email.trim())) errors.push("email");
    form.querySelectorAll("input").forEach((i) => i.removeAttribute("aria-invalid"));
    if (errors.length) {
      errors.forEach((n) => form.elements[n].setAttribute("aria-invalid", "true"));
      form.elements[errors[0]].focus();
      say("Please add your " + errors.join(" and ") + ".");
      return;
    }
    const ref = makeRef();
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Sending...";
    const hasFiles = versions.some((v) => v.front.logo || v.back.logo || v.card || v.photo);
    try {
      if (CFG.quote.endpoint) {
        const fd = new FormData();
        fd.append("reference", ref);
        Object.entries(data).forEach(([k, v]) => fd.append(k, v));
        fd.append("spec", specText());
        fd.append("config", JSON.stringify({ v: 2, versions: versions.map(stripImages) }));
        fd.append("shareLink", shareUrl());
        const seen = new Set();
        versions.forEach((v, i) => {
          [["logo-front", v.front.logo, v.front.logoName], ["logo-back", v.back.logo, v.back.logoName], ["badge", v.card, v.cardName], ["background", v.photo, v.photoName]]
            .forEach(([kind, url, name]) => {
              if (!url || seen.has(url)) return;
              seen.add(url);
              fd.append(`v${i + 1}-${kind}`, dataUrlToBlob(url), name || kind + ".png");
            });
        });
        try { fd.append("proof", await proofPdfBlob(ref, data), `${ref}.pdf`); } catch (_) { /* the proof is optional */ }
        const res = await fetch(CFG.quote.endpoint, { method: "POST", body: fd });
        if (!res.ok) throw new Error("HTTP " + res.status);
        ui.quoteSent = { message: `Thanks ${data.name.split(" ")[0]}. Your reference is ${ref}. We'll be in touch at ${data.email} shortly.` };
      } else if (CFG.quote.email) {
        const body = `Quote request ${ref}\n\nName: ${data.name}\nCompany: ${data.company}\nEmail: ${data.email}\nPhone: ${data.phone}\nNeeded by: ${data.needed}\n\n${specText()}\n\nNotes: ${data.notes}\n\nDesign link: ${shareUrl()}` + (hasFiles ? "\n\n(Please attach your logo / artwork files to this email.)" : "");
        window.location.href = `mailto:${CFG.quote.email}?subject=${encodeURIComponent("Lanyard quote request " + ref)}&body=${encodeURIComponent(body)}`;
        ui.quoteSent = { message: `Your email app should now be open with the request ready to send (reference ${ref}).` + (hasFiles ? " Please attach your artwork files before sending." : "") };
      } else {
        ui.quoteSent = { demo: true, message: `The form worked (reference ${ref}), but no destination is set up yet. Set quote.endpoint or quote.email in js/config.js before going live.` };
      }
    } catch (err) {
      btn.disabled = false; btn.textContent = "Send quote request";
      say("Sorry, that didn't send. Please try again or download the PDF proof and email it to us.");
      return;
    }
    ui.msg = "";
    render();
  }

  // Segmented control: one pressed button out of a few short options.
  const seg = (options, current, label, onpick) =>
    h("div", { class: "segmented", role: "radiogroup", "aria-label": label }, options.map(([id, text]) =>
      h("button", {
        type: "button",
        role: "radio",
        class: id === current ? "is-selected" : null,
        "aria-checked": String(id === current),
        onclick: () => onpick(id),
      }, text)));

  // Colour swatches: one round button per palette colour plus a custom colour.
  function swatches(current, label, onpick) {
    const isCustom = !CFG.colours.some((c) => c.hex.toLowerCase() === current.toLowerCase());
    return h("div", { class: "swatches", role: "radiogroup", "aria-label": label },
      CFG.colours.map((c) => {
        const sel = c.hex.toLowerCase() === current.toLowerCase();
        return h("button", {
          type: "button",
          role: "radio",
          class: "swatch" + (sel ? " is-selected" : ""),
          "aria-checked": String(sel),
          title: c.name,
          "aria-label": c.name,
          style: `--c:${c.hex}`,
          onclick: () => onpick(c.hex),
        });
      }),
      h("label", { class: "swatch swatch-custom" + (isCustom ? " is-selected" : ""), title: "Custom colour", style: isCustom ? `--c:${current}` : null },
        // change (not input) so the native picker isn't torn down by a re-render while it's open
        h("input", { type: "color", value: current, "aria-label": label + ", custom colour", onchange: (e) => onpick(e.target.value) }),
        h("span", { "aria-hidden": "true" }, "+")));
  }

  // Small strip showing what each design looks like in the current colours.
  function designSwatch(style) {
    const a = state.strapColour, b = state.colour2;
    const bg = {
      solid: a,
      gradient: `linear-gradient(90deg,${a},${b})`,
      "stripe-centre": `linear-gradient(${a} 36%,${b} 36% 64%,${a} 64%)`,
      "stripe-edges": `linear-gradient(${a} 6%,${b} 6% 22%,${a} 22% 78%,${b} 78% 94%,${a} 94%)`,
      dots: `radial-gradient(${b} 22%,transparent 24%) 0 0/9px 9px,${a}`,
      chevron: `repeating-linear-gradient(60deg,${a} 0 4px,${b} 4px 7px)`,
      diagonal: `repeating-linear-gradient(45deg,${a} 0 5px,${b} 5px 10px)`,
      checks: `conic-gradient(${b} 25%,${a} 0 50%,${b} 0 75%,${a} 0) 0 0/12px 12px`,
      photo: state.photo ? `url(${state.photo}) center/cover` : "linear-gradient(135deg,#94a3b8,#cbd5e1)",
    }[style];
    return h("span", { class: "design-swatch", style: `background:${bg}` });
  }

  // Drop zone: click to browse or drag a file onto it. Shows the file once uploaded.
  function upload({ id, label, hint, current, currentName, accept, onFile, onRemove }) {
    const input = h("input", { type: "file", accept, class: "visually-hidden", id,
      onchange: (e) => { onFile(e.target.files[0]); e.target.value = ""; } });
    const drop = h("label", {
      class: "dropzone" + (current ? " has-file" : ""),
      for: id,
      ondragover: (e) => { e.preventDefault(); drop.classList.add("is-over"); },
      ondragleave: () => drop.classList.remove("is-over"),
      ondrop: (e) => { e.preventDefault(); drop.classList.remove("is-over"); onFile(e.dataTransfer.files[0]); },
    },
      current
        ? [h("img", { src: current, alt: "" }), h("span", {}, currentName || "Uploaded", h("br"), h("small", {}, "Click or drop to replace"))]
        : [h("strong", {}, label), h("small", {}, hint)]);
    return h("div", { class: "stack-sm" }, input, drop,
      current ? h("button", { type: "button", class: "link", onclick: onRemove }, "Remove") : null);
  }

  const photoUpload = () => upload({
    id: "photo-input", accept: "image/png,image/jpeg,image/webp",
    label: "Upload a background image", hint: "A wide photo or pattern works best. It repeats along the strap.",
    current: state.photo, currentName: state.photoName, onFile: loadPhoto, onRemove: () => set({ photo: null, photoName: "" }),
  });

  // Background image for the "Your image" design: downscaled so the preview stays light.
  function loadPhoto(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.naturalWidth * k));
      c.height = Math.max(1, Math.round(img.naturalHeight * k));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      set({ photo: c.toDataURL("image/jpeg", 0.88), photoAspect: c.width / c.height, photoName: file.name });
    };
    img.src = url;
  }

  // Badge design shown inside the holder: shrunk to 900px so the preview stays light.
  function loadCard(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { alert("Please choose an image file (PNG, JPG or WebP)."); return; }
    if (file.size > 10 * 1024 * 1024) { alert("That file is over 10 MB. Please use a smaller version."); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.naturalWidth * k));
      c.height = Math.max(1, Math.round(img.naturalHeight * k));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      set({ card: c.toDataURL("image/jpeg", 0.88), cardName: file.name });
    };
    img.onerror = () => { URL.revokeObjectURL(url); alert("We couldn't read that image. Try a PNG or JPG."); };
    img.src = url;
  }

  // Logo upload: keeps SVGs as they are and shrinks big images to 1200px.
  function loadLogo(file, side) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { alert("Please choose an image file (PNG, JPG, SVG or WebP)."); return; }
    if (file.size > 10 * 1024 * 1024) { alert("That file is over 10 MB. Please use a smaller version."); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const nw = img.naturalWidth || 300, nh = img.naturalHeight || 300;
        let logo = reader.result;
        if (file.type !== "image/svg+xml") {
          const k = Math.min(1, 1200 / Math.max(nw, nh));
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(nw * k));
          c.height = Math.max(1, Math.round(nh * k));
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          logo = c.toDataURL("image/png");
        }
        set({ [side]: { ...state[side], logo, logoAspect: nw / nh, logoName: file.name } });
      };
      img.onerror = () => alert("We couldn't read that image. Try a PNG or JPG.");
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  // Imprint step: what's printed, per side when front and back differ.
  // Product photo cropped to its visible part (box) and centred in a size×size square.
  function thumb(o, size) {
    if (!o.img) return h("span", { class: "thumb thumb-none", style: `width:${size}px;height:${size}px` }, "None");
    const [w, ht, left, top, right, bottom] = o.box;
    const k = Math.min((size - 12) / (right - left), (size - 12) / (bottom - top));
    return h("span", { class: "thumb", style: `width:${size}px;height:${size}px` },
      h("img", { src: o.img, alt: "", draggable: "false",
        style: `width:${w * k}px;height:${ht * k}px;left:${size / 2 - ((left + right) / 2) * k}px;top:${size / 2 - ((top + bottom) / 2) * k}px` }));
  }

  // Grid of picture tiles for one option list (state[key] holds the picked id).
  // Hovering a tile previews it on the lanyard.
  function tiles(key, list) {
    return h("div", { class: "tiles" }, list.map((o) => {
      const on = o.id === state[key];
      return h("button", {
        type: "button", class: "tile" + (on ? " is-selected" : ""), "aria-pressed": String(on),
        title: o.code ? `${o.name} (${o.code})` : o.name, onclick: () => set({ [key]: o.id }),
        onmouseenter: () => peek(key, o.id), onmouseleave: () => peek(null),
      },
        thumb(o, 76),
        h("span", { class: "tile-name" }, o.name),
        o.code ? h("span", { class: "tile-code" }, o.code) : null);
    }));
  }

  function imprintForm() {
    const m = resolved().material;
    const side = state.sides === "different" ? ui.editSide : "front";
    const imp = state[side];
    // Typing only redraws the preview, so the text box keeps focus.
    const setImp = (patch, light) => {
      state[side] = { ...state[side], ...patch };
      if (light) renderPreview(); else render();
    };
    const field = (label, ...body) => h("div", { class: "field" }, h("span", {}, label), ...body);
    const small = (...args) => { const el = seg(...args); el.classList.add("segmented-sm"); return el; };
    const tint = logoTint(imp);
    const hasText = imp.mode === "text" || imp.mode === "both";
    const hasLogo = imp.mode === "logo" || imp.mode === "both";

    return h("div", { class: "stack" },
      field("Print on", seg([["one", "One side"], ["same", "Both sides, same"], ["different", "Front & back different"]], state.sides, "Print on", (v) => {
        if (v === "one") { ui.editSide = "front"; setSide("front"); }
        set({ sides: v });
      })),
      state.sides === "different"
        ? h("div", { class: "side-tabs" }, seg([["front", "Edit front"], ["back", "Edit back"]], ui.editSide, "Side", (v) => { ui.editSide = v; setSide(v); render(); }))
        : null,
      seg([["none", "Blank"], ["text", "Text"], ["logo", "Logo"], ["both", "Logo + text"]], imp.mode, "Imprint type", (v) => setImp({ mode: v })),
      hasText ? h("label", { class: "field" }, h("span", {}, "Text"),
        h("input", { type: "text", maxlength: "60", value: imp.text, placeholder: "Your company, event or slogan",
          oninput: (e) => setImp({ text: e.target.value }, true) })) : null,
      hasText ? h("div", { class: "row" },
        h("label", { class: "field" }, h("span", {}, "Font"),
          h("select", { onchange: (e) => setImp({ font: e.target.value }) },
            CFG.fonts.map((fo) => h("option", { value: fo.id, selected: fo.id === imp.font, style: `font-family:${fo.css}` }, fo.name)))),
        h("label", { class: "check" }, h("input", { type: "checkbox", checked: imp.bold, onchange: (e) => setImp({ bold: e.target.checked }) }), "Bold")) : null,
      hasLogo ? upload({
        id: "logo-input-" + side, accept: "image/png,image/jpeg,image/svg+xml,image/webp",
        label: "Upload your logo", hint: "PNG with a transparent background works best. SVG, JPG and WebP also accepted.",
        current: imp.logo, currentName: imp.logoName, onFile: (f) => loadLogo(f, side),
        onRemove: () => setImp({ logo: null, logoAspect: 1, logoName: "" }),
      }) : null,
      hasLogo && imp.logo ? field("Logo colours",
        seg([["one", "One colour"], ["full", "Full colour"]], tint ? "one" : "full", "Logo colours", (v) => setImp({ logoTint: v === "one" })),
        h("small", { class: "hint" }, tint
          ? "Printed in your imprint colour, the way silkscreen and woven lanyards are usually made."
          : m.fullColourLogo ? "Printed exactly as uploaded." : "Multi-colour logos cost more on silkscreen and may be simplified on woven. We'll confirm on your proof.")) : null,
      // The imprint colour isn't used when only a full-colour logo is printed.
      imp.mode !== "none" && (hasText || tint) ? field("Imprint colour", swatches(imp.colour, "Imprint colour", (hex) => setImp({ colour: hex }))) : null,
      imp.mode !== "none" ? h("div", { class: "row row-wrap" },
        field("Size", small([["s", "S"], ["m", "M"], ["l", "L"]], imp.size, "Size", (v) => setImp({ size: v }))),
        // Spacing is the gap between repeats, or between logo and text when printed once.
        imp.layout === "single" && imp.mode !== "both" ? null
          : field("Spacing", small([["tight", "Tight"], ["normal", "Normal"], ["loose", "Loose"]], imp.spacing, "Spacing", (v) => setImp({ spacing: v }))),
        field("Layout", small([["repeat", "Repeat"], ["single", "Once per side"]], imp.layout, "Layout", (v) => setImp({ layout: v })))) : null,
      imp.mode !== "none" ? h("p", { class: "hint" }, m.imprintNote) : null);
  }

  const STEPS = [
    {
      id: "material",
      title: "Material",
      summary: () => resolved().material.short,
      body: () => h("div", { class: "material-list", role: "radiogroup", "aria-label": "Material" }, CFG.materials.map((m) =>
        h("button", {
          type: "button",
          role: "radio",
          class: "material" + (m.id === state.material ? " is-selected" : ""),
          "aria-checked": String(m.id === state.material),
          onclick: () => set({ material: m.id }),
        },
          h("img", { src: m.swatch, alt: "" }),
          h("span", { class: "material-text" },
            h("strong", {}, m.name),
            h("span", {}, m.blurb),
            m.badge ? h("span", { class: "badge" }, m.badge) : null)))),
    },
    {
      id: "width",
      title: "Width & length",
      summary: () => `${resolved().width.label} × ${resolved().length.label}`,
      body: () => h("div", { class: "stack" },
        h("div", { class: "widths", role: "radiogroup", "aria-label": "Width" }, CFG.widths.map((w) =>
          h("button", {
            type: "button",
            role: "radio",
            class: "width" + (w.id === state.width ? " is-selected" : ""),
            "aria-checked": String(w.id === state.width),
            onclick: () => set({ width: w.id }),
          },
            h("span", { class: "width-bar", style: `height:${Math.round(w.inches * 30)}px;background:${state.strapColour}` }),
            h("span", {}, w.label)))),
        h("div", { class: "field" },
          h("span", {}, "Length"),
          seg(CFG.lengths.map((l) => [l.id, `${l.label} · ${l.note}`]), state.length, "Length", (id) => set({ length: id })))),
    },
    {
      id: "colour",
      title: "Colour & design",
      summary: () => {
        const r = resolved();
        return colourName(state.strapColour) + (r.design.style !== "solid" ? " · " + byId(CFG.designStyles, r.design.style).name : "");
      },
      body: () => {
        const style = resolved().design.style;
        const designs = resolved().material.designs;
        const twoColour = !["solid", "photo"].includes(style);
        const field = (label, ...children) => h("div", { class: "field" }, h("span", {}, label), ...children);
        return h("div", { class: "stack" },
          designs ? field("Design", h("div", { class: "designs", role: "radiogroup", "aria-label": "Design" }, CFG.designStyles.map((d) =>
            h("button", {
              type: "button",
              role: "radio",
              class: "design" + (d.id === style ? " is-selected" : ""),
              "aria-checked": String(d.id === style),
              onclick: () => set({ designStyle: d.id }),
            }, h("span", { class: "design-chip" }, designSwatch(d.id)), h("span", {}, d.name))))) : null,
          field(twoColour ? "Main colour" : "Strap colour", swatches(state.strapColour, "Strap colour", (hex) => set({ strapColour: hex }))),
          twoColour ? field("Second colour", swatches(state.colour2, "Second colour", (hex) => set({ colour2: hex }))) : null,
          style === "photo" ? photoUpload() : null,
          designs ? null : h("p", { class: "hint" }, "Want stripes, gradients or a photo? Choose Digital Sublimation for full-colour designs."),
          h("p", { class: "hint" }, "Screen colours are approximate. We match to Pantone (PMS) on your proof."));
      },
    },
    {
      id: "imprint",
      title: "Imprint",
      summary: () => ({ none: "Blank", text: "Text", logo: "Logo", both: "Logo + text" })[state.front.mode] +
        ({ one: "", same: ", 2 sides", different: ", front & back" })[state.sides],
      body: imprintForm,
    },
    {
      // Plain HTML for now. Only No breakaway, XBA and CYL-BA are wired up;
      // the others are greyed out until they are.
      id: "breakaway",
      title: "Safety breakaway",
      summary: () => byId(CFG.breakaways, state.breakaway).name,
      body: () => h("div", {},
        h("p", { class: "hint" }, "Releases at the back of the neck if the lanyard is pulled. Recommended for events, schools and workplaces."),
        tiles("breakaway", CFG.breakaways)),
    },
    {
      id: "fittings",
      title: "Fittings",
      summary: () => byId(CFG.endFinishes, state.endFinish).name.split(",")[0] +
        (state.adjuster !== "none" ? " + " + byId(CFG.adjusters, state.adjuster).name.toLowerCase() : ""),
      body: () => h("div", { class: "stack" },
        h("div", { class: "field" }, h("span", {}, "End finish (where the strap meets the hook)"), tiles("endFinish", CFG.endFinishes)),
        h("div", { class: "field" }, h("span", {}, "Slider or bead (adjusts the drop)"), tiles("adjuster", CFG.adjusters))),
    },
    {
      id: "buckle",
      title: "Detachable buckle",
      summary: () => byId(CFG.buckles, state.buckle).name.replace("No detachable buckle", "None"),
      body: () => h("div", {},
        h("p", { class: "hint" }, "Lets the bottom half (and badge) unclip without taking the lanyard off."),
        tiles("buckle", CFG.buckles)),
    },
    {
      id: "attachment",
      title: "Hook & attachment",
      summary: () => { const a = findAttachment(state.attachment); return a ? a.code : "None"; },
      // Type chips pick which group's hooks show as tiles; every hook is drawn on the preview.
      body: () => {
        const g = byId(CFG.attachmentGroups, state.attachGroup);
        return h("div", { class: "stack" },
          h("p", { class: "hint" }, "Hover a hook to try it on the preview."),
          h("div", { class: "chips", role: "group", "aria-label": "Type" }, CFG.attachmentGroups.map((o) =>
            h("button", { type: "button", class: "chip" + (o.id === g.id ? " is-selected" : ""), "aria-pressed": String(o.id === g.id),
              onclick: () => set({ attachGroup: o.id }) },
              o.name, h("span", { class: "chip-count" }, String(o.items.length))))),
          tiles("attachment", [{ id: "none", name: "No attachment" }, ...g.items]));
      },
    },
    {
      id: "addon",
      // Non-breaking hyphen (\u2011) so a narrow screen wraps before "add-ons", not inside it.
      title: "Badge holder & add\u2011ons",
      // Add-ons hang from the hook, so there is none without one.
      summary: () => { const a = state.attachment === "none" ? null : findAddon(state.addon); return a ? a.code : "None"; },
      // Styled like the design: Type chips, picture tiles (with hover preview) and the badge drop zone.
      body: () => {
        if (state.attachment === "none") return h("p", { class: "hint" }, "Choose a hook or clip first. Add-ons hang from the attachment.");
        const g = byId(CFG.addonGroups, state.addonGroup);
        const addon = findAddon(state.addon);
        return h("div", { class: "stack" },
          h("div", { class: "chips", role: "group", "aria-label": "Type" }, CFG.addonGroups.map((o) =>
            h("button", { type: "button", class: "chip" + (o.id === g.id ? " is-selected" : ""), "aria-pressed": String(o.id === g.id),
              onclick: () => set({ addonGroup: o.id }) },
              o.name, h("span", { class: "chip-count" }, String(o.items.length))))),
          tiles("addon", [{ id: "none", name: "No add-on" }, ...g.items]),
          addon && addon.group.cardMode
            ? h("div", { class: "field" }, h("span", {}, "See your badge in it (optional)"),
                upload({ id: "card-input", label: "Upload your badge or ID card design",
                  hint: "We'll show it inside the holder. It isn't printed unless you ask.",
                  accept: "image/png,image/jpeg,image/webp",
                  current: state.card, currentName: state.cardName, onFile: loadCard,
                  onRemove: () => set({ card: null, cardName: "" }) }))
            : null);
      },
    },
    {
      id: "quote",
      title: "Quantity & quote",
      summary: () => totalQty().toLocaleString() + " pcs" + (versions.length > 1 ? ` · ${versions.length} versions` : ""),
      body: () => {
        const price = estimatePrice();
        const many = versions.length > 1;
        const minFor = (v) => withVersion(v, minQty);
        const specTable = (v) => h("table", { class: "spec" }, h("tbody", {}, specRows(v).map(([k, val]) => h("tr", {}, h("th", {}, k), h("td", {}, val)))));
        const wrap = h("div", { class: "stack" },
          h("div", { class: "field" },
            h("span", {}, many ? "Versions in this quote" : `Quantity (minimum ${minQty()})`),
            h("div", { class: "versions" }, versions.map((v, i) => h("div", { class: "version" + (i === active ? " is-active" : "") },
              h("span", { class: "version-dot", style: `--c:${v.strapColour}` }),
              h("input", { class: "version-name", name: "vname-" + i, value: v.label, "aria-label": "Version name",
                oninput: (e) => { v.label = e.target.value; }, onchange: () => render() }),
              h("input", { class: "version-qty", type: "number", name: "quantity-" + i, min: String(minFor(v)), step: "50", value: String(v.quantity), "aria-label": "Quantity for " + v.label,
                onchange: (e) => { v.quantity = Math.max(minFor(v), Math.round(Number(e.target.value) || 0)); render(); } }),
              h("span", { class: "version-pcs" }, "pcs"),
              i === active ? h("span", { class: "version-editing" }, "Editing") : h("button", { type: "button", class: "btn-small", onclick: () => switchVersion(i) }, "Edit"),
              many ? h("button", { type: "button", class: "icon-btn", title: "Remove " + v.label, "aria-label": "Remove " + v.label, onclick: () => removeVersion(i) }, "\u00d7") : null))),
            h("button", { type: "button", class: "link", onclick: addVersion }, "+ Add another version (e.g. staff and visitor colours)")),
          h("div", { class: "stack-sm" },
            h("span", { class: "spec-title" }, "Your order"),
            many
              ? versions.map((v, i) => h("details", { class: "spec-details", open: i === active }, h("summary", {}, h("span", { class: "version-dot", style: `--c:${v.strapColour}` }), v.label), specTable(v)))
              : h("div", { class: "spec-wrap" }, specTable(state))),
          price
            ? h("div", { class: "price" }, h("span", {}, "Estimated total"),
                h("strong", {}, fmtMoney(price.total, price.currency)),
                h("small", {}, `${fmtMoney(price.unit, price.currency)} each` + (price.setup ? ` + ${fmtMoney(price.setup, price.currency)} setup` : "")))
            : h("div", { class: "price price-pending" }, h("span", {}, "Price"), h("strong", {}, "Quote on request"),
                h("small", {}, "Send your design and we'll reply with pricing and a free digital proof.")),
          h("div", { class: "actions" },
            h("button", { type: "button", class: "btn btn-secondary", onclick: downloadProof }, "Download PDF proof"),
            h("button", { type: "button", class: "btn btn-secondary", onclick: copyLink }, "Copy share link")),
          h("p", { id: "quote-msg", class: "quote-msg", role: "status" }, ui.msg));

        if (ui.quoteSent) {
          wrap.append(h("div", { class: "notice" + (ui.quoteSent.demo ? " notice-demo" : ""), role: "status" },
            h("strong", {}, ui.quoteSent.demo ? "Demo mode: nothing was sent" : "Quote request sent"),
            h("p", {}, ui.quoteSent.message),
            h("button", { type: "button", class: "link", onclick: () => { ui.quoteSent = null; render(); } }, "Start another request")));
          return wrap;
        }

        const input = (name, label, type, required, autocomplete) =>
          h("label", { class: "field" }, h("span", {}, label + (required ? " *" : "")),
            h("input", { name, type, required, autocomplete, value: ui.form[name] || null }));
        wrap.append(h("form", { class: "quote-form", novalidate: true, onsubmit: submitQuote,
            oninput: (e) => { if (e.target.name) ui.form[e.target.name] = e.target.value; } },
          h("h3", {}, "Request a quote"),
          h("div", { class: "row" },
            input("name", "Full name", "text", true, "name"),
            input("company", "Company / organisation", "text", false, "organization")),
          h("div", { class: "row" },
            input("email", "Email", "email", true, "email"),
            input("phone", "Phone", "tel", false, "tel")),
          h("div", { class: "row" }, input("needed", "Date needed by", "date", false), h("span", { class: "field" })),
          h("label", { class: "field" }, h("span", {}, "Notes"),
            (() => { const t = h("textarea", { name: "notes", rows: "3", placeholder: "Pantone colours, artwork details, delivery address or anything else we should know" }); t.value = ui.form.notes || ""; return t; })()),
          h("button", { type: "submit", class: "btn btn-primary" }, "Send quote request")));
        return wrap;
      },
    },
  ];

  function set(patch) {
    Object.assign(state, patch);
    render();
  }

  function renderSteps() {
    $("#steps").replaceChildren(...STEPS.map((step, i) =>
      h("section", { class: "step is-open", id: "step-" + step.id },
        h("div", { class: "step-head" },
          h("span", { class: "step-num" }, String(i + 1)),
          h("h2", { class: "step-title" }, step.title),
          h("span", { class: "step-summary" }, step.summary())),
        h("div", { class: "step-body" }, step.body()))));
  }

  // Hover preview: show an option on the lanyard without picking it (mouse only).
  let peekTimer;
  function peek(key, id) {
    clearTimeout(peekTimer);
    if (!window.matchMedia("(hover: hover)").matches) return;
    peekTimer = setTimeout(() => {
      if (!key) { renderPreview(); return; }
      const saved = state[key];
      state[key] = id;
      renderPreview();
      state[key] = saved;
    }, key ? 120 : 60);
  }

  function renderPreview() {
    const s = resolved();
    const canvas = $("#preview-canvas");
    canvas.innerHTML = window.LanyardRender.renderLanyard(s);
    // The back is drawn as its own view (with the back text), not mirrored, so text reads correctly.
    canvas.firstElementChild.style.transform = `scale(${ui.zoom})`;
    $("#zoom-level").textContent = Math.round(ui.zoom * 100) + "%";
    $("#preview-caption").textContent = `${s.material.short} · ${s.width.label} × ${s.length.label} · ${colourName(s.strapColour)} · ${ui.side === "back" ? "Back" : "Front"}`;
    $("#progress-step").textContent = `Step 1 of ${CFG.steps.length}`;
    $("#progress-name").textContent = CFG.steps[0];
    $("#progress-fill").style.width = `${100 / CFG.steps.length}%`;
  }

  function render() {
    renderSteps();
    renderPreview();
  }

  document.querySelectorAll("[data-side]").forEach((btn) => btn.addEventListener("click", () => {
    setSide(btn.dataset.side);
    // With different front and back text, the Imprint step edits the side being viewed.
    if (state.sides === "different") { ui.editSide = ui.side; render(); } else renderPreview();
  }));

  const zoomBy = (z) => { ui.zoom = Math.max(0.6, Math.min(2.5, z)); renderPreview(); };
  $("#zoom-in").addEventListener("click", () => zoomBy(ui.zoom + 0.25));
  $("#zoom-out").addEventListener("click", () => zoomBy(ui.zoom - 0.25));
  $("#zoom-reset").addEventListener("click", () => zoomBy(1));

  readShare();
  render();
})();
