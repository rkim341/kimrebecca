/* The star logo walks along REBECCA KIM on the home page.
   - The letters are the ground. Their real outline is measured from the
     rendered glyphs; the gaps between letters go down to the baseline.
   - The star's shape is its five points (measured from the logo, without the
     swirl on top), so it always sits right on the letters.
   - It only ever goes forward (left to right), at a steady pace from the moment
     the page loads: it tips over the point in front until another point touches
     a letter, rolls down into gaps, and climbs up the side of the next letter.
   - If it ever gets wedged (against a wall, in a crevice), it just stays
     stuck there until someone picks it up and puts it somewhere else.
   - Where it touches a letter, the letter warms up with a faint pink glow.
   - It rolls into the V of the M and gets stuck there until someone lifts it
     out. Stuck (anywhere) for 5 seconds while you're looking at the page, it says "save me!". Put back on the letters, it carries on to the end of the name.
   - Off the end of the name, or dragged away from it, it becomes a loose star:
     it falls to the bottom of the header and can be picked up and thrown around,
     like the stars in the footer. A new star then appears on the R and sets off.
   To remove: delete this file, its <script> tag in index.html, and the
   "Star walk" block in css/components.css. */
(function () {
  var name = document.querySelector(".intro__name");
  var header = document.querySelector(".intro");
  if (!name || !header || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var textNode = name.firstChild;
  if (!textNode || textNode.nodeType !== 3) return;
  var TEXT = textNode.nodeValue;

  var SRC = "assets/images/star-logo.png";
  var CX = 62, CY = 69;              // centre of the star in the image (124x128)
  var TIP_R = 60.5, INNER_R = 37.5;  // the star's points and the notches between them (image pixels)
  var SIZE = 0.36;                   // star width as a share of the name's font size
  var DEG = Math.PI / 180;
  var STEP = 72 * DEG;               // a roll on flat ground
  var ROLL_MS = 620;                 // per 72° of rolling: a steady walking pace
  var MAX_LOOSE = 20;
  // loose stars (same feel as the footer's)
  var GRAVITY = 0.32, BOUNCE = 0.58, AIR = 0.992, FLOOR_FRICTION = 0.93, THROW = 0.9;

  var walker = makeImg("intro__star");
  name.appendChild(walker);
  function makeImg(cls) {
    var el = new Image();
    el.src = SRC; el.alt = ""; el.draggable = false;
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    return el;
  }

  // ---- the star's outline: distance from the centre to the edge all the way round,
  // trimmed to the five-pointed star so the swirl on top doesn't count
  var RAD = [];
  function starRadius(f) { // the ideal star's edge at angle f (0 = straight up, clockwise)
    var k = Math.floor(f / (36 * DEG)), a1 = k * 36 * DEG, a2 = a1 + 36 * DEG;
    var r1 = k % 2 === 0 ? TIP_R : INNER_R, r2 = k % 2 === 0 ? INNER_R : TIP_R;
    var x1 = r1 * Math.sin(a1), y1 = -r1 * Math.cos(a1), x2 = r2 * Math.sin(a2), y2 = -r2 * Math.cos(a2);
    var ux = Math.sin(f), uy = -Math.cos(f), ex = x2 - x1, ey = y2 - y1;
    return (x1 * ey - y1 * ex) / (ux * ey - uy * ex);
  }
  function measureStar() {
    var c = document.createElement("canvas");
    c.width = walker.naturalWidth; c.height = walker.naturalHeight;
    var ctx = c.getContext("2d");
    ctx.drawImage(walker, 0, 0);
    var data = ctx.getImageData(0, 0, c.width, c.height).data;
    function solid(x, y) {
      x = Math.round(x); y = Math.round(y);
      return x >= 0 && y >= 0 && x < c.width && y < c.height && data[(y * c.width + x) * 4 + 3] > 128;
    }
    RAD = [];
    for (var k = 0; k < 360; k += 2) {
      var f = k * DEG, r = Math.min(80, starRadius(f) + 1);
      while (r > 0 && !solid(CX + r * Math.sin(f), CY - r * Math.cos(f))) r -= 0.5;
      RAD.push({ x: r * Math.sin(f), y: -r * Math.cos(f) });
    }
  }

  // ---- the ground: the top of the letters in every column; gaps go down to the baseline
  var fs, s, W, Hn, capTop, ground = [], ink = [], firstBox, lastBox, startX;
  function measureText() {
    var cs = getComputedStyle(name);
    fs = parseFloat(cs.fontSize);
    var lh = parseFloat(cs.lineHeight) || fs;
    W = name.offsetWidth; Hn = name.offsetHeight;
    var box = name.getBoundingClientRect(), k = W / box.width; // undo any transform (nav animation)

    var c = document.createElement("canvas");
    c.width = Math.ceil(W); c.height = Math.ceil(Hn);
    var ctx = c.getContext("2d");
    ctx.font = cs.fontWeight + " " + fs + "px " + cs.fontFamily;
    var m = ctx.measureText("H");
    var baseline = (lh - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
    var range = document.createRange(), boxes = [];
    for (var i = 0; i < TEXT.length; i++) {
      if (!TEXT[i].trim()) continue;
      range.setStart(textNode, i); range.setEnd(textNode, i + 1);
      var r = range.getBoundingClientRect(), left = (r.left - box.left) * k;
      boxes.push({ l: left, r: left + r.width * k });
      ctx.fillText(TEXT[i].toUpperCase(), left, baseline);
    }
    firstBox = boxes[0]; lastBox = boxes[boxes.length - 1];
    var data = ctx.getImageData(0, 0, c.width, c.height).data;
    capTop = baseline - m.actualBoundingBoxAscent;
    ground = []; ink = [];
    for (var x = 0; x < c.width; x++) {
      var t = null;
      for (var y = 0; y < c.height; y++) {
        if (data[(y * c.width + x) * 4 + 3] > 110) { t = y; break; }
      }
      ink[x] = t != null;
      ground[x] = t != null ? Math.min(t, baseline) : baseline;
    }
    s = fs * SIZE / walker.naturalWidth;
    walker.style.width = fs * SIZE + "px";
    walker.style.transformOrigin = CX * s + "px " + CY * s + "px";
    startX = firstBox.l + (firstBox.r - firstBox.l) * 0.45; // standing on the R
  }
  function groundAt(x) {
    var i = Math.round(x);
    return i < 0 || i >= ground.length ? Infinity : ground[i];
  }

  // ---- geometry: a pose is { x, y, a } (centre and angle)
  function points(p) {
    var cos = Math.cos(p.a), sin = Math.sin(p.a), out = [];
    for (var i = 0; i < RAD.length; i++) {
      var vx = RAD[i].x * s, vy = RAD[i].y * s;
      out.push({ x: p.x + vx * cos - vy * sin, y: p.y + vx * sin + vy * cos });
    }
    return out;
  }
  function overlaps(p) {
    var pts = points(p);
    for (var i = 0; i < pts.length; i++) if (pts[i].y > groundAt(pts[i].x) + 0.05) return true;
    return false;
  }
  function contacts(p) {
    return points(p).filter(function (q) {
      return q.y > Math.min(groundAt(q.x - 1), groundAt(q.x), groundAt(q.x + 1)) - 1;
    });
  }
  function turnAbout(p, piv, a) {
    var dx = p.x - piv.x, dy = p.y - piv.y, cos = Math.cos(a), sin = Math.sin(a);
    return { x: piv.x + dx * cos - dy * sin, y: piv.y + dx * sin + dy * cos, a: p.a + a };
  }
  // tip over the pivot (sign: 1 clockwise, -1 anticlockwise) until another part touches
  function tip(p, piv, sign, max) {
    var a = 0, inc = 2 * DEG;
    while (a < max) {
      var na = a + inc;
      if (overlaps(turnAbout(p, piv, sign * na))) {
        var lo = a, hi = na;
        for (var i = 0; i < 8; i++) {
          var mid = (lo + hi) / 2;
          if (overlaps(turnAbout(p, piv, sign * mid))) hi = mid; else lo = mid;
        }
        return lo;
      }
      a = na;
    }
    return null;
  }
  // how far it can drop straight down before touching (Infinity past the ends of the name)
  function fallDist(p) {
    var dy = 0;
    while (dy < 300 && !overlaps({ x: p.x, y: p.y + dy + 1, a: p.a })) dy += 1;
    if (dy >= 300) return Infinity;
    var lo = dy, hi = dy + 1;
    for (var i = 0; i < 6; i++) {
      var mid = (lo + hi) / 2;
      if (overlaps({ x: p.x, y: p.y + mid, a: p.a })) hi = mid; else lo = mid;
    }
    return lo;
  }
  function front(list) {
    var best = null;
    list.forEach(function (q) { if (!best || q.x > best.x) best = q; });
    return best;
  }
  // drop, then tip until it sits on two points. forward: only ever tip forwards (walking)
  function settle(p, segs, forward) {
    var dy = fallDist(p);
    if (dy === Infinity) { segs.loose = true; return p; }
    if (dy > 0.2) { var q = { x: p.x, y: p.y + dy, a: p.a }; segs.push({ kind: "fall", from: p, to: q }); p = q; }
    for (var n = 0; n < 4; n++) {
      var cs = contacts(p);
      if (!cs.length) break;
      var xs = cs.map(function (q) { return q.x; });
      var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
      if (minX <= p.x + 0.5 && maxX >= p.x - 0.5 && maxX - minX > 2) break; // resting on both sides of its centre
      var sign = forward || p.x > maxX ? 1 : -1;
      var piv = sign > 0 ? front(cs) : cs.reduce(function (b, q) { return q.x < b.x ? q : b; });
      var a = tip(p, piv, sign, Math.PI);
      if (a === null) break;
      var to = turnAbout(p, piv, sign * a);
      segs.push({ kind: "turn", from: p, piv: piv, a: sign * a, to: to });
      p = to;
    }
    return p;
  }
  // climbing the side of a letter: up a step and round one point, then snug against the side again
  function climb(p) {
    var q = { x: p.x, y: p.y - fs * SIZE * 0.55, a: p.a + STEP };
    for (var i = 0; i < 40 && overlaps(q); i++) q.y -= 0.5;          // clear of the side (upwards, never back)
    if (overlaps(q)) return null;
    var touched = false;
    for (var j = 0; j < 24; j++) {                                    // lean in until it touches
      var n = { x: q.x + 0.5, y: q.y, a: q.a };
      if (overlaps(n)) { touched = true; break; }
      q = n;
    }
    if (!touched && fallDist(q) > fs * SIZE * 0.12) return null;     // nothing to climb (or it's already over the top)
    var dy = fallDist(q);                                             // reached a ledge just under it? sit on it
    if (dy > 0 && dy < fs * SIZE * 0.12) q = { x: q.x, y: q.y + dy, a: q.a };
    return q;
  }
  // one step forward: tip over the front point
  function walk(p) {
    var segs = [], cs = contacts(p);
    if (!cs.length) { settle(p, segs, true); return segs; }
    cs.sort(function (m, n) { return n.x - m.x; });                 // front first
    var piv = cs[0], a = tip(p, piv, 1, 130 * DEG);
    if (a !== null && a < 4 * DEG) {                                  // something's in the way
      var up = climb(p);                                              // a letter's side: climb it
      if (up) { segs.push({ kind: "climb", from: p, to: up }); return segs; }
      if (p.x > lastBox.l && p.x < lastBox.r) return [];              // blocked in the M's valley: that's where it gets stuck
      // lying with an edge flat on the letter, the front point can't tip: roll over another contact instead
      for (var k = 1; k < cs.length; k++) {
        if (cs[0].x - cs[k].x < 1) continue;
        var b = tip(p, cs[k], 1, 130 * DEG);
        if (b === null || b >= 4 * DEG) { piv = cs[k]; a = b; break; }
      }
      if (a !== null && a < 4 * DEG) {                                // still blocked: ease forward a touch and sit back down
        var q = { x: p.x + fs * SIZE * 0.06, y: p.y - fs * SIZE * 0.04, a: p.a };
        if (!overlaps(q)) {
          segs.push({ kind: "climb", from: p, to: q });
          settle(q, segs, true);
          return segs;
        }
        return [];                                                    // a wall it can't get up: it stays put
      }
    }
    if (a === null) {                                                 // tipped off an edge: over it goes, then it drops
      var air = turnAbout(p, piv, STEP);
      segs.push({ kind: "turn", from: p, piv: piv, a: STEP, to: air });
      settle(air, segs, true);
    } else {
      segs.push({ kind: "turn", from: p, piv: piv, a: a, to: turnAbout(p, piv, a) });
    }
    return segs;
  }
  // in the M's valley: its centre has dipped below the top of the letters (on a flat top it sits well above)
  function inM(p) { return p.x > lastBox.l + 2 && p.x < lastBox.r - 2 && p.y > capTop; }

  // ---- "save me!": shown when it hasn't got anywhere for 5 seconds
  var help = document.createElement("span");
  help.className = "intro__help";
  help.textContent = "save me!";
  help.setAttribute("aria-hidden", "true");
  name.appendChild(help);
  // only time spent looking at the page counts: not on another tab, not with the
  // window minimized, not while another app (or window) has focus
  var progress = { x: -Infinity }, idleMs = 0, lastNow = null;
  function present() { return !document.hidden && document.hasFocus(); }
  function updateHelp(now) {
    var dt = lastNow === null ? 0 : Math.min(100, now - lastNow); // capped: a long gap is time spent away
    lastNow = now;
    if (dragging || pose.x > progress.x + 2) { progress = { x: pose.x }; idleMs = 0; }
    else if (present()) idleMs += dt;
    var show = !dragging && idleMs > 5000;
    help.classList.toggle("is-shown", show);
    if (show) help.style.transform = "translate(" + pose.x + "px," + (pose.y - TIP_R * s - 4) + "px) translate(-50%, -100%)";
  }

  // ---- drawing
  var pose = { x: 0, y: 0, a: 0 };
  function draw(p) {
    pose = p;
    walker.style.transform = "translate(" + (p.x - CX * s) + "px," + (p.y - CY * s) + "px) rotate(" + p.a + "rad)";
  }
  // a faint glow inside the letters: a copy of the name, clipped to the glyphs, painted with a soft pink spot
  function glow(q) {
    var g = document.createElement("span");
    g.className = "intro__glow";
    g.setAttribute("aria-hidden", "true");
    g.textContent = TEXT;
    g.style.backgroundImage = "radial-gradient(circle at " + q.x + "px " + (q.y + fs * 0.03) + "px, " +
      "color-mix(in srgb, var(--color-pink-300) 50%, transparent) 0, transparent " + fs * 0.16 + "px)";
    name.appendChild(g);
    g.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0 }], { duration: 1100, easing: "ease-out" })
      .onfinish = function () { g.remove(); };
  }
  // one glow, where the point that just came down hit a letter
  var lastGlow = null;
  function glowLanding(seg) {
    var best = null, bestScore = -Infinity;
    contacts(seg.to).forEach(function (q) {
      var i = Math.round(q.x);
      if (!(ink[i] || ink[i - 1] || ink[i + 1])) return;            // not on the floor of a gap
      var score = seg.piv ? Math.hypot(q.x - seg.piv.x, q.y - seg.piv.y) : q.x; // the point furthest from the pivot
      if (seg.piv && score < 4) return;                              // the point it pivoted on was already down
      if (score > bestScore) { bestScore = score; best = q; }
    });
    if (!best) return;
    var now = performance.now();
    if (lastGlow && now - lastGlow.t < 1500 && Math.hypot(best.x - lastGlow.x, best.y - lastGlow.y) < 10) return; // same spot: once
    lastGlow = { x: best.x, y: best.y, t: now };
    glow(best);
  }

  function duration(seg) {
    if (seg.kind === "fall") return Math.max(100, Math.sqrt(seg.to.y - seg.from.y) * 45);
    if (seg.kind === "climb") return ROLL_MS;
    return Math.max(80, ROLL_MS * Math.abs(seg.a) / STEP);
  }
  function poseAt(seg, t) {
    if (seg.kind === "fall") {
      var e = t * t; // speeds up as it drops
      return { x: seg.from.x, y: seg.from.y + (seg.to.y - seg.from.y) * e, a: seg.from.a };
    }
    if (seg.kind === "climb") {
      return { x: seg.from.x + (seg.to.x - seg.from.x) * t, y: seg.from.y + (seg.to.y - seg.from.y) * t,
               a: seg.from.a + (seg.to.a - seg.from.a) * t };
    }
    return turnAbout(seg.from, seg.piv, seg.a * t); // steady turning: one roll flows into the next
  }

  // ---- the walker's loop
  var stuck = false, wedged = false, rescued = false, dragging = false, queue = [], seg = null, segStart = 0;
  var idle = 0, bestX = -Infinity, sinceBest = 0;
  function plan() {
    if (stuck || wedged || dragging) return;
    if (!rescued && inM(pose)) { stuck = true; return; }   // wedged in the M: needs a hand
    if (pose.x > W + fs * 0.05) { loosen(pose, { x: 1.2, y: 0 }); return; } // past the end of the name
    queue = walk(pose);
    if (queue.loose) { loosen(pose, { x: 1.2, y: 0 }); queue = []; return; }
    // if a step gets nowhere, or it hasn't moved along in a while, it's wedged: it stays put until picked up
    var end = queue.length ? queue[queue.length - 1].to : pose;
    var moved = end.x - pose.x > 0.5 || Math.abs(end.y - pose.y) > 2;
    idle = moved ? 0 : idle + 1;
    if (end.x > bestX + 2) { bestX = end.x; sinceBest = 0; } else sinceBest++;
    if (idle >= 2 || sinceBest >= 8) {
      if (!rescued && pose.x > lastBox.l && pose.x < lastBox.r) stuck = true; // caught in the M: needs a hand, as usual
      else wedged = true;
      queue = [];
    }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    updateHelp(now);
    if (dragging) return;
    for (var guard = 0; guard < 4; guard++) {
      if (!seg) {
        if (!queue.length) plan();
        if (!queue.length) return;
        seg = queue.shift(); seg.ms = duration(seg);
        if (!segStart || now - segStart > 200) segStart = now;   // after a pause, start fresh
      }
      var t = (now - segStart) / seg.ms;
      if (t < 1) { draw(poseAt(seg, t)); return; }
      draw(seg.to);
      glowLanding(seg);
      segStart += seg.ms;                                        // carry over: no hitch between rolls
      seg = null;
    }
  }

  // ---- dragging the walker
  function local(e, el) {
    var b = el.getBoundingClientRect(), k = el.offsetWidth / b.width;
    return { x: (e.clientX - b.left) * k, y: (e.clientY - b.top) * k };
  }
  var grab = null, hist = [];
  walker.addEventListener("pointerdown", function (e) {
    if (!walker.classList.contains("is-ready")) return; // not placed yet
    e.preventDefault();
    try { walker.setPointerCapture(e.pointerId); } catch (err) {}
    var p = local(e, name);
    grab = { dx: pose.x - p.x, dy: pose.y - p.y };
    hist = [{ t: performance.now(), x: p.x, y: p.y }];
    dragging = true; seg = null; queue = [];
    walker.classList.add("is-dragging");
  });
  walker.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    var p = local(e, name), now = performance.now();
    hist.push({ t: now, x: p.x, y: p.y });
    while (hist.length > 2 && now - hist[0].t > 100) hist.shift();
    draw({ x: p.x + grab.dx, y: p.y + grab.dy, a: pose.a });
  });
  function release(e) {
    if (!dragging) return;
    dragging = false;
    walker.classList.remove("is-dragging");
    var p = e && e.clientX != null ? local(e, name) : { x: pose.x, y: pose.y };
    var onName = p.x > -fs * 0.1 && p.x < W + fs * 0.1 && p.y > -fs * 0.6 && p.y < Hn;
    if (!onName) {                                          // taken away from the name: it's a loose star now
      var a = hist[0], z = hist[hist.length - 1], dt = (z.t - a.t) / 16.67;
      var v = dt > 0 && performance.now() - z.t < 100 ? { x: (z.x - a.x) / dt * THROW, y: (z.y - a.y) / dt * THROW } : { x: 0, y: 0 };
      loosen(pose, v);
      return;
    }
    if (stuck) rescued = true;                              // lifted out of the M
    stuck = false; wedged = false; idle = 0; bestX = -Infinity; sinceBest = 0;
    var q = { x: pose.x, y: pose.y, a: pose.a };
    for (var lift = 0; lift < 200 && overlaps(q); lift++) q.y -= 1; // let go inside a letter: pops out on top
    draw(q);
    var segs = [];
    settle(q, segs, false);
    if (segs.loose) { loosen(q, { x: 0, y: 0 }); return; }
    queue = segs.slice(); segStart = 0;
  }
  walker.addEventListener("pointerup", release);
  walker.addEventListener("pointercancel", release);

  // ---- start: standing on the R, walking straight away
  function reset() {
    measureText();
    stuck = false; wedged = false; rescued = false; queue = []; seg = null; segStart = 0;
    progress = { x: -Infinity }; idleMs = 0;
    idle = 0; bestX = -Infinity; sinceBest = 0;
    var segs = [];
    draw(settle({ x: startX, y: capTop - fs * 0.5, a: 0 }, segs, false)); // placed straight away
    walker.classList.add("is-ready");
  }

  // ---- loose stars: fall to the bottom of the header, can be picked up and thrown
  var loose = [], looseRaf = null, looseLast = 0;
  function headerPoint(nameX, nameY) { // name coordinates → header coordinates
    var hb = header.getBoundingClientRect(), nb = name.getBoundingClientRect(), k = nb.width / name.offsetWidth;
    return { x: nb.left - hb.left + nameX * k, y: nb.top - hb.top + nameY * k };
  }
  function bounds() {
    var r = fs * SIZE * 0.5;
    var tipR = TIP_R * s; // the furthest a point reaches from the centre
    return { minX: tipR, maxX: header.clientWidth - tipR, minY: tipR, maxY: header.clientHeight - tipR, r: r };
  }
  function loosen(p, v) {
    var at = headerPoint(p.x, p.y);
    var el = makeImg("intro__loose-star");
    el.style.width = fs * SIZE + "px";
    el.style.transformOrigin = CX * s + "px " + CY * s + "px";
    header.appendChild(el);
    var l = { el: el, x: at.x, y: at.y, rot: p.a / DEG, vx: v.x, vy: v.y, vr: (v.x >= 0 ? 1 : -1) * (3 + Math.hypot(v.x, v.y) * 0.6),
              ox: CX * s, oy: CY * s, dragging: false, hist: [], resting: false };
    loose.push(l);
    if (loose.length > MAX_LOOSE) { var old = loose.shift(); old.el.remove(); }
    bindLoose(l);
    renderLoose(l);
    startLoose();
    reset();                                              // a new star sets off from the R
  }
  function renderLoose(l) {
    l.el.style.transform = "translate(" + (l.x - l.ox) + "px," + (l.y - l.oy) + "px) rotate(" + l.rot + "deg)";
  }
  function collide(a, b) {
    var D = fs * SIZE * 0.85, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d >= D) return;
    if (d < 0.001) { dx = 0; dy = -1; d = 1; }
    var nx = dx / d, ny = dy / d, over = D - d;
    if (a.dragging && b.dragging) return;
    var wa = a.dragging ? 0 : b.dragging ? 1 : 0.5, wb = b.dragging ? 0 : a.dragging ? 1 : 0.5;
    a.x -= nx * over * wa; a.y -= ny * over * wa;
    b.x += nx * over * wb; b.y += ny * over * wb;
    var vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (vn >= 0) return;
    var e = vn < -1.5 ? 0.55 : 0, j = -(1 + e) * vn / (wa + wb || 1);
    if (!a.dragging) { a.vx -= j * nx * wa; a.vy -= j * ny * wa; a.resting = false; }
    if (!b.dragging) { b.vx += j * nx * wb; b.vy += j * ny * wb; b.resting = false; }
  }
  function looseStep(t) {
    var dt = Math.min((t - looseLast) / 16.67, 3), bd = bounds(), active = false;
    looseLast = t;
    loose.forEach(function (l) {
      if (l.dragging) { active = true; return; }
      if (l.resting) return;
      l.vy += GRAVITY * dt;
      var drag = Math.pow(AIR, dt);
      l.vx *= drag; l.vy *= drag; l.vr *= drag;
      l.x += l.vx * dt; l.y += l.vy * dt; l.rot += l.vr * dt;
      if (l.x < bd.minX) { l.x = bd.minX; l.vx = Math.abs(l.vx) * BOUNCE; }
      else if (l.x > bd.maxX) { l.x = bd.maxX; l.vx = -Math.abs(l.vx) * BOUNCE; }
      if (l.y < bd.minY) { l.y = bd.minY; l.vy = Math.abs(l.vy) * BOUNCE; }
      else if (l.y >= bd.maxY) {
        l.y = bd.maxY;
        l.vy = -Math.abs(l.vy) * BOUNCE;
        if (Math.abs(l.vy) < 1.2) l.vy = 0;
        var f = Math.pow(FLOOR_FRICTION, dt);
        l.vx *= f;
        l.vr = l.vr * f + l.vx * 0.4 * (1 - f);
      }
    });
    for (var pass = 0; pass < 3; pass++)
      for (var i = 0; i < loose.length; i++)
        for (var k = i + 1; k < loose.length; k++) collide(loose[i], loose[k]);
    loose.forEach(function (l) {
      if (l.dragging) { renderLoose(l); return; }
      var speed = Math.hypot(l.vx, l.vy);
      if (!l.resting) {
        if (speed < 0.6 && Math.abs(l.vr) < 0.3) l.calm = (l.calm || 0) + 1; else l.calm = 0;
        if (l.calm > 20) { l.vx = l.vy = l.vr = 0; l.resting = true; l.calm = 0; }
        else active = true;
      }
      renderLoose(l);
    });
    looseRaf = active ? requestAnimationFrame(looseStep) : null;
  }
  function startLoose() {
    if (looseRaf) return;
    looseLast = performance.now();
    looseRaf = requestAnimationFrame(looseStep);
  }
  function bindLoose(l) {
    var el = l.el;
    el.addEventListener("pointerdown", function (e) {
      e.preventDefault(); e.stopPropagation();
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      var p = local(e, header);
      l.dragging = true; l.vx = l.vy = l.vr = 0;
      l.offX = p.x - l.x; l.offY = p.y - l.y;
      l.hist = [{ t: performance.now(), x: l.x, y: l.y }];
      loose.forEach(function (o) { o.resting = false; });
      el.classList.add("is-dragging");
      startLoose();
    });
    el.addEventListener("pointermove", function (e) {
      if (!l.dragging) return;
      var p = local(e, header), bd = bounds(), now = performance.now();
      l.x = Math.max(bd.minX, Math.min(bd.maxX, p.x - l.offX));
      l.y = Math.max(bd.minY, Math.min(bd.maxY, p.y - l.offY));
      l.hist.push({ t: now, x: l.x, y: l.y });
      while (l.hist.length > 2 && now - l.hist[0].t > 100) l.hist.shift();
    });
    function up() {
      if (!l.dragging) return;
      l.dragging = false;
      el.classList.remove("is-dragging");
      var a = l.hist[0], z = l.hist[l.hist.length - 1], dt = (z.t - a.t) / 16.67;
      if (dt > 0 && performance.now() - z.t < 100) { l.vx = (z.x - a.x) / dt * THROW; l.vy = (z.y - a.y) / dt * THROW; }
      l.vr = (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 8 + Math.hypot(l.vx, l.vy) * 0.6);
      l.resting = false;
      startLoose();
    }
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  }

  Promise.all([document.fonts ? document.fonts.ready : null, walker.decode ? walker.decode() : null]).then(function () {
    measureStar();
    reset();
    requestAnimationFrame(frame);
  });

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      reset();
      loose.forEach(function (l) { l.el.style.width = fs * SIZE + "px"; l.ox = CX * s; l.oy = CY * s; l.resting = false; });
      startLoose();
    }, 150);
  });
})();
