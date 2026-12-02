/* =========================================================
   CẤU HÌNH NGƯỜI DÙNG (chỉnh trực tiếp các giá trị bên dưới)
   ========================================================= */
const CONFIG = {
  loveStartDate: "2024-09-10",
  ownerBirthday: "02/01/2009",
  herNickname: "Thủy Béo",
  facts: {
    memory_10_09_2024: "chính thức yêu nhau",
    firstDatePlace: "the loop xuân thủy",
    sharedFood: "",
    otherMemory: "lúc nào em cũng cười khà khà khà khà khặc khặc khặc",
    privatePhrase: "đố em bt là gì"
  },
  contact: {
    messengerLink: "https://m.me/phattruonggg00",
    zaloLink: "",
    smsNumber: "0347713460"
  },
  finalMessage: "Anh yeu vooo, nhắn tin với anh là đồng ý quay lại rồi nha"
};

/* =========================================================
   TIỆN ÍCH CHUNG & CẢM BIẾN AN TOÀN
   ========================================================= */
const $ = (s) => document.querySelector(s);
const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function isFilled(val) {
  return typeof val === "string" && val.trim() !== "" && !/\{\{.*?\}\}/.test(val);
}

function safeVibrate(pattern) {
  try {
    if ("vibrate" in navigator) navigator.vibrate(pattern);
  } catch (_) {}
}

function normalizeDate(raw) {
  const s = raw.trim();
  const digitsOnly = s.replace(/\D/g, "");
  if (digitsOnly.length === 8) {
    return `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2, 4)}/${digitsOnly.slice(4, 8)}`;
  }
  if (digitsOnly.length === 6) {
    return `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2, 4)}/20${digitsOnly.slice(4, 6)}`;
  }
  const parts = s.split(/[\/\-. ]+/).filter(Boolean);
  if (parts.length === 3) {
    const d = parts[0].padStart(2, "0");
    const m = parts[1].padStart(2, "0");
    const y = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
    return `${d}/${m}/${y}`;
  }
  return "";
}

/* =========================================================
   CANVAS TIM BAY + PHÁO HOA (Mockup Claude)
   ========================================================= */
const cv = $("#fx");
const cx = cv.getContext("2d");
const dpr = Math.min(window.devicePixelRatio || 1, 2);
let W = 0;
let H = 0;
let P = [];
let allowBurst = true;

function rs() {
  W = window.innerWidth;
  H = window.innerHeight;
  cv.width = W * dpr;
  cv.height = H * dpr;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", rs);
rs();

const G = ["💗", "💖", "💕", "🌷", "✨", "🌸"];
const F = ["🎊", "🎉", "💗", "✨", "🌸", "💖"];
const pick = (a) => a[(Math.random() * a.length) | 0];

function mk(o) {
  return Object.assign(
    {
      x: Math.random() * W,
      y: H + 30,
      vx: 0,
      vy: -(0.5 + Math.random() * 1),
      s: 14 + Math.random() * 20,
      g: pick(G),
      a: 0.45,
      ph: Math.random() * 6.28,
      sw: 0.4 + Math.random(),
      life: 1,
      amb: 1,
      r: 0,
      vr: 0
    },
    o
  );
}

const AMB = RM ? 0 : window.innerWidth < 500 ? 5 : 8;
for (let i = 0; i < AMB; i++) P.push(mk({ y: Math.random() * H }));

function burst(x, y, n, pool, pow) {
  if (RM) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283;
    const v = (0.4 + Math.random()) * (pow || 6);
    P.push(
      mk({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 2,
        g: pick(pool || G),
        s: 14 + Math.random() * 16,
        a: 1,
        amb: 0,
        g2: 0.14,
        dec: 0.012,
        vr: (Math.random() - 0.5) * 0.3
      })
    );
  }
}

