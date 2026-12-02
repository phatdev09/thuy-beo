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
  finalMessage: "Anh yeu vooo, nhắn tin với anh là đồng ý quay lại rồi nha",
  trollButtonDelayMs: 15000,
  silenceBeforeLaughMs: 3000,
  laughFadeInMs: 6000
};

/* =========================================================
   TIỆN ÍCH CHUNG & AN TOÀN
   ========================================================= */
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function isFilled(val) {
  return typeof val === "string" && val.trim() !== "" && !/\{\{.*?\}\}/.test(val);
}

function calcLoveDays() {
  const start = new Date(`${CONFIG.loveStartDate}T00:00:00`);
  const now = new Date();
  const diff = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

function safeVibrate(pattern) {
  try {
    if ("vibrate" in navigator) {
      navigator.vibrate(pattern);
    }
  } catch (_) {
    // Bỏ qua nếu trình duyệt không hỗ trợ rung
  }
}

/* =========================================================
   NHẠC NỀN (assets/bg-music.m4a + BỘ LỌC MÉO TIẾNG KHI RỢN)
   ========================================================= */
const MusicBox = {
  audio: null,
  ctx: null,
  source: null,
  filter: null,
  isPlaying: false,
  isMuted: false,
  lowpassHz: 18000,

  init() {
    if (!this.audio) {
      this.audio = document.getElementById("bg-audio");
    }
    if (this.ctx || !this.audio) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.source = this.ctx.createMediaElementSource(this.audio);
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
    if (!this.audio) return;
    this.audio.muted = this.isMuted;
    if (!this.isPlaying) {
      this.audio.volume = 0.55;
      this.audio.playbackRate = 1.0;
    }
    this.isPlaying = true;
    this.audio.play().catch(() => {});
  },

  setMood({ detune = 0, lowpass = 18000, tempoMs = 430, gain = 0.08 }) {
    this.lowpassHz = lowpass;
    if (this.filter && this.ctx) {
      this.filter.frequency.setTargetAtTime(lowpass, this.ctx.currentTime, 0.25);
    }
    if (this.audio) {
      // Giảm tốc độ phát & âm lượng nhẹ dần ở giai đoạn bẫy/rợn
      const rate = detune === 0 ? 1.0 : Math.max(0.74, 1 - detune / 800);
      this.audio.playbackRate = rate;
      this.audio.volume = Math.min(0.65, Math.max(0.32, gain * 6.8));
    }
  },

  // Giật cục 1 nhịp ở Điểm Gãy #1 (Câu 6)
  stutter() {
    if (!this.audio || !this.isPlaying) return;
    this.audio.pause();
    setTimeout(() => {
      if (this.isPlaying) this.audio.play().catch(() => {});
    }, 240);
  },

  stop() {
    this.isPlaying = false;
    if (this.audio) {
      this.audio.pause();
    }
  },

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.audio) {
      this.audio.muted = this.isMuted;
    }
    return this.isMuted;
  }
};

/* =========================================================
   HIỆU ỨNG TRÁI TIM NỔI & NHỊP TIM RUNG
   ========================================================= */
const heartsLayer = document.getElementById("hearts-layer");
let heartInterval = null;
let heartMode = "sweet"; // "sweet" | "dark" | "off"

function spawnFloatingHeart() {
  if (heartMode === "off" || REDUCED_MOTION) return;
  const el = document.createElement("span");
  el.className = "floating-heart";
  el.textContent = heartMode === "dark" ? "🖤" : Math.random() > 0.5 ? "💗" : "❤";
  el.style.left = `${Math.random() * 92 + 4}%`;
  el.style.fontSize = `${Math.floor(Math.random() * 12) + 14}px`;
  el.style.animationDuration = `${Math.random() * 3 + 4.5}s`;
  if (heartMode === "dark") {
    el.style.color = "#6e0d25";
    el.style.opacity = "0.45";
  }
  heartsLayer.appendChild(el);
  setTimeout(() => el.remove(), 8000);
}

