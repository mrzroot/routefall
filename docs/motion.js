// Hero motion for routefall: request packets flow to the primary API; a click opens its circuit and in-flight packets reroute to the local fallback.
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'site-motion';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:inherit';
  hero.style.position = 'relative';
  hero.style.isolation = 'isolate';
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0.5, y: 0.5, inside: false };
  let w = 0, h = 0, raf = 0, visible = true, t = 0;
  const color = (name, fb) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fb;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  // --- subject-specific state and drawing ---
  // route: 'p' primary, 'f' fallback, 'r' rerouting from where the packet failed
  let open = 0, nextSpawn = 0;
  const packets = Array.from({ length: 6 }, (_, i) => ({ route: 'p', t: i / 6 }));
  const quad = (a, c, b, u) => ({ x: (1 - u) ** 2 * a.x + 2 * (1 - u) * u * c.x + u * u * b.x, y: (1 - u) ** 2 * a.y + 2 * (1 - u) * u * c.y + u * u * b.y });

  function draw() {
    const accent = color('--accent', '#f2b84b'), ok = color('--ok', '#5fd6a0'), bad = color('--bad', '#ff7a70'), muted = color('--muted', '#c9b99f');
    ctx.clearRect(0, 0, w, h);
    const rtl = document.documentElement.dir === 'rtl', dir = rtl ? -1 : 1;
    const R = Math.min(380, w * 0.42), edge = rtl ? 30 : w - 30, cy = h * 0.42;
    const A = { x: edge - dir * R, y: cy }, P = { x: edge, y: cy - 34 }, F = { x: edge, y: cy + 52 };
    const C = { x: (A.x + F.x) / 2, y: F.y + 34 };
    if (open > 0) open -= 1;
    // links: primary (red dashed while the breaker is open) and the standby fallback curve
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.18; ctx.strokeStyle = open ? bad : accent; ctx.setLineDash(open ? [4, 5] : []);
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(P.x, P.y); ctx.stroke();
    ctx.strokeStyle = ok; ctx.setLineDash(open ? [] : [3, 6]);
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(C.x, C.y, F.x, F.y); ctx.stroke();
    ctx.setLineDash([]);
    // nodes
    for (const [n, c] of [[A, muted], [P, open ? bad : accent], [F, ok]]) {
      ctx.globalAlpha = 0.24; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(n.x, n.y, 7, 0, Math.PI * 2); ctx.fill();
    }
    if (open) { // breaker open: an X on the primary node
      ctx.globalAlpha = 0.45; ctx.strokeStyle = bad; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(P.x - 6, P.y - 6); ctx.lineTo(P.x + 6, P.y + 6); ctx.moveTo(P.x + 6, P.y - 6); ctx.lineTo(P.x - 6, P.y + 6); ctx.stroke();
    }
    ctx.globalAlpha = 0.3; ctx.fillStyle = muted; ctx.font = '10px "JetBrains Mono", monospace';
    ctx.textAlign = rtl ? 'left' : 'right';
    ctx.fillText(open ? 'primary 503' : 'primary 200', P.x - dir * 14, P.y + 3);
    ctx.fillText('ollama fallback', F.x - dir * 14, F.y + 3);
    // packets: pointer x sets the traffic load
    const load = pointer.inside ? 0.004 + (rtl ? 1 - pointer.x : pointer.x) * 0.012 : 0.006;
    if (--nextSpawn <= 0) { packets.push({ route: open ? 'f' : 'p', t: 0 }); nextSpawn = Math.round(0.08 / load); }
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.t += p.route === 'r' ? 0.02 : load * 1.6;
      if (p.route === 'p' && open && p.t > 0.7) { p.route = 'r'; p.from = { x: A.x + (P.x - A.x) * p.t, y: A.y + (P.y - A.y) * p.t }; p.t = 0; p.fail = 20; }
      if (p.t >= 1) { packets.splice(i, 1); continue; }
      let q, c = accent;
      if (p.route === 'p') q = { x: A.x + (P.x - A.x) * p.t, y: A.y + (P.y - A.y) * p.t };
      else if (p.route === 'f') { q = quad(A, C, F, p.t); c = ok; }
      else { q = quad(p.from, { x: p.from.x, y: F.y + 10 }, F, p.t); c = p.fail-- > 0 ? bad : ok; }
      ctx.globalAlpha = p.route === 'r' ? 0.5 : 0.3; ctx.fillStyle = c;
      ctx.fillRect(q.x - 3, q.y - 3, 6, 6);
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    raf = 0;
    if (!visible || document.hidden || reduced.matches) return;
    t++; draw();
    raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };

  hero.addEventListener('pointermove', e => {
    const b = hero.getBoundingClientRect();
    pointer.x = (e.clientX - b.left) / b.width; pointer.y = (e.clientY - b.top) / b.height; pointer.inside = true;
  });
  hero.addEventListener('pointerleave', () => { pointer.inside = false; });
  hero.addEventListener('pointerdown', () => { open = 200; if (reduced.matches) draw(); });
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(hero);
  document.addEventListener('visibilitychange', start);
  reduced.addEventListener('change', () => { draw(); start(); });
  resize(); start();
})();
