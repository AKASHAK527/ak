/* ===== Sticker World ===== */
const IMGS = Array.from({ length: 8 }, (_, i) => `images/s${i + 1}.png`);
const CAPTIONS = ["Cozy", "Hugs", "Peek-a-boo", "Heart", "Silly", "Thinking", "Goofy", "Pout"];
const COLORS = [
  ["#ff4d8d", "#ff9a5c"], ["#3de0c5", "#2f8cff"], ["#ffc94d", "#ff6f61"], ["#a96bff", "#ff4d8d"],
  ["#4dd0ff", "#7a5cff"], ["#ff7ab6", "#ffc94d"], ["#59e38c", "#2fb7c4"], ["#ff8a5c", "#ff4d8d"],
];
const rand = (a, b) => Math.random() * (b - a) + a;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Hero title: each letter bounces ---------- */
(() => {
  const t = document.getElementById("title");
  const text = t.textContent;
  t.setAttribute("aria-label", text);
  let i = 0;
  t.innerHTML = text
    .split(" ")
    .map((w) => `<span class="word">${[...w].map((c) => `<span class="ch" style="--i:${i++}" aria-hidden="true">${c}</span>`).join("")}</span>`)
    .join(" ");
})();

/* ---------- Floating stickers everywhere (with parallax) ---------- */
const floaters = [];
(() => {
  const layer = document.getElementById("floaters");
  const count = innerWidth < 700 ? 10 : 18;
  const kinds = ["flip", "wobble", "whirl", "wobble", "flip"];
  for (let i = 0; i < count; i++) {
    const fl = document.createElement("div");
    fl.className = `fl ${pick(kinds)}`;
    const size = rand(70, 160);
    fl.style.setProperty("--size", `${size}px`);
    fl.style.setProperty("--dur", `${rand(7, 13)}s`);
    fl.style.setProperty("--spin", `${rand(4, 9)}s`);
    fl.style.setProperty("--delay", `${rand(-8, 0)}s`);
    fl.style.perspective = "600px";
    fl.innerHTML = `<div class="fl-drift"><img src="${IMGS[i % IMGS.length]}" alt="" /></div>`;
    const drift = fl.firstElementChild;
    for (let s = 0; s < 2; s++) {
      const sp = document.createElement("span");
      sp.className = "spark";
      sp.textContent = "✦";
      sp.style.left = `${rand(-10, size)}px`;
      sp.style.top = `${rand(-10, size)}px`;
      sp.style.animationDelay = `${rand(0, 2.2)}s`;
      drift.appendChild(sp);
    }
    layer.appendChild(fl);
    floaters.push({ el: fl, x: rand(0, 100), y: rand(0, 100), depth: rand(0.25, 1), size });
  }
})();

let mx = 0, my = 0, tx = 0, ty = 0, scrollY = 0;
addEventListener("pointermove", (e) => {
  tx = e.clientX / innerWidth - 0.5;
  ty = e.clientY / innerHeight - 0.5;
});
addEventListener("scroll", () => (scrollY = window.scrollY), { passive: true });

function loop() {
  mx += (tx - mx) * 0.06;
  my += (ty - my) * 0.06;
  const W = innerWidth, H = innerHeight;
  floaters.forEach((f) => {
    const baseX = (f.x / 100) * W;
    const baseY = (f.y / 100) * H;
    const span = H + 300;
    // scrolling slides stickers upward at different speeds so they stay "everywhere"
    const y = ((((baseY - scrollY * f.depth * 0.35) + 150) % span) + span) % span - 150;
    const px = baseX + mx * f.depth * 90;
    const py = y + my * f.depth * 90;
    f.el.style.transform = `translate(${px}px, ${py}px)`;
  });
  // hero stack tilts with the mouse
  const hs = document.getElementById("heroStack");
  if (hs) hs.style.transform = `rotateY(${mx * 16}deg) rotateX(${-my * 12}deg)`;
  requestAnimationFrame(loop);
}
if (!reduceMotion) requestAnimationFrame(loop);
else floaters.forEach((f) => (f.el.style.transform = `translate(${(f.x / 100) * innerWidth}px, ${(f.y / 100) * innerHeight}px)`));

/* ---------- Marquee rows ---------- */
(() => {
  const build = (id, order) => {
    const el = document.getElementById(id);
    const items = [...order, ...order]
      .map((src, i) => `<img src="${src}" alt="" style="--i:${i}" />`)
      .join("");
    el.innerHTML = items + items; // duplicated so the loop is seamless
  };
  build("marqueeA", IMGS);
  build("marqueeB", [...IMGS].reverse());
})();

