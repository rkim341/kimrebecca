/* Table of contents: marks the section you're reading.
   The active link gets aria-current="true" (primary color) and the dot slides to it (.toc__dot).
   A section becomes active once its top passes 40% of the way down the screen. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll(".toc__link[href^='#']"));
  if (!links.length) return;

  var items = links
    .map(function (link) {
      return { link: link, section: document.getElementById(link.getAttribute("href").slice(1)) };
    })
    .filter(function (item) { return item.section; });

  var current = null, ticking = false;
  var pinned = null; // the link that was clicked stays marked until the reader scrolls themselves

  // a single dot that slides (ease-out, see .toc__dot) from the previous link to the new one
  var toc = links[0].parentNode;
  var dot = document.createElement("span");
  dot.className = "toc__dot is-instant";
  dot.textContent = "•";
  dot.setAttribute("aria-hidden", "true");
  toc.appendChild(dot);

  function moveDot(link) {
    dot.style.transform = "translateY(" + link.offsetTop + "px)";
  }

  function update() {
    ticking = false;
    var line = window.innerHeight * 0.4;
    var active = items[0];
    items.forEach(function (item) {
      if (item.section.getBoundingClientRect().top <= line) active = item;
    });
    // at the very bottom of the page, the last section is active
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      active = items[items.length - 1];
    }
    if (pinned) active = pinned;
    if (active === current) return;
    if (current) current.link.removeAttribute("aria-current");
    active.link.setAttribute("aria-current", "true");
    moveDot(active.link);
    if (!current) {
      // first placement jumps straight there; later moves animate
      dot.getBoundingClientRect();
      requestAnimationFrame(function () { dot.classList.remove("is-instant"); });
    }
    current = active;
  }

  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }

  // once it sticks, keep the section links (not the back arrow above them) centered vertically in the window
  function center() {
    var first = links[0], last = links[links.length - 1];
    var linksTop = first.offsetTop;                                  // from the top of the TOC
    var linksMid = linksTop + (last.offsetTop + last.offsetHeight - linksTop) / 2;
    toc.style.setProperty("--toc-top", Math.max(0, window.innerHeight / 2 - linksMid) + "px");
  }

  // clicking a link glides to its section: quick start, long soft landing (ease-out)
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var glide = null;
  function easeOut(t) { return 1 - Math.pow(1 - t, 4); }
  function scrollToSection(section) {
    var from = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var to = Math.min(max, Math.max(0, section.getBoundingClientRect().top + from));
    var dist = Math.abs(to - from);
    if (reduced || dist < 2) { window.scrollTo(0, to); return; }
    var ms = Math.min(1100, 500 + dist * 0.15); // farther sections take a little longer
    var start = null;
    if (glide) cancelAnimationFrame(glide);
    function frame(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / ms);
      window.scrollTo(0, from + (to - from) * easeOut(t));
      glide = t < 1 ? requestAnimationFrame(frame) : null;
    }
    glide = requestAnimationFrame(frame);
  }
  // a wheel or touch during the glide hands control back to the reader
  ["wheel", "touchstart", "keydown"].forEach(function (type) {
    window.addEventListener(type, function () {
      if (glide) { cancelAnimationFrame(glide); glide = null; }
      if (pinned) { pinned = null; onScroll(); }
    }, { passive: true });
  });
  items.forEach(function (item) {
    item.link.addEventListener("click", function (e) {
      e.preventDefault();
      pinned = item; onScroll();
      scrollToSection(item.section);
      history.replaceState(null, "", "#" + item.section.id);
    });
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { center(); onScroll(); });
  center();
  update();
})();
