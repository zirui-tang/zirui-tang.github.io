// A repeatable field keeps the same composition on resize and language changes.
function generator(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function mountGlobe() {
  const canvas = document.querySelector('#globe');
  const ctx = canvas.getContext('2d');
  const control = document.querySelector('.motion');
  const random = generator(318);
  const tau = Math.PI * 2;
  const stars = Array.from({ length: 620 }, () => [
    random() * 760,
    random() * 620,
    random() ** 3 * 1.1 + 0.25,
    random(),
  ]);
  const cloud = [];
  for (let j = 0; j < 100; j++) {
    const v = Math.acos(1 - (2 * (j + 0.5)) / 100);
    const count = Math.round(248 * Math.sin(v));
    for (let i = 0; i < count; i++) {
      const u = (tau * (i + random() * 0.32)) / count;
      const wave = Math.sin(3 * u + 5 * v) * Math.cos(3 * v - u);
      const r = 203 + 23 * wave + 11 * Math.sin(9 * v - 3 * u) + (random() - 0.5) * 6;
      cloud.push([
        r * Math.sin(v) * Math.cos(u),
        r * Math.cos(v),
        r * Math.sin(v) * Math.sin(u),
        random(),
        wave,
      ]);
    }
  }
  let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true;
  let frame,
    last = 0,
    phase = 0.2,
    offset = 0,
    target = 0;
  const glow = ctx.createRadialGradient(380, 310, 33, 380, 310, 310);
  glow.addColorStop(0, '#0d263e');
  glow.addColorStop(0.56, '#0a3553');
  glow.addColorStop(1, '#0d294000');
  function paint() {
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 760, 620);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 760, 620);
    ctx.fillStyle = '#c1faff';
    for (const [x, y, size, alpha] of stars) {
      ctx.globalAlpha = alpha * 0.7;
      ctx.fillRect(x, y, size, size);
    }
    ctx.save();
    ctx.translate(380, 310);
    ctx.rotate(-0.36);
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#80c4ef';
    ctx.lineWidth = 0.65;
    for (const [x, y, tilt] of [
      [313, 113, -0.18],
      [328, 124, -0.16],
      [263, 248, 0.15],
      [292, 179, 1.2],
    ]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, x, y, tilt, 0, tau);
      ctx.stroke();
    }
    const rot = phase + offset;
    const cos = Math.cos(rot),
      sin = Math.sin(rot);
    for (const [x, y, z, weight, wave] of cloud) {
      const depth = (x * sin + z * cos) / 230;
      const projected = 1 + 0.13 * depth;
      const size = (0.5 + weight ** 3 * 1.85) * projected;
      ctx.fillStyle = wave > 0.25 ? '#a3ffef' : '#81caff';
      ctx.globalAlpha = Math.min(
        1,
        0.12 + (0.32 + 0.33 * depth) * (0.3 + weight + Math.abs(wave) * 0.67),
      );
      ctx.fillRect((x * cos - z * sin) * projected, y * projected, size, size);
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 11; i++) {
      const a = phase * 1.75 + i * 2.56;
      const x = 313 * Math.cos(a),
        y = 113 * Math.sin(a);
      ctx.save();
      ctx.rotate(-0.18);
      ctx.fillStyle = i % 3 ? '#d4ffff' : '#79ffdc';
      ctx.shadowBlur = 17;
      ctx.shadowColor = ctx.fillStyle;
      ctx.beginPath();
      ctx.arc(x, y, i % 3 ? 1.8 : 3.2, 0, tau);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  function animate(time) {
    if (!visible || !running) return;
    if (time - last > 40) {
      phase += Math.min(75, time - last) * 0.000105;
      offset += (target - offset) * 0.085;
      last = time;
      paint();
    }
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    control.innerHTML = icon(running ? 'pause' : 'play');
    control.setAttribute(
      'aria-label',
      running ? t('Pause motion', '暂停动画') : t('Play motion', '播放动画'),
    );
    if (visible && running) frame = requestAnimationFrame(animate);
  }
  canvas.width = 1520;
  canvas.height = 1240;
  paint();
  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
  });
  observer.observe(canvas);
  canvas.onpointermove = (e) => {
    target = (e.offsetX / canvas.clientWidth - 0.5) * 1.7;
  };
  canvas.onpointerleave = () => {
    target = 0;
  };
  control.onclick = () => {
    running = !running;
    sync();
  };
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}

// Three geometric prints: overlapping histories, a workspace grid and folded rows.
function drawPrint(canvas) {
  const n = Number(canvas.dataset.print);
  canvas.width = 800;
  canvas.height = 510;
  const c = canvas.getContext('2d');
  const paper = ['#264fe8', '#ff632f', '#c6db70'][n];
  const ink = ['#edf6ff', '#321c26', '#143e37'][n];
  c.fillStyle = paper;
  c.fillRect(0, 0, 800, 510);
  c.fillStyle = ink;
  c.strokeStyle = ink;
  c.translate(400, 255);
  c.lineWidth = 3;
  if (n === 0) {
    for (let i = 0; i < 56; i++) {
      const t = i / 55;
      c.beginPath();
      c.ellipse(
        (t - 0.5) * 320,
        23 * Math.sin(t * 6.28),
        165,
        202 - 110 * Math.sin(t * Math.PI),
        Math.PI * t,
        0,
        Math.PI * 2,
      );
      c.stroke();
    }
  } else if (n === 1) {
    c.rotate(-0.4);
    for (let row = -6; row <= 6; row++) {
      for (let col = -7; col <= 7; col++) {
        c.save();
        c.translate(col * 72, row * 72);
        const value = Math.sin(col * 0.57 + row * 0.46);
        c.rotate(value * 0.65);
        const width = 28 + value * 19;
        c.fillRect(-width / 2, -width / 2, width, width);
        c.restore();
      }
    }
  } else {
    c.lineWidth = 5;
    for (let i = -16; i < 18; i++) {
      c.beginPath();
      for (let x = -410; x <= 410; x += 5) {
        const y = i * 16 + 115 * Math.sin(x / 122 + i * 0.081) * Math.cos(i / 12);
        c.lineTo(x, y);
      }
      c.stroke();
    }
  }
  const pixels = c.getImageData(0, 0, 800, 510);
  const rand = generator(11);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const delta = 26 * (rand() - 0.5);
    for (let j = 0; j < 3; j++) pixels.data[i + j] += delta;
  }
  c.putImageData(pixels, 0, 0);
}
