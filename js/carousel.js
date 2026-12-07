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
  function all() { rows.forEach(fades); }
  window.addEventListener("resize", all);
  window.addEventListener("load", all);
})();
