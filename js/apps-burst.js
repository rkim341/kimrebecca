/* Hover "5 different apps" / "5 unofficial apps" and the app icons ease out of
   the text one by one; they tuck back in when the pointer leaves the area.
   Tap toggles on touch screens. */
(function () {
  var triggers = Array.prototype.slice.call(document.querySelectorAll(".apps-trigger"));
  if (!triggers.length) return;

  // each icon's art is the same 209 x 125 canvas; centre of the icon within it
  var APPS = [
    { f: "app2.png", w: 68, cx: 102, cy: 35, delay: 0 },   // calendar
    { f: "app1.png", w: 76, cx: 33,  cy: 57, delay: 20 },  // canvas
    { f: "app3.png", w: 74, cx: 178, cy: 39, delay: 40 }, // outlook
    { f: "app5.png", w: 73, cx: 148, cy: 86, delay: 60 }, // maps
    { f: "app4.png", w: 74, cx: 77,  cy: 92, delay: 80 }  // bus
  ];
  var W = 209, H = 125;

  triggers.forEach(function (trigger) {
    var block = trigger.closest(".statement, .section__title");
    if (!block) return;
    var base = (trigger.getAttribute("data-apps-path") || "../assets/gatech/");
    block.classList.add("has-apps");

    var burst = document.createElement("div");
    burst.className = "apps-burst";
    burst.setAttribute("aria-hidden", "true");
    var imgs = APPS.map(function (a) {
      var img = new Image();
      img.src = base + a.f;
      img.alt = ""; img.draggable = false;
      img.style.setProperty("--d", a.delay + "ms");
      img.style.width = a.w + "px";
      img.style.left = (a.cx - a.w / 2) + "px";
      img.style.top = (a.cy - a.w / 2) + "px";
      burst.appendChild(img);
      return img;
    });
    block.appendChild(burst);

    function aim() {
      // sit just above the hovered words, centred over them
      var bl = block.getBoundingClientRect();
      var tr = trigger.getClientRects()[0] || trigger.getBoundingClientRect();
      var w = burst.offsetWidth * 0.7;
      var left = tr.left + tr.width / 2 - bl.left - w / 2;
      // bottom edge directly above the hovered words (rendered at 70%, anchored bottom-left)
      burst.style.top = (tr.top - bl.top - burst.offsetHeight) + "px";
      burst.style.left = Math.max(0, Math.min(left, bl.width - w)) + "px";
      var b = burst.getBoundingClientRect();
      var rects = trigger.getClientRects();
      var r = rects.length ? rects[0] : trigger.getBoundingClientRect();
      var k = b.width / W; // the cluster is shown scaled down (see CSS)
      var px = (r.left + r.width / 2 - b.left) / k, py = (r.top + r.height / 2 - b.top) / k;
      APPS.forEach(function (a, i) {
        imgs[i].style.setProperty("--tx", (px - a.cx) + "px");
        imgs[i].style.setProperty("--ty", (py - a.cy) + "px");
      });
    }

    var timer = 0;
    function open() { clearTimeout(timer); aim(); burst.classList.add("is-open"); }
    function close() { clearTimeout(timer); timer = setTimeout(function () { burst.classList.remove("is-open"); }, 140); }

    [trigger, burst].forEach(function (el) {
      el.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") open(); });
      el.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") close(); });
    });
    trigger.addEventListener("click", function () {
      if (burst.classList.contains("is-open")) burst.classList.remove("is-open"); else open();
    });
    document.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch" && !trigger.contains(e.target) && !burst.contains(e.target)) burst.classList.remove("is-open");
    });
    window.addEventListener("resize", function () { if (burst.classList.contains("is-open")) aim(); });
  });
})();