function setHeartSpawner(mode) {
  heartMode = mode;
  clearInterval(heartInterval);
  if (mode === "off") {
    heartsLayer.innerHTML = "";
    return;
  }
  const delay = mode === "dark" ? 1300 : 650;
  heartInterval = setInterval(spawnFloatingHeart, delay);
}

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

/* =========================================================
   QUẢN LÝ MÀN HÌNH & ĐOẠN THIỆP (CARD -> GREETING)
   ========================================================= */
const screens = {
  card: document.getElementById("screen-card"),
  greeting: document.getElementById("screen-greeting"),
  quiz: document.getElementById("screen-quiz"),
  confession: document.getElementById("screen-confession"),
  endYes: document.getElementById("screen-end-yes"),
  endThink: document.getElementById("screen-end-think")
};

function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
}

const card3d = document.getElementById("card-3d");
const cardTitle = document.getElementById("card-title");
const muteBtn = document.getElementById("mute-btn");
const laughAudio = document.getElementById("laugh-audio");

cardTitle.textContent = `Gửi ${CONFIG.herNickname} 💌`;

let cardOpened = false;
function openCard() {
  if (cardOpened) return;
  cardOpened = true;
  card3d.classList.add("flipped");

  // Gesture đầu tiên: mở khóa âm thanh, preload mp3, thử fullscreen
  MusicBox.start();
  try {
    laughAudio.load();
  } catch (_) {}
  try {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  } catch (_) {}

  setHeartSpawner("sweet");

  setTimeout(() => {
    showScreen("greeting");
    muteBtn.classList.remove("hidden");
  }, 950);
}

card3d.addEventListener("click", openCard);
card3d.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") openCard();
});

muteBtn.addEventListener("click", () => {
  const muted = MusicBox.toggleMute();
  muteBtn.textContent = muted ? "🔇" : "🔊";
});

/* =========================================================
   KHỐI CÂU HỎI (Q1..Q10)
   ========================================================= */
const progressHeader = document.getElementById("progress-header");
const progressFill = document.getElementById("progress-fill");
const progressHeart = document.getElementById("progress-heart");
const quizPanel = document.getElementById("quiz-panel");
const questionText = document.getElementById("question-text");
const questionSubtext = document.getElementById("question-subtext");
const optionsContainer = document.getElementById("options-container");
const dodgeHint = document.getElementById("dodge-hint");
const feedbackText = document.getElementById("feedback-text");
const flashLayer = document.getElementById("flash-layer");

let currentQIndex = 0;
let isAdvancing = false;
let typewriterTimer = null;
let typewriterDone = false;
let fullQuestionStr = "";
let batteryPercent = null;

// Lấy mức pin nếu trình duyệt hỗ trợ (an toàn, không lỗi nếu bị chặn)
if ("getBattery" in navigator) {
  navigator.getBattery().then((bat) => {
    batteryPercent = Math.round(bat.level * 100);
  }).catch(() => {});
}

