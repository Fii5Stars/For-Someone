/**
 * ============================================================================
 * Happy Birthday — Interaksi, Musik & Animasi
 * ============================================================================
 */

/* ============================================================================
   DOM References
   ========================================================================== */
const el = {
  introOverlay: document.getElementById("intro-overlay"),
  openGiftBtn: document.getElementById("open-gift-btn"),
  topBar: document.getElementById("top-bar"),
  mainContent: document.getElementById("main-content"),
  musicToggle: document.getElementById("music-toggle"),
  musicIcon: document.getElementById("music-icon"),
  musicLabel: document.getElementById("music-label"),
  confettiBtn: document.getElementById("confetti-btn"),
  finaleConfettiBtn: document.getElementById("finale-confetti-btn"),

  recipientName: document.getElementById("recipient-name"),
  letterDate: document.getElementById("letter-date"),

  candles: Array.from(document.querySelectorAll(".candle")),
  candleStatus: document.getElementById("candle-status"),
  blowAllBtn: document.getElementById("blow-all-btn"),
  micBlowBtn: document.getElementById("mic-blow-btn"),
  relightBtn: document.getElementById("relight-btn"),

  wishCard: document.getElementById("wish-card"),
  wishBadge: document.getElementById("wish-badge"),
  wishForm: document.getElementById("wish-form"),
  wishInput: document.getElementById("wish-input"),
  wishSky: document.getElementById("wish-sky"),
  wishAffirmation: document.getElementById("wish-affirmation"),

  flipCards: Array.from(document.querySelectorAll(".flip-card")),

  toast: document.getElementById("toast"),
  canvas: document.getElementById("bg-canvas")
};

const INITIAL_CANDLE_STATUS = el.candleStatus
  ? el.candleStatus.textContent.trim()
  : "5 lilin masih menyala — buat harapan terbaik buat lu dulu ya ✨";

/* ============================================================================
   Toast Utility
   ========================================================================== */
let toastTimer = null;

function showToast(message) {
  if (!el.toast) return;
  el.toast.textContent = message;
  el.toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.remove("is-visible");
  }, 2800);
}

/* ============================================================================
   Page Metadata & Indonesian Date
   ========================================================================== */
function syncDocumentTitle() {
  if (!el.recipientName) return;
  const name = el.recipientName.textContent.trim();
  if (name) {
    document.title = `Happy Birthday, ${name}! ✨`;
  }
}

function renderIndonesianDate() {
  if (!el.letterDate) return;
  try {
    const formatted = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(new Date());
    el.letterDate.textContent = formatted;
  } catch {
    el.letterDate.textContent = "Hari Istimewa";
  }
}

/* ============================================================================
   Web Audio Music Box ("Happy Birthday to You") & Sound Effects
   ========================================================================== */
class BirthdayMusicBox {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.delayNode = null;
    this.isPlaying = false;
    this.loopTimer = null;
    this.noteTimers = [];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.24;

      // Soft dreamy echo for music-box shimmer
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.22;
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.value = 0.22;
      const delayWet = this.ctx.createGain();
      delayWet.gain.value = 0.28;

