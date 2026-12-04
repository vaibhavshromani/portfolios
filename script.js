// hero





  (function () {
    // ============================================================
    // 1. ADD YOUR IMAGE PATHS OR FILENAMES HERE
    // ============================================================
    // Example for folder inside portfolio-main:
    //   "rotate_image/look1.jpeg" or "../rotate_image/look1.png"
    const IMAGE_LIST = [
      "rotate_image/a.jpeg",
      "rotate_image/b.jpeg",
      "rotate_image/c.jpeg",
      "rotate_image/d.jpeg",
      "rotate_image/e.jpeg",
      "rotate_image/f.jpeg",
      "rotate_image/g.jpeg",
      "rotate_image/h.jpeg",
      "rotate_image/i.jpeg",
      "rotate_image/j.jpeg",
      "rotate_image/k.jpeg",
      "rotate_image/l.jpeg",
      "rotate_image/m.jpeg",
      "rotate_image/n.jpeg",
      "rotate_image/o.jpeg",
      "rotate_image/p.jpeg",
      "rotate_image/q.jpeg",
      "rotate_image/r.jpeg",
      "rotate_image/s.jpeg",
      "rotate_image/t.jpeg"
    ];

    const totalBoxes = 21;
    const ringRelativeSize = 0.72;
    const boxSizeMin = 85;
    const boxSizeMax = 85;
    const backgroundFit = "contain";
    const scaleDurationMs = 1800;
    const maxRotationDeg = 360;

    const sectionEl = document.getElementById("ring-section");
    const ringEl = document.getElementById("ring");
    if (!sectionEl || !ringEl) return;

    // Fallback SVG data URI if a file path does not exist yet
    function makeFallbackDataUri(label) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
        <rect width="300" height="300" fill="#1c1624"/>
        <circle cx="150" cy="150" r="95" fill="none" stroke="#8c6452" stroke-width="2" stroke-dasharray="6 6"/>
        <text x="150" y="158" text-anchor="middle" fill="#f3f1ed" font-family="Georgia, serif" font-size="24">${label}</text>
      </svg>`;
      return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
    }

    // Collect sources from IMAGE_LIST, or from any <img class="ring-source"> inside #ring-section
    const domSources = Array.from(sectionEl.querySelectorAll("img.ring-source"))
      .map((el) => el.getAttribute("src"))
      .filter(Boolean);

    const sources = IMAGE_LIST.length > 0 ? IMAGE_LIST : domSources;
    const uniqueCount = sources.length > 0 ? sources.length : totalBoxes;

    function resolveSource(index) {
      if (sources.length === 0) {
        return makeFallbackDataUri(`0${index + 1}`);
      }
      return sources[index % uniqueCount];
    }

    function getRingDiameter() {
      const minSide = Math.min(
        sectionEl.clientWidth || window.innerWidth,
        sectionEl.clientHeight || window.innerHeight
      );
      return minSide * ringRelativeSize;
    }

    function getBoxSize() {
      const vw = sectionEl.clientWidth || window.innerWidth;
      return Math.min(boxSizeMax, Math.max(boxSizeMin, vw * 0.03));
    }

    const boxes = [];
    const angleStep = 360 / totalBoxes;

    function positionBoxes() {
      const radius = getRingDiameter() / 2;
      const boxSize = getBoxSize();

      boxes.forEach((box, idx) => {
        const angle = idx * angleStep;
        box.style.transform = `rotate(${angle}deg) translate(${radius}px) rotate(-${angle}deg)`;
        box.style.width = `${boxSize}px`;
        box.style.height = `${boxSize}px`;
        box.style.marginLeft = `-${boxSize / 2}px`;
        box.style.marginTop = `-${boxSize / 2}px`;
      });

      const diameter = getRingDiameter();
      ringEl.style.width = `${diameter}px`;
      ringEl.style.height = `${diameter}px`;
    }

    for (let i = 0; i < totalBoxes; i++) {
      const box = document.createElement("div");
      box.className = "box";

      const img = document.createElement("img");
      const fallbackSrc = makeFallbackDataUri(`0${(i % Math.max(1, uniqueCount)) + 1}`);
      img.src = resolveSource(i);
      img.alt = `Ring item ${i + 1}`;
      img.dataset.fallback = fallbackSrc;

      // If the file path is wrong or missing, swap to the fallback instead of showing a broken icon
      img.addEventListener("error", () => {
        if (img.src !== img.dataset.fallback) {
          img.src = img.dataset.fallback;
          if (box.classList.contains("active")) {
            currentBgImage = null;
            updateTopImageAndBackground();
          }
        }
      });

      box.appendChild(img);
      ringEl.appendChild(box);
      boxes.push(box);
    }

    positionBoxes();
    window.addEventListener("resize", () => {
      positionBoxes();
      setTimeout(updateTopImageAndBackground, 50);
    });

    let currentScale = 0.2;
    const targetScale = 1.0;
    const scaleStartTime = performance.now();
    let currentRotation = 0;
    let targetRotation = 0;

    function updateRingTransform() {
      ringEl.style.transform = `rotate(${currentRotation}deg) scale(${currentScale})`;
    }

    function animateScale(now) {
      const elapsed = now - scaleStartTime;
      const progress = Math.min(1, elapsed / scaleDurationMs);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      currentScale = 0.2 + (targetScale - 0.2) * easeOut;
      updateRingTransform();
      if (progress < 1) {
        requestAnimationFrame(animateScale);
      } else {
        currentScale = targetScale;
        updateRingTransform();
      }
    }

    setTimeout(() => {
      requestAnimationFrame(animateScale);
    }, 50);

    function handlePointerMove(clientX, width) {
      const x = clientX / Math.max(1, width);
      targetRotation = (x - 0.5) * maxRotationDeg;
    }

    sectionEl.addEventListener("mousemove", (e) => {
      const rect = sectionEl.getBoundingClientRect();
      handlePointerMove(e.clientX - rect.left, rect.width);
    });

    sectionEl.addEventListener("touchmove", (e) => {
      if (e.touches.length) {
        const rect = sectionEl.getBoundingClientRect();
        handlePointerMove(e.touches[0].clientX - rect.left, rect.width);
      }
    }, { passive: true });

    let currentBgImage = null;

    function updateTopImageAndBackground() {
      let topBox = null;
      let minY = Infinity;

      for (const box of boxes) {
        const rect = box.getBoundingClientRect();
        if (rect.top < minY) {
          minY = rect.top;
          topBox = box;
        }
      }

      if (!topBox) return;

      boxes.forEach((b) => b.classList.remove("active"));
      topBox.classList.add("active");

      const imgElement = topBox.querySelector("img");
      if (imgElement && imgElement.src && currentBgImage !== imgElement.src) {
        currentBgImage = imgElement.src;
        sectionEl.style.backgroundImage = `url("${currentBgImage}")`;
        sectionEl.style.backgroundSize = backgroundFit;
        sectionEl.style.backgroundPosition = "center center";
        sectionEl.style.backgroundRepeat = "no-repeat";
      }
    }

    function animateRing() {
      currentRotation += (targetRotation - currentRotation) * 0.12;
      updateRingTransform();
      updateTopImageAndBackground();
      requestAnimationFrame(animateRing);
    }

    requestAnimationFrame(animateRing);
    setTimeout(updateTopImageAndBackground, 200);
  })();









document.addEventListener("DOMContentLoaded", () => {
  const slides = document.querySelectorAll(".slide");
  const dots = document.querySelectorAll(".dot");
  const prevBtn = document.querySelector(".prev");
  const nextBtn = document.querySelector(".next");
  const slideshow = document.getElementById("slideshow");

  let currentIndex = 0;
  let slideInterval;
  const intervalTime = 2000; // Auto-slide every 4 seconds

  function showSlide(index) {
    // Wrap around if index goes out of bounds
    if (index >= slides.length) currentIndex = 0;
    else if (index < 0) currentIndex = slides.length - 1;
    else currentIndex = index;

    // Remove active classes
    slides.forEach(slide => slide.classList.remove("active"));
    dots.forEach(dot => dot.classList.remove("active"));

    // Add active class to current slide and dot
    slides[currentIndex].classList.add("active");
    dots[currentIndex].classList.add("active");
  }

  function nextSlide() {
    showSlide(currentIndex + 1);
  }

  function prevSlide() {
    showSlide(currentIndex - 1);
  }

  // Auto-play functions
  function startAutoSlide() {
    slideInterval = setInterval(nextSlide, intervalTime);
  }

  function stopAutoSlide() {
    clearInterval(slideInterval);
  }

  // Event Listeners
  nextBtn.addEventListener("click", () => {
    nextSlide();
    stopAutoSlide();
    startAutoSlide();
  });

  prevBtn.addEventListener("click", () => {
    prevSlide();
    stopAutoSlide();
    startAutoSlide();
  });

  dots.forEach(dot => {
    dot.addEventListener("click", (e) => {
      const index = parseInt(e.target.getAttribute("data-index"));
      showSlide(index);
      stopAutoSlide();
      startAutoSlide();
    });
  });

  // Pause auto-play on mouse hover
  slideshow.addEventListener("mouseenter", stopAutoSlide);
  slideshow.addEventListener("mouseleave", startAutoSlide);

  // Initialize first slide and start timer
  showSlide(currentIndex);
  startAutoSlide();
});
// ticker + clock
const words = ['Embroidery', 'TYE-DYE', 'Batik', 'Haute-Couture', 'Tapestry'];
const mq = document.getElementById('mq');
if (mq) {
  mq.innerHTML = Array(8).fill(words.join(' · ') + ' · ').join('');
}

const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false
});
const clk = document.getElementById('clock');
if (clk) {
  (function t() {
    clk.textContent = fmt.format(new Date());
    setTimeout(t, 1000);
  })();
}

// nav grows links on scroll; intro parallax; project preview cycle
const nav = document.getElementById('nav');
const intro = document.getElementById('intro');
if (nav) {
  addEventListener('scroll', () => nav.classList.toggle('s', scrollY > 80), { passive: true });
}
if (intro) {
  intro.addEventListener('pointermove', e => {
    intro.style.setProperty('--mx', (e.clientX / innerWidth - 0.5) * 2);
    intro.style.setProperty('--my', (e.clientY / innerHeight - 0.5) * 2);
  });
}

const PV = [
  { name: 'Aqua Chronicles', images: ['cover-p1.jpg', '7.jpg', '9.jpg'] },
  { name: 'Legacy', images: ['cover-p2.jpg', '21.jpg', '24.jpg'] },
  { name: 'Iris Reverie', images: ['cover-p3.jpg', '33.jpg', '28.jpg'] }
];
let pvProject = 0;
let pvIndex = 0;
const pvl = document.getElementById('pvl');
const pvi = document.getElementById('pvi');

function updatePV() {
  if (!pvl || !pvi) return;
  const project = PV[pvProject];
  pvl.textContent = project.name;
  pvi.src = project.images[pvIndex];
}

function autoPV() {
  if (!pvl || !pvi) return;
  const images = PV[pvProject].images;
  pvIndex++;
  if (pvIndex >= images.length) {
    pvIndex = 0;
    pvProject = (pvProject + 1) % PV.length;
  }
  updatePV();
}

if (pvl && pvi) {
  updatePV();
  setInterval(autoPV, 2000);
}

// hero reveal when visible
const hero = document.getElementById('hero');
if (hero) {
  new IntersectionObserver((es, o) => {
    es.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('on');
        o.unobserve(e.target);
      }
    });
  }, { threshold: 0.35 }).observe(hero);
}

// awards
const A = [];
const aw = document.getElementById('aw');
if (aw) {
  aw.innerHTML = A.map((r, i) =>
    `<div class="row"><span>${r[0]}</span><span>${r[1]}</span><span>(${String.fromCharCode(97 + i)}.)</span><span>${r[2]}</span></div>`
  ).join('');
}

// 3D card tilt on scroll
const cards = [...document.querySelectorAll('.card')];
function tilt() {
  const h = innerHeight;
  cards.forEach(c => {
    const r = c.getBoundingClientRect();
    const d = (r.top + r.height / 2 - h / 2) / h;
    const k = Math.max(-1, Math.min(1, d));
    c.style.transform = `rotateX(${-k * 42}deg) translateZ(${-Math.abs(k) * 90}px)`;
    c.style.opacity = 1 - Math.abs(k) * 0.12;
  });
}
if (cards.length) {
  addEventListener('scroll', tilt, { passive: true });
  addEventListener('resize', tilt);
  tilt();
}

/* PROJECT SLIDESHOW (with stage captions, keyboard, swipe, lightbox) */

function showSlide(id, i) {
  const g = document.getElementById(id);
  if (!g) return;
  const im = g.querySelectorAll(':scope > img');
  if (!im.length) return;
  if (i >= im.length) i = 0;
  if (i < 0) i = im.length - 1;
  im.forEach(x => x.classList.remove('active'));
  im[i].classList.add('active');
  g.dataset.current = i;
  const countEl = document.getElementById('count-' + id);
  if (countEl) {
    countEl.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(im.length).padStart(2, '0');
  }
  const capEl = document.getElementById('cap-' + id);
  if (capEl) {
    capEl.innerHTML = '<b>' + (im[i].dataset.stage || '') + '</b> — ' + (im[i].dataset.cap || '');
  }
  document.querySelectorAll('#chips-' + id + ' .chip').forEach(c => {
    c.classList.toggle('on', c.textContent === im[i].dataset.stage);
  });
}

function changeSlide(id, d) {
  const g = document.getElementById(id);
  if (!g) return;
  showSlide(id, Number(g.dataset.current || 0) + d);
}

function goStage(id, s) {
  const g = document.getElementById(id);
  if (!g) return;
  if (!g.classList.contains('open')) toggleGallery(id);
  const im = [...g.querySelectorAll(':scope > img')];
  showSlide(id, im.findIndex(x => x.dataset.stage === s));
}

const lb = document.getElementById('lb');
document.querySelectorAll('.gallery').forEach(g => {
  g.addEventListener('click', e => {
    if (e.target.tagName === 'IMG' && lb) {
      const lbImg = lb.querySelector('img');
      const lbP = lb.querySelector('p');
      if (lbImg) lbImg.src = e.target.src;
      if (lbP) lbP.textContent = e.target.dataset.cap || '';
      lb.classList.add('on');
    }
  });
  let sx = 0;
  g.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  g.addEventListener('touchend', e => {
    const d = e.changedTouches[0].clientX - sx;
    if (Math.abs(d) > 40) changeSlide(g.id, d < 0 ? 1 : -1);
  }, { passive: true });
});

if (lb) {
  lb.addEventListener('click', () => lb.classList.remove('on'));
}

addEventListener('keydown', e => {
  if (e.key === 'Escape' && lb) lb.classList.remove('on');
  const g = document.querySelector('.gallery.open');
  if (!g || (lb && lb.classList.contains('on'))) return;
  if (e.key === 'ArrowRight') changeSlide(g.id, 1);
  if (e.key === 'ArrowLeft') changeSlide(g.id, -1);
});

document.querySelectorAll('.slide-cap,.chips').forEach(x => { x.style.display = 'none'; });

const blob = document.querySelector('.blob');
if (blob) {
  window.addEventListener('scroll', () => {
    const scroll = window.scrollY;
    const scale = Math.min(1 + scroll / 500, 8);
    blob.style.setProperty('--scale', scale);
  });
}

// dotted text: LED-style squares, repel hole with rainbow ring
const cv = document.getElementById('cv');
if (cv && cv.getContext) {
  const ctx = cv.getContext('2d');
  let P = [], mx = -999, my = -999, W = 0, H = 0;
  const dpr = Math.min(devicePixelRatio || 1, 2);

  function build() {
    const box = cv.getBoundingClientRect();
    W = box.width;
    H = box.height;
    if (!W || !H) return;
    cv.width = W * dpr;
    cv.height = H * dpr;
    const o = document.createElement('canvas');
    o.width = W;
    o.height = H;
    const x = o.getContext('2d');
    const fs = Math.min(W / 9, H / 7.2);
    x.fillStyle = '#fff';
    x.font = `${fs}px Anton, Impact, sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    ['Exploring', 'Designs.', 'Beyond', 'Boundaries.'].forEach((s, i) => {
      x.fillText(s, W / 2, H / 2 + (i - 1.5) * fs * 1.08);
    });
    const d = x.getImageData(0, 0, W, H).data;
    const step = Math.max(5, Math.round(fs / 22));
    P = [];
    for (let y = 0; y < H; y += step) {
      for (let xx = 0; xx < W; xx += step) {
        if (d[(y * Math.floor(W) + xx) * 4 + 3] > 128) {
          P.push({ hx: xx, hy: y, x: xx, y: y, vx: 0, vy: 0 });
        }
      }
    }
  }

  function frame(ts) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const p of P) {
      const dx = p.x - mx, dy = p.y - my, dist = Math.hypot(dx, dy), R = 150;
      if (dist < R) {
        const f = (1 - dist / R) * 3.2;
        p.vx += dx / dist * f;
        p.vy += dy / dist * f;
      }
      p.vx += (p.hx - p.x) * 0.06;
      p.vy += (p.hy - p.y) * 0.06;
      p.vx *= 0.82;
      p.vy *= 0.82;
      p.x += p.vx;
      p.y += p.vy;
      const near = Math.max(0, 1 - dist / (R * 1.5));
      const s = 2.2 + near * 2.4;
      ctx.fillStyle = near > 0
        ? `hsl(${(Math.atan2(dy, dx) * 57.3 + ts / 12) % 360}, 95%, ${55 + near * 10}%)`
        : '#3d3d3d';
      ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    }
    requestAnimationFrame(frame);
  }

  if (cv.parentElement) {
    cv.parentElement.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    });
    cv.parentElement.addEventListener('pointerleave', () => { mx = my = -999; });
  }

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    build();
    requestAnimationFrame(frame);
  });

  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(build, 200);
  });
}

