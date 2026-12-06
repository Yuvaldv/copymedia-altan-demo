/* A scan light sweeps the original page; then copies slide out from under it one by one
   while the counter climbs to 250, and a "like the original" check lands. */
(() => {
  const hero = document.querySelector("[data-hero]");
  if (!hero) return;
  const copies = [...hero.querySelectorAll(".sheet--copy")].sort((a, b) => a.style.getPropertyValue("--i") - b.style.getPropertyValue("--i"));
  const qty = hero.querySelector("[data-qty]");
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  window.HERO = {
    update(p) {
      const scan = clamp((p - 0.04) / 0.3);
      hero.style.setProperty("--scan", scan.toFixed(4));
      hero.style.setProperty("--scanning", scan > 0 && scan < 1 ? "1" : "0");
      copies.forEach((c, i) => c.style.setProperty("--c", ease(clamp((p - 0.34 - i * 0.07) / 0.14)).toFixed(4)));
      const n = clamp((p - 0.34) / 0.36);
      qty.textContent = Math.round(n * n * 250);
      hero.classList.toggle("is-done", p >= 0.72);
    },
  };
  window.HERO.update(0);
})();
