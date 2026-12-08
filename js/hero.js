/* Print proof: the photo is split into its cyan, magenta and yellow plates, printed out of register.
   Scrolling slides the plates into perfect register, the headline's ink ghosts converge,
   the registration marks line up, and the proof is approved for print. */
(() => {
  const hero = document.querySelector("[data-hero]");
  if (!hero) return;
  const canvas = hero.querySelector("[data-plates]");
  const src = hero.querySelector("[data-plate-src]");
  const regOut = hero.querySelector("[data-reg]");
  const ctx = canvas.getContext("2d");
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  // per plate: offset in fractions of the sheet width, and rotation (rad), at full misregistration
  const PL = [
    { dx: -0.05, dy: -0.035, r: -0.025 }, // cyan
    { dx: 0.045, dy: 0.02, r: 0.018 },    // magenta
    { dx: 0.01, dy: 0.05, r: -0.01 },     // yellow
  ];
  let plates = null, plain = false, W = 0, H = 0, off = 1, lastReg = "";

  function build() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !src.naturalWidth) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.width = Math.round(box.width * dpr);
    H = canvas.height = Math.round(box.height * dpr);
    // cover-fit the photo into W×H
    const s = Math.max(W / src.naturalWidth, H / src.naturalHeight);
    const sw = W / s, sh = H / s, sx = (src.naturalWidth - sw) / 2, sy = (src.naturalHeight - sh) / 2;
    const base = document.createElement("canvas"); base.width = W; base.height = H;
    const b = base.getContext("2d");
    b.drawImage(src, sx, sy, sw, sh, 0, 0, W, H);
    try {
      const d = b.getImageData(0, 0, W, H).data;
      plates = [0, 1, 2].map((ch) => {
        const c = document.createElement("canvas"); c.width = W; c.height = H;
        const cx = c.getContext("2d"), im = cx.createImageData(W, H), o = im.data;
        for (let i = 0; i < d.length; i += 4) {
          o[i] = ch === 0 ? d[i] : 255; o[i + 1] = ch === 1 ? d[i + 1] : 255; o[i + 2] = ch === 2 ? d[i + 2] : 255; o[i + 3] = 255;
        }
        cx.putImageData(im, 0, 0);
        return c;
      });
    } catch (e) { plain = true; plates = [base]; }
    draw();
  }

  function draw() {
    if (!plates) return;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
    if (plain) { ctx.globalAlpha = 0.55 + 0.45 * (1 - off); ctx.drawImage(plates[0], 0, 0); ctx.globalAlpha = 1; return; }
    ctx.globalCompositeOperation = "multiply";
    plates.forEach((c, i) => {
      const p = PL[i];
      ctx.save();
      ctx.translate(W / 2 + p.dx * W * off, H / 2 + p.dy * W * off);
      ctx.rotate(p.r * off);
      ctx.scale(1 + 0.1 * off, 1 + 0.1 * off);
      ctx.drawImage(c, -W / 2, -H / 2);
      ctx.restore();
    });
    ctx.globalCompositeOperation = "source-over";
  }

  window.HERO = {
    update(p) {
      const k = ease(clamp((p - 0.04) / 0.6));
      off = 1 - k;
      hero.style.setProperty("--off", off.toFixed(4));
      hero.style.setProperty("--k", k.toFixed(4));
      const mm = (off * 2.4).toFixed(1);
      const reg = off < 0.004 ? "רישום: מושלם" : `רישום: ${mm} מ״מ`;
      if (reg !== lastReg) { regOut.textContent = reg; lastReg = reg; }
      hero.classList.toggle("is-done", p >= 0.7);
      draw();
    },
  };
  if (src.complete && src.naturalWidth) build(); else src.addEventListener("load", build, { once: true });
  let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(build, 150); });
  window.HERO.update(0);
})();
