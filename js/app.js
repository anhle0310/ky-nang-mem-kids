(function () {
  const STORAGE_KEY = "la_ban_truong_thanh_v3";
  const DEFAULT_PIN = "1234";
  const DEFAULT_CCCD = "000000000000";
  const DEFAULT_TOPIC_HINT = "Đồng tiền: cách sử dụng, lý do dùng tiền, cách quản lý tiền, lợi ích và nguy cơ của bé khi dùng tiền";
  const REWARD_ICONS = ["🎁", "🍲", "📚", "🍦", "🚲", "🏕️", "🎬", "⚽", "🧩", "🎨", "🏛️", "⭐"];

  // Phiên đăng nhập chỉ giữ trong RAM (tự khóa khi tải lại trang hoặc đổi người)
  let parentUnlocked = false;
  let parentAuthView = "login"; // "login" | "register" | "forgot"
  let loginTargetParentId = null;

  // Cấu trúc 2 tầng khoa học cho Góc Phụ Huynh:
  // Tầng 1 (selectedParentChildId === null): Danh Sách Bé | Cài Đặt Phụ Huynh
  // Tầng 2 (selectedParentChildId !== null): Không gian riêng của bé đang chọn (Tiến Độ | Quà Tặng | Cố Vấn | Hồ Sơ)
  let parentTopTab = "children"; // "children" | "settings"
  let selectedParentChildId = null;
  let parentChildTab = "progress"; // "progress" | "rewards" | "advisor" | "profile"
  let parentSubTabs = {
    progress: "today",   // "today" | "rebuttals" | "openq"
    advisor: "ask",      // "ask" | "bank" | "saved"
    settings: "parent"   // "parent" | "sync" | "ai" | "durations"
  };

  // Phiên đăng nhập của các bé ở Góc Bé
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
  let aiBusyRebuttalKey = null;
  let aiStatusNote = "";
  let syncBusy = false;
  let syncStatusNote = "";
  let syncPushTimer = null;
  const DEVICE_ID_KEY = "hanh_tinh_to_mo_device_id";
  const DEVICE_ID = (() => {
    try {
      let id = localStorage.getItem(DEVICE_ID_KEY);
      if (!id) {
        id = "dev_" + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(DEVICE_ID_KEY, id);
      }
      return id;
    } catch (e) {
      return "dev_local";
    }
  })();
  let editingProfileId = null; // null | "NEW" | "<childId>"
  let draftProfile = null;
  let draftDobParts = null; // { year, month, day, dirty }
  let pendingConfirmModal = null;
  let editingRewardId = null;
  let draftRewardIcon = "🎁";
  let editingOpenQLessonId = null;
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

  function maskCccd(cccd) {
    const clean = String(cccd || "").trim();
    if (clean.length < 4) return "Chưa cập nhật";
    return "********" + clean.slice(-4);
  }

  function defaultProfileState(fallbackRewards) {
    const baseRw =
      Array.isArray(fallbackRewards) && fallbackRewards.length > 0
        ? fallbackRewards.map((r) => ({ ...r }))
        : AppData.rewards.map((r) => ({ ...r }));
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
      quizRebuttals: {},
      rebuttalStars: 0,
      customRewards: baseRw,
      redeemedRewards: [],
      moneySeriesAdded: false,
      checkinDismissedForCycle: false,
      checkinFeedbackHistory: [],
      savedFutureTopics: [],
      lastTopicInput: DEFAULT_TOPIC_HINT,
      lastEvaluation: null,
      aiLessons: [],
      adaptiveSetting: "normal",
      lastCompletedDate: null,
      lastCompletedLessonId: null,
      dailyUnlockOverride: false,
      lessonLogs: [],
      updatedAt: 0,
      lastResetAt: 0
    };
  }

  function ensureProfileShape(p, fallbackRewards) {
    const def = defaultProfileState(fallbackRewards);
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
      quizRebuttals: p.quizRebuttals || {},
      rebuttalStars: p.rebuttalStars || 0,
      customRewards:
        Array.isArray(p.customRewards) && p.customRewards.length > 0
          ? p.customRewards
          : def.customRewards,
      completedLessons: p.completedLessons || [],
      redeemedRewards: p.redeemedRewards || [],
      checkinFeedbackHistory: p.checkinFeedbackHistory || [],
      savedFutureTopics: p.savedFutureTopics || [],
      lastTopicInput: p.lastTopicInput !== undefined ? p.lastTopicInput : DEFAULT_TOPIC_HINT,
      lastEvaluation: p.lastEvaluation || null,
      aiLessons: p.aiLessons || [],
      lessonLogs: Array.isArray(p.lessonLogs) ? p.lessonLogs : [],
      updatedAt: Number(p.updatedAt || 0),
      lastResetAt: Number(p.lastResetAt || 0)
    };
  }

  function defaultCloudSyncConfig() {
    return {
      enabled: false,
      firebaseUrl: "",
      familyCode: "GIADINH-2026",
      authToken: "",
      lastSyncAt: "",
      lastSyncStatus: "",
      pendingPush: false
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

            const owner = parsed.parents.find((pa) => pa.id === pr.ownerParentId) || parsed.parents[0];
            parsed.byProfile[pr.id] = ensureProfileShape(
              parsed.byProfile[pr.id] || {},
              owner ? owner.customRewards : AppData.rewards
            );
          });

          parsed.geminiApiKey = parsed.geminiApiKey || "";
          parsed.geminiModel = parsed.geminiModel || "gemini-4-hydrogen";
          parsed.detectedModels = Array.isArray(parsed.detectedModels) ? parsed.detectedModels : [];
          parsed.sharedLessonBank = Array.isArray(parsed.sharedLessonBank) ? parsed.sharedLessonBank : [];
          parsed.cloudSync = { ...defaultCloudSyncConfig(), ...(parsed.cloudSync || {}) };
          parsed.deletedIds = {
            parents: Array.isArray(parsed.deletedIds && parsed.deletedIds.parents) ? parsed.deletedIds.parents : [],
            profiles: Array.isArray(parsed.deletedIds && parsed.deletedIds.profiles) ? parsed.deletedIds.profiles : []
          };
          parsed.updatedAt = Number(parsed.updatedAt || 0);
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
      byProfile[p.id] = defaultProfileState(AppData.rewards);
    });

    return {
      mode: "child",
      childTab: "today",
      activeParentId: defParent.id,
      activeProfileId: initialProfiles[0].id,
      geminiApiKey: "",
      geminiModel: "gemini-4-hydrogen",
      detectedModels: [],
      sharedLessonBank: [],
      cloudSync: defaultCloudSyncConfig(),
      deletedIds: { parents: [], profiles: [] },
      updatedAt: 0,
      parents: [defParent],
      profiles: initialProfiles,
      byProfile
    };
  }

  let state = loadState();
  loginTargetParentId = state.activeParentId;

  function saveState(opts) {
    const syncCloud = opts && opts.syncCloud;
    const immediate = opts && opts.immediate;
    const notifyPush = opts && opts.notifyPush;
    const touchedChildId = opts && opts.childId;

    if (syncCloud) {
      const now = Date.now();
      state.updatedAt = now;
      if (touchedChildId && state.byProfile[touchedChildId]) {
        state.byProfile[touchedChildId].updatedAt = now;
      } else {
        const active = getProfile();
        if (active && state.byProfile[active.id]) {
          state.byProfile[active.id].updatedAt = now;
        }
      }
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}

    if (syncCloud && state.cloudSync && state.cloudSync.enabled && window.CloudSync) {
      scheduleCloudPush({ immediate: Boolean(immediate), notifyPush: Boolean(notifyPush) });
    }
  }

  function formatSyncClock() {
    const dt = getLiveDateTimeInfo();
    return `${dt.timeLabel} (${dt.dateLabel})`;
  }

  function isCloudSyncReady() {
    return Boolean(
      window.CloudSync &&
        state.cloudSync &&
        state.cloudSync.enabled &&
        state.cloudSync.firebaseUrl &&
        state.cloudSync.familyCode
    );
  }

  function scheduleCloudPush(opts) {
    const immediate = opts && opts.immediate;
    const notifyPush = opts && opts.notifyPush;
    clearTimeout(syncPushTimer);
    if (immediate) {
      performCloudSync({ pushAfterMerge: true, silent: !notifyPush, pushToast: notifyPush });
    } else {
      syncPushTimer = setTimeout(() => {
        performCloudSync({ pushAfterMerge: true, silent: true, pushToast: false });
      }, 650);
    }
  }

  async function performCloudSync(opts) {
    if (!isCloudSyncReady() || syncBusy) return { ok: false };
    const pushAfterMerge = Boolean(opts && opts.pushAfterMerge);
    const silent = Boolean(opts && opts.silent);
    const pushToast = Boolean(opts && opts.pushToast);

    syncBusy = true;
    if (!silent) render();

    try {
      // 1. Tải dữ liệu mới nhất từ server & ghép thông minh (tránh ghi đè giữa 2 máy)
      const pullRes = await CloudSync.pull(state.cloudSync);
      if (!pullRes.ok) {
        if (pushAfterMerge) state.cloudSync.pendingPush = true;
        state.cloudSync.lastSyncStatus = `Lỗi tải server: ${pullRes.error}`;
        saveState();
        if (!silent) showToast(`⚠️ Chưa kết nối được server (${pullRes.error}). Dữ liệu đã lưu trên máy!`);
        return { ok: false, error: pullRes.error };
      }

      if (pullRes.data && typeof pullRes.data === "object") {
        state = CloudSync.mergeCloudIntoLocal(state, pullRes.data, ensureProfileShape);
      }

      const shouldPush = pushAfterMerge || Boolean(state.cloudSync.pendingPush) || !pullRes.data;
      if (shouldPush) {
        const pushRes = await CloudSync.push(state.cloudSync, state, DEVICE_ID);
        if (!pushRes.ok) {
          state.cloudSync.pendingPush = true;
          state.cloudSync.lastSyncStatus = `Lỗi đẩy server: ${pushRes.error}`;
          saveState();
          if (!silent || pushToast) showToast("⚠️ Đã lưu trên máy — sẽ tự đẩy lên server khi có mạng!");
          return { ok: false, error: pushRes.error };
        }
        state.updatedAt = pushRes.updatedAt || Date.now();
        state.cloudSync.pendingPush = false;
      }

      const stamp = formatSyncClock();
      state.cloudSync.lastSyncAt = stamp;
      state.cloudSync.lastSyncStatus = shouldPush
        ? `☁️ Đã đẩy & đồng bộ lúc ${stamp}`
        : `☁️ Đã cập nhật từ server lúc ${stamp}`;
      saveState();

      if (pushToast) {
        showToast("☁️ Đã đẩy kết quả bài học lên server cho Bố/Mẹ theo dõi!");
      } else if (!silent) {
        showToast(`✅ ${state.cloudSync.lastSyncStatus}`);
      }
      return { ok: true };
    } finally {
      syncBusy = false;
      render();
    }
  }

  function getActiveParent() {
    return state.parents.find((p) => p.id === state.activeParentId) || state.parents[0];
  }

  function getLoginTargetParent() {
    return state.parents.find((p) => p.id === loginTargetParentId) || getActiveParent();
  }

  function getParentNameById(parentId) {
    const found = state.parents.find((pa) => pa.id === parentId);
    return found ? found.name : "Phụ Huynh";
  }

  function getParentChildrenRaw(parentId) {
    const pid = parentId || getActiveParent().id;
    return state.profiles.filter((c) => (c.ownerParentId || state.parents[0].id) === pid);
  }

  function getEnrichedProfiles(parentId) {
    return getParentChildrenRaw(parentId).map((p) => Advisor.enrichProfile(p));
  }

  function getChildByIdEnriched(childId) {
    if (!childId) return null;
    const raw = state.profiles.find((c) => c.id === childId);
    return raw ? Advisor.enrichProfile(raw) : null;
  }

  function getProfile() {
    if (state.mode === "parent") {
      return getChildByIdEnriched(selectedParentChildId);
    }
    return getChildByIdEnriched(loggedInChildId);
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

  function getActiveRewards(profileId) {
    const pState = getPState(profileId);
    if (pState && Array.isArray(pState.customRewards) && pState.customRewards.length > 0) {
      return pState.customRewards;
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

  function getCurrentLesson(profileObj, pStateObj) {
    const profile = profileObj || getProfile();
    if (!profile) return null;
    const pState = pStateObj || getPState(profile.id);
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

  function getPendingRebuttalsCount(pState) {
    const map = (pState && pState.quizRebuttals) || {};
    return Object.values(map).filter((r) => r && r.childDecision === "disagree" && r.parentDecision === "pending").length;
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

  function parseDobParts(dobStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dobStr || "").trim());
    if (m) {
      return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]), dirty: false };
    }
    return { year: 2018, month: 10, day: 3, dirty: false };
  }

  function buildValidatedDob(parts) {
    const y = Math.max(1995, Math.min(new Date().getFullYear(), Number(parts.year) || 2018));
    const m = Math.max(1, Math.min(12, Number(parts.month) || 1));
    const maxDay = new Date(y, m, 0).getDate();
    const d = Math.max(1, Math.min(maxDay, Number(parts.day) || 1));
    const dd = String(d).padStart(2, "0");
    const mm = String(m).padStart(2, "0");
    return { year: y, month: m, day: d, iso: `${y}-${mm}-${dd}`, display: `${dd}/${mm}/${y}` };
  }

  function openConfirmModal(opts) {
    pendingConfirmModal = opts || null;
    const modal = document.getElementById("confirmModal");
    if (!modal || !pendingConfirmModal) return;
    const btnCls = pendingConfirmModal.confirmBtnClass || "btn-danger";
    modal.innerHTML = `
      <div class="modal-dialog" role="dialog" aria-modal="true">
        <div class="modal-icon">${escapeHtml(pendingConfirmModal.icon || "⚠️")}</div>
        <h3 class="modal-title">${escapeHtml(pendingConfirmModal.title || "Xác nhận thao tác")}</h3>
        <p class="modal-msg">${escapeHtml(pendingConfirmModal.message || "Bạn có chắc chắn muốn thực hiện thao tác này?")}</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-outline" onclick="App.confirmModalCancel()">Hủy</button>
          <button type="button" class="btn ${btnCls}" onclick="App.confirmModalAccept()">${escapeHtml(pendingConfirmModal.confirmText || "Xác nhận")}</button>
        </div>
      </div>
    `;
    modal.classList.remove("hidden");
  }

  function closeConfirmModal() {
    pendingConfirmModal = null;
    const modal = document.getElementById("confirmModal");
    if (modal) {
      modal.classList.add("hidden");
      modal.innerHTML = "";
    }
  }

  // ==================== HEADER & BOTTOM NAV (CLEAN & UNCLUTTERED) ====================
  function renderHeader() {
    const btnChild = document.getElementById("btnModeChild");
    const btnParent = document.getElementById("btnModeParent");
    btnChild.classList.toggle("active", state.mode === "child");
    btnParent.classList.toggle("active", state.mode === "parent");
    btnParent.innerHTML = `${parentUnlocked ? "🔓" : "🔒"} Phụ Huynh<span class="badge-dot hidden" id="parentAlertDot"></span>`;

    const activeParent = getActiveParent();
    const ownedChildren = getEnrichedProfiles(activeParent.id);
    const hasAlert = ownedChildren.some((c) => {
      const ps = getPState(c.id);
      return getPendingRebuttalsCount(ps) > 0 || Advisor.buildCheckinSummary(ps, c).isDue;
    });
    document.getElementById("parentAlertDot").classList.toggle("hidden", !hasAlert);

    const dt = getLiveDateTimeInfo();
    const clockEl = document.getElementById("liveDateTime");
    if (clockEl) clockEl.textContent = dt.fullLabel;

    const badgeEl = document.getElementById("dayTypeBadge");
    const stripEl = document.getElementById("profileStrip");
    const pillsWrap = document.getElementById("profilePills");

    if (state.mode === "parent") {
      // Góc Phụ Huynh siêu gọn: KHÔNG hiện nút Tự động/Cuối tuần, KHÔNG hiện thanh tên bé (tuổi)
      document.getElementById("headerSubtitle").textContent = parentUnlocked
        ? `Phụ huynh: ${activeParent.name}`
        : "Khu vực dành cho Phụ Huynh";
      if (badgeEl) badgeEl.classList.add("hidden");
      if (stripEl) stripEl.classList.add("hidden");
    } else {
      const loggedProfile = getChildByIdEnriched(loggedInChildId);
      if (loggedProfile) {
        document.getElementById("headerSubtitle").textContent = `Chuyến khám phá của ${loggedProfile.name}`;
        if (badgeEl) {
          badgeEl.textContent = dt.isWeekend ? "🌞 Cuối tuần vui vẻ" : "✨ Hôm nay";
          badgeEl.classList.remove("hidden");
        }
        if (stripEl) stripEl.classList.remove("hidden");
        if (pillsWrap) {
          pillsWrap.innerHTML = `
            <div class="child-session-bar">
              <span class="session-pill">${escapeHtml(loggedProfile.avatar || "🧒")} ${escapeHtml(loggedProfile.name)}</span>
              <button class="btn-header-ghost" onclick="App.logoutChildAccount()">🔄 Đổi tài khoản</button>
            </div>
          `;
        }
      } else {
        document.getElementById("headerSubtitle").textContent = "Khám phá điều hay mỗi ngày";
        if (badgeEl) badgeEl.classList.add("hidden");
        if (stripEl) stripEl.classList.add("hidden");
      }
    }

    lastRenderedDateStr = getTodayStr();
  }

  function renderBottomNav() {
    const nav = document.getElementById("bottomNav");
    if (state.mode === "child") {
      if (!loggedInChildId) {
        nav.innerHTML = `
          <button class="nav-item active" onclick="App.setMode('parent')">
            <span class="nav-icon">🔒</span><span>Phụ Huynh đăng nhập &amp; quản lý bé</span>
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
    } else if (!selectedParentChildId) {
      // Tầng 1 Phụ Huynh: Chỉ 2 tab cực gọn (Danh Sách Bé | Cài Đặt)
      nav.innerHTML = `
        <button class="nav-item ${parentTopTab === "children" ? "active" : ""}" onclick="App.setParentTopTab('children')">
          <span class="nav-icon">👶</span><span>Danh Sách Bé</span>
        </button>
        <button class="nav-item ${parentTopTab === "settings" ? "active" : ""}" onclick="App.setParentTopTab('settings')">
          <span class="nav-icon">⚙️</span><span>Cài Đặt</span>
        </button>
      `;
    } else {
      // Tầng 2 Phụ Huynh (Đã chọn 1 bé): 4 tab đi theo RIÊNG BÉ ĐÓ
      const pendingReb = getPendingRebuttalsCount(getPState(selectedParentChildId));
      nav.innerHTML = `
        <button class="nav-item ${parentChildTab === "progress" ? "active" : ""}" onclick="App.setParentChildTab('progress')">
          <span class="nav-icon">📊</span><span>${pendingReb > 0 ? `Tiến Độ (${pendingReb})` : "Tiến Độ"}</span>
        </button>
        <button class="nav-item ${parentChildTab === "rewards" ? "active" : ""}" onclick="App.setParentChildTab('rewards')">
          <span class="nav-icon">🎁</span><span>Quà Tặng</span>
        </button>
        <button class="nav-item ${parentChildTab === "advisor" ? "active" : ""}" onclick="App.setParentChildTab('advisor')">
          <span class="nav-icon">🧭</span><span>Cố Vấn</span>
        </button>
        <button class="nav-item ${parentChildTab === "profile" ? "active" : ""}" onclick="App.setParentChildTab('profile')">
          <span class="nav-icon">🧠</span><span>Hồ Sơ</span>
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
          <p class="muted">Mỗi phụ huynh quản lý danh sách con, quà tặng và cố vấn riêng biệt. Số CCCD dùng để lấy lại mật khẩu nếu quên.</p>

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
          <p class="muted">Chọn đúng tài khoản và nhập chính xác <strong>12 chữ số CCCD</strong> đã đăng ký để tạo mật khẩu mới.</p>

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
              ? `<div class="quiz-feedback try" style="margin-top:-2px; margin-bottom:10px;">ℹ️ Tài khoản mặc định chưa cập nhật CCCD thật nên đang dùng mã tạm <strong>000000000000</strong> (12 số 0).</div>`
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

    const target = getLoginTargetParent();
    const isDefaultPin = target.id === "parent_default" && target.pin === DEFAULT_PIN;
    const dots = [0, 1, 2, 3]
      .map((i) => `<div class="pin-dot ${pinError ? "error" : i < pinBuffer.length ? "filled" : ""}"></div>`)
      .join("");

    return `
      <div class="card pin-card">
        <div style="font-size:34px;">🔐</div>
        <span class="tag tag-violet">Cổng Phụ Huynh</span>
        <h2 style="margin-top:6px;">Đăng nhập Tài khoản Phụ Huynh</h2>

        ${
          state.parents.length > 1
            ? `<div style="max-width:290px; margin:6px auto 0; text-align:left;">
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
              ? "Mã PIN mặc định là <strong>1234</strong>. Bạn có thể đổi PIN và cập nhật CCCD trong mục Cài Đặt."
              : "Nhập mật khẩu 4 chữ số để vào danh sách các bé của bạn."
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
      return `
        <div class="card" style="text-align:center; padding:24px 16px;">
          <div style="font-size:42px;">🪐</div>
          <h2>Chưa có tài khoản bé nào</h2>
          <p class="muted">Bố/Mẹ hãy vào <strong>🔒 Phụ Huynh</strong> để tạo hồ sơ cho bé nhé!</p>
          <button class="btn btn-primary" onclick="App.setMode('parent')">🔒 Vào Góc Phụ Huynh</button>
        </div>
      `;
    }

    const hasMultipleParents = state.parents.length > 1;
    const filtered =
      childLoginParentFilter === "ALL"
        ? allChildren
        : allChildren.filter((c) => (c.ownerParentId || state.parents[0].id) === childLoginParentFilter);

    return `
      <div class="portal-banner">
        <div style="font-size:40px; line-height:1.1;">🪐✨</div>
        <h2>Ai sẵn sàng khám phá hôm nay?</h2>
        <p>Chạm vào tên của mình để mở hành trình riêng nhé!</p>
      </div>

      <div class="card">
        ${
          hasMultipleParents
            ? `<div class="chip-row" style="justify-content:center; margin-bottom:10px;">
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

        <div class="child-picker-list" style="margin-top:0;">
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
                            <div style="font-weight:800; font-size:16px; color:var(--text-main);">${escapeHtml(c.name)}</div>
                            ${
                              hasMultipleParents
                                ? `<div class="muted" style="font-size:12px;">Gia đình: <strong>${escapeHtml(pName)}</strong></div>`
                                : `<div class="muted" style="font-size:12px;">Sẵn sàng cho chặng mới!</div>`
                            }
                          </div>
                        </div>
                        <span class="tag ${hasPin ? "tag-violet" : "tag-green"}" style="white-space:nowrap; flex-shrink:0;">
                          ${hasPin ? "🔐 Vào lớp" : "🚀 Bắt đầu"}
                        </span>
                      </button>
                    `;
                  })
                  .join("")
              : `<p class="muted" style="text-align:center; padding:12px 0;">Chưa có tài khoản bé nào ở mục này.</p>`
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
        <div style="font-size:36px;">${escapeHtml(profile.avatar || "🧒")}</div>
        <span class="tag tag-blue">🔐 ${escapeHtml(profile.name)} • Phụ huynh: ${escapeHtml(parentName)}</span>
        <h2 style="margin-top:6px;">Nhập mật khẩu 4 số để vào học</h2>
        <p class="muted">
          ${
            childPinError
              ? "<strong style='color:var(--rose);'>Mật khẩu chưa đúng rồi, thử lại nhé!</strong>"
              : isStarterPin
              ? `Mật khẩu khởi đầu của ${escapeHtml(profile.name)} là <strong>${escapeHtml(profile.pin)}</strong>.`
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
          Quên mật khẩu? Bố/Mẹ vào <strong>🔒 Phụ Huynh</strong> chọn tên con → <strong>🧠 Hồ Sơ</strong> để xem hoặc đổi lại.
        </p>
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
              (pState.rebuttalStars || 0) > 0
                ? `<span style="font-size:12px; font-weight:800; background:rgba(255,255,255,0.22); padding:2px 8px; border-radius:999px;">⭐ ${pState.rebuttalStars} sao</span>`
                : ""
            }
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
    if (!profile) return renderChildChooserScreen();
    if (!profile.screenAllowed) return renderBabyView(profile);

    const pState = getPState(profile.id);
    const totalPts = getTotalPoints(pState);
    const lessons = getAvailableLessons(profile, pState);
    const lesson = getCurrentLesson(profile, pState);
    if (!lesson) return `<div class="card"><p>Chưa có bài học cho hồ sơ này.</p></div>`;

    const lockedToday = isDailyLocked(pState) && !pState.completedLessons.includes(lesson.id);
    if (lockedToday) {
      const doneLesson = lessons.find((l) => l.id === pState.lastCompletedLessonId) || lessons[0];
      return `
        ${renderHeroCard(pState, "🎉 Đã xong chặng hôm nay", totalPts, profile)}
        <div class="locked-card">
          <div style="font-size:44px; margin-bottom:6px;">🌙✨</div>
          <span class="tag tag-green">Tuyệt vời!</span>
          <h2 style="margin-top:10px;">Hẹn gặp lại ${escapeHtml(profile.name)} vào ngày mai nhé!</h2>
          <p class="muted">Bạn đã hoàn thành chặng hôm nay rồi! Thử thực hiện thử thách nhỏ bên dưới nhé — chặng mới sẽ mở vào ngày mai.</p>
          <div class="mission-box" style="text-align:left;">
            🎯 ${escapeHtml(doneLesson.realLifeMission)}
          </div>
          <div class="btn-row">
            <button class="btn btn-outline" onclick="App.reviewLesson('${doneLesson.id}')">📖 Xem lại bài vừa học</button>
          </div>
        </div>
      `;
    }

    const step = Math.min(Math.max(pState.currentStep || 0, 0), 4);
    const isCompleted = pState.completedLessons.includes(lesson.id);
    const isQuizSubmitted = !!pState.quizSubmitted[lesson.id];

    const dotsHtml = [0, 1, 2, 3, 4]
      .map((idx) => `<div class="step-dot ${idx < step ? "done" : idx === step ? "active" : ""}"></div>`)
      .join("");

    let stepBody = "";
    if (step === 0) {
      stepBody = `
        <h2>${escapeHtml(lesson.title)}</h2>
        <div class="hook-box">🤔 ${escapeHtml(lesson.hook)}</div>
      `;
    } else if (step === 1) {
      const shortenTheory =
        profile.age <= 7 || profile.learningStyle === "visual" || pState.adaptiveSetting === "visual";
      const theoryItems = shortenTheory ? lesson.theory.slice(0, 2) : lesson.theory;
      stepBody = `
        <h2>${escapeHtml(lesson.title)}</h2>
        <div class="theory-box">
          ${theoryItems.map((t) => `<div class="theory-item">• ${escapeHtml(t)}</div>`).join("")}
        </div>
      `;
    } else if (step === 2) {
      stepBody = `
        <h2>${escapeHtml(lesson.title)}</h2>
        <div class="lesson-img-wrap">
          <img src="${escapeHtml(lesson.image)}" alt="${escapeHtml(lesson.title)}" />
          <div class="img-caption">${escapeHtml(lesson.imageCaption)}</div>
        </div>
        <div class="story-box">
          ${escapeHtml(lesson.visualStory)}
        </div>
      `;
    } else if (step === 3) {
      const allAnswered = lesson.quiz.every((_, idx) => pState.quizAnswers[`${lesson.id}_q${idx}`] !== undefined);
      stepBody = `
        <h2>🧭 Góc nhìn &amp; Xu hướng của mình</h2>
        <p class="muted" style="margin-top:-4px; margin-bottom:12px; font-size:13px;">Mỗi lựa chọn thể hiện một xu hướng suy nghĩ khác nhau — không có đúng hay sai cứng nhắc. Hãy chọn cách bạn thấy hợp lý nhất nhé!</p>
        ${lesson.quiz
          .map((qObj, qIdx) => {
            const ansKey = `${lesson.id}_q${qIdx}`;
            const chosenIdx = pState.quizAnswers[ansKey];
            const bestOpt = qObj.options.find((o) => o.best) || null;
            return `
              <div class="quiz-q">
                <div class="quiz-q-title">Tình huống ${qIdx + 1}: ${escapeHtml(qObj.q)}</div>
                ${qObj.options
                  .map((opt, oIdx) => {
                    let cls = "";
                    let badgeHtml = "";
                    if (isQuizSubmitted) {
                      if (chosenIdx === oIdx) {
                        cls = opt.best ? "selected-best" : "selected-try";
                        badgeHtml = opt.best
                          ? `<span class="opt-badge idea">✨ Xu hướng của mình • Ý hay</span>`
                          : `<span class="opt-badge pick">🧭 Xu hướng của mình</span>`;
                      } else if (opt.best) {
                        cls = "selected-best";
                        badgeHtml = `<span class="opt-badge idea">✨ Một ý hay</span>`;
                      }
                    } else if (chosenIdx === oIdx) {
                      cls = "selected-pending";
                    }
                    return `<button class="quiz-opt ${cls}" ${isQuizSubmitted ? "disabled" : ""} onclick="App.selectQuizOption('${lesson.id}', ${qIdx}, ${oIdx})">
                      <span class="quiz-opt-letter">${String.fromCharCode(65 + oIdx)}</span>
                      <span class="quiz-opt-body">
                        <span>${escapeHtml(opt.text)}</span>
                        ${badgeHtml}
                      </span>
                    </button>`;
                  })
                  .join("")}
                ${
                  isQuizSubmitted && chosenIdx !== undefined
                    ? `<div class="quiz-feedback ${qObj.options[chosenIdx].best ? "best" : "try"}">
                        <div>
                          <strong>${qObj.options[chosenIdx].best ? "✨ Một ý rất hay! " : "🧭 Góc nhìn bạn chọn: "}</strong>
                          ${escapeHtml(qObj.options[chosenIdx].feedback)}
                        </div>
                        ${
                          !qObj.options[chosenIdx].best && bestOpt
                            ? `<div style="margin-top:7px; padding-top:7px; border-top:1px dashed rgba(146,64,14,0.25);">
                                <strong>✨ Tham khảo thêm một ý hay (ô xanh):</strong> ${escapeHtml(bestOpt.feedback)}
                              </div>`
                            : ""
                        }
                      </div>`
                    : ""
                }
                ${
                  isQuizSubmitted && chosenIdx !== undefined && !qObj.options[chosenIdx].best
                    ? (() => {
                        const reb = (pState.quizRebuttals || {})[ansKey];
                        const isBusy = aiBusyRebuttalKey === ansKey;
                        return `
                          <div class="rebuttal-box">
                            <div style="font-weight:800; font-size:13px; color:#312e81; margin-bottom:6px;">
                              🗣️ Muốn chia sẻ thêm lý do cho góc nhìn của mình không?
                            </div>
                            ${
                              !reb || (!reb.aiExplanation && !isBusy)
                                ? `<textarea id="rebuttalInput_${ansKey}" rows="2" placeholder="Vì sao bạn nghiêng về xu hướng này? Viết suy nghĩ của mình vào đây nhé..." style="margin-bottom:8px;">${escapeHtml(reb ? reb.text : "")}</textarea>
                                   <button class="btn btn-primary btn-sm" onclick="App.analyzeQuizRebuttal('${lesson.id}', ${qIdx})">
                                     🧠 Trao đổi góc nhìn với AI
                                   </button>`
                                : isBusy
                                ? `<div class="rebuttal-ai-reply"><span class="spinner-inline" style="border-color:rgba(79,70,229,0.25); border-top-color:var(--primary);"></span> Đang lắng nghe và trao đổi cùng góc nhìn của bạn...</div>`
                                : `
                                  <div style="font-size:12.5px; color:var(--text-main); margin-bottom:6px;">
                                    <strong>Góc nhìn của mình:</strong> "${escapeHtml(reb.text)}"
                                  </div>
                                  <div class="rebuttal-ai-reply">
                                    <strong>🤖 Chia sẻ thêm${reb.isAi ? "" : " (Offline)"}:</strong><br/>
                                    ${escapeHtml(reb.aiExplanation)}
                                  </div>
                                  ${
                                    !reb.childDecision
                                      ? `<div style="font-size:12.5px; font-weight:700; margin-top:10px; margin-bottom:6px;">Sau khi nghe thêm góc nhìn này, bạn thấy sao?</div>
                                         <div style="display:flex; gap:8px; flex-wrap:wrap;">
                                           <button class="btn btn-emerald btn-sm" onclick="App.decideQuizRebuttal('${lesson.id}', ${qIdx}, 'agree')">✨ Thấy ý gợi ý cũng hay</button>
                                           <button class="btn btn-amber btn-sm" onclick="App.decideQuizRebuttal('${lesson.id}', ${qIdx}, 'disagree')">🗣️ Vẫn nghiêng về ý mình</button>
                                         </div>`
                                      : reb.childDecision === "agree"
                                      ? `<div class="rebuttal-approved">🌟 Tuyệt vời! Cảm ơn bạn đã lắng nghe thêm góc nhìn mới rất cởi mở!</div>`
                                      : reb.parentDecision === "approved"
                                      ? `<div class="rebuttal-approved">
                                           ⭐ Bố/Mẹ rất thích góc nhìn riêng của bạn! Nhận ngay <strong>+${reb.points || 15} điểm &amp; 1 ⭐ Sao thưởng</strong>!
                                           ${reb.parentNote ? `<div style="font-weight:400; margin-top:4px;">💬 Lời Bố/Mẹ: "${escapeHtml(reb.parentNote)}"</div>` : ""}
                                         </div>`
                                      : reb.parentDecision === "rejected"
                                      ? `<div class="rebuttal-ai-reply">
                                           📘 Bố/Mẹ đã trao đổi cùng bạn và nghiêng về ý hay gợi ý của bài học. Rất khen tinh thần bày tỏ quan điểm thẳng thắn!
                                           ${reb.parentNote ? `<div style="margin-top:4px;">💬 Lời Bố/Mẹ: "${escapeHtml(reb.parentNote)}"</div>` : ""}
                                         </div>`
                                      : `<div class="rebuttal-parent-call">
                                           💬 <strong>Hãy trò chuyện trực tiếp với Bố/Mẹ về góc nhìn của bạn nhé!</strong><br/>
                                           Nếu Bố/Mẹ thấy lập luận của bạn thuyết phục, bạn sẽ nhận thêm <strong>⭐ Sao thưởng (+${reb.points || 15} điểm)</strong>!
                                         </div>`
                                  }
                                `
                            }
                          </div>
                        `;
                      })()
                    : ""
                }
              </div>
            `;
          })
          .join("")}
        ${
          !isQuizSubmitted
            ? `<button class="btn ${allAnswered ? "btn-emerald" : "btn-outline"}" onclick="App.submitQuiz('${lesson.id}')">
                📩 Gửi lựa chọn &amp; Khám phá góc nhìn
              </button>`
            : ""
        }
      `;
    } else {
      const savedOpen = pState.openAnswers[lesson.id] || "";
      stepBody = `
        <h2>🎯 Thử thách hôm nay</h2>
        <div class="mission-box">
          ${escapeHtml(lesson.realLifeMission)}
        </div>
        ${
          lesson.hasOpenQuestion
            ? `
            <div class="quiz-q" style="margin-top:12px;">
              <div class="quiz-q-title">💬 Suy nghĩ riêng của mình:</div>
              <p>${escapeHtml(lesson.openQuestion)}</p>
              <textarea id="openAnswerInput" rows="3" placeholder="Viết suy nghĩ của mình vào đây, hoặc kể trực tiếp với Bố/Mẹ nhé...">${escapeHtml(savedOpen)}</textarea>
              <button class="btn btn-outline btn-sm" onclick="App.saveOpenAnswer('${lesson.id}')">💾 Lưu chia sẻ</button>
            </div>`
            : `<p class="muted" style="margin-top:10px;">Đừng quên thực hiện thử thách nhỏ ở trên ngay hôm nay nhé!</p>`
        }
        <button class="btn ${isCompleted ? "btn-outline" : "btn-emerald"}" style="margin-top:12px;" onclick="App.completeLesson('${lesson.id}')">
          ${isCompleted ? "✅ Đã hoàn thành bài này" : "🎉 Hoàn thành bài hôm nay (+20 điểm!)"}
        </button>
      `;
    }

    const blockNextFromQuiz = step === 3 && !isQuizSubmitted;
    return `
      ${renderHeroCard(pState, `✨ ${lesson.dayLabel}`, totalPts, profile)}
      <div class="card lesson-card">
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
    if (!profile) return renderChildChooserScreen();
    if (!profile.screenAllowed) return renderBabyView(profile);

    const pState = getPState(profile.id);
    const lessons = getAvailableLessons(profile, pState);
    const currentLesson = getCurrentLesson(profile, pState);
    const lockedToday = isDailyLocked(pState);
    const pct = lessons.length ? Math.round((pState.completedLessons.length / lessons.length) * 100) : 0;

    return `
      <div class="card">
        <span class="tag tag-blue">🗺️ Hành trình của ${escapeHtml(profile.name)}</span>
        <h2>Bản đồ Khám phá</h2>
        <div style="display:flex; justify-content:space-between; font-size:12.5px; font-weight:700; color:var(--text-soft);">
          <span>Đã chinh phục ${pState.completedLessons.length}/${lessons.length} chặng</span>
          <span style="color:var(--primary);">${pct}%</span>
        </div>
        <div class="progress-track" style="margin-bottom:14px;">
          <div class="progress-fill" style="width:${pct}%;"></div>
        </div>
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
                    ${l.isCustomAdded ? `<span class="tag tag-amber">✨ Đặc biệt</span>` : ""}
                  </div>
                  <div style="font-weight:800; font-size:14.5px; color:var(--text-main);">${escapeHtml(l.title)}</div>
                </div>
                <div style="font-size:20px; flex-shrink:0;">${done ? "✅" : canOpen ? "🚀" : "🔒"}</div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderChildRewards() {
    const profile = getProfile();
    if (!profile) return renderChildChooserScreen();
    const pState = getPState(profile.id);
    const totalPts = getTotalPoints(pState);
    return `
      <div class="card card-hero">
        <span class="tag" style="background:rgba(255,255,255,0.22); color:#fff;">🎁 Quỹ Điểm của ${escapeHtml(profile.name)}</span>
        <h2 style="font-size:24px; margin:6px 0;">${totalPts} Điểm Khả Dụng</h2>
        <p class="muted">Điểm tích lũy dùng để đổi những phần thưởng Bố/Mẹ dành riêng cho con.</p>
      </div>
      <div class="card">
        <h3>Chọn phần thưởng của con</h3>
        ${getActiveRewards(profile.id)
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
          ? `<div class="card"><h3>📜 Quà con đã đổi</h3>${pState.redeemedRewards
              .map((r) => `<p class="muted">• ${escapeHtml(r.title)} (${escapeHtml(r.date)})</p>`)
              .join("")}</div>`
          : ""
      }
    `;
  }

  // ==================== PARENT LEVEL 1: DANH SÁCH BÉ & CÀI ĐẶT PHỤ HUYNH ====================
  function renderParentMiniBar() {
    const parent = getActiveParent();
    const syncReady = isCloudSyncReady();
    return `
      <div class="parent-mini-bar">
        <div>
          <strong>👤 ${escapeHtml(parent.name)}</strong>
          <span class="muted" style="font-size:12px;"> • ${getParentChildrenRaw(parent.id).length} bé</span>
        </div>
        <div style="display:flex; gap:6px; align-items:center;">
          ${
            syncReady
              ? `<button class="btn btn-outline btn-sm" style="min-height:30px; padding:4px 9px; font-size:11.5px;" ${syncBusy ? "disabled" : ""} onclick="App.syncNow()">${syncBusy ? "⏳" : "🔄"} Đồng bộ</button>`
              : `<button class="btn btn-outline btn-sm" style="min-height:30px; padding:4px 9px; font-size:11.5px;" onclick="App.goToCloudSyncSettings()">☁️ Server</button>`
          }
          <button class="btn btn-outline btn-sm" style="min-height:30px; padding:4px 10px; font-size:11.5px;" onclick="App.lockParentMode()">🔒 Khóa PIN</button>
        </div>
      </div>
    `;
  }

  function renderSubTabs(groupKey, items) {
    const active = parentSubTabs[groupKey];
    return `
      <div class="sub-tabs">
        ${items
          .map(
            (it) =>
              `<button class="sub-tab ${active === it.id ? "active" : ""}" onclick="App.setParentSubTab('${groupKey}', '${it.id}')">${it.label}</button>`
          )
          .join("")}
      </div>
    `;
  }

  function renderParentChildrenDirectory() {
    const parent = getActiveParent();
    const children = getEnrichedProfiles(parent.id);

    return `
      ${renderParentMiniBar()}
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
          <div>
            <span class="tag tag-blue">👶 Danh sách các bé</span>
            <h2 style="margin-bottom:2px;">Chọn 1 bé để quản lý</h2>
          </div>
          <button class="btn btn-primary btn-sm" onclick="App.startCreateProfile()">➕ Thêm bé</button>
        </div>
        <p class="muted" style="margin-bottom:12px;">Chạm vào tên bé để mở toàn bộ Tiến độ, Phản biện, Quà tặng, Cố vấn và Hồ sơ riêng của bé đó.</p>

        ${
          children.length
            ? children
                .map((c) => {
                  const ps = getPState(c.id);
                  const pts = getTotalPoints(ps);
                  const pendingReb = getPendingRebuttalsCount(ps);
                  const isDue = Advisor.buildCheckinSummary(ps, c).isDue;
                  const lessonsCount = getAvailableLessons(c, ps).length;
                  return `
                    <div class="parent-child-card">
                      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; cursor:pointer;" onclick="App.openParentChildWorkspace('${c.id}')">
                        <div style="display:flex; align-items:center; gap:12px;">
                          <div class="child-login-avatar">${escapeHtml(c.avatar || "🧒")}</div>
                          <div>
                            <div style="font-weight:800; font-size:15.5px;">${escapeHtml(c.name)} <span style="color:var(--primary); font-weight:700;">(${escapeHtml(c.ageInfo.displayAge)})</span></div>
                            <div class="muted" style="font-size:12px;">${escapeHtml(c.genderLabel)} • ${c.pin ? `🔐 PIN: ${escapeHtml(c.pin)}` : "🔓 Không khóa"} • ${c.screenAllowed ? `${lessonsCount} bài` : "0–2 tuổi"}</div>
                            <div style="font-size:12px; font-weight:700; margin-top:3px; color:#334155;">
                              ✅ ${ps.completedLessons.length} bài • 🏆 ${pts}đ ${(ps.rebuttalStars || 0) > 0 ? `• ⭐ ${ps.rebuttalStars} sao` : ""}
                            </div>
                          </div>
                        </div>
                        <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px;">
                          ${pendingReb > 0 ? `<span class="tag tag-rose" style="white-space:nowrap;">⚖️ ${pendingReb} phản biện</span>` : ""}
                          ${isDue ? `<span class="tag tag-amber" style="white-space:nowrap;">🔔 Mốc 2 tuần</span>` : ""}
                        </div>
                      </div>
                      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding-top:8px; border-top:1px dashed var(--border);">
                        <button class="btn btn-primary btn-sm" style="flex:1;" onclick="App.openParentChildWorkspace('${c.id}')">👉 Vào quản lý ${escapeHtml(c.name)}</button>
                        <button class="btn btn-outline btn-sm" onclick="App.startEditProfile('${c.id}')">✏️</button>
                        <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.deleteProfile('${c.id}')">🗑️</button>
                      </div>
                    </div>
                  `;
                })
                .join("")
            : `<div class="theory-box">Bạn chưa có hồ sơ bé nào. Hãy bấm nút <strong>➕ Thêm bé</strong> ở góc trên để tạo tài khoản đầu tiên nhé!</div>`
        }
      </div>
    `;
  }

  function renderParentSettings() {
    const parent = getActiveParent();
    const sub = parentSubTabs.settings || "parent";
    const subBar = renderSubTabs("settings", [
      { id: "parent", label: "👤 Phụ Huynh" },
      { id: "sync", label: "☁️ Đồng bộ" },
      { id: "ai", label: "🤖 Kết nối AI" },
      { id: "durations", label: "⏱️ Thời lượng" }
    ]);

    if (sub === "sync") {
      const cfg = state.cloudSync || defaultCloudSyncConfig();
      const connected = isCloudSyncReady();
      const quickUrl = connected && window.CloudSync ? CloudSync.buildQuickConnectUrl(cfg) : "";
      return `
        ${renderParentMiniBar()}
        ${subBar}
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
            <span class="tag ${connected ? "tag-green" : "tag-amber"}">${connected ? (cfg.pendingPush ? "⏳ Chờ đẩy lên Server" : "🟢 Đang đồng bộ Firebase") : "⚪ Chưa bật Đồng bộ Server"}</span>
            ${cfg.lastSyncAt ? `<span class="muted" style="font-size:11.5px;">Lần cuối: ${escapeHtml(cfg.lastSyncAt)}</span>` : ""}
          </div>
          <h2>☁️ Đồng bộ Tự động qua Firebase (Google)</h2>
          <p class="muted">Khi bé học xong trên điện thoại, kết quả bài học, điểm sao, câu hỏi mở và phản biện sẽ <strong>tự động đẩy lên server</strong> để bạn theo dõi ngay trên máy khác bằng tài khoản Phụ huynh. (API Key Gemini không bao giờ bị tải lên server.)</p>

          <label class="form-label">1. Đường dẫn Firebase Realtime Database (URL)</label>
          <input type="text" id="firebaseUrlInput" value="${escapeHtml(cfg.firebaseUrl || "")}" placeholder="https://ten-du-an-default-rtdb.asia-southeast1.firebasedatabase.app" />

          <label class="form-label">2. Mã Gia Đình (Dùng chung giữa máy Bố/Mẹ &amp; máy Bé)</label>
          <input type="text" id="familyCodeInput" value="${escapeHtml(cfg.familyCode || "GIADINH-2026")}" placeholder="Ví dụ: GIADINH-DUNG-2026" />

          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
            <button class="btn btn-primary btn-sm" ${syncBusy ? "disabled" : ""} onclick="App.saveCloudSyncConfig()">💾 Lưu &amp; Bật Đồng bộ</button>
            <button class="btn btn-outline btn-sm" ${syncBusy ? "disabled" : ""} onclick="App.testCloudSyncConnection()">🧪 Kiểm tra kết nối</button>
            ${
              connected
                ? `<button class="btn btn-emerald btn-sm" ${syncBusy ? "disabled" : ""} onclick="App.syncNow()">${syncBusy ? "⏳ Đang đồng bộ..." : "🔄 Đồng bộ ngay"}</button>
                   <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.disableCloudSync()">⏸️ Tắt đồng bộ</button>`
                : ""
            }
          </div>
          ${syncStatusNote ? `<div class="quiz-feedback ${syncStatusNote.startsWith("✅") ? "best" : "try"}" style="margin-top:10px;">${escapeHtml(syncStatusNote)}</div>` : ""}
          ${cfg.lastSyncStatus && !syncStatusNote ? `<p class="muted" style="font-size:12px; margin-top:8px;">${escapeHtml(cfg.lastSyncStatus)}</p>` : ""}

          ${
            quickUrl
              ? `<div class="theory-box" style="margin-top:12px; border-left-color:var(--emerald);">
                  <div style="font-weight:800; font-size:13px; margin-bottom:4px;">📱 Kết nối nhanh cho Điện thoại của Bé (1 chạm)</div>
                  <p class="muted" style="font-size:12px; margin-bottom:8px;">Gửi link này qua Zalo/Messenger sang điện thoại bé (hoặc điện thoại phụ huynh khác) và mở 1 lần — máy đó sẽ tự kết nối đúng Server Gia Đình!</p>
                  <button class="btn btn-emerald btn-sm" onclick="App.copyQuickConnectLink()">🔗 Sao chép Link Kết nối nhanh</button>
                </div>`
              : ""
          }

          <details class="parent-guide-details" style="margin-top:12px;">
            <summary>
              <span>📖 Hướng dẫn tạo Server Firebase miễn phí (2 phút)</span>
              <span style="font-size:11px;">▼</span>
            </summary>
            <div style="margin-top:10px; font-size:12.5px; color:var(--text-soft);">
              <ol class="parent-guide-steps">
                <li>Truy cập <strong>console.firebase.google.com</strong> (đăng nhập bằng Gmail của bạn, miễn phí 100%, không cần thẻ).</li>
                <li>Bấm <strong>Add project</strong> → đặt tên (VD: <code>hanh-tinh-to-mo</code>) → tắt Google Analytics cho nhanh → <strong>Create project</strong>.</li>
                <li>Ở cột trái chọn <strong>Build → Realtime Database → Create Database</strong> → chọn máy chủ <strong>Singapore (asia-southeast1)</strong> → chọn <strong>Start in test mode</strong> → <strong>Enable</strong>.</li>
                <li>Sao chép đường link màu xanh có dạng <code>https://...-default-rtdb.asia-southeast1.firebasedatabase.app</code> dán vào ô số 1 phía trên rồi bấm <strong>💾 Lưu &amp; Bật Đồng bộ</strong>.</li>
                <li><em>Mẹo để dùng vĩnh viễn không hết hạn 30 ngày Test Mode:</em> Trong Firebase vào tab <strong>Rules</strong>, dán đoạn sau rồi bấm <strong>Publish</strong>:</li>
              </ol>
              <div class="sync-code-box">{
  "rules": {
    "families": {
      "$familyId": {
        ".read": true,
        ".write": true
      }
    }
  }
}</div>
            </div>
          </details>
        </div>

        <div class="card">
          <span class="tag tag-green">💾 Sao lưu thủ công (.json)</span>
          <h2>Xuất &amp; Nhập File Dự phòng</h2>
          <p class="muted">Lưu bản sao lưu dự phòng trên máy hoặc chuyển dữ liệu thủ công không cần mạng (tự lọc bỏ Gemini API Key để bảo mật).</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
            <button class="btn btn-emerald btn-sm" onclick="App.exportBackupJson()">📥 Xuất file sao lưu (.json)</button>
            <label class="btn btn-outline btn-sm" style="cursor:pointer; margin:0;">
              📤 Nhập file sao lưu
              <input type="file" accept="application/json,.json" style="display:none;" onchange="App.importBackupJson(event)" />
            </label>
          </div>
        </div>
      `;
    }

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
              <span class="tag ${hasKey ? "tag-green" : "tag-amber"}">${hasKey ? "🟢 Đã kết nối AI thật" : "⚪ Chế độ Offline"}</span>
              <span style="font-size:11.5px; font-weight:700; color:#5b21b6;">Model: ${escapeHtml(activeModel)}</span>
            </div>
            <p class="muted" style="font-size:12.5px; margin-bottom:8px;">
              Dán Gemini API Key (Google AI Studio) để dùng Cố vấn AI, Phân tích phản biện, Phân tích cá tính và Soạn bài hàng ngày. Key chỉ lưu cục bộ trên trình duyệt máy này.
            </p>
            <input type="password" id="geminiKeyInput" value="${escapeHtml(state.geminiApiKey || "")}" placeholder="Dán Gemini API Key (AIza...)" style="margin-bottom:8px;" />
            <select id="geminiModelSelect" onchange="App.setGeminiModel(this.value)" style="margin-bottom:8px; font-size:13px;">
              ${modelChoices
                .map((m) => `<option value="${escapeHtml(m)}" ${m === activeModel ? "selected" : ""}>${escapeHtml(m)}${m === "gemini-4-hydrogen" ? " (Thinking: High)" : ""}</option>`)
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

    if (sub === "durations") {
      return `
        ${renderParentMiniBar()}
        ${subBar}
        <div class="card">
          <span class="tag tag-amber">⏱️ Bảng Thời lượng Khoa học (0 – 18 tuổi)</span>
          <h2>Khuyến nghị Ngày thường vs Cuối tuần</h2>
          <p class="muted">Ứng dụng tự động áp dụng đúng thời lượng theo ngày thực trong tuần (Thứ 2–6 vs Thứ 7–CN) và độ tuổi của từng bé:</p>
          <table class="duration-table">
            <thead>
              <tr><th>Độ tuổi</th><th>Ngày thường</th><th>Cuối tuần</th></tr>
            </thead>
            <tbody>
              ${AppData.ageBands
                .map((b) => `<tr><td>${escapeHtml(b.label)}</td><td>${escapeHtml(b.weekdayTime)}</td><td>${escapeHtml(b.weekendTime)}</td></tr>`)
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    // Sub-tab: parent account & CCCD
    const isDefaultCccd = parent.cccd === DEFAULT_CCCD;
    return `
      ${renderParentMiniBar()}
      ${subBar}
      <div class="card">
        <span class="tag tag-violet">👤 Tài khoản Phụ Huynh đang đăng nhập</span>
        <h2>${escapeHtml(parent.name)}</h2>
        <p class="muted">Số CCCD khôi phục: <strong>${escapeHtml(maskCccd(parent.cccd))}</strong></p>
        ${
          isDefaultCccd
            ? `<div class="quiz-feedback try" style="margin-bottom:10px;">⚠️ Bạn đang dùng mã CCCD tạm (12 số 0). Hãy cập nhật <strong>12 số CCCD thật</strong> để dùng khi quên mật khẩu!</div>`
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
            <span class="tag tag-blue">👨‍👩‍👧‍👦 Tài khoản Phụ Huynh (${state.parents.length})</span>
            <h2>Chuyển / Lập Phụ Huynh mới</h2>
          </div>
          <button class="btn btn-emerald btn-sm" onclick="App.openRegisterNewParent()">➕ Lập mới</button>
        </div>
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

  // ==================== PARENT LEVEL 2: KHÔNG GIAN QUẢN LÝ RIÊNG CỦA 1 BÉ ====================
  function renderChildContextBar(profile) {
    return `
      <div class="child-context-bar">
        <button class="btn btn-outline btn-sm" style="min-height:32px; padding:4px 10px; font-size:12px;" onclick="App.backToChildrenList()">← Danh sách bé</button>
        <div style="text-align:center; flex:1; min-width:0;">
          <div style="font-weight:800; font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(profile.avatar || "🧒")} ${escapeHtml(profile.name)} (${escapeHtml(profile.ageInfo.displayAge)})</div>
        </div>
        <button class="btn btn-outline btn-sm" style="min-height:32px; padding:4px 9px; font-size:11.5px;" onclick="App.lockParentMode()">🔒</button>
      </div>
    `;
  }

  // ---- LEVEL 2 TAB 1: TIẾN ĐỘ (Hôm nay & Reset | Phản biện | Câu hỏi mở) ----
  function renderChildWorkspaceProgress(profile) {
    const pState = getPState(profile.id);
    const checkin = Advisor.buildCheckinSummary(pState, profile);
    const lessons = getAvailableLessons(profile, pState);
    const pendingReb = getPendingRebuttalsCount(pState);
    const sub = parentSubTabs.progress || "today";

    const subBar = renderSubTabs("progress", [
      { id: "today", label: "📈 Hôm nay" },
      { id: "rebuttals", label: pendingReb > 0 ? `⚖️ Phản biện (${pendingReb})` : "⚖️ Phản biện" },
      { id: "openq", label: "💬 Câu hỏi mở" }
    ]);

    if (sub === "rebuttals") {
      const rebList = Object.entries(pState.quizRebuttals || {})
        .map(([key, val]) => ({ key, ...val }))
        .filter((r) => r && r.childDecision === "disagree")
        .sort((a, b) => (a.parentDecision === "pending" ? -1 : 1));

      return `
        ${renderChildContextBar(profile)}
        ${subBar}
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="tag tag-amber">⚖️ Góc nhìn riêng của ${escapeHtml(profile.name)}</span>
            <span class="tag tag-green">⭐ Đã thưởng: ${pState.rebuttalStars || 0} sao</span>
          </div>
          <h2 style="margin-top:8px;">Trao đổi góc nhìn cùng Bố/Mẹ</h2>
          <p class="muted">Mọi lựa chọn đều là ý kiến và xu hướng cá nhân. Nếu sau khi trao đổi bạn thấy lập luận của con sâu sắc, bấm <strong>⭐ Ghi nhận góc nhìn của con</strong> để thưởng thêm điểm &amp; sao.</p>
          ${
            rebList.length
              ? rebList
                  .map((r) => {
                    const statusBadge =
                      r.parentDecision === "approved"
                        ? `<span class="tag tag-green">✅ Ghi nhận góc nhìn • Thưởng sao</span>`
                        : r.parentDecision === "rejected"
                        ? `<span class="tag tag-blue">📘 Nghiêng về ý hay gợi ý</span>`
                        : `<span class="tag tag-rose">⏳ Chờ Bố/Mẹ trao đổi</span>`;
                    return `
                      <div class="quiz-q" style="${r.parentDecision === "pending" ? "border-color:var(--amber); background:#fffdf5;" : ""}">
                        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
                          <div class="quiz-q-title" style="margin:0;">${escapeHtml(r.dayLabel)}: ${escapeHtml(r.lessonTitle)}</div>
                          ${statusBadge}
                        </div>
                        <p style="font-size:13px; margin-bottom:6px;"><strong>Tình huống:</strong> ${escapeHtml(r.questionText)}</p>
                        <p class="muted" style="font-size:12px; margin-bottom:4px;">• <strong>Xu hướng bé chọn:</strong> ${escapeHtml(r.chosenText)}</p>
                        <p class="muted" style="font-size:12px; margin-bottom:6px;">• <strong>✨ Ý hay gợi ý:</strong> ${escapeHtml(r.bestText)}</p>
                        <div class="theory-box" style="margin:6px 0; border-left-color:var(--primary);">
                          <strong>🗣️ Lý lẽ &amp; góc nhìn của con:</strong><br/>"${escapeHtml(r.text)}"
                        </div>
                        <div class="rebuttal-ai-reply" style="margin-bottom:8px;">
                          <strong>🤖 Trao đổi của AI:</strong><br/>${escapeHtml(r.aiExplanation)}
                        </div>
                        <input type="text" id="parentRebNote_${r.key}" value="${escapeHtml(r.parentNote || "")}" placeholder="Lời nhắn ngắn của Bố/Mẹ cho con (tùy chọn)..." style="font-size:13px; margin-bottom:8px;" />
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                          <button class="btn ${r.parentDecision === "approved" ? "btn-emerald" : "btn-primary"} btn-sm" onclick="App.resolveQuizRebuttal('${r.lessonId}', ${r.qIdx}, 'approved')">
                            ⭐ Ghi nhận góc nhìn con (+${r.points || 15}đ &amp; Sao)
                          </button>
                          <button class="btn btn-outline btn-sm" onclick="App.resolveQuizRebuttal('${r.lessonId}', ${r.qIdx}, 'rejected')">
                            📘 Nghiêng về ý hay gợi ý
                          </button>
                        </div>
                      </div>
                    `;
                  })
                  .join("")
              : `<div class="theory-box">Chưa có góc nhìn riêng nào của ${escapeHtml(profile.name)} đang chờ Bố/Mẹ trao đổi thêm.</div>`
          }
        </div>
      `;
    }

    if (sub === "openq") {
      const lessonsWithOpen = lessons.filter((l) => l.hasOpenQuestion);
      const selectedId = editingOpenQLessonId || (lessons[0] ? lessons[0].id : "");
      const selectedLesson = lessons.find((l) => l.id === selectedId) || lessons[0];
      const prefillText = editingOpenQLessonId && selectedLesson ? (selectedLesson.openQuestion || "") : "";
      const prefillRubric = editingOpenQLessonId && selectedLesson ? (selectedLesson.parentRubric || "") : "";

      return `
        ${renderChildContextBar(profile)}
        ${subBar}
        <div class="card">
          <span class="tag tag-green">${editingOpenQLessonId ? "✏️ Đang sửa Câu hỏi mở" : "➕ Đặt Câu hỏi mở vào Ngày cụ thể"}</span>
          <h2 style="margin-top:6px;">Tạo / Sửa Câu hỏi mở cho ${escapeHtml(profile.name)}</h2>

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
          <textarea id="openQTextInput" rows="2" placeholder="Nhập câu hỏi mở cho ngày này...">${escapeHtml(prefillText)}</textarea>

          <label class="form-label">3. Gợi ý chấm điểm / Rubric (tùy chọn)</label>
          <input type="text" id="openQRubricInput" value="${escapeHtml(prefillRubric)}" placeholder="Ví dụ: 4–5 sao nếu con biết nêu ví dụ thực tế..." />

          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-emerald btn-sm" onclick="App.saveCustomOpenQuestion()">💾 ${editingOpenQLessonId ? "Cập nhật" : "Lưu vào ngày đã chọn"}</button>
            ${editingOpenQLessonId ? `<button class="btn btn-outline btn-sm" onclick="App.cancelEditOpenQuestion()">Hủy</button>` : ""}
          </div>
        </div>

        <div class="card">
          <span class="tag tag-amber">💬 Danh sách Câu hỏi mở (${lessonsWithOpen.length} ngày)</span>
          ${
            lessonsWithOpen.length
              ? lessonsWithOpen
                  .map((l) => {
                    const ans = pState.openAnswers[l.id];
                    const rating = pState.parentRatings[l.id] || 0;
                    return `
                      <div class="quiz-q" style="margin-top:10px; ${editingOpenQLessonId === l.id ? "border-color:var(--primary); background:var(--primary-soft);" : ""}">
                        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                          <div class="quiz-q-title" style="margin-bottom:4px;">${escapeHtml(l.dayLabel)}: ${escapeHtml(l.title)}</div>
                          ${l.isCustomOpenQ ? `<span class="tag tag-green" style="white-space:nowrap; flex-shrink:0;">Tùy chỉnh</span>` : ""}
                        </div>
                        <p class="muted" style="font-size:12.5px;"><strong>Câu hỏi:</strong> ${escapeHtml(l.openQuestion)}</p>
                        <div class="theory-box" style="margin:6px 0; border-left-color:var(--amber);">
                          <strong>Trả lời của bé:</strong> ${ans ? escapeHtml(ans) : "<em>(Bé chưa nhập)</em>"}
                        </div>
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:8px;">
                          <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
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
              : `<p class="muted" style="margin-top:8px;">Chưa có bài câu hỏi mở cho độ tuổi này.</p>`
          }
        </div>
      `;
    }

    // Sub-tab: today
    const currentLesson = getCurrentLesson(profile, pState);
    const lockedToday = isDailyLocked(pState);
    const resetTargetId = pState.lastCompletedLessonId || (currentLesson ? currentLesson.id : null);
    const resetTarget = lessons.find((l) => l.id === resetTargetId) || currentLesson;
    const hasProgressOnTarget =
      resetTarget &&
      (pState.completedLessons.includes(resetTarget.id) ||
        !!pState.quizSubmitted[resetTarget.id] ||
        !!pState.lessonEarned[resetTarget.id]);

    const syncReady = isCloudSyncReady();
    const cfg = state.cloudSync || defaultCloudSyncConfig();
    const recentLogs = Array.isArray(pState.lessonLogs) ? pState.lessonLogs.slice(0, 6) : [];

    return `
      ${renderChildContextBar(profile)}
      ${subBar}

      ${
        syncReady
          ? `<div class="sync-bar">
              <div>
                <strong>☁️ Đồng bộ Server:</strong> ${escapeHtml(cfg.lastSyncAt ? `Cập nhật lúc ${cfg.lastSyncAt}` : "Đã bật tự động")}
              </div>
              <button class="btn btn-emerald btn-sm" style="min-height:30px; padding:4px 10px; font-size:11.5px;" ${syncBusy ? "disabled" : ""} onclick="App.syncNow()">${syncBusy ? "⏳ Đang tải..." : "🔄 Cập nhật từ máy bé"}</button>
            </div>`
          : `<div class="sync-bar offline">
              <div class="muted" style="font-size:12px;">☁️ Muốn xem kết quả học của <strong>${escapeHtml(profile.name)}</strong> từ máy khác?</div>
              <button class="btn btn-primary btn-sm" style="min-height:30px; padding:4px 10px; font-size:11.5px;" onclick="App.goToCloudSyncSettings()">Cài Server</button>
            </div>`
      }

      ${
        checkin.isDue
          ? `
        <div class="checkin-banner">
          <span class="tag tag-rose">🔔 MỐC KIỂM TRA 1–2 TUẦN</span>
          <h2>Điều chỉnh nội dung cho ${escapeHtml(profile.name)}?</h2>
          <p>Mạnh nhất: <strong>${escapeHtml(checkin.strongest.name)} (${checkin.strongest.val}đ)</strong> • Cần bồi dưỡng: <strong>${escapeHtml(checkin.weakest.name)} (${checkin.weakest.val}đ)</strong>.</p>
          <p class="muted">${escapeHtml(checkin.paceAdvice)}</p>
          <div class="chip-row">
            <button class="chip-btn" onclick="App.submitCheckinAction('keep')">✅ Giữ nhịp</button>
            <button class="chip-btn" onclick="App.submitCheckinAction('visual')">🎨 Giảm chữ</button>
            <button class="chip-btn" onclick="App.submitCheckinAction('challenge')">🚀 Tăng phản biện</button>
            <button class="chip-btn" onclick="App.setParentChildTab('advisor')">💡 Thêm chủ đề</button>
          </div>
          <textarea id="checkinNoteInput" rows="2" placeholder="Ghi chú quan sát con 2 tuần qua..."></textarea>
          <button class="btn btn-primary btn-sm" onclick="App.saveCheckinNote()">Lưu phản hồi</button>
        </div>`
          : ""
      }

      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div>
            <span class="tag tag-blue">📈 Chu kỳ Ngày ${pState.daysElapsed}/14</span>
            <h2 style="margin-bottom:2px;">Tổng quan Học tập</h2>
          </div>
          <button class="btn btn-outline btn-sm" onclick="App.simulateTwoWeeks()">⏩ Mốc 14 ngày</button>
        </div>

        <div class="score-grid" style="margin-bottom:10px;">
          <div class="score-pill" style="background:var(--primary-soft); color:var(--primary);"><span class="val">${pState.scores.curiosity}</span><span class="lbl">🔍 Thám tử</span></div>
          <div class="score-pill" style="background:var(--rose-soft); color:#be123c;"><span class="val">${pState.scores.empathy}</span><span class="lbl">🧠 Thấu hiểu</span></div>
          <div class="score-pill" style="background:var(--emerald-soft); color:#047857;"><span class="val">${pState.scores.kindness}</span><span class="lbl">❤️ Nhân ái</span></div>
        </div>

        <div style="display:flex; justify-content:space-between; font-size:13px; font-weight:700;">
          <span>Hoàn thành: ${checkin.completed}/${lessons.length} bài</span>
          <span>🏆 ${getTotalPoints(pState)}đ • ⭐ ${pState.rebuttalStars || 0} sao</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${Math.min(100, Math.round((pState.daysElapsed / 14) * 100))}%; background:var(--primary);"></div>
        </div>

        ${
          profile.screenAllowed && resetTarget
            ? `
          <div class="theory-box" style="margin-top:12px; border-left-color:var(--rose);">
            <div style="font-weight:700; font-size:13px; margin-bottom:6px;">
              ${lockedToday ? "🔒 Hôm nay: Đã xong 1 bài (khóa chờ ngày mai)" : "🟢 Hôm nay: Sẵn sàng học bài mới"}
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <button class="btn btn-amber btn-sm" ${hasProgressOnTarget ? "" : "disabled style='opacity:0.5;'"} onclick="App.resetLesson('${resetTarget.id}')">
                🔄 Reset "${escapeHtml(resetTarget.dayLabel)}"
              </button>
              ${lockedToday ? `<button class="btn btn-outline btn-sm" onclick="App.unlockTodayOverride()">🔓 Mở sớm</button>` : ""}
              <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.resetEntireProfile()">
                🗑️ Reset về 0đ
              </button>
            </div>
          </div>
          ${
            currentLesson
              ? `<details class="parent-guide-details">
                  <summary>
                    <span>📚 Giáo án &amp; 5 bước sư phạm hôm nay (Chỉ Phụ huynh xem)</span>
                    <span style="font-size:11px;">▼</span>
                  </summary>
                  <div style="margin-top:10px; font-size:12.5px; color:var(--text-soft);">
                    <div><strong>Bài hiện tại:</strong> ${escapeHtml(currentLesson.dayLabel)} — ${escapeHtml(currentLesson.title)}</div>
                    ${currentLesson.personalReason ? `<div style="margin-top:4px;"><strong>🎯 Lý do ưu tiên cho ${escapeHtml(profile.name)}:</strong> ${escapeHtml(currentLesson.personalReason)}</div>` : ""}
                    <div style="margin-top:4px;"><strong>⏱️ Khung thời lượng tự động:</strong> Ngày thường ${escapeHtml(profile.weekdayTime)} • Cuối tuần ${escapeHtml(profile.weekendTime)}</div>
                    <ol class="parent-guide-steps">
                      <li><strong>Khơi gợi Tò mò:</strong> Đặt nghịch lý/tình huống kích thích bé tự suy đoán trước khi học.</li>
                      <li><strong>Lý thuyết Siêu gọn:</strong> Chốt 2–3 ý cốt lõi theo độ tuổi (${escapeHtml(profile.band.label)}).</li>
                      <li><strong>Dẫn chứng Trực quan:</strong> Tranh minh họa + câu chuyện thực tế giúp bé dễ liên hệ.</li>
                      <li><strong>Tình huống Xu hướng &amp; Góc nhìn:</strong> Không chấm đúng/sai cứng nhắc; bé chọn xu hướng của mình, tham khảo "một ý hay" và có thể chia sẻ lập luận riêng với AI hoặc Bố/Mẹ.</li>
                      <li><strong>Thực hành Đời thực &amp; Câu hỏi mở:</strong> Nhiệm vụ ngắn cùng gia đình để chuyển hóa thành thói quen.</li>
                    </ol>
                    ${
                      profile.customInterestAnalysis && profile.customInterestAnalysis.customItems.length
                        ? `<div class="quiz-feedback best" style="margin-top:6px;">✨ <strong>Gợi ý kết nối sở thích (${escapeHtml(profile.customInterestAnalysis.customItems.join(", "))}):</strong> Bố/Mẹ có thể lấy ví dụ từ sở thích này khi trò chuyện cùng bé sau bài học.</div>`
                        : ""
                    }
                    ${
                      currentLesson.girl6Note && profile.age <= 7
                        ? `<div class="quiz-feedback try" style="margin-top:6px;">👩‍👧 <strong>Gợi ý đồng hành bé ${escapeHtml(profile.ageInfo.displayAge)}:</strong> ${escapeHtml(currentLesson.girl6Note)}</div>`
                        : ""
                    }
                  </div>
                </details>`
              : ""
          }`
            : `<p class="muted" style="margin-top:10px;">${escapeHtml(profile.band.scienceReason)}</p>`
        }
      </div>

      ${
        recentLogs.length
          ? `<div class="card">
              <span class="tag tag-green">📜 Nhật ký bài đã hoàn thành (${pState.lessonLogs.length})</span>
              <h2>Lịch sử học của ${escapeHtml(profile.name)}</h2>
              ${recentLogs
                .map(
                  (lg) => `
                  <div class="lesson-log-item">
                    <div style="font-weight:800; font-size:13.5px; color:var(--text-main);">✅ ${escapeHtml(lg.dayLabel)}: ${escapeHtml(lg.title)}</div>
                    <div class="lesson-log-meta">
                      <span>🕒 ${escapeHtml(lg.completedAt || lg.dateStr)}</span>
                      <span>🧭 Trùng ý hay: <strong>${lg.quizBestCount || 0}/${lg.quizTotal || 0}</strong> • 🏆 +${lg.pointsEarned || 0}đ</span>
                    </div>
                    ${lg.openAnswer ? `<div style="font-size:12px; color:var(--text-soft); margin-top:5px;">💬 <em>"${escapeHtml(lg.openAnswer)}"</em></div>` : ""}
                  </div>`
                )
                .join("")}
            </div>`
          : ""
      }
    `;
  }

  // ---- LEVEL 2 TAB 2: QUÀ TẶNG (RIÊNG CHO TỪNG BÉ) ----
  function renderChildWorkspaceRewards(profile) {
    const pState = getPState(profile.id);
    return `
      ${renderChildContextBar(profile)}
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div>
            <span class="tag tag-rose">🎁 Quà riêng của ${escapeHtml(profile.name)}</span>
            <h2>Phần Quà &amp; Mức Điểm</h2>
          </div>
          <button class="btn btn-outline btn-sm" onclick="App.resetDefaultRewards()">🔄 Mặc định</button>
        </div>
        <p class="muted">Mỗi bé có danh sách phần quà phù hợp riêng với độ tuổi và sở thích. Hiện bé có <strong>🏆 ${getTotalPoints(pState)} điểm</strong>.</p>

        ${getActiveRewards(profile.id)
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
            ${editingRewardId ? "✏️ Đang sửa phần quà" : `➕ Thêm quà riêng cho ${escapeHtml(profile.name)}`}
          </div>
          <div class="chip-row" style="margin-bottom:8px;">
            ${REWARD_ICONS.map(
              (ic) =>
                `<button type="button" class="avatar-pick ${draftRewardIcon === ic ? "selected" : ""}" style="width:34px;height:34px;font-size:17px;" onclick="App.pickRewardIcon('${ic}')">${ic}</button>`
            ).join("")}
          </div>
          <input type="text" id="rewardTitleInput" placeholder="Tên phần quà (VD: Đi ăn kem, Mua truyện Conan, Chọn món cuối tuần...)" />
          <div style="display:flex; gap:8px; align-items:center;">
            <input type="number" id="rewardCostInput" min="10" step="10" placeholder="Điểm (VD: 80)" style="margin-bottom:0; max-width:140px;" />
            <button class="btn btn-emerald btn-sm" onclick="App.saveCustomReward()">${editingRewardId ? "💾 Lưu sửa" : "➕ Thêm quà"}</button>
            ${editingRewardId ? `<button class="btn btn-outline btn-sm" onclick="App.cancelEditReward()">Hủy</button>` : ""}
          </div>
        </div>
      </div>

      ${
        pState.redeemedRewards.length
          ? `<div class="card"><h3>📜 Quà ${escapeHtml(profile.name)} đã đổi</h3>${pState.redeemedRewards
              .map((r) => `<p class="muted">• ${escapeHtml(r.title)} (${escapeHtml(r.date)})</p>`)
              .join("")}</div>`
          : ""
      }
    `;
  }

  // ---- LEVEL 2 TAB 3: CỐ VẤN (RIÊNG CHO TỪNG BÉ: Hỏi Cố vấn | Kho Bài AI | Lưu sau) ----
  function renderChildWorkspaceAdvisor(profile) {
    const pState = getPState(profile.id);
    const sub = parentSubTabs.advisor || "ask";
    const hasKey = Boolean((state.geminiApiKey || "").trim());
    const activeModel = state.geminiModel || "gemini-4-hydrogen";

    const subBar = renderSubTabs("advisor", [
      { id: "ask", label: "🔍 Hỏi Cố vấn" },
      { id: "bank", label: "📚 Kho Bài AI" },
      { id: "saved", label: "🗂️ Lưu sau" }
    ]);

    if (sub === "bank") {
      const totalUnique = getAllBaseLessons().length + AppData.moneySeriesLessons.length + (state.sharedLessonBank || []).length;
      return `
        ${renderChildContextBar(profile)}
        ${subBar}
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="tag tag-violet">📚 Kho Database Bài Giảng</span>
            <span class="tag tag-green" style="white-space:nowrap;">${totalUnique} bài duy nhất</span>
          </div>
          <h2 style="margin-top:8px;">Tạo Bài Mới Hôm Nay cho ${escapeHtml(profile.name)}</h2>
          <p class="muted">AI đọc hồ sơ ${escapeHtml(profile.ageInfo.displayAge)}, sở thích &amp; lịch sử đã học để tạo 1 bài hoàn toàn mới, lưu vào kho chung chống trùng lặp.</p>
          ${
            profile.screenAllowed
              ? `<button class="btn btn-primary" ${aiBusyDaily ? "disabled" : ""} onclick="App.generateDailyBankLesson()">
                  ${
                    aiBusyDaily
                      ? '<span class="spinner-inline"></span> Đang tạo bài mới bằng AI...'
                      : hasKey
                      ? `✨ AI Tạo 1 Bài Mới Hôm Nay cho ${escapeHtml(profile.name)}`
                      : "🔑 Vào Cài Đặt → Kết nối AI để gắn Gemini Key"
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
              : ""
          }
        </div>
      `;
    }

    if (sub === "saved") {
      return `
        ${renderChildContextBar(profile)}
        ${subBar}
        <div class="card">
          <span class="tag tag-violet">🗂️ Chủ đề để dành của ${escapeHtml(profile.name)}</span>
          <h2>Kho Ý tưởng cho Tuổi Lớn hơn</h2>
          ${
            pState.savedFutureTopics.length
              ? pState.savedFutureTopics.map((t) => `<p class="muted">• ${escapeHtml(t)}</p>`).join("")
              : `<p class="muted">Chưa có chủ đề nào được lưu cho ${escapeHtml(profile.name)}.</p>`
          }
        </div>
      `;
    }

    const evalRes = pState.lastEvaluation;
    return `
      ${renderChildContextBar(profile)}
      ${subBar}
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
          <span class="tag tag-violet">🧭 Cố vấn riêng cho ${escapeHtml(profile.name)}</span>
          <button class="chip-btn" style="font-size:11px;" onclick="App.goToAiSettings()">
            ${hasKey ? `🟢 ${escapeHtml(activeModel)}` : "⚪ Offline • Cài AI"}
          </button>
        </div>
        <p class="muted">Nhập chủ đề muốn dạy — cân nhắc riêng cho độ tuổi <strong>${escapeHtml(profile.ageInfo.displayAge)}</strong> xem nên dạy ngay hay để sau.</p>

        <div class="chip-row">
          <button class="chip-btn" onclick="App.fillTopicSample('Đồng tiền: cách sử dụng, lý do dùng tiền, cách quản lý tiền, lợi ích và nguy cơ của bé khi dùng tiền')">💰 Đồng tiền</button>
          <button class="chip-btn" onclick="App.fillTopicSample('Cách sử dụng mạng xã hội, YouTube và game an toàn')">📱 Mạng &amp; Game</button>
          <button class="chip-btn" onclick="App.fillTopicSample('Hiểu về luật lệ, công bằng và kỹ năng tranh biện')">⚖️ Luật lệ</button>
        </div>

        <textarea id="topicProposalInput" rows="3" placeholder="Nhập chủ đề muốn hỏi Cố vấn...">${escapeHtml(pState.lastTopicInput || "")}</textarea>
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
          ${evalRes.now.length ? `<div class="tier-box tier-now"><div class="tier-title">🟢 NÊN ĐƯA VÀO NGAY (${escapeHtml(profile.ageInfo.displayAge)})</div><ul class="tier-list">${evalRes.now.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul></div>` : ""}
          ${evalRes.caution.length ? `<div class="tier-box tier-caution"><div class="tier-title">🟡 ĐƯA VÀO CÓ ĐIỀU KIỆN / LƯU Ý</div><ul class="tier-list">${evalRes.caution.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul></div>` : ""}
          ${evalRes.later.length ? `<div class="tier-box tier-later"><div class="tier-title">🟣 NÊN ĐỂ SAU</div><ul class="tier-list">${evalRes.later.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul></div>` : ""}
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

  // ---- LEVEL 2 TAB 4: HỒ SƠ & PHÂN TÍCH CÁ TÍNH CỦA BÉ ----
  function renderChildWorkspaceProfile(profile) {
    return `
      ${renderChildContextBar(profile)}
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <span class="tag tag-blue">🧠 Hồ sơ &amp; Cá tính</span>
            <h2>${escapeHtml(profile.displayName)}</h2>
            <p class="muted" style="font-size:12.5px;">${escapeHtml(profile.genderLabel)} • Sinh: ${escapeHtml(profile.dob)} • ${profile.pin ? `🔐 PIN: <strong>${escapeHtml(profile.pin)}</strong>` : "🔓 Không khóa PIN"}</p>
          </div>
          <button class="btn btn-outline btn-sm" onclick="App.startEditProfile('${profile.id}')">✏️ Sửa</button>
        </div>

        <div class="theory-box" style="border-left-color:var(--violet);">
          <div style="font-size:13px;"><strong>🎯 Chiến lược dẫn dắt:</strong> ${escapeHtml(profile.coachingSummary || profile.note || "Chưa có ghi chú riêng.")}</div>
          <div class="muted" style="font-size:12px; margin-top:4px;">⏱️ ${escapeHtml(profile.weekdayTime)} (ngày thường) • ${escapeHtml(profile.weekendTime)} (cuối tuần)</div>
        </div>

        ${
          profile.interestLabels.length
            ? `<div class="chip-row" style="margin-top:8px;">${profile.interestLabels.map((lbl) => `<span class="tag tag-amber">${escapeHtml(lbl)}</span>`).join("")}</div>`
            : ""
        }
        ${
          profile.traitObjects.length
            ? `<div class="chip-row">${profile.traitObjects.map((tr) => `<span class="tag tag-violet">${escapeHtml(tr.label)}</span>`).join("")}</div>`
            : ""
        }

        ${
          profile.aiPersonalityProfile
            ? `<div class="tier-box tier-now" style="margin-top:8px;">
                <div class="tier-title">🧠 Chân dung Cá tính (AI Phân tích):</div>
                <p style="font-size:12.5px; margin-bottom:4px;"><strong>${escapeHtml(profile.aiPersonalityProfile.headline)}</strong></p>
                <p style="font-size:12px; margin-bottom:2px;">• <strong>Điểm mạnh:</strong> ${escapeHtml((profile.aiPersonalityProfile.strengths || []).join("; "))}</p>
                <p style="font-size:12px; margin-bottom:2px;">• <strong>Cần nâng đỡ:</strong> ${escapeHtml((profile.aiPersonalityProfile.watchouts || []).join("; "))}</p>
                <p style="font-size:12px; margin-bottom:2px;">• <strong>Giọng điệu dẫn dắt:</strong> ${escapeHtml(profile.aiPersonalityProfile.teachingTone || "")}</p>
                <p style="font-size:12px; margin-bottom:0;">• <strong>5 chủ đề gợi ý:</strong> ${escapeHtml((profile.aiPersonalityProfile.nextTopics || []).join(" • "))}</p>
              </div>`
            : ""
        }

        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
          <button class="btn btn-primary btn-sm" ${aiBusyPersonalityId === profile.id ? "disabled" : ""} onclick="App.analyzeProfilePersonality('${profile.id}')">
            ${aiBusyPersonalityId === profile.id ? "⏳ Đang phân tích..." : "🧠 AI Phân tích Chân dung Cá tính"}
          </button>
          <button class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.deleteProfile('${profile.id}')">🗑️ Xóa hồ sơ bé</button>
        </div>
      </div>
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
            .map((av) => `<button type="button" class="avatar-pick ${d.avatar === av ? "selected" : ""}" onclick="App.updateDraftField('avatar', '${av}')">${av}</button>`)
            .join("")}
        </div>

        <label class="form-label">2. Tên / Biệt danh của bé</label>
        <input type="text" id="profNameInput" value="${escapeHtml(d.name)}" placeholder="Ví dụ: Minh Khôi, Bé Bông..." oninput="App.updateDraftText('name', this.value)" />

        <label class="form-label">3. Giới tính</label>
        <div class="chip-row">
          ${(AppData.genderOptions || [])
            .map((g) => `<button type="button" class="chip-select ${(d.gender || "boy") === g.id ? "selected" : ""}" onclick="App.updateDraftField('gender', '${g.id}')">${escapeHtml(g.label)}</button>`)
            .join("")}
        </div>

        <label class="form-label">4. Ngày tháng năm sinh</label>
        ${(() => {
          if (!draftDobParts) draftDobParts = parseDobParts(d.dob);
          const curYear = new Date().getFullYear();
          const minYear = Math.min(curYear - 20, draftDobParts.year);
          const years = [];
          for (let y = curYear; y >= minYear; y -= 1) years.push(y);
          const validated = buildValidatedDob(draftDobParts);
          return `
            <div class="dob-picker-box">
              <div class="dob-picker-grid">
                <select id="dobDaySelect" aria-label="Ngày sinh" onchange="App.onDraftDobPartChange()">
                  ${Array.from({ length: 31 }, (_, i) => i + 1)
                    .map((day) => `<option value="${day}" ${draftDobParts.day === day ? "selected" : ""}>Ngày ${String(day).padStart(2, "0")}</option>`)
                    .join("")}
                </select>
                <select id="dobMonthSelect" aria-label="Tháng sinh" onchange="App.onDraftDobPartChange()">
                  ${Array.from({ length: 12 }, (_, i) => i + 1)
                    .map((mo) => `<option value="${mo}" ${draftDobParts.month === mo ? "selected" : ""}>Tháng ${String(mo).padStart(2, "0")}</option>`)
                    .join("")}
                </select>
                <select id="dobYearSelect" aria-label="Năm sinh" onchange="App.onDraftDobPartChange()">
                  ${years
                    .map((yr) => `<option value="${yr}" ${draftDobParts.year === yr ? "selected" : ""}>Năm ${yr}</option>`)
                    .join("")}
                </select>
              </div>
              <div class="dob-picker-footer">
                <span id="dobStatusText" class="dob-status-text ${draftDobParts.dirty ? "pending" : ""}">
                  ${draftDobParts.dirty ? "⏳ Chọn xong Ngày/Tháng/Năm rồi bấm OK" : `✅ Đã xác nhận: ${validated.display}`}
                </span>
                <button type="button" id="btnConfirmDob" class="btn ${draftDobParts.dirty ? "btn-amber" : "btn-emerald"} btn-sm" onclick="App.confirmDraftDob()">✅ OK</button>
              </div>
            </div>
          `;
        })()}

        <label class="form-label">4b. Mật khẩu riêng của bé (4 chữ số)</label>
        <input type="text" id="profPinInput" maxlength="4" inputmode="numeric" value="${escapeHtml(d.pin || "")}" placeholder="Ví dụ: 1111 (để trống nếu không khóa)" oninput="App.updateDraftText('pin', this.value)" />

        <div class="tier-box tier-now" style="margin-top:4px;">
          <div class="tier-title">⚡ Xếp lịch tự động theo ngày sinh:</div>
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
        <input type="text" id="profCustomInterestInput" value="${escapeHtml(d.customInterest || "")}" placeholder="Ví dụ: đọc Conan, lắp ráp Lego, khủng long..." oninput="App.updateDraftText('customInterest', this.value)" onblur="App.refreshProfilePreview()" />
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
          ${AppData.temperamentOptions.map((t) => `<option value="${t.id}" ${d.temperament === t.id ? "selected" : ""}>${escapeHtml(t.label)}</option>`).join("")}
        </select>

        <label class="form-label">7. Kênh tiếp thu mạnh nhất</label>
        <select onchange="App.updateDraftField('learningStyle', this.value)">
          ${AppData.learningStyleOptions.map((s) => `<option value="${s.id}" ${d.learningStyle === s.id ? "selected" : ""}>${escapeHtml(s.label)}</option>`).join("")}
        </select>

        <label class="form-label">8. Phản ứng khi gặp xung đột / bị trêu / thất bại</label>
        <select onchange="App.updateDraftField('conflictStyle', this.value)">
          ${(AppData.conflictStyleOptions || []).map((c) => `<option value="${c.id}" ${(d.conflictStyle || "negotiate") === c.id ? "selected" : ""}>${escapeHtml(c.label)}</option>`).join("")}
        </select>

        <label class="form-label">9. Động lực giúp bé hào hứng học nhất</label>
        <select onchange="App.updateDraftField('motivation', this.value)">
          ${(AppData.motivationOptions || []).map((m) => `<option value="${m.id}" ${(d.motivation || "detective_challenge") === m.id ? "selected" : ""}>${escapeHtml(m.label)}</option>`).join("")}
        </select>

        <label class="form-label">10. Vị trí trong gia đình</label>
        <select onchange="App.updateDraftField('familyRole', this.value)">
          ${(AppData.familyRoleOptions || []).map((f) => `<option value="${f.id}" ${(d.familyRole || "oldest") === f.id ? "selected" : ""}>${escapeHtml(f.label)}</option>`).join("")}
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

  // ==================== MASTER RENDER ====================
  function render() {
    document.body.classList.toggle("theme-parent", state.mode === "parent");
    document.body.classList.toggle("theme-child", state.mode !== "parent");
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
      if (state.childTab === "today") main.innerHTML = renderChildToday();
      else if (state.childTab === "roadmap") main.innerHTML = renderChildRoadmap();
      else main.innerHTML = renderChildRewards();
      return;
    }

    // Mode: Parent
    if (!parentUnlocked) {
      main.innerHTML = renderParentAuthScreen();
      return;
    }

    if (editingProfileId !== null && draftProfile) {
      main.innerHTML = `${renderParentMiniBar()}${renderProfileForm()}`;
      return;
    }

    if (!selectedParentChildId) {
      main.innerHTML = parentTopTab === "settings" ? renderParentSettings() : renderParentChildrenDirectory();
      return;
    }

    const activeChild = getChildByIdEnriched(selectedParentChildId);
    if (!activeChild) {
      selectedParentChildId = null;
      main.innerHTML = renderParentChildrenDirectory();
      return;
    }

    if (parentChildTab === "rewards") main.innerHTML = renderChildWorkspaceRewards(activeChild);
    else if (parentChildTab === "advisor") main.innerHTML = renderChildWorkspaceAdvisor(activeChild);
    else if (parentChildTab === "profile") main.innerHTML = renderChildWorkspaceProfile(activeChild);
    else main.innerHTML = renderChildWorkspaceProgress(activeChild);
  }

  // ==================== PUBLIC CONTROLLER ====================
  window.App = {
    setMode(m) {
      if (m === "child") {
        parentUnlocked = false;
        parentAuthView = "login";
        selectedParentChildId = null;
        parentTopTab = "children";
        pinBuffer = "";
        pinError = false;
        editingProfileId = null;
        draftProfile = null;
        loggedInChildId = null;
        pendingLoginChildId = null;
        unlockedChildIds = {};
        childPinBuffer = "";
        childPinError = false;
      } else {
        loginTargetParentId = state.activeParentId;
        parentAuthView = "login";
        selectedParentChildId = null;
        parentTopTab = "children";
        pinBuffer = "";
        pinError = false;
      }
      state.mode = m;
      saveState();
      render();
      window.scrollTo({ top: 0 });
      if (m === "parent" && isCloudSyncReady()) {
        performCloudSync({ pushAfterMerge: false, silent: true });
      }
    },
    lockParentMode() {
      parentUnlocked = false;
      parentAuthView = "login";
      selectedParentChildId = null;
      parentTopTab = "children";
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
      selectedParentChildId = null;
      parentAuthView = "register";
      state.mode = "parent";
      render();
      window.scrollTo({ top: 0 });
    },
    switchToParentLogin(pid) {
      parentUnlocked = false;
      selectedParentChildId = null;
      parentAuthView = "login";
      loginTargetParentId = pid;
      pinBuffer = "";
      pinError = false;
      render();
      window.scrollTo({ top: 0 });
    },
    setParentTopTab(tab) {
      parentTopTab = tab;
      selectedParentChildId = null;
      editingProfileId = null;
      draftProfile = null;
      render();
      window.scrollTo({ top: 0 });
    },
    openParentChildWorkspace(childId) {
      selectedParentChildId = childId;
      state.activeProfileId = childId;
      parentChildTab = "progress";
      parentSubTabs.progress = "today";
      editingProfileId = null;
      draftProfile = null;
      editingRewardId = null;
      editingOpenQLessonId = null;
      saveState();
      render();
      window.scrollTo({ top: 0 });
    },
    backToChildrenList() {
      selectedParentChildId = null;
      parentTopTab = "children";
      editingProfileId = null;
      draftProfile = null;
      editingRewardId = null;
      editingOpenQLessonId = null;
      render();
      window.scrollTo({ top: 0 });
    },
    setParentChildTab(tab) {
      parentChildTab = tab;
      editingRewardId = null;
      editingOpenQLessonId = null;
      render();
      window.scrollTo({ top: 0 });
    },
    setParentSubTab(groupKey, subTab) {
      parentSubTabs[groupKey] = subTab;
      editingOpenQLessonId = null;
      render();
      window.scrollTo({ top: 0 });
    },
    goToAiSettings() {
      selectedParentChildId = null;
      parentTopTab = "settings";
      parentSubTabs.settings = "ai";
      render();
      window.scrollTo({ top: 0 });
    },
    goToCloudSyncSettings() {
      selectedParentChildId = null;
      parentTopTab = "settings";
      parentSubTabs.settings = "sync";
      syncStatusNote = "";
      render();
      window.scrollTo({ top: 0 });
    },
    async saveCloudSyncConfig() {
      if (!window.CloudSync) return showToast("Không tải được module đồng bộ!");
      const urlRaw = ((document.getElementById("firebaseUrlInput") || {}).value || "").trim();
      const famRaw = ((document.getElementById("familyCodeInput") || {}).value || "").trim();
      const check = CloudSync.validateFirebaseUrl(urlRaw);
      if (!check.ok) {
        syncStatusNote = `❌ ${check.error}`;
        showToast(check.error);
        render();
        return;
      }
      const fam = CloudSync.normalizeFamilyCode(famRaw || "GIADINH-2026");
      if (!fam) {
        syncStatusNote = "❌ Vui lòng nhập Mã Gia Đình hợp lệ (chữ hoặc số)!";
        showToast("Vui lòng nhập Mã Gia Đình hợp lệ!");
        render();
        return;
      }
      state.cloudSync = {
        ...defaultCloudSyncConfig(),
        ...(state.cloudSync || {}),
        firebaseUrl: check.url,
        familyCode: fam,
        enabled: true
      };
      syncStatusNote = "⏳ Đang kết nối và đồng bộ dữ liệu đầu tiên với Firebase...";
      saveState();
      render();

      const res = await performCloudSync({ pushAfterMerge: true, silent: true });
      if (res && res.ok) {
        syncStatusNote = `✅ Đã bật đồng bộ Firebase cho phòng "${fam}"! Từ giờ khi bé học xong sẽ tự đẩy lên server.`;
        showToast("✅ Đã bật Đồng bộ Server Firebase thành công!");
      } else {
        syncStatusNote = `❌ Đã lưu cấu hình nhưng kết nối thất bại: ${(res && res.error) || "Kiểm tra lại URL hoặc Firebase Rules"}`;
        showToast("⚠️ Không kết nối được Firebase — kiểm tra lại URL hoặc Rules nhé!");
      }
      render();
    },
    async testCloudSyncConnection() {
      if (!window.CloudSync) return;
      const urlRaw = ((document.getElementById("firebaseUrlInput") || {}).value || "").trim();
      const famRaw = ((document.getElementById("familyCodeInput") || {}).value || "").trim();
      syncBusy = true;
      syncStatusNote = "⏳ Đang kiểm tra kết nối tới Firebase...";
      render();
      try {
        const res = await CloudSync.testConnection({
          firebaseUrl: urlRaw,
          familyCode: famRaw || "GIADINH-2026",
          authToken: (state.cloudSync && state.cloudSync.authToken) || ""
        });
        syncStatusNote = res.ok ? res.message : `❌ ${res.message}`;
        showToast(res.ok ? "✅ Kết nối Firebase OK!" : "❌ Kết nối thất bại!");
      } finally {
        syncBusy = false;
        render();
      }
    },
    async syncNow() {
      if (!isCloudSyncReady()) {
        this.goToCloudSyncSettings();
        return showToast("Hãy nhập đường dẫn Firebase để bật đồng bộ trước nhé!");
      }
      syncStatusNote = "";
      await performCloudSync({ pushAfterMerge: Boolean(state.cloudSync.pendingPush), silent: false });
    },
    disableCloudSync() {
      openConfirmModal({
        icon: "⏸️",
        title: "Tắt đồng bộ Server trên máy này?",
        message: "Dữ liệu trên máy và trên Firebase vẫn được giữ nguyên, chỉ tạm dừng tự động đẩy/tải giữa các thiết bị.",
        confirmText: "⏸️ Tắt đồng bộ",
        confirmBtnClass: "btn-amber",
        onConfirm: () => {
          state.cloudSync = { ...defaultCloudSyncConfig(), ...(state.cloudSync || {}), enabled: false };
          syncStatusNote = "⚪ Đã tắt đồng bộ tự động trên thiết bị này.";
          saveState();
          showToast("⏸️ Đã tắt đồng bộ Server.");
          render();
        }
      });
    },
    async copyQuickConnectLink() {
      if (!isCloudSyncReady() || !window.CloudSync) return;
      const link = CloudSync.buildQuickConnectUrl(state.cloudSync);
      if (!link) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(link);
          showToast("🔗 Đã sao chép Link! Gửi sang Zalo/Messenger để mở trên điện thoại bé nhé!");
          return;
        }
      } catch (e) {}
      window.prompt("Sao chép đường link này gửi sang điện thoại bé:", link);
    },
    registerParentAccount() {
      const name = ((document.getElementById("regParentName") || {}).value || "").trim();
      const cccd = ((document.getElementById("regParentCccd") || {}).value || "").trim();
      const pin = ((document.getElementById("regParentPin") || {}).value || "").trim();
      const pin2 = ((document.getElementById("regParentPinConfirm") || {}).value || "").trim();

      if (!name) return showToast("Vui lòng nhập họ tên Phụ Huynh!");
      if (!/^\d{12}$/.test(cccd)) return showToast("Số CCCD phải gồm đúng 12 chữ số!");
      if (state.parents.some((pa) => pa.cccd === cccd)) return showToast("Số CCCD này đã được đăng ký cho tài khoản khác!");
      if (!/^\d{4}$/.test(pin)) return showToast("Mật khẩu phải gồm đúng 4 chữ số!");
      if (pin !== pin2) return showToast("Mật khẩu nhập lại không khớp!");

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
      selectedParentChildId = null;
      parentTopTab = "children";
      unlockedChildIds = {};
      parentUnlocked = true;
      parentAuthView = "login";
      saveState({ syncCloud: true });
      showToast(`🎉 Đã tạo tài khoản Phụ Huynh "${name}"! Hãy bấm ➕ Thêm bé.`);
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
      if (!/^\d{12}$/.test(cccd)) return showToast("Vui lòng nhập đủ 12 chữ số CCCD!");
      if (parent.cccd !== cccd) return showToast("❌ Số CCCD không khớp với tài khoản này!");
      if (!/^\d{4}$/.test(newPin)) return showToast("Mật khẩu mới phải gồm đúng 4 chữ số!");
      if (newPin !== confirmPin) return showToast("Mật khẩu mới nhập lại không khớp!");

      parent.pin = newPin;
      state.activeParentId = parent.id;
      loginTargetParentId = parent.id;
      selectedParentChildId = null;
      parentTopTab = "children";
      parentUnlocked = true;
      parentAuthView = "login";
      saveState({ syncCloud: true });
      showToast(`✅ Xác minh CCCD thành công! Đã đổi mật khẩu cho ${parent.name}.`);
      render();
      window.scrollTo({ top: 0 });
    },
    updateCurrentParentInfo() {
      const parent = getActiveParent();
      const name = ((document.getElementById("editParentNameInput") || {}).value || "").trim();
      const cccd = ((document.getElementById("editParentCccdInput") || {}).value || "").trim();
      if (!name) return showToast("Tên Phụ Huynh không được để trống!");
      if (!/^\d{12}$/.test(cccd)) return showToast("Số CCCD phải gồm đúng 12 chữ số!");
      if (state.parents.some((pa) => pa.id !== parent.id && pa.cccd === cccd)) return showToast("Số CCCD này đã thuộc tài khoản khác!");
      parent.name = name;
      parent.cccd = cccd;
      saveState({ syncCloud: true });
      showToast("✅ Đã cập nhật tên & số CCCD khôi phục!");
      render();
    },
    confirmModalCancel() {
      closeConfirmModal();
    },
    confirmModalAccept() {
      const fn = pendingConfirmModal && pendingConfirmModal.onConfirm;
      closeConfirmModal();
      if (typeof fn === "function") fn();
    },
    onDraftDobPartChange() {
      if (!draftProfile) return;
      const dEl = document.getElementById("dobDaySelect");
      const mEl = document.getElementById("dobMonthSelect");
      const yEl = document.getElementById("dobYearSelect");
      draftDobParts = {
        day: Number(dEl ? dEl.value : 1),
        month: Number(mEl ? mEl.value : 1),
        year: Number(yEl ? yEl.value : 2018),
        dirty: true
      };
      const statusEl = document.getElementById("dobStatusText");
      if (statusEl) {
        statusEl.textContent = "⏳ Chọn xong Ngày/Tháng/Năm rồi bấm OK";
        statusEl.classList.add("pending");
      }
      const btnEl = document.getElementById("btnConfirmDob");
      if (btnEl) {
        btnEl.classList.remove("btn-emerald");
        btnEl.classList.add("btn-amber");
      }
    },
    confirmDraftDob() {
      if (!draftProfile) return;
      const dEl = document.getElementById("dobDaySelect");
      const mEl = document.getElementById("dobMonthSelect");
      const yEl = document.getElementById("dobYearSelect");
      const rawParts = {
        day: Number(dEl ? dEl.value : (draftDobParts ? draftDobParts.day : 1)),
        month: Number(mEl ? mEl.value : (draftDobParts ? draftDobParts.month : 1)),
        year: Number(yEl ? yEl.value : (draftDobParts ? draftDobParts.year : 2018))
      };
      const validated = buildValidatedDob(rawParts);
      draftDobParts = { year: validated.year, month: validated.month, day: validated.day, dirty: false };
      draftProfile.dob = validated.iso;
      const ageInfo = Advisor.computeAgeInfo(validated.iso);
      showToast(`✅ Đã xác nhận ngày sinh ${validated.display} (${ageInfo.displayAge})!`);
      render();
    },
    deleteParentAccount(pid) {
      if (state.parents.length <= 1 || pid === state.activeParentId) return;
      const target = state.parents.find((pa) => pa.id === pid);
      if (!target) return;
      const childCount = getParentChildrenRaw(pid).length;
      openConfirmModal({
        icon: "🗑️",
        title: "Xác nhận xóa tài khoản Phụ huynh?",
        message: `Bạn có chắc chắn muốn xóa tài khoản "${target.name}"${childCount > 0 ? ` cùng toàn bộ ${childCount} hồ sơ bé trực thuộc` : ""}? Thao tác này không thể hoàn tác.`,
        confirmText: "🗑️ Xác nhận xóa",
        confirmBtnClass: "btn-danger",
        onConfirm: () => {
          const removedChildIds = state.profiles.filter((c) => c.ownerParentId === pid).map((c) => c.id);
          removedChildIds.forEach((cid) => delete state.byProfile[cid]);
          state.deletedIds = state.deletedIds || { parents: [], profiles: [] };
          if (!state.deletedIds.parents.includes(pid)) state.deletedIds.parents.push(pid);
          removedChildIds.forEach((cid) => {
            if (!state.deletedIds.profiles.includes(cid)) state.deletedIds.profiles.push(cid);
          });
          state.profiles = state.profiles.filter((c) => c.ownerParentId !== pid);
          state.parents = state.parents.filter((pa) => pa.id !== pid);
          saveState({ syncCloud: true });
          showToast(`🗑️ Đã xóa tài khoản "${target.name}".`);
          render();
        }
      });
    },
    pressPinKey(digit) {
      if (pinBuffer.length >= 4) return;
      pinError = false;
      pinBuffer += digit;
      if (pinBuffer.length === 4) {
        const target = getLoginTargetParent();
        if (pinBuffer === target.pin) {
          state.activeParentId = target.id;
          selectedParentChildId = null;
          parentTopTab = "children";
          unlockedChildIds = {};
          parentUnlocked = true;
          pinBuffer = "";
          pinError = false;
          saveState();
          showToast(`🔓 Xin chào ${target.name}!`);
          if (isCloudSyncReady()) {
            performCloudSync({ pushAfterMerge: false, silent: true });
          }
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
      if (!/^\d{4}$/.test(val)) return showToast("Mã PIN phải gồm đúng 4 chữ số (0–9)!");
      const parent = getActiveParent();
      openConfirmModal({
        icon: "🔐",
        title: "Xác nhận đổi Mã PIN Phụ huynh?",
        message: `Bạn có chắc chắn muốn đổi Mã PIN đăng nhập của "${parent.name}" thành "${val}"? Hãy ghi nhớ mã mới để đăng nhập lần sau.`,
        confirmText: "🔐 Xác nhận đổi PIN",
        confirmBtnClass: "btn-primary",
        onConfirm: () => {
          parent.pin = val;
          saveState({ syncCloud: true });
          const inputEl = document.getElementById("newPinInput");
          if (inputEl) inputEl.value = "";
          showToast("🔐 Đã đổi Mã PIN Phụ Huynh thành công!");
          render();
        }
      });
    },
    setChildTab(tab) {
      state.childTab = tab;
      saveState();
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
      state.activeParentId = raw.ownerParentId || state.parents[0].id;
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
        if (isCloudSyncReady()) {
          performCloudSync({ pushAfterMerge: false, silent: true });
        }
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
          if (isCloudSyncReady()) {
            performCloudSync({ pushAfterMerge: false, silent: true });
          }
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
      draftDobParts = parseDobParts(draftProfile.dob);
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
      draftDobParts = parseDobParts(draftProfile.dob);
      render();
      window.scrollTo({ top: 0 });
    },
    cancelProfileEdit() {
      editingProfileId = null;
      draftProfile = null;
      draftDobParts = null;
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
      if (draftDobParts && draftDobParts.dirty) {
        const validated = buildValidatedDob(draftDobParts);
        draftProfile.dob = validated.iso;
        draftDobParts = { year: validated.year, month: validated.month, day: validated.day, dirty: false };
      }
      const name = (draftProfile.name || "").trim();
      if (!name) return showToast("Vui lòng nhập tên hoặc biệt danh của bé!");
      if (!draftProfile.dob) return showToast("Vui lòng chọn ngày tháng năm sinh của bé!");
      const rawPin = (draftProfile.pin || "").trim();
      if (rawPin && !/^\d{4}$/.test(rawPin)) return showToast("Mật khẩu riêng của bé phải gồm đúng 4 chữ số (hoặc để trống)!");

      draftProfile.pin = rawPin;
      draftProfile.name = name;
      draftProfile.ownerParentId = draftProfile.ownerParentId || getActiveParent().id;

      const commitSave = () => {
        if (editingProfileId === "NEW") {
          state.profiles.push({ ...draftProfile });
          state.byProfile[draftProfile.id] = defaultProfileState(AppData.rewards);
          selectedParentChildId = draftProfile.id;
          parentChildTab = "progress";
          showToast(`🎉 Đã tạo hồ sơ cho ${name} và mở không gian quản lý!`);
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
        draftDobParts = null;
        saveState({ syncCloud: true });
        render();
        window.scrollTo({ top: 0 });
      };

      if (editingProfileId !== "NEW") {
        const existing = state.profiles.find((p) => p.id === editingProfileId);
        const oldPin = existing ? String(existing.pin || "").trim() : "";
        if (existing && oldPin !== rawPin) {
          openConfirmModal({
            icon: "🔐",
            title: "Xác nhận thay đổi Mã PIN của bé?",
            message: rawPin
              ? `Bạn có chắc chắn muốn đổi Mã PIN của bé "${name}" thành "${rawPin}" và lưu hồ sơ?`
              : `Bạn có chắc chắn muốn bỏ khóa Mã PIN của bé "${name}" và lưu hồ sơ?`,
            confirmText: "✅ Xác nhận & Lưu",
            confirmBtnClass: "btn-emerald",
            onConfirm: commitSave
          });
          return;
        }
      }

      commitSave();
    },
    deleteProfile(id) {
      const target = state.profiles.find((p) => p.id === id);
      if (!target) return;
      openConfirmModal({
        icon: "🗑️",
        title: "Xác nhận xóa tài khoản bé?",
        message: `Bạn có chắc chắn muốn xóa hồ sơ bé "${target.name}"? Toàn bộ điểm số, tiến trình học và quà tặng riêng của bé sẽ bị xóa vĩnh viễn.`,
        confirmText: "🗑️ Xác nhận xóa",
        confirmBtnClass: "btn-danger",
        onConfirm: () => {
          state.profiles = state.profiles.filter((p) => p.id !== id);
          delete state.byProfile[id];
          state.deletedIds = state.deletedIds || { parents: [], profiles: [] };
          if (!state.deletedIds.profiles.includes(id)) state.deletedIds.profiles.push(id);
          if (selectedParentChildId === id) selectedParentChildId = null;
          if (loggedInChildId === id) loggedInChildId = null;
          saveState({ syncCloud: true });
          showToast(`🗑️ Đã xóa hồ sơ bé "${target.name}".`);
          render();
        }
      });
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
      showToast("📩 Con hãy chọn góc nhìn và bấm 'Gửi lựa chọn & Khám phá góc nhìn' trước nhé!");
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
      const allAnswered = lesson.quiz.every((_, idx) => pState.quizAnswers[`${lesson.id}_q${idx}`] !== undefined);
      if (!allAnswered) return showToast("Con hãy chọn góc nhìn cho tất cả các tình huống trước khi gửi nhé!");

      const earned = pState.lessonEarned[lessonId] || { curiosity: 0, empathy: 0, kindness: 0, attempts: 0, bestCount: 0, rebuttalStars: 0 };
      let ideaMatchCount = 0;
      let earnedTotal = 0;

      lesson.quiz.forEach((qObj, qIdx) => {
        const chosenIdx = pState.quizAnswers[`${lesson.id}_q${qIdx}`];
        const opt = qObj.options[chosenIdx];
        pState.quizAttempts += 1;
        earned.attempts += 1;
        const cat = qObj.category || "curiosity";
        if (opt && opt.best) {
          ideaMatchCount += 1;
          pState.quizBestCount += 1;
          earned.bestCount += 1;
          const pts = qObj.points || 15;
          pState.scores[cat] += pts;
          earned[cat] += pts;
          earnedTotal += pts;
        } else if (opt) {
          // Ghi nhận tinh thần dám bày tỏ quan điểm/xu hướng riêng thay vì 0 điểm kiểu đúng/sai
          const voicePts = 5;
          pState.scores[cat] += voicePts;
          earned[cat] += voicePts;
          earnedTotal += voicePts;
        }
      });

      pState.lessonEarned[lessonId] = earned;
      pState.quizSubmitted[lessonId] = true;
      saveState({ syncCloud: true });
      showToast(`✨ Đã ghi nhận góc nhìn của con! Có ${ideaMatchCount}/${lesson.quiz.length} lựa chọn trùng ý hay gợi ý (+${earnedTotal} điểm)!`);
      render();
    },
    async analyzeQuizRebuttal(lessonId, qIdx) {
      const ansKey = `${lessonId}_q${qIdx}`;
      const inputEl = document.getElementById(`rebuttalInput_${ansKey}`);
      const text = (inputEl ? inputEl.value : "").trim();
      if (!text) return showToast("Con hãy viết suy nghĩ của mình về lựa chọn này trước khi bấm Trao đổi nhé!");

      const profile = getProfile();
      if (!profile) return;
      const pState = getPState(profile.id);
      const lesson = getAvailableLessons(profile, pState).find((l) => l.id === lessonId);
      if (!lesson || !lesson.quiz[qIdx]) return;

      const qObj = lesson.quiz[qIdx];
      const chosenIdx = pState.quizAnswers[ansKey];
      const chosenOpt = qObj.options[chosenIdx];
      const bestOpt = qObj.options.find((o) => o.best) || qObj.options[0];

      const payload = {
        lessonTitle: lesson.title,
        questionText: qObj.q,
        chosenText: chosenOpt ? chosenOpt.text : "",
        bestText: bestOpt ? bestOpt.text : "",
        originalFeedback: chosenOpt ? chosenOpt.feedback : "",
        rebuttalText: text
      };

      pState.quizRebuttals = pState.quizRebuttals || {};
      pState.quizRebuttals[ansKey] = {
        lessonId,
        qIdx,
        dayLabel: lesson.dayLabel,
        lessonTitle: lesson.title,
        questionText: qObj.q,
        chosenText: payload.chosenText,
        bestText: payload.bestText,
        category: qObj.category || "curiosity",
        points: qObj.points || 15,
        text,
        aiExplanation: "",
        isAi: false,
        childDecision: null,
        parentDecision: null,
        parentNote: "",
        bonusAwarded: false,
        createdAt: getTodayStr()
      };

      aiBusyRebuttalKey = ansKey;
      render();

      try {
        if ((state.geminiApiKey || "").trim()) {
          const reply = await Advisor.analyzeQuizRebuttalWithAI(state.geminiApiKey, payload, profile, state.geminiModel);
          pState.quizRebuttals[ansKey].aiExplanation = reply;
          pState.quizRebuttals[ansKey].isAi = true;
        } else {
          pState.quizRebuttals[ansKey].aiExplanation = Advisor.analyzeQuizRebuttalOffline(payload, profile);
          pState.quizRebuttals[ansKey].isAi = false;
        }
      } catch (err) {
        pState.quizRebuttals[ansKey].aiExplanation = Advisor.analyzeQuizRebuttalOffline(payload, profile);
        pState.quizRebuttals[ansKey].isAi = false;
        showToast("Không gọi được AI trực tuyến — đã phân tích bằng chế độ Offline.");
      } finally {
        aiBusyRebuttalKey = null;
        saveState();
        render();
      }
    },
    decideQuizRebuttal(lessonId, qIdx, decision) {
      const ansKey = `${lessonId}_q${qIdx}`;
      const pState = getPState();
      const reb = (pState.quizRebuttals || {})[ansKey];
      if (!reb) return;
      reb.childDecision = decision;
      if (decision === "disagree") {
        reb.parentDecision = "pending";
        showToast("💬 Tuyệt vời! Hãy ra nói chuyện với Bố/Mẹ về câu hỏi này nhé!");
      } else {
        reb.parentDecision = null;
        showToast("🌟 Khen con biết lắng nghe lý lẽ và tư duy cởi mở!");
      }
      saveState({ syncCloud: true });
      render();
    },
    resolveQuizRebuttal(lessonId, qIdx, decision) {
      const ansKey = `${lessonId}_q${qIdx}`;
      const profile = getProfile();
      if (!profile) return;
      const pState = getPState(profile.id);
      const reb = (pState.quizRebuttals || {})[ansKey];
      if (!reb) return;

      const noteEl = document.getElementById(`parentRebNote_${ansKey}`);
      if (noteEl) reb.parentNote = noteEl.value.trim();

      const cat = reb.category || "curiosity";
      const pts = reb.points || 15;
      pState.lessonEarned = pState.lessonEarned || {};
      const earned = pState.lessonEarned[lessonId] || { curiosity: 0, empathy: 0, kindness: 0, attempts: 0, bestCount: 0, rebuttalStars: 0 };

      if (decision === "approved") {
        if (!reb.bonusAwarded) {
          pState.scores[cat] = (pState.scores[cat] || 0) + pts;
          pState.rebuttalStars = (pState.rebuttalStars || 0) + 1;
          earned[cat] = (earned[cat] || 0) + pts;
          earned.rebuttalStars = (earned.rebuttalStars || 0) + 1;
          reb.bonusAwarded = true;
        }
        reb.parentDecision = "approved";
        pState.lessonEarned[lessonId] = earned;
        showToast(`⭐ Đã đồng ý với ${profile.name}! Cộng +${pts} điểm & 1 Sao thưởng phản biện!`);
      } else {
        if (reb.bonusAwarded) {
          pState.scores[cat] = Math.max(0, (pState.scores[cat] || 0) - pts);
          pState.rebuttalStars = Math.max(0, (pState.rebuttalStars || 0) - 1);
          earned[cat] = Math.max(0, (earned[cat] || 0) - pts);
          earned.rebuttalStars = Math.max(0, (earned.rebuttalStars || 0) - 1);
          reb.bonusAwarded = false;
        }
        reb.parentDecision = "rejected";
        pState.lessonEarned[lessonId] = earned;
        showToast("📘 Đã ghi nhận trao đổi cùng con (nghiêng về ý hay gợi ý).");
      }

      saveState({ syncCloud: true });
      render();
    },
    saveOpenAnswer(lessonId) {
      const val = document.getElementById("openAnswerInput").value.trim();
      const pState = getPState();
      pState.openAnswers[lessonId] = val;
      saveState({ syncCloud: true });
      showToast("Đã lưu câu trả lời gửi Bố/Mẹ!");
    },
    completeLesson(lessonId) {
      const profile = getProfile();
      const pState = getPState();
      const lessons = getAvailableLessons();
      const lessonObj = lessons.find((l) => l.id === lessonId);
      const alreadyDone = pState.completedLessons.includes(lessonId);

      if (!alreadyDone) {
        pState.completedLessons.push(lessonId);
        pState.daysElapsed += 1;
        const earned = pState.lessonEarned[lessonId] || { curiosity: 0, empathy: 0, kindness: 0, attempts: 0, bestCount: 0, rebuttalStars: 0 };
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

        // Ghi nhật ký bài học chi tiết để đồng bộ lên server cho Phụ huynh theo dõi
        const dt = getLiveDateTimeInfo();
        pState.lessonLogs = Array.isArray(pState.lessonLogs) ? pState.lessonLogs : [];
        pState.lessonLogs.unshift({
          id: `${lessonId}_${Date.now()}`,
          lessonId,
          dayLabel: lessonObj ? lessonObj.dayLabel : lessonId,
          title: lessonObj ? lessonObj.title : "Bài học",
          completedAt: dt.fullLabel.replace(/^🕒\s*/, ""),
          completedAtTs: Date.now(),
          dateStr: getTodayStr(),
          quizBestCount: earned.bestCount || 0,
          quizTotal: lessonObj && Array.isArray(lessonObj.quiz) ? lessonObj.quiz.length : 0,
          pointsEarned: (earned.curiosity || 0) + (earned.empathy || 0) + (earned.kindness || 0),
          openAnswer: (pState.openAnswers && pState.openAnswers[lessonId]) || ""
        });
        if (pState.lessonLogs.length > 120) pState.lessonLogs = pState.lessonLogs.slice(0, 120);
      }

      const curIdx = lessons.findIndex((l) => l.id === lessonId);
      if (curIdx >= 0 && curIdx + 1 < lessons.length) {
        pState.currentLessonId = lessons[curIdx + 1].id;
        pState.currentStep = 0;
      }

      saveState({
        syncCloud: true,
        immediate: true,
        notifyPush: true,
        childId: profile ? profile.id : null
      });
      showToast(
        isCloudSyncReady()
          ? "🎉 Hoàn thành bài hôm nay (+20đ)! Đang đẩy kết quả lên server cho Bố/Mẹ..."
          : "🎉 Hoàn thành bài hôm nay (+20 điểm)! Bài mới sẽ mở vào ngày mai."
      );
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    resetLesson(lessonId) {
      const profile = getProfile();
      if (!profile) return;
      const pState = getPState(profile.id);
      const lessons = getAvailableLessons(profile, pState);
      const lesson = lessons.find((l) => l.id === lessonId);
      if (!lesson) return;

      const earned = pState.lessonEarned[lessonId];
      if (earned) {
        pState.scores.curiosity = Math.max(0, pState.scores.curiosity - (earned.curiosity || 0));
        pState.scores.empathy = Math.max(0, pState.scores.empathy - (earned.empathy || 0));
        pState.scores.kindness = Math.max(0, pState.scores.kindness - (earned.kindness || 0));
        pState.quizAttempts = Math.max(0, pState.quizAttempts - (earned.attempts || 0));
        pState.quizBestCount = Math.max(0, pState.quizBestCount - (earned.bestCount || 0));
        pState.rebuttalStars = Math.max(0, (pState.rebuttalStars || 0) - (earned.rebuttalStars || 0));
        delete pState.lessonEarned[lessonId];
      }
      if (pState.completedLessons.includes(lessonId)) {
        pState.completedLessons = pState.completedLessons.filter((id) => id !== lessonId);
        pState.daysElapsed = Math.max(1, pState.daysElapsed - 1);
      }
      delete pState.quizSubmitted[lessonId];
      lesson.quiz.forEach((_, idx) => {
        const k = `${lessonId}_q${idx}`;
        delete pState.quizAnswers[k];
        if (pState.quizRebuttals) delete pState.quizRebuttals[k];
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
      saveState({ syncCloud: true });
      showToast(`🔄 Đã reset "${lesson.dayLabel}" và hoàn lại điểm!`);
      render();
    },
    unlockTodayOverride() {
      const pState = getPState();
      pState.dailyUnlockOverride = true;
      saveState({ syncCloud: true });
      showToast("🔓 Đã mở khóa sớm bài tiếp theo cho con!");
      render();
    },
    resetEntireProfile() {
      const profile = getProfile();
      if (!profile) return;
      openConfirmModal({
        icon: "⚠️",
        title: "Xác nhận reset toàn bộ tiến trình?",
        message: `Đưa toàn bộ điểm số và lịch sử học của bé "${profile.name}" về 0 điểm và Ngày 1?`,
        confirmText: "🗑️ Xác nhận reset",
        confirmBtnClass: "btn-danger",
        onConfirm: () => {
          const old = getPState(profile.id);
          const fresh = defaultProfileState(old.customRewards);
          fresh.moneySeriesAdded = old.moneySeriesAdded;
          fresh.customOpenQuestions = old.customOpenQuestions || {};
          fresh.lastResetAt = Date.now();
          state.byProfile[profile.id] = fresh;
          saveState({ syncCloud: true, childId: profile.id });
          showToast(`🗑️ Đã đưa toàn bộ hồ sơ ${profile.name} về 0 điểm và Ngày 1!`);
          render();
        }
      });
    },
    redeemReward(rewardId) {
      const profile = getProfile();
      if (!profile) return;
      const pState = getPState(profile.id);
      const rw = getActiveRewards(profile.id).find((r) => r.id === rewardId);
      if (!rw || getTotalPoints(pState) < rw.cost) return;
      pState.spentPoints = (pState.spentPoints || 0) + rw.cost;
      pState.redeemedRewards.unshift({
        title: rw.title,
        date: new Date().toLocaleDateString("vi-VN")
      });
      saveState({ syncCloud: true, childId: profile.id });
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
      const profile = getProfile();
      if (!profile) return;
      const rw = getActiveRewards(profile.id).find((r) => r.id === rewardId);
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
      const profile = getProfile();
      if (!profile) return;
      const pState = getPState(profile.id);
      const tEl = document.getElementById("rewardTitleInput");
      const cEl = document.getElementById("rewardCostInput");
      const title = (tEl ? tEl.value : "").trim();
      const cost = parseInt(cEl ? cEl.value : "", 10);
      if (!title) return showToast("Vui lòng nhập tên phần quà!");
      if (!cost || cost < 5) return showToast("Vui lòng nhập số điểm hợp lệ (từ 5 điểm trở lên)!");

      if (!Array.isArray(pState.customRewards) || !pState.customRewards.length) {
        pState.customRewards = AppData.rewards.map((r) => ({ ...r }));
      }
      if (editingRewardId) {
        const idx = pState.customRewards.findIndex((r) => r.id === editingRewardId);
        if (idx >= 0) pState.customRewards[idx] = { id: editingRewardId, title, cost, icon: draftRewardIcon || "🎁" };
        showToast(`✅ Đã cập nhật phần quà cho ${profile.name}!`);
      } else {
        pState.customRewards.push({ id: "rw_" + Date.now(), title, cost, icon: draftRewardIcon || "🎁" });
        showToast(`🎁 Đã thêm phần quà riêng cho ${profile.name}!`);
      }
      editingRewardId = null;
      draftRewardIcon = "🎁";
      saveState({ syncCloud: true, childId: profile.id });
      render();
    },
    deleteReward(rewardId) {
      const profile = getProfile();
      if (!profile) return;
      const pState = getPState(profile.id);
      if (!Array.isArray(pState.customRewards) || pState.customRewards.length <= 1) {
        return showToast("Cần giữ lại ít nhất 1 phần quà!");
      }
      pState.customRewards = pState.customRewards.filter((r) => r.id !== rewardId);
      if (editingRewardId === rewardId) editingRewardId = null;
      saveState({ syncCloud: true, childId: profile.id });
      showToast("🗑️ Đã xóa phần quà.");
      render();
    },
    resetDefaultRewards() {
      const profile = getProfile();
      if (!profile) return;
      getPState(profile.id).customRewards = AppData.rewards.map((r) => ({ ...r }));
      editingRewardId = null;
      draftRewardIcon = "🎁";
      saveState({ syncCloud: true, childId: profile.id });
      showToast(`🔄 Đã khôi phục 4 quà mặc định cho ${profile.name}!`);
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
    fillTopicSample(text) {
      const pState = getPState();
      pState.lastTopicInput = text;
      const el = document.getElementById("topicProposalInput");
      if (el) el.value = text;
      this.evaluateTopicInput();
    },
    saveGeminiKey() {
      const el = document.getElementById("geminiKeyInput");
      const val = (el ? el.value : "").trim();
      if (!val) return showToast("Vui lòng dán Gemini API Key trước khi lưu!");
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
      if (!key) return showToast("Chưa có Gemini API Key!");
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
      if (!key) return showToast("Chưa có Gemini API Key!");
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
        showToast("🔑 Hãy dán Gemini API Key trong ⚙️ Cài Đặt → 🤖 Kết nối AI trước nhé!");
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
        saveState({ syncCloud: true, childId: profileId });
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
        showToast("🔑 Hãy dán Gemini API Key trong ⚙️ Cài Đặt → 🤖 Kết nối AI trước nhé!");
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
        saveState({ syncCloud: true, childId: profile.id });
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
      saveState({ syncCloud: true });
      showToast("🗑️ Đã xóa bài khỏi Kho Database chung.");
      render();
    },
    async evaluateTopicInput() {
      const profile = getProfile();
      if (!profile) return;
      const pState = getPState(profile.id);
      const el = document.getElementById("topicProposalInput");
      const val = el ? el.value : pState.lastTopicInput;
      pState.lastTopicInput = val;

      if ((state.geminiApiKey || "").trim()) {
        aiBusyEval = true;
        render();
        try {
          pState.lastEvaluation = await Advisor.evaluateTopicWithAI(state.geminiApiKey, val, profile, pState, state.geminiModel);
          aiStatusNote = `✅ Đã phân tích bằng ${state.geminiModel || "gemini-4-hydrogen"}.`;
          showToast("🤖 Đã phân tích chủ đề bằng AI thật!");
        } catch (err) {
          aiStatusNote = `⚠️ Lỗi AI (${err.message}) — đã dùng bản Offline.`;
          pState.lastEvaluation = Advisor.evaluateTopic(val, profile, pState);
          showToast("Lỗi gọi Gemini API — chuyển sang chế độ Offline.");
        } finally {
          aiBusyEval = false;
          saveState();
          render();
        }
        return;
      }

      pState.lastEvaluation = Advisor.evaluateTopic(val, profile, pState);
      saveState();
      render();
    },
    async generateLessonFromAdvisor() {
      if (!state.geminiApiKey || aiBusyLesson) return;
      const profile = getProfile();
      if (!profile) return;
      const pState = getPState(profile.id);
      const topic = pState.lastTopicInput || (pState.lastEvaluation && pState.lastEvaluation.topicTitle) || "";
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
        saveState({ syncCloud: true, childId: profile.id });
        showToast(`✨ Đã tạo bài "${newLesson.title}" vào Kho chung & Lộ trình!`);
      } catch (err) {
        showToast("❌ Không tạo được bài học AI: " + err.message);
      } finally {
        aiBusyLesson = false;
        render();
      }
    },
    injectMoneyLessons() {
      const profile = getProfile();
      if (!profile) return;
      const pState = getPState(profile.id);
      pState.moneySeriesAdded = true;
      pState.lastEvaluation = Advisor.evaluateTopic(pState.lastTopicInput, profile, pState);
      saveState({ syncCloud: true, childId: profile.id });
      showToast(`🎉 Đã thêm 3 bài 'Đồng tiền & Nhân cách' vào Lộ trình của ${profile.name}!`);
      render();
    },
    saveTopicForLater() {
      const pState = getPState();
      if (pState.lastTopicInput && !pState.savedFutureTopics.includes(pState.lastTopicInput)) {
        pState.savedFutureTopics.push(pState.lastTopicInput);
      }
      saveState({ syncCloud: true });
      showToast("📌 Đã lưu chủ đề vào Kho Tuổi lớn hơn của bé!");
      render();
    },
    rateOpenQuestion(lessonId, stars) {
      const pState = getPState();
      pState.parentRatings[lessonId] = stars;
      saveState({ syncCloud: true });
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

      if (!lessonId) return showToast("Vui lòng chọn ngày/bài học trong tiến trình!");
      if (!openQuestion) return showToast("Vui lòng nhập nội dung câu hỏi mở!");

      const pState = getPState();
      pState.customOpenQuestions = pState.customOpenQuestions || {};
      pState.customOpenQuestions[lessonId] = {
        openQuestion,
        parentRubric: parentRubric || "Đánh giá 1–5 sao theo chiều sâu suy nghĩ và sự chân thành của con.",
        updatedAt: getTodayStr()
      };
      editingOpenQLessonId = null;
      saveState({ syncCloud: true });
      showToast("✅ Đã lưu câu hỏi mở vào ngày đã chọn!");
      render();
    },
    deleteCustomOpenQuestion(lessonId) {
      const pState = getPState();
      if (pState.customOpenQuestions && pState.customOpenQuestions[lessonId]) {
        delete pState.customOpenQuestions[lessonId];
      }
      if (editingOpenQLessonId === lessonId) editingOpenQLessonId = null;
      saveState({ syncCloud: true });
      showToast("🔄 Đã xóa câu hỏi tùy chỉnh / khôi phục mặc định!");
      render();
    },
    exportBackupJson() {
      const safeClone = JSON.parse(JSON.stringify(state));
      safeClone.geminiApiKey = "";
      const blob = new Blob([JSON.stringify(safeClone, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `hanh-tinh-to-mo-backup-${getTodayStr()}.json`;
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
            return showToast("❌ File sao lưu không đúng định dạng!");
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
            const owner = state.parents.find((pa) => pa.id === pr.ownerParentId) || state.parents[0];
            state.byProfile[pr.id] = ensureProfileShape(
              state.byProfile[pr.id] || {},
              owner ? owner.customRewards : AppData.rewards
            );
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
    if (pendingConfirmModal && e.key === "Escape") {
      closeConfirmModal();
      return;
    }
    if (state.mode === "parent" && !parentUnlocked && parentAuthView === "login") {
      if (/^\d$/.test(e.key)) window.App.pressPinKey(e.key);
      else if (e.key === "Backspace") window.App.backspacePin();
    } else if (state.mode === "child" && pendingLoginChildId) {
      if (/^\d$/.test(e.key)) window.App.pressChildPinKey(e.key);
      else if (e.key === "Backspace") window.App.backspaceChildPin();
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

  window.addEventListener("online", function () {
    if (isCloudSyncReady()) {
      performCloudSync({ pushAfterMerge: Boolean(state.cloudSync.pendingPush), silent: true });
    }
  });

  // Kiểm tra Link Kết nối nhanh (?fb=...&fam=...) nếu vừa mở từ link Bố/Mẹ gửi
  if (window.CloudSync) {
    const quickCfg = CloudSync.readQuickConnectFromUrl();
    if (quickCfg) {
      state.cloudSync = {
        ...defaultCloudSyncConfig(),
        ...(state.cloudSync || {}),
        firebaseUrl: quickCfg.firebaseUrl,
        familyCode: quickCfg.familyCode,
        authToken: quickCfg.authToken || "",
        enabled: true
      };
      saveState();
      showToast(`☁️ Đã tự động kết nối Server Gia Đình (${quickCfg.familyCode})!`);
    }
  }

  render();

  if (isCloudSyncReady()) {
    performCloudSync({ pushAfterMerge: Boolean(state.cloudSync.pendingPush), silent: true });
  }
})();