      this.delayNode.connect(delayFeedback);
      delayFeedback.connect(this.delayNode);
      this.delayNode.connect(delayWet);
      delayWet.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.5, volume = 0.28, wave = "sine") {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const noteGain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);

    // Subtle music-box bell harmonic (octave higher)
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);
    overtoneGain.gain.setValueAtTime(0.14, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(volume, now + 0.015);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(duration * 1.45, 0.45));

    osc.connect(noteGain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(noteGain);

    noteGain.connect(this.masterGain);
    if (this.delayNode) {
      noteGain.connect(this.delayNode);
    }

    osc.start(now);
    overtone.start(now);
    const stopAt = now + Math.max(duration * 1.55, 0.55);
    osc.stop(stopAt);
    overtone.stop(stopAt);
  }

  playSparkleChime() {
    const notes = [659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 0.32, 0.16, "sine");
      }, idx * 75);
    });
  }

  playCandlePop() {
    this.playTone(880, 0.2, 0.14, "triangle");
  }

  scheduleMelodyCycle() {
    if (!this.isPlaying) return;

    // Key of F Major (warm music-box register)
    const NOTES = {
      C5: 523.25,
      D5: 587.33,
      E5: 659.25,
      F5: 698.46,
      G5: 783.99,
      A5: 880.0,
      Bb5: 932.33,
      C6: 1046.5,
      F3: 174.61,
      C4: 261.63,
      Bb3: 233.08
    };

    // [frequency, durationSec, optionalBassFreq]
    const sequence = [
      // Happy birthday to you
      [NOTES.C5, 0.36],
      [NOTES.C5, 0.2],
      [NOTES.D5, 0.54, NOTES.F3],
      [NOTES.C5, 0.54],
      [NOTES.F5, 0.54],
      [NOTES.E5, 1.04, NOTES.C4],

      // Happy birthday to you
      [NOTES.C5, 0.36],
      [NOTES.C5, 0.2],
      [NOTES.D5, 0.54, NOTES.C4],
      [NOTES.C5, 0.54],
      [NOTES.G5, 0.54],
      [NOTES.F5, 1.04, NOTES.F3],

      // Happy birthday dear [Name]
      [NOTES.C5, 0.36],
      [NOTES.C5, 0.2],
      [NOTES.C6, 0.54, NOTES.F3],
      [NOTES.A5, 0.54],
      [NOTES.F5, 0.54, NOTES.Bb3],
      [NOTES.E5, 0.54],
      [NOTES.D5, 1.04, NOTES.Bb3],

      // Happy birthday to you
      [NOTES.Bb5, 0.36],
      [NOTES.Bb5, 0.2],
      [NOTES.A5, 0.54, NOTES.F3],
      [NOTES.F5, 0.54],
      [NOTES.G5, 0.54, NOTES.C4],
      [NOTES.F5, 1.25, NOTES.F3]
    ];

    let offsetMs = 0;
    sequence.forEach(([freq, dur, bass]) => {
      const timer = setTimeout(() => {
        if (!this.isPlaying) return;
        this.playTone(freq, dur, 0.24, "sine");
        if (bass) {
          this.playTone(bass, dur * 1.6, 0.08, "sine");
        }
      }, offsetMs);

      this.noteTimers.push(timer);
      offsetMs += dur * 1000;
    });

    this.loopTimer = setTimeout(() => {
      this.noteTimers = [];
      this.scheduleMelodyCycle();
    }, offsetMs + 950);
  }

  start() {
    if (this.isPlaying) return;
    if (!this.ensureContext()) return;
    this.isPlaying = true;
    this.scheduleMelodyCycle();
    updateMusicButtonUI();
  }

  stop() {
    this.isPlaying = false;
    clearTimeout(this.loopTimer);
    this.noteTimers.forEach((t) => clearTimeout(t));
    this.noteTimers = [];
    updateMusicButtonUI();
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
  }
}

const musicBox = new BirthdayMusicBox();

function updateMusicButtonUI() {
  if (!el.musicToggle) return;
  el.musicToggle.setAttribute("aria-pressed", String(musicBox.isPlaying));
  el.musicIcon.textContent = musicBox.isPlaying ? "🎵" : "🔇";
  el.musicLabel.textContent = musicBox.isPlaying ? "Musik Nyala" : "Musik Jeda";
}

/* ============================================================================
   Canvas Particle Engine (Floating Sakura Petals + Heart & Pink Confetti)
   ========================================================================== */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ctx2d = el.canvas ? el.canvas.getContext("2d") : null;
const ambientPetals = [];
const confettiBurst = [];

const CONFETTI_COLORS = [
  "#ec4899",
  "#f472b6",
  "#f9a8d4",
  "#fbcfe8",
  "#fb7185",
  "#f6c453",
  "#ffffff"
];

