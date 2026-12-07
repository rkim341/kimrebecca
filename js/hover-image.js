/* Hover image: any element with data-hover-image="path" shows that image
   next to the cursor while hovered, and the image follows the mouse.
   Clicking the element opens the image in a centered modal; clicking
   anywhere (or pressing Escape) closes it.
   Images in the case study sections (team photos etc.) open in the same
   modal when clicked. The research affinity map is left out: hovering it
   is for the theme details. */
(function () {
  var targets = document.querySelectorAll("[data-hover-image]");
  var zoomables = Array.prototype.filter.call(document.querySelectorAll(".section .media img"), function (im) {
    return !im.closest(".research__media, a");
  });
  if (!targets.length && !zoomables.length) return;

  var img = document.createElement("img");
  img.className = "hover-image";
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
  document.body.appendChild(img);

  var modal = document.createElement("div");
  modal.className = "image-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  var modalImg = document.createElement("img");
  modalImg.className = "image-modal__image";
  modal.appendChild(modalImg);
  document.body.appendChild(modal);

  var OFFSET = 16; // px from the cursor
  var EDGE = 16;   // minimum space kept between the image and the viewport edge
  var opener = null, lastX = 0, lastY = 0;

  // below-right of the cursor; flips to the other side of the cursor when it
  // would leave the viewport, then is clamped so it always stays fully on screen
  function place(e) {
    if (e) { lastX = e.clientX; lastY = e.clientY; }
    var w = img.offsetWidth, h = img.offsetHeight;
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var x = lastX + OFFSET, y = lastY + OFFSET;
    if (x + w > vw - EDGE) x = lastX - OFFSET - w;
    if (y + h > vh - EDGE) y = lastY - OFFSET - h;
    x = Math.max(EDGE, Math.min(x, vw - EDGE - w));
    y = Math.max(EDGE, Math.min(y, vh - EDGE - h));
    img.style.transform = "translate(" + x + "px," + y + "px)";
  }
  img.addEventListener("load", function () { place(); }); // size is known once loaded

  function open(el, src, alt) {
    opener = el;
    modalImg.src = src || el.getAttribute("data-hover-image");
    modalImg.alt = alt != null ? alt : el.textContent.replace(/\s+/g, " ").trim();
    img.classList.remove("is-visible");
    modal.classList.add("is-open");
    modal.setAttribute("tabindex", "-1");
    modal.focus();
  }
  function close() {
    if (!modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    if (opener) opener.focus();
  }

  modal.addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  Array.prototype.forEach.call(targets, function (el) {
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.addEventListener("pointerenter", function (e) {
      if (e.pointerType === "touch" || modal.classList.contains("is-open")) return;
      img.src = el.getAttribute("data-hover-image");
      img.classList.add("is-visible"); // visible first so its size can be measured
      place(e);
    });
    el.addEventListener("pointermove", place);
    el.addEventListener("pointerleave", function () { img.classList.remove("is-visible"); });
    el.addEventListener("click", function () { open(el); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(el); }
    });
  });

  zoomables.forEach(function (im) {
    im.classList.add("is-zoomable");
    im.setAttribute("role", "button");
    im.setAttribute("tabindex", "0");
    function go() { open(im, im.currentSrc || im.src, im.alt); }
    im.addEventListener("click", go);
    im.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
    });
  });
})();