function tick(t) {
  cx.clearRect(0, 0, W, H);
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    if (p.amb) {
      p.x += Math.sin(t * 0.0012 * p.sw + p.ph) * 0.5;
      p.y += p.vy;
      if (p.y < -40) {
        p.y = H + 30;
        p.x = Math.random() * W;
      }
    } else {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g2 || 0;
      p.vx *= 0.985;
      p.r += p.vr || 0;
      p.life -= p.dec || 0.02;
      if (p.life <= 0) {
        P.splice(i, 1);
        continue;
      }
    }
    cx.globalAlpha = p.a * Math.max(p.life, 0);
    cx.font = `${p.s}px serif`;
    cx.save();
    cx.translate(p.x, p.y);
    cx.rotate(p.r);
    cx.fillText(p.g, -p.s / 2, p.s / 2);
    cx.restore();
  }
  cx.globalAlpha = 1;
  if (!document.hidden) requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) requestAnimationFrame(tick);
});
window.addEventListener("pointerdown", (e) => {
  if (allowBurst) burst(e.clientX, e.clientY, 7, G, 4);
});

function setCanvasMood(mode) {
  if (mode === "horror") {
    cv.style.opacity = 0.06;
    allowBurst = false;
  } else if (mode === "dusk") {
    cv.style.opacity = 0.18;
    allowBurst = false;
  } else if (mode === "confession") {
    cv.style.opacity = 0.25;
    allowBurst = true;
  } else {
    cv.style.opacity = 1;
    allowBurst = true;
  }
}

/* =========================================================
   NHẠC NỀN (assets/bg-music.m4a + MÉO TIẾNG KHI RỢN)
   ========================================================= */
const au = $("#bgm");
const sn = $("#snd");

const MusicBox = {
  ctx: null,
  source: null,
  filter: null,
  isPlaying: false,
  isMuted: false,
  lowpassHz: 18000,

  init() {
    if (this.ctx || !au) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.source = this.ctx.createMediaElementSource(au);
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = "lowpass";
      this.filter.frequency.value = this.lowpassHz;
      this.source.connect(this.filter);
      this.filter.connect(this.ctx.destination);
    } catch (_) {
      this.ctx = null;
    }
  },

  start() {
    this.init();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (!au) return;
    au.muted = this.isMuted;
    if (!this.isPlaying) {
      au.volume = 0.6;
      au.playbackRate = 1.0;
    }
    this.isPlaying = true;
    au.play()
      .then(() => {
        sn.textContent = this.isMuted ? "🔇" : "🔊";
      })
      .catch(() => {
        sn.textContent = "🔇";
      });
  },

  setMood({ detune = 0, lowpass = 18000, gain = 0.08 }) {
    this.lowpassHz = lowpass;
    if (this.filter && this.ctx) {
      this.filter.frequency.setTargetAtTime(lowpass, this.ctx.currentTime, 0.25);
    }
    if (au) {
      const rate = detune === 0 ? 1.0 : Math.max(0.74, 1 - detune / 800);
      au.playbackRate = rate;
      au.volume = Math.min(0.65, Math.max(0.32, gain * 6.8));
    }
  },

  stutter() {
    if (!au || !this.isPlaying) return;
    au.pause();
    setTimeout(() => {
      if (this.isPlaying) au.play().catch(() => {});
    }, 240);
  },

  stop() {
    this.isPlaying = false;
    if (au) au.pause();
  },

  toggle() {
    if (au.paused && !this.isPlaying) {
      this.isMuted = false;
      this.start();
    } else {
      this.isMuted = !this.isMuted;
      au.muted = this.isMuted;
      sn.textContent = this.isMuted ? "🔇" : "🔊";
    }
  }
};

sn.onclick = () => MusicBox.toggle();

/* =========================================================
   ĐIỀU HƯỚNG SCENE & LỜI CHÀO GÕ CHỮ (SCENE 0 -> SCENE 2)
   ========================================================= */
const sceneIds = ["s0", "s1", "s2", "s-quiz", "s3", "s4", "s5"];
let spoke = false;
let sceneTimer = null;

function showScene(id) {
  sceneIds.forEach((sid) => {
    const el = document.getElementById(sid);
    if (el) el.classList.toggle("on", sid === id);
  });
}