function buildQuestions() {
  const q1Text = isFilled(CONFIG.facts.memory_10_09_2024)
    ? `Ngày 10/09/2024, mình đã ${CONFIG.facts.memory_10_09_2024}. Đúng hay sai nè?`
    : `Ngày 10/09/2024 là ngày đặc biệt của hai đứa mình. Đúng hay sai nè?`;

  // Lọc thẻ kỷ niệm ở câu 3, ẩn placeholder nếu chưa điền
  const q3Cards = [
    { val: CONFIG.facts.firstDatePlace, reply: "Anh cũng nhớ nơi đó nhất 🥹" },
    { val: CONFIG.facts.sharedFood, reply: "Nhắc tới lại thèm đi ăn cùng em 🥹" },
    { val: CONFIG.facts.otherMemory, reply: "Anh cũng thích kỷ niệm này nhất 🥹" }
  ].filter((c) => isFilled(c.val));

  const q3Options = q3Cards.length > 0
    ? q3Cards.map((c) => ({ label: c.val, reply: c.reply }))
    : [
        { label: "Những tối hai đứa nói chuyện tới khuya 🌙", reply: "Anh cũng thích nhất lúc đó 🥹" },
        { label: "Những lần đi dạo cùng nhau 🚶‍♂️🚶‍♀️", reply: "Anh cũng thích cái này nhất 🥹" }
      ];

  const q4Text = isFilled(CONFIG.facts.privatePhrase)
    ? `Câu '${CONFIG.facts.privatePhrase}' của hai đứa mình — mỗi lần nhớ tới, em thấy gì?`
    : `Những câu nói riêng của hai đứa mình — mỗi lần nhớ tới, em thấy gì?`;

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
        placeholder: "Ví dụ: dd/mm/yyyy",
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
        placeholder: "Ví dụ: dd/mm/yyyy",
        validate: (raw) => normalizeDate(raw) === "02/01/2009",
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
      options: [
        { label: "Thấy vui 😊", reply: "Nhớ cả ở the loop xuân thủy, lúc nào em cũng cười khà khà khà khà khặc khặc khặc 🥹" },
        { label: "Thấy nhớ 🥺", reply: "Anh cũng nhớ lắm luôn đó." },
        { label: "Thấy buồn cười 🤭", reply: "Lúc nào em cũng cười khà khà khà khà khặc khặc khặc mà 😝" }
      ]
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
      options: [
        { label: "Đẹp trai", reply: "Vậy là em thích anh vì anh… là cái gương? 🪞" },
        { label: "Tốt bụng", reply: "Tốt bụng á? Vậy là em chỉ muốn anh mua trà sữa thôi hả 🧋" },
        { label: "Hài hước", reply: "Hài hước? Vậy mấy lần em cười là cười anh à? 🤡" }
      ]
    },
    {
      id: 7,
      stage: "trap",
      text: "Theo em, cá heo có biết lái xe máy không?",
      glitchStart: true,
      afterDarkDusk: true,
      options: [
        { label: "Có chứ 🐬🏍️", reply: "Đúng, anh cũng thấy nó chạy ngoài đường." },
        { label: "Không", reply: "Chắc nó thi bằng lái trượt rồi." },
        { label: "Không biết nữa", reply: "Không sao, anh cũng không biết. Nhưng nó biết em đang nhìn đó." }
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
      options: [
        { label: "Ừ, em chưa ngủ", reply: "Anh ở đây mà. Từ nãy giờ." },
        { label: "Anh đâu cần biết", reply: "Anh ở đây mà. Từ nãy giờ." }
      ]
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

let QUESTIONS = [];

document.getElementById("btn-start").addEventListener("click", () => {
  QUESTIONS = buildQuestions();
  currentQIndex = 0;
  showScreen("quiz");
  progressHeader.classList.remove("hidden", "fade-out");
  progressHeart.classList.remove("stopped");
  renderQuestion();
});

function updateMoodForQuestion(q) {
  if (q.id >= 1 && q.id <= 4) {
    document.body.className = "";
    MusicBox.setMood({ detune: 0, lowpass: 18000, tempoMs: 430, gain: 0.08 });
  } else if (q.id >= 5 && q.id <= 7) {
    if (!document.body.classList.contains("stage-dusk")) {
      document.body.className = "stage-trap";
    }
    const detune = (q.id - 4) * 8; // 8 -> 24 cents
    MusicBox.setMood({ detune, lowpass: 12000, tempoMs: 440, gain: 0.075 });
  } else if (q.id >= 8) {
    document.body.className = "stage-horror";
    if (q.flashlight && !REDUCED_MOTION) {
      document.body.classList.add("flashlight-pulse");
    }
    setHeartSpawner("dark");
    const detuneMap = { 8: 65, 9: 130, 10: 200 };
    const lowpassMap = { 8: 2200, 9: 1100, 10: 650 };
    MusicBox.setMood({
      detune: detuneMap[q.id],
      lowpass: lowpassMap[q.id],
      tempoMs: 500, // chậm hơn ~15%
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

  // Cập nhật thanh tiến độ trái tim (câu 1-7 đầy dần ~1/7 mỗi câu bằng transform)
  if (q.id <= 7) {
    progressFill.style.transform = `scaleX(${q.id / 7})`;
  }

  updateMoodForQuestion(q);

  // Typewriter ~25ms/ký tự
  fullQuestionStr = q.text;
  questionText.textContent = "";
  questionText.classList.toggle("text-tremble", q.stage === "horror" && !REDUCED_MOTION);
  typewriterDone = false;

  // Lỗi ký tự nhẹ 300ms ở đầu câu 7 (Điểm Gãy #1)
  if (q.glitchStart && !REDUCED_MOTION) {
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
    if (idx >= fullQuestionStr.length) {
      finishTypewriter(q);
    }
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

  // Khoảng "web ngừng" 2 giây ở câu 9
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

// Chạm vào vùng câu hỏi để bỏ qua typewriter
quizPanel.addEventListener("click", (e) => {
  if (!typewriterDone && !e.target.closest("button")) {
    finishTypewriter(QUESTIONS[currentQIndex]);
  }
});

function normalizeDate(raw) {
  const s = raw.trim();
  const digitsOnly = s.replace(/\D/g, "");
  if (digitsOnly.length === 8) {
    return `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2, 4)}/${digitsOnly.slice(4, 8)}`;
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
    submitBtn.className = "btn btn-primary";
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
    btn.className = "btn btn-soft";
    if (opt.shakeSoft && !REDUCED_MOTION) {
      btn.classList.add("btn-shake-soft");
    }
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
        if (dodgeCount >= 4) {
          dodgeHint.classList.remove("hidden");
        }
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
  if (REDUCED_MOTION) return;
  // Chớp tối đa 2 lần, cách nhau 500ms (an toàn ánh sáng)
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

  // Dọn nút "Không" nếu còn nổi ở câu 5
  document.querySelectorAll(".btn-dodge-floating").forEach((b) => b.remove());

  if (q.isFinaleTrigger) {
    startFinale();
    return;
  }

  feedbackText.textContent = opt.reply;
  feedbackText.classList.remove("hidden");

  if (q.isBreakPoint1) {
    triggerBreakPoint1();
  }

  if (q.afterDarkDusk) {
    setTimeout(() => {
      document.body.className = "stage-dusk";
      setHeartSpawner("dark");
    }, 600);
  }

  // Câu 8: tim ngừng đập 1s rồi thanh biến mất vĩnh viễn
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
   KHỐI CÚ CHỐT / KHÓA GIẢ (FINALE)
   ========================================================= */
const finaleOverlay = document.getElementById("finale-overlay");
const marqueeWrap = document.getElementById("marquee-wrap");
const marqueeItems = document.querySelectorAll(".marquee-item");
const btnTrollReveal = document.getElementById("btn-troll-reveal");

let finaleVibrateTimer = null;
let finaleGlitchTimer = null;
let laughFadeTimer = null;

function startFinale() {
  // t = 0: tối đen, tắt nhạc hộp, ẩn toàn bộ UI
  MusicBox.stop();
  stopHeartbeatVibration();
  setHeartSpawner("off");
  muteBtn.classList.add("hidden");
  progressHeader.classList.add("hidden");
  document.body.className = "";
  finaleOverlay.classList.remove("hidden");

  // t = 3s: phát ma cười fade-in + marquee + rung mạnh
  setTimeout(() => {
    marqueeWrap.classList.remove("hidden");
    startLaughFadeIn();
    startFinaleVibration();
    startSafeGlitch();

    // Sau trollButtonDelayMs (45s), hiện nút "Troll thôi mà"
    setTimeout(() => {
      btnTrollReveal.classList.remove("hidden");
      requestAnimationFrame(() => btnTrollReveal.classList.add("visible"));
    }, CONFIG.trollButtonDelayMs);
  }, CONFIG.silenceBeforeLaughMs);
}

function startLaughFadeIn() {
  try {
    laughAudio.volume = 0.05;
    laughAudio.currentTime = 0;
    const playPromise = laughAudio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((err) => console.warn("Không phát được ma-cuoi.mp3:", err));
    }
    const steps = 30;
    const stepMs = CONFIG.laughFadeInMs / steps;
    let count = 0;
    laughFadeTimer = setInterval(() => {
      count++;
      const vol = Math.min(1, 0.05 + (0.95 * count) / steps);
      laughAudio.volume = vol;
      if (count >= steps) clearInterval(laughFadeTimer);
    }, stepMs);
  } catch (err) {
    console.warn("Lỗi audio finale:", err);
  }
}

function startFinaleVibration() {
  const pulse = () => safeVibrate([400, 150, 400, 150, 800]);
  pulse();
  finaleVibrateTimer = setInterval(pulse, 3000);
}

// Glitch tối đa 3 lần/giây (~360ms/nhịp)
function startSafeGlitch() {
  finaleGlitchTimer = setInterval(() => {
    marqueeItems.forEach((item) => item.classList.add("glitch-tick"));
    setTimeout(() => {
      marqueeItems.forEach((item) => item.classList.remove("glitch-tick"));
    }, 120);
  }, 360);
}

btnTrollReveal.addEventListener("click", () => {
  clearInterval(laughFadeTimer);
  clearInterval(finaleVibrateTimer);
  clearInterval(finaleGlitchTimer);
  safeVibrate(0);
  try {
    laughAudio.pause();
    laughAudio.currentTime = 0;
  } catch (_) {}

  finaleOverlay.classList.add("hidden");
  enterConfession();
});

/* =========================================================
   KHỐI MÀN XIN QUAY LẠI (CONFESSION -> END_YES | END_THINK)
   ========================================================= */
function enterConfession() {
  document.body.className = "";
  setHeartSpawner("sweet");
  MusicBox.setMood({ detune: 0, lowpass: 18000, tempoMs: 430, gain: 0.08 });
  MusicBox.start();
  showScreen("confession");
}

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
    a.className = "btn btn-primary";
    a.href = item.href;
    a.textContent = item.label;
    if (item.blank) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    box.appendChild(a);
  });
}

// 9.1 ĐỒNG Ý (END_YES)
document.getElementById("btn-yes").addEventListener("click", () => {
  showScreen("endYes");
  document.getElementById("end-days-text").textContent =
    "Từ 10/09/2024 — cảm ơn em vì đã cho anh thêm một cơ hội nữa 💗";

  const msgBox = document.getElementById("final-message-box");
  if (isFilled(CONFIG.finalMessage)) {
    msgBox.textContent = CONFIG.finalMessage;
    msgBox.classList.remove("hidden");
  }

  renderContactButtons("yes-contact-group", "Em đồng ý 💗");
  launchHeartFireworks();
});

document.getElementById("btn-screenshot").addEventListener("click", () => {
  const banner = document.getElementById("screenshot-banner");
  const box = document.getElementById("capture-box");
  banner.classList.remove("hidden");
  box.classList.remove("capture-flash");
  void box.offsetWidth;
  box.classList.add("capture-flash");
});

function launchHeartFireworks() {
  if (REDUCED_MOTION) return;
  const canvas = document.getElementById("fireworks-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = Array.from({ length: 42 }, () => ({
    x: canvas.width / 2,
    y: canvas.height * 0.38,
    vx: (Math.random() - 0.5) * 7,
    vy: (Math.random() - 0.75) * 8,
    size: Math.random() * 12 + 12,
    alpha: 1,
    emoji: Math.random() > 0.4 ? "💗" : "💖"
  }));

  const start = performance.now();
  function draw(now) {
    const elapsed = now - start;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.alpha = Math.max(0, 1 - elapsed / 2800);
      ctx.globalAlpha = p.alpha;
      ctx.font = `${p.size}px sans-serif`;
      ctx.fillText(p.emoji, p.x, p.y);
    });
    if (elapsed < 2900) {
      requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  requestAnimationFrame(draw);
}

// 9.2 ĐỂ EM SUY NGHĨ (END_THINK)
document.getElementById("btn-think").addEventListener("click", () => {
  showScreen("endThink");
  renderContactButtons("think-contact-group", "Em đã xem xong rồi 🌷");

  const goodbye = document.getElementById("think-goodbye");
  setTimeout(() => {
    goodbye.classList.remove("hidden");
    requestAnimationFrame(() => goodbye.classList.add("visible"));
  }, 4000);
});
