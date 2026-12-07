/* Research: the affinity map turns into what a theme was about (the notes,
   what students said, and what it became).
   - Desktop: hover (or focus) a theme in the ranked list. The other rows fade
     back while one is hovered; leaving the list brings the image back.
   - Tablet and phone (under 1024px): the card is always showing in place of the
     image, starting on theme 1. Hover or tap a row to switch themes; the card
     stays on the last one chosen. */
(function () {
  var small = matchMedia("(max-width: 1023px)");

  document.querySelectorAll(".research").forEach(function (block) {
    var list = block.querySelector(".ranked-list");
    var media = block.querySelector(".research__media");
    if (!list || !media) return;
    var rows = Array.prototype.slice.call(list.querySelectorAll(".ranked-list__item[data-theme]"));
    var panels = media.querySelectorAll(".research-panel");
    var current = null;

    function show(key) {
      current = key;
      list.classList.toggle("has-active", !!key);
      media.classList.toggle("is-showing", !!key);
      rows.forEach(function (r) { r.classList.toggle("is-active", r.dataset.theme === key); });
      panels.forEach(function (p) { p.hidden = p.dataset.theme !== key; });
    }
    function rest() { show(small.matches ? (current || rows[0].dataset.theme) : null); }

    rows.forEach(function (r) {
      r.addEventListener("mouseenter", function () { show(r.dataset.theme); });
      r.addEventListener("focus", function () { show(r.dataset.theme); });
      r.addEventListener("click", function () { show(r.dataset.theme); });
    });
    list.addEventListener("mouseleave", function () { if (!small.matches) show(null); });
    list.addEventListener("focusout", function (e) { if (!small.matches && !list.contains(e.relatedTarget)) show(null); });
    small.addEventListener("change", function () { current = null; rest(); });
    rest();
  });
})();