$("#card-title").textContent = `Gửi ${CONFIG.herNickname} 💌`;
$("#greeting-title").textContent = "Chào vo iuuu của anh 💗";

function typeIt(el, txt) {
  return new Promise((r) => {
    if (RM) {
      el.textContent = txt;
      el.classList.add("done");
      return r();
    }
    let i = 0;
    (function nextChar() {
      el.textContent = txt.slice(0, ++i);
      if (i < txt.length) setTimeout(nextChar, 40);
      else {
        el.classList.add("done");
        setTimeout(r, 320);
      }
    })();
  });
}

async function speakGreeting() {
  if (spoke) return;
  spoke = true;
  const ps = [...document.querySelectorAll("#lines p")];
  ps.forEach((p) => (p.style.minHeight = "1.6em"));
  await new Promise((r) => setTimeout(r, 750));
  for (const p of ps) await typeIt(p, p.dataset.t);
  $("#start").classList.add("show");
}

$("#btn-open-gift").addEventListener("click", () => {
  try {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  } catch (_) {}

  sn.hidden = false;
  MusicBox.start();
  showScene("s1");
  clearTimeout(sceneTimer);
  sceneTimer = setTimeout(() => {
    showScene("s2");
    speakGreeting();
  }, RM ? 600 : 3500);
});

/* =========================================================
   NHỊP TIM RUNG & CẢM BIẾN PIN
   ========================================================= */
let heartbeatTimer = null;
function startHeartbeatVibration(cycleMs) {
  stopHeartbeatVibration();
  const beat = () => {
    safeVibrate([80, 60, 80, 420]);
    heartbeatTimer = setTimeout(beat, cycleMs);
  };
  beat();
}

function stopHeartbeatVibration() {
  clearTimeout(heartbeatTimer);
  safeVibrate(0);
}

let batteryPercent = null;
if ("getBattery" in navigator) {
  navigator.getBattery()
    .then((bat) => {
      batteryPercent = Math.round(bat.level * 100);
    })
    .catch(() => {});
}

/* =========================================================
   KHỐI 10 CÂU HỎI (NGỌT -> BẪY -> RỢN)
   ========================================================= */
const progressHeader = $("#progress-header");
const progressFill = $("#progress-fill");
const progressHeart = $("#progress-heart");
const quizPanel = $("#quiz-panel");
const questionText = $("#question-text");
const questionSubtext = $("#question-subtext");
const optionsContainer = $("#options-container");
const dodgeHint = $("#dodge-hint");
const feedbackText = $("#feedback-text");
const flashLayer = $("#flash-layer");

let QUESTIONS = [];
let currentQIndex = 0;
let isAdvancing = false;
let typewriterTimer = null;
let typewriterDone = false;
let fullQuestionStr = "";

