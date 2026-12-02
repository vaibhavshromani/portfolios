/* =========================================
   1. NAVBAR & MENU OVERLAY
========================================= */

const nav = document.getElementById('nav');
if (nav) {
  const onScroll = () => nav.classList.toggle('s', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

const menu = document.getElementById('menu');
const menuBtn = document.getElementById('mb');
const menuLabel = document.getElementById('ml');

function setMenuState(isOpen) {
  if (!menu) return;
  menu.classList.toggle('open', isOpen);
  if (menuLabel) menuLabel.textContent = isOpen ? 'Close' : 'Menu';
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

if (menu && menuBtn) {
  menuBtn.addEventListener('click', () => {
    setMenuState(!menu.classList.contains('open'));
  });

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenuState(false));
  });
}

/* =========================================
   2. PROJECT SLIDESHOW, CHIPS, SWIPE & LIGHTBOX
========================================= */

function setViewLabel(id, isOpen) {
  const wrap = document.getElementById(`${id}-wrap`);
  const viewText = wrap && wrap.querySelector('.view-text');
  if (viewText) {
    viewText.textContent = isOpen ? 'CLOSE GALLERY ↑' : 'CLICK TO EXPLORE ↗';
  }
}

function toggleGallery(id) {
  const g = document.getElementById(id);
  if (!g) return;

  document.querySelectorAll('.gallery.open').forEach(other => {
    if (other.id !== id) {
      other.classList.remove('open');
      setViewLabel(other.id, false);
      const otherCap = document.getElementById('cap-' + other.id);
      const otherChips = document.getElementById('chips-' + other.id);
      if (otherCap) otherCap.style.display = 'none';
      if (otherChips) otherChips.style.display = 'none';
    }
  });

  const isOpen = g.classList.toggle('open');
  const capEl = document.getElementById('cap-' + id);
  const chipsEl = document.getElementById('chips-' + id);

  if (capEl) capEl.style.display = isOpen ? '' : 'none';
  if (chipsEl) chipsEl.style.display = isOpen ? '' : 'none';

  setViewLabel(id, isOpen);

  if (isOpen) {
    const startIdx = Number(g.dataset.current || 0);
    showSlide(id, startIdx);
    g.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function showSlide(id, i) {
  const g = document.getElementById(id);
  if (!g) return;

  const im = [...g.querySelectorAll(':scope > img')];
  if (!im.length) return;

  const idx = ((i % im.length) + im.length) % im.length;
  im.forEach((x, pos) => x.classList.toggle('active', pos === idx));
  g.dataset.current = idx;

  const active = im[idx];
  const stage = active.dataset.stage || '';
  const cap = active.dataset.cap || '';

  const countEl = document.getElementById('count-' + id);
  if (countEl) {
    countEl.textContent =
      String(idx + 1).padStart(2, '0') + ' / ' + String(im.length).padStart(2, '0');
  }

  const capEl = document.getElementById('cap-' + id);
  if (capEl) {
    capEl.innerHTML = stage ? `<b>${stage}</b> — ${cap}` : cap;
  }

  document.querySelectorAll('#chips-' + id + ' .chip').forEach(c => {
    c.classList.toggle('on', c.textContent.trim() === stage);
  });
}

function changeSlide(id, d) {
  const g = document.getElementById(id);
  if (!g) return;

  if (!g.classList.contains('open')) {
    g.classList.add('open');
    const capEl = document.getElementById('cap-' + id);
    const chipsEl = document.getElementById('chips-' + id);
    if (capEl) capEl.style.display = '';
    if (chipsEl) chipsEl.style.display = '';
    setViewLabel(id, true);
  }

  showSlide(id, Number(g.dataset.current || 0) + d);
}

function goStage(id, s) {
  const g = document.getElementById(id);
  if (!g) return;

  if (!g.classList.contains('open')) {
    toggleGallery(id);
  }

  const im = [...g.querySelectorAll(':scope > img')];
  const targetIdx = im.findIndex(x => x.dataset.stage === s);
  if (targetIdx !== -1) {
    showSlide(id, targetIdx);
  }
}

// Initialize slide counters, swipe gestures, and lightbox
const lb = document.getElementById('lb');
const lbImg = lb && lb.querySelector('img');
const lbCap = lb && lb.querySelector('p');

document.querySelectorAll('.gallery').forEach(g => {
  const images = [...g.querySelectorAll(':scope > img')];
  const countEl = document.getElementById('count-' + g.id);
  if (countEl && images.length) {
    countEl.textContent = '01 / ' + String(images.length).padStart(2, '0');
  }

  g.addEventListener('click', e => {
    if (e.target.tagName === 'IMG' && lb) {
      const stage = e.target.dataset.stage || '';
      const cap = e.target.dataset.cap || '';
      if (lbImg) lbImg.src = e.target.src;
      if (lbCap) lbCap.textContent = stage && cap ? `${stage} — ${cap}` : (cap || stage);
      lb.classList.add('on');
      document.body.style.overflow = 'hidden';
    }
  });

  let sx = 0;
  g.addEventListener('touchstart', e => {
    sx = e.touches[0].clientX;
  }, { passive: true });

  g.addEventListener('touchend', e => {
    const d = e.changedTouches[0].clientX - sx;
    if (Math.abs(d) > 40) {
      changeSlide(g.id, d < 0 ? 1 : -1);
    }
  }, { passive: true });
});

function closeLb() {
  if (!lb) return;
  lb.classList.remove('on');
  document.body.style.overflow = '';
}

if (lb) {
  lb.addEventListener('click', e => {
    if (e.target === lb || e.target.classList.contains('lbx')) {
      closeLb();
    }
  });
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (lb && lb.classList.contains('on')) {
      closeLb();
      return;
    }
    if (menu && menu.classList.contains('open')) {
      setMenuState(false);
      return;
    }
  }

  const g = document.querySelector('.gallery.open');
  if (!g || (lb && lb.classList.contains('on'))) return;
  if (e.key === 'ArrowRight') changeSlide(g.id, 1);
  if (e.key === 'ArrowLeft') changeSlide(g.id, -1);
});

