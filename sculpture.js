// A small software renderer for a family of closed parametric curves.
// Each frame sweeps a reflective tube around the curve and depth-tests its surface.
(() => {
  const canvas = document.querySelector('#sculpture');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { sin, cos, sqrt, max, min, PI } = Math;
  const tau = 2 * PI;
  const rings = 300, sides = 80;
  const names = ['Trefoil', 'Eclipse', 'Infinity'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let size, image, depth, index = 0, time = 0, last = 0;
  let pitch = 0, yaw = 0, dx = 0, dy = 0, drag, frame, transition = 1;
  let visible = true, paused = motion.matches;
  const spine = new Float32Array(rings * 4);
  const startSpine = new Float32Array(spine.length);
  const vertices = new Float32Array(rings * sides * 7);
  const colors = [[.42,.22,1], [.04,.81,.89], [1,.34,.54]];
  let palette = colors[0], startPalette = palette;
  const ribs = Float32Array.from({length: 256}, (_, i) => {
    const p = i / 256 * tau;
    return .87 + .12 * sin(p) + .31 * max(0, cos(p)) ** 10;
  });

  function buildSpine() {
    const a = .06 + pitch + .21 * sin(.54 * time);
    const b = -.11 + yaw + .25 * sin(.41 * time);
    const c = -.42 + .19 * sin(.35 * time) + .24*sin(PI*transition);
    const mix = transition*transition*(3-2*transition);
    palette = colors[index].map((value,i) => startPalette[i]*(1-mix) + value*mix);
    const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b), cc = cos(c), sc = sin(c);
    for (let i = 0; i < rings; i++) {
      const t = i / rings * tau;
      let x, y, z, radius;
      if (index === 0) {
        x = sin(t) + 2*sin(2*t);
        y = cos(t) - 2*cos(2*t);
        z = -1.16*sin(3*t);
        radius = .735 + .215*cos(3*t + time*.65);
      } else if (index === 1) {
        const r = 2.26 + .43*cos(5*t + time*.4);
        x = r*cos(t);
        y = r*sin(t);
        z = 1.22*sin(5*t + time*.4);
        radius = .98 + .14*cos(5*t);
      } else {
        x = 2.82*sin(t);
        y = 1.59*sin(2*t);
        z = 1.4*cos(t);
        radius = .88 + .18*sin(4*t + time*.7);
      }
      const v = ca*y - sa*z, w = sa*y + ca*z, u = cb*x + sb*w;
      spine[4*i] = cc*u - sc*v;
      spine[4*i+1] = sc*u + cc*v;
      spine[4*i+2] = cb*w - sb*x;
      spine[4*i+3] = radius;
      if (mix < 1) {
        for (let k=4*i; k<4*i+4; k++) {
          spine[k] = startSpine[k]*(1-mix) + spine[k]*mix;
        }
      }
    }
  }

  // Studio lighting. Broad colored softboxes, two narrow strips and a grazing rim.
  function surface() {
    const scale = size * .122;
    const [red,green,blue] = palette;
    let k = 0;
    for (let i = 0; i < rings; i++) {
      const l = 4*((i+rings-1)%rings), r = 4*((i+1)%rings);
      let tx = spine[r]-spine[l], ty = spine[r+1]-spine[l+1], tz = spine[r+2]-spine[l+2];
      const len = max(.00001,sqrt(tx*tx + ty*ty + tz*tz));
      tx /= len; ty /= len; tz /= len;
      const d = max(.00001, sqrt(tx*tx+ty*ty));
      const x = spine[4*i], y = spine[4*i+1], z = spine[4*i+2], rad = spine[4*i+3];
      for (let j = 0; j < sides; j++) {
        const u = tau*j/sides;
        const nx = (-ty*cos(u)-tx*tz*sin(u))/d;
        const ny = (tx*cos(u)-ty*tz*sin(u))/d;
        const nz = d*sin(u);
        const px = x+rad*nx, py = y+rad*ny, pz = z+rad*nz;
        const rx = 2*nx*nz, ry = 2*ny*nz, rz = 2*nz*nz-1;
        const band = ry + .34*rx + .14*py + .22*sin(px*1.25 + time*.32);
        const key = 1/(1+11*(band+.39)**2);
        const sharp = 1/(1+330*(band+.48)**2);
        const strip = 1/(1+90*(rx-.64+.2*rz+.18*px)**2);
        const bounce = 1/(1+32*(band-.72)**2);
        const rim = max(0,1-nz)**3;
        const glint = max(0,1-nz)**14;
        const tint = .5+.5*sin(2.3*rx+1.9*rz+1.1*px+time*.3);
        const light = .06 + .15*nz + .72*key + .88*rim + .65*bounce;
        const white = .32*key + .86*sharp + .82*glint;
        const shade = min(1, .59 + .25*pz - .04*py);
        vertices[k++] = size*.5 + px*scale;
        vertices[k++] = size*.5 + py*scale;
        vertices[k++] = pz;
        vertices[k++] = 255*shade*(white + red*light*(.33+1.32*tint) + .32*strip + .4*bounce);
        vertices[k++] = 255*shade*(white + green*light*(.53+.64*tint) + .89*strip + .22*bounce);
        vertices[k++] = 255*shade*(white + blue*light*(.82+.29*tint) + strip + .37*bounce);
        vertices[k++] = i*512 + time*180;
      }
    }
  }

  function triangle(a,b,c,wrapB,wrapC) {
    const v = vertices;
    const ax = v[a], ay = v[a+1], bx = v[b], by = v[b+1], cx = v[c], cy = v[c+1];
    const det = (bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
    if (det >= 0) return;
    const x0 = max(0,Math.ceil(min(ax,bx,cx))), x1 = min(size-1, max(ax,bx,cx));
    const y0 = max(0,Math.ceil(min(ay,by,cy))), y1 = min(size-1, max(ay,by,cy));
    const du = (cy-ay)/det, dv = (ay-by)/det;
    const pixels = image.data;
    const ta = v[a+6], tb = v[b+6] + wrapB, tc = v[c+6] + wrapC;
    for (let y = y0; y <= y1; y++) {
      let u = (x0-ax)*du + (y-ay)*(ax-cx)/det;
      let w = (x0-ax)*dv + (y-ay)*(bx-ax)/det;
      let p = y*size+x0;
      for (let x = x0; x <= x1; x++, p++, u+=du, w+=dv) {
        const h = 1-u-w;
        if (u < -1e-6 || w < -1e-6 || h < -1e-6) continue;
        const z = h*v[a+2]+u*v[b+2]+w*v[c+2];
        if (depth[p] > z) continue;
        depth[p] = z;
        const f = ribs[(h*ta+u*tb+w*tc)&255];
        pixels[p*4] = f*(h*v[a+3]+u*v[b+3]+w*v[c+3]);
        pixels[p*4+1] = f*(h*v[a+4]+u*v[b+4]+w*v[c+4]);
        pixels[p*4+2] = f*(h*v[a+5]+u*v[b+5]+w*v[c+5]);
        pixels[p*4+3] = 255;
      }
    }
  }

  function render() {
    buildSpine();
    surface();
    depth.fill(-10);
    image.data.fill(0);
    for (let i = 0; i < rings; i++) {
      const row = i*sides, next = ((i+1)%rings)*sides;
      for (let j = 0; j < sides; j++) {
        const n = (j+1)%sides;
        const a = (row+j)*7, b = (next+j)*7, c = (row+n)*7, d = (next+n)*7;
        const wrap = next ? 0 : rings*512;
        triangle(a,b,c,wrap,0);
        triangle(c,b,d,wrap,wrap);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  // Keep the pixel budget bounded on high-density and slower displays.
  let limit = 960, slowFrames = 0;
  function resize() {
    const width = min(limit,Math.round(canvas.clientWidth*min(2,max(1.35,devicePixelRatio))));
    if (!width || size === width) return;
    size = canvas.width = canvas.height = width;
    image = ctx.createImageData(size,size);
    depth = new Float32Array(size*size);
    schedule();
  }
  function schedule() {
    if (size && !frame && visible && !document.hidden && !document.querySelector('dialog[open]')) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    const dt = min(.05,(now-last)/1000);
    if (dt < .024) return schedule();
    last = now;
    if (!paused && !drag) {
      time += dt;
      pitch += dy; yaw += dx;
      dx *= .89; dy *= .89;
    }
    transition = min(1,transition+dt*1.12);
    const start = performance.now();
    render();
    if (!paused && size > 510 && performance.now()-start > 30) {
      if (++slowFrames >= 10) {
        limit = Math.round(size*.84);
        slowFrames = 0;
        resize();
      }
    } else slowFrames = max(0,slowFrames-1);
    if (!paused || transition < 1) schedule();
  }
  new ResizeObserver(resize).observe(canvas);
  document.querySelector('dialog').addEventListener('close',schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
  }).observe(canvas);
  document.addEventListener('visibilitychange',schedule);
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId);
    dx = dy = 0;
    drag = [e.clientX, e.clientY];
  };
  canvas.onpointermove = e => {
    if (!drag) return;
    dx = (e.clientX-drag[0])*.009;
    dy = (e.clientY-drag[1])*.009;
    yaw += dx; pitch += dy;
    drag = [e.clientX, e.clientY];
    dx = min(.06,max(-.06,dx)); dy = min(.06,max(-.06,dy));
    schedule();
  };
  canvas.onlostpointercapture = () => { drag = null; };
  canvas.onkeydown = e => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    yaw += (e.key==='ArrowRight')*.18 - (e.key==='ArrowLeft')*.18;
    pitch += (e.key==='ArrowUp')*.18 - (e.key==='ArrowDown')*.18;
    schedule();
  };
  const toggle = document.querySelector('#motion');
  function setMotion(value) {
    paused = value;
    if (paused) transition = 1;
    document.body.classList.toggle('still',paused);
    toggle.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    toggle.title = toggle.getAttribute('aria-label');
    schedule();
  }
  setMotion(paused);
  toggle.onclick = () => setMotion(!paused);
  motion.onchange = () => setMotion(motion.matches);
  document.querySelectorAll('[data-step]').forEach(button => {
    button.onclick = () => {
      startSpine.set(spine);
      startPalette = palette;
      index = (index + Number(button.dataset.step) + names.length) % names.length;
      document.querySelector('#figure').textContent = '0'+(index+1)+' / '+names[index];
      pitch = yaw = dx = dy = 0;
      transition = paused ? 1 : 0;
      schedule();
    };
  });
})();