function buildQuestions() {
  const q4Text = isFilled(CONFIG.facts.privatePhrase)
    ? `Câu '${CONFIG.facts.privatePhrase}' của hai đứa mình — mỗi lần nhớ tới, em thấy gì?`
    : "Những câu nói riêng của hai đứa mình — mỗi lần nhớ tới, em thấy gì?";

  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const isLateNight = now.getHours() >= 22 || now.getHours() < 5;
  const q8Text = isLateNight
    ? `Đêm rồi mà em vẫn chưa ngủ à, ${CONFIG.herNickname}?`
    : `Giờ này rồi mà em vẫn còn ngồi đó à? Đồng hồ máy em đang chỉ ${hh}:${mm}…`;
  const q8Sub = batteryPercent !== null
    ? `Pin còn ${batteryPercent}% rồi đấy… sạc đi, đừng để tắt giữa chừng.`
    : "";

  return [
    // GIAI ĐOẠN NGỌT (1-4)
    {
      id: 1,
      stage: "sweet",
      text: "Ngày hai đứa mình chính thức yêu nhau là ngày nào nè? 📅",
      inputConfig: {
        type: "text",
        inputMode: "numeric",
        placeholder: "dd/mm/yyyy hoặc ddmmyy",
        validate: (raw) => normalizeDate(raw) === "10/09/2024",
        successReply: "Giỏi quá, nhớ chuẩn từng ngày luôn 💗",
        failReply: "Chưa đúng rồi, thử nhớ lại tháng 9 năm 2024 xem nè 🥺"
      },
      options: []
    },
    {
      id: 2,
      stage: "sweet",
      text: "Sinh nhật của anh là ngày nào nè? 🎂",
      inputConfig: {
        type: "text",
        inputMode: "numeric",
        placeholder: "dd/mm/yyyy hoặc ddmmyy",
        validate: (raw) => {
          const digits = raw.replace(/\D/g, "");
          return normalizeDate(raw) === "02/01/2009" || digits === "212009" || digits === "2109";
        },
        successReply: "Em nhớ thật, anh vui lắm 🎂",
        failReply: "Ơ kìa, chưa đúng rồi… tháng 1 năm 2009 mà 🥺"
      },
      options: []
    },
    {
      id: 3,
      stage: "sweet",
      text: "Em có nhớ số điện thoại của anh không? 📱",
      inputConfig: {
        type: "tel",
        inputMode: "tel",
        placeholder: "Nhập SĐT của anh...",
        validate: (raw) => raw.replace(/[\s.-]/g, "").replace(/^\+84/, "0") === "0347713460",
        successReply: "Giỏi quá! Nhớ đúng từng số luôn 🥰",
        failReply: "Chưa khớp rồi, nhập lại số của anh đi mà 🥺"
      },
      options: []
    },
    {
      id: 4,
      stage: "sweet",
      text: q4Text,
      inputConfig: {
        type: "text",
        inputMode: "text",
        placeholder: "Em viết cảm nghĩ vào đây...",
        validate: (raw) => raw.trim().length > 0,
        successReply: "Nhớ cả ở the loop xuân thủy, lúc nào em cũng cười khà khà khà khà khặc khặc khặc 🥹",
        failReply: "Viết vài chữ cho anh đọc đi mà 🥺"
      },
      options: []
    },
    // GIAI ĐOẠN BẪY (5-7)
    {
      id: 5,
      stage: "trap",
      text: `${CONFIG.herNickname} có phải dễ thương nhất thế giới không?`,
      options: [
        { label: "Có 🥰", reply: "Anh biết mà 💗" },
        { label: "Không", isDodge: true }
      ]
    },
    {
      id: 6,
      stage: "trap",
      text: "Em thích nhất điều gì ở anh?",
      isBreakPoint1: true,
      inputConfig: {
        type: "text",
        inputMode: "text",
        placeholder: "Em gõ câu trả lời vào đây...",
        validate: (raw) => raw.trim().length > 0,
        successReply: "Nghe là thấy cưng rồi… nhưng mà khoan 👀",
        failReply: "Đừng bỏ trống mà, ghi đại 1 điều đi 🥺"
      },
      options: []
    },
    {
      id: 7,
      stage: "trap",
      text: "Em có nhớ anh không?",
      glitchStart: true,
      afterDarkDusk: true,
      options: [
        { label: "Có 💗", reply: "Anh cũng nhớ Thủy Béo lắm đó 💗" },
        { label: "Không", isDodge: true }
      ]
    },
    // GIAI ĐOẠN RỢN (8-10)
    {
      id: 8,
      stage: "horror",
      text: q8Text,
      subtext: q8Sub,
      heartbeatMs: 900,
      stopHeartBar: true,
      inputConfig: {
        type: "text",
        inputMode: "text",
        placeholder: "Nhắn lại cho anh...",
        validate: (raw) => raw.trim().length > 0,
        successReply: "Anh ở đây mà. Từ nãy giờ.",
        failReply: "Đừng im lặng thế…"
      },
      options: []
    },
    {
      id: 9,
      stage: "horror",
      text: "Em có nghe thấy gì không?",
      heartbeatMs: 700,
      flashlight: true,
      freezeMidQuestion: true,
      options: [
        { label: "Không", reply: "Vậy sao em lại quay đầu lại?" },
        { label: "Có", reply: "Anh cũng nghe. Nó ở gần em hơn anh." },
        { label: "Tiếng gì?", reply: `Tiếng em thở đó, ${CONFIG.herNickname}.` }
      ]
    },
    {
      id: 10,
      stage: "horror",
      text: "Em sẵn sàng chưa?",
      heartbeatMs: 500,
      isFinaleTrigger: true,
      options: [
        { label: "Sẵn sàng", reply: "" },
        { label: "Chưa", shakeSoft: true, reply: "" }
      ]
    }
  ];
}

