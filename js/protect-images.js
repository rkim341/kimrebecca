/* Keeps images and videos on the site from being exported: no right-click menu
   (Save Image / Copy Image / Open in New Tab), no dragging them to another tab
   or the desktop, and no copying them as part of a text selection. */
(function () {
  var MEDIA = "img, video, picture, .image-modal";
  function onMedia(e) { return e.target.closest && e.target.closest(MEDIA); }

  document.addEventListener("contextmenu", function (e) { if (onMedia(e)) e.preventDefault(); });
  document.addEventListener("dragstart", function (e) { if (onMedia(e)) e.preventDefault(); });

  // a copied selection never carries images along
  document.addEventListener("copy", function (e) {
    var sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;
    var holder = document.createElement("div");
    for (var i = 0; i < sel.rangeCount; i++) holder.appendChild(sel.getRangeAt(i).cloneContents());
    if (!holder.querySelector("img, video, picture")) return;
    e.preventDefault();
    e.clipboardData.setData("text/plain", sel.toString());
  });

  function lock(root) {
    root.querySelectorAll("img").forEach(function (img) { img.setAttribute("draggable", "false"); });
  }
  lock(document);
  // images added later (hover preview, modal, star walker) get the same treatment
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType !== 1) return;
        if (n.tagName === "IMG") n.setAttribute("draggable", "false");
        else lock(n);
      });
    });
  }).observe(document.body, { childList: true, subtree: true });
})();