function resizeCanvas() {
  if (!el.canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  el.canvas.width = Math.floor(window.innerWidth * dpr);
  el.canvas.height = Math.floor(window.innerHeight * dpr);
  if (ctx2d) {
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
}

function createAmbientPetal(randomY = false) {
  return {
    x: Math.random() * window.innerWidth,
    y: randomY ? Math.random() * window.innerHeight : -20,
    size: 5 + Math.random() * 7,
    speedY: 0.35 + Math.random() * 0.65,
    speedX: -0.25 + Math.random() * 0.5,
    swayAngle: Math.random() * Math.PI * 2,
    swaySpeed: 0.015 + Math.random() * 0.02,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: -0.02 + Math.random() * 0.04,
    alpha: 0.35 + Math.random() * 0.35,
    color: Math.random() > 0.35 ? "#f9a8d4" : "#fbcfe8"
  };
}

function initAmbientPetals() {
  const count = prefersReducedMotion ? 8 : 22;
  ambientPetals.length = 0;
  for (let i = 0; i < count; i += 1) {
    ambientPetals.push(createAmbientPetal(true));
  }
}

function launchConfetti(originX = window.innerWidth / 2, originY = window.innerHeight * 0.45, count = 75) {
  const total = prefersReducedMotion ? Math.min(count, 24) : count;
  for (let i = 0; i < total; i += 1) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.45;
    const velocity = 4 + Math.random() * 9.5;
    confettiBurst.push({
      x: originX + (Math.random() - 0.5) * 40,
      y: originY + (Math.random() - 0.5) * 20,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 1.5,
      size: 6 + Math.random() * 6,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: -0.14 + Math.random() * 0.28,
      gravity: 0.22 + Math.random() * 0.08,
      drag: 0.985,
      alpha: 1,
      shape: Math.random() > 0.45 ? "heart" : "ribbon",
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]
    });
  }
}

function drawHeart(ctx, size) {
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(0, topCurveHeight);
  ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
  ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.25, 0, size);
  ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.25, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
  ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
  ctx.closePath();
  ctx.fill();
}

function drawPetal(ctx, size) {
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.72, size * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
}

function animateCanvas() {
  if (!ctx2d) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx2d.clearRect(0, 0, w, h);

  // Ambient drifting petals
  for (let i = 0; i < ambientPetals.length; i += 1) {
    const p = ambientPetals[i];
    if (!prefersReducedMotion) {
      p.swayAngle += p.swaySpeed;
      p.x += p.speedX + Math.sin(p.swayAngle) * 0.45;
      p.y += p.speedY;
      p.rotation += p.rotSpeed;
    }

    if (p.y > h + 24) {
      ambientPetals[i] = createAmbientPetal(false);
    }
    if (p.x < -30) p.x = w + 20;
    if (p.x > w + 30) p.x = -20;

    ctx2d.save();
    ctx2d.translate(p.x, p.y);
    ctx2d.rotate(p.rotation);
    ctx2d.globalAlpha = p.alpha;
    ctx2d.fillStyle = p.color;
    drawPetal(ctx2d, p.size);
    ctx2d.restore();
  }

  // Interactive burst confetti
  for (let i = confettiBurst.length - 1; i >= 0; i -= 1) {
    const c = confettiBurst[i];
    c.vx *= c.drag;
    c.vy = c.vy * c.drag + c.gravity;
    c.x += c.vx;
    c.y += c.vy;
    c.rotation += c.rotSpeed;

    if (c.y > h * 0.78) {
      c.alpha -= 0.025;
    }

    if (c.alpha <= 0 || c.y > h + 40) {
      confettiBurst.splice(i, 1);
      continue;
    }

    ctx2d.save();
    ctx2d.translate(c.x, c.y);
    ctx2d.rotate(c.rotation);
    ctx2d.globalAlpha = Math.max(c.alpha, 0);
    ctx2d.fillStyle = c.color;
    if (c.shape === "heart") {
      ctx2d.translate(0, -c.size / 2);
      drawHeart(ctx2d, c.size);
    } else {
      ctx2d.fillRect(-c.size / 2, -c.size * 0.25, c.size, c.size * 0.5);
    }
    ctx2d.restore();
  }

  requestAnimationFrame(animateCanvas);
}

/* ============================================================================
   Intro Gift Gate
   ========================================================================== */
function openCelebration() {
  el.introOverlay.classList.add("is-opened");
  el.mainContent.classList.remove("is-locked");
  el.topBar.classList.remove("is-hidden");
  document.body.classList.remove("no-scroll");

  musicBox.start();
  launchConfetti(window.innerWidth / 2, window.innerHeight * 0.42, 95);
  setTimeout(() => {
    launchConfetti(window.innerWidth * 0.25, window.innerHeight * 0.35, 45);
    launchConfetti(window.innerWidth * 0.75, window.innerHeight * 0.35, 45);
  }, 320);
}