$("#start").addEventListener("click", () => {
  QUESTIONS = buildQuestions();
  currentQIndex = 0;
  showScene("s-quiz");
  progressHeader.classList.remove("hidden", "fade-out");
  progressHeart.classList.remove("stopped");
  progressFill.style.transform = "scaleX(0)";
  renderQuestion();
});

function updateMoodForQuestion(q) {
  if (q.id >= 1 && q.id <= 4) {
    document.body.className = "";
    setCanvasMood("sweet");
    MusicBox.setMood({ detune: 0, lowpass: 18000, gain: 0.08 });
  } else if (q.id >= 5 && q.id <= 7) {
    if (!document.body.classList.contains("stage-dusk")) {
      document.body.className = "stage-trap";
      setCanvasMood("dusk");
    }
    const detune = (q.id - 4) * 8;
    MusicBox.setMood({ detune, lowpass: 12000, gain: 0.075 });
  } else if (q.id >= 8) {
    document.body.className = "stage-horror";
    if (q.flashlight && !RM) document.body.classList.add("flashlight-pulse");
    setCanvasMood("horror");
    const detuneMap = { 8: 65, 9: 130, 10: 200 };
    const lowpassMap = { 8: 2200, 9: 1100, 10: 650 };
    MusicBox.setMood({
      detune: detuneMap[q.id],
      lowpass: lowpassMap[q.id],
      gain: q.id === 10 ? 0.045 : 0.06
    });
    startHeartbeatVibration(q.heartbeatMs);
  }
}

function renderQuestion() {
  const q = QUESTIONS[currentQIndex];
  isAdvancing = false;
  dodgeHint.classList.add("hidden");
  feedbackText.classList.add("hidden");
  feedbackText.textContent = "";
  optionsContainer.innerHTML = "";
  questionSubtext.classList.add("hidden");
  questionSubtext.textContent = "";

  if (q.id <= 7) {
    progressFill.style.transform = `scaleX(${q.id / 7})`;
  }

  updateMoodForQuestion(q);

  fullQuestionStr = q.text;
  questionText.textContent = "";
  questionText.classList.toggle("text-tremble", q.stage === "horror" && !RM);
  typewriterDone = false;

  if (q.glitchStart && !RM) {
    questionText.textContent = q.text.split("").reverse().slice(0, 14).join("") + "…";
    setTimeout(() => startTypewriter(q), 300);
  } else {
    startTypewriter(q);
  }
}

function startTypewriter(q) {
  let idx = 0;
  clearInterval(typewriterTimer);
  typewriterTimer = setInterval(() => {
    idx++;
    questionText.textContent = fullQuestionStr.slice(0, idx);
    if (idx >= fullQuestionStr.length) finishTypewriter(q);
  }, 25);
}

function finishTypewriter(q) {
  if (typewriterDone) return;
  typewriterDone = true;
  clearInterval(typewriterTimer);
  questionText.textContent = fullQuestionStr;

  if (q.subtext) {
    questionSubtext.textContent = q.subtext;
    questionSubtext.classList.remove("hidden");
  }

  renderOptions(q);

  if (q.freezeMidQuestion) {
    setTimeout(() => {
      if (currentQIndex !== 8) return;
      const wasPlaying = MusicBox.isPlaying;
      MusicBox.stop();
      quizPanel.style.pointerEvents = "none";
      setTimeout(() => {
        quizPanel.style.pointerEvents = "auto";
        if (wasPlaying) MusicBox.start();
      }, 2000);
    }, 800);
  }
}

quizPanel.addEventListener("click", (e) => {
  if (!typewriterDone && !e.target.closest("button") && !e.target.closest("input")) {
    finishTypewriter(QUESTIONS[currentQIndex]);
  }
});

