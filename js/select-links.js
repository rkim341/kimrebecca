/* Lets you highlight text inside a link card (title, description) without
   opening the link: if the click ends a text selection, it's ignored. */
(function () {
  document.addEventListener("click", function (e) {
    var card = e.target.closest && e.target.closest(".project-card");
    if (!card) return;
    var sel = window.getSelection();
    if (sel && !sel.isCollapsed && sel.toString().trim() && card.contains(sel.anchorNode)) {
      e.preventDefault();
    }
  });
})();
