(function () {
  const STORAGE_KEY = "la_ban_truong_thanh_v3";
  const DEFAULT_PIN = "1234";
  const DEFAULT_CCCD = "000000000000";
  const LESSON_REPO_PASSWORD = "dung1990";
  const DEFAULT_TOPIC_HINT = "Đồng tiền: cách sử dụng, lý do dùng tiền, cách quản lý tiền, lợi ích và nguy cơ của bé khi dùng tiền";
  const REWARD_ICONS = ["🎁", "🍲", "📚", "🍦", "🚲", "🏕️", "🎬", "⚽", "🧩", "🎨", "🏛️", "⭐"];
  const LESSON_REPO_AGE_GROUPS = [
    { id: "age_3_5", label: "🧸 3 – 5 tuổi (Mầm non)", shortLabel: "3–5t", min: 3, max: 5 },
    { id: "age_6_7", label: "🌱 6 – 7 tuổi (Tiểu học nhỏ)", shortLabel: "6–7t", min: 6, max: 7 },
    { id: "age_8_10", label: "🧭 8 – 10 tuổi (Tiểu học lớn)", shortLabel: "8–10t", min: 8, max: 10 },
    { id: "age_11_13", label: "⚡ 11 – 13 tuổi (THCS)", shortLabel: "11–13t", min: 11, max: 13 },
    { id: "age_14_18", label: "🎓 14 – 18 tuổi (THPT)", shortLabel: "14–18t", min: 14, max: 18 }
  ];
  const LESSON_IMAGE_OPTIONS = [
    { path: "assets/images/lesson1_fact_opinion.jpg", label: "🔍 Tranh 1 — Thám tử & Sự thật" },
    { path: "assets/images/lesson2_empathy_emotions.jpg", label: "💛 Tranh 2 — Cảm xúc & Thấu hiểu" },
    { path: "assets/images/lesson3_curiosity_questions.jpg", label: "❓ Tranh 3 — Tò mò & Đặt câu hỏi" },
    { path: "assets/images/lesson4_peer_pressure.jpg", label: "🧭 Tranh 4 — Bản lĩnh & Đám đông" },
    { path: "assets/images/lesson5_money_needs_wants.jpg", label: "💰 Tranh 5 — Đồng tiền & Tiết kiệm" },
    { path: "assets/images/lesson6_kindness_boundaries.jpg", label: "🤝 Tranh 6 — Nhân ái & Ranh giới" }
  ];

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
    settings: "parent"   // "parent" | "sync" | "ai" | "library" | "durations"
  };

  // Trạng thái Kho Dữ Liệu Bài Học (chỉ giữ trong RAM, tự khóa khi tải lại / khóa PIN)
  let lessonRepoUnlocked = false;
  let lessonRepoPasswordError = "";
  let lessonRepoSubTab = "lessons"; // "notices" | "curriculums" | "lessons"
  let repoNoticeFilter = "unread"; // "unread" | "all" | "handled" | "children"
  let lessonRepoSearch = "";
  let lessonRepoAgeFilter = "ALL";
  let editingRepoLessonId = null; // null | "NEW" | "<lessonId>"
  let draftRepoLesson = null;
  let draftRepoLessonMeta = null;

  // Trạng thái Trình tạo Bộ Giáo Trình mới (chỉ giữ trong RAM)
  const CURRICULUM_COUNT_PRESETS = [
    { count: 3, label: "3 bài", sub: "Mini" },
    { count: 5, label: "5 bài", sub: "Nhanh" },
    { count: 7, label: "7 bài", sub: "1 tuần" },
    { count: 14, label: "14 bài", sub: "2 tuần" },
    { count: 21, label: "21 bài", sub: "3 tuần" },
    { count: 28, label: "28 bài", sub: "4 tuần" }
  ];
  let editingCurriculumId = null; // null | "NEW" | "<curriculumId>"
  let draftCurriculum = null;
  let curriculumPickerOpen = false;
  let curriculumPickerSearch = "";
  let curriculumPickerAgeFilter = "MATCH";
  let curriculumPickerSelectedIds = [];
  let aiBusyCurriculum = false;
  let aiCurriculumProgressText = "";
  let aiCurriculumCancelRequested = false;
  let aiCurriculumCount = 7;
  let aiCurriculumFocus = "";

  // Trạng thái Hộp thư phản hồi của Bố/Mẹ ở Góc Bé
  let childReplyModalMode = null; // null | "unread" | "all"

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
      lessonResetAt: {},
      lessonActivityAt: {},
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
      lessonResetAt: p.lessonResetAt && typeof p.lessonResetAt === "object" ? p.lessonResetAt : {},
      lessonActivityAt: p.lessonActivityAt && typeof p.lessonActivityAt === "object" ? p.lessonActivityAt : {},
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

  function getBuiltInCurriculums() {
    const out = [];
    if (window.PrimaryStudySkillsCurriculum && window.PrimaryStudySkillsCurriculum.id) {
      out.push(window.PrimaryStudySkillsCurriculum);
    }
    return out;
  }

  function ensureBuiltInCurriculums(targetState) {
    if (!targetState) return;
    targetState.customCurriculums = Array.isArray(targetState.customCurriculums) ? targetState.customCurriculums : [];
    const deletedSet = new Set((targetState.deletedIds && targetState.deletedIds.curriculums) || []);
    const existingIds = new Set(targetState.customCurriculums.map((c) => c && c.id).filter(Boolean));
    getBuiltInCurriculums().forEach((bc) => {
      if (deletedSet.has(bc.id) || existingIds.has(bc.id)) return;
      targetState.customCurriculums.push(JSON.parse(JSON.stringify(bc)));
    });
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
          parsed.lessonOverrides = parsed.lessonOverrides && typeof parsed.lessonOverrides === "object" ? parsed.lessonOverrides : {};
          parsed.customCurriculums = Array.isArray(parsed.customCurriculums) ? parsed.customCurriculums : [];
          parsed.profileChangeNotices = Array.isArray(parsed.profileChangeNotices) ? parsed.profileChangeNotices : [];
          parsed.adminProfileSnapshots =
            parsed.adminProfileSnapshots && typeof parsed.adminProfileSnapshots === "object"
              ? parsed.adminProfileSnapshots
              : null;
          parsed.cloudSync = { ...defaultCloudSyncConfig(), ...(parsed.cloudSync || {}) };
          parsed.deletedIds = {
            parents: Array.isArray(parsed.deletedIds && parsed.deletedIds.parents) ? parsed.deletedIds.parents : [],
            profiles: Array.isArray(parsed.deletedIds && parsed.deletedIds.profiles) ? parsed.deletedIds.profiles : [],
            lessons: Array.isArray(parsed.deletedIds && parsed.deletedIds.lessons) ? parsed.deletedIds.lessons : [],
            curriculums: Array.isArray(parsed.deletedIds && parsed.deletedIds.curriculums) ? parsed.deletedIds.curriculums : [],
            notices: Array.isArray(parsed.deletedIds && parsed.deletedIds.notices) ? parsed.deletedIds.notices : []
          };
          parsed.updatedAt = Number(parsed.updatedAt || 0);
          ensureBuiltInCurriculums(parsed);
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

    const freshState = {
      mode: "child",
      childTab: "today",
      activeParentId: defParent.id,
      activeProfileId: initialProfiles[0].id,
      geminiApiKey: "",
      geminiModel: "gemini-4-hydrogen",
      detectedModels: [],
      sharedLessonBank: [],
      lessonOverrides: {},
      customCurriculums: [],
      profileChangeNotices: [],
      adminProfileSnapshots: null,
      cloudSync: defaultCloudSyncConfig(),
      deletedIds: { parents: [], profiles: [], lessons: [], curriculums: [], notices: [] },
      updatedAt: 0,
      parents: [defParent],
      profiles: initialProfiles,
      byProfile
    };
    ensureBuiltInCurriculums(freshState);
    return freshState;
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
        ensureBuiltInCurriculums(state);
        reconcileAdminProfileSnapshots({ emitNotices: true });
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

  function hasActiveLessonOverride(lessonId) {
    const ov = state.lessonOverrides && state.lessonOverrides[lessonId];
    return Boolean(ov && !ov._reset);
  }

  function applyLessonOverride(lesson) {
    if (!lesson || !lesson.id) return lesson;
    const ov = state.lessonOverrides && state.lessonOverrides[lesson.id];
    if (!ov || ov._reset) return lesson;
    const merged = {
      ...lesson,
      ...JSON.parse(JSON.stringify(ov)),
      id: lesson.id,
      _isEdited: true
    };
    delete merged._reset;
    merged.hasOpenQuestion = Boolean(merged.openQuestion && String(merged.openQuestion).trim());
    return merged;
  }

  function normalizeSearchText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "d")
      .toLowerCase()
      .trim();
  }

  function getLessonPrimaryAgeGroupId(minAge) {
    const a = Number(minAge !== undefined ? minAge : 6);
    if (a <= 5) return "age_3_5";
    if (a <= 7) return "age_6_7";
    if (a <= 10) return "age_8_10";
    if (a <= 13) return "age_11_13";
    return "age_14_18";
  }

  function getMasterLessonCatalog() {
    const seenIds = new Set();
    const entries = [];

    function pushEntry(rawLesson, source, sourceLabel, isBuiltIn, ownerChildId) {
      if (!rawLesson || !rawLesson.id || seenIds.has(rawLesson.id)) return;
      seenIds.add(rawLesson.id);
      const effective = applyLessonOverride(rawLesson);
      const minAge = effective.minAge !== undefined ? Number(effective.minAge) : 6;
      const maxAge = effective.maxAge !== undefined ? Number(effective.maxAge) : 18;
      entries.push({
        id: effective.id,
        rawLesson,
        lesson: effective,
        source,
        sourceLabel,
        isBuiltIn,
        ownerChildId: ownerChildId || null,
        isEdited: hasActiveLessonOverride(effective.id),
        minAge,
        maxAge,
        ageGroupId: getLessonPrimaryAgeGroupId(minAge)
      });
    }

    (AppData.coreLessons || []).forEach((l) => pushEntry(l, "core", "Bài nền tảng", true));
    (window.Month1ExtraLessons || []).forEach((l) => pushEntry(l, "month1", "Giáo trình Tháng 1", true));
    (AppData.moneySeriesLessons || []).forEach((l) => pushEntry(l, "money", "Chuyên đề Tiền", true));
    getBuiltInCurriculums().forEach((bc) => {
      const liveCurr = (state.customCurriculums || []).find((c) => c && c.id === bc.id);
      const srcLessons = liveCurr && Array.isArray(liveCurr.lessons) ? liveCurr.lessons : bc.lessons || [];
      srcLessons.forEach((l) => pushEntry(l, "study_skills", bc.title || "Bộ giáo trình sẵn", true));
    });
    (state.sharedLessonBank || []).forEach((l) => pushEntry(l, "shared", l.isManualRepo ? "Bài tự tạo" : "Kho AI", false));

    (state.profiles || []).forEach((pr) => {
      const ps = state.byProfile && state.byProfile[pr.id];
      if (ps && Array.isArray(ps.aiLessons)) {
        ps.aiLessons.forEach((l) => pushEntry(l, "child_ai", `Bài riêng (${pr.name})`, false, pr.id));
      }
    });

    entries.sort((a, b) => {
      if (a.minAge !== b.minAge) return a.minAge - b.minAge;
      if (a.maxAge !== b.maxAge) return a.maxAge - b.maxAge;
      const ordA = a.lesson.order !== undefined ? Number(a.lesson.order) : 999;
      const ordB = b.lesson.order !== undefined ? Number(b.lesson.order) : 999;
      if (ordA !== ordB) return ordA - ordB;
      return String(a.lesson.title || "").localeCompare(String(b.lesson.title || ""), "vi");
    });

    return entries.map((item, idx) => ({
      ...item,
      seqNumber: idx + 1,
      seqLabel: "#" + String(idx + 1).padStart(2, "0")
    }));
  }

  function filterMasterCatalog(catalog, query, ageFilter) {
    const rawQ = String(query || "").trim();
    const normQ = normalizeSearchText(rawQ);
    const numQ = rawQ.replace(/^#/, "").trim();
    const isNumQuery = /^\d+$/.test(numQ);

    return catalog.filter((item) => {
      if (ageFilter === "EDITED") {
        if (!item.isEdited && item.isBuiltIn) return false;
      } else if (ageFilter && ageFilter !== "ALL") {
        const grp = LESSON_REPO_AGE_GROUPS.find((g) => g.id === ageFilter);
        if (grp) {
          if (item.minAge > grp.max || item.maxAge < grp.min) return false;
        }
      }

      if (!normQ) return true;
      const l = item.lesson;
      if (isNumQuery && (item.seqNumber === Number(numQ) || item.seqLabel.includes(numQ))) {
        return true;
      }
      const normTitle = normalizeSearchText(l.title || "");
      const normPillar = normalizeSearchText(l.pillar || "");
      const normDay = normalizeSearchText(l.dayLabel || "");
      const normId = normalizeSearchText(l.id || "");
      return (
        normTitle.includes(normQ) ||
        normPillar.includes(normQ) ||
        normDay.includes(normQ) ||
        normId.includes(normQ) ||
        item.seqLabel.toLowerCase().includes(normQ)
      );
    });
  }

  // ==================== THÔNG BÁO HỒ SƠ BÉ & BỘ GIÁO TRÌNH TÙY CHỈNH ====================
  function formatDobDisplay(dobStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dobStr || "").trim());
    if (!m) return String(dobStr || "Chưa rõ");
    return `${m[3]}/${m[2]}/${m[1]}`;
  }

  function findOptionLabel(list, id, fallback) {
    const found = (list || []).find((x) => x.id === id);
    return found ? found.label : fallback || String(id || "");
  }

  function buildProfileSnapshot(rawProfile) {
    if (!rawProfile) return null;
    const enriched = Advisor.enrichProfile(rawProfile);
    const interestIds = Array.from(new Set(Array.isArray(rawProfile.interests) ? rawProfile.interests : [])).sort();
    const traitIds = Array.from(new Set(Array.isArray(rawProfile.traits) ? rawProfile.traits : [])).sort();
    return {
      name: String(rawProfile.name || "").trim(),
      avatar: String(rawProfile.avatar || "🧒"),
      gender: String(rawProfile.gender || "boy"),
      genderLabel: enriched.genderLabel || "",
      dob: String(rawProfile.dob || ""),
      displayAge: enriched.ageInfo ? enriched.ageInfo.displayAge : "",
      bandLabel: enriched.band ? enriched.band.label : "",
      pin: String(rawProfile.pin || "").trim(),
      interests: interestIds,
      interestLabels: interestIds
        .map((id) => findOptionLabel(AppData.interestCatalog, id, id))
        .filter(Boolean),
      customInterest: String(rawProfile.customInterest || "").trim(),
      temperament: String(rawProfile.temperament || "balanced"),
      temperamentLabel: findOptionLabel(AppData.temperamentOptions, rawProfile.temperament || "balanced", "Cân bằng"),
      learningStyle: String(rawProfile.learningStyle || "visual"),
      learningStyleLabel: findOptionLabel(AppData.learningStyleOptions, rawProfile.learningStyle || "visual", ""),
      conflictStyle: String(rawProfile.conflictStyle || "negotiate"),
      conflictStyleLabel: findOptionLabel(AppData.conflictStyleOptions, rawProfile.conflictStyle || "negotiate", ""),
      motivation: String(rawProfile.motivation || "detective_challenge"),
      motivationLabel: findOptionLabel(AppData.motivationOptions, rawProfile.motivation || "detective_challenge", ""),
      familyRole: String(rawProfile.familyRole || "oldest"),
      familyRoleLabel: findOptionLabel(AppData.familyRoleOptions, rawProfile.familyRole || "oldest", ""),
      traits: traitIds,
      traitLabels: traitIds
        .map((id) => findOptionLabel(AppData.traitFocusCatalog, id, id))
        .filter(Boolean),
      recentChallenge: String(rawProfile.recentChallenge || "").trim(),
      note: String(rawProfile.note || "").trim(),
      updatedAt: Number(rawProfile.updatedAt || Date.now())
    };
  }

  function computeProfileFieldChanges(oldSnap, newSnap) {
    if (!oldSnap || !newSnap) return [];
    const changes = [];
    const pushChange = (field, label, fromVal, toVal, affectsCurriculum) => {
      changes.push({
        field,
        label,
        from: fromVal || "(Trống)",
        to: toVal || "(Trống)",
        affectsCurriculum: Boolean(affectsCurriculum)
      });
    };

    if ((oldSnap.name || "") !== (newSnap.name || "")) {
      pushChange("name", "Tên / Biệt danh", oldSnap.name, newSnap.name, false);
    }
    if ((oldSnap.avatar || "") !== (newSnap.avatar || "")) {
      pushChange("avatar", "Biểu tượng", oldSnap.avatar, newSnap.avatar, false);
    }
    if ((oldSnap.gender || "") !== (newSnap.gender || "")) {
      pushChange("gender", "Giới tính", oldSnap.genderLabel || oldSnap.gender, newSnap.genderLabel || newSnap.gender, true);
    }
    if ((oldSnap.dob || "") !== (newSnap.dob || "")) {
      const fromDob = `${formatDobDisplay(oldSnap.dob)}${oldSnap.displayAge ? ` (${oldSnap.displayAge})` : ""}`;
      const toDob = `${formatDobDisplay(newSnap.dob)}${newSnap.displayAge ? ` (${newSnap.displayAge})` : ""}`;
      pushChange("dob", "Ngày sinh / Độ tuổi", fromDob, toDob, true);
    }
    if ((oldSnap.pin || "") !== (newSnap.pin || "")) {
      const fromPin = oldSnap.pin ? "Đang bật mã PIN" : "Không khóa PIN";
      const toPin = newSnap.pin ? (oldSnap.pin ? "Đã đổi mã PIN mới" : "Đã bật mã PIN 4 số") : "Đã tắt khóa PIN";
      pushChange("pin", "Mã PIN bé", fromPin, toPin, false);
    }

    const oldInt = Array.isArray(oldSnap.interests) ? [...oldSnap.interests].sort() : [];
    const newInt = Array.isArray(newSnap.interests) ? [...newSnap.interests].sort() : [];
    if (oldInt.join("|") !== newInt.join("|")) {
      const added = newInt
        .filter((x) => !oldInt.includes(x))
        .map((id) => `+ ${findOptionLabel(AppData.interestCatalog, id, id)}`);
      const removed = oldInt
        .filter((x) => !newInt.includes(x))
        .map((id) => `- ${findOptionLabel(AppData.interestCatalog, id, id)}`);
      pushChange(
        "interests",
        "Sở thích",
        (oldSnap.interestLabels || []).join(", ") || "(Chưa chọn)",
        [...added, ...removed].join(" • ") || (newSnap.interestLabels || []).join(", "),
        true
      );
    }

    if ((oldSnap.customInterest || "") !== (newSnap.customInterest || "")) {
      pushChange("customInterest", "Sở thích riêng tự điền", oldSnap.customInterest, newSnap.customInterest, true);
    }
    if ((oldSnap.temperament || "") !== (newSnap.temperament || "")) {
      pushChange("temperament", "Khí chất giao tiếp", oldSnap.temperamentLabel, newSnap.temperamentLabel, true);
    }
    if ((oldSnap.learningStyle || "") !== (newSnap.learningStyle || "")) {
      pushChange("learningStyle", "Kênh tiếp thu mạnh nhất", oldSnap.learningStyleLabel, newSnap.learningStyleLabel, true);
    }
    if ((oldSnap.conflictStyle || "") !== (newSnap.conflictStyle || "")) {
      pushChange("conflictStyle", "Phản ứng khi gặp xung đột", oldSnap.conflictStyleLabel, newSnap.conflictStyleLabel, true);
    }
    if ((oldSnap.motivation || "") !== (newSnap.motivation || "")) {
      pushChange("motivation", "Động lực học tập", oldSnap.motivationLabel, newSnap.motivationLabel, true);
    }
    if ((oldSnap.familyRole || "") !== (newSnap.familyRole || "")) {
      pushChange("familyRole", "Vị trí trong gia đình", oldSnap.familyRoleLabel, newSnap.familyRoleLabel, true);
    }

    const oldTr = Array.isArray(oldSnap.traits) ? [...oldSnap.traits].sort() : [];
    const newTr = Array.isArray(newSnap.traits) ? [...newSnap.traits].sort() : [];
    if (oldTr.join("|") !== newTr.join("|")) {
      const added = newTr
        .filter((x) => !oldTr.includes(x))
        .map((id) => `+ ${findOptionLabel(AppData.traitFocusCatalog, id, id)}`);
      const removed = oldTr
        .filter((x) => !newTr.includes(x))
        .map((id) => `- ${findOptionLabel(AppData.traitFocusCatalog, id, id)}`);
      pushChange(
        "traits",
        "Đặc tính cần bồi dưỡng",
        (oldSnap.traitLabels || []).join(", ") || "(Chưa chọn)",
        [...added, ...removed].join(" • ") || (newSnap.traitLabels || []).join(", "),
        true
      );
    }

    if ((oldSnap.recentChallenge || "") !== (newSnap.recentChallenge || "")) {
      pushChange("recentChallenge", "Thách thức thực tế gần đây", oldSnap.recentChallenge, newSnap.recentChallenge, true);
    }
    if ((oldSnap.note || "") !== (newSnap.note || "")) {
      pushChange("note", "Ghi chú riêng của Bố/Mẹ", oldSnap.note, newSnap.note, true);
    }

    return changes;
  }

  function recordProfileChangeNotice(type, newProfile, oldProfile) {
    if (!newProfile || !newProfile.id) return null;
    const newSnap = buildProfileSnapshot(newProfile);
    const oldSnap = oldProfile ? buildProfileSnapshot(oldProfile) : null;
    const changes = type === "profile_updated" && oldSnap ? computeProfileFieldChanges(oldSnap, newSnap) : [];

    state.adminProfileSnapshots = state.adminProfileSnapshots || {};
    state.adminProfileSnapshots[newProfile.id] = newSnap;

    if (type === "profile_updated" && changes.length === 0) {
      return null;
    }

    const now = Date.now();
    const notice = {
      id: `pn_${now}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      childId: newProfile.id,
      childName: newProfile.name || "Bé",
      childAvatar: newProfile.avatar || "🧒",
      parentId: newProfile.ownerParentId || (state.parents[0] && state.parents[0].id) || "",
      parentName: getParentNameById(newProfile.ownerParentId || (state.parents[0] && state.parents[0].id)),
      createdAt: now,
      updatedAt: now,
      dateLabel: formatSyncClock(),
      affectsCurriculum: type === "new_child" ? true : changes.some((c) => c.affectsCurriculum),
      changes,
      profileSnapshot: newSnap,
      status: "unread",
      handledAction: "",
      handledAt: 0,
      curriculumId: null
    };

    state.profileChangeNotices = Array.isArray(state.profileChangeNotices) ? state.profileChangeNotices : [];
    state.profileChangeNotices.unshift(notice);
    if (state.profileChangeNotices.length > 120) {
      state.profileChangeNotices = state.profileChangeNotices.slice(0, 120);
    }
    return notice;
  }

  function reconcileAdminProfileSnapshots(opts) {
    const emitNotices = Boolean(opts && opts.emitNotices);
    const hadBaseline = Boolean(state.adminProfileSnapshots && typeof state.adminProfileSnapshots === "object");
    if (!hadBaseline) {
      state.adminProfileSnapshots = {};
      (state.profiles || []).forEach((pr) => {
        if (pr && pr.id) {
          state.adminProfileSnapshots[pr.id] = buildProfileSnapshot(pr);
        }
      });
      return false;
    }

    let createdAny = false;
    state.profileChangeNotices = Array.isArray(state.profileChangeNotices) ? state.profileChangeNotices : [];

    (state.profiles || []).forEach((pr) => {
      if (!pr || !pr.id) return;
      const newSnap = buildProfileSnapshot(pr);
      const prevSnap = state.adminProfileSnapshots[pr.id];

      if (!prevSnap) {
        if (emitNotices) {
          const alreadyNotified = state.profileChangeNotices.some(
            (n) => n && n.childId === pr.id && n.type === "new_child"
          );
          if (!alreadyNotified) {
            recordProfileChangeNotice("new_child", pr, null);
            createdAny = true;
            return;
          }
        }
        state.adminProfileSnapshots[pr.id] = newSnap;
      } else {
        const changes = computeProfileFieldChanges(prevSnap, newSnap);
        if (changes.length > 0) {
          if (emitNotices) {
            const latestForChild = state.profileChangeNotices.find((n) => n && n.childId === pr.id);
            const alreadyMatchedLatest =
              latestForChild &&
              latestForChild.profileSnapshot &&
              computeProfileFieldChanges(latestForChild.profileSnapshot, newSnap).length === 0;
            if (!alreadyMatchedLatest) {
              const now = Date.now();
              state.profileChangeNotices.unshift({
                id: `pn_${now}_${Math.random().toString(36).slice(2, 6)}`,
                type: "profile_updated",
                childId: pr.id,
                childName: pr.name || "Bé",
                childAvatar: pr.avatar || "🧒",
                parentId: pr.ownerParentId || "",
                parentName: getParentNameById(pr.ownerParentId),
                createdAt: now,
                updatedAt: now,
                dateLabel: formatSyncClock(),
                affectsCurriculum: changes.some((c) => c.affectsCurriculum),
                changes,
                profileSnapshot: newSnap,
                status: "unread",
                handledAction: "",
                handledAt: 0,
                curriculumId: null
              });
              createdAny = true;
            }
          }
          state.adminProfileSnapshots[pr.id] = newSnap;
        }
      }
    });

    return createdAny;
  }

  function getUnreadProfileNoticesCount() {
    return (state.profileChangeNotices || []).filter((n) => n && n.status !== "handled").length;
  }

  function getMatchingCustomCurriculums(profile) {
    if (!profile || !Array.isArray(state.customCurriculums) || !state.customCurriculums.length) return [];
    const age = Number(profile.age || 0);
    return state.customCurriculums
      .filter((c) => {
        if (!c || c.isActive === false || !Array.isArray(c.lessons) || !c.lessons.length) return false;
        if (c.applyScope === "age_group") {
          const minA = Number(c.minAge !== undefined ? c.minAge : 3);
          const maxA = Number(c.maxAge !== undefined ? c.maxAge : 18);
          return Boolean(profile.screenAllowed) && age >= minA && age <= maxA;
        }
        return Array.isArray(c.targetChildIds) && c.targetChildIds.includes(profile.id);
      })
      .sort((a, b) => {
        const aSpecific = a.applyScope === "age_group" ? 1 : 0;
        const bSpecific = b.applyScope === "age_group" ? 1 : 0;
        if (aSpecific !== bSpecific) return aSpecific - bSpecific;
        return Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0);
      });
  }

  function getCurriculumsForChild(childId) {
    const profile = getChildByIdEnriched(childId);
    if (!profile) return [];
    return getMatchingCustomCurriculums(profile);
  }

  function getAvailableLessons(profileObj, pStateObj) {
    const profile = profileObj || getProfile();
    if (!profile) return [];
    const pState = pStateObj || getPState(profile.id);

    const matchingCurrs = getMatchingCustomCurriculums(profile);
    const replaceCurrs = matchingCurrs.filter((c) => c.deliveryMode === "replace");
    const customMap = pState.customOpenQuestions || {};

    const applyOpenQOverrides = (list) =>
      list.map((l) => {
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

    const flattenCurriculumLessons = (currs) => {
      const seenIds = new Set();
      const out = [];
      currs.forEach((curr) => {
        (curr.lessons || []).forEach((rawL, idx) => {
          if (!rawL || !rawL.id || seenIds.has(rawL.id)) return;
          seenIds.add(rawL.id);
          const eff = applyLessonOverride(rawL);
          const cleanDay = String(eff.dayLabel || "").trim();
          out.push({
            ...eff,
            isCurriculumLesson: true,
            _curriculumId: curr.id,
            _curriculumTitle: curr.title || "Bộ giáo trình riêng",
            dayLabel: cleanDay || `Giáo trình • Bài ${idx + 1}`,
            personalReason: `Bộ giáo trình: ${curr.title || "Giáo trình riêng"}`
          });
        });
      });
      return out;
    };

    if (replaceCurrs.length > 0 && profile.screenAllowed) {
      // Nếu có bộ giáo trình "Lộ trình chính" riêng cho bé, ưu tiên bộ đó (cùng các bộ gán riêng khác cho bé nếu có)
      const specificReplace = replaceCurrs.filter((c) => c.applyScope !== "age_group");
      const chosenCurrs =
        specificReplace.length > 0
          ? matchingCurrs.filter((c) => c.applyScope !== "age_group")
          : [replaceCurrs[0]];
      const result = flattenCurriculumLessons(chosenCurrs);
      const seenIds = new Set(result.map((l) => l.id));
      const seenKeys = new Set(result.map((l) => l.topicKey || Advisor.normalizeTopicKey(l.title || l.id)));

      const extras = [];
      if (pState.moneySeriesAdded) extras.push(...AppData.moneySeriesLessons);
      if (Array.isArray(pState.aiLessons) && pState.aiLessons.length) extras.push(...pState.aiLessons);
      extras
        .map((l) => applyLessonOverride(l))
        .forEach((l) => {
          const k = l.topicKey || Advisor.normalizeTopicKey(l.title || l.id);
          if (seenIds.has(l.id) || seenKeys.has(k)) return;
          seenIds.add(l.id);
          seenKeys.add(k);
          result.push(l);
        });

      return applyOpenQOverrides(result);
    }

    const prependedLessons = profile.screenAllowed ? flattenCurriculumLessons(matchingCurrs) : [];
    const prependedIds = new Set(prependedLessons.map((l) => l.id));
    const prependedKeys = new Set(prependedLessons.map((l) => l.topicKey || Advisor.normalizeTopicKey(l.title || l.id)));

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
    const seenKeys = new Set(prependedKeys);
    const uniqueList = rawList
      .map((l) => applyLessonOverride(l))
      .filter((l) => {
        if (prependedIds.has(l.id)) return false;
        const k = l.topicKey || Advisor.normalizeTopicKey(l.title || l.id);
        if (seenKeys.has(k)) return false;
        seenKeys.add(k);
        return true;
      });
    const sorted = Advisor.sortAndFilterLessons(profile, uniqueList);
    return applyOpenQOverrides([...prependedLessons, ...sorted]);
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

  function isRebuttalStaleByReset(pState, key, r) {
    if (!pState || !r) return true;
    const m = /^(.+)_q\d+$/.exec(String(key || ""));
    const lid = r.lessonId || (m ? m[1] : "");
    const lessonResetTs = lid && pState.lessonResetAt ? Number(pState.lessonResetAt[lid] || 0) : 0;
    const profileResetTs = Number(pState.lastResetAt || 0);
    const resetTs = Math.max(lessonResetTs, profileResetTs);
    if (!resetTs) return false;
    const rebTs = Math.max(
      Number(r.updatedAt || 0),
      Number(r.parentRepliedAt || 0),
      lid && pState.lessonActivityAt ? Number(pState.lessonActivityAt[lid] || 0) : 0
    );
    return resetTs > rebTs;
  }

  function getPendingRebuttalsCount(pState) {
    const map = (pState && pState.quizRebuttals) || {};
    return Object.entries(map).filter(
      ([k, r]) => r && !isRebuttalStaleByReset(pState, k, r) && r.childDecision === "disagree" && r.parentDecision === "pending"
    ).length;
  }

  function getAllParentReplies(pState) {
    const map = (pState && pState.quizRebuttals) || {};
    return Object.entries(map)
      .filter(([k, r]) => r && !isRebuttalStaleByReset(pState, k, r))
      .map(([key, val]) => ({ key, ...val }))
      .filter((r) => r && r.childDecision === "disagree" && (r.parentDecision === "approved" || r.parentDecision === "rejected"))
      .sort((a, b) => Number(b.parentRepliedAt || 0) - Number(a.parentRepliedAt || 0));
  }

  function getUnreadParentReplies(pState) {
    return getAllParentReplies(pState).filter((r) => !r.childSeenReply);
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
            .map((d) => `<button type="button" class="pin-key" onclick="App.pressPinKey('${d}')">${d}</button>`)
            .join("")}
          <button type="button" class="pin-key key-fn" onclick="App.clearPin()">Xóa</button>
          <button type="button" class="pin-key" onclick="App.pressPinKey('0')">0</button>
          <button type="button" class="pin-key key-fn" onclick="App.backspacePin()">⌫</button>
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
                    const unreadCount = getUnreadParentReplies(getPState(c.id)).length;
                    return `
                      <button class="child-login-card" onclick="App.chooseChildToLogin('${c.id}')">
                        <div style="display:flex; align-items:center; gap:12px;">
                          <div class="child-login-avatar">${escapeHtml(c.avatar || "🧒")}</div>
                          <div style="text-align:left;">
                            <div style="font-weight:800; font-size:16px; color:var(--text-main);">${escapeHtml(c.name)}</div>
                            ${
                              unreadCount > 0
                                ? `<div class="child-login-reply-pill">💌 ${unreadCount} lời nhắn mới từ Bố/Mẹ</div>`
                                : hasMultipleParents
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
            .map((d) => `<button type="button" class="pin-key" onclick="App.pressChildPinKey('${d}')">${d}</button>`)
            .join("")}
          <button type="button" class="pin-key key-fn" onclick="App.clearChildPin()">Xóa</button>
          <button type="button" class="pin-key" onclick="App.pressChildPinKey('0')">0</button>
          <button type="button" class="pin-key key-fn" onclick="App.backspaceChildPin()">⌫</button>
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

  function renderChildReplyNoticeBanner(profile, pState) {
    if (!profile || !pState) return "";
    const unread = getUnreadParentReplies(pState);
    if (!unread.length) return "";
    const latest = unread[0];
    const sender = latest.parentName || "Bố/Mẹ";
    const preview =
      latest.parentNote && latest.parentNote.trim()
        ? `"${latest.parentNote.trim().slice(0, 72)}${latest.parentNote.trim().length > 72 ? "…" : ""}"`
        : latest.parentDecision === "approved"
        ? `Bố/Mẹ rất thích góc nhìn của con ở bài "${latest.lessonTitle}" (+${latest.points || 15}đ & ⭐ 1 Sao)!`
        : `Bố/Mẹ đã phản hồi góc nhìn của con ở bài "${latest.lessonTitle}".`;

    return `
      <div class="child-reply-banner" role="button" tabindex="0" onclick="App.openChildReplyModal('unread')">
        <div class="child-reply-banner-top">
          <div class="child-reply-banner-icon">💌</div>
          <div style="flex:1; min-width:0;">
            <div class="child-reply-banner-title">
              ${escapeHtml(sender)} vừa trả lời con!
              <span class="child-reply-count-badge">${unread.length} mới</span>
            </div>
            <div class="child-reply-banner-preview">${escapeHtml(preview)}</div>
          </div>
        </div>
        <div class="child-reply-banner-cta">Bấm vào đây để đọc ngay →</div>
      </div>
    `;
  }

  function renderChildReplyModal() {
    let modal = document.getElementById("childReplyModal");
    if (!modal && document.body && document.body.appendChild) {
      modal = document.createElement("div");
      modal.id = "childReplyModal";
      modal.className = "modal-backdrop hidden";
      modal.onclick = function (event) {
        if (event.target === modal) window.App.closeChildReplyModal();
      };
      document.body.appendChild(modal);
    }
    if (!modal) return;

    if (!childReplyModalMode || state.mode !== "child" || !loggedInChildId) {
      modal.classList.add("hidden");
      modal.innerHTML = "";
      return;
    }

    const profile = getChildByIdEnriched(loggedInChildId);
    if (!profile) {
      modal.classList.add("hidden");
      modal.innerHTML = "";
      return;
    }
    const pState = getPState(profile.id);
    const allReplies = getAllParentReplies(pState);
    const unreadReplies = allReplies.filter((r) => !r.childSeenReply);
    const listToShow = childReplyModalMode === "unread" && unreadReplies.length ? unreadReplies : allReplies;
    const showingUnreadOnly = childReplyModalMode === "unread" && unreadReplies.length > 0 && allReplies.length > unreadReplies.length;

    modal.innerHTML = `
      <div class="child-reply-dialog" role="dialog" aria-modal="true">
        <div class="child-reply-dialog-head">
          <div>
            <div class="child-reply-dialog-title">💌 Lời nhắn từ Bố/Mẹ</div>
            <div class="muted" style="font-size:12px;">
              ${unreadReplies.length > 0 ? `Con có ${unreadReplies.length} phản hồi mới chưa đọc` : `Tất cả ${allReplies.length} phản hồi từ Bố/Mẹ`}
            </div>
          </div>
          <button type="button" class="child-reply-close-btn" onclick="App.closeChildReplyModal()" aria-label="Đóng">✕</button>
        </div>

        <div class="child-reply-dialog-body">
          ${
            listToShow.length
              ? listToShow
                  .map((r) => {
                    const isApproved = r.parentDecision === "approved";
                    const sender = r.parentName || "Bố/Mẹ";
                    return `
                      <div class="child-reply-item ${!r.childSeenReply ? "unread" : ""}">
                        <div class="child-reply-item-meta">
                          <span>${escapeHtml(r.dayLabel || "Bài học")} • ${escapeHtml(r.lessonTitle || "")}</span>
                          ${!r.childSeenReply ? `<span class="tag tag-rose" style="font-size:10.5px; padding:2px 7px;">Mới</span>` : ""}
                        </div>
                        <div class="child-reply-item-q">${escapeHtml(r.questionText || "")}</div>
                        <div class="child-reply-my-arg">
                          <span class="child-reply-label">Góc nhìn con đã chia sẻ:</span>
                          <div>“${escapeHtml(r.text || "")}”</div>
                        </div>
                        <div class="child-reply-verdict ${isApproved ? "approved" : "guided"}">
                          ${
                            isApproved
                              ? `⭐ ${escapeHtml(sender)} rất thích góc nhìn của con! Thưởng +${r.points || 15} điểm &amp; 1 Sao phản biện.`
                              : `📘 ${escapeHtml(sender)} đã đọc và cùng con trao đổi thêm về ý hay gợi ý của bài học.`
                          }
                        </div>
                        ${
                          r.parentNote && r.parentNote.trim()
                            ? `<div class="child-reply-note-box">
                                 <span class="child-reply-label">Lời nhắn của ${escapeHtml(sender)}:</span>
                                 <div class="child-reply-note-text">“${escapeHtml(r.parentNote.trim())}”</div>
                               </div>`
                            : ""
                        }
                        <div class="child-reply-item-foot">
                          <span class="muted" style="font-size:11px;">${r.parentRepliedAtLabel ? `Gửi lúc ${escapeHtml(r.parentRepliedAtLabel)}` : ""}</span>
                          <button type="button" class="btn btn-outline btn-sm" style="min-height:30px; padding:4px 10px; font-size:11.5px;" onclick="App.openLessonFromReply('${escapeHtml(r.lessonId)}', '${escapeHtml(r.key)}')">📖 Xem lại bài này</button>
                        </div>
                      </div>
                    `;
                  })
                  .join("")
              : `<div class="theory-box">Chưa có phản hồi nào từ Bố/Mẹ.</div>`
          }
          ${
            showingUnreadOnly
              ? `<button type="button" class="btn btn-outline btn-sm" style="width:100%; margin-top:4px;" onclick="App.openChildReplyModal('all')">Xem thêm các lời nhắn trước đây (${allReplies.length})</button>`
              : ""
          }
        </div>

        <div class="child-reply-dialog-foot">
          ${
            unreadReplies.length > 0
              ? `<button type="button" class="btn btn-emerald" onclick="App.markAllParentRepliesRead()">✅ Con đã đọc rồi!</button>`
              : `<button type="button" class="btn btn-primary" onclick="App.closeChildReplyModal()">Đóng lại</button>`
          }
        </div>
      </div>
    `;
    modal.classList.remove("hidden");
  }

  function renderHeroCard(pState, badgeText, totalPts, profile) {
    const hasPin = profile && profile.pin && /^\d{4}$/.test(profile.pin);
    const allReplies = getAllParentReplies(pState);
    const unreadCount = allReplies.filter((r) => !r.childSeenReply).length;
    return `
      <div class="card card-hero">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
          <span class="tag" style="background:rgba(255,255,255,0.22); color:#fff;">
            ${escapeHtml(badgeText)}
          </span>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span style="font-size:13px; font-weight:800;">🏆 ${totalPts}đ</span>
            ${
              (pState.rebuttalStars || 0) > 0
                ? `<span style="font-size:12px; font-weight:800; background:rgba(255,255,255,0.22); padding:2px 8px; border-radius:999px;">⭐ ${pState.rebuttalStars} sao</span>`
                : ""
            }
            ${
              allReplies.length > 0
                ? `<button type="button" onclick="App.openChildReplyModal('${unreadCount > 0 ? "unread" : "all"}')" style="border:none; background:${unreadCount > 0 ? "#fbbf24" : "rgba(255,255,255,0.22)"}; color:${unreadCount > 0 ? "#1e1b4b" : "#fff"}; border-radius:999px; padding:3px 9px; font-size:11px; font-weight:800; cursor:pointer;">💌 ${unreadCount > 0 ? `${unreadCount} tin mới` : "Tin Bố/Mẹ"}</button>`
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
    const completedInCurrentSet = lessons.filter((l) => pState.completedLessons.includes(l.id)).length;
    const pct = lessons.length ? Math.round((completedInCurrentSet / lessons.length) * 100) : 0;
    const activeCurriculums = getMatchingCustomCurriculums(profile);

    return `
      <div class="card">
        <span class="tag tag-blue">🗺️ Hành trình của ${escapeHtml(profile.name)}</span>
        <h2>Bản đồ Khám phá</h2>
        ${
          activeCurriculums.length
            ? `<div class="roadmap-curriculum-banner">
                📘 <strong>Giáo trình riêng đang áp dụng:</strong> ${activeCurriculums.map((c) => escapeHtml(c.title)).join(" • ")}
              </div>`
            : ""
        }
        <div style="display:flex; justify-content:space-between; font-size:12.5px; font-weight:700; color:var(--text-soft);">
          <span>Đã chinh phục ${completedInCurrentSet}/${lessons.length} chặng</span>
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
                    ${l.isCurriculumLesson ? `<span class="tag tag-violet">📘 Giáo trình mới</span>` : l.isCustomAdded ? `<span class="tag tag-amber">✨ Đặc biệt</span>` : ""}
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

  function renderLessonRepoCard(item) {
    const l = item.lesson;
    const quizCount = Array.isArray(l.quiz) ? l.quiz.length : 0;
    const theoryCount = Array.isArray(l.theory) ? l.theory.length : 0;
    const hasOpen = Boolean(l.openQuestion && String(l.openQuestion).trim());
    return `
      <div class="repo-lesson-item ${item.isEdited ? "repo-edited" : ""}">
        <div class="repo-lesson-head">
          <span class="repo-seq-badge">${escapeHtml(item.seqLabel)}</span>
          <div style="flex:1; min-width:0;">
            <div class="repo-lesson-title">${escapeHtml(l.title || "(Chưa có tiêu đề)")}</div>
            <div class="repo-lesson-meta">
              <span class="tag tag-${escapeHtml(l.pillarColor || "blue")}" style="font-size:10.5px; padding:2px 7px;">${escapeHtml(l.pillar || "Kỹ năng mềm")}</span>
              <span class="repo-age-pill">🎂 ${item.minAge}–${item.maxAge} tuổi</span>
              <span class="repo-src-pill">${escapeHtml(item.sourceLabel)}</span>
              ${item.isEdited ? `<span class="tag tag-amber" style="font-size:10.5px; padding:2px 7px;">✏️ Đã sửa</span>` : ""}
            </div>
          </div>
        </div>
        <div class="repo-lesson-summary">
          ${escapeHtml((l.hook || l.visualStory || "").slice(0, 125))}${(l.hook || l.visualStory || "").length > 125 ? "…" : ""}
        </div>
        <div class="repo-lesson-foot">
          <span class="muted" style="font-size:11.5px;">📚 ${theoryCount} ý lý thuyết • 🎯 ${quizCount} câu tình huống${hasOpen ? " • 💬 Có câu hỏi mở" : ""}</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${
              item.isBuiltIn && item.isEdited
                ? `<button type="button" class="btn btn-outline btn-sm" style="min-height:32px; padding:4px 9px; font-size:11.5px;" onclick="App.resetRepoLessonToDefault('${escapeHtml(item.id)}')">🔄 Gốc</button>`
                : ""
            }
            <button type="button" class="btn btn-primary btn-sm" style="min-height:32px; padding:4px 11px; font-size:12px;" onclick="App.openLessonRepoEditor('${escapeHtml(item.id)}')">✏️ Chỉnh sửa</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderLessonRepoListHtml(catalog) {
    const filtered = filterMasterCatalog(catalog, lessonRepoSearch, lessonRepoAgeFilter);
    if (!filtered.length) {
      return `
        <div class="theory-box" style="margin-top:8px;">
          Không tìm thấy bài học nào khớp với từ khóa <strong>"${escapeHtml(lessonRepoSearch)}"</strong>${lessonRepoAgeFilter !== "ALL" ? " trong nhóm tuổi đang chọn" : ""}.
        </div>
      `;
    }

    // Khi chọn 1 nhóm tuổi cụ thể hoặc lọc bài đã sửa hoặc đang tìm kiếm: hiển thị danh sách phẳng gọn gàng (giữ nguyên số thứ tự gốc #01..#N)
    if (lessonRepoAgeFilter !== "ALL") {
      const activeGroup = LESSON_REPO_AGE_GROUPS.find((g) => g.id === lessonRepoAgeFilter);
      const headerLabel =
        lessonRepoAgeFilter === "EDITED"
          ? `✏️ Bài học đã chỉnh sửa / tự tạo (${filtered.length} bài)`
          : `${activeGroup ? activeGroup.label : "Nhóm tuổi"} — Phù hợp cho độ tuổi này (${filtered.length} bài)`;
      return `
        <div class="repo-age-group">
          <div class="repo-age-group-header">${escapeHtml(headerLabel)}</div>
          ${filtered.map((item) => renderLessonRepoCard(item)).join("")}
        </div>
      `;
    }

    // Khi xem "Tất cả": xếp theo từng nhóm lứa tuổi rõ ràng, số thứ tự liên tục #01 -> #N
    return LESSON_REPO_AGE_GROUPS.map((grp) => {
      const items = filtered.filter((it) => it.ageGroupId === grp.id);
      if (!items.length) return "";
      const firstSeq = items[0].seqLabel;
      const lastSeq = items[items.length - 1].seqLabel;
      return `
        <div class="repo-age-group">
          <div class="repo-age-group-header">
            <span>${escapeHtml(grp.label)}</span>
            <span class="repo-group-count">${items.length} bài (${firstSeq}${items.length > 1 ? ` – ${lastSeq}` : ""})</span>
          </div>
          ${items.map((item) => renderLessonRepoCard(item)).join("")}
        </div>
      `;
    }).join("");
  }

  function renderLessonRepoEditor() {
    const d = draftRepoLesson;
    const meta = draftRepoLessonMeta || { isBuiltIn: false, isEdited: false, seqLabel: "Mới", sourceLabel: "Bài tự tạo" };
    if (!d) return "";
    const isNew = editingRepoLessonId === "NEW";
    const isCurrLesson = Boolean(meta.curriculumDraftMode && draftCurriculum);
    const theoryText = Array.isArray(d.theory) ? d.theory.join("\n") : "";
    const quizList = Array.isArray(d.quiz) ? d.quiz : [];
    const colorOptions = [
      { id: "blue", label: "🔵 Xanh dương (Tư duy / Phản biện)" },
      { id: "rose", label: "🩷 Hồng (Cảm xúc / Thấu hiểu)" },
      { id: "amber", label: "🟠 Cam (Tò mò / Đồng tiền)" },
      { id: "violet", label: "🟣 Tím (Tâm lý xã hội / Bản lĩnh)" },
      { id: "green", label: "🟢 Xanh lá (Nhân cách / Đạo đức)" }
    ];
    const ageNums = [];
    for (let a = 3; a <= 18; a++) ageNums.push(a);

    return `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span class="repo-seq-badge">${escapeHtml(meta.seqLabel || "Mới")}</span>
            <span class="tag tag-violet">${isCurrLesson ? "📘 Bài thuộc giáo trình" : isNew ? "➕ Tạo bài học mới" : "✏️ Chỉnh sửa nội dung"}</span>
            ${meta.isEdited ? `<span class="tag tag-amber">Đã tùy chỉnh</span>` : ""}
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="App.cancelLessonRepoEditor()">${isCurrLesson ? "← Quay lại Bộ giáo trình" : "← Quay lại Kho"}</button>
        </div>

        <h2 style="margin-top:4px;">${isNew ? (isCurrLesson ? "Soạn Bài Mới Cho Bộ Giáo Trình" : "Soạn Bài Học Mới Vào Kho") : escapeHtml(d.title || "Chỉnh sửa bài học")}</h2>
        <p class="muted" style="font-size:12px;">${
          isCurrLesson
            ? `Đang soạn bài cho bộ giáo trình <strong>${escapeHtml(draftCurriculum.title || "Bộ giáo trình mới")}</strong>. Bấm <strong>Lưu bài vào bộ giáo trình</strong> để đưa vào danh sách bài.`
            : `Thay đổi sau khi bấm <strong>Lưu bài học</strong> sẽ áp dụng ngay vào lộ trình học của bé${isCloudSyncReady() ? " và tự đồng bộ lên Server Firebase" : ""}.`
        }</p>

        <label class="form-label">1. Tên bài học *</label>
        <input type="text" id="repoEdTitle" value="${escapeHtml(d.title || "")}" placeholder="Nhập tên bài học..." />

        <div class="repo-form-row">
          <div>
            <label class="form-label">2. Trụ cột kỹ năng</label>
            <input type="text" id="repoEdPillar" value="${escapeHtml(d.pillar || "")}" placeholder="VD: Tư duy phản biện" />
          </div>
          <div>
            <label class="form-label">3. Màu chủ đề</label>
            <select id="repoEdColor">
              ${colorOptions.map((c) => `<option value="${c.id}" ${d.pillarColor === c.id ? "selected" : ""}>${c.label}</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="repo-form-row">
          <div>
            <label class="form-label">4. Độ tuổi từ (Min)</label>
            <select id="repoEdMinAge">
              ${ageNums.map((a) => `<option value="${a}" ${Number(d.minAge) === a ? "selected" : ""}>${a} tuổi</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="form-label">Đến (Max)</label>
            <select id="repoEdMaxAge">
              ${ageNums.map((a) => `<option value="${a}" ${Number(d.maxAge) === a ? "selected" : ""}>${a} tuổi</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="repo-form-row">
          <div>
            <label class="form-label">5. Nhãn bài / Ngày</label>
            <input type="text" id="repoEdDayLabel" value="${escapeHtml(d.dayLabel || "")}" placeholder="VD: Ngày 1 hoặc Chuyên đề" />
          </div>
          <div>
            <label class="form-label">Tranh minh họa</label>
            <select id="repoEdImage">
              ${LESSON_IMAGE_OPTIONS.map((img) => `<option value="${img.path}" ${d.image === img.path ? "selected" : ""}>${img.label}</option>`).join("")}
            </select>
          </div>
        </div>

        <label class="form-label">6. Chú thích tranh minh họa</label>
        <input type="text" id="repoEdImageCaption" value="${escapeHtml(d.imageCaption || "")}" placeholder="Mô tả ngắn cho tranh tình huống..." />

        <label class="form-label">7. Bước 1 — Câu hỏi mở đầu kích thích tò mò (Hook)</label>
        <textarea id="repoEdHook" rows="3" placeholder="Câu hỏi gợi mở gây tò mò cho bé...">${escapeHtml(d.hook || "")}</textarea>

        <label class="form-label">8. Bước 2 — Lý thuyết cốt lõi (mỗi dòng là 1 gạch đầu dòng)</label>
        <textarea id="repoEdTheory" rows="5" placeholder="Ý 1...\nÝ 2...\nÝ 3...">${escapeHtml(theoryText)}</textarea>

        <label class="form-label">9. Bước 3 — Truyện tình huống minh họa</label>
        <textarea id="repoEdStory" rows="4" placeholder="Câu chuyện tình huống sinh động gần gũi với bé...">${escapeHtml(d.visualStory || "")}</textarea>

        <div style="margin-top:14px; padding-top:12px; border-top:1.5px dashed var(--border);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
            <label class="form-label" style="margin:0;">10. Bước 4 — Tình huống lựa chọn (${quizList.length} câu)</label>
            <button type="button" class="btn btn-outline btn-sm" onclick="App.addRepoQuizQuestion()">➕ Thêm câu hỏi</button>
          </div>
          ${
            quizList.length
              ? quizList
                  .map((q, qIdx) => {
                    const opts = Array.isArray(q.options) ? q.options : [];
                    return `
                      <div class="repo-quiz-box">
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
                          <strong style="font-size:13px; color:var(--primary);">🎯 Câu tình huống #${qIdx + 1}</strong>
                          <button type="button" class="btn btn-outline btn-sm" style="min-height:28px; padding:2px 8px; font-size:11px; color:var(--rose); border-color:var(--rose);" onclick="App.removeRepoQuizQuestion(${qIdx})">🗑️ Xóa câu</button>
                        </div>
                        <textarea id="repoQText_${qIdx}" rows="2" placeholder="Nội dung câu hỏi tình huống...">${escapeHtml(q.q || "")}</textarea>
                        <div class="repo-form-row" style="margin-bottom:8px;">
                          <div>
                            <label class="form-label" style="margin-top:0; font-size:11.5px;">Trụ cột điểm</label>
                            <select id="repoQCat_${qIdx}" style="margin-bottom:0; font-size:12.5px;">
                              <option value="curiosity" ${q.category === "curiosity" ? "selected" : ""}>🔍 Thám tử &amp; Phản biện</option>
                              <option value="empathy" ${q.category === "empathy" ? "selected" : ""}>💛 Tâm lý &amp; Thấu hiểu</option>
                              <option value="kindness" ${q.category === "kindness" ? "selected" : ""}>🌿 Nhân ái &amp; Đạo đức</option>
                            </select>
                          </div>
                          <div>
                            <label class="form-label" style="margin-top:0; font-size:11.5px;">Điểm thưởng</label>
                            <input type="number" id="repoQPts_${qIdx}" min="5" max="50" step="5" value="${Number(q.points || 15)}" style="margin-bottom:0; font-size:12.5px;" />
                          </div>
                        </div>

                        <div style="font-size:12px; font-weight:700; color:var(--text-soft); margin-bottom:6px;">Các lựa chọn trả lời:</div>
                        ${opts
                          .map(
                            (opt, oIdx) => `
                              <div class="repo-opt-box">
                                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:5px;">
                                  <label class="repo-best-toggle">
                                    <input type="checkbox" id="repoQOptBest_${qIdx}_${oIdx}" ${opt.best ? "checked" : ""} />
                                    <span>⭐ Ý hay gợi ý (cộng điểm)</span>
                                  </label>
                                  ${
                                    opts.length > 2
                                      ? `<button type="button" class="btn btn-outline btn-sm" style="min-height:24px; padding:2px 7px; font-size:11px; color:var(--rose); border-color:var(--rose);" onclick="App.removeRepoQuizOption(${qIdx}, ${oIdx})">✕</button>`
                                      : ""
                                  }
                                </div>
                                <input type="text" id="repoQOptText_${qIdx}_${oIdx}" value="${escapeHtml(opt.text || "")}" placeholder="Nội dung lựa chọn ${oIdx + 1}..." style="margin-bottom:6px; font-size:13px;" />
                                <textarea id="repoQOptFb_${qIdx}_${oIdx}" rows="2" placeholder="Phản hồi khi bé chọn phương án này..." style="margin-bottom:0; font-size:12.5px;">${escapeHtml(opt.feedback || "")}</textarea>
                              </div>
                            `
                          )
                          .join("")}
                        <button type="button" class="btn btn-outline btn-sm" style="margin-top:6px; font-size:11.5px;" onclick="App.addRepoQuizOption(${qIdx})">➕ Thêm lựa chọn</button>
                      </div>
                    `;
                  })
                  .join("")
              : `<p class="muted" style="font-size:12.5px;">Chưa có câu hỏi tình huống nào. Bấm "➕ Thêm câu hỏi" để tạo.</p>`
          }
        </div>

        <div style="margin-top:14px; padding-top:12px; border-top:1.5px dashed var(--border);">
          <label class="form-label" style="margin-top:0;">11. Câu hỏi mở để Bố/Mẹ trò chuyện cùng bé (để trống nếu không dùng)</label>
          <textarea id="repoEdOpenQ" rows="3" placeholder="Câu hỏi mở cuối tuần / nâng cao...">${escapeHtml(d.openQuestion || "")}</textarea>

          <label class="form-label">12. Gợi ý chấm sao (1–5 sao) cho Bố/Mẹ</label>
          <textarea id="repoEdRubric" rows="2" placeholder="Gợi ý tiêu chí chấm sao...">${escapeHtml(d.parentRubric || "")}</textarea>

          <label class="form-label">13. Nhiệm vụ thực hành ngoài đời thực (2 phút)</label>
          <textarea id="repoEdMission" rows="2" placeholder="Nhiệm vụ cùng gia đình ngoài đời...">${escapeHtml(d.realLifeMission || "")}</textarea>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:14px;">
          <button type="button" class="btn btn-emerald" style="flex:1;" onclick="App.saveLessonRepoEditor()">${isCurrLesson ? "💾 Lưu bài vào Bộ giáo trình" : "💾 Lưu thay đổi bài học"}</button>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
          <button type="button" class="btn btn-outline btn-sm" onclick="App.cancelLessonRepoEditor()">Hủy</button>
          ${
            !isCurrLesson && meta.isBuiltIn && meta.isEdited
              ? `<button type="button" class="btn btn-outline btn-sm" style="color:var(--amber-deep); border-color:var(--amber);" onclick="App.resetRepoLessonToDefault('${escapeHtml(d.id)}')">🔄 Khôi phục bản gốc</button>`
              : ""
          }
          ${
            !isCurrLesson && !isNew && !meta.isBuiltIn
              ? `<button type="button" class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.deleteCustomRepoLesson('${escapeHtml(d.id)}')">🗑️ Xóa bài học này</button>`
              : ""
          }
        </div>
      </div>
    `;
  }

  function renderProfileSnapshotHtml(snap, activeCurrs) {
    if (!snap) return `<p class="muted" style="font-size:12px;">Chưa có dữ liệu hồ sơ chi tiết.</p>`;
    const rows = [
      { k: "Độ tuổi / Nhóm", v: `${snap.displayAge || "Chưa rõ"}${snap.dob ? ` (Sinh ${formatDobDisplay(snap.dob)})` : ""}${snap.bandLabel ? ` • ${snap.bandLabel}` : ""}` },
      { k: "Giới tính", v: snap.genderLabel || "" },
      { k: "Sở thích", v: [...(snap.interestLabels || []), ...(snap.customInterest ? [`✨ ${snap.customInterest}`] : [])].join(", ") },
      { k: "Khí chất & Kênh học", v: [snap.temperamentLabel, snap.learningStyleLabel].filter(Boolean).join(" • ") },
      { k: "Khi gặp xung đột", v: snap.conflictStyleLabel || "" },
      { k: "Động lực học tập", v: snap.motivationLabel || "" },
      { k: "Vị trí gia đình", v: snap.familyRoleLabel || "" },
      { k: "Đặc tính cần bồi dưỡng", v: (snap.traitLabels || []).join(", ") },
      { k: "Thách thức gần đây", v: snap.recentChallenge || "" },
      { k: "Ghi chú Bố/Mẹ", v: snap.note || "" }
    ].filter((r) => r.v && String(r.v).trim());

    return `
      <div class="repo-profile-grid">
        ${rows
          .map(
            (r) => `
              <div class="repo-profile-row">
                <span class="repo-profile-k">${escapeHtml(r.k)}:</span>
                <span class="repo-profile-v">${escapeHtml(r.v)}</span>
              </div>
            `
          )
          .join("")}
        ${
          Array.isArray(activeCurrs)
            ? `<div class="repo-profile-row">
                <span class="repo-profile-k">Giáo trình hiện tại:</span>
                <span class="repo-profile-v">${
                  activeCurrs.length
                    ? activeCurrs.map((c) => `📘 ${escapeHtml(c.title)} (${(c.lessons || []).length} bài)`).join("; ")
                    : "Đang dùng giáo trình mặc định theo độ tuổi"
                }</span>
              </div>`
            : ""
        }
      </div>
    `;
  }

  function renderRepoNoticesView() {
    const allNotices = (state.profileChangeNotices || [])
      .filter(Boolean)
      .slice()
      .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
    const unreadList = allNotices.filter((n) => n.status !== "handled");
    const handledList = allNotices.filter((n) => n.status === "handled");
    const allChildren = (state.profiles || []).map((pr) => Advisor.enrichProfile(pr));

    let bodyHtml = "";
    if (repoNoticeFilter === "children") {
      bodyHtml = allChildren.length
        ? allChildren
            .map((c) => {
              const parentName = getParentNameById(c.ownerParentId || (state.parents[0] && state.parents[0].id));
              const activeCurrs = getMatchingCustomCurriculums(c);
              const unreadForChild = unreadList.filter((n) => n.childId === c.id).length;
              const snap = buildProfileSnapshot(c);
              return `
                <div class="repo-notice-card ${unreadForChild > 0 ? "is-unread" : ""}">
                  <div class="repo-notice-head">
                    <div class="repo-notice-avatar">${escapeHtml(c.avatar || "🧒")}</div>
                    <div style="flex:1; min-width:0;">
                      <div class="repo-notice-title">${escapeHtml(c.name)} <span style="color:var(--primary);">(${escapeHtml(c.ageInfo.displayAge)})</span></div>
                      <div class="repo-notice-sub">👤 Phụ huynh: <strong>${escapeHtml(parentName)}</strong> • ${escapeHtml(c.band.label)}</div>
                    </div>
                    ${unreadForChild > 0 ? `<span class="tag tag-rose" style="font-size:10.5px;">🔔 ${unreadForChild} mới</span>` : ""}
                  </div>
                  <div class="repo-curr-status-line">
                    ${
                      activeCurrs.length
                        ? `<span class="tag tag-violet" style="font-size:11px;">📘 ${escapeHtml(activeCurrs[0].title)} (${(activeCurrs[0].lessons || []).length} bài)${activeCurrs.length > 1 ? ` +${activeCurrs.length - 1}` : ""}</span>`
                        : `<span class="tag tag-amber" style="font-size:11px;">Chưa có bộ giáo trình riêng (đang dùng mặc định)</span>`
                    }
                  </div>
                  <details class="repo-profile-details">
                    <summary>👁️ Xem toàn bộ hồ sơ của ${escapeHtml(c.name)}</summary>
                    ${renderProfileSnapshotHtml(snap, activeCurrs)}
                  </details>
                  <div class="repo-notice-actions">
                    <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="App.startCurriculumForChild('${escapeHtml(c.id)}')">📘 Tạo bộ giáo trình mới</button>
                    ${
                      activeCurrs.length
                        ? `<button type="button" class="btn btn-outline btn-sm" onclick="App.openCurriculumEditor('${escapeHtml(activeCurrs[0].id)}')">✏️ Sửa giáo trình</button>`
                        : ""
                    }
                  </div>
                </div>
              `;
            })
            .join("")
        : `<div class="theory-box">Hiện chưa có hồ sơ bé nào trong hệ thống.</div>`;
    } else {
      const list =
        repoNoticeFilter === "unread"
          ? unreadList
          : repoNoticeFilter === "handled"
          ? handledList
          : allNotices;

      if (!list.length) {
        const emptyMsg =
          repoNoticeFilter === "unread"
            ? "Hiện không có thông báo bé mới hoặc thay đổi hồ sơ nào chưa xử lý. Khi bất kỳ phụ huynh nào thêm bé mới hoặc cập nhật thông tin bé, thông báo chi tiết sẽ hiện ngay tại đây."
            : repoNoticeFilter === "handled"
            ? "Chưa có thông báo nào được đánh dấu đã xử lý."
            : "Chưa ghi nhận thông báo bé mới hay thay đổi thông tin nào.";
        bodyHtml = `
          <div class="theory-box" style="margin-top:6px;">
            <div style="font-weight:700; margin-bottom:4px;">✨ Đã cập nhật đầy đủ!</div>
            <p class="muted" style="font-size:12.5px; margin-bottom:10px;">${emptyMsg}</p>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" onclick="App.setRepoNoticeFilter('children')">👶 Xem tất cả bé (${allChildren.length})</button>
              <button type="button" class="btn btn-emerald btn-sm" onclick="App.startCreateCurriculum()">➕ Chủ động tạo bộ giáo trình</button>
            </div>
          </div>
        `;
      } else {
        bodyHtml = list
          .map((n) => {
            const isUnread = n.status !== "handled";
            const isNewChild = n.type === "new_child";
            const currentChild = getChildByIdEnriched(n.childId);
            const activeCurrs = currentChild ? getMatchingCustomCurriculums(currentChild) : [];
            const linkedCurr = n.curriculumId
              ? (state.customCurriculums || []).find((c) => c && c.id === n.curriculumId)
              : null;
            const snap = currentChild ? buildProfileSnapshot(currentChild) : n.profileSnapshot;
            const changes = Array.isArray(n.changes) ? n.changes : [];

            return `
              <div class="repo-notice-card ${isUnread ? "is-unread" : "is-handled"} ${isNewChild ? "is-new-child" : "is-profile-edit"}">
                <div class="repo-notice-badges">
                  <span class="tag ${isNewChild ? "tag-green" : "tag-amber"}" style="font-size:10.5px;">
                    ${isNewChild ? "🆕 Bé mới" : "✏️ Thay đổi thông tin"}
                  </span>
                  ${
                    n.affectsCurriculum && isUnread
                      ? `<span class="tag tag-violet" style="font-size:10.5px;">💡 Nên tạo / cập nhật giáo trình</span>`
                      : ""
                  }
                  ${
                    !isUnread
                      ? `<span class="tag tag-blue" style="font-size:10.5px;">${
                          n.handledAction === "curriculum_created" ? "✅ Đã tạo giáo trình" : "✅ Đã xem"
                        }</span>`
                      : `<span class="tag tag-rose" style="font-size:10.5px;">Mới</span>`
                  }
                  ${!currentChild ? `<span class="tag tag-rose" style="font-size:10.5px;">Hồ sơ đã xóa</span>` : ""}
                </div>

                <div class="repo-notice-head">
                  <div class="repo-notice-avatar">${escapeHtml((currentChild && currentChild.avatar) || n.childAvatar || "🧒")}</div>
                  <div style="flex:1; min-width:0;">
                    <div class="repo-notice-title">
                      ${escapeHtml((currentChild && currentChild.name) || n.childName || "Bé")}
                      ${
                        snap && snap.displayAge
                          ? `<span style="color:var(--primary);">(${escapeHtml(snap.displayAge)})</span>`
                          : ""
                      }
                    </div>
                    <div class="repo-notice-sub">
                      👤 Phụ huynh: <strong>${escapeHtml(n.parentName || "Phụ Huynh")}</strong> • 🕒 ${escapeHtml(n.dateLabel || "")}
                    </div>
                  </div>
                </div>

                ${
                  isNewChild
                    ? `<div class="repo-diff-box is-new">
                        <div class="repo-diff-title">📋 Tóm tắt bé mới thêm:</div>
                        <div class="repo-diff-item">• <strong>Độ tuổi:</strong> ${escapeHtml((snap && snap.displayAge) || "Chưa rõ")}${snap && snap.bandLabel ? ` (${escapeHtml(snap.bandLabel)})` : ""} • ${escapeHtml((snap && snap.genderLabel) || "")}</div>
                        ${snap && snap.interestLabels && snap.interestLabels.length ? `<div class="repo-diff-item">• <strong>Sở thích:</strong> ${escapeHtml(snap.interestLabels.join(", "))}${snap.customInterest ? `, ✨ ${escapeHtml(snap.customInterest)}` : ""}</div>` : snap && snap.customInterest ? `<div class="repo-diff-item">• <strong>Sở thích riêng:</strong> ✨ ${escapeHtml(snap.customInterest)}</div>` : ""}
                        ${snap && snap.traitLabels && snap.traitLabels.length ? `<div class="repo-diff-item">• <strong>Đặc tính ưu tiên:</strong> ${escapeHtml(snap.traitLabels.join(", "))}</div>` : ""}
                        ${snap && snap.recentChallenge ? `<div class="repo-diff-item">• <strong>Thách thức gần đây:</strong> ${escapeHtml(snap.recentChallenge)}</div>` : ""}
                        ${snap && snap.note ? `<div class="repo-diff-item">• <strong>Ghi chú:</strong> ${escapeHtml(snap.note)}</div>` : ""}
                      </div>`
                    : `<div class="repo-diff-box">
                        <div class="repo-diff-title">🔍 Chi tiết thay đổi (${changes.length} mục):</div>
                        ${changes
                          .map(
                            (ch) => `
                              <div class="repo-diff-item">
                                <strong>${escapeHtml(ch.label)}:</strong>
                                <span class="repo-diff-old">${escapeHtml(ch.from)}</span>
                                <span class="repo-diff-arrow">→</span>
                                <span class="repo-diff-new">${escapeHtml(ch.to)}</span>
                              </div>
                            `
                          )
                          .join("")}
                      </div>`
                }

                <details class="repo-profile-details">
                  <summary>👁️ Xem đầy đủ hồ sơ &amp; giáo trình hiện tại của bé</summary>
                  ${renderProfileSnapshotHtml(snap, activeCurrs)}
                </details>

                ${
                  linkedCurr
                    ? `<div class="repo-linked-curr">
                        <span>📘 Đã gắn bộ giáo trình: <strong>${escapeHtml(linkedCurr.title)}</strong> (${(linkedCurr.lessons || []).length} bài)</span>
                        <button type="button" class="btn btn-outline btn-sm" style="min-height:28px; padding:3px 9px; font-size:11.5px;" onclick="App.openCurriculumEditor('${escapeHtml(linkedCurr.id)}')">✏️ Mở</button>
                      </div>`
                    : ""
                }

                <div class="repo-notice-actions">
                  ${
                    currentChild
                      ? `<button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="App.startCurriculumFromNotice('${escapeHtml(n.id)}')">📘 Tạo bộ giáo trình mới</button>`
                      : ""
                  }
                  ${
                    isUnread
                      ? `<button type="button" class="btn btn-outline btn-sm" onclick="App.markProfileNoticeHandled('${escapeHtml(n.id)}', true)">✅ Đã xem</button>`
                      : `<button type="button" class="btn btn-outline btn-sm" onclick="App.markProfileNoticeHandled('${escapeHtml(n.id)}', false)">🔄 Mở lại</button>`
                  }
                  <button type="button" class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose); padding:4px 9px;" onclick="App.deleteProfileNotice('${escapeHtml(n.id)}')" title="Xóa thông báo">🗑️</button>
                </div>
              </div>
            `;
          })
          .join("");
      }
    }

    return `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
          <div>
            <span class="tag tag-rose">🔔 Thông báo hồ sơ bé</span>
            <h2 style="margin:6px 0 2px;">Bé mới &amp; Thay đổi thông tin</h2>
            <p class="muted" style="margin-bottom:0; font-size:12.5px;">
              Theo dõi mọi bé mới hoặc thay đổi sở thích, độ tuổi, đặc tính để chủ động soạn bộ giáo trình riêng.
            </p>
          </div>
          ${
            unreadList.length > 0 && repoNoticeFilter !== "children"
              ? `<button type="button" class="btn btn-outline btn-sm" onclick="App.markAllProfileNoticesRead()">✅ Đọc hết (${unreadList.length})</button>`
              : ""
          }
        </div>

        <div class="repo-age-chips" style="margin-top:8px;">
          <button type="button" class="repo-chip ${repoNoticeFilter === "unread" ? "active" : ""}" onclick="App.setRepoNoticeFilter('unread')">🔔 Chưa xử lý (${unreadList.length})</button>
          <button type="button" class="repo-chip ${repoNoticeFilter === "all" ? "active" : ""}" onclick="App.setRepoNoticeFilter('all')">📋 Tất cả (${allNotices.length})</button>
          <button type="button" class="repo-chip ${repoNoticeFilter === "handled" ? "active" : ""}" onclick="App.setRepoNoticeFilter('handled')">✅ Đã xử lý (${handledList.length})</button>
          <button type="button" class="repo-chip ${repoNoticeFilter === "children" ? "active" : ""}" onclick="App.setRepoNoticeFilter('children')">👶 Tất cả bé (${allChildren.length})</button>
        </div>

        ${bodyHtml}
      </div>
    `;
  }

  function renderRepoCurriculumsView() {
    const list = (state.customCurriculums || [])
      .filter(Boolean)
      .slice()
      .sort((a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0));

    return `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
          <div>
            <span class="tag tag-violet">📘 Bộ giáo trình tự tạo</span>
            <h2 style="margin:6px 0 2px;">Quản lý Bộ Giáo Trình (${list.length})</h2>
            <p class="muted" style="margin-bottom:0; font-size:12.5px;">
              Tạo lộ trình nhiều bài dành riêng cho từng bé hoặc nhóm tuổi — có thể soạn mới, chọn từ Kho bài học hoặc nhờ AI soạn nhanh.
            </p>
          </div>
          <button type="button" class="btn btn-emerald btn-sm" onclick="App.startCreateCurriculum()">➕ Tạo bộ mới</button>
        </div>

        ${
          list.length
            ? list
                .map((c) => {
                  const lessons = Array.isArray(c.lessons) ? c.lessons : [];
                  const isActive = c.isActive !== false;
                  const targetPills =
                    c.applyScope === "age_group"
                      ? `<span class="repo-age-pill">🌍 Nhóm tuổi ${Number(c.minAge || 3)}–${Number(c.maxAge || 18)} tuổi</span>`
                      : (c.targetChildIds || [])
                          .map((cid) => {
                            const ch = getChildByIdEnriched(cid);
                            if (!ch) return `<span class="repo-src-pill">Bé đã xóa</span>`;
                            return `<span class="repo-child-pill">${escapeHtml(ch.avatar || "🧒")} ${escapeHtml(ch.name)} (${escapeHtml(ch.ageInfo.displayAge)})</span>`;
                          })
                          .join("") || `<span class="repo-src-pill">Chưa gắn bé</span>`;

                  return `
                    <div class="repo-curr-card ${isActive ? "" : "is-paused"}">
                      <div class="repo-notice-badges" style="margin-bottom:6px;">
                        <span class="tag ${isActive ? "tag-green" : "tag-amber"}" style="font-size:10.5px;">${isActive ? "🟢 Đang áp dụng" : "⏸️ Tạm tắt"}</span>
                        ${c.isBuiltInCurriculum ? `<span class="tag tag-amber" style="font-size:10.5px;">📦 Bộ chuẩn sẵn</span>` : ""}
                        <span class="tag ${c.deliveryMode === "replace" ? "tag-violet" : "tag-blue"}" style="font-size:10.5px;">
                          ${c.deliveryMode === "replace" ? "📘 Lộ trình chính" : "⭐ Ưu tiên học trước"}
                        </span>
                        <span class="repo-age-pill">📚 ${lessons.length} bài học</span>
                      </div>

                      <div class="repo-lesson-title" style="font-size:15px;">${escapeHtml(c.title || "(Bộ giáo trình chưa đặt tên)")}</div>
                      ${c.description ? `<div class="repo-lesson-summary" style="margin:4px 0 7px;">${escapeHtml(c.description)}</div>` : ""}

                      <div class="repo-lesson-meta" style="margin-bottom:8px;">
                        ${targetPills}
                      </div>

                      ${
                        lessons.length
                          ? `<div class="repo-curr-preview">
                              ${lessons
                                .slice(0, 4)
                                .map(
                                  (l, i) => `
                                    <div class="repo-curr-preview-row">
                                      <span class="repo-curr-idx">${i + 1}</span>
                                      <span class="repo-curr-ltitle">${escapeHtml(l.title || "(Chưa có tên)")}</span>
                                    </div>
                                  `
                                )
                                .join("")}
                              ${lessons.length > 4 ? `<div class="muted" style="font-size:11.5px; margin-top:3px;">… và ${lessons.length - 4} bài học khác</div>` : ""}
                            </div>`
                          : `<div class="muted" style="font-size:12px; margin-bottom:8px;">Chưa có bài học nào trong bộ này.</div>`
                      }

                      <div class="repo-notice-actions" style="margin-top:8px;">
                        <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="App.openCurriculumEditor('${escapeHtml(c.id)}')">✏️ Sửa &amp; Quản lý bài</button>
                        <button type="button" class="btn btn-outline btn-sm" onclick="App.toggleCurriculumActive('${escapeHtml(c.id)}')">${isActive ? "⏸️ Tắt" : "▶️ Bật"}</button>
                        <button type="button" class="btn btn-outline btn-sm" onclick="App.duplicateCurriculum('${escapeHtml(c.id)}')" title="Nhân bản bộ giáo trình">📋</button>
                        <button type="button" class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose); padding:4px 9px;" onclick="App.deleteCustomCurriculum('${escapeHtml(c.id)}')" title="Xóa bộ giáo trình">🗑️</button>
                      </div>
                    </div>
                  `;
                })
                .join("")
            : `<div class="theory-box">
                <div style="font-weight:700; margin-bottom:4px;">📘 Chưa có bộ giáo trình riêng nào</div>
                <p class="muted" style="font-size:12.5px; margin-bottom:10px;">
                  Bạn có thể chủ động tạo bộ giáo trình riêng cho từng bé mới hoặc khi bé thay đổi sở thích/độ tuổi — bằng cách tự soạn bài, chọn ghép bài từ Kho, hoặc dùng AI soạn nhanh.
                </p>
                <button type="button" class="btn btn-emerald btn-sm" onclick="App.startCreateCurriculum()">➕ Tạo Bộ Giáo Trình Đầu Tiên</button>
              </div>`
        }
      </div>
    `;
  }

  function getFilteredPickerCatalog(catalog) {
    const d = draftCurriculum;
    let baseList = catalog;
    if (curriculumPickerAgeFilter === "MATCH" && d) {
      let minA = Number(d.minAge || 3);
      let maxA = Number(d.maxAge || 18);
      if (d.applyScope !== "age_group" && Array.isArray(d.targetChildIds) && d.targetChildIds.length) {
        const ages = d.targetChildIds
          .map((cid) => getChildByIdEnriched(cid))
          .filter(Boolean)
          .map((ch) => Number(ch.age || 8));
        if (ages.length) {
          minA = Math.max(3, Math.floor(Math.min(...ages)));
          maxA = Math.min(18, Math.ceil(Math.max(...ages)));
        }
      }
      baseList = catalog.filter((it) => it.minAge <= maxA && it.maxAge >= minA);
      if (!baseList.length) baseList = catalog;
      return filterMasterCatalog(baseList, curriculumPickerSearch, "ALL");
    }
    return filterMasterCatalog(catalog, curriculumPickerSearch, curriculumPickerAgeFilter);
  }

  function renderCurriculumLessonPickerHtml(catalog) {
    const filtered = getFilteredPickerCatalog(catalog);
    const existingSourceIds = new Set(
      ((draftCurriculum && draftCurriculum.lessons) || [])
        .map((l) => l.sourceLessonId || l.id)
        .filter(Boolean)
    );
    const existingKeys = new Set(
      ((draftCurriculum && draftCurriculum.lessons) || [])
        .map((l) => l.topicKey || Advisor.normalizeTopicKey(l.title))
        .filter(Boolean)
    );

    if (!filtered.length) {
      return `<div class="muted" style="font-size:12px; padding:8px 2px;">Không tìm thấy bài học phù hợp trong Kho.</div>`;
    }

    return filtered
      .map((item) => {
        const l = item.lesson;
        const alreadyIn =
          existingSourceIds.has(item.id) ||
          existingKeys.has(l.topicKey || Advisor.normalizeTopicKey(l.title));
        const isChecked = curriculumPickerSelectedIds.includes(item.id);
        return `
          <label class="curr-picker-row ${isChecked ? "is-selected" : ""} ${alreadyIn ? "is-added" : ""}">
            <input
              type="checkbox"
              ${isChecked ? "checked" : ""}
              onchange="App.toggleCurriculumPickerLesson('${escapeHtml(item.id)}')"
            />
            <div style="flex:1; min-width:0;">
              <div style="font-size:12.5px; font-weight:700; color:var(--text-main); line-height:1.35;">
                <span style="color:var(--primary);">${escapeHtml(item.seqLabel)}</span> ${escapeHtml(l.title || "")}
              </div>
              <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:3px; align-items:center;">
                <span class="repo-age-pill">🎂 ${item.minAge}–${item.maxAge}t</span>
                <span class="repo-src-pill">${escapeHtml(l.pillar || "Kỹ năng mềm")}</span>
                ${alreadyIn ? `<span class="tag tag-green" style="font-size:10px; padding:1px 6px;">✓ Đã có trong bộ</span>` : ""}
              </div>
            </div>
          </label>
        `;
      })
      .join("");
  }

  function renderCurriculumEditor() {
    const d = draftCurriculum;
    if (!d) return "";
    const isNew = editingCurriculumId === "NEW";
    const allChildren = (state.profiles || []).map((pr) => Advisor.enrichProfile(pr));
    const selectedChildren = (d.targetChildIds || [])
      .map((cid) => getChildByIdEnriched(cid))
      .filter(Boolean);
    const sourceNotice = d.sourceNoticeId
      ? (state.profileChangeNotices || []).find((n) => n && n.id === d.sourceNoticeId)
      : null;
    const lessons = Array.isArray(d.lessons) ? d.lessons : [];
    const hasKey = Boolean((state.geminiApiKey || "").trim());
    const ageNums = [];
    for (let a = 3; a <= 18; a++) ageNums.push(a);
    const catalog = curriculumPickerOpen ? getMasterLessonCatalog() : [];
    const hasUnder3Target = selectedChildren.some((ch) => !ch.screenAllowed);

    return `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
          <span class="tag tag-violet">${isNew ? "➕ Tạo Bộ Giáo Trình Mới" : "✏️ Chỉnh sửa Bộ Giáo Trình"}</span>
          <button type="button" class="btn btn-outline btn-sm" onclick="App.cancelCurriculumEditor()">← Quay lại</button>
        </div>

        <h2 style="margin-top:4px;">${isNew ? "Thiết Kế Bộ Giáo Trình" : escapeHtml(d.title || "Chỉnh sửa bộ giáo trình")}</h2>
        <p class="muted" style="font-size:12px;">
          Chủ động ghép bài từ Kho, soạn bài mới 5 bước hoặc nhờ AI gợi ý. Lưu xong sẽ áp dụng ngay cho bé${isCloudSyncReady() ? " và tự đồng bộ qua Firebase" : ""}.
        </p>

        ${
          sourceNotice || selectedChildren.length
            ? `<details class="repo-profile-details" style="margin-bottom:12px;" ${sourceNotice ? "open" : ""}>
                <summary>📋 Hồ sơ tham chiếu ${selectedChildren.length ? `(${selectedChildren.map((c) => escapeHtml(c.name)).join(", ")})` : ""}</summary>
                ${
                  sourceNotice && Array.isArray(sourceNotice.changes) && sourceNotice.changes.length
                    ? `<div class="repo-diff-box" style="margin-top:8px;">
                        <div class="repo-diff-title">🔔 Thay đổi vừa ghi nhận (${escapeHtml(sourceNotice.dateLabel || "")}):</div>
                        ${sourceNotice.changes
                          .map(
                            (ch) => `<div class="repo-diff-item"><strong>${escapeHtml(ch.label)}:</strong> <span class="repo-diff-old">${escapeHtml(ch.from)}</span> → <span class="repo-diff-new">${escapeHtml(ch.to)}</span></div>`
                          )
                          .join("")}
                      </div>`
                    : ""
                }
                ${
                  selectedChildren.length
                    ? selectedChildren
                        .map(
                          (ch) => `
                            <div style="margin-top:8px;">
                              <div style="font-weight:800; font-size:12.5px; color:var(--primary); margin-bottom:4px;">
                                ${escapeHtml(ch.avatar || "🧒")} ${escapeHtml(ch.name)} (${escapeHtml(ch.ageInfo.displayAge)}) — PH: ${escapeHtml(getParentNameById(ch.ownerParentId))}
                              </div>
                              ${renderProfileSnapshotHtml(buildProfileSnapshot(ch))}
                            </div>
                          `
                        )
                        .join("")
                    : sourceNotice && sourceNotice.profileSnapshot
                    ? renderProfileSnapshotHtml(sourceNotice.profileSnapshot)
                    : ""
                }
              </details>`
            : ""
        }

        <label class="form-label">1. Tên bộ giáo trình *</label>
        <input type="text" id="currEdTitle" value="${escapeHtml(d.title || "")}" placeholder="VD: Giáo trình Tháng 1 cho Bé Bông (6 tuổi)..." />

        <label class="form-label">2. Mục tiêu / Ghi chú sư phạm</label>
        <textarea id="currEdDesc" rows="2" placeholder="VD: Tăng tự tin phát biểu, quản lý cảm xúc, lồng ghép sở thích vẽ tranh...">${escapeHtml(d.description || "")}</textarea>

        <label class="form-label">3. Đối tượng áp dụng</label>
        <div class="curr-mode-grid">
          <button type="button" class="curr-mode-btn ${d.applyScope !== "age_group" ? "active" : ""}" onclick="App.setCurriculumApplyScope('children')">
            <strong>🎯 Gán riêng cho bé</strong>
            <span>Chỉ áp dụng cho bé bạn chọn</span>
          </button>
          <button type="button" class="curr-mode-btn ${d.applyScope === "age_group" ? "active" : ""}" onclick="App.setCurriculumApplyScope('age_group')">
            <strong>🌍 Theo khoảng tuổi</strong>
            <span>Áp dụng cho mọi bé đúng tuổi</span>
          </button>
        </div>

        ${
          d.applyScope === "age_group"
            ? `<div class="repo-form-row" style="margin-top:8px;">
                <div>
                  <label class="form-label" style="margin-top:0;">Từ độ tuổi</label>
                  <select id="currEdMinAge">
                    ${ageNums.map((a) => `<option value="${a}" ${Number(d.minAge) === a ? "selected" : ""}>${a} tuổi</option>`).join("")}
                  </select>
                </div>
                <div>
                  <label class="form-label" style="margin-top:0;">Đến độ tuổi</label>
                  <select id="currEdMaxAge">
                    ${ageNums.map((a) => `<option value="${a}" ${Number(d.maxAge) === a ? "selected" : ""}>${a} tuổi</option>`).join("")}
                  </select>
                </div>
              </div>`
            : `<div class="curr-child-selector">
                ${
                  allChildren.length
                    ? allChildren
                        .map((ch) => {
                          const sel = (d.targetChildIds || []).includes(ch.id);
                          const pName = getParentNameById(ch.ownerParentId || (state.parents[0] && state.parents[0].id));
                          return `
                            <button type="button" class="curr-child-chip ${sel ? "selected" : ""}" onclick="App.toggleCurriculumTargetChild('${escapeHtml(ch.id)}')">
                              <span>${escapeHtml(ch.avatar || "🧒")} <strong>${escapeHtml(ch.name)}</strong> (${escapeHtml(ch.ageInfo.displayAge)})</span>
                              <span class="curr-child-parent">PH: ${escapeHtml(pName)}</span>
                            </button>
                          `;
                        })
                        .join("")
                    : `<p class="muted" style="font-size:12px;">Chưa có bé nào trong hệ thống.</p>`
                }
              </div>
              ${
                hasUnder3Target
                  ? `<div class="quiz-feedback try" style="margin-top:6px; font-size:12px;">ℹ️ Bé dưới 3 tuổi hiện ở chế độ Không màn hình theo chuẩn WHO/AAP; bộ giáo trình sẽ được lưu sẵn và tự kích hoạt khi bé đủ 3 tuổi.</div>`
                  : ""
              }`
        }

        <label class="form-label">4. Cách áp dụng vào Lộ trình của bé</label>
        <div class="curr-mode-grid">
          <button type="button" class="curr-mode-btn ${d.deliveryMode !== "replace" ? "active" : ""}" onclick="App.setCurriculumDeliveryMode('prepend')">
            <strong>⭐ Ưu tiên học trước</strong>
            <span>Học hết bộ này trước, rồi học tiếp kho chuẩn</span>
          </button>
          <button type="button" class="curr-mode-btn ${d.deliveryMode === "replace" ? "active" : ""}" onclick="App.setCurriculumDeliveryMode('replace')">
            <strong>📘 Lộ trình chính riêng</strong>
            <span>Chỉ học đúng các bài trong bộ giáo trình này</span>
          </button>
        </div>

        <label class="repo-best-toggle" style="margin-top:10px; color:var(--text-main);">
          <input type="checkbox" ${d.isActive !== false ? "checked" : ""} onchange="App.toggleCurriculumDraftActive()" />
          <span>🟢 Kích hoạt áp dụng ngay sau khi lưu</span>
        </label>

        <div style="margin-top:14px; padding-top:12px; border-top:1.5px dashed var(--border);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
            <label class="form-label" style="margin:0;">5. Danh sách bài học trong Bộ (${lessons.length} bài)</label>
          </div>

          <div class="curr-preset-box">
            <div class="curr-preset-label">📅 Chọn số lượng bài muốn tạo nhanh (theo tuần):</div>
            <div class="curr-preset-grid">
              ${CURRICULUM_COUNT_PRESETS.map(
                (p) => `
                  <button
                    type="button"
                    class="curr-preset-chip ${aiCurriculumCount === p.count ? "active" : ""}"
                    ${aiBusyCurriculum ? "disabled" : ""}
                    onclick="App.setAiCurriculumCount(${p.count})"
                  >
                    <strong>${escapeHtml(p.label)}</strong>
                    <span>${escapeHtml(p.sub)}</span>
                  </button>
                `
              ).join("")}
            </div>
          </div>

          <div class="curr-builder-tools">
            <button type="button" class="btn btn-emerald btn-sm" ${aiBusyCurriculum ? "disabled" : ""} onclick="App.startCreateCurriculumLesson()">➕ Soạn bài mới</button>
            <button type="button" class="btn btn-primary btn-sm" ${aiBusyCurriculum ? "disabled" : ""} onclick="App.toggleCurriculumLessonPicker()">${curriculumPickerOpen ? "✕ Đóng Kho chọn" : "📚 Chọn bài từ Kho"}</button>
            <button type="button" class="btn btn-outline btn-sm" ${aiBusyCurriculum ? "disabled" : ""} onclick="App.autoSuggestCurriculumLessons(${aiCurriculumCount})">⚡ Gợi ý nhanh ${aiCurriculumCount} bài</button>
          </div>

          <div class="curr-ai-box">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
              <strong style="font-size:12.5px; color:#5b21b6;">🤖 AI hỗ trợ soạn nhanh bộ giáo trình</strong>
              <span class="tag ${hasKey ? "tag-green" : "tag-amber"}" style="font-size:10px; padding:1px 7px;">${hasKey ? "Sẵn sàng" : "Chưa gắn Key"}</span>
            </div>
            ${
              hasKey
                ? `<div class="repo-form-row" style="margin-bottom:6px;">
                    <select id="aiCurrCountSelect" ${aiBusyCurriculum ? "disabled" : ""} onchange="App.setAiCurriculumCount(this.value)" style="margin-bottom:0; font-size:12.5px;">
                      ${CURRICULUM_COUNT_PRESETS.map(
                        (p) => `<option value="${p.count}" ${aiCurriculumCount === p.count ? "selected" : ""}>Tạo ${p.label} (${p.sub})</option>`
                      ).join("")}
                    </select>
                    <button type="button" class="btn btn-primary btn-sm" ${aiBusyCurriculum ? "disabled" : ""} onclick="App.generateCurriculumWithAI()">
                      ${aiBusyCurriculum ? '<span class="spinner-inline"></span> Đang soạn...' : `✨ AI Soạn ${aiCurriculumCount} bài`}
                    </button>
                  </div>
                  ${
                    aiCurriculumCount >= 14 && !aiBusyCurriculum
                      ? `<div class="muted" style="font-size:11.5px; margin-bottom:6px;">ℹ️ Gói ${aiCurriculumCount} bài sẽ tự chia thành <strong>${Math.ceil(aiCurriculumCount / 7)} đợt × 7 bài (theo từng tuần)</strong> để đảm bảo nội dung sâu và chống trùng lặp.</div>`
                      : ""
                  }
                  ${
                    aiBusyCurriculum && aiCurriculumProgressText
                      ? `<div class="curr-ai-progress">
                          <span>⏳ ${escapeHtml(aiCurriculumProgressText)}</span>
                          <button type="button" class="btn btn-outline btn-sm" style="min-height:26px; padding:2px 8px; font-size:11px; color:var(--rose); border-color:var(--rose);" onclick="App.cancelAiCurriculumGeneration()">${aiCurriculumCancelRequested ? "Đang dừng..." : "⏹️ Dừng"}</button>
                        </div>`
                      : ""
                  }
                  <input type="text" id="aiCurrFocusInput" value="${escapeHtml(aiCurriculumFocus)}" ${aiBusyCurriculum ? "disabled" : ""} placeholder="Yêu cầu thêm cho AI (VD: ưu tiên giao tiếp, lồng ghép truyện trinh thám)..." style="margin-bottom:0; font-size:12.5px;" />`
                : `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span class="muted" style="font-size:12px;">Gắn Gemini API Key để AI tự soạn nhanh ${aiCurriculumCount} bài chuẩn hóa theo hồ sơ bé (hoặc bấm <strong>⚡ Gợi ý nhanh ${aiCurriculumCount} bài</strong> ở trên để ghép từ Kho 100% offline).</span>
                    <button type="button" class="btn btn-outline btn-sm" onclick="App.goToAiSettings()">🔑 Cài AI</button>
                  </div>`
            }
          </div>

          ${
            curriculumPickerOpen
              ? `<div class="curr-picker-panel">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
                    <strong style="font-size:13px; color:var(--primary);">📚 Chọn bài từ Kho Dữ Liệu</strong>
                    <span class="muted" id="currPickerSelectedCount" style="font-size:11.5px; font-weight:700;">Đã chọn: ${curriculumPickerSelectedIds.length}</span>
                  </div>
                  <input
                    type="text"
                    id="currPickerSearchInput"
                    value="${escapeHtml(curriculumPickerSearch)}"
                    placeholder="Tìm bài theo tên, #số, trụ cột..."
                    oninput="App.onCurriculumPickerSearch(this.value)"
                    style="margin-bottom:7px; font-size:12.5px;"
                  />
                  <div class="repo-age-chips" style="margin-bottom:7px;">
                    <button type="button" class="repo-chip ${curriculumPickerAgeFilter === "MATCH" ? "active" : ""}" onclick="App.setCurriculumPickerAgeFilter('MATCH')">🎯 Phù hợp bé</button>
                    <button type="button" class="repo-chip ${curriculumPickerAgeFilter === "ALL" ? "active" : ""}" onclick="App.setCurriculumPickerAgeFilter('ALL')">Tất cả</button>
                    ${LESSON_REPO_AGE_GROUPS.map(
                      (grp) => `<button type="button" class="repo-chip ${curriculumPickerAgeFilter === grp.id ? "active" : ""}" onclick="App.setCurriculumPickerAgeFilter('${grp.id}')">${grp.shortLabel}</button>`
                    ).join("")}
                  </div>
                  <div class="curr-picker-list" id="currPickerListContainer">
                    ${renderCurriculumLessonPickerHtml(catalog)}
                  </div>
                  <div style="display:flex; gap:6px; margin-top:8px;">
                    <button type="button" class="btn btn-emerald btn-sm" style="flex:1;" id="currPickerConfirmBtn" onclick="App.addSelectedPickerLessonsToCurriculum()">
                      ➕ Thêm ${curriculumPickerSelectedIds.length > 0 ? `${curriculumPickerSelectedIds.length} ` : ""}bài đã chọn vào Bộ
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="App.toggleCurriculumLessonPicker()">Đóng</button>
                  </div>
                </div>`
              : ""
          }

          ${
            lessons.length
              ? `<div class="curr-lessons-list">
                  ${lessons
                    .map((l, idx) => {
                      const qCount = Array.isArray(l.quiz) ? l.quiz.length : 0;
                      const tCount = Array.isArray(l.theory) ? l.theory.length : 0;
                      return `
                        <div class="curr-lesson-item">
                          <div class="curr-lesson-top">
                            <span class="repo-seq-badge" style="min-width:46px; font-size:11px;">Bài ${idx + 1}</span>
                            <div style="flex:1; min-width:0;">
                              <div class="repo-lesson-title" style="margin-bottom:3px;">${escapeHtml(l.title || "(Chưa có tên bài)")}</div>
                              <div class="repo-lesson-meta">
                                <span class="tag tag-${escapeHtml(l.pillarColor || "blue")}" style="font-size:10px; padding:1px 6px;">${escapeHtml(l.pillar || "Kỹ năng mềm")}</span>
                                <span class="repo-src-pill">📚 ${tCount} ý • 🎯 ${qCount} câu</span>
                                ${l.isAiGenerated ? `<span class="repo-age-pill">✨ AI</span>` : l.sourceLessonId ? `<span class="repo-age-pill">Từ Kho</span>` : `<span class="repo-age-pill">Tự soạn</span>`}
                              </div>
                            </div>
                          </div>
                          <div class="curr-lesson-actions">
                            <button type="button" class="btn btn-outline btn-sm" style="min-height:28px; padding:2px 8px; font-size:11.5px;" ${idx === 0 ? "disabled" : ""} onclick="App.moveCurriculumLesson(${idx}, -1)" title="Đưa lên">↑</button>
                            <button type="button" class="btn btn-outline btn-sm" style="min-height:28px; padding:2px 8px; font-size:11.5px;" ${idx === lessons.length - 1 ? "disabled" : ""} onclick="App.moveCurriculumLesson(${idx}, 1)" title="Đưa xuống">↓</button>
                            <button type="button" class="btn btn-primary btn-sm" style="min-height:28px; padding:2px 10px; font-size:11.5px; flex:1;" onclick="App.openCurriculumLessonEditor(${idx})">✏️ Sửa nội dung bài</button>
                            <button type="button" class="btn btn-outline btn-sm" style="min-height:28px; padding:2px 8px; font-size:11.5px; color:var(--rose); border-color:var(--rose);" onclick="App.removeCurriculumLesson(${idx})" title="Bỏ bài này">🗑️</button>
                          </div>
                        </div>
                      `;
                    })
                    .join("")}
                </div>`
              : `<div class="theory-box" style="margin-top:8px;">
                  Chưa có bài học nào trong bộ giáo trình này. Hãy bấm <strong>➕ Soạn bài mới</strong>, <strong>📚 Chọn bài từ Kho</strong> hoặc <strong>⚡ Gợi ý nhanh 5 bài</strong> ở phía trên nhé!
                </div>`
          }
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:14px;">
          <button type="button" class="btn btn-emerald" style="flex:1;" onclick="App.saveCurriculumEditor()">💾 Lưu Bộ Giáo Trình</button>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
          <button type="button" class="btn btn-outline btn-sm" onclick="App.cancelCurriculumEditor()">Hủy</button>
          ${
            !isNew
              ? `<button type="button" class="btn btn-outline btn-sm" style="color:var(--rose); border-color:var(--rose);" onclick="App.deleteCustomCurriculum('${escapeHtml(d.id)}')">🗑️ Xóa bộ giáo trình này</button>`
              : ""
          }
        </div>
      </div>
    `;
  }

  function renderLessonRepositoryTab() {
    const unreadNoticesCount = getUnreadProfileNoticesCount();

    if (!lessonRepoUnlocked) {
      return `
        <div class="card repo-lock-card">
          <div style="font-size:38px; line-height:1.1; margin-bottom:6px;">🔐</div>
          <span class="tag tag-violet">Khu vực quản trị nội dung</span>
          <h2 style="margin-top:6px;">Kho Dữ Liệu Bài Học &amp; Bộ Giáo Trình</h2>
          <p class="muted" style="max-width:340px; margin:0 auto 12px;">
            Khu vực này được bảo vệ bằng mật khẩu riêng để xem thông báo bé mới/thay đổi hồ sơ, chủ động tạo bộ giáo trình mới và chỉnh sửa toàn bộ kho bài học.
          </p>
          ${
            unreadNoticesCount > 0
              ? `<div class="repo-lock-notice-pill">🔔 Có <strong>${unreadNoticesCount} thông báo hồ sơ bé mới</strong> đang chờ bạn xem</div>`
              : ""
          }
          <div style="max-width:300px; margin:0 auto; text-align:left;">
            <label class="form-label" style="margin-top:0;">Nhập mật khẩu truy cập</label>
            <input
              type="password"
              id="lessonRepoPasswordInput"
              placeholder="Nhập mật khẩu quản trị..."
              autocomplete="off"
              onkeydown="if(event.key==='Enter'){ event.preventDefault(); App.unlockLessonRepo(); }"
              style="margin-bottom:8px;"
            />
            ${
              lessonRepoPasswordError
                ? `<div class="quiz-feedback try" style="margin-top:0; margin-bottom:10px; font-size:12.5px;">❌ ${escapeHtml(lessonRepoPasswordError)}</div>`
                : ""
            }
            <button type="button" class="btn btn-primary" onclick="App.unlockLessonRepo()">🔓 Mở khóa Kho Bài Học</button>
          </div>
        </div>
      `;
    }

    if (editingRepoLessonId && draftRepoLesson) {
      return renderLessonRepoEditor();
    }

    if (editingCurriculumId && draftCurriculum) {
      return renderCurriculumEditor();
    }

    const catalog = getMasterLessonCatalog();
    const curriculumsCount = (state.customCurriculums || []).length;

    const topNavHtml = `
      <div class="repo-admin-bar">
        <div class="repo-admin-tabs">
          <button type="button" class="repo-admin-tab ${lessonRepoSubTab === "notices" ? "active" : ""}" onclick="App.setRepoSubTab('notices')">
            <span>🔔 Thông báo bé</span>
            ${unreadNoticesCount > 0 ? `<span class="repo-admin-badge">${unreadNoticesCount}</span>` : ""}
          </button>
          <button type="button" class="repo-admin-tab ${lessonRepoSubTab === "curriculums" ? "active" : ""}" onclick="App.setRepoSubTab('curriculums')">
            <span>📘 Giáo trình${curriculumsCount > 0 ? ` (${curriculumsCount})` : ""}</span>
          </button>
          <button type="button" class="repo-admin-tab ${lessonRepoSubTab === "lessons" ? "active" : ""}" onclick="App.setRepoSubTab('lessons')">
            <span>📚 Kho bài (${catalog.length})</span>
          </button>
        </div>
        <button type="button" class="btn btn-outline btn-sm" style="min-height:30px; padding:4px 9px; font-size:11.5px;" onclick="App.lockLessonRepo()">🔒 Khóa</button>
      </div>
      ${
        lessonRepoSubTab !== "notices" && unreadNoticesCount > 0
          ? `<div class="repo-unread-banner" role="button" tabindex="0" onclick="App.setRepoSubTab('notices')">
              <span>🔔 Có <strong>${unreadNoticesCount} thông báo mới</strong> (bé mới / thay đổi thông tin) cần xem</span>
              <span class="repo-unread-banner-cta">Xem &amp; tạo giáo trình →</span>
            </div>`
          : ""
      }
    `;

    if (lessonRepoSubTab === "notices") {
      return topNavHtml + renderRepoNoticesView();
    }

    if (lessonRepoSubTab === "curriculums") {
      return topNavHtml + renderRepoCurriculumsView();
    }

    const filtered = filterMasterCatalog(catalog, lessonRepoSearch, lessonRepoAgeFilter);
    const editedCount = catalog.filter((it) => it.isEdited || !it.isBuiltIn).length;

    return `
      ${topNavHtml}
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
          <div>
            <span class="tag tag-violet">📚 Kho Dữ Liệu Bài Học</span>
            <h2 style="margin:6px 0 2px;">Toàn bộ bài học theo lứa tuổi</h2>
            <p class="muted" style="margin-bottom:0; font-size:12.5px;">
              Tổng cộng <strong>${catalog.length} bài</strong> (đánh số <strong>#01 – #${String(catalog.length).padStart(2, "0")}</strong>)${editedCount > 0 ? ` • ✏️ ${editedCount} bài tùy chỉnh` : ""}
            </p>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-emerald btn-sm" onclick="App.startCreateRepoLesson()">➕ Thêm bài</button>
          </div>
        </div>

        <div class="repo-search-wrap">
          <span class="repo-search-icon">🔍</span>
          <input
            type="text"
            id="lessonRepoSearchInput"
            value="${escapeHtml(lessonRepoSearch)}"
            placeholder="Tìm theo tên bài, số thứ tự (#05), trụ cột..."
            oninput="App.onLessonRepoSearch(this.value)"
            style="margin-bottom:0; padding-left:34px; padding-right:34px;"
          />
          <button
            type="button"
            id="lessonRepoSearchClearBtn"
            class="repo-search-clear ${lessonRepoSearch ? "" : "hidden"}"
            onclick="App.clearLessonRepoSearch()"
            aria-label="Xóa tìm kiếm"
          >✕</button>
        </div>

        <div class="repo-age-chips">
          <button type="button" class="repo-chip ${lessonRepoAgeFilter === "ALL" ? "active" : ""}" onclick="App.setLessonRepoAgeFilter('ALL')">Tất cả (${catalog.length})</button>
          ${LESSON_REPO_AGE_GROUPS.map((grp) => {
            const cnt = catalog.filter((it) => it.minAge <= grp.max && it.maxAge >= grp.min).length;
            return `<button type="button" class="repo-chip ${lessonRepoAgeFilter === grp.id ? "active" : ""}" onclick="App.setLessonRepoAgeFilter('${grp.id}')">${grp.shortLabel} (${cnt})</button>`;
          }).join("")}
          ${
            editedCount > 0
              ? `<button type="button" class="repo-chip ${lessonRepoAgeFilter === "EDITED" ? "active" : ""}" onclick="App.setLessonRepoAgeFilter('EDITED')">✏️ Đã sửa (${editedCount})</button>`
              : ""
          }
        </div>

        <div class="repo-count-bar">
          <span id="lessonRepoCountBadge">Hiển thị <strong>${filtered.length}</strong> / ${catalog.length} bài học</span>
          <span class="muted" style="font-size:11.5px;">Xếp tăng dần theo độ tuổi</span>
        </div>

        <div id="lessonRepoListContainer">
          ${renderLessonRepoListHtml(catalog)}
        </div>
      </div>
    `;
  }

  function renderParentSettings() {
    const parent = getActiveParent();
    const sub = parentSubTabs.settings || "parent";
    const unreadRepoNotices = getUnreadProfileNoticesCount();
    const subBar = renderSubTabs("settings", [
      { id: "parent", label: "👤 Phụ Huynh" },
      { id: "sync", label: "☁️ Đồng bộ" },
      { id: "ai", label: "🤖 Kết nối AI" },
      {
        id: "library",
        label:
          unreadRepoNotices > 0
            ? `📚 Kho bài học <span class="repo-tab-dot" title="Có ${unreadRepoNotices} thông báo hồ sơ bé mới"></span>`
            : "📚 Kho bài học"
      },
      { id: "durations", label: "⏱️ Thời lượng" }
    ]);

    if (sub === "library") {
      return `
        ${renderParentMiniBar()}
        ${subBar}
        ${renderLessonRepositoryTab()}
      `;
    }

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
        .sort((a, b) => {
          const aPending = a.parentDecision === "pending" ? 0 : 1;
          const bPending = b.parentDecision === "pending" ? 0 : 1;
          if (aPending !== bPending) return aPending - bPending;
          return Number(b.parentRepliedAt || 0) - Number(a.parentRepliedAt || 0);
        });

      const pendingCount = rebList.filter((r) => r.parentDecision === "pending").length;
      const resolvedCount = rebList.length - pendingCount;

      return `
        ${renderChildContextBar(profile)}
        ${subBar}
        <div class="card parent-reb-header-card">
          <div class="parent-reb-summary-top">
            <div>
              <h2 class="parent-reb-heading">Phản biện của ${escapeHtml(profile.name)}</h2>
              <p class="parent-reb-subtext">Xem lại lập luận con đã gửi và nhắn phản hồi. Khi bạn bấm gửi, bé sẽ nhận thông báo ngay lúc đăng nhập.</p>
            </div>
          </div>
          <div class="parent-reb-stats">
            <div class="parent-reb-stat ${pendingCount > 0 ? "is-pending" : ""}">
              <span class="parent-reb-stat-num">${pendingCount}</span>
              <span class="parent-reb-stat-lbl">Chờ phản hồi</span>
            </div>
            <div class="parent-reb-stat">
              <span class="parent-reb-stat-num">${resolvedCount}</span>
              <span class="parent-reb-stat-lbl">Đã trao đổi</span>
            </div>
            <div class="parent-reb-stat is-star">
              <span class="parent-reb-stat-num">${pState.rebuttalStars || 0}</span>
              <span class="parent-reb-stat-lbl">Sao đã thưởng</span>
            </div>
          </div>
        </div>

        ${
          rebList.length
            ? rebList
                .map((r) => {
                  const isPending = r.parentDecision === "pending";
                  const isApproved = r.parentDecision === "approved";
                  const isRejected = r.parentDecision === "rejected";
                  const statusClass = isPending ? "status-pending" : isApproved ? "status-approved" : "status-guided";
                  const statusText = isPending
                    ? "Chờ trao đổi"
                    : isApproved
                    ? `Đã ghi nhận (+${r.points || 15}đ)`
                    : "Nghiêng ý gợi ý";

                  return `
                    <div class="parent-reb-card ${statusClass}">
                      <div class="parent-reb-card-head">
                        <div class="parent-reb-card-title-wrap">
                          <div class="parent-reb-card-kicker">${escapeHtml(r.dayLabel || "Bài học")}${r.createdAt ? ` · ${escapeHtml(r.createdAt)}` : ""}</div>
                          <div class="parent-reb-card-title">${escapeHtml(r.lessonTitle || "")}</div>
                        </div>
                        <span class="parent-reb-status ${statusClass}">${escapeHtml(statusText)}</span>
                      </div>

                      <div class="parent-reb-section">
                        <div class="parent-reb-label">Tình huống</div>
                        <div class="parent-reb-text">${escapeHtml(r.questionText || "")}</div>
                      </div>

                      <div class="parent-reb-compare">
                        <div class="parent-reb-compare-col">
                          <div class="parent-reb-label">Lựa chọn của con</div>
                          <div class="parent-reb-text">${escapeHtml(r.chosenText || "")}</div>
                        </div>
                        <div class="parent-reb-compare-col is-suggested">
                          <div class="parent-reb-label">Ý hay gợi ý</div>
                          <div class="parent-reb-text">${escapeHtml(r.bestText || "")}</div>
                        </div>
                      </div>

                      <div class="parent-reb-quote">
                        <div class="parent-reb-label">Lý lẽ của con</div>
                        <div class="parent-reb-quote-text">“${escapeHtml(r.text || "")}”</div>
                      </div>

                      ${
                        r.aiExplanation
                          ? `<div class="parent-reb-ai">
                               <div class="parent-reb-label">Phản hồi của AI${r.isAi ? "" : " (Offline)"}</div>
                               <div class="parent-reb-ai-text">${escapeHtml(r.aiExplanation)}</div>
                             </div>`
                          : ""
                      }

                      <div class="parent-reb-reply-area">
                        <label class="parent-reb-label" for="parentRebNote_${r.key}">Lời nhắn của Bố/Mẹ gửi con</label>
                        <textarea
                          id="parentRebNote_${r.key}"
                          class="parent-reb-textarea"
                          rows="2"
                          placeholder="Viết lời khen hoặc giải thích ngắn gửi cho con..."
                        >${escapeHtml(r.parentNote || "")}</textarea>

                        <div class="parent-reb-actions">
                          <button
                            type="button"
                            class="parent-reb-btn ${isApproved ? "is-emerald" : "is-primary"}"
                            onclick="App.resolveQuizRebuttal('${r.lessonId}', ${r.qIdx}, 'approved')"
                          >
                            ${isApproved ? "Đã ghi nhận" : "Ghi nhận góc nhìn con"} (+${r.points || 15}đ)
                          </button>
                          <button
                            type="button"
                            class="parent-reb-btn ${isRejected ? "is-selected-outline" : "is-outline"}"
                            onclick="App.resolveQuizRebuttal('${r.lessonId}', ${r.qIdx}, 'rejected')"
                          >
                            ${isRejected ? "Đã chọn: Ý gợi ý" : "Nghiêng về ý gợi ý"}
                          </button>
                        </div>

                        ${
                          !isPending
                            ? `<div class="parent-reb-delivery">
                                 <span>${r.parentRepliedAtLabel ? `Đã gửi lúc ${escapeHtml(r.parentRepliedAtLabel)}` : "Đã gửi phản hồi cho con"}</span>
                                 <span class="parent-reb-seen ${r.childSeenReply ? "is-read" : ""}">${r.childSeenReply ? "Con đã đọc" : "Chờ con đọc"}</span>
                               </div>`
                            : ""
                        }
                      </div>
                    </div>
                  `;
                })
                .join("")
            : `<div class="card"><div class="parent-reb-empty">Hiện chưa có phản biện nào của ${escapeHtml(profile.name)} đang chờ trao đổi.</div></div>`
        }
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
    const hasLessonData = (lid) => {
      if (!lid) return false;
      const hasReb = Object.entries(pState.quizRebuttals || {}).some(
        ([k, r]) => k.startsWith(`${lid}_q`) || (r && r.lessonId === lid)
      );
      return (
        pState.completedLessons.includes(lid) ||
        !!pState.quizSubmitted[lid] ||
        !!pState.lessonEarned[lid] ||
        Boolean((pState.openAnswers || {})[lid]) ||
        hasReb
      );
    };
    const curHasUnfinishedProgress =
      currentLesson &&
      !pState.completedLessons.includes(currentLesson.id) &&
      hasLessonData(currentLesson.id);
    const resetTargetId = curHasUnfinishedProgress
      ? currentLesson.id
      : pState.lastCompletedLessonId || (currentLesson ? currentLesson.id : null);
    const resetTarget = lessons.find((l) => l.id === resetTargetId) || currentLesson;
    const hasProgressOnTarget = resetTarget && hasLessonData(resetTarget.id);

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
        childReplyModalMode = null;
        renderChildReplyModal();
        main.innerHTML = renderChildChooserScreen();
        return;
      }
      const replyNoticeHtml = renderChildReplyNoticeBanner(loggedProfile, getPState(loggedProfile.id));
      if (state.childTab === "today") main.innerHTML = replyNoticeHtml + renderChildToday();
      else if (state.childTab === "roadmap") main.innerHTML = replyNoticeHtml + renderChildRoadmap();
      else main.innerHTML = replyNoticeHtml + renderChildRewards();
      renderChildReplyModal();
      return;
    }

    // Mode: Parent
    childReplyModalMode = null;
    renderChildReplyModal();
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
        lessonRepoUnlocked = false;
        lessonRepoPasswordError = "";
        editingRepoLessonId = null;
        draftRepoLesson = null;
        draftRepoLessonMeta = null;
        editingCurriculumId = null;
        draftCurriculum = null;
        curriculumPickerOpen = false;
        curriculumPickerSelectedIds = [];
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
      lessonRepoUnlocked = false;
      lessonRepoPasswordError = "";
      editingRepoLessonId = null;
      draftRepoLesson = null;
      draftRepoLessonMeta = null;
      editingCurriculumId = null;
      draftCurriculum = null;
      curriculumPickerOpen = false;
      curriculumPickerSelectedIds = [];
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
      if (groupKey === "settings" && subTab !== "library") {
        editingRepoLessonId = null;
        draftRepoLesson = null;
        draftRepoLessonMeta = null;
        editingCurriculumId = null;
        draftCurriculum = null;
        curriculumPickerOpen = false;
        curriculumPickerSelectedIds = [];
      }
      if (groupKey === "settings" && subTab === "library") {
        lessonRepoPasswordError = "";
      }
      render();
      window.scrollTo({ top: 0 });
      if (groupKey === "settings" && subTab === "library" && !lessonRepoUnlocked) {
        setTimeout(() => {
          const inp = document.getElementById("lessonRepoPasswordInput");
          if (inp) inp.focus();
        }, 60);
      }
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
        childReplyModalMode = null;
        const unreadCnt = getUnreadParentReplies(getPState(raw.id)).length;
        showToast(
          unreadCnt > 0
            ? `💌 Chào ${raw.name}! Bố/Mẹ có ${unreadCnt} lời nhắn mới cho con — bấm vào thông báo để đọc nhé!`
            : `👋 Chào ${raw.name}! Chúc con học vui!`
        );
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
      childReplyModalMode = null;
      renderChildReplyModal();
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
          childReplyModalMode = null;
          saveState();
          const unreadCnt = getUnreadParentReplies(getPState(profile.id)).length;
          showToast(
            unreadCnt > 0
              ? `💌 Chào ${profile.name}! Bố/Mẹ có ${unreadCnt} lời nhắn mới — bấm vào thông báo để đọc ngay nhé!`
              : `🔓 Chào ${profile.name}! Chúc con học vui!`
          );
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
        const nowTs = Date.now();
        if (editingProfileId === "NEW") {
          const newProf = { ...draftProfile, createdAt: nowTs, updatedAt: nowTs };
          state.profiles.push(newProf);
          state.byProfile[newProf.id] = defaultProfileState(AppData.rewards);
          recordProfileChangeNotice("new_child", newProf, null);
          selectedParentChildId = newProf.id;
          parentChildTab = "progress";
          showToast(`🎉 Đã tạo hồ sơ cho ${name} và mở không gian quản lý!`);
        } else {
          const idx = state.profiles.findIndex((p) => p.id === editingProfileId);
          const prevProf = idx >= 0 ? JSON.parse(JSON.stringify(state.profiles[idx])) : null;
          const updatedProf = {
            ...(prevProf || {}),
            ...draftProfile,
            updatedAt: nowTs
          };
          if (idx >= 0) state.profiles[idx] = updatedProf;
          recordProfileChangeNotice("profile_updated", updatedProf, prevProf);
          const pState = getPState(updatedProf.id);
          const updatedLessons = getAvailableLessons(Advisor.enrichProfile(updatedProf), pState);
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
          if (state.adminProfileSnapshots && state.adminProfileSnapshots[id]) {
            delete state.adminProfileSnapshots[id];
          }
          state.deletedIds = state.deletedIds || { parents: [], profiles: [], lessons: [], curriculums: [], notices: [] };
          state.deletedIds.profiles = Array.isArray(state.deletedIds.profiles) ? state.deletedIds.profiles : [];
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
      pState.lessonActivityAt = pState.lessonActivityAt || {};
      pState.lessonActivityAt[lessonId] = Date.now();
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
        createdAt: getTodayStr(),
        updatedAt: Date.now()
      };
      pState.lessonActivityAt = pState.lessonActivityAt || {};
      pState.lessonActivityAt[lessonId] = Date.now();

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
      reb.updatedAt = Date.now();
      pState.lessonActivityAt = pState.lessonActivityAt || {};
      pState.lessonActivityAt[lessonId] = reb.updatedAt;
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

      reb.parentRepliedAt = Date.now();
      reb.updatedAt = reb.parentRepliedAt;
      reb.parentRepliedAtLabel = formatSyncClock();
      reb.parentName = getActiveParent().name;
      reb.childSeenReply = false;
      pState.lessonActivityAt = pState.lessonActivityAt || {};
      pState.lessonActivityAt[lessonId] = reb.parentRepliedAt;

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
        showToast(`⭐ Đã gửi phản hồi & thưởng +${pts}đ cho ${profile.name}!`);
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
        showToast(`📘 Đã gửi phản hồi cho ${profile.name}!`);
      }

      saveState({ syncCloud: true, childId: profile.id });
      render();
    },
    openChildReplyModal(mode) {
      childReplyModalMode = mode || "unread";
      renderChildReplyModal();
    },
    closeChildReplyModal() {
      childReplyModalMode = null;
      renderChildReplyModal();
    },
    markAllParentRepliesRead() {
      const profile = getChildByIdEnriched(loggedInChildId);
      if (!profile) {
        childReplyModalMode = null;
        renderChildReplyModal();
        return;
      }
      const pState = getPState(profile.id);
      const unread = getUnreadParentReplies(pState);
      unread.forEach((r) => {
        if (pState.quizRebuttals && pState.quizRebuttals[r.key]) {
          pState.quizRebuttals[r.key].childSeenReply = true;
        }
      });
      childReplyModalMode = null;
      saveState({ syncCloud: true, childId: profile.id });
      showToast("💛 Đã đánh dấu con đã đọc lời nhắn của Bố/Mẹ!");
      render();
    },
    openLessonFromReply(lessonId, ansKey) {
      const profile = getChildByIdEnriched(loggedInChildId);
      if (!profile) return;
      const pState = getPState(profile.id);
      if (ansKey && pState.quizRebuttals && pState.quizRebuttals[ansKey]) {
        pState.quizRebuttals[ansKey].childSeenReply = true;
      }
      childReplyModalMode = null;
      pState.currentLessonId = lessonId;
      pState.currentStep = 3;
      state.childTab = "today";
      saveState({ syncCloud: true, childId: profile.id });
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    saveOpenAnswer(lessonId) {
      const val = document.getElementById("openAnswerInput").value.trim();
      const pState = getPState();
      pState.openAnswers[lessonId] = val;
      pState.lessonActivityAt = pState.lessonActivityAt || {};
      pState.lessonActivityAt[lessonId] = Date.now();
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

      pState.lessonActivityAt = pState.lessonActivityAt || {};
      pState.lessonActivityAt[lessonId] = Date.now();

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
      Object.keys(pState.quizAnswers || {}).forEach((k) => {
        if (k.startsWith(`${lessonId}_q`)) delete pState.quizAnswers[k];
      });
      Object.keys(pState.quizRebuttals || {}).forEach((k) => {
        const r = pState.quizRebuttals[k];
        if (k.startsWith(`${lessonId}_q`) || (r && r.lessonId === lessonId)) {
          delete pState.quizRebuttals[k];
        }
      });
      if (Array.isArray(pState.lessonLogs)) {
        pState.lessonLogs = pState.lessonLogs.filter((lg) => !lg || lg.lessonId !== lessonId);
      }
      delete pState.openAnswers[lessonId];
      delete pState.parentRatings[lessonId];
      if (pState.lastCompletedLessonId === lessonId) {
        pState.lastCompletedDate = null;
        pState.lastCompletedLessonId = null;
        pState.dailyUnlockOverride = false;
      }
      pState.lessonResetAt = pState.lessonResetAt || {};
      pState.lessonResetAt[lessonId] = Date.now();
      if (pState.lessonActivityAt && pState.lessonActivityAt[lessonId]) {
        delete pState.lessonActivityAt[lessonId];
      }
      pState.currentLessonId = lessonId;
      pState.currentStep = 0;
      saveState({ syncCloud: true, immediate: true, childId: profile.id });
      showToast(`🔄 Đã reset "${lesson.dayLabel}" và xóa sạch phản hồi/điểm của bài này!`);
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
          saveState({ syncCloud: true, immediate: true, childId: profile.id });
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

    // ==================== KHO DỮ LIỆU BÀI HỌC (BẢO VỆ MẬT KHẨU RIÊNG) ====================
    unlockLessonRepo() {
      const el = document.getElementById("lessonRepoPasswordInput");
      const val = (el ? el.value : "").trim();
      if (val === LESSON_REPO_PASSWORD) {
        lessonRepoUnlocked = true;
        lessonRepoPasswordError = "";
        const unreadCnt = getUnreadProfileNoticesCount();
        lessonRepoSubTab = unreadCnt > 0 ? "notices" : "lessons";
        if (unreadCnt > 0) repoNoticeFilter = "unread";
        showToast(
          unreadCnt > 0
            ? `🔓 Đã mở khóa! Có ${unreadCnt} thông báo hồ sơ bé mới.`
            : "🔓 Đã mở khóa Kho Dữ Liệu Bài Học!"
        );
        render();
      } else {
        lessonRepoPasswordError = "Mật khẩu chưa chính xác. Vui lòng thử lại!";
        render();
        setTimeout(() => {
          const inp = document.getElementById("lessonRepoPasswordInput");
          if (inp) inp.focus();
        }, 50);
      }
    },
    lockLessonRepo() {
      lessonRepoUnlocked = false;
      lessonRepoPasswordError = "";
      editingRepoLessonId = null;
      draftRepoLesson = null;
      draftRepoLessonMeta = null;
      editingCurriculumId = null;
      draftCurriculum = null;
      curriculumPickerOpen = false;
      curriculumPickerSelectedIds = [];
      showToast("🔒 Đã khóa Kho Dữ Liệu Bài Học!");
      render();
    },
    setRepoSubTab(tab) {
      if (!lessonRepoUnlocked) return;
      lessonRepoSubTab = tab || "lessons";
      editingRepoLessonId = null;
      draftRepoLesson = null;
      draftRepoLessonMeta = null;
      editingCurriculumId = null;
      draftCurriculum = null;
      curriculumPickerOpen = false;
      curriculumPickerSelectedIds = [];
      render();
      window.scrollTo({ top: 0 });
    },
    setRepoNoticeFilter(filter) {
      if (!lessonRepoUnlocked) return;
      repoNoticeFilter = filter || "unread";
      render();
    },
    markProfileNoticeHandled(noticeId, handled) {
      if (!lessonRepoUnlocked) return;
      const nt = (state.profileChangeNotices || []).find((n) => n && n.id === noticeId);
      if (!nt) return;
      const now = Date.now();
      nt.status = handled ? "handled" : "unread";
      nt.handledAction = handled ? (nt.curriculumId ? "curriculum_created" : "marked_read") : "";
      nt.handledAt = handled ? now : 0;
      nt.updatedAt = now;
      saveState({ syncCloud: true });
      showToast(handled ? "✅ Đã đánh dấu đã xem thông báo!" : "🔄 Đã mở lại thông báo!");
      render();
    },
    markAllProfileNoticesRead() {
      if (!lessonRepoUnlocked) return;
      const now = Date.now();
      let count = 0;
      (state.profileChangeNotices || []).forEach((n) => {
        if (n && n.status !== "handled") {
          n.status = "handled";
          n.handledAction = n.curriculumId ? "curriculum_created" : "marked_read";
          n.handledAt = now;
          n.updatedAt = now;
          count += 1;
        }
      });
      if (!count) return;
      saveState({ syncCloud: true });
      showToast(`✅ Đã đánh dấu đã xem ${count} thông báo!`);
      render();
    },
    deleteProfileNotice(noticeId) {
      if (!lessonRepoUnlocked) return;
      state.profileChangeNotices = (state.profileChangeNotices || []).filter((n) => n && n.id !== noticeId);
      state.deletedIds = state.deletedIds || { parents: [], profiles: [], lessons: [], curriculums: [], notices: [] };
      state.deletedIds.notices = Array.from(new Set([...(state.deletedIds.notices || []), noticeId]));
      saveState({ syncCloud: true });
      showToast("🗑️ Đã xóa thông báo!");
      render();
    },
    startCurriculumFromNotice(noticeId) {
      if (!lessonRepoUnlocked) return;
      const nt = (state.profileChangeNotices || []).find((n) => n && n.id === noticeId);
      if (!nt) return showToast("Không tìm thấy thông báo này!");
      this.startCreateCurriculum({
        childId: nt.childId,
        sourceNoticeId: nt.id
      });
    },
    startCurriculumForChild(childId) {
      if (!lessonRepoUnlocked) return;
      this.startCreateCurriculum({ childId });
    },
    startCreateCurriculum(opts) {
      if (!lessonRepoUnlocked) return;
      const childId = opts && opts.childId ? opts.childId : null;
      const sourceNoticeId = opts && opts.sourceNoticeId ? opts.sourceNoticeId : null;
      const targetChild = childId ? getChildByIdEnriched(childId) : null;
      const sourceNotice = sourceNoticeId
        ? (state.profileChangeNotices || []).find((n) => n && n.id === sourceNoticeId)
        : null;

      let defaultTitle = "";
      let defaultDesc = "";
      let minAge = 6;
      let maxAge = 12;

      if (targetChild) {
        const ageNum = Math.max(3, Math.min(18, Math.round(targetChild.age || 8)));
        minAge = Math.max(3, ageNum - 1);
        maxAge = Math.min(18, ageNum + 1);
        defaultTitle = `Bộ giáo trình riêng cho ${targetChild.name} (${targetChild.ageInfo.displayAge})`;
        const descParts = [];
        if (sourceNotice && sourceNotice.type === "profile_updated" && Array.isArray(sourceNotice.changes) && sourceNotice.changes.length) {
          descParts.push(
            `Cập nhật theo thay đổi mới: ${sourceNotice.changes.map((c) => c.label).slice(0, 3).join(", ")}.`
          );
        }
        if (targetChild.recentChallenge) {
          descParts.push(`Trọng tâm thách thức: ${targetChild.recentChallenge}.`);
        }
        if (targetChild.interestLabels && targetChild.interestLabels.length) {
          descParts.push(`Lồng ghép sở thích: ${targetChild.interestLabels.slice(0, 3).join(", ")}.`);
        }
        defaultDesc = descParts.join(" ");
      }

      editingCurriculumId = "NEW";
      draftCurriculum = {
        id: "curr_" + Date.now(),
        title: defaultTitle,
        description: defaultDesc,
        applyScope: targetChild ? "children" : "children",
        targetChildIds: targetChild ? [targetChild.id] : [],
        minAge,
        maxAge,
        deliveryMode: "prepend",
        isActive: true,
        sourceNoticeId: sourceNoticeId || null,
        lessons: []
      };
      curriculumPickerOpen = false;
      curriculumPickerSearch = "";
      curriculumPickerAgeFilter = "MATCH";
      curriculumPickerSelectedIds = [];
      aiCurriculumFocus = "";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    openCurriculumEditor(currId) {
      if (!lessonRepoUnlocked) return;
      const found = (state.customCurriculums || []).find((c) => c && c.id === currId);
      if (!found) return showToast("Không tìm thấy bộ giáo trình này!");
      editingCurriculumId = found.id;
      draftCurriculum = JSON.parse(JSON.stringify(found));
      draftCurriculum.targetChildIds = Array.isArray(draftCurriculum.targetChildIds) ? draftCurriculum.targetChildIds : [];
      draftCurriculum.lessons = Array.isArray(draftCurriculum.lessons) ? draftCurriculum.lessons : [];
      curriculumPickerOpen = false;
      curriculumPickerSearch = "";
      curriculumPickerAgeFilter = "MATCH";
      curriculumPickerSelectedIds = [];
      aiCurriculumFocus = "";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    cancelCurriculumEditor() {
      editingCurriculumId = null;
      draftCurriculum = null;
      curriculumPickerOpen = false;
      curriculumPickerSelectedIds = [];
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    _syncCurriculumDraftFromDom() {
      if (!draftCurriculum) return;
      const g = (id) => document.getElementById(id);
      if (g("currEdTitle")) draftCurriculum.title = g("currEdTitle").value;
      if (g("currEdDesc")) draftCurriculum.description = g("currEdDesc").value;
      if (g("currEdMinAge")) draftCurriculum.minAge = Number(g("currEdMinAge").value);
      if (g("currEdMaxAge")) draftCurriculum.maxAge = Number(g("currEdMaxAge").value);
      if (g("aiCurrFocusInput")) aiCurriculumFocus = g("aiCurrFocusInput").value;
      if (g("aiCurrCountSelect")) aiCurriculumCount = Number(g("aiCurrCountSelect").value) || 3;
    },
    setCurriculumApplyScope(scope) {
      this._syncCurriculumDraftFromDom();
      if (!draftCurriculum) return;
      draftCurriculum.applyScope = scope === "age_group" ? "age_group" : "children";
      render();
    },
    toggleCurriculumTargetChild(childId) {
      this._syncCurriculumDraftFromDom();
      if (!draftCurriculum) return;
      const arr = Array.isArray(draftCurriculum.targetChildIds) ? draftCurriculum.targetChildIds : [];
      if (arr.includes(childId)) {
        draftCurriculum.targetChildIds = arr.filter((id) => id !== childId);
      } else {
        draftCurriculum.targetChildIds = [...arr, childId];
      }
      render();
    },
    setCurriculumDeliveryMode(mode) {
      this._syncCurriculumDraftFromDom();
      if (!draftCurriculum) return;
      draftCurriculum.deliveryMode = mode === "replace" ? "replace" : "prepend";
      render();
    },
    toggleCurriculumDraftActive() {
      this._syncCurriculumDraftFromDom();
      if (!draftCurriculum) return;
      draftCurriculum.isActive = draftCurriculum.isActive === false;
      render();
    },
    startCreateCurriculumLesson() {
      if (!lessonRepoUnlocked || !draftCurriculum) return;
      this._syncCurriculumDraftFromDom();
      const nextNum = (draftCurriculum.lessons || []).length + 1;
      let minAge = Number(draftCurriculum.minAge || 6);
      let maxAge = Number(draftCurriculum.maxAge || 12);
      if (draftCurriculum.applyScope !== "age_group" && (draftCurriculum.targetChildIds || []).length) {
        const ch = getChildByIdEnriched(draftCurriculum.targetChildIds[0]);
        if (ch) {
          const a = Math.max(3, Math.min(18, Math.round(ch.age || 8)));
          minAge = Math.max(3, a - 1);
          maxAge = Math.min(18, a + 1);
        }
      }
      editingRepoLessonId = "NEW";
      draftRepoLesson = {
        id: "cl_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        minAge,
        maxAge,
        tags: ["curiosity", "empathy"],
        dayLabel: `Bài ${nextNum}`,
        pillar: "Kỹ năng mềm",
        pillarColor: "blue",
        title: "",
        durationWeekday: 15,
        durationWeekend: 25,
        image: LESSON_IMAGE_OPTIONS[0].path,
        imageCaption: "Quan sát tình huống và suy nghĩ từ nhiều góc nhìn.",
        hook: "",
        theory: [""],
        visualStory: "",
        quiz: [
          {
            category: "curiosity",
            points: 15,
            q: "",
            options: [
              { text: "", best: true, feedback: "" },
              { text: "", best: false, feedback: "" }
            ]
          }
        ],
        openQuestion: "",
        parentRubric: "Đánh giá 1–5 sao theo chiều sâu suy nghĩ của con.",
        realLifeMission: ""
      };
      draftRepoLessonMeta = {
        curriculumDraftMode: true,
        curriculumLessonIndex: -1,
        source: "curriculum",
        sourceLabel: "Bài thuộc giáo trình",
        isBuiltIn: false,
        isEdited: false,
        ownerChildId: null,
        seqLabel: `Bài ${nextNum}`
      };
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    openCurriculumLessonEditor(idx) {
      if (!lessonRepoUnlocked || !draftCurriculum) return;
      this._syncCurriculumDraftFromDom();
      const target = (draftCurriculum.lessons || [])[idx];
      if (!target) return;
      editingRepoLessonId = target.id || `cl_edit_${idx}`;
      draftRepoLesson = JSON.parse(JSON.stringify(applyLessonOverride(target)));
      draftRepoLesson.quiz = Array.isArray(draftRepoLesson.quiz) ? draftRepoLesson.quiz : [];
      draftRepoLesson.theory = Array.isArray(draftRepoLesson.theory) ? draftRepoLesson.theory : [];
      draftRepoLessonMeta = {
        curriculumDraftMode: true,
        curriculumLessonIndex: idx,
        source: "curriculum",
        sourceLabel: "Bài thuộc giáo trình",
        isBuiltIn: false,
        isEdited: false,
        ownerChildId: null,
        seqLabel: `Bài ${idx + 1}`
      };
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    moveCurriculumLesson(idx, dir) {
      this._syncCurriculumDraftFromDom();
      if (!draftCurriculum || !Array.isArray(draftCurriculum.lessons)) return;
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= draftCurriculum.lessons.length) return;
      const arr = draftCurriculum.lessons;
      const tmp = arr[idx];
      arr[idx] = arr[nextIdx];
      arr[nextIdx] = tmp;
      render();
    },
    removeCurriculumLesson(idx) {
      this._syncCurriculumDraftFromDom();
      if (!draftCurriculum || !Array.isArray(draftCurriculum.lessons)) return;
      draftCurriculum.lessons.splice(idx, 1);
      render();
    },
    toggleCurriculumLessonPicker() {
      this._syncCurriculumDraftFromDom();
      curriculumPickerOpen = !curriculumPickerOpen;
      curriculumPickerSelectedIds = [];
      render();
    },
    onCurriculumPickerSearch(val) {
      curriculumPickerSearch = String(val || "");
      const catalog = getMasterLessonCatalog();
      const listEl = document.getElementById("currPickerListContainer");
      if (listEl) listEl.innerHTML = renderCurriculumLessonPickerHtml(catalog);
    },
    setCurriculumPickerAgeFilter(filterId) {
      this._syncCurriculumDraftFromDom();
      curriculumPickerAgeFilter = filterId || "MATCH";
      render();
    },
    toggleCurriculumPickerLesson(lessonId) {
      if (curriculumPickerSelectedIds.includes(lessonId)) {
        curriculumPickerSelectedIds = curriculumPickerSelectedIds.filter((id) => id !== lessonId);
      } else {
        curriculumPickerSelectedIds = [...curriculumPickerSelectedIds, lessonId];
      }
      const cntEl = document.getElementById("currPickerSelectedCount");
      if (cntEl) cntEl.textContent = `Đã chọn: ${curriculumPickerSelectedIds.length}`;
      const btnEl = document.getElementById("currPickerConfirmBtn");
      if (btnEl) {
        btnEl.textContent = `➕ Thêm ${curriculumPickerSelectedIds.length > 0 ? `${curriculumPickerSelectedIds.length} ` : ""}bài đã chọn vào Bộ`;
      }
      const catalog = getMasterLessonCatalog();
      const listEl = document.getElementById("currPickerListContainer");
      if (listEl) listEl.innerHTML = renderCurriculumLessonPickerHtml(catalog);
    },
    addSelectedPickerLessonsToCurriculum() {
      if (!draftCurriculum) return;
      this._syncCurriculumDraftFromDom();
      if (!curriculumPickerSelectedIds.length) {
        return showToast("⚠️ Hãy tick chọn ít nhất 1 bài trong Kho!");
      }
      const catalog = getMasterLessonCatalog();
      const now = Date.now();
      let added = 0;
      draftCurriculum.lessons = Array.isArray(draftCurriculum.lessons) ? draftCurriculum.lessons : [];
      curriculumPickerSelectedIds.forEach((lid, i) => {
        const entry = catalog.find((it) => it.id === lid);
        if (!entry || !entry.lesson) return;
        const clone = JSON.parse(JSON.stringify(entry.lesson));
        const nextNum = draftCurriculum.lessons.length + 1;
        clone.id = `cl_${now}_${i}_${Math.random().toString(36).slice(2, 6)}`;
        clone.sourceLessonId = entry.id;
        clone.isCurriculumLesson = true;
        clone.dayLabel = `Bài ${nextNum}`;
        draftCurriculum.lessons.push(clone);
        added += 1;
      });
      curriculumPickerSelectedIds = [];
      curriculumPickerOpen = false;
      showToast(`✅ Đã thêm ${added} bài từ Kho vào bộ giáo trình!`);
      render();
    },
    autoSuggestCurriculumLessons(requestedCount) {
      if (!draftCurriculum) return;
      this._syncCurriculumDraftFromDom();
      const targetCount = Math.max(1, Math.min(28, Number(requestedCount) || aiCurriculumCount || 7));
      const catalog = getMasterLessonCatalog();
      const allLessons = catalog.map((it) => it.lesson);
      let ranked = allLessons;

      const firstTargetId = (draftCurriculum.targetChildIds || [])[0];
      const targetChild = draftCurriculum.applyScope !== "age_group" && firstTargetId ? getChildByIdEnriched(firstTargetId) : null;
      if (targetChild && targetChild.screenAllowed) {
        ranked = Advisor.sortAndFilterLessons(targetChild, allLessons);
      } else {
        const minA = Number(draftCurriculum.minAge || 6);
        const maxA = Number(draftCurriculum.maxAge || 12);
        const ageMatched = allLessons.filter((l) => Number(l.minAge || 6) <= maxA && Number(l.maxAge || 18) >= minA);
        ranked = ageMatched.length ? ageMatched : allLessons;
      }

      const existingKeys = new Set(
        (draftCurriculum.lessons || []).map((l) => l.topicKey || Advisor.normalizeTopicKey(l.title))
      );
      const existingSrc = new Set((draftCurriculum.lessons || []).map((l) => l.sourceLessonId || l.id));
      const picks = ranked
        .filter((l) => !existingSrc.has(l.id) && !existingKeys.has(l.topicKey || Advisor.normalizeTopicKey(l.title)))
        .slice(0, targetCount);

      if (!picks.length) {
        return showToast("ℹ️ Các bài phù hợp nhất đã có sẵn trong bộ giáo trình này!");
      }

      const now = Date.now();
      draftCurriculum.lessons = Array.isArray(draftCurriculum.lessons) ? draftCurriculum.lessons : [];
      const useWeekLabel = targetCount >= 7 || draftCurriculum.lessons.length + picks.length >= 7;
      picks.forEach((orig, i) => {
        const clone = JSON.parse(JSON.stringify(orig));
        const nextNum = draftCurriculum.lessons.length + 1;
        const weekNum = Math.ceil(nextNum / 7);
        clone.id = `cl_${now}_${i}_${Math.random().toString(36).slice(2, 6)}`;
        clone.sourceLessonId = orig.id;
        clone.isCurriculumLesson = true;
        clone.week = weekNum;
        clone.dayLabel = useWeekLabel ? `Tuần ${weekNum} • Bài ${nextNum}` : `Bài ${nextNum}`;
        draftCurriculum.lessons.push(clone);
      });
      if (picks.length < targetCount) {
        showToast(`⚡ Đã thêm ${picks.length}/${targetCount} bài phù hợp từ Kho (đã chọn hết bài phù hợp tuổi — có thể soạn thêm hoặc dùng AI cho đủ ${targetCount} bài)!`);
      } else {
        showToast(`⚡ Đã gợi ý & thêm ${picks.length} bài phù hợp nhất vào bộ giáo trình!`);
      }
      render();
    },
    setAiCurriculumCount(val) {
      this._syncCurriculumDraftFromDom();
      const allowed = CURRICULUM_COUNT_PRESETS.map((p) => p.count);
      const num = Number(val) || 7;
      aiCurriculumCount = allowed.includes(num) ? num : Math.max(1, Math.min(28, num));
      render();
    },
    cancelAiCurriculumGeneration() {
      if (!aiBusyCurriculum) return;
      aiCurriculumCancelRequested = true;
      render();
    },
    async generateCurriculumWithAI() {
      if (!lessonRepoUnlocked || !draftCurriculum || aiBusyCurriculum) return;
      this._syncCurriculumDraftFromDom();
      if (!state.geminiApiKey) {
        showToast("🔑 Hãy dán Gemini API Key trong ⚙️ Cài Đặt → 🤖 Kết nối AI trước nhé!");
        this.goToAiSettings();
        return;
      }

      const selectedChildren = (draftCurriculum.targetChildIds || [])
        .map((cid) => getChildByIdEnriched(cid))
        .filter(Boolean);
      let targetContext = "";
      let minAge = Number(draftCurriculum.minAge || 6);
      let maxAge = Number(draftCurriculum.maxAge || 12);

      if (draftCurriculum.applyScope !== "age_group" && selectedChildren.length) {
        targetContext = selectedChildren
          .map((ch) => Advisor.buildProfileContextForAI(ch, getPState(ch.id)))
          .join("\n---\n");
        const ages = selectedChildren.map((ch) => Number(ch.age || 8));
        minAge = Math.max(3, Math.floor(Math.min(...ages)) - 1);
        maxAge = Math.min(18, Math.ceil(Math.max(...ages)) + 1);
      } else {
        targetContext = `Nhóm độ tuổi mục tiêu: ${minAge} – ${maxAge} tuổi.`;
      }

      const sourceNotice = draftCurriculum.sourceNoticeId
        ? (state.profileChangeNotices || []).find((n) => n && n.id === draftCurriculum.sourceNoticeId)
        : null;
      const recentChangesText =
        sourceNotice && Array.isArray(sourceNotice.changes) && sourceNotice.changes.length
          ? sourceNotice.changes.map((c) => `- ${c.label}: ${c.from} → ${c.to}`).join("\n")
          : "";

      const totalRequested = Math.max(1, Math.min(28, Number(aiCurriculumCount) || 7));
      const batchSizes = [];
      let rem = totalRequested;
      while (rem > 0) {
        const chunk = Math.min(7, rem);
        batchSizes.push(chunk);
        rem -= chunk;
      }
      const weekStageHints = [
        "Nền tảng nhận thức bản thân, gọi tên cảm xúc & thói quen đặt câu hỏi tò mò",
        "Kỹ năng giao tiếp, lắng nghe chủ động, đồng cảm & ứng xử hài hòa với bạn bè/gia đình",
        "Tư duy phản biện đa chiều, bản lĩnh trước áp lực nhóm & xử lý tình huống khó",
        "Nhân cách, ranh giới lành mạnh, trách nhiệm xã hội & tổng kết ứng dụng đời thực"
      ];

      aiBusyCurriculum = true;
      aiCurriculumCancelRequested = false;
      let totalAdded = 0;
      const totalBatches = batchSizes.length;
      const useWeekLabel = totalRequested >= 7 || ((draftCurriculum.lessons || []).length + totalRequested >= 7);

      try {
        for (let bIdx = 0; bIdx < totalBatches; bIdx++) {
          if (aiCurriculumCancelRequested || !draftCurriculum) break;
          const batchSize = batchSizes[bIdx];
          const weekNum = Math.floor((draftCurriculum.lessons || []).length / 7) + 1;
          aiCurriculumProgressText =
            totalBatches > 1
              ? `Đang soạn Tuần ${bIdx + 1}/${totalBatches} (đã xong ${totalAdded}/${totalRequested} bài)...`
              : `Đang soạn ${batchSize} bài bằng AI...`;
          render();

          const existingTitles = Array.from(
            new Set([
              ...(draftCurriculum.lessons || []).map((l) => l.title),
              ...getMasterLessonCatalog().map((it) => it.lesson.title)
            ])
          ).slice(0, 70);

          const res = await Advisor.generateCurriculumPackWithAI(
            state.geminiApiKey,
            targetContext,
            {
              lessonCount: batchSize,
              curriculumTitle: draftCurriculum.title || "Bộ giáo trình kỹ năng mềm mới",
              focusNote: aiCurriculumFocus || draftCurriculum.description || "",
              recentChangesText,
              weekNumber: bIdx + 1,
              totalWeeks: totalBatches,
              stageHint: weekStageHints[bIdx % weekStageHints.length],
              minAge,
              maxAge
            },
            existingTitles,
            state.geminiModel
          );
          if (!res.lessons || !res.lessons.length) {
            throw new Error(`AI không trả về danh sách bài học hợp lệ ở đợt ${bIdx + 1}.`);
          }
          if (!draftCurriculum) break;
          draftCurriculum.lessons = Array.isArray(draftCurriculum.lessons) ? draftCurriculum.lessons : [];
          res.lessons.forEach((l) => {
            const nextNum = draftCurriculum.lessons.length + 1;
            const w = Math.ceil(nextNum / 7);
            l.week = w;
            l.dayLabel = useWeekLabel ? `Tuần ${w} • Bài ${nextNum}` : `Bài ${nextNum}`;
            draftCurriculum.lessons.push(l);
            totalAdded += 1;
          });
          if (!draftCurriculum.description && res.description) {
            draftCurriculum.description = res.description;
          }
          render();
        }

        if (aiCurriculumCancelRequested) {
          showToast(`⏹️ Đã dừng — giữ lại ${totalAdded} bài AI vừa soạn vào bộ giáo trình!`);
        } else {
          showToast(`✨ AI đã soạn xong ${totalAdded} bài vào bộ giáo trình!`);
        }
      } catch (err) {
        if (totalAdded > 0) {
          showToast(`⚠️ Đã soạn được ${totalAdded}/${totalRequested} bài trước khi gặp lỗi: ${err.message}`);
        } else {
          showToast("❌ Lỗi AI soạn bộ giáo trình: " + err.message);
        }
      } finally {
        aiBusyCurriculum = false;
        aiCurriculumProgressText = "";
        aiCurriculumCancelRequested = false;
        render();
      }
    },
    saveCurriculumEditor() {
      if (!lessonRepoUnlocked || !draftCurriculum) return;
      this._syncCurriculumDraftFromDom();

      const title = String(draftCurriculum.title || "").trim();
      if (!title) return showToast("⚠️ Vui lòng nhập tên bộ giáo trình!");

      const applyScope = draftCurriculum.applyScope === "age_group" ? "age_group" : "children";
      const targetChildIds = Array.isArray(draftCurriculum.targetChildIds)
        ? Array.from(new Set(draftCurriculum.targetChildIds))
        : [];
      if (applyScope === "children" && targetChildIds.length === 0) {
        return showToast("⚠️ Vui lòng chọn ít nhất 1 bé để gắn bộ giáo trình (hoặc đổi sang 'Theo khoảng tuổi')!");
      }

      const lessons = Array.isArray(draftCurriculum.lessons) ? draftCurriculum.lessons : [];
      if (lessons.length === 0) {
        return showToast("⚠️ Vui lòng thêm ít nhất 1 bài học vào bộ giáo trình trước khi lưu!");
      }

      let minAge = Number(draftCurriculum.minAge || 6);
      let maxAge = Number(draftCurriculum.maxAge || 12);
      if (minAge > maxAge) {
        const tmp = minAge;
        minAge = maxAge;
        maxAge = tmp;
      }

      const now = Date.now();
      const savedObj = {
        id: editingCurriculumId === "NEW" ? draftCurriculum.id || "curr_" + now : editingCurriculumId,
        title,
        description: String(draftCurriculum.description || "").trim(),
        applyScope,
        targetChildIds: applyScope === "children" ? targetChildIds : [],
        minAge,
        maxAge,
        deliveryMode: draftCurriculum.deliveryMode === "replace" ? "replace" : "prepend",
        isActive: draftCurriculum.isActive !== false,
        isBuiltInCurriculum: Boolean(draftCurriculum.isBuiltInCurriculum),
        sourceNoticeId: draftCurriculum.sourceNoticeId || null,
        lessons: lessons.map((l, idx) => ({
          ...l,
          order: idx + 1,
          isCurriculumLesson: true,
          dayLabel: String(l.dayLabel || "").trim() || `Bài ${idx + 1}`
        })),
        createdAt: draftCurriculum.createdAt || now,
        updatedAt: now,
        createdDateLabel: draftCurriculum.createdDateLabel || getTodayStr()
      };

      // Đồng bộ lại lessonOverrides nếu bài thuộc bộ giáo trình vừa được chỉnh trực tiếp trong Trình sửa bộ giáo trình
      if (state.lessonOverrides) {
        savedObj.lessons.forEach((l) => {
          if (l && l.id && state.lessonOverrides[l.id] && !state.lessonOverrides[l.id]._reset) {
            state.lessonOverrides[l.id] = { _reset: true, _editedAt: now };
          }
        });
      }

      state.customCurriculums = Array.isArray(state.customCurriculums) ? state.customCurriculums : [];
      const existingIdx = state.customCurriculums.findIndex((c) => c && c.id === savedObj.id);
      if (existingIdx >= 0) {
        state.customCurriculums[existingIdx] = savedObj;
      } else {
        state.customCurriculums.unshift(savedObj);
      }

      // Đánh dấu đã xử lý cho thông báo gốc và các thông báo chưa đọc của các bé vừa được tạo giáo trình
      const targetSet = new Set(savedObj.targetChildIds || []);
      (state.profileChangeNotices || []).forEach((n) => {
        if (!n) return;
        const isSource = savedObj.sourceNoticeId && n.id === savedObj.sourceNoticeId;
        const isUnreadForTarget = n.status !== "handled" && applyScope === "children" && targetSet.has(n.childId);
        if (isSource || isUnreadForTarget) {
          n.status = "handled";
          n.handledAction = "curriculum_created";
          n.handledAt = now;
          n.updatedAt = now;
          n.curriculumId = savedObj.id;
        }
      });

      // Đồng bộ currentLessonId cho các bé áp dụng bộ giáo trình đang bật
      if (savedObj.isActive) {
        (state.profiles || []).forEach((pr) => {
          const enriched = Advisor.enrichProfile(pr);
          const matched = getMatchingCustomCurriculums(enriched).some((c) => c.id === savedObj.id);
          if (!matched) return;
          const pState = getPState(pr.id);
          const avail = getAvailableLessons(enriched, pState);
          if (!avail.length) return;
          const firstUnfinishedInCurr = savedObj.lessons.find((l) => !pState.completedLessons.includes(l.id));
          if (!avail.some((l) => l.id === pState.currentLessonId)) {
            pState.currentLessonId = (firstUnfinishedInCurr && firstUnfinishedInCurr.id) || avail[0].id;
            pState.currentStep = 0;
          } else if (existingIdx < 0 && firstUnfinishedInCurr) {
            pState.currentLessonId = firstUnfinishedInCurr.id;
            pState.currentStep = 0;
          }
        });
      }

      editingCurriculumId = null;
      draftCurriculum = null;
      curriculumPickerOpen = false;
      curriculumPickerSelectedIds = [];
      lessonRepoSubTab = "curriculums";
      saveState({ syncCloud: true });
      showToast(`🎉 Đã lưu bộ giáo trình "${savedObj.title}" (${savedObj.lessons.length} bài)!`);
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    toggleCurriculumActive(currId) {
      if (!lessonRepoUnlocked) return;
      const found = (state.customCurriculums || []).find((c) => c && c.id === currId);
      if (!found) return;
      found.isActive = found.isActive === false;
      found.updatedAt = Date.now();
      saveState({ syncCloud: true });
      showToast(found.isActive ? `▶️ Đã bật áp dụng "${found.title}"!` : `⏸️ Đã tạm tắt "${found.title}".`);
      render();
    },
    duplicateCurriculum(currId) {
      if (!lessonRepoUnlocked) return;
      const found = (state.customCurriculums || []).find((c) => c && c.id === currId);
      if (!found) return;
      const now = Date.now();
      const copy = JSON.parse(JSON.stringify(found));
      copy.id = "curr_" + now;
      copy.title = `${found.title} (Bản sao)`;
      copy.sourceNoticeId = null;
      copy.createdAt = now;
      copy.updatedAt = now;
      copy.createdDateLabel = getTodayStr();
      copy.lessons = (copy.lessons || []).map((l, idx) => ({
        ...l,
        id: `cl_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`
      }));
      editingCurriculumId = "NEW";
      draftCurriculum = copy;
      curriculumPickerOpen = false;
      curriculumPickerSelectedIds = [];
      showToast("📋 Đã nhân bản — bạn có thể chỉnh sửa và gắn cho bé khác!");
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    deleteCustomCurriculum(currId) {
      if (!lessonRepoUnlocked) return;
      const target = (state.customCurriculums || []).find((c) => c && c.id === currId);
      if (!target) return;
      openConfirmModal({
        icon: "🗑️",
        title: "Xóa bộ giáo trình này?",
        message: `Bộ giáo trình "${target.title}" sẽ bị xóa. Các bé đang dùng bộ này sẽ tự động quay về lộ trình phù hợp tiếp theo (điểm và bài đã hoàn thành vẫn được giữ nguyên).`,
        confirmText: "🗑️ Xóa giáo trình",
        confirmBtnClass: "btn-danger",
        onConfirm: () => {
          const removedLessonIds = new Set((target.lessons || []).map((l) => l.id));
          state.customCurriculums = (state.customCurriculums || []).filter((c) => c && c.id !== currId);
          (state.profileChangeNotices || []).forEach((n) => {
            if (n && n.curriculumId === currId) {
              n.curriculumId = null;
              n.updatedAt = Date.now();
            }
          });
          Object.keys(state.byProfile || {}).forEach((cid) => {
            const ps = state.byProfile[cid];
            if (ps && removedLessonIds.has(ps.currentLessonId)) {
              ps.currentLessonId = null;
              ps.currentStep = 0;
            }
          });
          state.deletedIds = state.deletedIds || { parents: [], profiles: [], lessons: [], curriculums: [], notices: [] };
          state.deletedIds.curriculums = Array.from(new Set([...(state.deletedIds.curriculums || []), currId]));
          if (editingCurriculumId === currId) {
            editingCurriculumId = null;
            draftCurriculum = null;
            curriculumPickerOpen = false;
            curriculumPickerSelectedIds = [];
          }
          saveState({ syncCloud: true });
          showToast(`🗑️ Đã xóa bộ giáo trình "${target.title}".`);
          render();
        }
      });
    },
    onLessonRepoSearch(val) {
      lessonRepoSearch = String(val || "");
      const catalog = getMasterLessonCatalog();
      const filtered = filterMasterCatalog(catalog, lessonRepoSearch, lessonRepoAgeFilter);
      const listEl = document.getElementById("lessonRepoListContainer");
      if (listEl) listEl.innerHTML = renderLessonRepoListHtml(catalog);
      const countEl = document.getElementById("lessonRepoCountBadge");
      if (countEl) countEl.innerHTML = `Hiển thị <strong>${filtered.length}</strong> / ${catalog.length} bài học`;
      const clearBtn = document.getElementById("lessonRepoSearchClearBtn");
      if (clearBtn) clearBtn.classList.toggle("hidden", !lessonRepoSearch);
    },
    clearLessonRepoSearch() {
      lessonRepoSearch = "";
      const inp = document.getElementById("lessonRepoSearchInput");
      if (inp) {
        inp.value = "";
        inp.focus();
      }
      this.onLessonRepoSearch("");
    },
    setLessonRepoAgeFilter(filterId) {
      lessonRepoAgeFilter = filterId || "ALL";
      render();
    },
    _syncRepoEditorDraftFromDom() {
      if (!draftRepoLesson) return;
      const g = (id) => document.getElementById(id);
      if (g("repoEdTitle")) draftRepoLesson.title = g("repoEdTitle").value;
      if (g("repoEdPillar")) draftRepoLesson.pillar = g("repoEdPillar").value;
      if (g("repoEdColor")) draftRepoLesson.pillarColor = g("repoEdColor").value;
      if (g("repoEdMinAge")) draftRepoLesson.minAge = Number(g("repoEdMinAge").value);
      if (g("repoEdMaxAge")) draftRepoLesson.maxAge = Number(g("repoEdMaxAge").value);
      if (g("repoEdDayLabel")) draftRepoLesson.dayLabel = g("repoEdDayLabel").value;
      if (g("repoEdImage")) draftRepoLesson.image = g("repoEdImage").value;
      if (g("repoEdImageCaption")) draftRepoLesson.imageCaption = g("repoEdImageCaption").value;
      if (g("repoEdHook")) draftRepoLesson.hook = g("repoEdHook").value;
      if (g("repoEdTheory")) {
        draftRepoLesson.theory = g("repoEdTheory")
          .value.split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
      }
      if (g("repoEdStory")) draftRepoLesson.visualStory = g("repoEdStory").value;
      if (g("repoEdOpenQ")) draftRepoLesson.openQuestion = g("repoEdOpenQ").value;
      if (g("repoEdRubric")) draftRepoLesson.parentRubric = g("repoEdRubric").value;
      if (g("repoEdMission")) draftRepoLesson.realLifeMission = g("repoEdMission").value;

      if (Array.isArray(draftRepoLesson.quiz)) {
        draftRepoLesson.quiz = draftRepoLesson.quiz.map((q, qIdx) => {
          const nextQ = { ...q };
          if (g(`repoQText_${qIdx}`)) nextQ.q = g(`repoQText_${qIdx}`).value;
          if (g(`repoQCat_${qIdx}`)) nextQ.category = g(`repoQCat_${qIdx}`).value;
          if (g(`repoQPts_${qIdx}`)) nextQ.points = Math.max(5, Number(g(`repoQPts_${qIdx}`).value) || 15);
          nextQ.options = (q.options || []).map((opt, oIdx) => ({
            text: g(`repoQOptText_${qIdx}_${oIdx}`) ? g(`repoQOptText_${qIdx}_${oIdx}`).value : opt.text,
            best: g(`repoQOptBest_${qIdx}_${oIdx}`) ? Boolean(g(`repoQOptBest_${qIdx}_${oIdx}`).checked) : Boolean(opt.best),
            feedback: g(`repoQOptFb_${qIdx}_${oIdx}`) ? g(`repoQOptFb_${qIdx}_${oIdx}`).value : opt.feedback
          }));
          return nextQ;
        });
      }
    },
    openLessonRepoEditor(lessonId) {
      if (!lessonRepoUnlocked) return;
      const catalog = getMasterLessonCatalog();
      const entry = catalog.find((it) => it.id === lessonId);
      if (!entry) return showToast("Không tìm thấy bài học trong kho!");
      editingRepoLessonId = entry.id;
      draftRepoLesson = JSON.parse(JSON.stringify(entry.lesson));
      draftRepoLesson.quiz = Array.isArray(draftRepoLesson.quiz) ? draftRepoLesson.quiz : [];
      draftRepoLesson.theory = Array.isArray(draftRepoLesson.theory) ? draftRepoLesson.theory : [];
      draftRepoLessonMeta = {
        source: entry.source,
        sourceLabel: entry.sourceLabel,
        isBuiltIn: entry.isBuiltIn,
        isEdited: entry.isEdited,
        ownerChildId: entry.ownerChildId || null,
        seqLabel: entry.seqLabel
      };
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    startCreateRepoLesson() {
      if (!lessonRepoUnlocked) return;
      const defaultAge = LESSON_REPO_AGE_GROUPS.find((g) => g.id === lessonRepoAgeFilter);
      editingRepoLessonId = "NEW";
      draftRepoLesson = {
        id: "repo_" + Date.now(),
        minAge: defaultAge ? defaultAge.min : 6,
        maxAge: defaultAge ? Math.max(defaultAge.max, 12) : 12,
        tags: ["curiosity", "empathy"],
        dayLabel: "Bài tự soạn",
        pillar: "Kỹ năng mềm",
        pillarColor: "blue",
        title: "",
        durationWeekday: 15,
        durationWeekend: 25,
        image: LESSON_IMAGE_OPTIONS[0].path,
        imageCaption: "Quan sát tình huống và suy nghĩ từ nhiều góc nhìn.",
        hook: "",
        theory: [""],
        visualStory: "",
        quiz: [
          {
            category: "curiosity",
            points: 15,
            q: "",
            options: [
              { text: "", best: true, feedback: "" },
              { text: "", best: false, feedback: "" }
            ]
          }
        ],
        openQuestion: "",
        parentRubric: "Đánh giá 1–5 sao theo chiều sâu suy nghĩ của con.",
        realLifeMission: ""
      };
      draftRepoLessonMeta = {
        source: "shared",
        sourceLabel: "Bài tự tạo",
        isBuiltIn: false,
        isEdited: false,
        ownerChildId: null,
        seqLabel: "Mới"
      };
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    cancelLessonRepoEditor() {
      editingRepoLessonId = null;
      draftRepoLesson = null;
      draftRepoLessonMeta = null;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    addRepoQuizQuestion() {
      this._syncRepoEditorDraftFromDom();
      if (!draftRepoLesson) return;
      draftRepoLesson.quiz = Array.isArray(draftRepoLesson.quiz) ? draftRepoLesson.quiz : [];
      draftRepoLesson.quiz.push({
        category: "curiosity",
        points: 15,
        q: "",
        options: [
          { text: "", best: true, feedback: "" },
          { text: "", best: false, feedback: "" }
        ]
      });
      render();
    },
    removeRepoQuizQuestion(qIdx) {
      this._syncRepoEditorDraftFromDom();
      if (!draftRepoLesson || !Array.isArray(draftRepoLesson.quiz)) return;
      draftRepoLesson.quiz.splice(qIdx, 1);
      render();
    },
    addRepoQuizOption(qIdx) {
      this._syncRepoEditorDraftFromDom();
      if (!draftRepoLesson || !draftRepoLesson.quiz || !draftRepoLesson.quiz[qIdx]) return;
      draftRepoLesson.quiz[qIdx].options.push({ text: "", best: false, feedback: "" });
      render();
    },
    removeRepoQuizOption(qIdx, oIdx) {
      this._syncRepoEditorDraftFromDom();
      if (!draftRepoLesson || !draftRepoLesson.quiz || !draftRepoLesson.quiz[qIdx]) return;
      if (draftRepoLesson.quiz[qIdx].options.length <= 2) return;
      draftRepoLesson.quiz[qIdx].options.splice(oIdx, 1);
      render();
    },
    saveLessonRepoEditor() {
      if (!lessonRepoUnlocked || !draftRepoLesson) return;
      this._syncRepoEditorDraftFromDom();

      const title = String(draftRepoLesson.title || "").trim();
      if (!title) return showToast("⚠️ Vui lòng nhập tên bài học trước khi lưu!");

      let minAge = Number(draftRepoLesson.minAge || 6);
      let maxAge = Number(draftRepoLesson.maxAge || 12);
      if (minAge > maxAge) {
        const tmp = minAge;
        minAge = maxAge;
        maxAge = tmp;
      }

      const cleanedQuiz = (draftRepoLesson.quiz || [])
        .map((q) => {
          const qText = String(q.q || "").trim();
          const opts = (q.options || [])
            .map((o) => ({
              text: String(o.text || "").trim(),
              best: Boolean(o.best),
              feedback: String(o.feedback || "").trim() || "Cảm ơn con đã chia sẻ góc nhìn của mình!"
            }))
            .filter((o) => o.text);
          if (!qText || opts.length < 2) return null;
          if (!opts.some((o) => o.best)) opts[0].best = true;
          return {
            category: q.category || "curiosity",
            points: Math.max(5, Number(q.points) || 15),
            q: qText,
            options: opts
          };
        })
        .filter(Boolean);

      const openQ = String(draftRepoLesson.openQuestion || "").trim();
      const updatedFields = {
        title,
        pillar: String(draftRepoLesson.pillar || "Kỹ năng mềm").trim(),
        pillarColor: draftRepoLesson.pillarColor || "blue",
        minAge,
        maxAge,
        dayLabel: String(draftRepoLesson.dayLabel || "").trim() || "Bài học",
        image: draftRepoLesson.image || LESSON_IMAGE_OPTIONS[0].path,
        imageCaption: String(draftRepoLesson.imageCaption || "").trim(),
        hook: String(draftRepoLesson.hook || "").trim(),
        theory: Array.isArray(draftRepoLesson.theory) ? draftRepoLesson.theory.filter(Boolean) : [],
        visualStory: String(draftRepoLesson.visualStory || "").trim(),
        quiz: cleanedQuiz,
        openQuestion: openQ || null,
        hasOpenQuestion: Boolean(openQ),
        parentRubric: String(draftRepoLesson.parentRubric || "").trim() || null,
        realLifeMission: String(draftRepoLesson.realLifeMission || "").trim()
      };

      const now = Date.now();
      const meta = draftRepoLessonMeta || {};

      if (meta.curriculumDraftMode && draftCurriculum) {
        draftCurriculum.lessons = Array.isArray(draftCurriculum.lessons) ? draftCurriculum.lessons : [];
        const lessonObj = {
          id:
            editingRepoLessonId === "NEW"
              ? draftRepoLesson.id || `cl_${now}_${Math.random().toString(36).slice(2, 6)}`
              : editingRepoLessonId,
          topicKey: Advisor.normalizeTopicKey(title) || `curr-bai-${now}`,
          tags: Array.isArray(draftRepoLesson.tags) && draftRepoLesson.tags.length ? draftRepoLesson.tags : ["curiosity", "empathy", "ethics"],
          durationWeekday: Number(draftRepoLesson.durationWeekday || 15),
          durationWeekend: Number(draftRepoLesson.durationWeekend || 25),
          isCurriculumLesson: true,
          sourceLessonId: draftRepoLesson.sourceLessonId || null,
          isAiGenerated: Boolean(draftRepoLesson.isAiGenerated),
          updatedAt: now,
          ...updatedFields
        };
        if (meta.curriculumLessonIndex >= 0 && meta.curriculumLessonIndex < draftCurriculum.lessons.length) {
          draftCurriculum.lessons[meta.curriculumLessonIndex] = lessonObj;
          showToast(`✅ Đã cập nhật bài "${title}" trong bộ giáo trình!`);
        } else {
          draftCurriculum.lessons.push(lessonObj);
          showToast(`✅ Đã thêm bài "${title}" vào bộ giáo trình!`);
        }
        editingRepoLessonId = null;
        draftRepoLesson = null;
        draftRepoLessonMeta = null;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (editingRepoLessonId === "NEW") {
        const newLesson = {
          id: "repo_" + now,
          topicKey: Advisor.normalizeTopicKey(title) || ("bai-" + now),
          tags: ["curiosity", "empathy", "ethics"],
          durationWeekday: 15,
          durationWeekend: 25,
          isCustomAdded: false,
          isSharedBank: true,
          isManualRepo: true,
          createdAt: getTodayStr(),
          updatedAt: now,
          ...updatedFields
        };
        state.sharedLessonBank = state.sharedLessonBank || [];
        state.sharedLessonBank.push(newLesson);
        showToast(`✅ Đã thêm bài "${title}" vào Kho dữ liệu!`);
      } else if (meta.source === "shared") {
        const idx = (state.sharedLessonBank || []).findIndex((l) => l.id === editingRepoLessonId);
        if (idx >= 0) {
          state.sharedLessonBank[idx] = {
            ...state.sharedLessonBank[idx],
            ...updatedFields,
            updatedAt: now
          };
        }
        if (state.lessonOverrides && state.lessonOverrides[editingRepoLessonId]) {
          state.lessonOverrides[editingRepoLessonId] = { _reset: true, _editedAt: now };
        }
        showToast(`✅ Đã lưu chỉnh sửa bài "${title}"!`);
      } else if (meta.source === "child_ai" && meta.ownerChildId && state.byProfile[meta.ownerChildId]) {
        const arr = state.byProfile[meta.ownerChildId].aiLessons || [];
        const idx = arr.findIndex((l) => l.id === editingRepoLessonId);
        if (idx >= 0) {
          arr[idx] = { ...arr[idx], ...updatedFields, updatedAt: now };
        }
        showToast(`✅ Đã lưu chỉnh sửa bài "${title}"!`);
      } else {
        state.lessonOverrides = state.lessonOverrides || {};
        state.lessonOverrides[editingRepoLessonId] = {
          ...updatedFields,
          _editedAt: now
        };
        showToast(`✅ Đã lưu chỉnh sửa bài "${title}"!`);
      }

      editingRepoLessonId = null;
      draftRepoLesson = null;
      draftRepoLessonMeta = null;
      saveState({ syncCloud: true });
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    resetRepoLessonToDefault(lessonId) {
      if (!lessonRepoUnlocked) return;
      openConfirmModal({
        icon: "🔄",
        title: "Khôi phục nội dung gốc?",
        message: "Toàn bộ chỉnh sửa của bạn cho bài học này sẽ được đưa về nội dung mặc định ban đầu.",
        confirmText: "Khôi phục gốc",
        confirmBtnClass: "btn-amber",
        onConfirm: () => {
          state.lessonOverrides = state.lessonOverrides || {};
          state.lessonOverrides[lessonId] = { _reset: true, _editedAt: Date.now() };
          if (editingRepoLessonId === lessonId) {
            editingRepoLessonId = null;
            draftRepoLesson = null;
            draftRepoLessonMeta = null;
          }
          saveState({ syncCloud: true });
          showToast("🔄 Đã khôi phục bài học về nội dung mặc định!");
          render();
        }
      });
    },
    deleteCustomRepoLesson(lessonId) {
      if (!lessonRepoUnlocked) return;
      openConfirmModal({
        icon: "🗑️",
        title: "Xóa bài học khỏi Kho?",
        message: "Bài học tự tạo/AI này sẽ bị xóa khỏi Kho dữ liệu bài học.",
        confirmText: "Xóa bài học",
        confirmBtnClass: "btn-danger",
        onConfirm: () => {
          state.sharedLessonBank = (state.sharedLessonBank || []).filter((l) => l.id !== lessonId);
          (state.profiles || []).forEach((pr) => {
            const ps = state.byProfile && state.byProfile[pr.id];
            if (ps && Array.isArray(ps.aiLessons)) {
              ps.aiLessons = ps.aiLessons.filter((l) => l.id !== lessonId);
            }
          });
          state.deletedIds = state.deletedIds || { parents: [], profiles: [], lessons: [] };
          state.deletedIds.lessons = Array.from(new Set([...(state.deletedIds.lessons || []), lessonId]));
          if (editingRepoLessonId === lessonId) {
            editingRepoLessonId = null;
            draftRepoLesson = null;
            draftRepoLessonMeta = null;
          }
          saveState({ syncCloud: true });
          showToast("🗑️ Đã xóa bài học khỏi Kho!");
          render();
        }
      });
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
            lessonOverrides: parsed.lessonOverrides && typeof parsed.lessonOverrides === "object" ? parsed.lessonOverrides : {},
            customCurriculums: Array.isArray(parsed.customCurriculums) ? parsed.customCurriculums : [],
            profileChangeNotices: Array.isArray(parsed.profileChangeNotices) ? parsed.profileChangeNotices : [],
            adminProfileSnapshots:
              parsed.adminProfileSnapshots && typeof parsed.adminProfileSnapshots === "object"
                ? parsed.adminProfileSnapshots
                : state.adminProfileSnapshots,
            deletedIds: {
              parents: Array.isArray(parsed.deletedIds && parsed.deletedIds.parents) ? parsed.deletedIds.parents : [],
              profiles: Array.isArray(parsed.deletedIds && parsed.deletedIds.profiles) ? parsed.deletedIds.profiles : [],
              lessons: Array.isArray(parsed.deletedIds && parsed.deletedIds.lessons) ? parsed.deletedIds.lessons : [],
              curriculums: Array.isArray(parsed.deletedIds && parsed.deletedIds.curriculums) ? parsed.deletedIds.curriculums : [],
              notices: Array.isArray(parsed.deletedIds && parsed.deletedIds.notices) ? parsed.deletedIds.notices : []
            },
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
          ensureBuiltInCurriculums(state);
          reconcileAdminProfileSnapshots({ emitNotices: true });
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

  window.addEventListener("dblclick", function (e) {
    if (e.target && e.target.closest && e.target.closest(".pin-keypad")) {
      e.preventDefault();
    }
  }, { passive: false });

  window.addEventListener("keydown", function (e) {
    if (pendingConfirmModal && e.key === "Escape") {
      closeConfirmModal();
      return;
    }
    if (childReplyModalMode && e.key === "Escape") {
      window.App.closeChildReplyModal();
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

  if (state.adminProfileSnapshots === null) {
    reconcileAdminProfileSnapshots({ emitNotices: false });
    saveState();
  }

  render();

  if (isCloudSyncReady()) {
    performCloudSync({ pushAfterMerge: Boolean(state.cloudSync.pendingPush), silent: true });
  }
})();