function renderOptions(q) {
  if (q.inputConfig) {
    const cfg = q.inputConfig;
    const input = document.createElement("input");
    input.type = cfg.type;
    input.inputMode = cfg.inputMode;
    input.className = "tel-input";
    input.placeholder = cfg.placeholder;
    input.autocomplete = "off";

    const submitBtn = document.createElement("button");
    submitBtn.type = "button";
    submitBtn.className = "btn";
    submitBtn.textContent = "Kiểm tra 💗";

    const checkAnswer = () => {
      const val = input.value.trim();
      if (!val) {
        feedbackText.textContent = "Nhập đáp án vào đây đã nha 🥺";
        feedbackText.classList.remove("hidden");
        input.focus();
        return;
      }
      if (cfg.validate(val)) {
        handleAnswer(q, { reply: cfg.successReply });
      } else {
        feedbackText.textContent = cfg.failReply;
        feedbackText.classList.remove("hidden");
        input.focus();
      }
    };

    submitBtn.addEventListener("click", checkAnswer);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") checkAnswer();
    });

    optionsContainer.appendChild(input);
    optionsContainer.appendChild(submitBtn);
    return;
  }

  let dodgeCount = 0;
  q.options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn alt";
    if (opt.shakeSoft && !RM) btn.classList.add("btn-shake-soft");
    btn.textContent = opt.label;

    if (opt.isDodge) {
      const dodgeMove = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        dodgeCount++;
        btn.classList.add("btn-dodge-floating");
        const maxX = Math.max(40, window.innerWidth - 140);
        const maxY = Math.max(80, window.innerHeight - 90);
        const rx = Math.floor(Math.random() * maxX) + 16;
        const ry = Math.floor(Math.random() * maxY) + 56;
        const scale = Math.max(0.62, 1 - dodgeCount * 0.08);
        btn.style.left = `${rx}px`;
        btn.style.top = `${ry}px`;
        btn.style.transform = `scale(${scale})`;
        if (dodgeCount >= 4) dodgeHint.classList.remove("hidden");
      };
      btn.addEventListener("touchstart", dodgeMove, { passive: false });
      btn.addEventListener("pointerenter", dodgeMove);
      btn.addEventListener("click", dodgeMove);
    } else {
      btn.addEventListener("click", () => handleAnswer(q, opt));
    }
    optionsContainer.appendChild(btn);
  });
}

function triggerBreakPoint1() {
  safeVibrate([50]);
  MusicBox.stutter();
  if (RM) return;
  flashLayer.classList.add("flash-on");
  setTimeout(() => flashLayer.classList.remove("flash-on"), 150);
  setTimeout(() => {
    flashLayer.classList.add("flash-on");
    setTimeout(() => flashLayer.classList.remove("flash-on"), 150);
  }, 550);
}

function handleAnswer(q, opt) {
  if (isAdvancing) return;
  isAdvancing = true;

  document.querySelectorAll(".btn-dodge-floating").forEach((b) => b.remove());

  if (q.isFinaleTrigger) {
    startBlackoutToConfession();
    return;
  }

  feedbackText.textContent = opt.reply;
  feedbackText.classList.remove("hidden");

  if (q.isBreakPoint1) triggerBreakPoint1();

  if (q.afterDarkDusk) {
    setTimeout(() => {
      document.body.className = "stage-dusk";
      setCanvasMood("dusk");
    }, 600);
  }

  if (q.stopHeartBar) {
    progressHeart.classList.add("stopped");
    setTimeout(() => {
      progressHeader.classList.add("fade-out");
      setTimeout(() => progressHeader.classList.add("hidden"), 450);
    }, 1000);
  }

  const waitMs = q.stopHeartBar ? 1900 : 1400;
  setTimeout(() => {
    currentQIndex++;
    renderQuestion();
  }, waitMs);
}

/* =========================================================
   CHUYỂN TIẾP TỐI ĐEN (2 GIÂY) -> MÀN TỎ TÌNH (SCENE 3)
   ========================================================= */
