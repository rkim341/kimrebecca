/* Custom cursor: a solid 16px pink circle (--color-pink-300).
   - Over something you can act on (a link, button, draggable logo, or a
     [data-hover-image] tag) it shrinks to 8px (.is-action).
   - Over text it becomes a 4px bar as tall as that text's capital letters (.is-text).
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

  document.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    dot.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
    dot.classList.add("is-visible");
    var action = !!(e.target.closest && e.target.closest(ACTION));
    dot.classList.toggle("is-action", action);
    var text = action ? null : textAt(e.clientX, e.clientY);
    if (text) dot.style.setProperty("--cursor-text-h", parseFloat(getComputedStyle(text.parentNode).fontSize) * CAP + "px");
    dot.classList.toggle("is-text", !!text);
  });
  document.documentElement.addEventListener("pointerleave", function () {
    dot.classList.remove("is-visible");
  });
})();
