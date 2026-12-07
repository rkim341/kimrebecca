/* Custom cursor: a solid 16px pink circle (--color-pink-300).
   - Over something you can act on (a link, button, draggable logo, or a
     [data-hover-image] tag) it shrinks to 8px (.is-action).
   - Over text it becomes a 4px bar as tall as that text's capital letters (.is-text).
   - Over the big REBECCA KIM name (instead of the text bar) or near (not on) a header star it becomes the "drag the star!" pill (.is-drag-star).
   Only on devices with a mouse; touch screens keep their normal behavior. */
(function () {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  var ACTION = "a, button, [role='button'], label, select, summary, " +
               ".footer__logo, .site-footer--physics, [data-hover-image], .intro__star, .intro__loose-star";

  var CAP = 0.72; // Geist's capital-letter height as a share of the font size: the letters themselves, not the line box

  var dot = document.createElement("div");
  dot.className = "cursor";
  dot.setAttribute("aria-hidden", "true");
  document.body.appendChild(dot);
  document.documentElement.classList.add("has-custom-cursor");

  // the text node under the pointer when it's over actual glyphs (not the empty space around a paragraph)
  function textAt(x, y) {
    var node;
    if (document.caretPositionFromPoint) {
      var pos = document.caretPositionFromPoint(x, y);
      node = pos && pos.offsetNode;
    } else if (document.caretRangeFromPoint) {
      var r = document.caretRangeFromPoint(x, y);
      node = r && r.startContainer;
    }
    if (!node || node.nodeType !== 3 || !node.textContent.trim()) return null;
    var range = document.createRange();
    range.selectNodeContents(node);
    var rects = range.getClientRects();
    for (var i = 0; i < rects.length; i++) {
      var b = rects[i];
      if (x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) return node;
    }
    return null;
  }

  // the pill hugs its text: measure the label once the font is ready, add 6px on each side
  function measurePill() {
    var m = document.createElement("span");
    m.textContent = "drag the star!";
    m.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:400 16px/20px " + getComputedStyle(document.body).fontFamily;
    document.body.appendChild(m);
    var w = m.getBoundingClientRect().width;
    m.remove();
    if (w) dot.style.setProperty("--pill-w", Math.ceil(w) + 12 + "px");
  }
  measurePill();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measurePill);

  var STAR = ".intro__star, .intro__loose-star";
  var NEAR_STAR = 70; // px from a header star's center
  // over the big home-page name (while it's on the page, not flown into the nav) or near one of the header stars
  function nearStar(x, y) {
    var name = document.querySelector(".intro__name");
    if (name && !name.classList.contains("is-hidden")) {
      var n = name.getBoundingClientRect();
      if (x >= n.left && x <= n.right && y >= n.top && y <= n.bottom) return true;
    }
    var stars = document.querySelectorAll(STAR);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i].getBoundingClientRect();
      if (Math.hypot(x - (s.left + s.width / 2), y - (s.top + s.height / 2)) < NEAR_STAR) return true;
    }
    return false;
  }

  document.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    dot.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
    dot.classList.add("is-visible");
    // on / dragging a star: the small cursor. Over the name or near a star (not on it): the pill
    var onStar = !!(e.target.closest && e.target.closest(STAR));
    var drag = !onStar && nearStar(e.clientX, e.clientY);
    dot.classList.toggle("is-drag-star", drag);
    var action = !drag && !!(e.target.closest && e.target.closest(ACTION));
    dot.classList.toggle("is-action", action);
    var text = (action || drag) ? null : textAt(e.clientX, e.clientY);
    if (text) dot.style.setProperty("--cursor-text-h", parseFloat(getComputedStyle(text.parentNode).fontSize) * CAP + "px");
    dot.classList.toggle("is-text", !!text);
  });
  document.documentElement.addEventListener("pointerleave", function () {
    dot.classList.remove("is-visible");
  });
})();