const finaleOverlay = $("#finale-overlay");

function startBlackoutToConfession() {
  MusicBox.stop();
  stopHeartbeatVibration();
  progressHeader.classList.add("hidden");
  document.body.className = "";
  finaleOverlay.classList.remove("hidden");

  setTimeout(() => {
    finaleOverlay.classList.add("hidden");
    enterConfession();
  }, 2000);
}

function enterConfession() {
  document.body.className = "";
  setCanvasMood("confession");
  MusicBox.setMood({ detune: 0, lowpass: 18000, gain: 0.08 });
  MusicBox.start();
  showScene("s3");
}

/* =========================================================
   MÀN KẾT (SCENE 4 ĐỒNG Ý & SCENE 5 SUY NGHĨ)
   ========================================================= */
function renderContactButtons(containerId, smsDefaultBody) {
  const box = document.getElementById(containerId);
  box.innerHTML = "";
  const items = [];

  if (isFilled(CONFIG.contact.messengerLink)) {
    items.push({ label: "Nhắn cho anh qua Messenger 💬", href: CONFIG.contact.messengerLink, blank: true });
  }
  if (isFilled(CONFIG.contact.zaloLink)) {
    items.push({ label: "Nhắn cho anh qua Zalo 💬", href: CONFIG.contact.zaloLink, blank: true });
  }
  if (isFilled(CONFIG.contact.smsNumber)) {
    const encoded = encodeURIComponent(smsDefaultBody);
    items.push({ label: "Nhắn SMS cho anh 💬", href: `sms:${CONFIG.contact.smsNumber}?body=${encoded}`, blank: false });
  }

  items.forEach((item) => {
    const a = document.createElement("a");
    a.className = "btn";
    a.href = item.href;
    a.textContent = item.label;
    if (item.blank) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    box.appendChild(a);
  });
}

function celebrate() {
  setCanvasMood("sweet");
  if (!RM) {
    for (let i = 0; i < 8; i++) {
      const b = document.createElement("span");
      b.className = "bl";
      b.textContent = "🎈";
      b.style.left = `${Math.random() * 92}%`;
      b.style.fontSize = `${34 + Math.random() * 30}px`;
      b.style.animationDuration = `${5 + Math.random() * 5}s`;
      b.style.animationDelay = `${Math.random() * 1.5}s`;
      document.body.appendChild(b);
      setTimeout(() => b.remove(), 12500);
    }
  }
  [[0.5, 0.4], [0.25, 0.32], [0.75, 0.32]].forEach(([x, y], i) => {
    setTimeout(() => burst(W * x, H * y, 34, F, 8), i * 380);
  });
  for (let i = 0; i < 14 && !RM; i++) {
    setTimeout(() => {
      P.push(
        mk({
          x: Math.random() * W,
          y: -20,
          vx: (Math.random() - 0.5) * 2,
          vy: 2 + Math.random() * 3,
          g: pick(F),
          a: 1,
          amb: 0,
          g2: 0.02,
          dec: 0.006,
          vr: (Math.random() - 0.5) * 0.2
        })
      );
    }, i * 90);
  }
}

$("#btn-yes").addEventListener("click", () => {
  showScene("s4");
  const msgBox = $("#final-message-box");
  if (isFilled(CONFIG.finalMessage)) {
    msgBox.textContent = CONFIG.finalMessage;
    msgBox.classList.remove("hidden");
  }
  renderContactButtons("yes-contact-group", "Em đồng ý 💗");
  celebrate();
});

$("#btn-screenshot").addEventListener("click", () => {
  const banner = $("#screenshot-banner");
  const box = $("#capture-box");
  banner.classList.remove("hidden");
  box.classList.remove("capture-flash");
  void box.offsetWidth;
  box.classList.add("capture-flash");
});

$("#btn-think").addEventListener("click", () => {
  setCanvasMood("sweet");
  showScene("s5");
  renderContactButtons("think-contact-group", "Em đã xem xong rồi 🌷");
});

$("#btn-revisit").addEventListener("click", () => {
  enterConfession();
});