/* ---------- 3D carousel ring ---------- */
(() => {
  const ring = document.getElementById("ring");
  const scene = document.getElementById("scene");
  const n = IMGS.length;
  const w = parseFloat(getComputedStyle(scene).getPropertyValue("--w")) || 190;
  const radius = w / 2 / Math.tan(Math.PI / n) + 70;
  ring.innerHTML = IMGS.map((src, i) => `<div class="face" style="transform: rotateY(${(360 / n) * i}deg) translateZ(${radius}px)"><img src="${src}" alt="" /></div>`).join("");

  let angle = 0, vel = 0.25, dragging = false, lastX = 0;
  scene.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; scene.setPointerCapture(e.pointerId); });
  scene.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    vel = (e.clientX - lastX) * 0.4;
    angle += vel;
    lastX = e.clientX;
  });
  const end = () => (dragging = false);
  scene.addEventListener("pointerup", end);
  scene.addEventListener("pointercancel", end);

  (function spin() {
    if (!dragging) {
      // drift back toward the lazy auto-rotation speed
      vel += (0.25 - vel) * 0.02;
      angle += vel;
    }
    ring.style.transform = `rotateX(-6deg) rotateY(${angle}deg)`;
    requestAnimationFrame(spin);
  })();
})();

/* ---------- Tilt + glare cards ---------- */
(() => {
  const grid = document.getElementById("grid");
  grid.innerHTML = IMGS.map((src, i) => {
    const [a, b] = COLORS[i];
    return `<div class="card" tabindex="0" data-pop style="--bg:linear-gradient(145deg, ${a}, ${b}); --glow:${a}">
      <img src="${src}" alt="${CAPTIONS[i]} sticker" />
      <span class="tag">${CAPTIONS[i]}</span>
      <span class="glare"></span>
    </div>`;
  }).join("");

  grid.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--ry", `${(px - 0.5) * 26}deg`);
      card.style.setProperty("--rx", `${(0.5 - py) * 26}deg`);
      card.style.setProperty("--gx", `${px * 100}%`);
      card.style.setProperty("--gy", `${py * 100}%`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
})();

/* ---------- Draggable sticker board ---------- */
const boardEl = document.getElementById("boardArea");
let zTop = 10;
function layoutBoard(animate) {
  const W = boardEl.clientWidth, H = boardEl.clientHeight;
  boardEl.querySelectorAll(".piece").forEach((p) => {
    const w = p.offsetWidth, h = p.offsetHeight || w;
    const x = rand(0, Math.max(0, W - w)), y = rand(0, Math.max(0, H - h));
    if (animate) p.style.transition = "left .7s cubic-bezier(.3,1.4,.5,1), top .7s cubic-bezier(.3,1.4,.5,1)";
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    const r = rand(-18, 18);
    p.style.setProperty("--r", `${r}deg`);
    p.style.transform = `rotate(${r}deg)`;
    if (animate) setTimeout(() => (p.style.transition = ""), 750);
  });
}
(() => {
  const small = innerWidth < 700;
  boardEl.innerHTML = IMGS.map((src) => `<div class="piece" data-pop style="--w:${small ? rand(90, 120) : rand(130, 190)}px"><img src="${src}" alt="Sticker" /></div>`).join("");
  // wait for images so we know their heights
  const imgs = [...boardEl.querySelectorAll("img")];
  Promise.all(imgs.map((im) => (im.complete ? 1 : new Promise((r) => (im.onload = r))))).then(() => layoutBoard(false));

  boardEl.querySelectorAll(".piece").forEach((p) => {
    let ox = 0, oy = 0;
    p.addEventListener("pointerdown", (e) => {
      p.setPointerCapture(e.pointerId);
      p.classList.add("drag");
      p.style.zIndex = ++zTop;
      ox = e.clientX - p.offsetLeft;
      oy = e.clientY - p.offsetTop;
    });
    p.addEventListener("pointermove", (e) => {
      if (!p.classList.contains("drag")) return;
      const maxX = boardEl.clientWidth - p.offsetWidth;
      const maxY = boardEl.clientHeight - p.offsetHeight;
      p.style.left = `${Math.min(Math.max(0, e.clientX - ox), maxX)}px`;
      p.style.top = `${Math.min(Math.max(0, e.clientY - oy), maxY)}px`;
    });
    const drop = () => p.classList.remove("drag");
    p.addEventListener("pointerup", drop);
    p.addEventListener("pointercancel", drop);
    p.addEventListener("dblclick", () => {
      p.classList.remove("spin");
      void p.offsetWidth; // restart animation
      p.classList.add("spin");
      const r = p.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 18);
    });
  });
})();
document.getElementById("shuffleBtn").addEventListener("click", () => layoutBoard(true));