document.querySelectorAll('.slide-cap, .chips').forEach(x => {
  x.style.display = 'none';
});
// footer: crosshair + physics keycaps
const ft = document.getElementById('contact');
const caps = document.getElementById('caps');
const xy = document.getElementById('xy');

if (ft && caps) {
  const KS = [['S', 'H'], ['H', 'U'], ['R', 'I'], ['U', 'k'], ['T', 'R'], ['I', 'J']];
  let B = [], run = false, FW = 0, FH = 0, mvx = 0, mvy = 0, lx = 0, ly = 0, mX = -999, mY = -999;

  function mk() {
    caps.innerHTML = '';
    const r = ft.getBoundingClientRect();
    FW = r.width;
    FH = r.height;
    const s = Math.max(54, Math.min(110, FW / 10));

    B = KS.map((k, i) => {
      const e = document.createElement('div');
      e.className = 'kc ' + ['k','w','r'][i % 3];
      e.textContent = k[0];
      e.style.width = e.style.height = s + 'px';
      e.style.fontSize = s * 0.45 + 'px';
      caps.appendChild(e);

      return {
        e,
        r: s / 2,
        x: FW * 0.15 + i * (FW * 0.7 / Math.max(1, KS.length - 1)) + Math.random() * 20,
        y: -s - i * 90,
        vx: 0,
        vy: 0,
        a: Math.random() * 360,
        va: (Math.random() - 0.5) * 6
      };
    });
  }

  function step() {
    for (const b of B) {
      b.vy += 0.6;
      b.x += b.vx;
      b.y += b.vy;
      b.a += b.va;
      b.vx *= 0.995;

      if (b.x < b.r) { b.x = b.r; b.vx *= -0.6; }
      if (b.x > FW - b.r) { b.x = FW - b.r; b.vx *= -0.6; }
      if (b.y > FH - b.r - 50) {
        b.y = FH - b.r - 50;
        b.vy *= -0.45;
        b.vx *= 0.92;
        b.va *= 0.9;
        if (Math.abs(b.vy) < 1) b.vy = 0;
      }

      const dx = b.x - mX;
      const dy = b.y - mY;
      const d = Math.hypot(dx, dy) || 1;
      if (d < b.r + 50) {
        b.vx += (dx / d) * 2 + mvx * 0.15;
        b.vy += (dy / d) * 2 + mvy * 0.15;
        b.va += mvx * 0.05;
      }
    }

    for (let i = 0; i < B.length; i++) {
      for (let j = i + 1; j < B.length; j++) {
        const a = B[i], c = B[j];
        const dx = c.x - a.x;
        const dy = c.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const m = a.r + c.r;

        if (d < m) {
          const nx = dx / d, ny = dy / d, o = (m - d) / 2;
          a.x -= nx * o; a.y -= ny * o;
          c.x += nx * o; c.y += ny * o;
          const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
          if (rv < 0) {
            const j2 = -rv * 0.7;
            a.vx -= nx * j2; a.vy -= ny * j2;
            c.vx += nx * j2; c.vy += ny * j2;
          }
        }
      }
    }

    for (const b of B) {
      b.e.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) rotate(${b.a}deg)`;
    }

    mvx *= 0.8;
    mvy *= 0.8;
    if (run) requestAnimationFrame(step);
  }

  new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) {
        if (!run) { mk(); run = true; step(); }
      } else {
        run = false;
      }
    });
  }, { threshold: 0.3 }).observe(ft);

  addEventListener('pointermove', e => {
    mvx = e.clientX - lx;
    mvy = e.clientY - ly;
    lx = e.clientX;
    ly = e.clientY;
    const r = ft.getBoundingClientRect();
    mX = e.clientX - r.left;
    mY = e.clientY - r.top;
    ft.style.setProperty('--cx', mX + 'px');
    ft.style.setProperty('--cy', mY + 'px');
    if (xy) {
      xy.innerHTML = `X : ${String(Math.round(e.clientX)).padStart(3, '0')} &nbsp; Y : ${String(Math.round(e.clientY)).padStart(3, '0')}`;
    }
  });
}