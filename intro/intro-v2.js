(function () {
  // v2 of /intro/intro.js, used only by the redesigned /index.html: the same film behaviour plus a focus trap.
  // /intro/intro.js stays as it was.
  var root = document.getElementById("forge-intro");
  var open = document.getElementById("fiOpen");
  if (!root || !open) return;

  var vid = document.getElementById("fiFilm");
  var close = document.getElementById("fiClose");
  var lastFocus = null;
  var closing = false;

  function focusables() {
    return Array.prototype.filter.call(
      root.querySelectorAll('button, [href], input, select, textarea, video[controls], [tabindex]:not([tabindex="-1"])'),
      function (el) { return !el.disabled && el.getClientRects().length; }
    );
  }

  function show() {
    closing = false;
    lastFocus = document.activeElement;
    root.hidden = false;
    document.body.classList.add("fi-lock");
    if (close) close.focus();
    play();
  }

  function play() {
    if (!vid) return hide();
    root.classList.add("is-playing");
    vid.currentTime = 0;
    vid.muted = false;
    var p = vid.play();
    if (p && p.catch) {
      p.catch(function () {
        vid.muted = true;
        var q = vid.play();
        if (q && q.catch) q.catch(hide);
      });
    }
  }

  function hide() {
    if (root.hidden || closing) return;
    closing = true;
    document.body.classList.remove("fi-lock");
    if (vid) { try { vid.pause(); } catch (e) {} }
    root.classList.add("is-out");
    // Focus goes back to the opener at once, not after the fade.
    var back = lastFocus && lastFocus.focus ? lastFocus : open;
    back.focus();
    setTimeout(function () {
      root.hidden = true;
      root.classList.remove("is-out", "is-playing");
      closing = false;
    }, 700);
  }

  open.addEventListener("click", show);
  if (close) close.addEventListener("click", hide);
  if (vid) {
    vid.addEventListener("ended", hide);
    vid.addEventListener("error", hide);
  }
  document.addEventListener("keydown", function (e) {
    if (root.hidden || closing) return;
    if (e.key === "Escape" || e.key === "Esc") { e.preventDefault(); hide(); return; }
    if (e.key !== "Tab") return;
    var f = focusables();
    if (!f.length) { e.preventDefault(); return; }
    var first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (!root.contains(a)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  });
  // A click or programmatic focus outside the open dialog is pulled back in.
  document.addEventListener("focusin", function (e) {
    if (!root.hidden && !closing && !root.contains(e.target) && close) close.focus();
  });
})();
