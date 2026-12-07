/* Home nav: on landing there's no bar; the big REBECCA KIM sits on the left and
   WORK / ABOUT are stacked on the right. As soon as you start scrolling,
   the name glides into the bar (left), the links swing up into a row (right)
   and the frosted bar fades in; scrolling back to the top reverses it.

   Motion design
   - Name: 1.1s, a long soft ease-out, with a light blur that peaks early in the
     move and clears as it settles, so it reads as motion rather than a jump.
   - Links: staggered. WORK goes first and fastest, then ABOUT, each a
     beat later and a little slower, so they arrive one by one and settle side by
     side in the row. Back to the stack: reversed (ABOUT first).
   - Every animation starts from where things are on screen right now, so
     scrolling back mid-move turns around smoothly instead of jumping.
   - Reduced motion: switches instantly. */
(function () {
  var nav = document.querySelector(".site-nav--home");
  var name = document.querySelector(".intro__name");
  if (!nav || !name || !nav.animate) return;
  var brand = nav.querySelector(".site-nav__brand");
  var links = Array.prototype.slice.call(nav.querySelectorAll(".site-nav__link"));
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var EASE = "cubic-bezier(0.16, 1, 0.3, 1)"; // ease-out: quick start, long gentle landing
  var NAME_MS = 1100;
  var LINK_MS = [700, 760];                    // WORK, ABOUT
  var LINK_DELAY = [0, 60];

  var START = 24; // px of scroll before it switches to the bar
  var compact = false, ticking = false, brandAnim = null, nameAnim = null;

  // transform that moves/scales a box onto another box (top-left origin)
  function cover(box, target) {
    return "translate(" + (target.left - box.left) + "px," + (target.top - box.top) + "px)" +
      " scale(" + target.width / box.width + ")";
  }
  function glide(el, start, end) {
    return el.animate(
      [
        { transform: start, filter: "blur(0px)" },
        { filter: "blur(2px)", offset: 0.25 },
        { transform: end, filter: "blur(0px)" }
      ],
      { duration: NAME_MS, easing: EASE }
    );
  }

  function setCompact(on, instant) {
    compact = on;
    var still = reduced || instant;

    // where everything is on screen right now (mid-animation positions included)
    var linkFrom = links.map(function (l) { return l.getBoundingClientRect(); });
    var brandNow = brand.getBoundingClientRect();
    var nameNow = name.getBoundingClientRect();
    links.forEach(function (l) { l.getAnimations().forEach(function (a) { a.cancel(); }); });
    if (brandAnim) { brandAnim.cancel(); brandAnim = null; }
    if (nameAnim) { nameAnim.cancel(); nameAnim = null; }
    // resting places, with no transforms
    var brandBox = brand.getBoundingClientRect();
    var nameBox = name.getBoundingClientRect();
    // whichever of the two is visible right now is where the move starts from
    var from = on ? nameNow : brandNow;

    nav.classList.toggle("is-compact", on);

    // ---- links: staggered slide, leader first
    var order = on ? links.slice() : links.slice().reverse(); // into the row: WORK, ABOUT
    order.forEach(function (l, i) {
      var f = linkFrom[links.indexOf(l)], to = l.getBoundingClientRect();
      var dx = f.left - to.left, dy = f.top - to.top;
      if (still || (!dx && !dy)) return;
      l.animate(
        [{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }],
        { duration: LINK_MS[i] || LINK_MS[LINK_MS.length - 1], delay: LINK_DELAY[i] || 0, easing: EASE, fill: "backwards" }
      );
    });

    // ---- name: only one copy is ever visible. Into the bar, the small nav name
    // flies in (its target is fixed). Back to the top, the big heading itself flies
    // home: it's in the page flow, so its target stays right even while you scroll.
    if (on) {
      name.classList.add("is-hidden");
      if (!still) brandAnim = glide(brand, cover(brandBox, from), "none");
    } else {
      name.classList.remove("is-hidden");
      if (!still) nameAnim = glide(name, cover(nameBox, from), "none");
    }
  }

  function update(instant) {
    ticking = false;
    var past = window.scrollY > START;
    if (past !== compact) setCompact(past, instant === true);
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update(true); // page opened already scrolled: no animation
})();