/* ============================================================================
   Interactive Candles & Microphone Blow Detection
   ========================================================================== */
let micStream = null;
let micMonitorRaf = null;
let isMicListening = false;

function getLitCandles() {
  return el.candles.filter((candle) => candle.dataset.lit === "true");
}

function updateCandleStateUI() {
  const litCount = getLitCandles().length;

  if (litCount === 0) {
    el.candleStatus.textContent = "Yeay! Semua lilin udah padam — saatnya kirim harapan lu ✨";
    el.blowAllBtn.classList.add("is-hidden");
    el.micBlowBtn.classList.add("is-hidden");
    el.relightBtn.classList.remove("is-hidden");

    el.wishCard.classList.remove("is-waiting");
    el.wishCard.classList.add("is-unlocked");
    el.wishBadge.textContent = "✨ Terbuka! Tulis harapan terbaik lu";
  } else {
    el.candleStatus.textContent =
      litCount === el.candles.length
        ? INITIAL_CANDLE_STATUS
        : `${litCount} lilin masih menyala — buat harapan terbaik buat lu dulu ya ✨`;
    el.blowAllBtn.classList.remove("is-hidden");
    el.micBlowBtn.classList.remove("is-hidden");
    el.relightBtn.classList.add("is-hidden");

    el.wishCard.classList.add("is-waiting");
    el.wishCard.classList.remove("is-unlocked");
    el.wishBadge.textContent = "🔒 Tiup semua lilin dulu buat ngirim harapan lu";
  }
}

function extinguishCandle(candle, silent = false) {
  if (!candle || candle.dataset.lit !== "true") return;
  candle.dataset.lit = "false";
  candle.setAttribute("aria-label", "Lilin sudah padam");
  if (!silent) {
    musicBox.playCandlePop();
  }

  const remaining = getLitCandles().length;
  updateCandleStateUI();

  if (remaining === 0) {
    stopMicListening();
    musicBox.playSparkleChime();
    const rect = el.wishCard.getBoundingClientRect();
    launchConfetti(rect.left + rect.width / 2, Math.max(rect.top, 120), 85);
    showToast("Selamat ulang tahun! Sekarang kirim harapan lu ke langit ✨");
  }
}

function blowAllCandles() {
  const lit = getLitCandles();
  lit.forEach((candle, idx) => {
    setTimeout(() => {
      extinguishCandle(candle, idx > 0);
    }, idx * 115);
  });
}

function relightCandles() {
  el.candles.forEach((candle, idx) => {
    candle.dataset.lit = "true";
    candle.setAttribute("aria-label", `Tiup lilin ke-${idx + 1}`);
  });
  updateCandleStateUI();
  showToast("Lilin dinyalakan kembali 🕯️");
}

function stopMicListening() {
  isMicListening = false;
  if (micMonitorRaf) {
    cancelAnimationFrame(micMonitorRaf);
    micMonitorRaf = null;
  }
  if (micStream) {
    micStream.getTracks().forEach((track) => track.stop());
    micStream = null;
  }
  if (el.micBlowBtn) {
    el.micBlowBtn.innerHTML = '<span>Tiup Pakai Mic</span><span aria-hidden="true">🎤</span>';
  }
}

async function toggleMicBlow() {
  if (isMicListening) {
    stopMicListening();
    showToast("Mikrofon dimatikan.");
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast("Browser belum mendukung akses mic — klik lilin atau Tiup Semua Lilin aja ya 🌸");
    return;
  }

  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audioCtx = musicBox.ensureContext() || new (window.AudioContext || window.webkitAudioContext)();
    const source = audioCtx.createMediaStreamSource(micStream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    isMicListening = true;
    el.micBlowBtn.innerHTML = '<span>Meniup Sekarang... (Stop)</span><span aria-hidden="true">🌬️</span>';
    showToast("Tiup ke arah mikrofon lu sekarang! 🌬️");

    let lastBlowTimestamp = 0;

    const monitorBlow = () => {
      if (!isMicListening) return;
      analyser.getByteFrequencyData(dataArray);

      // Average low-mid bins sensitive to breath/wind noise
      let sum = 0;
      const sampleCount = 24;
      for (let i = 0; i < sampleCount; i += 1) {
        sum += dataArray[i];
      }
      const avg = sum / sampleCount;

      const now = performance.now();
      if (avg > 68 && now - lastBlowTimestamp > 180) {
        lastBlowTimestamp = now;
        const lit = getLitCandles();
        if (lit.length > 0) {
          extinguishCandle(lit[0]);
        }
      }

      if (getLitCandles().length > 0 && isMicListening) {
        micMonitorRaf = requestAnimationFrame(monitorBlow);
      } else {
        stopMicListening();
      }
    };

    micMonitorRaf = requestAnimationFrame(monitorBlow);
  } catch {
    stopMicListening();
    showToast("Akses mic ditolak/tidak tersedia — klik lilin langsung aja ya 🌸");
  }
}

