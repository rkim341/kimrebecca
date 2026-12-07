/* Swipeable rows (the Core Features phones on tablet and phone).
   The row is cut off at the edges of the case study column; a side fades out
   (--fade-l / --fade-r) only while there's more to see past it. */
(function () {
  var FADE = "32px";
  var rows = Array.prototype.slice.call(document.querySelectorAll(".device-gallery"));
  if (!rows.length) return;

  function fades(row) {
    var max = row.scrollWidth - row.clientWidth;
    row.style.setProperty("--fade-l", row.scrollLeft > 1 ? FADE : "0px");
    row.style.setProperty("--fade-r", row.scrollLeft < max - 1 ? FADE : "0px");
  }
  rows.forEach(function (row) {
    row.addEventListener("scroll", function () { fades(row); }, { passive: true });
    fades(row);
  });
  // Mouse: click and drag to scroll (touch and trackpads already scroll natively)
  rows.forEach(function (row) {
    var down = false, startX = 0, startLeft = 0, moved = false;
    row.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startLeft = row.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 4) return;
      moved = true;
      row.classList.add("is-dragging");
      row.scrollLeft = startLeft - dx;
    });
    function end() {
      if (!down) return;
      down = false;
      row.classList.remove("is-dragging");
    }
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    row.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });
  function all() { rows.forEach(fades); }
  window.addEventListener("resize", all);
  window.addEventListener("load", all);
})();
