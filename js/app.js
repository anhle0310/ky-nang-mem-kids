(function () {
  const STORAGE_KEY = "la_ban_truong_thanh_v3";
  const DEFAULT_PIN = "1234";

  // Phiên mở khóa Phụ Huynh & các Bé chỉ giữ trong RAM (tự khóa lại khi tải lại trang hoặc đổi người dùng)
  let parentUnlocked = false;
  let unlockedChildIds = {};
  let pinBuffer = "";
  let pinError = false;
  let childPinBuffer = "";
  let childPinError = false;
  let aiBusyEval = false;
  let aiBusyLesson = false;
  let aiBusyDaily = false;
  let aiBusyPersonalityId = null;
  let aiStatusNote = "";
  const REWARD_ICONS = ["🎁", "🍲", "📚", "🍦", "🚲", "🏕️", "🎬", "⚽", "🧩", "🎨", "🏛️", "⭐"];
  let editingProfileId = null; // null = list view, "NEW" = create form, "<id>" = edit form
  let draftProfile = null;
  let editingRewardId = null;
  let draftRewardIcon = "🎁";
  let lastRenderedDateStr = "";

  function getTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getLiveDateTimeInfo() {
    const now = new Date();
    const daysVi = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    const dow = now.getDay();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");
    const isWeekend = dow === 0 || dow === 6;
    return {
      dayName: daysVi[dow],
      dateLabel: `${dd}/${mm}/${yyyy}`,
      timeLabel: `${hh}:${min}`,
      fullLabel: `🕒 ${daysVi[dow]}, ${dd}/${mm}/${yyyy} • ${hh}:${min}`,
      isWeekend,
      autoDayType: isWeekend ? "weekend" : "weekday"
    };
  }

  function getEffectiveDayType() {
    if (state.dayTypeMode === "weekday") return "weekday";
    if (state.dayTypeMode === "weekend") return "weekend";
    return getLiveDateTimeInfo().autoDayType;
  }

  function getActiveRewards() {
    if (Array.isArray(state.customRewards) && state.customRewards.length > 0) {
      return state.customRewards;
    }
    return AppData.rewards;
  }

  function defaultProfileState() {
    return {
      scores: { curiosity: 0, empathy: 0, kindness: 0 },
      spentPoints: 0,
      daysElapsed: 1,
      completedLessons: [],
      currentLessonId: null,
      currentStep: 0,
      quizAnswers: {},
      quizSubmitted: {},
      lessonEarned: {},
      quizAttempts: 0,
      quizBestCount: 0,
      openAnswers: {},
      parentRatings: {},
      redeemedRewards: [],
      moneySeriesAdded: false,
      checkinDismissedForCycle: false,
      checkinFeedbackHistory: [],
      savedFutureTopics: [],
      aiLessons: [],
      adaptiveSetting: "normal",
      lastCompletedDate: null,
      lastCompletedLessonId: null,
      dailyUnlockOverride: false
    };
  }

  function ensureProfileShape(p) {
    const def = defaultProfileState();
    return {
      ...def,
      ...p,
      scores: { ...def.scores, ...(p.scores || {}) },
      quizAnswers: p.quizAnswers || {},
      quizSubmitted: p.quizSubmitted || {},
      lessonEarned: p.lessonEarned || {},
      openAnswers: p.openAnswers || {},
      parentRatings: p.parentRatings || {},
      completedLessons: p.completedLessons || [],
      redeemedRewards: p.redeemedRewards || [],
      checkinFeedbackHistory: p.checkinFeedbackHistory || [],
      savedFutureTopics: p.savedFutureTopics || [],
      aiLessons: p.aiLessons || []
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
          parsed.byProfile = parsed.byProfile || {};
          Object.keys(parsed.byProfile).forEach((k) => {
            parsed.byProfile[k] = ensureProfileShape(parsed.byProfile[k]);
          });
          parsed.parentPin = parsed.parentPin || DEFAULT_PIN;
          parsed.dayTypeMode = parsed.dayTypeMode || "auto";
          parsed.customRewards =
            Array.isArray(parsed.customRewards) && parsed.customRewards.length > 0
              ? parsed.customRewards
              : AppData.rewards.map((r) => ({ ...r }));
          parsed.geminiApiKey = parsed.geminiApiKey || "";
          parsed.geminiModel = parsed.geminiModel || "gemini-4-hydrogen";
          parsed.detectedModels = Array.isArray(parsed.detectedModels) ? parsed.detectedModels : [];
          parsed.sharedLessonBank = Array.isArray(parsed.sharedLessonBank) ? parsed.sharedLessonBank : [];
          parsed.profiles.forEach((pr) => {
            if (pr.id === "boy8" && pr.pin === undefined) pr.pin = "1111";
            if (pr.id === "boy8" && pr.dob === "2018-05-15") pr.dob = "2018-10-03";
            if (pr.id === "girl6" && pr.pin === undefined) pr.pin = "2222";
            if (!pr.conflictStyle) pr.conflictStyle = "negotiate";
            if (!pr.motivation) pr.motivation = "detective_challenge";
            if (!pr.familyRole) pr.familyRole = "oldest";
            if (pr.recentChallenge === undefined) pr.recentChallenge = "";
          });
          return parsed;
        }
      }
    } catch (e) {}

    const initialProfiles = AppData.defaultProfiles.map((p) => ({ ...p }));
    const byProfile = {};
    initialProfiles.forEach((p) => {
      byProfile[p.id] = defaultProfileState();
    });

    return {
      mode: "child",
      childTab: "today",
      parentTab: "overview",
      activeProfileId: initialProfiles[0].id,
      dayTypeMode: "auto",
      customRewards: AppData.rewards.map((r) => ({ ...r })),
      parentPin: DEFAULT_PIN,
      geminiApiKey: "",
      geminiModel: "gemini-4-hydrogen",
      detectedModels: [],
      sharedLessonBank: [],
      lastTopicInput: "Đồng tiền: cách sử dụng, lý do dùng tiền, cách quản lý tiền, lợi ích và nguy cơ của bé khi dùng tiền",
      lastEvaluation: null,
      profiles: initialProfiles,
      byProfile
    };
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function getEnrichedProfiles() {
    return state.profiles.map((p) => Advisor.enrichProfile(p));
  }

  function getProfile() {
    const raw = state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0];
    return Advisor.enrichProfile(raw);
  }

  function getPState(profileId) {
    const id = profileId || state.activeProfileId;
    if (!state.byProfile[id]) {
      state.byProfile[id] = defaultProfileState();
    }
    return state.byProfile[id];
  }

  function getAllBaseLessons() {
    return [...AppData.coreLessons, ...(window.Month1ExtraLessons || [])];
  }

  function getAvailableLessons(profileObj, pStateObj) {
    const profile = profileObj || getProfile();
    const pState = pStateObj || getPState(profile.id);
    const rawList = [...getAllBaseLessons()];
    if (pState.moneySeriesAdded) {
      rawList.push(...AppData.moneySeriesLessons);
    }
    if (Array.isArray(state.sharedLessonBank) && state.sharedLessonBank.length) {
      rawList.push(...state.sharedLessonBank);
    }
    if (Array.isArray(pState.aiLessons) && pState.aiLessons.length) {
      rawList.push(...pState.aiLessons);
    }
    // Chống trùng lặp tuyệt đối theo topicKey và id
    const seenKeys = new Set();
    const uniqueList = rawList.filter((l) => {
      const k = l.topicKey || Advisor.normalizeTopicKey(l.title || l.id);
      if (seenKeys.has(k)) return false;
      seenKeys.add(k);
      return true;
    });
    return Advisor.sortAndFilterLessons(profile, uniqueList);
  }

  function getCurrentLesson() {
    const profile = getProfile();
    const pState = getPState(profile.id);
    const lessons = getAvailableLessons(profile, pState);
    if (!lessons.length) return null;
    const found = lessons.find((l) => l.id === pState.currentLessonId);
    if (found) return found;
    // Mặc định chọn bài đầu tiên chưa hoàn thành theo đúng thứ tự cá nhân hóa của bé
    const nextUnfinished = lessons.find((l) => !pState.completedLessons.includes(l.id)) || lessons[0];
    pState.currentLessonId = nextUnfinished.id;
    return nextUnfinished;
  }

  function isDailyLocked(pState) {
    if (pState.dailyUnlockOverride) return false;
    return pState.lastCompletedDate === getTodayStr();
  }

  function getTotalPoints(pState) {
    const s = pState.scores;
    return Math.max(0, s.curiosity + s.empathy + s.kindness - (pState.spentPoints || 0));
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => el.classList.add("hidden"), 3000);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderHeader() {
    const btnChild = document.getElementById("btnModeChild");
    const btnParent = document.getElementById("btnModeParent");
    btnChild.classList.toggle("active", state.mode === "child");
    btnParent.classList.toggle("active", state.mode === "parent");
    btnParent.innerHTML = `${parentUnlocked ? "🔓" : "🔒"} Phụ Huynh<span class="badge-dot hidden" id="parentAlertDot"></span>`;

    const profile = getProfile();
    const pState = getPState();
    const checkin = Advisor.buildCheckinSummary(pState, profile);
    document.getElementById("parentAlertDot").classList.toggle("hidden", !checkin.isDue);

    document.getElementById("headerSubtitle").textContent = profile.stage;

    const pillsWrap = document.getElementById("profilePills");
    pillsWrap.innerHTML = getEnrichedProfiles()
      .map(
        (p) =>
          `<button class="profile-pill ${p.id === state.activeProfileId ? "active" : ""}" onclick="App.selectProfile('${p.id}')">${escapeHtml(p.displayName)}</button>`
      )
      .join("");

    const dt = getLiveDateTimeInfo();
    const clockEl = document.getElementById("liveDateTime");
    if (clockEl) clockEl.textContent = dt.fullLabel;

    const effDayType = getEffectiveDayType();
    const isAuto = !state.dayTypeMode || state.dayTypeMode === "auto";
    const dayBtn = document.getElementById("btnDayType");
    if (effDayType === "weekday") {
      dayBtn.textContent = `${isAuto ? "📅 Tự động • Ngày thường" : "📅 Ngày thường"} (${profile.weekdayTime})`;
    } else {
      dayBtn.textContent = `${isAuto ? "🌞 Tự động • Cuối tuần" : "🌞 Nghỉ lễ / Cuối tuần"} (${profile.weekendTime})`;
    }
    lastRenderedDateStr = getTodayStr();
  }

  function renderBottomNav() {
    const nav = document.getElementById("bottomNav");
    if (state.mode === "child") {
      nav.innerHTML = `
        <button class="nav-item ${state.childTab === "today" ? "active" : ""}" onclick="App.setChildTab('today')">
          <span class="nav-icon">📖</span><span>Bài Hôm Nay</span>
        </button>
        <button class="nav-item ${state.childTab === "roadmap" ? "active" : ""}" onclick="App.setChildTab('roadmap')">
          <span class="nav-icon">🗺️</span><span>Lộ Trình</span>
        </button>
        <button class="nav-item ${state.childTab === "rewards" ? "active" : ""}" onclick="App.setChildTab('rewards')">
          <span class="nav-icon">🎁</span><span>Đổi Quà</span>
        </button>
      `;
    } else if (!parentUnlocked) {
      nav.innerHTML = `
        <button class="nav-item active" onclick="App.setMode('child')">
          <span class="nav-icon">←</span><span>Quay lại Góc Bé</span>
        </button>
      `;
    } else {
      nav.innerHTML = `
        <button class="nav-item ${state.parentTab === "overview" ? "active" : ""}" onclick="App.setParentTab('overview')">
          <span class="nav-icon">📊</span><span>Đánh Giá</span>
        </button>
        <button class="nav-item ${state.parentTab === "profiles" ? "active" : ""}" onclick="App.setParentTab('profiles')">
          <span class="nav-icon">👶</span><span>Hồ Sơ Bé</span>
        </button>
        <button class="nav-item ${state.parentTab === "advisor" ? "active" : ""}" onclick="App.setParentTab('advisor')">
          <span class="nav-icon">🧭</span><span>Cố Vấn</span>
        </button>
      `;
    }
  }

  function renderPinLockScreen() {
    const isDefaultPin = state.parentPin === DEFAULT_PIN;
    const dots = [0, 1, 2, 3]
      .map((i) => `<div class="pin-dot ${pinError ? "error" : i < pinBuffer.length ? "filled" : ""}"></div>`)
      .join("");

    return `
      <div class="card pin-card">
        <div style="font-size:38px;">🔐</div>
        <span class="tag tag-violet">Cổng Phụ Huynh (Bảo vệ bằng Mã PIN)</span>
        <h2 style="margin-top:8px;">Nhập mã PIN 4 chữ số</h2>
        <p class="muted">
          ${
            pinError
              ? "<strong style='color:var(--rose);'>Mã PIN chưa đúng, vui lòng thử lại!</strong>"
              : isDefaultPin
              ? "Mã PIN mặc định ban đầu là <strong>1234</strong>. Bạn có thể đổi sang mã riêng trong mục Hồ Sơ Bé."
              : "Nhập mã PIN riêng của Bố/Mẹ để mở khóa Góc Phụ Huynh."
          }
        </p>

        <div class="pin-dots">${dots}</div>

        <div class="pin-keypad">
          ${["1", "2", "3", "4", "5", "6", "7", "8", "9"]
            .map((d) => `<button class="pin-key" onclick="App.pressPinKey('${d}')">${d}</button>`)
            .join("")}
          <button class="pin-key key-fn" onclick="App.clearPin()">Xóa</button>
          <button class="pin-key" onclick="App.pressPinKey('0')">0</button>
          <button class="pin-key key-fn" onclick="App.backspacePin()">⌫</button>
        </div>
      </div>
    `;
  }

  function renderBabyView(profile) {
    return `
      <div class="card card-hero">
        <span class="tag tag-amber">👶 Chế độ Bảo vệ Mắt &amp; Não bộ (0–2 tuổi)</span>
        <h2>${escapeHtml(profile.name)} (${escapeHtml(profile.ageInfo.displayAge)}): Tương Tác Không Màn Hình</h2>
        <p class="muted">${escapeHtml(profile.band.scienceReason)}</p>
      </div>
      ${AppData.baby9mActivities
        .map(
          (act, i) => `
        <div class="card">
          <span class="tag tag-green">Hoạt động ${i + 1} • ${escapeHtml(act.duration)}</span>
          <h2>${escapeHtml(act.title)}</h2>
          <p>${escapeHtml(act.desc)}</p>
        </div>`
        )
        .join("")}
    `;
  }

  function isChildLocked(profile) {
    return Boolean(profile && profile.pin && /^\d{4}$/.test(profile.pin) && !unlockedChildIds[profile.id]);
  }

  function renderChildPinLockScreen(profile) {
    const isStarterPin =
      (profile.id === "boy8" && profile.pin === "1111") ||
      (profile.id === "girl6" && profile.pin === "2222");
    const dots = [0, 1, 2, 3]
      .map((i) => `<div class="pin-dot ${childPinError ? "error" : i < childPinBuffer.length ? "filled" : ""}"></div>`)
      .join("");

    return `
      <div class="card pin-card">
        <div style="font-size:40px;">${escapeHtml(profile.avatar || "🧒")}</div>
        <span class="tag tag-blue">🔐 Tài khoản riêng của ${escapeHtml(profile.name)}</span>
        <h2 style="margin-top:8px;">Nhập mật khẩu 4 số để vào học</h2>
        <p class="muted">
          ${
            childPinError
              ? "<strong style='color:var(--rose);'>Mật khẩu chưa đúng rồi, thử lại nhé!</strong>"
              : isStarterPin
              ? `Mật khẩu khởi đầu của ${escapeHtml(profile.name)} là <strong>${escapeHtml(profile.pin)}</strong>. Bố/Mẹ có thể đổi lại trong Góc Phụ Huynh.`
              : `Mỗi bé có mật khẩu riêng để không học nhầm bài của anh/chị/em nhé.`
          }
        </p>

        <div class="pin-dots">${dots}</div>

        <div class="pin-keypad">
          ${["1", "2", "3", "4", "5", "6", "7", "8", "9"]
            .map((d) => `<button class="pin-key" onclick="App.pressChildPinKey('${d}')">${d}</button>`)
            .join("")}
          <button class="pin-key key-fn" onclick="App.clearChildPin()">Xóa</button>
          <button class="pin-key" onclick="App.pressChildPinKey('0')">0</button>
          <button class="pin-key key-fn" onclick="App.backspaceChildPin()">⌫</button>
        </div>

        <p class="muted" style="font-size:12px; margin-top:14px;">
          Quên mật khẩu? Bố/Mẹ vào <strong>🔒 Phụ Huynh → 👶 Hồ Sơ Bé</strong> để xem hoặc đổi lại.
        </p>
      </div>
    `;
  }

  function renderHeroCard(pState, badgeText, totalPts, profile) {
    const hasPin = profile && profile.pin && /^\d{4}$/.test(profile.pin);
    return `
      <div class="card card-hero">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
          <span class="tag" style="background:rgba(255,255,255,0.22); color:#fff;">
            ${escapeHtml(badgeText)}
          </span>
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:13px; font-weight:800;">🏆 ${totalPts}đ</span>
            ${
              hasPin
                ? `<button type="button" onclick="App.lockChildAccount()" style="border:none; background:rgba(255,255,255,0.22); color:#fff; border-radius:999px; padding:3px 9px; font-size:11px; font-weight:700; cursor:pointer;">🔒 Khóa</button>`
                : ""
            }
          </div>
        </div>
        <div class="score-grid">
          <div class="score-pill"><span class="val">${pState.scores.curiosity}</span><span class="lbl">🔍 Thám tử</span></div>
          <div class="score-pill"><span class="val">${pState.scores.empathy}</span><span class="lbl">🧠 Thấu hiểu</span></div>
          <div class="score-pill"><span class="val">${pState.scores.kindness}</span><span class="lbl">❤️ Nhân ái</span></div>
        </div>
      </div>
    `;
  }

  function renderChildToday() {
    const profile = getProfile();
    if (!profile.screenAllowed) {
      return renderBabyView(profile);
    }

    const pState = getPState();
    const totalPts = getTotalPoints(pState);
    const lessons = getAvailableLessons(profile, pState);
    const lesson = getCurrentLesson();
    if (!lesson) return `<div class="card"><p>Chưa có bài học cho hồ sơ này.</p></div>`;

    const lockedToday = isDailyLocked(pState) && !pState.completedLessons.includes(lesson.id);
    if (lockedToday) {
      const doneLesson = lessons.find((l) => l.id === pState.lastCompletedLessonId) || lessons[0];
      return `
        ${renderHeroCard(pState, "🎉 Đã xong bài hôm nay", totalPts, profile)}
        <div class="locked-card">
          <div style="font-size:44px; margin-bottom:6px;">🌙⏳</div>
          <span class="tag tag-green">Hoàn thành xuất sắc nhiệm vụ ngày hôm nay!</span>
          <h2 style="margin-top:10px;">Hẹn gặp lại ${escapeHtml(profile.name)} vào ngày mai nhé!</h2>
          <p class="muted">Để não bộ có thời gian ngẫm nghĩ và thực hành ngoài đời, mỗi ngày chúng ta chỉ mở khóa 1 bài mới. Bài tiếp theo sẽ tự mở khi sang ngày mới.</p>
          <div class="theory-box" style="text-align:left; border-left-color:var(--amber); background:#fff;">
            <strong>🎯 Nhiệm vụ ngoài đời hôm nay:</strong><br/>
            ${escapeHtml(doneLesson.realLifeMission)}
          </div>
          <div class="btn-row">
            <button class="btn btn-outline" onclick="App.reviewLesson('${doneLesson.id}')">📖 Xem lại bài vừa học</button>
          </div>
          <p class="muted" style="font-size:12px; margin-top:10px;">(Bố/Mẹ có thể nhập mã PIN vào <strong>Phụ Huynh</strong> để làm lại hoặc mở khóa sớm.)</p>
        </div>
      `;
    }

    const step = Math.min(Math.max(pState.currentStep || 0, 0), 4);
    const recommendedTime = getEffectiveDayType() === "weekday" ? profile.weekdayTime : profile.weekendTime;
    const isCompleted = pState.completedLessons.includes(lesson.id);
    const isQuizSubmitted = !!pState.quizSubmitted[lesson.id];

    const stepLabels = ["1. Tò mò", "2. Lý thuyết", "3. Hình ảnh", "4. Trắc nghiệm", "5. Thực hành"];
    const dotsHtml = stepLabels
      .map((_, idx) => `<div class="step-dot ${idx < step ? "done" : idx === step ? "active" : ""}"></div>`)
      .join("");

    let stepBody = "";

    if (step === 0) {
      stepBody = `
        <span class="tag tag-amber">✨ Bước 1/5 • Khơi gợi Tò mò</span>
        <h2>${escapeHtml(lesson.title)}</h2>
        <div class="hook-box">🤔 ${escapeHtml(lesson.hook)}</div>
        <p class="muted" style="margin-top:10px;">Hãy nghĩ câu trả lời trong đầu trước khi sang bước Lý thuyết nhé!</p>
      `;
    } else if (step === 1) {
      const shortenTheory =
        profile.age <= 7 || profile.learningStyle === "visual" || pState.adaptiveSetting === "visual";
      const theoryItems = shortenTheory ? lesson.theory.slice(0, 2) : lesson.theory;
      stepBody = `
        <span class="tag tag-blue">💡 Bước 2/5 • Lý thuyết Siêu gọn</span>
        <h2>${escapeHtml(lesson.title)}</h2>
        <div class="theory-box">
          ${theoryItems.map((t) => `<div class="theory-item">• ${escapeHtml(t)}</div>`).join("")}
        </div>
        ${
          profile.customInterestAnalysis && profile.customInterestAnalysis.customItems.length
            ? `<div class="quiz-feedback best" style="margin-top:8px;">✨ <strong>Kết nối sở thích của con (${escapeHtml(profile.customInterestAnalysis.customItems.join(", "))}):</strong> Bố/Mẹ có thể lấy ví dụ từ sở thích này khi cùng con thảo luận bài hôm nay!</div>`
            : ""
        }
        ${
          profile.age <= 7 && lesson.girl6Note
            ? `<div class="quiz-feedback try"><strong>👩‍👧 Gợi ý đọc cùng bé ${escapeHtml(profile.ageInfo.displayAge)}:</strong> ${escapeHtml(lesson.girl6Note)}</div>`
            : ""
        }
      `;
    } else if (step === 2) {
      stepBody = `
        <span class="tag tag-green">🎨 Bước 3/5 • Dẫn chứng Trực quan</span>
        <h2>Quan sát Tình huống</h2>
        <div class="lesson-img-wrap">
          <img src="${escapeHtml(lesson.image)}" alt="${escapeHtml(lesson.title)}" />
          <div class="img-caption">${escapeHtml(lesson.imageCaption)}</div>
        </div>
        <div class="theory-box" style="border-left-color: var(--emerald);">
          <div class="theory-item">${escapeHtml(lesson.visualStory)}</div>
        </div>
      `;
    } else if (step === 3) {
      const allAnswered = lesson.quiz.every((_, idx) => pState.quizAnswers[`${lesson.id}_q${idx}`] !== undefined);
      stepBody = `
        <span class="tag tag-violet">🧩 Bước 4/5 • Trắc nghiệm Phản xạ</span>
        <h2>Chọn hết đáp án rồi bấm Nộp bài nhé!</h2>
        <p class="muted">${isQuizSubmitted ? "🔒 Bài đã nộp — con xem lại giải thích từng câu bên dưới nhé." : "Con có thể đổi lựa chọn thoải mái trước khi bấm Nộp bài. Sau khi nộp sẽ xem đáp án đúng/sai và không đổi lại được."}</p>
        ${lesson.quiz
          .map((qObj, qIdx) => {
            const ansKey = `${lesson.id}_q${qIdx}`;
            const chosenIdx = pState.quizAnswers[ansKey];
            return `
              <div class="quiz-q">
                <div class="quiz-q-title">Câu ${qIdx + 1}: ${escapeHtml(qObj.q)}</div>
                ${qObj.options
                  .map((opt, oIdx) => {
                    let cls = "";
                    if (isQuizSubmitted) {
                      if (chosenIdx === oIdx) {
                        cls = opt.best ? "selected-best" : "selected-try";
                      } else if (opt.best) {
                        cls = "selected-best";
                      }
                    } else if (chosenIdx === oIdx) {
                      cls = "selected-pending";
                    }
                    return `<button class="quiz-opt ${cls}" ${isQuizSubmitted ? "disabled" : ""} onclick="App.selectQuizOption('${lesson.id}', ${qIdx}, ${oIdx})">
                      <span>${String.fromCharCode(65 + oIdx)}.</span>
                      <span>${escapeHtml(opt.text)}</span>
                    </button>`;
                  })
                  .join("")}
                ${
                  isQuizSubmitted && chosenIdx !== undefined
                    ? `<div class="quiz-feedback ${qObj.options[chosenIdx].best ? "best" : "try"}">
                        <strong>${qObj.options[chosenIdx].best ? "✅ Đúng rồi! " : "💡 Chưa đúng (Đáp án tốt nhất được tô xanh): "}</strong>
                        ${escapeHtml(qObj.options[chosenIdx].feedback)}
                      </div>`
                    : ""
                }
              </div>
            `;
          })
          .join("")}
        ${
          !isQuizSubmitted
            ? `<button class="btn ${allAnswered ? "btn-emerald" : "btn-outline"}" onclick="App.submitQuiz('${lesson.id}')">
                📩 Nộp bài trắc nghiệm &amp; Xem đáp án
              </button>`
            : ""
        }
      `;
    } else {
      const savedOpen = pState.openAnswers[lesson.id] || "";
      stepBody = `
        <span class="tag tag-rose">🌟 Bước 5/5 • Đời thực &amp; Chia sẻ</span>
        <h2>Mang bài học ra ngoài cuộc sống!</h2>
        <div class="theory-box" style="border-left-color: var(--amber);">
          <strong>🎯 ${escapeHtml(lesson.realLifeMission)}</strong>
        </div>
        ${
          lesson.hasOpenQuestion
            ? `
            <div class="quiz-q" style="margin-top:12px;">
              <div class="quiz-q-title">💬 Câu hỏi mở (Gửi Bố/Mẹ đánh giá):</div>
              <p>${escapeHtml(lesson.openQuestion)}</p>
              <textarea id="openAnswerInput" rows="3" placeholder="Con có thể gõ suy nghĩ vào đây, hoặc kể trực tiếp cho Bố/Mẹ nghe...">${escapeHtml(savedOpen)}</textarea>
              <button class="btn btn-outline btn-sm" onclick="App.saveOpenAnswer('${lesson.id}')">💾 Lưu câu trả lời gửi Bố/Mẹ</button>
            </div>`
            : `<p class="muted" style="margin-top:10px;">Hôm nay không có câu hỏi mở — con hãy thực hành nhiệm vụ nhỏ bên trên cùng gia đình nhé!</p>`
        }
        <button class="btn ${isCompleted ? "btn-outline" : "btn-emerald"}" style="margin-top:12px;" onclick="App.completeLesson('${lesson.id}')">
          ${isCompleted ? "✅ Đã hoàn thành bài này" : "🎉 Hoàn thành bài học hôm nay (+20 điểm!)"}
        </button>
      `;
    }

    const blockNextFromQuiz = step === 3 && !isQuizSubmitted;

    return `
      ${renderHeroCard(pState, `${lesson.dayLabel} • ${recommendedTime}`, totalPts, profile)}

      <div class="card">
        <div class="step-dots">${dotsHtml}</div>
        ${stepBody}
        <div class="btn-row">
          ${step > 0 ? `<button class="btn btn-outline" onclick="App.setStep(${step - 1})">← Quay lại</button>` : ""}
          ${
            step < 4
              ? `<button class="btn ${blockNextFromQuiz ? "btn-outline" : "btn-primary"}" onclick="${blockNextFromQuiz ? "App.warnSubmitQuiz()" : `App.setStep(${step + 1})`}">Tiếp theo →</button>`
              : ""
          }
        </div>
      </div>
    `;
  }

  function renderChildRoadmap() {
    const profile = getProfile();
    if (!profile.screenAllowed) return renderBabyView(profile);

    const pState = getPState();
    const lessons = getAvailableLessons(profile, pState);
    const currentLesson = getCurrentLesson();
    const lockedToday = isDailyLocked(pState);

    return `
      <div class="card">
        <span class="tag tag-blue">🗺️ Lộ trình sắp xếp riêng cho ${escapeHtml(profile.displayName)}</span>
        <h2>Chương trình ${escapeHtml(profile.band.label)} (${lessons.length} bài)</h2>
        <p class="muted">Đã hoàn thành ${pState.completedLessons.length} bài • Tự động ưu tiên theo độ tuổi &amp; đặc tính của bé.</p>
        ${lessons
          .map((l) => {
            const done = pState.completedLessons.includes(l.id);
            const isCur = currentLesson && currentLesson.id === l.id;
            const canOpen = done || (!lockedToday && isCur);
            const active = isCur && !done && !lockedToday;
            return `
              <div class="lesson-row ${done ? "done-day" : active ? "active-day" : !canOpen ? "locked-day" : ""}" onclick="${canOpen ? `App.openLesson('${l.id}')` : "App.warnLockedLesson()"}">
                <div>
                  <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-bottom:4px;">
                    <span class="tag tag-${l.pillarColor}">${escapeHtml(l.dayLabel)}</span>
                    ${l.isCustomAdded ? `<span class="tag tag-amber">Bố/Mẹ thêm</span>` : ""}
                  </div>
                  <div style="font-weight:700; font-size:14px;">${escapeHtml(l.title)}</div>
                  <div class="muted" style="font-size:12px;">
                    ${escapeHtml(l.personalReason)}
                  </div>
                </div>
                <div style="font-size:20px;">${done ? "✅" : canOpen ? "👉" : "🔒"}</div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderChildRewards() {
    const pState = getPState();
    const totalPts = getTotalPoints(pState);
    return `
      <div class="card card-hero">
        <span class="tag" style="background:rgba(255,255,255,0.22); color:#fff;">🎁 Quỹ Điểm Gia Đình</span>
        <h2 style="font-size:24px; margin:6px 0;">${totalPts} Điểm Khả Dụng</h2>
        <p class="muted">Điểm tích lũy dùng để đổi những trải nghiệm ý nghĩa cùng Bố Mẹ (không đổi tiền mặt).</p>
      </div>
      <div class="card">
        <h3>Chọn phần thưởng trải nghiệm</h3>
        ${getActiveRewards()
          .map((rw) => {
            const canBuy = totalPts >= rw.cost;
            return `
              <div class="reward-item">
                <div style="display:flex; gap:10px; align-items:center;">
                  <span style="font-size:24px;">${rw.icon}</span>
                  <div>
                    <div style="font-weight:700; font-size:13.5px;">${escapeHtml(rw.title)}</div>
                    <div class="muted" style="font-size:12px;">Cần ${rw.cost} điểm</div>
                  </div>
                </div>
                <button class="btn btn-sm ${canBuy ? "btn-emerald" : "btn-outline"}" ${canBuy ? "" : "disabled style='opacity:0.5;cursor:not-allowed;'"} onclick="App.redeemReward('${rw.id}')">
                  Đổi quà
                </button>
              </div>
            `;
          })
          .join("")}
      </div>
      ${
        pState.redeemedRewards.length
          ? `<div class="card"><h3>📜 Quà đã đổi gần đây</h3>${pState.redeemedRewards
              .map((r) => `<p class="muted">• ${escapeHtml(r.title)} (${escapeHtml(r.date)})</p>`)
              .join("")}</div>`
          : ""
      }
    `;
  }

  function renderParentOverview() {
    const profile = getProfile();
    const pState = getPState();
    const checkin = Advisor.buildCheckinSummary(pState, profile);
    const lessons = getAvailableLessons(profile, pState);
    const lessonsWithOpen = lessons.filter((l) => l.hasOpenQuestion);
    const currentLesson = getCurrentLesson();
    const lockedToday = isDailyLocked(pState);
    const resetTargetId = pState.lastCompletedLessonId || (currentLesson ? currentLesson.id : null);
    const resetTarget = lessons.find((l) => l.id === resetTargetId) || currentLesson;
    const hasProgressOnTarget =
      resetTarget &&
      (pState.completedLessons.includes(resetTarget.id) ||
        !!pState.quizSubmitted[resetTarget.id] ||
        !!pState.lessonEarned[resetTarget.id]);

    return `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div>
            <span class="tag tag-blue">👨‍👩‍👧‍👦 ${escapeHtml(profile.displayName)}</span>
            <h2>Tiến độ &amp; Cá nhân hóa</h2>
          </div>
          <div style="display:flex; gap:6px;">
            <button class="btn btn-outline btn-sm" onclick="App.simulateTwoWeeks()">⏩ 14 ngày</button>
            <button class="btn btn-outline btn-sm" onclick="App.lockParentMode()">🔒 Khóa PIN</button>
          </div>
        </div>
        <div class="theory-box" style="margin-top:10px; border-left-color:var(--violet);">
          <div style="font-size:13px;">
            <strong>🎯 Gợi ý theo Đặc tính &amp; Sở thích của bé:</strong><br/>
            ${escapeHtml(profile.coachingSummary || profile.note || "Chưa có ghi chú riêng.")}
          </div>
          <div class="muted" style="font-size:12px; margin-top:6px;">
            ⏱️ Thời lượng đề xuất: <strong>${escapeHtml(profile.weekdayTime)}</strong> (ngày thường) • <strong>${escapeHtml(profile.weekendTime)}</strong> (cuối tuần)
          </div>
        </div>

        <div style="margin-top:10px;">
          <div style="display:flex; justify-content:space-between; font-size:13px; font-weight:700;">
            <span>Chu kỳ theo dõi: Ngày ${pState.daysElapsed}/14</span>
            <span>Hoàn thành: ${checkin.completed} bài • Quỹ điểm: ${getTotalPoints(pState)}đ</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${Math.min(100, Math.round((pState.daysElapsed / 14) * 100))}%; background:var(--primary);"></div>
          </div>
        </div>

        ${
          profile.screenAllowed && resetTarget
            ? `
          <div class="theory-box" style="margin-top:12px; border-left-color:var(--rose);">
            <div style="font-weight:700; font-size:13.5px; margin-bottom:6px;">
              ${lockedToday ? "🔒 Trạng thái hôm nay: Bé đã học xong 1 bài (đang khóa chờ ngày mai)" : "🟢 Trạng thái hôm nay: Sẵn sàng học bài hôm nay"}
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">
              <button class="btn btn-amber btn-sm" ${hasProgressOnTarget ? "" : "disabled style='opacity:0.5;'"} onclick="App.resetLesson('${resetTarget.id}')">
                🔄 Reset "${escapeHtml(resetTarget.dayLabel)}" &amp; hoàn điểm
              </button>
              ${
                lockedToday
                  ? `<button class="btn btn-outline btn-sm" onclick="App.unlockTodayOverride()">🔓 Mở khóa sớm bài tiếp theo</button>`
                  : ""
              }
              <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.resetEntireProfile()">
                🗑️ Reset hồ sơ về 0đ
              </button>
            </div>
          </div>`
            : ""
        }
      </div>

      ${
        profile.screenAllowed
          ? `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="tag tag-violet">📚 Kho Database Bài Giảng Dùng Chung</span>
            <span class="tag tag-green">${getAllBaseLessons().length + AppData.moneySeriesLessons.length + (state.sharedLessonBank || []).length} bài duy nhất (0% trùng lặp)</span>
          </div>
          <h2 style="margin-top:8px;">Tạo Bài Hàng Ngày Riêng cho ${escapeHtml(profile.name)}</h2>
          <p class="muted">AI sẽ đọc toàn bộ tuổi, giới tính, sở thích, phản ứng cảm xúc &amp; danh sách bài đã học để tạo 1 bài hoàn toàn mới, sau đó <strong>lưu vào Kho Database chung</strong> (chống trùng theo <code>topicKey</code>) cho các bé khác cùng độ tuổi tái sử dụng.</p>
          <button class="btn btn-primary" ${aiBusyDaily ? "disabled" : ""} onclick="App.generateDailyBankLesson()">
            ${
              aiBusyDaily
                ? '<span class="spinner-inline"></span> Đang tạo bài mới chống trùng lặp bằng AI...'
                : state.geminiApiKey
                ? `✨ AI Tạo 1 Bài Mới Hôm Nay cho ${escapeHtml(profile.name)}`
                : "🔑 Gắn Gemini API Key (trong tab Cố Vấn) để tự động tạo bài mới"
            }
          </button>
          ${
            (state.sharedLessonBank || []).length
              ? `<div style="margin-top:12px;">
                  <div style="font-size:12.5px; font-weight:700; margin-bottom:6px;">Các bài AI đã lưu trong Kho Database chung (${state.sharedLessonBank.length} bài):</div>
                  ${state.sharedLessonBank
                    .map(
                      (bl) => `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:7px 0; border-bottom:1px solid var(--border);">
                        <div style="font-size:12.5px;">
                          <strong>${escapeHtml(bl.title)}</strong><br/>
                          <span class="muted" style="font-size:11px;">Mã chống trùng: <code>${escapeHtml(bl.topicKey)}</code> • Tuổi ${bl.minAge}–${bl.maxAge}</span>
                        </div>
                        <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.deleteBankLesson('${bl.id}')">Xóa</button>
                      </div>`
                    )
                    .join("")}
                </div>`
              : ""
          }
        </div>`
          : ""
      }

      ${
        checkin.isDue
          ? `
        <div class="checkin-banner">
          <span class="tag tag-rose">🔔 ĐÃ ĐẾN MỐC KIỂM TRA 1–2 TUẦN</span>
          <h2>Bạn có muốn thêm, bớt hay đổi nội dung cho con không?</h2>
          <p><strong>Tổng kết chu kỳ vừa qua:</strong> Điểm mạnh nhất là <strong>${escapeHtml(checkin.strongest.name)} (${checkin.strongest.val}đ)</strong>. Phần nên bồi dưỡng thêm là <strong>${escapeHtml(checkin.weakest.name)} (${checkin.weakest.val}đ)</strong>.</p>
          <p class="muted">${escapeHtml(checkin.paceAdvice)}</p>
          <div class="chip-row">
            <button class="chip-btn" onclick="App.submitCheckinAction('keep')">✅ Giữ nguyên nhịp hiện tại</button>
            <button class="chip-btn" onclick="App.submitCheckinAction('visual')">🎨 Giảm chữ, tăng hình ảnh</button>
            <button class="chip-btn" onclick="App.submitCheckinAction('challenge')">🚀 Tăng độ sâu phản biện</button>
            <button class="chip-btn" onclick="App.goToAdvisor()">💡 Thêm chủ đề mới (VD: Đồng tiền)</button>
          </div>
          <textarea id="checkinNoteInput" rows="2" placeholder="Ghi chú riêng của bạn sau 1–2 tuần quan sát con ngoài đời..."></textarea>
          <button class="btn btn-primary btn-sm" onclick="App.saveCheckinNote()">Lưu phản hồi chu kỳ này</button>
        </div>`
          : `
        <div class="card">
          <span class="tag tag-green">🗓️ Hệ thống Nhắc Định kỳ 1–2 Tuần</span>
          <h3>App sẽ tự hỏi lại bạn sau 7–14 ngày</h3>
          <p class="muted">Hiện tại bé đang ở Ngày ${pState.daysElapsed}. Khi đủ 1–2 tuần (hoặc bấm <strong>"⏩ 14 ngày"</strong> ở trên), app sẽ tổng hợp điểm yếu/mạnh và hỏi bạn có cần thêm, bớt hay đổi chủ đề không.</p>
        </div>`
      }

      ${
        lessonsWithOpen.length
          ? `<div class="card">
              <span class="tag tag-amber">💬 Chấm điểm Câu hỏi mở của Con</span>
              <h2>Đối thoại &amp; Đánh giá Nhân cách</h2>
              ${lessonsWithOpen
                .map((l) => {
                  const ans = pState.openAnswers[l.id];
                  const rating = pState.parentRatings[l.id] || 0;
                  return `
                    <div class="quiz-q">
                      <div class="quiz-q-title">${escapeHtml(l.dayLabel)}: ${escapeHtml(l.title)}</div>
                      <p class="muted" style="font-size:12.5px;"><strong>Câu hỏi:</strong> ${escapeHtml(l.openQuestion)}</p>
                      <div class="theory-box" style="margin:6px 0; border-left-color:var(--amber);">
                        <strong>Trả lời của bé:</strong> ${ans ? escapeHtml(ans) : "<em>(Bé chưa nhập — hoặc đã trả lời miệng với bố/mẹ)</em>"}
                      </div>
                      <p class="muted" style="font-size:12px;"><strong>Gợi ý chấm:</strong> ${escapeHtml(l.parentRubric)}</p>
                      <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                        <span style="font-size:12px; font-weight:700;">Đánh giá:</span>
                        ${[1, 2, 3, 4, 5]
                          .map(
                            (star) =>
                              `<button class="chip-btn" style="${rating === star ? "background:var(--primary);color:#fff;border-color:var(--primary);" : ""}" onclick="App.rateOpenQuestion('${l.id}', ${star})">${star} ⭐</button>`
                          )
                          .join("")}
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>`
          : ""
      }
    `;
  }

  function renderProfileForm() {
    const d = draftProfile;
    const preview = Advisor.enrichProfile(d);
    const previewLessons = Advisor.sortAndFilterLessons(preview, getAllBaseLessons());

    return `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="tag tag-blue">${editingProfileId === "NEW" ? "➕ Tạo Tài khoản Bé mới" : "✏️ Chỉnh sửa Hồ sơ Bé"}</span>
          <button class="btn btn-outline btn-sm" onclick="App.cancelProfileEdit()">Đóng</button>
        </div>
        <h2>Thông tin &amp; Đặc tính của Bé</h2>

        <label class="form-label">1. Biểu tượng đại diện</label>
        <div class="chip-row">
          ${AppData.avatarOptions
            .map(
              (av) =>
                `<button type="button" class="avatar-pick ${d.avatar === av ? "selected" : ""}" onclick="App.updateDraftField('avatar', '${av}')">${av}</button>`
            )
            .join("")}
        </div>

        <label class="form-label">2. Tên / Biệt danh của bé</label>
        <input type="text" id="profNameInput" value="${escapeHtml(d.name)}" placeholder="Ví dụ: Minh Khôi, Bé Bông..." oninput="App.updateDraftText('name', this.value)" />

        <label class="form-label">3. Giới tính</label>
        <div class="chip-row">
          ${(AppData.genderOptions || [])
            .map(
              (g) =>
                `<button type="button" class="chip-select ${(d.gender || "boy") === g.id ? "selected" : ""}" onclick="App.updateDraftField('gender', '${g.id}')">${escapeHtml(g.label)}</button>`
            )
            .join("")}
        </div>

        <label class="form-label">4. Ngày tháng năm sinh (Tự tính tuổi &amp; sắp xếp lộ trình)</label>
        <input type="date" id="profDobInput" value="${escapeHtml(d.dob)}" onchange="App.updateDraftField('dob', this.value)" />

        <label class="form-label">4b. Mật khẩu riêng của bé (4 chữ số — để các bé không học nhầm của nhau)</label>
        <input type="text" id="profPinInput" maxlength="4" inputmode="numeric" value="${escapeHtml(d.pin || "")}" placeholder="Ví dụ: 1111 (để trống nếu không cần khóa)" oninput="App.updateDraftText('pin', this.value)" />

        <div class="tier-box tier-now" style="margin-top:4px;">
          <div class="tier-title">⚡ Hệ thống tự động xếp lịch theo ngày sinh:</div>
          <div style="font-size:13px;">
            • Tuổi hiện tại: <strong>${escapeHtml(preview.ageInfo.displayAge)}</strong> → Nhóm <strong>${escapeHtml(preview.band.label)}</strong><br/>
            • Giai đoạn: <strong>${escapeHtml(preview.stage)}</strong><br/>
            • Thời lượng đề xuất: <strong>${escapeHtml(preview.weekdayTime)}</strong> (ngày thường) | <strong>${escapeHtml(preview.weekendTime)}</strong> (cuối tuần)<br/>
            • ${preview.screenAllowed ? `Bài học ưu tiên đầu tiên: <strong>${escapeHtml(previewLessons[0] ? previewLessons[0].title : "")}</strong>` : "<strong>Chế độ Không màn hình</strong> (gợi ý hoạt động tương tác cho Bố/Mẹ)"}
          </div>
        </div>

        <label class="form-label">5. Sở thích của bé (Chọn nhiều để lồng ghép ví dụ hứng thú)</label>
        <div class="chip-row">
          ${AppData.interestCatalog
            .map((item) => {
              const sel = (d.interests || []).includes(item.id);
              return `<button type="button" class="chip-select ${sel ? "selected" : ""}" onclick="App.toggleDraftArray('interests', '${item.id}')">${escapeHtml(item.label)}</button>`;
            })
            .join("")}
        </div>
        <label class="form-label" style="margin-top:4px; font-size:12.5px; color:var(--text-muted);">✨ Sở thích Khác (bé hoặc bố mẹ tự điền, cách nhau bằng dấu phẩy để app phân tích ưu tiên bài học):</label>
        <input type="text" id="profCustomInterestInput" value="${escapeHtml(d.customInterest || "")}" placeholder="Ví dụ: đọc Conan, lắp ráp Lego, khủng long, nấu ăn, bóng đá..." oninput="App.updateDraftText('customInterest', this.value)" onblur="App.refreshProfilePreview()" />
        ${
          preview.customInterestAnalysis && preview.customInterestAnalysis.insightNote
            ? `<div class="quiz-feedback best" style="margin-top:-2px; margin-bottom:10px;">🧠 <strong>Phân tích sở thích riêng:</strong> ${escapeHtml(preview.customInterestAnalysis.insightNote)}</div>`
            : ""
        }
        ${
          state.geminiApiKey && (d.customInterest || "").trim()
            ? `<button type="button" class="btn btn-outline btn-sm" style="margin-bottom:10px;" onclick="App.analyzeDraftInterestWithAI()">🤖 Phân tích sâu sở thích bằng Gemini 4 Hydrogen</button>`
            : ""
        }

        <label class="form-label">6. Khí chất giao tiếp (Giúp điều chỉnh cách dẫn dắt)</label>
        <select onchange="App.updateDraftField('temperament', this.value)">
          ${AppData.temperamentOptions
            .map((t) => `<option value="${t.id}" ${d.temperament === t.id ? "selected" : ""}>${escapeHtml(t.label)}</option>`)
            .join("")}
        </select>

        <label class="form-label">7. Kênh tiếp thu mạnh nhất</label>
        <select onchange="App.updateDraftField('learningStyle', this.value)">
          ${AppData.learningStyleOptions
            .map((s) => `<option value="${s.id}" ${d.learningStyle === s.id ? "selected" : ""}>${escapeHtml(s.label)}</option>`)
            .join("")}
        </select>

        <label class="form-label">8. Phản ứng của bé khi gặp xung đột / bị trêu / thất bại</label>
        <select onchange="App.updateDraftField('conflictStyle', this.value)">
          ${(AppData.conflictStyleOptions || [])
            .map((c) => `<option value="${c.id}" ${(d.conflictStyle || "negotiate") === c.id ? "selected" : ""}>${escapeHtml(c.label)}</option>`)
            .join("")}
        </select>

        <label class="form-label">9. Động lực giúp bé hào hứng học nhất</label>
        <select onchange="App.updateDraftField('motivation', this.value)">
          ${(AppData.motivationOptions || [])
            .map((m) => `<option value="${m.id}" ${(d.motivation || "detective_challenge") === m.id ? "selected" : ""}>${escapeHtml(m.label)}</option>`)
            .join("")}
        </select>

        <label class="form-label">10. Vị trí trong gia đình (Giúp chọn tình huống gần gũi)</label>
        <select onchange="App.updateDraftField('familyRole', this.value)">
          ${(AppData.familyRoleOptions || [])
            .map((f) => `<option value="${f.id}" ${(d.familyRole || "oldest") === f.id ? "selected" : ""}>${escapeHtml(f.label)}</option>`)
            .join("")}
        </select>

        <label class="form-label">11. Đặc tính tâm lý cần bồi dưỡng ưu tiên (Chọn nhiều)</label>
        <div class="chip-row">
          ${AppData.traitFocusCatalog
            .map((tr) => {
              const sel = (d.traits || []).includes(tr.id);
              return `<button type="button" class="chip-select ${sel ? "trait-selected" : ""}" onclick="App.toggleDraftArray('traits', '${tr.id}')">${escapeHtml(tr.label)}</button>`;
            })
            .join("")}
        </div>

        <label class="form-label">12. Thách thức thực tế gần đây nhất (Cập nhật mỗi 2 tuần để AI tạo bài trúng tâm lý)</label>
        <input type="text" value="${escapeHtml(d.recentChallenge || "")}" placeholder="VD: Hay cãi lại khi nhắc giờ học, ngại giơ tay phát biểu, hay so sánh đồ chơi..." oninput="App.updateDraftText('recentChallenge', this.value)" />

        <label class="form-label">13. Ghi chú riêng của Bố/Mẹ (Định hướng, giá trị gia đình)</label>
        <textarea rows="2" placeholder="Ví dụ: Bé thích hỏi về lịch sử, cần rèn thêm kiên nhẫn lắng nghe..." oninput="App.updateDraftText('note', this.value)">${escapeHtml(d.note || "")}</textarea>

        <div class="btn-row">
          <button class="btn btn-outline" onclick="App.cancelProfileEdit()">Hủy</button>
          <button class="btn btn-emerald" onclick="App.saveProfileForm()">💾 Lưu hồ sơ &amp; Xếp chương trình</button>
        </div>
      </div>
    `;
  }

  function renderParentProfiles() {
    if (editingProfileId !== null && draftProfile) {
      return renderProfileForm();
    }

    const profiles = getEnrichedProfiles();
    const activeProfile = getProfile();

    return `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <span class="tag tag-blue">👶 Quản lý Tài khoản các Bé</span>
            <h2>Hồ sơ Gia đình (${profiles.length} bé)</h2>
          </div>
          <button class="btn btn-primary btn-sm" onclick="App.startCreateProfile()">➕ Tạo tài khoản bé</button>
        </div>
        <p class="muted">Mỗi bé có hồ sơ tuổi, ngày sinh, sở thích, đặc tính và lộ trình sắp xếp riêng biệt.</p>

        ${profiles
          .map((p) => {
            const pState = getPState(p.id);
            const lessonsCount = getAvailableLessons(p, pState).length;
            return `
              <div class="quiz-q" style="${p.id === state.activeProfileId ? "border-color:var(--primary); background:#f8fbff;" : ""}">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                  <div>
                    <div style="font-weight:800; font-size:15px;">${escapeHtml(p.displayName)}</div>
                    <div class="muted" style="font-size:12px;">${escapeHtml(p.genderLabel)} • ${p.pin ? `🔐 Mật khẩu: <strong>${escapeHtml(p.pin)}</strong>` : "🔓 Không khóa"} • Sinh: ${escapeHtml(p.dob || "Chưa nhập")}</div>
                    <div class="muted" style="font-size:12px;">${escapeHtml(p.stage)}</div>
                  </div>
                  <span class="tag tag-green" style="white-space:nowrap; flex-shrink:0;">${p.screenAllowed ? `${lessonsCount} bài` : "Không màn hình"}</span>
                </div>
                <div style="font-size:12.5px; margin:8px 0;">
                  ⏱️ <strong>${escapeHtml(p.weekdayTime)}</strong> (ngày thường) • <strong>${escapeHtml(p.weekendTime)}</strong> (cuối tuần)
                </div>
                ${
                  p.interestLabels.length
                    ? `<div class="chip-row" style="margin-bottom:6px;">${p.interestLabels
                        .map((lbl) => `<span class="tag tag-amber">${escapeHtml(lbl)}</span>`)
                        .join("")}</div>`
                    : ""
                }
                ${
                  p.traitObjects.length
                    ? `<div class="chip-row" style="margin-bottom:8px;">${p.traitObjects
                        .map((tr) => `<span class="tag tag-violet">${escapeHtml(tr.label)}</span>`)
                        .join("")}</div>`
                    : ""
                }
                ${
                  p.aiPersonalityProfile
                    ? `<div class="tier-box tier-now" style="margin-bottom:8px;">
                        <div class="tier-title">🧠 Chân dung Cá tính (AI Phân tích):</div>
                        <p style="font-size:12.5px; margin-bottom:4px;"><strong>${escapeHtml(p.aiPersonalityProfile.headline)}</strong></p>
                        <p style="font-size:12px; margin-bottom:4px;">• <strong>Điểm mạnh:</strong> ${escapeHtml((p.aiPersonalityProfile.strengths || []).join("; "))}</p>
                        <p style="font-size:12px; margin-bottom:4px;">• <strong>Cần nâng đỡ:</strong> ${escapeHtml((p.aiPersonalityProfile.watchouts || []).join("; "))}</p>
                        <p style="font-size:12px; margin-bottom:4px;">• <strong>Cách dẫn dắt:</strong> ${escapeHtml(p.aiPersonalityProfile.teachingTone || "")}</p>
                        <p style="font-size:12px; margin-bottom:0;">• <strong>5 chủ đề gợi ý:</strong> ${escapeHtml((p.aiPersonalityProfile.nextTopics || []).join(" • "))}</p>
                      </div>`
                    : ""
                }
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <button class="btn btn-outline btn-sm" onclick="App.selectProfile('${p.id}')">${p.id === state.activeProfileId ? "✅ Đang chọn" : "👉 Chọn học"}</button>
                  <button class="btn btn-outline btn-sm" onclick="App.startEditProfile('${p.id}')">✏️ Sửa hồ sơ</button>
                  <button class="btn btn-primary btn-sm" ${aiBusyPersonalityId === p.id ? "disabled" : ""} onclick="App.analyzeProfilePersonality('${p.id}')">
                    ${aiBusyPersonalityId === p.id ? "⏳ Đang phân tích..." : "🧠 AI Phân tích Cá tính"}
                  </button>
                  ${
                    profiles.length > 1
                      ? `<button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.deleteProfile('${p.id}')">🗑️ Xóa</button>`
                      : ""
                  }
                </div>
              </div>
            `;
          })
          .join("")}
      </div>

      <div class="card">
        <span class="tag tag-amber">⏱️ Bảng Thời lượng Khoa học (0 – 18 tuổi)</span>
        <h2>Khuyến nghị Ngày thường vs Cuối tuần</h2>
        <p class="muted">Dựa trên sức bền tập trung và khuyến cáo màn hình nhi khoa (hàng tô xanh là nhóm tuổi của bé đang chọn):</p>
        <table class="duration-table">
          <thead>
            <tr>
              <th>Độ tuổi</th>
              <th>Ngày thường</th>
              <th>Cuối tuần</th>
            </tr>
          </thead>
          <tbody>
            ${AppData.ageBands
              .map(
                (b) => `
                <tr class="${activeProfile.band.id === b.id ? "active-band" : ""}">
                  <td>${escapeHtml(b.label)}</td>
                  <td>${escapeHtml(b.weekdayTime)}</td>
                  <td>${escapeHtml(b.weekendTime)}</td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>

      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div>
            <span class="tag tag-rose">🎁 Quà Đổi Điểm Gia Đình</span>
            <h2>Tự chọn Phần Quà &amp; Mức Điểm</h2>
          </div>
          <button class="btn btn-outline btn-sm" onclick="App.resetDefaultRewards()">🔄 Quà mặc định</button>
        </div>
        <p class="muted">Bố/Mẹ tự thêm, sửa hoặc xóa các phần quà phù hợp với gia đình. Danh sách này sẽ hiện ngay trong tab <strong>🎁 Đổi Quà</strong> của các bé.</p>

        ${getActiveRewards()
          .map(
            (rw) => `
            <div class="reward-item" style="${editingRewardId === rw.id ? "border-color:var(--primary); background:var(--primary-soft);" : ""}">
              <div style="display:flex; gap:10px; align-items:center;">
                <span style="font-size:22px;">${escapeHtml(rw.icon || "🎁")}</span>
                <div>
                  <div style="font-weight:700; font-size:13.5px;">${escapeHtml(rw.title)}</div>
                  <div class="muted" style="font-size:12px;">Cần <strong>${rw.cost} điểm</strong></div>
                </div>
              </div>
              <div style="display:flex; gap:6px;">
                <button class="btn btn-outline btn-sm" onclick="App.startEditReward('${rw.id}')">✏️</button>
                <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.deleteReward('${rw.id}')">🗑️</button>
              </div>
            </div>`
          )
          .join("")}

        <div class="theory-box" style="margin-top:12px; border-left-color:var(--emerald); background:#f8fafc;">
          <div style="font-weight:800; font-size:13px; margin-bottom:8px;">
            ${editingRewardId ? "✏️ Đang sửa phần quà" : "➕ Thêm phần quà mới theo ý Bố/Mẹ"}
          </div>
          <div class="chip-row" style="margin-bottom:8px;">
            ${REWARD_ICONS.map(
              (ic) =>
                `<button type="button" class="avatar-pick ${draftRewardIcon === ic ? "selected" : ""}" style="width:34px;height:34px;font-size:17px;" onclick="App.pickRewardIcon('${ic}')">${ic}</button>`
            ).join("")}
          </div>
          <input type="text" id="rewardTitleInput" placeholder="Tên phần quà (VD: Đi ăn kem, Mua 1 cuốn truyện, Chọn phim cuối tuần...)" />
          <div style="display:flex; gap:8px; align-items:center;">
            <input type="number" id="rewardCostInput" min="10" step="10" placeholder="Số điểm (VD: 80)" style="margin-bottom:0; max-width:160px;" />
            <button class="btn btn-emerald btn-sm" onclick="App.saveCustomReward()">${editingRewardId ? "💾 Lưu sửa" : "➕ Thêm quà"}</button>
            ${editingRewardId ? `<button class="btn btn-outline btn-sm" onclick="App.cancelEditReward()">Hủy</button>` : ""}
          </div>
        </div>
      </div>

      <div class="card">
        <span class="tag tag-violet">🔐 Bảo mật Góc Phụ Huynh</span>
        <h2>Đổi Mã PIN Phụ Huynh (4 chữ số)</h2>
        <p class="muted">Mã PIN giúp bé không tự vào chỉnh sửa hồ sơ, reset điểm hoặc mở khóa sớm bài học ngày mai.</p>
        <div style="display:flex; gap:8px; align-items:center;">
          <input type="password" id="newPinInput" maxlength="4" inputmode="numeric" placeholder="Nhập 4 số PIN mới (VD: 2580)" style="margin-bottom:0;" />
          <button class="btn btn-primary btn-sm" onclick="App.changeParentPin()">Đổi PIN</button>
        </div>
      </div>

      <div class="card">
        <span class="tag tag-green">💾 Sao lưu &amp; Chuyển dữ liệu giữa Điện thoại / Máy tính</span>
        <h2>Xuất &amp; Nhập Tiến trình Học (.json)</h2>
        <p class="muted">Dùng khi bạn muốn lưu dự phòng hoặc chuyển toàn bộ hồ sơ, điểm số, bài học AI và câu hỏi mở giữa điện thoại của con và máy tính của Bố/Mẹ (không chứa API Key bí mật).</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-emerald btn-sm" onclick="App.exportBackupJson()">📥 Xuất file sao lưu (.json)</button>
          <label class="btn btn-outline btn-sm" style="cursor:pointer; margin:0;">
            📤 Nhập file sao lưu
            <input type="file" accept="application/json,.json" style="display:none;" onchange="App.importBackupJson(event)" />
          </label>
        </div>
      </div>
    `;
  }

  function renderParentAdvisor() {
    const profile = getProfile();
    const pState = getPState();
    const evalRes = state.lastEvaluation;
    const hasKey = Boolean((state.geminiApiKey || "").trim());
    const activeModel = state.geminiModel || "gemini-4-hydrogen";
    const presetModels = ["gemini-4-hydrogen", "gemini-2.5-pro", "gemini-2.5-flash"];
    const modelChoices = Array.from(new Set([activeModel, ...presetModels, ...(state.detectedModels || [])]));
    const aiLessons = pState.aiLessons || [];

    return `
      <div class="card">
        <div class="ai-status-box">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
            <span class="tag ${hasKey ? "tag-green" : "tag-amber"}">
              ${hasKey ? "🟢 Đã kết nối AI thật" : "⚪ Đang dùng Chế độ Offline"}
            </span>
            <span style="font-size:11.5px; font-weight:700; color:#5b21b6;">Model: ${escapeHtml(activeModel)}</span>
          </div>
          <p class="muted" style="font-size:12.5px; margin-bottom:8px;">
            ${
              hasKey
                ? `App gọi trực tiếp <strong>${escapeHtml(activeModel)}</strong> để phân tích chủ đề và soạn bài học 5 bước. Nếu key của bạn chưa mở quyền model này, bấm <strong>🔄 Dò model trên Key</strong> để tự chọn model khả dụng.`
                : "Nhập Gemini API Key (từ Google AI Studio) để app gọi AI thật. Key chỉ lưu trên trình duyệt máy này."
            }
          </p>
          <input type="password" id="geminiKeyInput" value="${escapeHtml(state.geminiApiKey || "")}" placeholder="Dán Gemini API Key của bạn (AIza...)" style="margin-bottom:8px;" />
          <select id="geminiModelSelect" onchange="App.setGeminiModel(this.value)" style="margin-bottom:8px; font-size:13px;">
            ${modelChoices
              .map(
                (m) =>
                  `<option value="${escapeHtml(m)}" ${m === activeModel ? "selected" : ""}>${escapeHtml(m)}${m === "gemini-4-hydrogen" ? " (Thinking: High)" : ""}</option>`
              )
              .join("")}
          </select>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" onclick="App.saveGeminiKey()">💾 Lưu API Key</button>
            ${
              hasKey
                ? `<button class="btn btn-outline btn-sm" onclick="App.testGeminiKey()">🧪 Kiểm tra kết nối</button>
                   <button class="btn btn-outline btn-sm" onclick="App.detectGeminiModels()">🔄 Dò model trên Key</button>
                   <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.clearGeminiKey()">🗑️ Xóa Key</button>`
                : ""
            }
          </div>
          ${aiStatusNote ? `<div class="muted" style="font-size:12px; margin-top:8px; word-break:break-word;">${escapeHtml(aiStatusNote)}</div>` : ""}
        </div>

        <span class="tag tag-violet">🧭 Cố vấn Sư phạm &amp; Thời điểm Nội dung</span>
        <h2>Đưa Chủ đề Mới cho ${escapeHtml(profile.displayName)}</h2>
        <p class="muted">Bạn nhập ý tưởng muốn dạy con — hệ thống sẽ phân tích theo đúng độ tuổi <strong>${escapeHtml(profile.ageInfo.displayAge)}</strong> xem phần nào <strong>nên dạy ngay</strong>, phần nào <strong>cần kèm điều kiện</strong>, và phần nào <strong>nên để sau</strong>.</p>

        <div class="chip-row">
          <button class="chip-btn" onclick="App.fillTopicSample('Đồng tiền: cách sử dụng, lý do dùng tiền, cách quản lý tiền, lợi ích và nguy cơ của bé khi dùng tiền')">💰 Chủ đề Đồng tiền</button>
          <button class="chip-btn" onclick="App.fillTopicSample('Cách sử dụng mạng xã hội, YouTube và game an toàn')">📱 Mạng xã hội &amp; Game</button>
          <button class="chip-btn" onclick="App.fillTopicSample('Hiểu về luật lệ, công bằng và kỹ năng tranh biện')">⚖️ Luật lệ &amp; Tranh biện</button>
        </div>

        <textarea id="topicProposalInput" rows="3" placeholder="Ví dụ: Dạy con về đồng tiền, cách quản lý tiền, lợi ích và nguy cơ...">${escapeHtml(state.lastTopicInput)}</textarea>
        <button class="btn btn-primary" ${aiBusyEval ? "disabled" : ""} onclick="App.evaluateTopicInput()">
          ${aiBusyEval ? '<span class="spinner-inline"></span> Đang hỏi Gemini 4 Hydrogen (High)...' : hasKey ? "🤖 Phân tích bằng Gemini 4 Hydrogen (High)" : "🔍 Phân tích Thời điểm Phù hợp (Offline)"}
        </button>
      </div>

      ${
        evalRes
          ? `
        <div class="card">
          <span class="tag tag-blue">${escapeHtml(evalRes.badge)}</span>
          <h2>${escapeHtml(evalRes.topicTitle)}</h2>
          <p>${escapeHtml(evalRes.summary)}</p>

          ${
            evalRes.now.length
              ? `<div class="tier-box tier-now">
                  <div class="tier-title">🟢 NÊN ĐƯA VÀO NGAY (Phù hợp ${escapeHtml(profile.ageInfo.displayAge)})</div>
                  <ul class="tier-list">${evalRes.now.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
                </div>`
              : ""
          }

          ${
            evalRes.caution.length
              ? `<div class="tier-box tier-caution">
                  <div class="tier-title">🟡 ĐƯA VÀO CÓ ĐIỀU KIỆN / LƯU Ý TÂM LÝ</div>
                  <ul class="tier-list">${evalRes.caution.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
                </div>`
              : ""
          }

          ${
            evalRes.later.length
              ? `<div class="tier-box tier-later">
                  <div class="tier-title">🟣 NÊN ĐỂ SAU (Tránh quá tải / lo âu sớm)</div>
                  <ul class="tier-list">${evalRes.later.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
                </div>`
              : ""
          }

          ${
            hasKey && profile.screenAllowed
              ? `<button class="btn btn-primary" style="margin-bottom:8px;" ${aiBusyLesson ? "disabled" : ""} onclick="App.generateLessonFromAdvisor()">
                  ${aiBusyLesson ? '<span class="spinner-inline"></span> Đang soạn bài học 5 bước bằng AI...' : "✨ Dùng Gemini 4 Hydrogen tạo 1 Bài học 5 bước cho chủ đề này"}
                </button>`
              : ""
          }

          ${
            evalRes.canInjectMoney
              ? `<button class="btn btn-emerald" onclick="App.injectMoneyLessons()">➕ Thêm ngay 3 bài 'Đồng tiền &amp; Nhân cách' vào Lộ trình của con</button>`
              : pState.moneySeriesAdded && evalRes.topicTitle.toLowerCase().includes("tiền")
              ? `<div class="quiz-feedback best">✅ Đã thêm 3 bài 'Đồng tiền &amp; Nhân cách' vào tab Lộ trình của bé!</div>`
              : `<button class="btn btn-outline" onclick="App.saveTopicForLater()">📌 Lưu phần 'Để sau' vào Kho Lộ trình Lớn hơn</button>`
          }
        </div>`
          : ""
      }

      ${
        aiLessons.length
          ? `<div class="card">
              <h3>🤖 Bài học do Gemini 4 Hydrogen đã tạo cho ${escapeHtml(profile.name)} (${aiLessons.length} bài)</h3>
              ${aiLessons
                .map(
                  (al) => `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:8px 0; border-bottom:1px solid var(--border);">
                    <div style="font-size:13px;"><strong>${escapeHtml(al.title)}</strong><br/><span class="muted" style="font-size:11.5px;">${escapeHtml(al.pillar)}</span></div>
                    <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.deleteAiLesson('${al.id}')">Xóa</button>
                  </div>`
                )
                .join("")}
            </div>`
          : ""
      }

      ${
        pState.savedFutureTopics.length
          ? `<div class="card">
              <h3>🗂️ Kho Ý tưởng đã lưu cho Tuổi Lớn hơn</h3>
              ${pState.savedFutureTopics.map((t) => `<p class="muted">• ${escapeHtml(t)}</p>`).join("")}
            </div>`
          : ""
      }
    `;
  }

  function render() {
    renderHeader();
    renderBottomNav();
    const main = document.getElementById("mainContent");
    const activeProfile = getProfile();
    if (state.mode === "child") {
      if (isChildLocked(activeProfile)) {
        main.innerHTML = renderChildPinLockScreen(activeProfile);
      } else if (state.childTab === "today") {
        main.innerHTML = renderChildToday();
      } else if (state.childTab === "roadmap") {
        main.innerHTML = renderChildRoadmap();
      } else {
        main.innerHTML = renderChildRewards();
      }
    } else if (!parentUnlocked) {
      main.innerHTML = renderPinLockScreen();
    } else {
      if (state.parentTab === "overview") main.innerHTML = renderParentOverview();
      else if (state.parentTab === "profiles") main.innerHTML = renderParentProfiles();
      else main.innerHTML = renderParentAdvisor();
    }
  }

  window.App = {
    setMode(m) {
      if (m === "child") {
        // Tự động khóa lại Góc Phụ Huynh khi chuyển về Góc Bé để bé không bấm quay lại được
        parentUnlocked = false;
        pinBuffer = "";
        pinError = false;
        editingProfileId = null;
        draftProfile = null;
      } else {
        pinBuffer = "";
        pinError = false;
      }
      state.mode = m;
      saveState();
      render();
      window.scrollTo({ top: 0 });
    },
    lockParentMode() {
      parentUnlocked = false;
      pinBuffer = "";
      pinError = false;
      editingProfileId = null;
      draftProfile = null;
      showToast("🔒 Đã khóa Góc Phụ Huynh!");
      render();
    },
    pressPinKey(digit) {
      if (pinBuffer.length >= 4) return;
      pinError = false;
      pinBuffer += digit;
      if (pinBuffer.length === 4) {
        if (pinBuffer === state.parentPin) {
          parentUnlocked = true;
          pinBuffer = "";
          pinError = false;
          showToast("🔓 Đã mở khóa Góc Phụ Huynh!");
        } else {
          pinError = true;
          render();
          setTimeout(() => {
            pinBuffer = "";
            pinError = false;
            if (state.mode === "parent" && !parentUnlocked) render();
          }, 700);
          return;
        }
      }
      render();
    },
    backspacePin() {
      pinBuffer = pinBuffer.slice(0, -1);
      pinError = false;
      render();
    },
    clearPin() {
      pinBuffer = "";
      pinError = false;
      render();
    },
    changeParentPin() {
      const el = document.getElementById("newPinInput");
      const val = (el ? el.value : "").trim();
      if (!/^\d{4}$/.test(val)) {
        showToast("Mã PIN phải gồm đúng 4 chữ số (0–9)!");
        return;
      }
      state.parentPin = val;
      saveState();
      if (el) el.value = "";
      showToast("🔐 Đã đổi Mã PIN Phụ Huynh thành công!");
      render();
    },
    setChildTab(tab) {
      state.childTab = tab;
      saveState();
      render();
      window.scrollTo({ top: 0 });
    },
    setParentTab(tab) {
      state.parentTab = tab;
      editingProfileId = null;
      draftProfile = null;
      saveState();
      render();
      window.scrollTo({ top: 0 });
    },
    pressChildPinKey(digit) {
      const profile = getProfile();
      if (!profile || childPinBuffer.length >= 4) return;
      childPinError = false;
      childPinBuffer += digit;
      if (childPinBuffer.length === 4) {
        if (childPinBuffer === profile.pin) {
          unlockedChildIds[profile.id] = true;
          childPinBuffer = "";
          childPinError = false;
          showToast(`🔓 Chào ${profile.name}! Chúc con học vui!`);
        } else {
          childPinError = true;
          render();
          setTimeout(() => {
            childPinBuffer = "";
            childPinError = false;
            if (state.mode === "child" && isChildLocked(getProfile())) render();
          }, 700);
          return;
        }
      }
      render();
    },
    backspaceChildPin() {
      childPinBuffer = childPinBuffer.slice(0, -1);
      childPinError = false;
      render();
    },
    clearChildPin() {
      childPinBuffer = "";
      childPinError = false;
      render();
    },
    lockChildAccount() {
      unlockedChildIds = {};
      childPinBuffer = "";
      childPinError = false;
      showToast("🔒 Đã khóa tài khoản của bé!");
      render();
    },
    selectProfile(id) {
      // Đổi bé khác trong Góc Bé sẽ khóa tài khoản vừa dùng để các bé không học nhầm của nhau
      if (state.activeProfileId !== id && state.mode === "child") {
        unlockedChildIds = {};
      }
      childPinBuffer = "";
      childPinError = false;
      state.activeProfileId = id;
      saveState();
      render();
    },
    startCreateProfile() {
      editingProfileId = "NEW";
      draftProfile = {
        id: "child_" + Date.now(),
        name: "",
        gender: "boy",
        pin: "",
        avatar: "🧒",
        dob: "2018-01-01",
        interests: ["detective"],
        customInterest: "",
        temperament: "balanced",
        learningStyle: "visual",
        conflictStyle: "negotiate",
        motivation: "detective_challenge",
        familyRole: "oldest",
        recentChallenge: "",
        traits: [],
        note: ""
      };
      render();
      window.scrollTo({ top: 0 });
    },
    startEditProfile(id) {
      const found = state.profiles.find((p) => p.id === id);
      if (!found) return;
      editingProfileId = id;
      draftProfile = {
        ...found,
        interests: [...(found.interests || [])],
        traits: [...(found.traits || [])]
      };
      render();
      window.scrollTo({ top: 0 });
    },
    cancelProfileEdit() {
      editingProfileId = null;
      draftProfile = null;
      render();
    },
    updateDraftField(field, val) {
      if (!draftProfile) return;
      draftProfile[field] = val;
      render();
    },
    updateDraftText(field, val) {
      if (!draftProfile) return;
      draftProfile[field] = val;
    },
    refreshProfilePreview() {
      if (!draftProfile) return;
      render();
    },
    toggleDraftArray(field, itemId) {
      if (!draftProfile) return;
      const arr = draftProfile[field] || [];
      if (arr.includes(itemId)) {
        draftProfile[field] = arr.filter((x) => x !== itemId);
      } else {
        draftProfile[field] = [...arr, itemId];
      }
      render();
    },
    saveProfileForm() {
      if (!draftProfile) return;
      const name = (draftProfile.name || "").trim();
      if (!name) {
        showToast("Vui lòng nhập tên hoặc biệt danh của bé!");
        return;
      }
      if (!draftProfile.dob) {
        showToast("Vui lòng chọn ngày tháng năm sinh của bé!");
        return;
      }
      const rawPin = (draftProfile.pin || "").trim();
      if (rawPin && !/^\d{4}$/.test(rawPin)) {
        showToast("Mật khẩu riêng của bé phải gồm đúng 4 chữ số (hoặc để trống)!");
        return;
      }
      draftProfile.pin = rawPin;
      draftProfile.name = name;

      if (editingProfileId === "NEW") {
        state.profiles.push({ ...draftProfile });
        state.byProfile[draftProfile.id] = defaultProfileState();
        state.activeProfileId = draftProfile.id;
        showToast(`🎉 Đã tạo hồ sơ cho ${name} và tự xếp lộ trình theo độ tuổi!`);
      } else {
        const idx = state.profiles.findIndex((p) => p.id === editingProfileId);
        if (idx >= 0) {
          state.profiles[idx] = { ...draftProfile };
        }
        // Reset bài hiện tại chưa học để nhận đúng bài ưu tiên mới nếu cần
        const pState = getPState(draftProfile.id);
        const updatedLessons = getAvailableLessons(Advisor.enrichProfile(draftProfile), pState);
        if (updatedLessons.length && !updatedLessons.some((l) => l.id === pState.currentLessonId)) {
          pState.currentLessonId = updatedLessons[0].id;
          pState.currentStep = 0;
        }
        showToast(`✅ Đã cập nhật hồ sơ & sắp xếp lại lộ trình cho ${name}!`);
      }

      editingProfileId = null;
      draftProfile = null;
      saveState();
      render();
      window.scrollTo({ top: 0 });
    },
    deleteProfile(id) {
      if (state.profiles.length <= 1) return;
      state.profiles = state.profiles.filter((p) => p.id !== id);
      delete state.byProfile[id];
      if (state.activeProfileId === id) {
        state.activeProfileId = state.profiles[0].id;
      }
      saveState();
      showToast("🗑️ Đã xóa hồ sơ bé.");
      render();
    },
    toggleDayType() {
      const autoType = getLiveDateTimeInfo().autoDayType;
      if (!state.dayTypeMode || state.dayTypeMode === "auto") {
        // Bấm lần 1: đổi tạm sang chế độ ngược với hôm nay (ví dụ ngày lễ giữa tuần)
        state.dayTypeMode = autoType === "weekday" ? "weekend" : "weekday";
        showToast(
          state.dayTypeMode === "weekend"
            ? "🌞 Đã chuyển tạm sang thời lượng Nghỉ lễ / Cuối tuần!"
            : "📅 Đã chuyển tạm sang thời lượng Ngày thường!"
        );
      } else {
        // Bấm lần 2: quay về Tự động theo lịch tuần
        state.dayTypeMode = "auto";
        showToast("🕒 Đã bật chế độ Tự động chọn thời lượng theo lịch tuần!");
      }
      saveState();
      render();
    },
    setStep(stepIdx) {
      const pState = getPState();
      pState.currentStep = stepIdx;
      saveState();
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    openLesson(lessonId) {
      const pState = getPState();
      pState.currentLessonId = lessonId;
      pState.currentStep = 0;
      state.childTab = "today";
      saveState();
      render();
      window.scrollTo({ top: 0 });
    },
    reviewLesson(lessonId) {
      this.openLesson(lessonId);
    },
    warnLockedLesson() {
      showToast("🔒 Mỗi ngày chỉ học 1 bài mới — hẹn con ngày mai mở khóa nhé!");
    },
    warnSubmitQuiz() {
      showToast("📩 Con hãy chọn đáp án và bấm 'Nộp bài trắc nghiệm' trước nhé!");
    },
    selectQuizOption(lessonId, qIdx, optIdx) {
      const pState = getPState();
      if (pState.quizSubmitted[lessonId]) return;
      pState.quizAnswers[`${lessonId}_q${qIdx}`] = optIdx;
      saveState();
      render();
    },
    submitQuiz(lessonId) {
      const pState = getPState();
      if (pState.quizSubmitted[lessonId]) return;
      const lesson = getAvailableLessons().find((l) => l.id === lessonId);
      const allAnswered = lesson.quiz.every((_, idx) => pState.quizAnswers[`${lessonId}_q${idx}`] !== undefined);
      if (!allAnswered) {
        showToast("Con hãy chọn đủ đáp án cho tất cả các câu trước khi nộp nhé!");
        return;
      }

      const earned = pState.lessonEarned[lessonId] || { curiosity: 0, empathy: 0, kindness: 0, attempts: 0, bestCount: 0 };
      let correctCount = 0;
      let earnedTotal = 0;

      lesson.quiz.forEach((qObj, qIdx) => {
        const chosenIdx = pState.quizAnswers[`${lessonId}_q${qIdx}`];
        const opt = qObj.options[chosenIdx];
        pState.quizAttempts += 1;
        earned.attempts += 1;
        if (opt && opt.best) {
          correctCount += 1;
          pState.quizBestCount += 1;
          earned.bestCount += 1;
          const pts = qObj.points || 15;
          const cat = qObj.category || "curiosity";
          pState.scores[cat] += pts;
          earned[cat] += pts;
          earnedTotal += pts;
        }
      });

      pState.lessonEarned[lessonId] = earned;
      pState.quizSubmitted[lessonId] = true;
      saveState();
      showToast(`Đã nộp bài! Con đúng ${correctCount}/${lesson.quiz.length} câu (+${earnedTotal} điểm)!`);
      render();
    },
    saveOpenAnswer(lessonId) {
      const val = document.getElementById("openAnswerInput").value.trim();
      const pState = getPState();
      pState.openAnswers[lessonId] = val;
      saveState();
      showToast("Đã lưu câu trả lời gửi Bố/Mẹ!");
    },
    completeLesson(lessonId) {
      const pState = getPState();
      if (!pState.completedLessons.includes(lessonId)) {
        pState.completedLessons.push(lessonId);
        pState.daysElapsed += 1;

        const earned = pState.lessonEarned[lessonId] || { curiosity: 0, empathy: 0, kindness: 0, attempts: 0, bestCount: 0 };
        pState.scores.curiosity += 5;
        pState.scores.empathy += 5;
        pState.scores.kindness += 10;
        earned.curiosity += 5;
        earned.empathy += 5;
        earned.kindness += 10;
        pState.lessonEarned[lessonId] = earned;

        pState.lastCompletedDate = getTodayStr();
        pState.lastCompletedLessonId = lessonId;
        pState.dailyUnlockOverride = false;
        pState.checkinDismissedForCycle = false;
      }

      const lessons = getAvailableLessons();
      const curIdx = lessons.findIndex((l) => l.id === lessonId);
      if (curIdx >= 0 && curIdx + 1 < lessons.length) {
        pState.currentLessonId = lessons[curIdx + 1].id;
        pState.currentStep = 0;
      }
      saveState();
      showToast("🎉 Hoàn thành bài hôm nay (+20 điểm)! Bài mới sẽ mở vào ngày mai.");
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    resetLesson(lessonId) {
      const pState = getPState();
      const lessons = getAvailableLessons();
      const lesson = lessons.find((l) => l.id === lessonId);
      if (!lesson) return;

      const earned = pState.lessonEarned[lessonId];
      if (earned) {
        pState.scores.curiosity = Math.max(0, pState.scores.curiosity - (earned.curiosity || 0));
        pState.scores.empathy = Math.max(0, pState.scores.empathy - (earned.empathy || 0));
        pState.scores.kindness = Math.max(0, pState.scores.kindness - (earned.kindness || 0));
        pState.quizAttempts = Math.max(0, pState.quizAttempts - (earned.attempts || 0));
        pState.quizBestCount = Math.max(0, pState.quizBestCount - (earned.bestCount || 0));
        delete pState.lessonEarned[lessonId];
      }

      if (pState.completedLessons.includes(lessonId)) {
        pState.completedLessons = pState.completedLessons.filter((id) => id !== lessonId);
        pState.daysElapsed = Math.max(1, pState.daysElapsed - 1);
      }

      delete pState.quizSubmitted[lessonId];
      lesson.quiz.forEach((_, idx) => {
        delete pState.quizAnswers[`${lessonId}_q${idx}`];
      });
      delete pState.openAnswers[lessonId];
      delete pState.parentRatings[lessonId];

      if (pState.lastCompletedLessonId === lessonId) {
        pState.lastCompletedDate = null;
        pState.lastCompletedLessonId = null;
        pState.dailyUnlockOverride = false;
      }

      pState.currentLessonId = lessonId;
      pState.currentStep = 0;
      saveState();
      showToast(`🔄 Đã reset bài "${lesson.dayLabel}" và hoàn lại điểm của bài này!`);
      render();
    },
    unlockTodayOverride() {
      const pState = getPState();
      pState.dailyUnlockOverride = true;
      saveState();
      showToast("🔓 Đã mở khóa sớm bài tiếp theo cho con!");
      render();
    },
    resetEntireProfile() {
      const profile = getProfile();
      const keepMoney = getPState().moneySeriesAdded;
      const fresh = defaultProfileState();
      fresh.moneySeriesAdded = keepMoney;
      state.byProfile[state.activeProfileId] = fresh;
      saveState();
      showToast(`🗑️ Đã đưa toàn bộ hồ sơ ${profile.name} về 0 điểm và Ngày 1!`);
      render();
    },
    redeemReward(rewardId) {
      const pState = getPState();
      const rw = getActiveRewards().find((r) => r.id === rewardId);
      if (!rw || getTotalPoints(pState) < rw.cost) return;
      pState.spentPoints = (pState.spentPoints || 0) + rw.cost;
      pState.redeemedRewards.unshift({
        title: rw.title,
        date: new Date().toLocaleDateString("vi-VN")
      });
      saveState();
      showToast("🎉 Đã đổi quà! Nhớ khoe với Bố/Mẹ nhé!");
      render();
    },
    pickRewardIcon(icon) {
      draftRewardIcon = icon;
      const tVal = (document.getElementById("rewardTitleInput") || {}).value || "";
      const cVal = (document.getElementById("rewardCostInput") || {}).value || "";
      render();
      const tEl = document.getElementById("rewardTitleInput");
      const cEl = document.getElementById("rewardCostInput");
      if (tEl) tEl.value = tVal;
      if (cEl) cEl.value = cVal;
    },
    startEditReward(rewardId) {
      const rw = getActiveRewards().find((r) => r.id === rewardId);
      if (!rw) return;
      editingRewardId = rewardId;
      draftRewardIcon = rw.icon || "🎁";
      render();
      const tEl = document.getElementById("rewardTitleInput");
      const cEl = document.getElementById("rewardCostInput");
      if (tEl) {
        tEl.value = rw.title;
        tEl.focus();
      }
      if (cEl) cEl.value = rw.cost;
    },
    cancelEditReward() {
      editingRewardId = null;
      draftRewardIcon = "🎁";
      render();
    },
    saveCustomReward() {
      const tEl = document.getElementById("rewardTitleInput");
      const cEl = document.getElementById("rewardCostInput");
      const title = (tEl ? tEl.value : "").trim();
      const cost = parseInt(cEl ? cEl.value : "", 10);
      if (!title) {
        showToast("Vui lòng nhập tên phần quà!");
        return;
      }
      if (!cost || cost < 5) {
        showToast("Vui lòng nhập số điểm hợp lệ (từ 5 điểm trở lên)!");
        return;
      }
      if (!Array.isArray(state.customRewards) || !state.customRewards.length) {
        state.customRewards = AppData.rewards.map((r) => ({ ...r }));
      }
      if (editingRewardId) {
        const idx = state.customRewards.findIndex((r) => r.id === editingRewardId);
        if (idx >= 0) {
          state.customRewards[idx] = { id: editingRewardId, title, cost, icon: draftRewardIcon || "🎁" };
        }
        showToast("✅ Đã cập nhật phần quà!");
      } else {
        state.customRewards.push({
          id: "rw_" + Date.now(),
          title,
          cost,
          icon: draftRewardIcon || "🎁"
        });
        showToast("🎁 Đã thêm phần quà mới cho các bé!");
      }
      editingRewardId = null;
      draftRewardIcon = "🎁";
      saveState();
      render();
    },
    deleteReward(rewardId) {
      if (!Array.isArray(state.customRewards) || !state.customRewards.length) {
        state.customRewards = AppData.rewards.map((r) => ({ ...r }));
      }
      if (state.customRewards.length <= 1) {
        showToast("Cần giữ lại ít nhất 1 phần quà trong danh sách!");
        return;
      }
      state.customRewards = state.customRewards.filter((r) => r.id !== rewardId);
      if (editingRewardId === rewardId) editingRewardId = null;
      saveState();
      showToast("🗑️ Đã xóa phần quà khỏi danh sách.");
      render();
    },
    resetDefaultRewards() {
      state.customRewards = AppData.rewards.map((r) => ({ ...r }));
      editingRewardId = null;
      draftRewardIcon = "🎁";
      saveState();
      showToast("🔄 Đã khôi phục 4 phần quà mặc định!");
      render();
    },
    simulateTwoWeeks() {
      const pState = getPState();
      pState.daysElapsed = 14;
      pState.checkinDismissedForCycle = false;
      saveState();
      showToast("Đã chuyển sang mốc kiểm tra 14 ngày (2 tuần)!");
      render();
    },
    submitCheckinAction(action) {
      const pState = getPState();
      if (action === "visual") {
        pState.adaptiveSetting = "visual";
        showToast("Đã chỉnh tuần tới: Giảm chữ, tăng hình ảnh trực quan!");
      } else if (action === "challenge") {
        pState.adaptiveSetting = "challenge";
        showToast("Đã chỉnh tuần tới: Tăng câu hỏi phản biện sâu!");
      } else {
        pState.adaptiveSetting = "normal";
        showToast("Đã xác nhận giữ nguyên nhịp độ hiện tại!");
      }
      pState.checkinDismissedForCycle = true;
      saveState();
      render();
    },
    saveCheckinNote() {
      const el = document.getElementById("checkinNoteInput");
      const pState = getPState();
      if (el && el.value.trim()) {
        pState.checkinFeedbackHistory.push(el.value.trim());
      }
      pState.checkinDismissedForCycle = true;
      saveState();
      showToast("Đã lưu ghi chú đánh giá định kỳ 2 tuần!");
      render();
    },
    goToAdvisor() {
      state.parentTab = "advisor";
      saveState();
      render();
      window.scrollTo({ top: 0 });
    },
    fillTopicSample(text) {
      state.lastTopicInput = text;
      const el = document.getElementById("topicProposalInput");
      if (el) el.value = text;
      this.evaluateTopicInput();
    },
    saveGeminiKey() {
      const el = document.getElementById("geminiKeyInput");
      const val = (el ? el.value : "").trim();
      if (!val) {
        showToast("Vui lòng dán Gemini API Key trước khi lưu!");
        return;
      }
      state.geminiApiKey = val;
      aiStatusNote = "Đã lưu API Key cục bộ trên trình duyệt máy này.";
      saveState();
      showToast("🔑 Đã lưu Gemini API Key!");
      render();
    },
    clearGeminiKey() {
      state.geminiApiKey = "";
      aiStatusNote = "Đã xóa API Key — chuyển về chế độ Offline.";
      saveState();
      showToast("🗑️ Đã xóa Gemini API Key.");
      render();
    },
    setGeminiModel(modelId) {
      state.geminiModel = modelId || "gemini-4-hydrogen";
      saveState();
      render();
    },
    async detectGeminiModels() {
      const el = document.getElementById("geminiKeyInput");
      const key = ((el ? el.value : "") || state.geminiApiKey || "").trim();
      if (!key) {
        showToast("Chưa có Gemini API Key!");
        return;
      }
      state.geminiApiKey = key;
      aiStatusNote = "⏳ Đang kiểm tra danh sách model khả dụng trên Key của bạn...";
      render();
      try {
        const models = await Advisor.listAvailableGeminiModels(key);
        state.detectedModels = models;
        if (models.length && !models.includes(state.geminiModel)) {
          const preferred =
            models.find((m) => m.includes("hydrogen")) ||
            models.find((m) => m === "gemini-2.5-pro") ||
            models.find((m) => m === "gemini-2.5-flash") ||
            models[0];
          state.geminiModel = preferred;
          aiStatusNote = `✅ Tìm thấy ${models.length} model khả dụng! Đã tự chọn: ${preferred}. Hãy bấm "🧪 Kiểm tra kết nối".`;
        } else if (models.length) {
          aiStatusNote = `✅ Tìm thấy ${models.length} model khả dụng trên Key (có sẵn ${state.geminiModel}).`;
        } else {
          aiStatusNote = "⚠️ Không tìm thấy model Gemini nào hỗ trợ generateContent trên Key này.";
        }
        saveState();
      } catch (err) {
        aiStatusNote = `❌ Lỗi dò model: ${err.message}`;
      }
      render();
    },
    async testGeminiKey() {
      const el = document.getElementById("geminiKeyInput");
      const key = ((el ? el.value : "") || state.geminiApiKey || "").trim();
      if (!key) {
        showToast("Chưa có Gemini API Key!");
        return;
      }
      state.geminiApiKey = key;
      saveState();
      const model = state.geminiModel || "gemini-4-hydrogen";
      aiStatusNote = `⏳ Đang kiểm tra kết nối tới ${model}...`;
      render();
      try {
        const reply = await Advisor.testGeminiConnection(key, model);
        aiStatusNote = `✅ Kết nối thành công (${model}): ${reply}`;
        showToast(`🤖 Kết nối ${model} thành công!`);
      } catch (err) {
        aiStatusNote = `❌ Lỗi kết nối: ${err.message}`;
        // Nếu lỗi do model không tồn tại trên Key (404 / not found), tự động dò danh sách model khả dụng
        if (/not found|404|not supported/i.test(err.message)) {
          try {
            const models = await Advisor.listAvailableGeminiModels(key);
            state.detectedModels = models;
            if (models.length) {
              const fallback =
                models.find((m) => m.includes("hydrogen")) ||
                models.find((m) => m === "gemini-2.5-pro") ||
                models.find((m) => m === "gemini-2.5-flash") ||
                models[0];
              state.geminiModel = fallback;
              saveState();
              aiStatusNote = `⚠️ Key của bạn chưa hỗ trợ ${model}. Hệ thống đã tự dò và đổi sang "${fallback}" (tìm thấy ${models.length} model). Hãy bấm "🧪 Kiểm tra kết nối" lại ngay!`;
            }
          } catch (e2) {}
        }
        showToast("❌ Lỗi API: " + err.message);
      }
      render();
    },
    async analyzeDraftInterestWithAI() {
      if (!draftProfile || !state.geminiApiKey) return;
      showToast("🤖 Đang nhờ Gemini AI phân tích sở thích...");
      try {
        const preview = Advisor.enrichProfile(draftProfile);
        const note = await Advisor.analyzeCustomInterestWithAI(state.geminiApiKey, preview, state.geminiModel);
        draftProfile.note = draftProfile.note ? `${draftProfile.note}\n[AI]: ${note}` : `[AI]: ${note}`;
        showToast("✨ Đã phân tích và thêm gợi ý vào Ghi chú!");
        render();
      } catch (err) {
        showToast("Lỗi AI: " + err.message);
      }
    },
    async evaluateTopicInput() {
      const el = document.getElementById("topicProposalInput");
      const val = el ? el.value : state.lastTopicInput;
      state.lastTopicInput = val;

      if ((state.geminiApiKey || "").trim()) {
        aiBusyEval = true;
        render();
        try {
          state.lastEvaluation = await Advisor.evaluateTopicWithAI(state.geminiApiKey, val, getProfile(), getPState(), state.geminiModel);
          aiStatusNote = `✅ Đã phân tích bằng ${state.geminiModel || "gemini-4-hydrogen"}.`;
          showToast("🤖 Đã phân tích chủ đề bằng AI thật!");
        } catch (err) {
          aiStatusNote = `⚠️ Lỗi AI (${err.message}) — đã tự động dùng bản phân tích Offline.`;
          state.lastEvaluation = Advisor.evaluateTopic(val, getProfile(), getPState());
          showToast("Lỗi gọi Gemini API — chuyển sang chế độ Offline.");
        } finally {
          aiBusyEval = false;
          saveState();
          render();
        }
        return;
      }

      state.lastEvaluation = Advisor.evaluateTopic(val, getProfile(), getPState());
      saveState();
      render();
    },
    async analyzeProfilePersonality(profileId) {
      if (!state.geminiApiKey) {
        showToast("🔑 Hãy dán Gemini API Key trong tab Cố Vấn trước để AI phân tích cá tính nhé!");
        state.parentTab = "advisor";
        render();
        return;
      }
      const idx = state.profiles.findIndex((p) => p.id === profileId);
      if (idx < 0) return;
      const enriched = Advisor.enrichProfile(state.profiles[idx]);
      const pState = getPState(profileId);

      aiBusyPersonalityId = profileId;
      render();
      try {
        const analysis = await Advisor.analyzeChildPersonalityWithAI(
          state.geminiApiKey,
          enriched,
          pState,
          state.geminiModel
        );
        state.profiles[idx].aiPersonalityProfile = analysis;
        saveState();
        showToast(`🧠 Đã hoàn thành Chân dung Cá tính cho ${enriched.name}!`);
      } catch (err) {
        showToast("❌ Lỗi AI phân tích cá tính: " + err.message);
      } finally {
        aiBusyPersonalityId = null;
        render();
      }
    },
    async generateDailyBankLesson() {
      if (!state.geminiApiKey) {
        showToast("🔑 Hãy dán Gemini API Key trong tab Cố Vấn trước nhé!");
        state.parentTab = "advisor";
        render();
        return;
      }
      if (aiBusyDaily) return;

      const profile = getProfile();
      const pState = getPState(profile.id);
      const allExisting = [
        ...getAllBaseLessons(),
        ...AppData.moneySeriesLessons,
        ...(state.sharedLessonBank || []),
        ...(pState.aiLessons || [])
      ];

      aiBusyDaily = true;
      render();
      try {
        const newLesson = await Advisor.generateUniqueDailyLessonWithAI(
          state.geminiApiKey,
          profile,
          pState,
          allExisting,
          state.geminiModel
        );
        state.sharedLessonBank = state.sharedLessonBank || [];
        const existingKeys = new Set(allExisting.map((l) => l.topicKey || Advisor.normalizeTopicKey(l.title)));
        if (existingKeys.has(newLesson.topicKey)) {
          newLesson.topicKey = `${newLesson.topicKey}-${Date.now().toString().slice(-4)}`;
        }
        state.sharedLessonBank.unshift(newLesson);
        pState.currentLessonId = newLesson.id;
        pState.currentStep = 0;
        saveState();
        showToast(`✨ Đã tạo bài mới "${newLesson.title}" & lưu vào Kho Database chung!`);
      } catch (err) {
        showToast("❌ Lỗi tạo bài hàng ngày: " + err.message);
      } finally {
        aiBusyDaily = false;
        render();
      }
    },
    deleteBankLesson(lessonId) {
      state.sharedLessonBank = (state.sharedLessonBank || []).filter((l) => l.id !== lessonId);
      Object.keys(state.byProfile || {}).forEach((pid) => {
        if (state.byProfile[pid].currentLessonId === lessonId) {
          state.byProfile[pid].currentLessonId = null;
          state.byProfile[pid].currentStep = 0;
        }
      });
      saveState();
      showToast("🗑️ Đã xóa bài khỏi Kho Database chung.");
      render();
    },
    async generateLessonFromAdvisor() {
      if (!state.geminiApiKey || aiBusyLesson) return;
      const profile = getProfile();
      const pState = getPState();
      const topic = state.lastTopicInput || (state.lastEvaluation && state.lastEvaluation.topicTitle) || "";
      if (!topic.trim()) return;

      aiBusyLesson = true;
      render();
      try {
        const newLesson = await Advisor.generateLessonWithAI(state.geminiApiKey, topic, profile, pState, state.geminiModel);
        newLesson.topicKey = Advisor.normalizeTopicKey(newLesson.title || topic);
        newLesson.isSharedBank = true;
        state.sharedLessonBank = state.sharedLessonBank || [];
        state.sharedLessonBank.unshift(newLesson);
        pState.currentLessonId = newLesson.id;
        pState.currentStep = 0;
        saveState();
        showToast(`✨ Đã tạo bài "${newLesson.title}" vào Kho Database chung & Lộ trình của ${profile.name}!`);
      } catch (err) {
        showToast("❌ Không tạo được bài học AI: " + err.message);
      } finally {
        aiBusyLesson = false;
        render();
      }
    },
    deleteAiLesson(lessonId) {
      const pState = getPState();
      pState.aiLessons = (pState.aiLessons || []).filter((l) => l.id !== lessonId);
      if (pState.currentLessonId === lessonId) {
        pState.currentLessonId = null;
        pState.currentStep = 0;
      }
      saveState();
      showToast("🗑️ Đã xóa bài học AI.");
      render();
    },
    injectMoneyLessons() {
      const pState = getPState();
      pState.moneySeriesAdded = true;
      state.lastEvaluation = Advisor.evaluateTopic(state.lastTopicInput, getProfile(), pState);
      saveState();
      showToast("🎉 Đã thêm 3 bài 'Đồng tiền & Nhân cách' vào Lộ trình của Bé!");
      render();
    },
    saveTopicForLater() {
      const pState = getPState();
      if (state.lastTopicInput && !pState.savedFutureTopics.includes(state.lastTopicInput)) {
        pState.savedFutureTopics.push(state.lastTopicInput);
      }
      saveState();
      showToast("📌 Đã lưu chủ đề vào Kho Lộ trình Tuổi lớn hơn!");
      render();
    },
    rateOpenQuestion(lessonId, stars) {
      const pState = getPState();
      pState.parentRatings[lessonId] = stars;
      saveState();
      showToast(`Đã chấm ${stars} sao cho câu trả lời của con!`);
      render();
    },
    exportBackupJson() {
      // Xuất sao lưu sạch (không xuất API Key để đảm bảo an toàn khi gửi file qua Zalo/Drive)
      const safeClone = JSON.parse(JSON.stringify(state));
      safeClone.geminiApiKey = "";
      const blob = new Blob([JSON.stringify(safeClone, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `la-ban-truong-thanh-backup-${getTodayStr()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("📥 Đã tải xuống file sao lưu dữ liệu (.json)!");
    },
    importBackupJson(evt) {
      const file = evt && evt.target && evt.target.files && evt.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (e) {
        try {
          const parsed = JSON.parse(e.target.result);
          if (!parsed || !Array.isArray(parsed.profiles) || !parsed.byProfile) {
            showToast("❌ File sao lưu không đúng định dạng!");
            return;
          }
          // Giữ lại Gemini API Key đang có trên máy hiện tại nếu file backup không có
          const existingKey = state.geminiApiKey || "";
          const existingModel = state.geminiModel || "gemini-4-hydrogen";
          state = {
            ...state,
            ...parsed,
            geminiApiKey: parsed.geminiApiKey || existingKey,
            geminiModel: parsed.geminiModel || existingModel
          };
          Object.keys(state.byProfile).forEach((k) => {
            state.byProfile[k] = ensureProfileShape(state.byProfile[k]);
          });
          saveState();
          showToast("✅ Đã khôi phục toàn bộ hồ sơ và tiến trình học thành công!");
          render();
        } catch (err) {
          showToast("❌ Không đọc được file JSON: " + err.message);
        }
      };
      reader.readAsText(file);
    }
  };

  window.addEventListener("keydown", function (e) {
    if (state.mode === "parent" && !parentUnlocked) {
      if (/^\d$/.test(e.key)) {
        window.App.pressPinKey(e.key);
      } else if (e.key === "Backspace") {
        window.App.backspacePin();
      }
    } else if (state.mode === "child" && isChildLocked(getProfile())) {
      if (/^\d$/.test(e.key)) {
        window.App.pressChildPinKey(e.key);
      } else if (e.key === "Backspace") {
        window.App.backspaceChildPin();
      }
    }
  });

  // Cập nhật đồng hồ thời gian thực mỗi 15 giây & tự làm mới khi qua 00:00 sang ngày mới
  setInterval(function () {
    const dt = getLiveDateTimeInfo();
    const clockEl = document.getElementById("liveDateTime");
    if (clockEl) clockEl.textContent = dt.fullLabel;
    if (lastRenderedDateStr && getTodayStr() !== lastRenderedDateStr) {
      render();
    }
  }, 15000);

  render();
})();