/* ---------- Sticker rain ---------- */
function rain() {
  const layer = document.getElementById("rain");
  const total = innerWidth < 700 ? 22 : 40;
  for (let i = 0; i < total; i++) {
    const d = document.createElement("img");
    d.src = pick(IMGS);
    d.className = "drop";
    d.alt = "";
    const size = rand(60, 150);
    const dur = rand(3, 6.5);
    d.style.width = `${size}px`;
    d.style.left = `${rand(-3, 100)}vw`;
    d.style.animationDuration = `${dur}s`;
    d.style.animationDelay = `${rand(0, 2.2)}s`;
    d.style.setProperty("--rot", `${pick([-1, 1]) * rand(180, 720)}deg`);
    layer.appendChild(d);
    setTimeout(() => d.remove(), (dur + 2.4) * 1000);
  }
}
document.getElementById("rainBtn").addEventListener("click", rain);
document.getElementById("rainBtn2").addEventListener("click", rain);

/* ---------- Click bursts (hearts, stars, sparkles) ---------- */
const BITS = ["❤", "💖", "✨", "⭐", "💫", "💕", "🌸"];
function burst(x, y, count = 8) {
  if (reduceMotion) return;
  for (let i = 0; i < count; i++) {
    const b = document.createElement("span");
    b.className = "burst";
    b.textContent = pick(BITS);
    b.style.left = `${x}px`;
    b.style.top = `${y}px`;
    document.body.appendChild(b);
    const ang = rand(0, Math.PI * 2);
    const dist = rand(60, 170);
    b.animate(
      [
        { transform: "translate(-50%,-50%) scale(.3) rotate(0deg)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist - 30}px)) scale(${rand(1, 1.8)}) rotate(${rand(-200, 200)}deg)`, opacity: 0 },
      ],
      { duration: rand(700, 1200), easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" }
    ).onfinish = () => b.remove();
  }
}
addEventListener("click", (e) => burst(e.clientX, e.clientY, e.target.closest("[data-pop]") ? 16 : 6));

/* ---------- Sparkle cursor trail ---------- */
let lastTrail = 0;
addEventListener("pointermove", (e) => {
  if (reduceMotion || e.pointerType === "touch") return;
  const now = performance.now();
  if (now - lastTrail < 45) return;
  lastTrail = now;
  const s = document.createElement("span");
  s.className = "trail";
  s.textContent = pick(["✦", "✧", "✨", "❤"]);
  s.style.left = `${e.clientX}px`;
  s.style.top = `${e.clientY}px`;
  document.body.appendChild(s);
  s.animate(
    [
      { transform: "translate(-50%,-50%) scale(1) rotate(0)", opacity: 1 },
      { transform: `translate(${rand(-20, 20)}px, ${rand(20, 50)}px) scale(.2) rotate(180deg)`, opacity: 0 },
    ],
    { duration: 800, easing: "ease-out", fill: "forwards" }
  ).onfinish = () => s.remove();
});

/* ===== DOOR -> LETTER -> SITE ===== */
(() => {
  const door = document.getElementById("door");
  const letter = document.getElementById("letter");
  const openBtn = document.getElementById("openBtn");
  const enterBtn = document.getElementById("enterBtn");
  const bgm = document.getElementById("bgm");
  const musicBtn = document.getElementById("musicBtn");

  // stagger the letter lines
  letter.querySelectorAll(".l").forEach((el, i) => el.style.setProperty("--n", i));

  // floating hearts behind the letter
  const rise = document.getElementById("heartsRise");
  for (let i = 0; i < 16; i++) {
    const h = document.createElement("span");
    h.textContent = pick(["❤", "💖", "💕", "✨"]);
    h.style.left = `${rand(0, 100)}%`;
    h.style.fontSize = `${rand(16, 34)}px`;
    h.style.animationDuration = `${rand(7, 13)}s`;
    h.style.animationDelay = `${rand(0, 8)}s`;
    rise.appendChild(h);
  }

  // music (a tap on the green button is the permission browsers need to play sound)
  bgm.volume = 0.5;
  bgm.addEventListener("play", () => { musicBtn.classList.add("playing"); musicBtn.textContent = "🔊"; });
  bgm.addEventListener("pause", () => { musicBtn.classList.remove("playing"); musicBtn.textContent = "🎵"; });
  musicBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    bgm.paused ? bgm.play().catch(() => {}) : bgm.pause();
  });

  openBtn.addEventListener("click", () => {
    if (door.classList.contains("opening")) return;
    door.classList.add("opening");
    bgm.play().catch(() => {});          // silently ignored if there is no bg.mp3
    musicBtn.classList.add("visible");
    setTimeout(() => letter.classList.add("show"), 1500);
    setTimeout(() => door.classList.add("gone"), 1900);
    setTimeout(() => door.remove(), 3200);
  });

  enterBtn.addEventListener("click", () => {
    letter.classList.add("leaving");
    document.body.classList.remove("locked");
    window.scrollTo(0, 0);
    setTimeout(() => letter.remove(), 900);
  });
})();