/* ============================================================================
   Make-a-Wish Sky Lantern
   ========================================================================== */
function handleWishSubmit(event) {
  event.preventDefault();
  const wishText = el.wishInput.value.trim();

  if (getLitCandles().length > 0) {
    showToast("Tiup semua lilin dulu di atas sebelum ngirim harapan lu 🎂✨");
    el.blowAllBtn.focus();
    return;
  }

  if (!wishText) {
    showToast("Tulis dulu harapan indah lu ya 🌸");
    el.wishInput.focus();
    return;
  }

  // Spawn floating wish lantern
  const lantern = document.createElement("span");
  lantern.className = "wish-lantern";
  lantern.textContent = `✨ ${wishText}`;
  el.wishSky.appendChild(lantern);
  setTimeout(() => lantern.remove(), 2700);

  el.wishAffirmation.textContent = `Harapan "${wishText}" udah gua terbangin ke langit! Semoga segera terwujud ya, Aamiin 🌸💕`;
  el.wishAffirmation.classList.remove("is-hidden");

  musicBox.playSparkleChime();
  const rect = el.wishCard.getBoundingClientRect();
  launchConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 50);
  el.wishInput.value = "";
}

/* ============================================================================
   Flip Cards
   ========================================================================== */
function setupFlipCards() {
  el.flipCards.forEach((card) => {
    card.addEventListener("click", () => {
      const flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(flipped));
      if (flipped) {
        musicBox.playTone(987.77, 0.22, 0.12, "sine");
      }
    });
  });
}

/* ============================================================================
   Scroll Reveal
   ========================================================================== */
function setupScrollReveal() {
  const reveals = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    reveals.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  reveals.forEach((node) => observer.observe(node));
}

/* ============================================================================
   Event Listeners & Bootstrap
   ========================================================================== */
function init() {
  document.body.classList.add("no-scroll");

  syncDocumentTitle();
  renderIndonesianDate();
  updateCandleStateUI();
  updateMusicButtonUI();

  resizeCanvas();
  initAmbientPetals();
  animateCanvas();

  setupFlipCards();
  setupScrollReveal();

  window.addEventListener("resize", () => {
    resizeCanvas();
    initAmbientPetals();
  });

  // Intro & top controls
  el.openGiftBtn.addEventListener("click", openCelebration);
  el.musicToggle.addEventListener("click", () => musicBox.toggle());

  el.confettiBtn.addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    launchConfetti(rect.left + rect.width / 2, rect.bottom + 20, 65);
    musicBox.playSparkleChime();
  });

  el.finaleConfettiBtn.addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    launchConfetti(rect.left + rect.width / 2, rect.top, 100);
    musicBox.playSparkleChime();
  });

  // Cake & Candles
  el.candles.forEach((candle) => {
    candle.addEventListener("click", () => extinguishCandle(candle));
  });
  el.blowAllBtn.addEventListener("click", blowAllCandles);
  el.micBlowBtn.addEventListener("click", toggleMicBlow);
  el.relightBtn.addEventListener("click", relightCandles);

  // Wish form
  el.wishForm.addEventListener("submit", handleWishSubmit);

  // Gentle click sparkle burst on background
  document.addEventListener("click", (e) => {
    if (el.mainContent.classList.contains("is-locked")) return;
    if (e.target.closest("button, a, input, textarea")) return;
    launchConfetti(e.clientX, e.clientY, 14);
  });
}

init();
