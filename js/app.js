(function () {
  const STORAGE_KEY = "la_ban_truong_thanh_v3";
  const DEFAULT_PIN = "1234";
  const DEFAULT_CCCD = "000000000000";
  const REWARD_ICONS = ["🎁", "🍲", "📚", "🍦", "🚲", "🏕️", "🎬", "⚽", "🧩", "🎨", "🏛️", "⭐"];

  // Phiên mở khóa Phụ Huynh & các Bé chỉ giữ trong RAM (tự khóa lại khi tải lại trang hoặc đổi người dùng)
  let parentUnlocked = false;
  let parentAuthView = "login"; // "login" | "register" | "forgot"
  let loginTargetParentId = null;
  let loggedInChildId = null;
  let pendingLoginChildId = null;
  let childLoginParentFilter = "ALL";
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
  let editingProfileId = null; // null = list view, "NEW" = create form, "<id>" = edit form
  let draftProfile = null;
  let editingRewardId = null;
  let draftRewardIcon = "🎁";
  let editingOpenQLessonId = null;
  let lastRenderedDateStr = "";

  // Sub-tabs phân loại theo đề mục trong Góc Phụ Huynh (tránh kéo dài cả trang)
  let parentSubTabs = {
    overview: "progress", // "progress" | "openq" | "bank"
    kids: "profiles",     // "profiles" | "rewards" | "durations"
    advisor: "ask",       // "ask" | "saved"
    account: "parent"     // "parent" | "ai" | "backup"
  };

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

  function maskCccd(cccd) {
    const clean = String(cccd || "").trim();
    if (clean.length < 4) return "Chưa cập nhật";
    return "********" + clean.slice(-4);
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
      customOpenQuestions: {},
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
      customOpenQuestions: p.customOpenQuestions || {},
      completedLessons: p.completedLessons || [],
      redeemedRewards: p.redeemedRewards || [],
      checkinFeedbackHistory: p.checkinFeedbackHistory || [],
      savedFutureTopics: p.savedFutureTopics || [],
      aiLessons: p.aiLessons || []
    };
  }

  function createDefaultParent(existingPin, existingRewards) {
    return {
      id: "parent_default",
      name: "Phụ Huynh Chính",
      cccd: DEFAULT_CCCD,
      pin: existingPin && /^\d{4}$/.test(existingPin) ? existingPin : DEFAULT_PIN,
      customRewards:
        Array.isArray(existingRewards) && existingRewards.length > 0
          ? existingRewards.map((r) => ({ ...r }))
          : AppData.rewards.map((r) => ({ ...r })),
      createdAt: getTodayStr()
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.profiles)) {
          parsed.byProfile = parsed.byProfile || {};
          Object.keys(parsed.byProfile).forEach((k) => {
            parsed.byProfile[k] = ensureProfileShape(parsed.byProfile[k]);
          });

          // Nâng cấp tự động dữ liệu cũ sang mô hình Đa Phụ Huynh (giữ nguyên toàn bộ tài khoản & mật khẩu cũ)
          if (!Array.isArray(parsed.parents) || parsed.parents.length === 0) {
            const defParent = createDefaultParent(parsed.parentPin, parsed.customRewards);
            parsed.parents = [defParent];
            parsed.activeParentId = defParent.id;
          } else {
            parsed.parents.forEach((pa) => {
              if (!pa.pin || !/^\d{4}$/.test(pa.pin)) pa.pin = DEFAULT_PIN;
              if (!pa.cccd) pa.cccd = DEFAULT_CCCD;
              if (!Array.isArray(pa.customRewards) || !pa.customRewards.length) {
                pa.customRewards = AppData.rewards.map((r) => ({ ...r }));
              }
            });
            if (!parsed.parents.some((pa) => pa.id === parsed.activeParentId)) {
              parsed.activeParentId = parsed.parents[0].id;
            }
          }

          const fallbackOwner = parsed.parents[0].id;
          parsed.profiles.forEach((pr) => {
            if (!pr.ownerParentId) pr.ownerParentId = fallbackOwner;
            if (pr.id === "boy8" && pr.pin === undefined) pr.pin = "1111";
            if (pr.id === "boy8" && pr.dob === "2018-05-15") pr.dob = "2018-10-03";
            if (pr.id === "girl6" && pr.pin === undefined) pr.pin = "2222";
            if (!pr.conflictStyle) pr.conflictStyle = "negotiate";
            if (!pr.motivation) pr.motivation = "detective_challenge";
            if (!pr.familyRole) pr.familyRole = "oldest";
            if (pr.recentChallenge === undefined) pr.recentChallenge = "";
          });

          parsed.dayTypeMode = parsed.dayTypeMode || "auto";
          parsed.geminiApiKey = parsed.geminiApiKey || "";
          parsed.geminiModel = parsed.geminiModel || "gemini-4-hydrogen";
          parsed.detectedModels = Array.isArray(parsed.detectedModels) ? parsed.detectedModels : [];
          parsed.sharedLessonBank = Array.isArray(parsed.sharedLessonBank) ? parsed.sharedLessonBank : [];
          if (!["overview", "kids", "advisor", "account"].includes(parsed.parentTab)) {
            parsed.parentTab = parsed.parentTab === "profiles" ? "kids" : "overview";
          }
          return parsed;
        }
      }
    } catch (e) {}

    const defParent = createDefaultParent(DEFAULT_PIN, AppData.rewards);
    const initialProfiles = AppData.defaultProfiles.map((p) => ({
      ...p,
      ownerParentId: defParent.id
    }));
    const byProfile = {};
    initialProfiles.forEach((p) => {
      byProfile[p.id] = defaultProfileState();
    });

    return {
      mode: "child",
      childTab: "today",
      parentTab: "overview",
      activeParentId: defParent.id,
      activeProfileId: initialProfiles[0].id,
      dayTypeMode: "auto",
      geminiApiKey: "",
      geminiModel: "gemini-4-hydrogen",
      detectedModels: [],
      sharedLessonBank: [],
      lastTopicInput: "Đồng tiền: cách sử dụng, lý do dùng tiền, cách quản lý tiền, lợi ích và nguy cơ của bé khi dùng tiền",
      lastEvaluation: null,
      parents: [defParent],
      profiles: initialProfiles,
      byProfile
    };
  }

  let state = loadState();
  loginTargetParentId = state.activeParentId;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function getActiveParent() {
    return state.parents.find((p) => p.id === state.activeParentId) || state.parents[0];
  }

  function getLoginTargetParent() {
    return state.parents.find((p) => p.id === loginTargetParentId) || getActiveParent();
  }

  function getParentChildrenRaw(parentId) {
    const pid = parentId || getActiveParent().id;
    return state.profiles.filter((c) => (c.ownerParentId || state.parents[0].id) === pid);
  }

  function getEnrichedProfiles(parentId) {
    return getParentChildrenRaw(parentId).map((p) => Advisor.enrichProfile(p));
  }

  function getProfile() {
    const owned = getParentChildrenRaw();
    if (!owned.length) return null;
    const raw = owned.find((p) => p.id === state.activeProfileId) || owned[0];
    if (state.activeProfileId !== raw.id) {
      state.activeProfileId = raw.id;
    }
    return Advisor.enrichProfile(raw);
  }

  function getPState(profileId) {
    const active = getProfile();
    const id = profileId || (active ? active.id : null);
    if (!id) return defaultProfileState();
    if (!state.byProfile[id]) {
      state.byProfile[id] = defaultProfileState();
    }
    return state.byProfile[id];
  }

  function getEffectiveDayType() {
    if (state.dayTypeMode === "weekday") return "weekday";
    if (state.dayTypeMode === "weekend") return "weekend";
    return getLiveDateTimeInfo().autoDayType;
  }

  function getActiveRewards() {
    const parent = getActiveParent();
    if (parent && Array.isArray(parent.customRewards) && parent.customRewards.length > 0) {
      return parent.customRewards;
    }
    return AppData.rewards;
  }

  function getAllBaseLessons() {
    return [...AppData.coreLessons, ...(window.Month1ExtraLessons || [])];
  }

  function getAvailableLessons(profileObj, pStateObj) {
    const profile = profileObj || getProfile();
    if (!profile) return [];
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
    const seenKeys = new Set();
    const uniqueList = rawList.filter((l) => {
      const k = l.topicKey || Advisor.normalizeTopicKey(l.title || l.id);
      if (seenKeys.has(k)) return false;
      seenKeys.add(k);
      return true;
    });
    const sorted = Advisor.sortAndFilterLessons(profile, uniqueList);
    const customMap = pState.customOpenQuestions || {};
    return sorted.map((l) => {
      const ov = customMap[l.id];
      if (!ov) return l;
      return {
        ...l,
        _origHasOpenQuestion: Boolean(l.hasOpenQuestion),
        hasOpenQuestion: true,
        openQuestion: ov.openQuestion,
        parentRubric: ov.parentRubric || "Đánh giá 1–5 sao theo khả năng tự suy nghĩ và lập luận của con.",
        isCustomOpenQ: true
      };
    });
  }

  function getCurrentLesson() {
    const profile = getProfile();
    if (!profile) return null;
    const pState = getPState(profile.id);
    const lessons = getAvailableLessons(profile, pState);
    if (!lessons.length) return null;
    const found = lessons.find((l) => l.id === pState.currentLessonId);
    if (found) return found;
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

  function isChildLocked(profile) {
    return Boolean(profile && profile.pin && /^\d{4}$/.test(profile.pin) && !unlockedChildIds[profile.id]);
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

  // ==================== HEADER & NAV ====================
  function getParentNameById(parentId) {
    const found = state.parents.find((pa) => pa.id === parentId);
    return found ? found.name : "Phụ Huynh";
  }

  function getChildByIdEnriched(childId) {
    if (!childId) return null;
    const raw = state.profiles.find((c) => c.id === childId);
    return raw ? Advisor.enrichProfile(raw) : null;
  }

  function renderHeader() {
    const btnChild = document.getElementById("btnModeChild");
    const btnParent = document.getElementById("btnModeParent");
    btnChild.classList.toggle("active", state.mode === "child");
    btnParent.classList.toggle("active", state.mode === "parent");
    btnParent.innerHTML = `${parentUnlocked ? "🔓" : "🔒"} Phụ Huynh<span class="badge-dot hidden" id="parentAlertDot"></span>`;

    const activeParent = getActiveParent();
    const profile = state.mode === "child" ? getChildByIdEnriched(loggedInChildId) : getProfile();
    const pState = profile ? getPState(profile.id) : defaultProfileState();
    const isDue = profile ? Advisor.buildCheckinSummary(pState, profile).isDue : false;
    document.getElementById("parentAlertDot").classList.toggle("hidden", !isDue);

    if (state.mode === "child") {
      document.getElementById("headerSubtitle").textContent = profile
        ? `${profile.name} • ${profile.band.label}`
        : "Chọn tên bé để đăng nhập vào học";
    } else {
      document.getElementById("headerSubtitle").textContent = profile
        ? `${activeParent.name} • ${profile.band.label}`
        : `${activeParent.name} • Chưa tạo hồ sơ bé`;
    }

    const pillsWrap = document.getElementById("profilePills");
    if (state.mode === "child") {
      if (profile) {
        pillsWrap.innerHTML = `
          <div class="child-session-bar">
            <span class="tag tag-blue" style="font-size:12px;">${escapeHtml(profile.displayName)}</span>
            <button class="btn btn-outline btn-sm" style="min-height:30px; padding:4px 10px; font-size:11.5px;" onclick="App.logoutChildAccount()">🔄 Đổi bé / Đăng xuất</button>
          </div>
        `;
      } else {
        pillsWrap.innerHTML = `<span class="muted" style="font-size:12px;">👋 Chọn tài khoản bé bên dưới để đăng nhập vào học</span>`;
      }
    } else {
      const children = getEnrichedProfiles();
      if (children.length) {
        pillsWrap.innerHTML = children
          .map(
            (p) =>
              `<button class="profile-pill ${profile && p.id === profile.id ? "active" : ""}" onclick="App.selectProfile('${p.id}')">${escapeHtml(p.displayName)}</button>`
          )
          .join("");
      } else {
        pillsWrap.innerHTML = `<span class="muted" style="font-size:12px;">👤 ${escapeHtml(activeParent.name)} chưa có hồ sơ bé</span>`;
      }
    }

    const dt = getLiveDateTimeInfo();
    const clockEl = document.getElementById("liveDateTime");
    if (clockEl) clockEl.textContent = dt.fullLabel;

    const effDayType = getEffectiveDayType();
    const isAuto = !state.dayTypeMode || state.dayTypeMode === "auto";
    const dayBtn = document.getElementById("btnDayType");
    const wTime = profile ? profile.weekdayTime : "15–20 phút";
    const weTime = profile ? profile.weekendTime : "25–35 phút";
    if (effDayType === "weekday") {
      dayBtn.textContent = `${isAuto ? "📅 Tự động • Ngày thường" : "📅 Ngày thường"} (${wTime})`;
    } else {
      dayBtn.textContent = `${isAuto ? "🌞 Tự động • Cuối tuần" : "🌞 Nghỉ lễ / Cuối tuần"} (${weTime})`;
    }
    lastRenderedDateStr = getTodayStr();
  }

  function renderBottomNav() {
    const nav = document.getElementById("bottomNav");
    if (state.mode === "child") {
      if (!loggedInChildId) {
        nav.innerHTML = `
          <button class="nav-item active" onclick="App.setMode('parent')">
            <span class="nav-icon">🔒</span><span>Phụ Huynh tạo / quản lý tài khoản bé</span>
          </button>
        `;
      } else {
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
      }
    } else if (!parentUnlocked) {
      nav.innerHTML = `
        <button class="nav-item active" onclick="App.setMode('child')">
          <span class="nav-icon">←</span><span>Quay lại Góc Bé</span>
        </button>
      `;
    } else {
      nav.innerHTML = `
        <button class="nav-item ${state.parentTab === "overview" ? "active" : ""}" onclick="App.setParentTab('overview')">
          <span class="nav-icon">📊</span><span>Tổng Quan</span>
        </button>
        <button class="nav-item ${state.parentTab === "kids" ? "active" : ""}" onclick="App.setParentTab('kids')">
          <span class="nav-icon">👶</span><span>Con &amp; Quà</span>
        </button>
        <button class="nav-item ${state.parentTab === "advisor" ? "active" : ""}" onclick="App.setParentTab('advisor')">
          <span class="nav-icon">🧭</span><span>Cố Vấn</span>
        </button>
        <button class="nav-item ${state.parentTab === "account" ? "active" : ""}" onclick="App.setParentTab('account')">
          <span class="nav-icon">⚙️</span><span>Tài Khoản</span>
        </button>
      `;
    }
  }

  // ==================== PARENT AUTH (LOGIN / REGISTER / FORGOT VIA CCCD) ====================
  function renderParentAuthScreen() {
    if (parentAuthView === "register") {
      return `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="tag tag-green">➕ Lập Tài khoản Phụ Huynh Mới</span>
            <button class="btn btn-outline btn-sm" onclick="App.setParentAuthView('login')">← Đăng nhập</button>
          </div>
          <h2>Tạo Tài khoản Quản lý Riêng</h2>
          <p class="muted">Mỗi phụ huynh quản lý danh sách con, tiến độ và phần quà riêng biệt. Số CCCD dùng để lấy lại mật khẩu nếu lỡ quên.</p>

          <label class="form-label">1. Họ tên / Tên gọi Phụ Huynh</label>
          <input type="text" id="regParentName" placeholder="Ví dụ: Bố Minh, Mẹ Lan..." />

          <label class="form-label">2. Số Căn cước công dân (CCCD — đúng 12 chữ số)</label>
          <input type="text" id="regParentCccd" maxlength="12" inputmode="numeric" placeholder="Nhập 12 chữ số CCCD của bạn" />

          <label class="form-label">3. Tạo Mật khẩu đăng nhập (4 chữ số)</label>
          <input type="password" id="regParentPin" maxlength="4" inputmode="numeric" placeholder="Nhập 4 chữ số (VD: 2580)" />

          <label class="form-label">4. Nhập lại Mật khẩu (4 chữ số)</label>
          <input type="password" id="regParentPinConfirm" maxlength="4" inputmode="numeric" placeholder="Nhập lại 4 chữ số giống trên" />

          <button class="btn btn-emerald" style="margin-top:6px;" onclick="App.registerParentAccount()">✅ Tạo Tài khoản &amp; Vào Quản lý</button>
        </div>
      `;
    }

    if (parentAuthView === "forgot") {
      const target = getLoginTargetParent();
      const isDefaultCccd = target.cccd === DEFAULT_CCCD;
      return `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="tag tag-amber">🔑 Khôi phục Mật khẩu qua CCCD</span>
            <button class="btn btn-outline btn-sm" onclick="App.setParentAuthView('login')">← Quay lại</button>
          </div>
          <h2>Đặt lại Mật khẩu Phụ Huynh</h2>
          <p class="muted">Chọn đúng tài khoản phụ huynh và nhập chính xác số <strong>CCCD (12 chữ số)</strong> đã đăng ký để tạo mật khẩu mới.</p>

          <label class="form-label">1. Chọn tài khoản Phụ Huynh</label>
          <select id="forgotParentSelect" onchange="App.selectLoginTargetParent(this.value)">
            ${state.parents
              .map(
                (pa) =>
                  `<option value="${pa.id}" ${pa.id === target.id ? "selected" : ""}>👤 ${escapeHtml(pa.name)} (${getParentChildrenRaw(pa.id).length} bé)</option>`
              )
              .join("")}
          </select>
          ${
            isDefaultCccd
              ? `<div class="quiz-feedback try" style="margin-top:-2px; margin-bottom:10px;">ℹ️ Tài khoản mặc định chưa cập nhật CCCD thật nên đang dùng mã tạm <strong>000000000000</strong> (12 số 0). Sau khi vào, bạn nhớ đổi sang CCCD thật trong mục <strong>⚙️ Tài Khoản</strong>.</div>`
              : ""
          }

          <label class="form-label">2. Nhập đúng Số CCCD (12 chữ số)</label>
          <input type="text" id="forgotCccdInput" maxlength="12" inputmode="numeric" placeholder="Nhập chính xác 12 chữ số CCCD" />

          <label class="form-label">3. Tạo Mật khẩu mới (4 chữ số)</label>
          <input type="password" id="forgotNewPin" maxlength="4" inputmode="numeric" placeholder="Nhập 4 chữ số mới" />

          <label class="form-label">4. Nhập lại Mật khẩu mới</label>
          <input type="password" id="forgotNewPinConfirm" maxlength="4" inputmode="numeric" placeholder="Xác nhận 4 chữ số mới" />

          <button class="btn btn-primary" style="margin-top:6px;" onclick="App.recoverParentPasswordByCccd()">🔓 Xác minh CCCD &amp; Đặt mật khẩu mới</button>
        </div>
      `;
    }

    // Default: Login screen with Parent Account Picker + PIN keypad
    const target = getLoginTargetParent();
    const isDefaultPin = target.id === "parent_default" && target.pin === DEFAULT_PIN;
    const dots = [0, 1, 2, 3]
      .map((i) => `<div class="pin-dot ${pinError ? "error" : i < pinBuffer.length ? "filled" : ""}"></div>`)
      .join("");

    return `
      <div class="card pin-card">
        <div style="font-size:36px;">🔐</div>
        <span class="tag tag-violet">Cổng Phụ Huynh</span>
        <h2 style="margin-top:8px;">Đăng nhập Tài khoản Phụ Huynh</h2>

        ${
          state.parents.length > 1
            ? `<div style="max-width:290px; margin:8px auto 0; text-align:left;">
                <label class="form-label" style="margin-top:4px;">Chọn tài khoản Phụ Huynh:</label>
                <select onchange="App.selectLoginTargetParent(this.value)" style="margin-bottom:6px;">
                  ${state.parents
                    .map(
                      (pa) =>
                        `<option value="${pa.id}" ${pa.id === target.id ? "selected" : ""}>👤 ${escapeHtml(pa.name)} (${getParentChildrenRaw(pa.id).length} bé)</option>`
                    )
                    .join("")}
                </select>
              </div>`
            : `<p class="muted" style="margin-bottom:4px;">Tài khoản: <strong>${escapeHtml(target.name)}</strong></p>`
        }

        <p class="muted">
          ${
            pinError
              ? "<strong style='color:var(--rose);'>Mã PIN chưa đúng, vui lòng thử lại!</strong>"
              : isDefaultPin
              ? "Mã PIN mặc định ban đầu là <strong>1234</strong>. Bạn có thể đổi sang mã riêng và cập nhật CCCD trong mục Tài Khoản."
              : "Nhập mật khẩu 4 chữ số của bạn để quản lý các bé."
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

        <div class="auth-link-row">
          <button class="btn btn-outline btn-sm" onclick="App.setParentAuthView('forgot')">🔑 Quên mật khẩu (CCCD)</button>
          <button class="btn btn-emerald btn-sm" onclick="App.setParentAuthView('register')">➕ Lập tài khoản mới</button>
        </div>
      </div>
    `;
  }

  // ==================== CHILD VIEWS ====================
  function renderChildChooserScreen() {
    const allChildren = state.profiles.map((c) => Advisor.enrichProfile(c));
    if (!allChildren.length) {
      return renderNoChildState();
    }

    const hasMultipleParents = state.parents.length > 1;
    const filtered =
      childLoginParentFilter === "ALL"
        ? allChildren
        : allChildren.filter((c) => (c.ownerParentId || state.parents[0].id) === childLoginParentFilter);

    return `
      <div class="card">
        <div style="text-align:center;">
          <div style="font-size:38px;">👋</div>
          <span class="tag tag-blue">Cổng Đăng nhập của Các Bé</span>
          <h2 style="margin-top:8px;">Chọn tên của con để vào học</h2>
          <p class="muted">Mỗi tài khoản bé được tạo riêng bởi Bố/Mẹ. Hãy chạm vào tên của con để đăng nhập!</p>
        </div>

        ${
          hasMultipleParents
            ? `<div class="chip-row" style="justify-content:center; margin-top:8px;">
                <button class="chip-select ${childLoginParentFilter === "ALL" ? "selected" : ""}" onclick="App.setChildLoginParentFilter('ALL')">Tất cả (${allChildren.length})</button>
                ${state.parents
                  .map(
                    (pa) =>
                      `<button class="chip-select ${childLoginParentFilter === pa.id ? "selected" : ""}" onclick="App.setChildLoginParentFilter('${pa.id}')">👤 ${escapeHtml(pa.name)} (${getParentChildrenRaw(pa.id).length})</button>`
                  )
                  .join("")}
              </div>`
            : ""
        }

        <div class="child-picker-list">
          ${
            filtered.length
              ? filtered
                  .map((c) => {
                    const pName = getParentNameById(c.ownerParentId || state.parents[0].id);
                    const hasPin = Boolean(c.pin && /^\d{4}$/.test(c.pin));
                    return `
                      <button class="child-login-card" onclick="App.chooseChildToLogin('${c.id}')">
                        <div style="display:flex; align-items:center; gap:12px;">
                          <div class="child-login-avatar">${escapeHtml(c.avatar || "🧒")}</div>
                          <div>
                            <div style="font-weight:800; font-size:15px; color:var(--text-main);">${escapeHtml(c.name)} <span style="font-weight:600; color:var(--primary);">(${escapeHtml(c.ageInfo.displayAge)})</span></div>
                            <div class="muted" style="font-size:12px;">Phụ huynh: <strong>${escapeHtml(pName)}</strong></div>
                            <div class="muted" style="font-size:11.5px;">${escapeHtml(c.band.label)} • ${c.screenAllowed ? escapeHtml(c.weekdayTime) : "Tương tác không màn hình"}</div>
                          </div>
                        </div>
                        <span class="tag ${hasPin ? "tag-violet" : "tag-green"}" style="white-space:nowrap; flex-shrink:0;">
                          ${hasPin ? "🔐 Đăng nhập" : "👉 Vào ngay"}
                        </span>
                      </button>
                    `;
                  })
                  .join("")
              : `<p class="muted" style="text-align:center; padding:12px 0;">Phụ huynh này chưa tạo hồ sơ bé nào.</p>`
          }
        </div>
      </div>
    `;
  }

  function renderChildPinLockScreen(profile) {
    const parentName = getParentNameById(profile.ownerParentId || state.parents[0].id);
    const isStarterPin =
      (profile.id === "boy8" && profile.pin === "1111") ||
      (profile.id === "girl6" && profile.pin === "2222");
    const dots = [0, 1, 2, 3]
      .map((i) => `<div class="pin-dot ${childPinError ? "error" : i < childPinBuffer.length ? "filled" : ""}"></div>`)
      .join("");

    return `
      <div class="card pin-card">
        <div style="display:flex; justify-content:flex-start; margin-bottom:4px;">
          <button class="btn btn-outline btn-sm" onclick="App.cancelChildLogin()">← Chọn bé khác</button>
        </div>
        <div style="font-size:38px;">${escapeHtml(profile.avatar || "🧒")}</div>
        <span class="tag tag-blue">🔐 ${escapeHtml(profile.name)} • Phụ huynh: ${escapeHtml(parentName)}</span>
        <h2 style="margin-top:6px;">Nhập mật khẩu 4 số để vào học</h2>
        <p class="muted">
          ${
            childPinError
              ? "<strong style='color:var(--rose);'>Mật khẩu chưa đúng rồi, thử lại nhé!</strong>"
              : isStarterPin
              ? `Mật khẩu khởi đầu của ${escapeHtml(profile.name)} là <strong>${escapeHtml(profile.pin)}</strong>. Bố/Mẹ có thể đổi lại trong Góc Phụ Huynh.`
              : "Nhập đúng 4 chữ số mật khẩu của con để mở bài học hôm nay."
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

        <p class="muted" style="font-size:12px; margin-top:12px;">
          Quên mật khẩu? Bố/Mẹ vào <strong>🔒 Phụ Huynh → 👶 Con &amp; Quà</strong> để xem hoặc đổi lại.
        </p>
      </div>
    `;
  }

  function renderNoChildState() {
    const parent = getActiveParent();
    return `
      <div class="card" style="text-align:center; padding:24px 16px;">
        <div style="font-size:42px;">👨‍👩‍👧‍👦</div>
        <span class="tag tag-blue">Tài khoản: ${escapeHtml(parent.name)}</span>
        <h2 style="margin-top:10px;">Chưa có hồ sơ bé nào</h2>
        <p class="muted">Bố/Mẹ hãy vào <strong>🔒 Phụ Huynh → 👶 Con &amp; Quà</strong> để lập hồ sơ cho bé đầu tiên nhé!</p>
        <button class="btn btn-primary" onclick="App.setMode('parent')">🔒 Vào Góc Phụ Huynh tạo hồ sơ bé</button>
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
    if (!profile) return renderNoChildState();
    if (!profile.screenAllowed) return renderBabyView(profile);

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

    const dotsHtml = [0, 1, 2, 3, 4]
      .map((idx) => `<div class="step-dot ${idx < step ? "done" : idx === step ? "active" : ""}"></div>`)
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
                      if (chosenIdx === oIdx) cls = opt.best ? "selected-best" : "selected-try";
                      else if (opt.best) cls = "selected-best";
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
    if (!profile) return renderNoChildState();
    if (!profile.screenAllowed) return renderBabyView(profile);

    const pState = getPState();
    const lessons = getAvailableLessons(profile, pState);
    const currentLesson = getCurrentLesson();
    const lockedToday = isDailyLocked(pState);

    return `
      <div class="card">
        <span class="tag tag-blue">🗺️ Lộ trình của ${escapeHtml(profile.displayName)}</span>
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
                  <div class="muted" style="font-size:12px;">${escapeHtml(l.personalReason)}</div>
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
    const profile = getProfile();
    if (!profile) return renderNoChildState();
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

  // ==================== PARENT VIEWS (CATEGORIZED BY TOPIC / SUB-TABS) ====================
  function renderParentMiniBar() {
    const parent = getActiveParent();
    const childCount = getParentChildrenRaw().length;
    return `
      <div class="parent-mini-bar">
        <div>
          <strong>👤 ${escapeHtml(parent.name)}</strong>
          <span class="muted" style="font-size:12px;"> • ${childCount} bé</span>
        </div>
        <button class="btn btn-outline btn-sm" style="min-height:30px; padding:4px 10px; font-size:11.5px;" onclick="App.lockParentMode()">🔒 Khóa PIN</button>
      </div>
    `;
  }

  function renderSubTabs(tabKey, items) {
    const active = parentSubTabs[tabKey];
    return `
      <div class="sub-tabs">
        ${items
          .map(
            (it) =>
              `<button class="sub-tab ${active === it.id ? "active" : ""}" onclick="App.setParentSubTab('${tabKey}', '${it.id}')">${it.label}</button>`
          )
          .join("")}
      </div>
    `;
  }

  // ---- TAB 1: TỔNG QUAN (Tiến độ | Câu hỏi mở | Kho Bài AI) ----
  function renderParentOverview() {
    const profile = getProfile();
    const sub = parentSubTabs.overview || "progress";
    const subBar = renderSubTabs("overview", [
      { id: "progress", label: "📈 Tiến độ" },
      { id: "openq", label: "💬 Câu hỏi mở" },
      { id: "bank", label: "📚 Kho Bài Chung" }
    ]);

    if (!profile) {
      return `
        ${renderParentMiniBar()}
        <div class="card" style="text-align:center;">
          <h2>Bắt đầu bằng cách tạo hồ sơ bé</h2>
          <p class="muted">Tài khoản phụ huynh của bạn hiện chưa có bé nào. Bấm nút bên dưới để tạo tài khoản riêng cho con!</p>
          <button class="btn btn-primary" onclick="App.goCreateFirstChild()">➕ Tạo hồ sơ bé đầu tiên</button>
        </div>
      `;
    }

    const pState = getPState();
    const checkin = Advisor.buildCheckinSummary(pState, profile);
    const lessons = getAvailableLessons(profile, pState);

    if (sub === "openq") {
      const lessonsWithOpen = lessons.filter((l) => l.hasOpenQuestion);
      const selectedId = editingOpenQLessonId || (lessons[0] ? lessons[0].id : "");
      const selectedLesson = lessons.find((l) => l.id === selectedId) || lessons[0];
      const prefillText = editingOpenQLessonId && selectedLesson ? (selectedLesson.openQuestion || "") : "";
      const prefillRubric = editingOpenQLessonId && selectedLesson ? (selectedLesson.parentRubric || "") : "";

      return `
        ${renderParentMiniBar()}
        ${subBar}
        <div class="card">
          <span class="tag tag-green">${editingOpenQLessonId ? "✏️ Đang sửa Câu hỏi mở" : "➕ Tạo / Đặt Câu hỏi mở mới"}</span>
          <h2>${editingOpenQLessonId ? "Chỉnh sửa Câu hỏi mở" : "Đặt Câu hỏi mở vào Ngày cụ thể"}</h2>
          <p class="muted">Chọn đúng ngày/bài trong tiến trình của <strong>${escapeHtml(profile.name)}</strong> để thêm mới hoặc sửa câu hỏi mở. Câu hỏi sẽ hiện ngay ở Bước 5 của ngày đó.</p>

          <label class="form-label" style="margin-top:6px;">1. Chọn Ngày / Bài học trong tiến trình</label>
          <select id="openQLessonSelect" onchange="App.onPickOpenQLesson(this.value)">
            ${lessons
              .map((l) => {
                const tag = l.isCustomOpenQ ? " [Tùy chỉnh]" : l.hasOpenQuestion ? " [Có sẵn]" : "";
                return `<option value="${escapeHtml(l.id)}" ${l.id === selectedId ? "selected" : ""}>${escapeHtml(l.dayLabel)}: ${escapeHtml(l.title)}${tag}</option>`;
              })
              .join("")}
          </select>

          <label class="form-label">2. Nội dung Câu hỏi mở</label>
          <textarea id="openQTextInput" rows="2" placeholder="Ví dụ: Hôm nay con gặp tình huống nào cần giữ bình tĩnh? Con đã xử lý ra sao?">${escapeHtml(prefillText)}</textarea>

          <label class="form-label">3. Gợi ý chấm điểm / Rubric cho Bố Mẹ (tùy chọn)</label>
          <input type="text" id="openQRubricInput" value="${escapeHtml(prefillRubric)}" placeholder="Ví dụ: 4–5 sao nếu con biết tự nhận diện cảm xúc và nêu giải pháp..." />

          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-emerald btn-sm" onclick="App.saveCustomOpenQuestion()">💾 ${editingOpenQLessonId ? "Cập nhật câu hỏi" : "Lưu vào ngày đã chọn"}</button>
            ${editingOpenQLessonId ? `<button class="btn btn-outline btn-sm" onclick="App.cancelEditOpenQuestion()">Hủy sửa</button>` : ""}
          </div>
        </div>

        <div class="card">
          <span class="tag tag-amber">💬 Danh sách Câu hỏi mở (${lessonsWithOpen.length} ngày)</span>
          <h2>Đối thoại &amp; Chấm điểm Nhân cách</h2>
          ${
            lessonsWithOpen.length
              ? lessonsWithOpen
                  .map((l) => {
                    const ans = pState.openAnswers[l.id];
                    const rating = pState.parentRatings[l.id] || 0;
                    return `
                      <div class="quiz-q" style="${editingOpenQLessonId === l.id ? "border-color:var(--primary); background:var(--primary-soft);" : ""}">
                        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                          <div class="quiz-q-title" style="margin-bottom:4px;">${escapeHtml(l.dayLabel)}: ${escapeHtml(l.title)}</div>
                          ${l.isCustomOpenQ ? `<span class="tag tag-green" style="white-space:nowrap; flex-shrink:0;">Tùy chỉnh</span>` : ""}
                        </div>
                        <p class="muted" style="font-size:12.5px;"><strong>Câu hỏi:</strong> ${escapeHtml(l.openQuestion)}</p>
                        <div class="theory-box" style="margin:6px 0; border-left-color:var(--amber);">
                          <strong>Trả lời của bé:</strong> ${ans ? escapeHtml(ans) : "<em>(Bé chưa nhập — hoặc đã trả lời miệng)</em>"}
                        </div>
                        <p class="muted" style="font-size:12px;"><strong>Gợi ý chấm:</strong> ${escapeHtml(l.parentRubric)}</p>
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:8px;">
                          <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
                            <span style="font-size:12px; font-weight:700;">Chấm:</span>
                            ${[1, 2, 3, 4, 5]
                              .map(
                                (star) =>
                                  `<button class="chip-btn" style="padding:4px 8px; ${rating === star ? "background:var(--primary);color:#fff;border-color:var(--primary);" : ""}" onclick="App.rateOpenQuestion('${l.id}', ${star})">${star}⭐</button>`
                              )
                              .join("")}
                          </div>
                          <div style="display:flex; gap:6px;">
                            <button class="btn btn-outline btn-sm" style="min-height:30px; padding:3px 9px; font-size:11.5px;" onclick="App.startEditOpenQuestion('${l.id}')">✏️ Sửa</button>
                            ${
                              l.isCustomOpenQ
                                ? `<button class="btn btn-outline btn-sm" style="min-height:30px; padding:3px 9px; font-size:11.5px; color:var(--rose); border-color:var(--rose);" onclick="App.deleteCustomOpenQuestion('${l.id}')">${l._origHasOpenQuestion ? "↩️ Mặc định" : "🗑️ Xóa"}</button>`
                                : ""
                            }
                          </div>
                        </div>
                      </div>
                    `;
                  })
                  .join("")
              : `<p class="muted">Hiện chưa có bài câu hỏi mở cho độ tuổi này.</p>`
          }
        </div>
      `;
    }

    if (sub === "bank") {
      const totalUnique = getAllBaseLessons().length + AppData.moneySeriesLessons.length + (state.sharedLessonBank || []).length;
      return `
        ${renderParentMiniBar()}
        ${subBar}
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="tag tag-violet">📚 Kho Database Bài Giảng Dùng Chung</span>
            <span class="tag tag-green" style="white-space:nowrap;">${totalUnique} bài duy nhất</span>
          </div>
          <h2 style="margin-top:8px;">Tạo Bài Mới Hôm Nay cho ${escapeHtml(profile.name)}</h2>
          <p class="muted">AI phân tích tuổi, giới tính, sở thích &amp; lịch sử đã học để soạn 1 bài hoàn toàn mới, lưu vào kho chung chống trùng theo <code>topicKey</code>.</p>
          ${
            profile.screenAllowed
              ? `<button class="btn btn-primary" ${aiBusyDaily ? "disabled" : ""} onclick="App.generateDailyBankLesson()">
                  ${
                    aiBusyDaily
                      ? '<span class="spinner-inline"></span> Đang tạo bài mới chống trùng lặp bằng AI...'
                      : state.geminiApiKey
                      ? `✨ AI Tạo 1 Bài Mới Hôm Nay cho ${escapeHtml(profile.name)}`
                      : "🔑 Vào ⚙️ Tài Khoản → 🤖 Kết nối AI để gắn Gemini Key"
                  }
                </button>`
              : `<p class="muted">Bé dưới 3 tuổi đang ở chế độ tương tác không màn hình.</p>`
          }
          ${
            (state.sharedLessonBank || []).length
              ? `<div style="margin-top:12px;">
                  <div style="font-size:12.5px; font-weight:700; margin-bottom:6px;">Các bài AI đã lưu trong Kho chung (${state.sharedLessonBank.length} bài):</div>
                  ${state.sharedLessonBank
                    .map(
                      (bl) => `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:7px 0; border-bottom:1px solid var(--border);">
                        <div style="font-size:12.5px;">
                          <strong>${escapeHtml(bl.title)}</strong><br/>
                          <span class="muted" style="font-size:11px;">Mã: <code>${escapeHtml(bl.topicKey)}</code> • Tuổi ${bl.minAge}–${bl.maxAge}</span>
                        </div>
                        <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.deleteBankLesson('${bl.id}')">Xóa</button>
                      </div>`
                    )
                    .join("")}
                </div>`
              : `<p class="muted" style="margin-top:10px; font-size:12.5px;">Chưa có bài AI tạo thêm trong kho chung — hiện đang dùng ${getAllBaseLessons().length + AppData.moneySeriesLessons.length} bài giáo trình chuẩn.</p>`
          }
        </div>
      `;
    }

    // Sub-tab: progress (default)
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
      ${renderParentMiniBar()}
      ${subBar}

      ${
        checkin.isDue
          ? `
        <div class="checkin-banner">
          <span class="tag tag-rose">🔔 ĐÃ ĐẾN MỐC KIỂM TRA 1–2 TUẦN</span>
          <h2>Bạn có muốn thêm, bớt hay đổi nội dung cho con không?</h2>
          <p><strong>Tổng kết chu kỳ:</strong> Mạnh nhất <strong>${escapeHtml(checkin.strongest.name)} (${checkin.strongest.val}đ)</strong> • Cần bồi dưỡng thêm <strong>${escapeHtml(checkin.weakest.name)} (${checkin.weakest.val}đ)</strong>.</p>
          <p class="muted">${escapeHtml(checkin.paceAdvice)}</p>
          <div class="chip-row">
            <button class="chip-btn" onclick="App.submitCheckinAction('keep')">✅ Giữ nguyên nhịp</button>
            <button class="chip-btn" onclick="App.submitCheckinAction('visual')">🎨 Giảm chữ, tăng hình</button>
            <button class="chip-btn" onclick="App.submitCheckinAction('challenge')">🚀 Tăng phản biện</button>
            <button class="chip-btn" onclick="App.goToAdvisor()">💡 Thêm chủ đề mới</button>
          </div>
          <textarea id="checkinNoteInput" rows="2" placeholder="Ghi chú sau 1–2 tuần quan sát con..."></textarea>
          <button class="btn btn-primary btn-sm" onclick="App.saveCheckinNote()">Lưu phản hồi</button>
        </div>`
          : ""
      }

      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div>
            <span class="tag tag-blue">📊 ${escapeHtml(profile.displayName)}</span>
            <h2>Tiến độ &amp; Kiểm soát Hôm nay</h2>
          </div>
          <button class="btn btn-outline btn-sm" onclick="App.simulateTwoWeeks()">⏩ Thử mốc 14 ngày</button>
        </div>

        <div style="margin-top:8px;">
          <div style="display:flex; justify-content:space-between; font-size:13px; font-weight:700;">
            <span>Chu kỳ: Ngày ${pState.daysElapsed}/14</span>
            <span>Xong: ${checkin.completed} bài • Quỹ: ${getTotalPoints(pState)}đ</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${Math.min(100, Math.round((pState.daysElapsed / 14) * 100))}%; background:var(--primary);"></div>
          </div>
        </div>

        <div class="theory-box" style="margin-top:10px; border-left-color:var(--violet);">
          <div style="font-size:12.5px;">
            <strong>🎯 Gợi ý dẫn dắt:</strong> ${escapeHtml(profile.coachingSummary || profile.note || "Chưa có ghi chú riêng.")}
          </div>
          <div class="muted" style="font-size:12px; margin-top:4px;">
            ⏱️ <strong>${escapeHtml(profile.weekdayTime)}</strong> (ngày thường) • <strong>${escapeHtml(profile.weekendTime)}</strong> (cuối tuần)
          </div>
        </div>

        ${
          profile.screenAllowed && resetTarget
            ? `
          <div class="theory-box" style="margin-top:10px; border-left-color:var(--rose);">
            <div style="font-weight:700; font-size:13px; margin-bottom:6px;">
              ${lockedToday ? "🔒 Hôm nay: Đã học xong 1 bài (khóa chờ ngày mai)" : "🟢 Hôm nay: Sẵn sàng học bài mới"}
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <button class="btn btn-amber btn-sm" ${hasProgressOnTarget ? "" : "disabled style='opacity:0.5;'"} onclick="App.resetLesson('${resetTarget.id}')">
                🔄 Reset "${escapeHtml(resetTarget.dayLabel)}"
              </button>
              ${
                lockedToday
                  ? `<button class="btn btn-outline btn-sm" onclick="App.unlockTodayOverride()">🔓 Mở khóa sớm</button>`
                  : ""
              }
              <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.resetEntireProfile()">
                🗑️ Reset về 0đ
              </button>
            </div>
          </div>`
            : ""
        }
      </div>
    `;
  }

  // ---- TAB 2: CON & QUÀ (Hồ sơ bé | Quà đổi điểm | Bảng thời lượng) ----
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

        <label class="form-label">4b. Mật khẩu riêng của bé (4 chữ số — chống học nhầm của nhau)</label>
        <input type="text" id="profPinInput" maxlength="4" inputmode="numeric" value="${escapeHtml(d.pin || "")}" placeholder="Ví dụ: 1111 (để trống nếu không khóa)" oninput="App.updateDraftText('pin', this.value)" />

        <div class="tier-box tier-now" style="margin-top:4px;">
          <div class="tier-title">⚡ Hệ thống tự động xếp lịch theo ngày sinh:</div>
          <div style="font-size:13px;">
            • Tuổi: <strong>${escapeHtml(preview.ageInfo.displayAge)}</strong> → Nhóm <strong>${escapeHtml(preview.band.label)}</strong><br/>
            • Thời lượng: <strong>${escapeHtml(preview.weekdayTime)}</strong> (ngày thường) | <strong>${escapeHtml(preview.weekendTime)}</strong> (cuối tuần)<br/>
            • ${preview.screenAllowed ? `Bài ưu tiên đầu: <strong>${escapeHtml(previewLessons[0] ? previewLessons[0].title : "")}</strong>` : "<strong>Chế độ Không màn hình</strong>"}
          </div>
        </div>

        <label class="form-label">5. Sở thích của bé (Chọn nhiều)</label>
        <div class="chip-row">
          ${AppData.interestCatalog
            .map((item) => {
              const sel = (d.interests || []).includes(item.id);
              return `<button type="button" class="chip-select ${sel ? "selected" : ""}" onclick="App.toggleDraftArray('interests', '${item.id}')">${escapeHtml(item.label)}</button>`;
            })
            .join("")}
        </div>
        <label class="form-label" style="margin-top:4px; font-size:12.5px; color:var(--text-muted);">✨ Sở thích Khác (tự điền, cách nhau bằng dấu phẩy):</label>
        <input type="text" id="profCustomInterestInput" value="${escapeHtml(d.customInterest || "")}" placeholder="Ví dụ: đọc Conan, lắp ráp Lego, khủng long, bóng đá..." oninput="App.updateDraftText('customInterest', this.value)" onblur="App.refreshProfilePreview()" />
        ${
          preview.customInterestAnalysis && preview.customInterestAnalysis.insightNote
            ? `<div class="quiz-feedback best" style="margin-top:-2px; margin-bottom:10px;">🧠 <strong>Phân tích sở thích riêng:</strong> ${escapeHtml(preview.customInterestAnalysis.insightNote)}</div>`
            : ""
        }
        ${
          state.geminiApiKey && (d.customInterest || "").trim()
            ? `<button type="button" class="btn btn-outline btn-sm" style="margin-bottom:10px;" onclick="App.analyzeDraftInterestWithAI()">🤖 Phân tích sâu sở thích bằng AI</button>`
            : ""
        }

        <label class="form-label">6. Khí chất giao tiếp</label>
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

        <label class="form-label">8. Phản ứng khi gặp xung đột / bị trêu / thất bại</label>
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

        <label class="form-label">10. Vị trí trong gia đình</label>
        <select onchange="App.updateDraftField('familyRole', this.value)">
          ${(AppData.familyRoleOptions || [])
            .map((f) => `<option value="${f.id}" ${(d.familyRole || "oldest") === f.id ? "selected" : ""}>${escapeHtml(f.label)}</option>`)
            .join("")}
        </select>

        <label class="form-label">11. Đặc tính tâm lý cần bồi dưỡng ưu tiên</label>
        <div class="chip-row">
          ${AppData.traitFocusCatalog
            .map((tr) => {
              const sel = (d.traits || []).includes(tr.id);
              return `<button type="button" class="chip-select ${sel ? "trait-selected" : ""}" onclick="App.toggleDraftArray('traits', '${tr.id}')">${escapeHtml(tr.label)}</button>`;
            })
            .join("")}
        </div>

        <label class="form-label">12. Thách thức thực tế gần đây nhất</label>
        <input type="text" value="${escapeHtml(d.recentChallenge || "")}" placeholder="VD: Hay ngại giơ tay phát biểu, hay so sánh đồ chơi..." oninput="App.updateDraftText('recentChallenge', this.value)" />

        <label class="form-label">13. Ghi chú riêng của Bố/Mẹ</label>
        <textarea rows="2" placeholder="Định hướng ngành, giá trị gia đình..." oninput="App.updateDraftText('note', this.value)">${escapeHtml(d.note || "")}</textarea>

        <div class="btn-row">
          <button class="btn btn-outline" onclick="App.cancelProfileEdit()">Hủy</button>
          <button class="btn btn-emerald" onclick="App.saveProfileForm()">💾 Lưu hồ sơ &amp; Xếp lịch</button>
        </div>
      </div>
    `;
  }

  function renderParentKids() {
    if (editingProfileId !== null && draftProfile) {
      return `${renderParentMiniBar()}${renderProfileForm()}`;
    }

    const parent = getActiveParent();
    const profiles = getEnrichedProfiles();
    const activeProfile = getProfile();
    const sub = parentSubTabs.kids || "profiles";
    const subBar = renderSubTabs("kids", [
      { id: "profiles", label: `👶 Hồ sơ bé (${profiles.length})` },
      { id: "rewards", label: "🎁 Quà đổi điểm" },
      { id: "durations", label: "⏱️ Thời lượng" }
    ]);

    if (sub === "rewards") {
      return `
        ${renderParentMiniBar()}
        ${subBar}
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <div>
              <span class="tag tag-rose">🎁 Quà của ${escapeHtml(parent.name)}</span>
              <h2>Tự chọn Phần Quà &amp; Mức Điểm</h2>
            </div>
            <button class="btn btn-outline btn-sm" onclick="App.resetDefaultRewards()">🔄 Mặc định</button>
          </div>
          <p class="muted">Danh sách quà riêng cho các bé thuộc tài khoản này.</p>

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
              ${editingRewardId ? "✏️ Đang sửa phần quà" : "➕ Thêm phần quà mới"}
            </div>
            <div class="chip-row" style="margin-bottom:8px;">
              ${REWARD_ICONS.map(
                (ic) =>
                  `<button type="button" class="avatar-pick ${draftRewardIcon === ic ? "selected" : ""}" style="width:34px;height:34px;font-size:17px;" onclick="App.pickRewardIcon('${ic}')">${ic}</button>`
              ).join("")}
            </div>
            <input type="text" id="rewardTitleInput" placeholder="Tên phần quà (VD: Đi ăn kem, Mua sách, Chọn phim cuối tuần...)" />
            <div style="display:flex; gap:8px; align-items:center;">
              <input type="number" id="rewardCostInput" min="10" step="10" placeholder="Số điểm (VD: 80)" style="margin-bottom:0; max-width:160px;" />
              <button class="btn btn-emerald btn-sm" onclick="App.saveCustomReward()">${editingRewardId ? "💾 Lưu sửa" : "➕ Thêm quà"}</button>
              ${editingRewardId ? `<button class="btn btn-outline btn-sm" onclick="App.cancelEditReward()">Hủy</button>` : ""}
            </div>
          </div>
        </div>
      `;
    }

    if (sub === "durations") {
      return `
        ${renderParentMiniBar()}
        ${subBar}
        <div class="card">
          <span class="tag tag-amber">⏱️ Bảng Thời lượng Khoa học (0 – 18 tuổi)</span>
          <h2>Khuyến nghị Ngày thường vs Cuối tuần</h2>
          <p class="muted">Ứng dụng tự động áp dụng theo thứ trong tuần và độ tuổi từng bé (hàng tô xanh là bé đang chọn):</p>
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
                  <tr class="${activeProfile && activeProfile.band.id === b.id ? "active-band" : ""}">
                    <td>${escapeHtml(b.label)}</td>
                    <td>${escapeHtml(b.weekdayTime)}</td>
                    <td>${escapeHtml(b.weekendTime)}</td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    // Sub-tab: profiles
    return `
      ${renderParentMiniBar()}
      ${subBar}
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <span class="tag tag-blue">👶 Con của ${escapeHtml(parent.name)}</span>
            <h2>Danh sách các Bé (${profiles.length} bé)</h2>
          </div>
          <button class="btn btn-primary btn-sm" onclick="App.startCreateProfile()">➕ Tạo tài khoản bé</button>
        </div>

        ${
          profiles.length
            ? profiles
                .map((p) => {
                  const pState = getPState(p.id);
                  const lessonsCount = getAvailableLessons(p, pState).length;
                  return `
                    <div class="quiz-q" style="${activeProfile && p.id === activeProfile.id ? "border-color:var(--primary); background:#f8fbff;" : ""}">
                      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                        <div>
                          <div style="font-weight:800; font-size:15px;">${escapeHtml(p.displayName)}</div>
                          <div class="muted" style="font-size:12px;">${escapeHtml(p.genderLabel)} • ${p.pin ? `🔐 PIN: <strong>${escapeHtml(p.pin)}</strong>` : "🔓 Không khóa"} • Sinh: ${escapeHtml(p.dob || "")}</div>
                        </div>
                        <span class="tag tag-green" style="white-space:nowrap; flex-shrink:0;">${p.screenAllowed ? `${lessonsCount} bài` : "Không màn hình"}</span>
                      </div>
                      <div style="font-size:12px; margin:6px 0;" class="muted">
                        ⏱️ ${escapeHtml(p.weekdayTime)} (ngày thường) • ${escapeHtml(p.weekendTime)} (cuối tuần)
                      </div>
                      ${
                        p.interestLabels.length
                          ? `<div class="chip-row" style="margin-bottom:6px;">${p.interestLabels
                              .map((lbl) => `<span class="tag tag-amber">${escapeHtml(lbl)}</span>`)
                              .join("")}</div>`
                          : ""
                      }
                      ${
                        p.aiPersonalityProfile
                          ? `<div class="tier-box tier-now" style="margin-bottom:8px;">
                              <div class="tier-title">🧠 Chân dung Cá tính (AI):</div>
                              <p style="font-size:12.5px; margin-bottom:4px;"><strong>${escapeHtml(p.aiPersonalityProfile.headline)}</strong></p>
                              <p style="font-size:12px; margin-bottom:2px;">• <strong>Mạnh:</strong> ${escapeHtml((p.aiPersonalityProfile.strengths || []).join("; "))}</p>
                              <p style="font-size:12px; margin-bottom:2px;">• <strong>Cần nâng đỡ:</strong> ${escapeHtml((p.aiPersonalityProfile.watchouts || []).join("; "))}</p>
                              <p style="font-size:12px; margin-bottom:0;">• <strong>5 chủ đề gợi ý:</strong> ${escapeHtml((p.aiPersonalityProfile.nextTopics || []).join(" • "))}</p>
                            </div>`
                          : ""
                      }
                      <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button class="btn btn-outline btn-sm" onclick="App.selectProfile('${p.id}')">${activeProfile && p.id === activeProfile.id ? "✅ Đang chọn" : "👉 Chọn"}</button>
                        <button class="btn btn-outline btn-sm" onclick="App.startEditProfile('${p.id}')">✏️ Sửa</button>
                        <button class="btn btn-primary btn-sm" ${aiBusyPersonalityId === p.id ? "disabled" : ""} onclick="App.analyzeProfilePersonality('${p.id}')">
                          ${aiBusyPersonalityId === p.id ? "⏳ Đang phân tích..." : "🧠 AI Cá tính"}
                        </button>
                        <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.deleteProfile('${p.id}')">🗑️</button>
                      </div>
                    </div>
                  `;
                })
                .join("")
            : `<div class="theory-box" style="margin-top:10px;">Bạn chưa tạo hồ sơ bé nào. Hãy bấm <strong>➕ Tạo tài khoản bé</strong> ở góc trên để thêm con của bạn nhé!</div>`
        }
      </div>
    `;
  }

  // ---- TAB 3: CỐ VẤN AI (Hỏi Cố vấn | Kho Lưu sau) ----
  function renderParentAdvisor() {
    const profile = getProfile();
    const sub = parentSubTabs.advisor || "ask";
    const subBar = renderSubTabs("advisor", [
      { id: "ask", label: "🔍 Hỏi Cố vấn" },
      { id: "saved", label: "🗂️ Kho Lưu sau" }
    ]);

    if (!profile) {
      return `
        ${renderParentMiniBar()}
        <div class="card" style="text-align:center;">
          <h2>Cần tạo ít nhất 1 hồ sơ bé</h2>
          <p class="muted">Cố vấn sẽ phân tích chủ đề dựa trên đúng độ tuổi và cá tính của bé.</p>
          <button class="btn btn-primary" onclick="App.goCreateFirstChild()">➕ Tạo hồ sơ bé ngay</button>
        </div>
      `;
    }

    const pState = getPState();
    const evalRes = state.lastEvaluation;
    const hasKey = Boolean((state.geminiApiKey || "").trim());
    const activeModel = state.geminiModel || "gemini-4-hydrogen";

    if (sub === "saved") {
      const aiLessons = pState.aiLessons || [];
      return `
        ${renderParentMiniBar()}
        ${subBar}
        <div class="card">
          <span class="tag tag-violet">🗂️ Kho Ý tưởng đã lưu cho ${escapeHtml(profile.name)}</span>
          <h2>Chủ đề để dành cho Tuổi lớn hơn</h2>
          ${
            pState.savedFutureTopics.length
              ? pState.savedFutureTopics.map((t) => `<p class="muted">• ${escapeHtml(t)}</p>`).join("")
              : `<p class="muted">Chưa có chủ đề nào được lưu. Khi hỏi Cố vấn ở tab bên cạnh, bạn có thể bấm "Lưu phần Để sau".</p>`
          }
        </div>
        ${
          aiLessons.length
            ? `<div class="card">
                <h3>🤖 Bài học AI riêng của ${escapeHtml(profile.name)} (${aiLessons.length} bài)</h3>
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
      `;
    }

    return `
      ${renderParentMiniBar()}
      ${subBar}
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
          <span class="tag tag-violet">🧭 Cố vấn cho ${escapeHtml(profile.displayName)}</span>
          <button class="chip-btn" style="font-size:11px;" onclick="App.goToAiSettings()">
            ${hasKey ? `🟢 AI: ${escapeHtml(activeModel)}` : "⚪ Offline • Cài AI Key"}
          </button>
        </div>
        <p class="muted">Nhập chủ đề muốn dạy con — hệ thống sẽ cân nhắc theo độ tuổi <strong>${escapeHtml(profile.ageInfo.displayAge)}</strong> xem phần nào nên dạy ngay hay để sau.</p>

        <div class="chip-row">
          <button class="chip-btn" onclick="App.fillTopicSample('Đồng tiền: cách sử dụng, lý do dùng tiền, cách quản lý tiền, lợi ích và nguy cơ của bé khi dùng tiền')">💰 Đồng tiền</button>
          <button class="chip-btn" onclick="App.fillTopicSample('Cách sử dụng mạng xã hội, YouTube và game an toàn')">📱 Mạng &amp; Game</button>
          <button class="chip-btn" onclick="App.fillTopicSample('Hiểu về luật lệ, công bằng và kỹ năng tranh biện')">⚖️ Luật lệ</button>
        </div>

        <textarea id="topicProposalInput" rows="3" placeholder="Nhập chủ đề muốn hỏi Cố vấn...">${escapeHtml(state.lastTopicInput)}</textarea>
        <button class="btn btn-primary" ${aiBusyEval ? "disabled" : ""} onclick="App.evaluateTopicInput()">
          ${aiBusyEval ? '<span class="spinner-inline"></span> Đang phân tích bằng AI...' : hasKey ? `🤖 Phân tích bằng ${escapeHtml(activeModel)}` : "🔍 Phân tích Thời điểm Phù hợp (Offline)"}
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
                  <div class="tier-title">🟢 NÊN ĐƯA VÀO NGAY (${escapeHtml(profile.ageInfo.displayAge)})</div>
                  <ul class="tier-list">${evalRes.now.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
                </div>`
              : ""
          }
          ${
            evalRes.caution.length
              ? `<div class="tier-box tier-caution">
                  <div class="tier-title">🟡 ĐƯA VÀO CÓ ĐIỀU KIỆN / LƯU Ý</div>
                  <ul class="tier-list">${evalRes.caution.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
                </div>`
              : ""
          }
          ${
            evalRes.later.length
              ? `<div class="tier-box tier-later">
                  <div class="tier-title">🟣 NÊN ĐỂ SAU</div>
                  <ul class="tier-list">${evalRes.later.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
                </div>`
              : ""
          }

          ${
            hasKey && profile.screenAllowed
              ? `<button class="btn btn-primary" style="margin-bottom:8px;" ${aiBusyLesson ? "disabled" : ""} onclick="App.generateLessonFromAdvisor()">
                  ${aiBusyLesson ? '<span class="spinner-inline"></span> Đang soạn bài 5 bước...' : "✨ Tạo 1 Bài học 5 bước bằng AI cho chủ đề này"}
                </button>`
              : ""
          }
          ${
            evalRes.canInjectMoney
              ? `<button class="btn btn-emerald" onclick="App.injectMoneyLessons()">➕ Thêm 3 bài 'Đồng tiền &amp; Nhân cách'</button>`
              : `<button class="btn btn-outline" onclick="App.saveTopicForLater()">📌 Lưu vào Kho Tuổi lớn hơn</button>`
          }
        </div>`
          : ""
      }
    `;
  }

  // ---- TAB 4: TÀI KHOẢN & CÀI ĐẶT (Phụ Huynh & CCCD | Kết nối AI | Sao lưu .json) ----
  function renderParentAccount() {
    const parent = getActiveParent();
    const sub = parentSubTabs.account || "parent";
    const subBar = renderSubTabs("account", [
      { id: "parent", label: "👤 Phụ Huynh" },
      { id: "ai", label: "🤖 Kết nối AI" },
      { id: "backup", label: "💾 Sao lưu" }
    ]);

    if (sub === "ai") {
      const hasKey = Boolean((state.geminiApiKey || "").trim());
      const activeModel = state.geminiModel || "gemini-4-hydrogen";
      const presetModels = ["gemini-4-hydrogen", "gemini-2.5-pro", "gemini-2.5-flash"];
      const modelChoices = Array.from(new Set([activeModel, ...presetModels, ...(state.detectedModels || [])]));
      return `
        ${renderParentMiniBar()}
        ${subBar}
        <div class="card">
          <div class="ai-status-box" style="margin-bottom:0;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
              <span class="tag ${hasKey ? "tag-green" : "tag-amber"}">
                ${hasKey ? "🟢 Đã kết nối AI thật" : "⚪ Chế độ Offline"}
              </span>
              <span style="font-size:11.5px; font-weight:700; color:#5b21b6;">Model: ${escapeHtml(activeModel)}</span>
            </div>
            <p class="muted" style="font-size:12.5px; margin-bottom:8px;">
              Dán Gemini API Key từ Google AI Studio để kích hoạt Cố vấn AI, Phân tích cá tính và Tự soạn bài hàng ngày. Key chỉ lưu cục bộ trên trình duyệt máy này.
            </p>
            <input type="password" id="geminiKeyInput" value="${escapeHtml(state.geminiApiKey || "")}" placeholder="Dán Gemini API Key (AIza...)" style="margin-bottom:8px;" />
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
                     <button class="btn btn-outline btn-sm" onclick="App.detectGeminiModels()">🔄 Dò model</button>
                     <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.clearGeminiKey()">🗑️ Xóa Key</button>`
                  : ""
              }
            </div>
            ${aiStatusNote ? `<div class="muted" style="font-size:12px; margin-top:8px; word-break:break-word;">${escapeHtml(aiStatusNote)}</div>` : ""}
          </div>
        </div>
      `;
    }

    if (sub === "backup") {
      return `
        ${renderParentMiniBar()}
        ${subBar}
        <div class="card">
          <span class="tag tag-green">💾 Sao lưu &amp; Chuyển dữ liệu</span>
          <h2>Xuất &amp; Nhập Tiến trình Học (.json)</h2>
          <p class="muted">Lưu dự phòng hoặc chuyển toàn bộ tài khoản phụ huynh, hồ sơ các bé, điểm số, quà tự chọn và kho bài AI sang điện thoại/máy tính khác (tự lọc bỏ Gemini API Key để bảo mật).</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
            <button class="btn btn-emerald btn-sm" onclick="App.exportBackupJson()">📥 Xuất file sao lưu (.json)</button>
            <label class="btn btn-outline btn-sm" style="cursor:pointer; margin:0;">
              📤 Nhập file sao lưu
              <input type="file" accept="application/json,.json" style="display:none;" onchange="App.importBackupJson(event)" />
            </label>
          </div>
        </div>
      `;
    }

    // Sub-tab: parent account & CCCD
    const isDefaultCccd = parent.cccd === DEFAULT_CCCD;
    return `
      ${renderParentMiniBar()}
      ${subBar}
      <div class="card">
        <span class="tag tag-violet">👤 Tài khoản đang đăng nhập</span>
        <h2>${escapeHtml(parent.name)}</h2>
        <p class="muted">Số CCCD khôi phục: <strong>${escapeHtml(maskCccd(parent.cccd))}</strong> • Quản lý <strong>${getParentChildrenRaw(parent.id).length} bé</strong></p>
        ${
          isDefaultCccd
            ? `<div class="quiz-feedback try" style="margin-bottom:10px;">⚠️ Bạn đang dùng số CCCD tạm (12 số 0). Hãy cập nhật <strong>12 số CCCD thật</strong> bên dưới để có thể lấy lại mật khẩu khi quên!</div>`
            : ""
        }

        <label class="form-label">Tên Phụ Huynh</label>
        <input type="text" id="editParentNameInput" value="${escapeHtml(parent.name)}" placeholder="Tên Phụ Huynh" />

        <label class="form-label">Số CCCD (12 chữ số — dùng khi quên mật khẩu)</label>
        <input type="text" id="editParentCccdInput" maxlength="12" inputmode="numeric" value="${isDefaultCccd ? "" : escapeHtml(parent.cccd)}" placeholder="Nhập đủ 12 chữ số CCCD" />

        <button class="btn btn-emerald btn-sm" onclick="App.updateCurrentParentInfo()">💾 Lưu tên &amp; CCCD</button>

        <div style="margin-top:14px; padding-top:12px; border-top:1px dashed var(--border);">
          <label class="form-label" style="margin-top:0;">Đổi Mật khẩu (PIN 4 chữ số)</label>
          <div style="display:flex; gap:8px; align-items:center;">
            <input type="password" id="newPinInput" maxlength="4" inputmode="numeric" placeholder="Nhập 4 số PIN mới" style="margin-bottom:0;" />
            <button class="btn btn-primary btn-sm" onclick="App.changeParentPin()">Đổi PIN</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div>
            <span class="tag tag-blue">👨‍👩‍👧‍👦 Tất cả Tài khoản Phụ Huynh (${state.parents.length})</span>
            <h2>Quản lý / Chuyển Phụ Huynh</h2>
          </div>
          <button class="btn btn-emerald btn-sm" onclick="App.openRegisterNewParent()">➕ Lập tài khoản</button>
        </div>
        <p class="muted">Mỗi tài khoản phụ huynh có danh sách con, quà đổi điểm và mật khẩu riêng.</p>
        ${state.parents
          .map(
            (pa) => `
            <div class="reward-item" style="${pa.id === parent.id ? "border-color:var(--primary); background:var(--primary-soft);" : ""}">
              <div>
                <div style="font-weight:700; font-size:13.5px;">👤 ${escapeHtml(pa.name)} ${pa.id === parent.id ? "(Đang dùng)" : ""}</div>
                <div class="muted" style="font-size:12px;">CCCD: ${escapeHtml(maskCccd(pa.cccd))} • ${getParentChildrenRaw(pa.id).length} bé</div>
              </div>
              <div style="display:flex; gap:6px;">
                ${
                  pa.id !== parent.id
                    ? `<button class="btn btn-outline btn-sm" onclick="App.switchToParentLogin('${pa.id}')">Đăng nhập</button>
                       <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.deleteParentAccount('${pa.id}')">🗑️</button>`
                    : ""
                }
              </div>
            </div>`
          )
          .join("")}
      </div>
    `;
  }

  function render() {
    renderHeader();
    renderBottomNav();
    const main = document.getElementById("mainContent");

    if (state.mode === "child") {
      if (pendingLoginChildId) {
        const pendingProfile = getChildByIdEnriched(pendingLoginChildId);
        if (pendingProfile) {
          main.innerHTML = renderChildPinLockScreen(pendingProfile);
          return;
        }
        pendingLoginChildId = null;
      }
      if (!loggedInChildId) {
        main.innerHTML = renderChildChooserScreen();
        return;
      }
      const loggedProfile = getChildByIdEnriched(loggedInChildId);
      if (!loggedProfile) {
        loggedInChildId = null;
        main.innerHTML = renderChildChooserScreen();
        return;
      }
      if (state.childTab === "today") {
        main.innerHTML = renderChildToday();
      } else if (state.childTab === "roadmap") {
        main.innerHTML = renderChildRoadmap();
      } else {
        main.innerHTML = renderChildRewards();
      }
    } else if (!parentUnlocked) {
      main.innerHTML = renderParentAuthScreen();
    } else {
      if (state.parentTab === "overview") main.innerHTML = renderParentOverview();
      else if (state.parentTab === "kids") main.innerHTML = renderParentKids();
      else if (state.parentTab === "advisor") main.innerHTML = renderParentAdvisor();
      else main.innerHTML = renderParentAccount();
    }
  }

  // ==================== PUBLIC CONTROLLER ====================
  window.App = {
    setMode(m) {
      if (m === "child") {
        parentUnlocked = false;
        parentAuthView = "login";
        pinBuffer = "";
        pinError = false;
        editingProfileId = null;
        draftProfile = null;
        // Khi quay về Góc Bé, đưa về cổng chọn tên bé để đăng nhập sạch sẽ
        loggedInChildId = null;
        pendingLoginChildId = null;
        unlockedChildIds = {};
        childPinBuffer = "";
        childPinError = false;
      } else {
        loginTargetParentId = state.activeParentId;
        parentAuthView = "login";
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
      parentAuthView = "login";
      loginTargetParentId = state.activeParentId;
      pinBuffer = "";
      pinError = false;
      editingProfileId = null;
      draftProfile = null;
      showToast("🔒 Đã khóa Góc Phụ Huynh!");
      render();
    },
    setParentAuthView(view) {
      parentAuthView = view;
      pinBuffer = "";
      pinError = false;
      render();
      window.scrollTo({ top: 0 });
    },
    selectLoginTargetParent(pid) {
      loginTargetParentId = pid;
      pinBuffer = "";
      pinError = false;
      render();
    },
    openRegisterNewParent() {
      parentUnlocked = false;
      parentAuthView = "register";
      state.mode = "parent";
      render();
      window.scrollTo({ top: 0 });
    },
    switchToParentLogin(pid) {
      parentUnlocked = false;
      parentAuthView = "login";
      loginTargetParentId = pid;
      pinBuffer = "";
      pinError = false;
      render();
      window.scrollTo({ top: 0 });
    },
    registerParentAccount() {
      const name = ((document.getElementById("regParentName") || {}).value || "").trim();
      const cccd = ((document.getElementById("regParentCccd") || {}).value || "").trim();
      const pin = ((document.getElementById("regParentPin") || {}).value || "").trim();
      const pin2 = ((document.getElementById("regParentPinConfirm") || {}).value || "").trim();

      if (!name) {
        showToast("Vui lòng nhập họ tên Phụ Huynh!");
        return;
      }
      if (!/^\d{12}$/.test(cccd)) {
        showToast("Số CCCD phải gồm đúng 12 chữ số!");
        return;
      }
      if (state.parents.some((pa) => pa.cccd === cccd)) {
        showToast("Số CCCD này đã được đăng ký cho một tài khoản khác!");
        return;
      }
      if (!/^\d{4}$/.test(pin)) {
        showToast("Mật khẩu phải gồm đúng 4 chữ số!");
        return;
      }
      if (pin !== pin2) {
        showToast("Mật khẩu nhập lại không khớp!");
        return;
      }

      const newParent = {
        id: "parent_" + Date.now(),
        name,
        cccd,
        pin,
        customRewards: AppData.rewards.map((r) => ({ ...r })),
        createdAt: getTodayStr()
      };
      state.parents.push(newParent);
      state.activeParentId = newParent.id;
      loginTargetParentId = newParent.id;
      state.activeProfileId = null;
      unlockedChildIds = {};
      parentUnlocked = true;
      parentAuthView = "login";
      state.parentTab = "kids";
      parentSubTabs.kids = "profiles";
      saveState();
      showToast(`🎉 Đã tạo tài khoản Phụ Huynh "${name}"! Hãy thêm hồ sơ con của bạn.`);
      render();
      window.scrollTo({ top: 0 });
    },
    recoverParentPasswordByCccd() {
      const selEl = document.getElementById("forgotParentSelect");
      const targetId = selEl ? selEl.value : loginTargetParentId;
      const cccd = ((document.getElementById("forgotCccdInput") || {}).value || "").trim();
      const newPin = ((document.getElementById("forgotNewPin") || {}).value || "").trim();
      const confirmPin = ((document.getElementById("forgotNewPinConfirm") || {}).value || "").trim();

      const parent = state.parents.find((pa) => pa.id === targetId);
      if (!parent) return;

      if (!/^\d{12}$/.test(cccd)) {
        showToast("Vui lòng nhập đủ 12 chữ số CCCD!");
        return;
      }
      if (parent.cccd !== cccd) {
        showToast("❌ Số CCCD không khớp với tài khoản này!");
        return;
      }
      if (!/^\d{4}$/.test(newPin)) {
        showToast("Mật khẩu mới phải gồm đúng 4 chữ số!");
        return;
      }
      if (newPin !== confirmPin) {
        showToast("Mật khẩu mới nhập lại không khớp!");
        return;
      }

      parent.pin = newPin;
      state.activeParentId = parent.id;
      loginTargetParentId = parent.id;
      const owned = getParentChildrenRaw(parent.id);
      state.activeProfileId = owned.length ? owned[0].id : null;
      parentUnlocked = true;
      parentAuthView = "login";
      saveState();
      showToast(`✅ Xác minh CCCD thành công! Đã đổi mật khẩu cho ${parent.name}.`);
      render();
      window.scrollTo({ top: 0 });
    },
    updateCurrentParentInfo() {
      const parent = getActiveParent();
      const name = ((document.getElementById("editParentNameInput") || {}).value || "").trim();
      const cccd = ((document.getElementById("editParentCccdInput") || {}).value || "").trim();
      if (!name) {
        showToast("Tên Phụ Huynh không được để trống!");
        return;
      }
      if (!/^\d{12}$/.test(cccd)) {
        showToast("Số CCCD phải gồm đúng 12 chữ số!");
        return;
      }
      if (state.parents.some((pa) => pa.id !== parent.id && pa.cccd === cccd)) {
        showToast("Số CCCD này đã thuộc về tài khoản phụ huynh khác!");
        return;
      }
      parent.name = name;
      parent.cccd = cccd;
      saveState();
      showToast("✅ Đã cập nhật tên & số CCCD khôi phục!");
      render();
    },
    deleteParentAccount(pid) {
      if (state.parents.length <= 1 || pid === state.activeParentId) return;
      const removedChildIds = state.profiles.filter((c) => c.ownerParentId === pid).map((c) => c.id);
      removedChildIds.forEach((cid) => delete state.byProfile[cid]);
      state.profiles = state.profiles.filter((c) => c.ownerParentId !== pid);
      state.parents = state.parents.filter((pa) => pa.id !== pid);
      saveState();
      showToast("🗑️ Đã xóa tài khoản phụ huynh đó.");
      render();
    },
    pressPinKey(digit) {
      if (pinBuffer.length >= 4) return;
      pinError = false;
      pinBuffer += digit;
      if (pinBuffer.length === 4) {
        const target = getLoginTargetParent();
        if (pinBuffer === target.pin) {
          state.activeParentId = target.id;
          const owned = getParentChildrenRaw(target.id);
          if (!owned.some((c) => c.id === state.activeProfileId)) {
            state.activeProfileId = owned.length ? owned[0].id : null;
          }
          unlockedChildIds = {};
          parentUnlocked = true;
          pinBuffer = "";
          pinError = false;
          saveState();
          showToast(`🔓 Xin chào ${target.name}!`);
        } else {
          pinError = true;
          render();
          setTimeout(() => {
            pinBuffer = "";
            pinError = false;
            if (state.mode === "parent" && !parentUnlocked && parentAuthView === "login") render();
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
      getActiveParent().pin = val;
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
    setParentSubTab(mainTab, subTab) {
      parentSubTabs[mainTab] = subTab;
      editingProfileId = null;
      draftProfile = null;
      render();
      window.scrollTo({ top: 0 });
    },
    goCreateFirstChild() {
      state.parentTab = "kids";
      parentSubTabs.kids = "profiles";
      this.startCreateProfile();
    },
    goToAiSettings() {
      state.parentTab = "account";
      parentSubTabs.account = "ai";
      render();
      window.scrollTo({ top: 0 });
    },
    setChildLoginParentFilter(pid) {
      childLoginParentFilter = pid || "ALL";
      render();
    },
    chooseChildToLogin(childId) {
      const raw = state.profiles.find((c) => c.id === childId);
      if (!raw) return;
      const ownerId = raw.ownerParentId || state.parents[0].id;
      state.activeParentId = ownerId;
      state.activeProfileId = raw.id;
      state.childTab = "today";
      childPinBuffer = "";
      childPinError = false;

      if (raw.pin && /^\d{4}$/.test(raw.pin)) {
        pendingLoginChildId = raw.id;
        loggedInChildId = null;
      } else {
        pendingLoginChildId = null;
        loggedInChildId = raw.id;
        unlockedChildIds[raw.id] = true;
        showToast(`👋 Chào ${raw.name}! Chúc con học vui!`);
      }
      saveState();
      render();
      window.scrollTo({ top: 0 });
    },
    cancelChildLogin() {
      pendingLoginChildId = null;
      childPinBuffer = "";
      childPinError = false;
      render();
      window.scrollTo({ top: 0 });
    },
    logoutChildAccount() {
      loggedInChildId = null;
      pendingLoginChildId = null;
      unlockedChildIds = {};
      childPinBuffer = "";
      childPinError = false;
      showToast("🔒 Đã đăng xuất tài khoản bé! Chọn tên bé để đăng nhập.");
      render();
      window.scrollTo({ top: 0 });
    },
    pressChildPinKey(digit) {
      const profile = getChildByIdEnriched(pendingLoginChildId);
      if (!profile || childPinBuffer.length >= 4) return;
      childPinError = false;
      childPinBuffer += digit;
      if (childPinBuffer.length === 4) {
        if (childPinBuffer === profile.pin) {
          unlockedChildIds[profile.id] = true;
          loggedInChildId = profile.id;
          pendingLoginChildId = null;
          state.activeParentId = profile.ownerParentId || state.parents[0].id;
          state.activeProfileId = profile.id;
          state.childTab = "today";
          childPinBuffer = "";
          childPinError = false;
          saveState();
          showToast(`🔓 Chào ${profile.name}! Chúc con học vui!`);
        } else {
          childPinError = true;
          render();
          setTimeout(() => {
            childPinBuffer = "";
            childPinError = false;
            if (state.mode === "child" && pendingLoginChildId) render();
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
      this.logoutChildAccount();
    },
    selectProfile(id) {
      if (state.activeProfileId !== id) {
        if (state.mode === "child") unlockedChildIds = {};
        state.lastEvaluation = null;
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
        ownerParentId: getActiveParent().id,
        name: "",
        gender: "boy",
        pin: "",
        avatar: "🧒",
        dob: "2018-10-03",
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
      draftProfile[field] = arr.includes(itemId) ? arr.filter((x) => x !== itemId) : [...arr, itemId];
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
      draftProfile.ownerParentId = draftProfile.ownerParentId || getActiveParent().id;

      if (editingProfileId === "NEW") {
        state.profiles.push({ ...draftProfile });
        state.byProfile[draftProfile.id] = defaultProfileState();
        state.activeProfileId = draftProfile.id;
        showToast(`🎉 Đã tạo hồ sơ cho ${name} và tự xếp lộ trình!`);
      } else {
        const idx = state.profiles.findIndex((p) => p.id === editingProfileId);
        if (idx >= 0) state.profiles[idx] = { ...draftProfile };
        const pState = getPState(draftProfile.id);
        const updatedLessons = getAvailableLessons(Advisor.enrichProfile(draftProfile), pState);
        if (updatedLessons.length && !updatedLessons.some((l) => l.id === pState.currentLessonId)) {
          pState.currentLessonId = updatedLessons[0].id;
          pState.currentStep = 0;
        }
        showToast(`✅ Đã cập nhật hồ sơ cho ${name}!`);
      }

      editingProfileId = null;
      draftProfile = null;
      saveState();
      render();
      window.scrollTo({ top: 0 });
    },
    deleteProfile(id) {
      state.profiles = state.profiles.filter((p) => p.id !== id);
      delete state.byProfile[id];
      const remaining = getParentChildrenRaw();
      if (state.activeProfileId === id) {
        state.activeProfileId = remaining.length ? remaining[0].id : null;
      }
      saveState();
      showToast("🗑️ Đã xóa hồ sơ bé.");
      render();
    },
    toggleDayType() {
      const autoType = getLiveDateTimeInfo().autoDayType;
      if (!state.dayTypeMode || state.dayTypeMode === "auto") {
        state.dayTypeMode = autoType === "weekday" ? "weekend" : "weekday";
        showToast(
          state.dayTypeMode === "weekend"
            ? "🌞 Đã chuyển tạm sang thời lượng Nghỉ lễ / Cuối tuần!"
            : "📅 Đã chuyển tạm sang thời lượng Ngày thường!"
        );
      } else {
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
      lesson.quiz.forEach((_, idx) => delete pState.quizAnswers[`${lessonId}_q${idx}`]);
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
      showToast(`🔄 Đã reset "${lesson.dayLabel}" và hoàn lại điểm!`);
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
      if (!profile) return;
      const keepMoney = getPState().moneySeriesAdded;
      const fresh = defaultProfileState();
      fresh.moneySeriesAdded = keepMoney;
      state.byProfile[profile.id] = fresh;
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
      const parent = getActiveParent();
      if (!Array.isArray(parent.customRewards) || !parent.customRewards.length) {
        parent.customRewards = AppData.rewards.map((r) => ({ ...r }));
      }
      if (editingRewardId) {
        const idx = parent.customRewards.findIndex((r) => r.id === editingRewardId);
        if (idx >= 0) parent.customRewards[idx] = { id: editingRewardId, title, cost, icon: draftRewardIcon || "🎁" };
        showToast("✅ Đã cập nhật phần quà!");
      } else {
        parent.customRewards.push({ id: "rw_" + Date.now(), title, cost, icon: draftRewardIcon || "🎁" });
        showToast("🎁 Đã thêm phần quà mới!");
      }
      editingRewardId = null;
      draftRewardIcon = "🎁";
      saveState();
      render();
    },
    deleteReward(rewardId) {
      const parent = getActiveParent();
      if (!Array.isArray(parent.customRewards) || parent.customRewards.length <= 1) {
        showToast("Cần giữ lại ít nhất 1 phần quà!");
        return;
      }
      parent.customRewards = parent.customRewards.filter((r) => r.id !== rewardId);
      if (editingRewardId === rewardId) editingRewardId = null;
      saveState();
      showToast("🗑️ Đã xóa phần quà.");
      render();
    },
    resetDefaultRewards() {
      getActiveParent().customRewards = AppData.rewards.map((r) => ({ ...r }));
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
        showToast("Đã chỉnh tuần tới: Giảm chữ, tăng hình ảnh!");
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
      if (el && el.value.trim()) pState.checkinFeedbackHistory.push(el.value.trim());
      pState.checkinDismissedForCycle = true;
      saveState();
      showToast("Đã lưu ghi chú đánh giá định kỳ 2 tuần!");
      render();
    },
    goToAdvisor() {
      state.parentTab = "advisor";
      parentSubTabs.advisor = "ask";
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
      aiStatusNote = "⏳ Đang dò danh sách model khả dụng...";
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
          aiStatusNote = `✅ Tìm thấy ${models.length} model! Đã tự chọn: ${preferred}.`;
        } else {
          aiStatusNote = `✅ Tìm thấy ${models.length} model khả dụng.`;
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
    async analyzeProfilePersonality(profileId) {
      if (!state.geminiApiKey) {
        showToast("🔑 Hãy dán Gemini API Key trong ⚙️ Tài Khoản → 🤖 Kết nối AI trước nhé!");
        this.goToAiSettings();
        return;
      }
      const idx = state.profiles.findIndex((p) => p.id === profileId);
      if (idx < 0) return;
      const enriched = Advisor.enrichProfile(state.profiles[idx]);
      const pState = getPState(profileId);

      aiBusyPersonalityId = profileId;
      render();
      try {
        const analysis = await Advisor.analyzeChildPersonalityWithAI(state.geminiApiKey, enriched, pState, state.geminiModel);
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
        showToast("🔑 Hãy dán Gemini API Key trong ⚙️ Tài Khoản → 🤖 Kết nối AI trước nhé!");
        this.goToAiSettings();
        return;
      }
      if (aiBusyDaily) return;

      const profile = getProfile();
      if (!profile) return;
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
        showToast(`✨ Đã tạo bài mới "${newLesson.title}" vào Kho chung!`);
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
    async evaluateTopicInput() {
      const el = document.getElementById("topicProposalInput");
      const val = el ? el.value : state.lastTopicInput;
      state.lastTopicInput = val;
      const profile = getProfile();
      if (!profile) return;

      if ((state.geminiApiKey || "").trim()) {
        aiBusyEval = true;
        render();
        try {
          state.lastEvaluation = await Advisor.evaluateTopicWithAI(state.geminiApiKey, val, profile, getPState(), state.geminiModel);
          aiStatusNote = `✅ Đã phân tích bằng ${state.geminiModel || "gemini-4-hydrogen"}.`;
          showToast("🤖 Đã phân tích chủ đề bằng AI thật!");
        } catch (err) {
          aiStatusNote = `⚠️ Lỗi AI (${err.message}) — đã dùng bản Offline.`;
          state.lastEvaluation = Advisor.evaluateTopic(val, profile, getPState());
          showToast("Lỗi gọi Gemini API — chuyển sang chế độ Offline.");
        } finally {
          aiBusyEval = false;
          saveState();
          render();
        }
        return;
      }

      state.lastEvaluation = Advisor.evaluateTopic(val, profile, getPState());
      saveState();
      render();
    },
    async generateLessonFromAdvisor() {
      if (!state.geminiApiKey || aiBusyLesson) return;
      const profile = getProfile();
      if (!profile) return;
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
        showToast(`✨ Đã tạo bài "${newLesson.title}" vào Kho chung & Lộ trình!`);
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
      showToast("🎉 Đã thêm 3 bài 'Đồng tiền & Nhân cách' vào Lộ trình!");
      render();
    },
    saveTopicForLater() {
      const pState = getPState();
      if (state.lastTopicInput && !pState.savedFutureTopics.includes(state.lastTopicInput)) {
        pState.savedFutureTopics.push(state.lastTopicInput);
      }
      saveState();
      showToast("📌 Đã lưu chủ đề vào Kho Tuổi lớn hơn!");
      render();
    },
    rateOpenQuestion(lessonId, stars) {
      const pState = getPState();
      pState.parentRatings[lessonId] = stars;
      saveState();
      showToast(`Đã chấm ${stars} sao cho câu trả lời của con!`);
      render();
    },
    onPickOpenQLesson(lessonId) {
      editingOpenQLessonId = lessonId;
      render();
    },
    startEditOpenQuestion(lessonId) {
      editingOpenQLessonId = lessonId;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => {
        const el = document.getElementById("openQTextInput");
        if (el) el.focus();
      }, 100);
    },
    cancelEditOpenQuestion() {
      editingOpenQLessonId = null;
      render();
    },
    saveCustomOpenQuestion() {
      const selEl = document.getElementById("openQLessonSelect");
      const textEl = document.getElementById("openQTextInput");
      const rubEl = document.getElementById("openQRubricInput");
      const lessonId = (selEl ? selEl.value : editingOpenQLessonId) || "";
      const openQuestion = (textEl ? textEl.value : "").trim();
      const parentRubric = (rubEl ? rubEl.value : "").trim();

      if (!lessonId) {
        showToast("Vui lòng chọn ngày/bài học trong tiến trình!");
        return;
      }
      if (!openQuestion) {
        showToast("Vui lòng nhập nội dung câu hỏi mở!");
        return;
      }

      const pState = getPState();
      pState.customOpenQuestions = pState.customOpenQuestions || {};
      pState.customOpenQuestions[lessonId] = {
        openQuestion,
        parentRubric: parentRubric || "Đánh giá 1–5 sao theo chiều sâu suy nghĩ và sự chân thành của con.",
        updatedAt: getTodayStr()
      };
      editingOpenQLessonId = null;
      saveState();
      showToast("✅ Đã lưu câu hỏi mở vào ngày đã chọn trong tiến trình!");
      render();
    },
    deleteCustomOpenQuestion(lessonId) {
      const pState = getPState();
      if (pState.customOpenQuestions && pState.customOpenQuestions[lessonId]) {
        delete pState.customOpenQuestions[lessonId];
      }
      if (editingOpenQLessonId === lessonId) editingOpenQLessonId = null;
      saveState();
      showToast("🔄 Đã xóa câu hỏi tùy chỉnh / khôi phục mặc định của ngày này!");
      render();
    },
    exportBackupJson() {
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
          const existingKey = state.geminiApiKey || "";
          const existingModel = state.geminiModel || "gemini-4-hydrogen";
          state = {
            ...state,
            ...parsed,
            geminiApiKey: parsed.geminiApiKey || existingKey,
            geminiModel: parsed.geminiModel || existingModel
          };
          if (!Array.isArray(state.parents) || !state.parents.length) {
            const defP = createDefaultParent(parsed.parentPin, parsed.customRewards);
            state.parents = [defP];
            state.activeParentId = defP.id;
          }
          state.profiles.forEach((pr) => {
            if (!pr.ownerParentId) pr.ownerParentId = state.parents[0].id;
          });
          Object.keys(state.byProfile).forEach((k) => {
            state.byProfile[k] = ensureProfileShape(state.byProfile[k]);
          });
          saveState();
          showToast("✅ Đã khôi phục toàn bộ dữ liệu thành công!");
          render();
        } catch (err) {
          showToast("❌ Không đọc được file JSON: " + err.message);
        }
      };
      reader.readAsText(file);
    }
  };

  window.addEventListener("keydown", function (e) {
    if (state.mode === "parent" && !parentUnlocked && parentAuthView === "login") {
      if (/^\d$/.test(e.key)) {
        window.App.pressPinKey(e.key);
      } else if (e.key === "Backspace") {
        window.App.backspacePin();
      }
    } else if (state.mode === "child" && pendingLoginChildId) {
      if (/^\d$/.test(e.key)) {
        window.App.pressChildPinKey(e.key);
      } else if (e.key === "Backspace") {
        window.App.backspaceChildPin();
      }
    }
  });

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