// menu overlay
const mn = document.getElementById('menu'), ml = document.getElementById('ml'), mb = document.getElementById('mb');
if (mn && mb) {
  mb.onclick = () => {
    const o = mn.classList.toggle('open');
    if (ml) ml.textContent = o ? 'Close' : 'Menu';
  };
  mn.querySelectorAll('a').forEach(a => {
    a.onclick = () => {
      mn.classList.remove('open');
      if (ml) ml.textContent = 'Menu';
    };
  });
}

// footer: crosshair + physics keycaps
const ft = document.getElementById('contact'), caps = document.getElementById('caps'), xy = document.getElementById('xy');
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
        x: FW * 0.15 + i * (FW * 0.7 / 8) + Math.random() * 20,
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
      const dx = b.x - mX, dy = b.y - mY, d = Math.hypot(dx, dy) || 1;
      if (d < b.r + 50) {
        b.vx += dx / d * 2 + mvx * 0.15;
        b.vy += dy / d * 2 + mvy * 0.15;
        b.va += mvx * 0.05;
      }
    }
    for (let i = 0; i < B.length; i++) {
      for (let j = i + 1; j < B.length; j++) {
        const a = B[i], c = B[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1, m = a.r + c.r;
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
      b.e.style.transform = `translate(${b.x - b.r}px,${b.y - b.r}px) rotate(${b.a}deg)`;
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

const introSec = document.getElementById('intro');
const introCaps = document.getElementById('intro-caps');

if (introSec && introCaps) {
  const PK = [
    ['P', 'H'], ['O', 'U'], ['R', 'I'], ['T', 'k'],
    ['F', 'R'], ['O', 'J'], ['L', 'H'], ['I', 'U'], ['O', 'I']
  ];
  let PB = [], pRun = false, PW = 0, PH = 0;
  let pmvx = 0, pmvy = 0, plx = 0, ply = 0, pmX = -999, pmY = -999;

  function mkPortfolioCaps() {
    introCaps.innerHTML = '';
    const r = introSec.getBoundingClientRect();
    PW = r.width;
    PH = r.height;
    const s = Math.max(54, Math.min(110, PW / 10));

    PB = PK.map((k, i) => {
      const e = document.createElement('div');
      e.className = 'kc ' + ['k','w','r'][i % 3];
      e.textContent = k[0];
      e.style.position = 'absolute';
      e.style.top = '0';
      e.style.left = '0';
      e.style.width = e.style.height = s + 'px';
      e.style.fontSize = s * 0.45 + 'px';
      introCaps.appendChild(e);

      return {
        e,
        r: s / 2,
        x: PW * 0.1 + i * ((PW * 0.8) / Math.max(1, PK.length - 1)) + (Math.random() - 0.5) * 20,
        y: -s - i * 85,
        vx: 0,
        vy: 0,
        a: Math.random() * 360,
        va: (Math.random() - 0.5) * 6
      };
    });
  }

  function stepPortfolioCaps() {
    for (const b of PB) {
      b.vy += 0.6;
      b.x += b.vx;
      b.y += b.vy;
      b.a += b.va;
      b.vx *= 0.995;

      if (b.x < b.r) { b.x = b.r; b.vx *= -0.6; }
      if (b.x > PW - b.r) { b.x = PW - b.r; b.vx *= -0.6; }
      if (b.y > PH - b.r - 50) {
        b.y = PH - b.r - 50;
        b.vy *= -0.45;
        b.vx *= 0.92;
        b.va *= 0.9;
        if (Math.abs(b.vy) < 1) b.vy = 0;
      }

      const dx = b.x - pmX, dy = b.y - pmY, d = Math.hypot(dx, dy) || 1;
      if (d < b.r + 50) {
        b.vx += dx / d * 2 + pmvx * 0.15;
        b.vy += dy / d * 2 + pmvy * 0.15;
        b.va += pmvx * 0.05;
      }
    }

    for (let i = 0; i < PB.length; i++) {
      for (let j = i + 1; j < PB.length; j++) {
        const a = PB[i], c = PB[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1, m = a.r + c.r;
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

    for (const b of PB) {
      b.e.style.transform = `translate(${b.x - b.r}px,${b.y - b.r}px) rotate(${b.a}deg)`;
    }

    pmvx *= 0.8;
    pmvy *= 0.8;
    if (pRun) requestAnimationFrame(stepPortfolioCaps);
  }

  new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) {
        if (!pRun) { mkPortfolioCaps(); pRun = true; stepPortfolioCaps(); }
      } else {
        pRun = false;
      }
    });
  }, { threshold: 0.3 }).observe(introSec);

  introSec.addEventListener('pointermove', e => {
    pmvx = e.clientX - plx;
    pmvy = e.clientY - ply;
    plx = e.clientX;
    ply = e.clientY;
    const r = introSec.getBoundingClientRect();
    pmX = e.clientX - r.left;
    pmY = e.clientY - r.top;
  });
}
(() => {
  const modal = document.getElementById('resumeModal');
  const modalImg = document.getElementById('resumeModalImg');
  const expandBtn = document.getElementById('resumeExpandBtn');
  const closeBtn = document.getElementById('resumeCloseBtn');
  const triggers = document.querySelectorAll('[data-resume-open]');
  const defaultSrc = 'port.jpeg';

  if (!modal || !modalImg) return;

  function openResume(src = defaultSrc) {
    modalImg.src = src;
    modal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
    });
    document.body.style.overflow = 'hidden';
  }

  function closeResume() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  triggers.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      openResume(link.getAttribute('href') || defaultSrc);
    });
  });

  if (expandBtn) {
    expandBtn.addEventListener('click', () => openResume(defaultSrc));
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', closeResume);
  }

  modal.querySelectorAll('[data-resume-close]').forEach(el => {
    el.addEventListener('click', closeResume);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeResume();
    }
  });
})();