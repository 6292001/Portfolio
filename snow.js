/* Christmas snowfall. To remove it after the holidays, delete this file and the
   <script src="/snow.js" defer></script> line in index.html and copyright.html. */
(function () {
  // Stay off inside the admin preview, and for visitors who asked their device to reduce motion.
  try { if (window.top !== window.self) return; } catch (e) { return; }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var c = document.createElement('canvas'), x = c.getContext('2d');
  if (!x) return;
  c.setAttribute('aria-hidden', 'true');
  // pointer-events:none lets every click and tap pass straight through to your site.
  c.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:90';
  document.body.appendChild(c);

  var W = 0, H = 0, flakes = [], last = 0;

  // A soft round flake, drawn once and reused so it stays light on phones.
  var dot = document.createElement('canvas'), d = dot.getContext('2d');
  dot.width = dot.height = 32;
  var g = d.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, 'rgba(255,255,255,.85)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  d.fillStyle = g;
  d.fillRect(0, 0, 32, 32);

  function flake(y) {
    var depth = Math.random(); // 0 = far away, 1 = close
    return {
      x: Math.random() * W, y: y,
      s: 2 + depth * depth * 7,        // size in pixels
      v: 22 + depth * 48,              // fall speed, pixels per second
      a: 0.35 + depth * 0.5,           // opacity
      sway: 8 + Math.random() * 22,    // side-to-side drift
      p: Math.random() * Math.PI * 2
    };
  }

  function resize() {
    var r = Math.min(window.devicePixelRatio || 1, 2);
    var oldH = H;
    W = c.clientWidth; H = c.clientHeight;
    c.width = W * r; c.height = H * r;
    x.setTransform(r, 0, 0, r, 0, 0);
    var want = Math.min(160, Math.round(W * H / 9000)); // fewer flakes on small screens
    while (flakes.length < want) flakes.push(flake(Math.random() * H));
    flakes.length = want;
    if (oldH) flakes.forEach(function (f) { if (f.x > W) f.x = Math.random() * W; });
  }

  function frame(t) {
    var dt = Math.min((t - last) / 1000 || 0, 0.05);
    last = t;
    x.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt;
      f.p += dt;
      if (f.y > H + f.s) flakes[i] = f = flake(-f.s);
      x.globalAlpha = f.a;
      x.drawImage(dot, f.x + Math.sin(f.p) * f.sway - f.s / 2, f.y - f.s / 2, f.s, f.s);
    }
    requestAnimationFrame(frame);
  }

  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
})();
