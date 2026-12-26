/**
 * CloudSync — Đồng bộ tự động 2 chiều qua Firebase Realtime Database (REST API thuần)
 * - Không cần SDK nặng, chạy mượt trên GitHub Pages, iOS, Android, MacBook.
 * - Tuyệt đối KHÔNG gửi Gemini API Key lên server.
 * - Hỗ trợ ghép dữ liệu thông minh (smart merge) khi nhiều thiết bị dùng đồng thời.
 */
window.CloudSync = {
  normalizeFirebaseUrl(rawUrl) {
    let url = String(rawUrl || "").trim();
    if (!url) return "";
    if (!/^https?:\/\//i.test(url)) {
      url = "https://" + url;
    }
    url = url.replace(/\/+$/, "");
    // Bỏ hậu tố .json nếu người dùng lỡ dán kèm
    url = url.replace(/\.json$/i, "");
    return url;
  },

  validateFirebaseUrl(rawUrl) {
    const url = this.normalizeFirebaseUrl(rawUrl);
    if (!url) return { ok: false, error: "Vui lòng nhập đường dẫn Firebase Realtime Database!" };
    try {
      const u = new URL(url);
      if (u.protocol !== "https:" && u.hostname !== "localhost" && u.hostname !== "127.0.0.1") {
        return { ok: false, error: "Đường dẫn server cần bắt đầu bằng https://" };
      }
      return { ok: true, url };
    } catch (e) {
      return { ok: false, error: "Đường dẫn Firebase không hợp lệ (VD: https://ten-du-an-default-rtdb.asia-southeast1.firebasedatabase.app)" };
    }
  },

  normalizeFamilyCode(rawCode) {
    const clean = String(rawCode || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toUpperCase()
      .replace(/[^A-Z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
    return clean;
  },

  buildEndpoint(cfg) {
    const base = this.normalizeFirebaseUrl(cfg.firebaseUrl);
    const fam = this.normalizeFamilyCode(cfg.familyCode);
    if (!base || !fam) return "";
    const authQ = cfg.authToken ? `?auth=${encodeURIComponent(cfg.authToken.trim())}` : "";
    return `${base}/families/${encodeURIComponent(fam)}.json${authQ}`;
  },

  /**
   * Đóng gói dữ liệu sạch để đẩy lên server (tuyệt đối loại bỏ geminiApiKey và trạng thái giao diện cục bộ)
   */
  buildCloudPayload(state, deviceId) {
    const safeByProfile = {};
    const byP = state.byProfile || {};
    Object.keys(byP).forEach((cid) => {
      safeByProfile[cid] = JSON.parse(JSON.stringify(byP[cid]));
    });

    return {
      schemaVersion: 1,
      updatedAt: Date.now(),
      updatedByDevice: deviceId || "unknown",
      parents: JSON.parse(JSON.stringify(state.parents || [])),
      profiles: JSON.parse(JSON.stringify(state.profiles || [])),
      byProfile: safeByProfile,
      sharedLessonBank: JSON.parse(JSON.stringify(state.sharedLessonBank || [])),
      deletedIds: JSON.parse(JSON.stringify(state.deletedIds || { parents: [], profiles: [] }))
    };
  },

  /**
   * Kiểm tra kết nối tới Firebase Realtime Database
   */
  async testConnection(cfg) {
    const check = this.validateFirebaseUrl(cfg.firebaseUrl);
    if (!check.ok) return { ok: false, message: check.error };
    const fam = this.normalizeFamilyCode(cfg.familyCode);
    if (!fam) return { ok: false, message: "Vui lòng nhập Mã Gia Đình (VD: GIADINH-DUNG)!" };

    const endpoint = this.buildEndpoint({ ...cfg, firebaseUrl: check.url, familyCode: fam });
    try {
      const res = await fetch(endpoint, { method: "GET" });
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        if (res.status === 401 || res.status === 403) {
          return {
            ok: false,
            message: "Firebase từ chối quyền truy cập (401/403). Hãy kiểm tra mục Rules trong Firebase Realtime Database đã mở đọc/ghi cho nhánh families chưa."
          };
        }
        return { ok: false, message: `Lỗi server HTTP ${res.status}: ${txt.slice(0, 120)}` };
      }
      const existing = await res.json();
      return {
        ok: true,
        hasRemoteData: Boolean(existing && typeof existing === "object" && Array.isArray(existing.profiles)),
        message: existing
          ? `✅ Kết nối thành công! Đã tìm thấy dữ liệu của gia đình "${fam}" trên server.`
          : `✅ Kết nối thành công! Phòng gia đình "${fam}" đã sẵn sàng để đẩy dữ liệu lên.`
      };
    } catch (err) {
      return {
        ok: false,
        message: "Không kết nối được tới Firebase (kiểm tra lại đường dẫn URL hoặc kết nối mạng): " + (err && err.message ? err.message : "Network error")
      };
    }
  },

  /**
   * Tải dữ liệu từ Firebase
   */
  async pull(cfg) {
    const endpoint = this.buildEndpoint(cfg);
    if (!endpoint) return { ok: false, error: "Chưa cấu hình URL Firebase hoặc Mã Gia Đình." };
    try {
      const res = await fetch(endpoint, { method: "GET", cache: "no-store" });
      if (!res.ok) {
        return { ok: false, status: res.status, error: `HTTP ${res.status}` };
      }
      const data = await res.json();
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: (err && err.message) || "Mất kết nối mạng" };
    }
  },

  /**
   * Đẩy dữ liệu lên Firebase (PUT toàn bộ node của gia đình)
   */
  async push(cfg, state, deviceId) {
    const endpoint = this.buildEndpoint(cfg);
    if (!endpoint) return { ok: false, error: "Chưa cấu hình URL Firebase hoặc Mã Gia Đình." };
    const payload = this.buildCloudPayload(state, deviceId);
    try {
      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        return { ok: false, status: res.status, error: `HTTP ${res.status} ${txt.slice(0, 80)}` };
      }
      return { ok: true, updatedAt: payload.updatedAt };
    } catch (err) {
      return { ok: false, error: (err && err.message) || "Mất kết nối mạng" };
    }
  },

  /**
   * Ghép thông minh 1 hồ sơ tiến trình bé (byProfile[childId]) giữa local và cloud
   * - Giữ trọn tiến trình mới hơn, không làm mất bài đã học, câu hỏi mở, phản biện hay nhật ký bài học.
   */
  mergeChildProgress(localP, cloudP, ensureShapeFn) {
    if (!localP && !cloudP) return ensureShapeFn({});
    if (!localP) return ensureShapeFn(JSON.parse(JSON.stringify(cloudP)));
    if (!cloudP) return ensureShapeFn(JSON.parse(JSON.stringify(localP)));

    const lTime = Number(localP.updatedAt || 0);
    const cTime = Number(cloudP.updatedAt || 0);
    // Khi bằng nhau hoặc cloud mới hơn thì ưu tiên cloud làm khung chính
    const primary = cTime >= lTime ? cloudP : localP;
    const secondary = cTime >= lTime ? localP : cloudP;

    const merged = ensureShapeFn(JSON.parse(JSON.stringify(primary)));

    // Nếu primary không phải vừa bị reset về 0 mới hơn hẳn, ghép thêm các log & danh sách độc lập
    const wasExplicitReset = Boolean(primary.lastResetAt && Number(primary.lastResetAt) > Number(secondary.updatedAt || 0));
    if (!wasExplicitReset) {
      // Ghép completedLessons (unique)
      const compSet = new Set([...(secondary.completedLessons || []), ...(primary.completedLessons || [])]);
      merged.completedLessons = Array.from(compSet);

      // Ghép lessonLogs (unique theo id/lessonId+completedAt)
      const logMap = new Map();
      [...(secondary.lessonLogs || []), ...(primary.lessonLogs || [])].forEach((lg) => {
        if (!lg) return;
        const k = lg.id || `${lg.lessonId}_${lg.completedAt}`;
        logMap.set(k, lg);
      });
      merged.lessonLogs = Array.from(logMap.values())
        .sort((a, b) => Number(b.completedAtTs || 0) - Number(a.completedAtTs || 0))
        .slice(0, 120);

      // Ghép aiLessons (unique theo id/topicKey)
      const aiMap = new Map();
      [...(secondary.aiLessons || []), ...(primary.aiLessons || [])].forEach((l) => {
        if (l && l.id) aiMap.set(l.id, l);
      });
      merged.aiLessons = Array.from(aiMap.values());

      // Ghép openAnswers & parentRatings & customOpenQuestions (ưu tiên primary nếu trùng)
      merged.openAnswers = { ...(secondary.openAnswers || {}), ...(primary.openAnswers || {}) };
      merged.parentRatings = { ...(secondary.parentRatings || {}), ...(primary.parentRatings || {}) };
      merged.customOpenQuestions = { ...(secondary.customOpenQuestions || {}), ...(primary.customOpenQuestions || {}) };

      // Ghép quizRebuttals (ưu tiên bản đã được phụ huynh duyệt hoặc bản mới hơn)
      const rebKeys = new Set([
        ...Object.keys(secondary.quizRebuttals || {}),
        ...Object.keys(primary.quizRebuttals || {})
      ]);
      const mergedReb = {};
      rebKeys.forEach((k) => {
        const pR = (primary.quizRebuttals || {})[k];
        const sR = (secondary.quizRebuttals || {})[k];
        if (pR && !sR) mergedReb[k] = pR;
        else if (sR && !pR) mergedReb[k] = sR;
        else if (pR && sR) {
          const pResolved = pR.parentDecision === "approved" || pR.parentDecision === "rejected";
          const sResolved = sR.parentDecision === "approved" || sR.parentDecision === "rejected";
          if (sResolved && !pResolved) mergedReb[k] = sR;
          else mergedReb[k] = pR;
        }
      });
      merged.quizRebuttals = mergedReb;
    }

    merged.updatedAt = Math.max(lTime, cTime);
    return merged;
  },

  /**
   * Ghép toàn bộ state từ cloud vào localState (bảo toàn 100% geminiApiKey & cloudSync cục bộ)
   */
  mergeCloudIntoLocal(localState, cloudData, ensureShapeFn) {
    if (!cloudData || typeof cloudData !== "object") return localState;

    const deletedParents = new Set([
      ...((localState.deletedIds && localState.deletedIds.parents) || []),
      ...((cloudData.deletedIds && cloudData.deletedIds.parents) || [])
    ]);
    const deletedProfiles = new Set([
      ...((localState.deletedIds && localState.deletedIds.profiles) || []),
      ...((cloudData.deletedIds && cloudData.deletedIds.profiles) || [])
    ]);

    const cUpdated = Number(cloudData.updatedAt || 0);
    const lUpdated = Number(localState.updatedAt || 0);
    const cloudIsNewer = cUpdated >= lUpdated;

    // 1. Merge parents
    const parentMap = new Map();
    const firstParents = cloudIsNewer ? (localState.parents || []) : (cloudData.parents || []);
    const secondParents = cloudIsNewer ? (cloudData.parents || []) : (localState.parents || []);
    [...firstParents, ...secondParents].forEach((pa) => {
      if (!pa || !pa.id || deletedParents.has(pa.id)) return;
      parentMap.set(pa.id, JSON.parse(JSON.stringify(pa)));
    });
    const mergedParents = Array.from(parentMap.values());
    if (mergedParents.length === 0 && Array.isArray(localState.parents) && localState.parents.length) {
      mergedParents.push(JSON.parse(JSON.stringify(localState.parents[0])));
    }

    // 2. Merge profiles
    const profileMap = new Map();
    const firstProfiles = cloudIsNewer ? (localState.profiles || []) : (cloudData.profiles || []);
    const secondProfiles = cloudIsNewer ? (cloudData.profiles || []) : (localState.profiles || []);
    [...firstProfiles, ...secondProfiles].forEach((pr) => {
      if (!pr || !pr.id || deletedProfiles.has(pr.id)) return;
      const existing = profileMap.get(pr.id);
      if (!existing) {
        profileMap.set(pr.id, JSON.parse(JSON.stringify(pr)));
      } else {
        const eT = Number(existing.updatedAt || 0);
        const nT = Number(pr.updatedAt || 0);
        profileMap.set(pr.id, JSON.parse(JSON.stringify(nT >= eT ? pr : existing)));
      }
    });
    const mergedProfiles = Array.from(profileMap.values());

    // 3. Merge byProfile
    const mergedByProfile = {};
    mergedProfiles.forEach((pr) => {
      const lp = (localState.byProfile || {})[pr.id];
      const cp = (cloudData.byProfile || {})[pr.id];
      mergedByProfile[pr.id] = this.mergeChildProgress(lp, cp, ensureShapeFn);
    });

    // 4. Merge sharedLessonBank
    const bankMap = new Map();
    [...(localState.sharedLessonBank || []), ...(cloudData.sharedLessonBank || [])].forEach((l) => {
      if (!l) return;
      const k = l.topicKey || l.id;
      if (k) bankMap.set(k, JSON.parse(JSON.stringify(l)));
    });

    const nextActiveParentId = mergedParents.some((p) => p.id === localState.activeParentId)
      ? localState.activeParentId
      : mergedParents[0].id;

    return {
      ...localState,
      updatedAt: Math.max(lUpdated, cUpdated),
      activeParentId: nextActiveParentId,
      parents: mergedParents,
      profiles: mergedProfiles,
      byProfile: mergedByProfile,
      sharedLessonBank: Array.from(bankMap.values()),
      deletedIds: {
        parents: Array.from(deletedParents),
        profiles: Array.from(deletedProfiles)
      }
    };
  },

  /**
   * Tạo link kết nối nhanh để gửi sang điện thoại của bé / máy khác (1 chạm tự cấu hình Server)
   */
  buildQuickConnectUrl(cfg) {
    const check = this.validateFirebaseUrl(cfg.firebaseUrl);
    const fam = this.normalizeFamilyCode(cfg.familyCode);
    if (!check.ok || !fam) return "";
    const basePage = `${window.location.origin}${window.location.pathname}`;
    const params = new URLSearchParams();
    params.set("fb", check.url);
    params.set("fam", fam);
    if (cfg.authToken && cfg.authToken.trim()) {
      params.set("tok", cfg.authToken.trim());
    }
    return `${basePage}?${params.toString()}`;
  },

  /**
   * Đọc tham số ?fb=...&fam=... trên thanh địa chỉ nếu người dùng mở Link kết nối nhanh
   */
  readQuickConnectFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const fb = params.get("fb");
      const fam = params.get("fam");
      const tok = params.get("tok") || "";
      if (!fb || !fam) return null;
      const check = this.validateFirebaseUrl(fb);
      const normFam = this.normalizeFamilyCode(fam);
      if (!check.ok || !normFam) return null;
      // Làm sạch thanh địa chỉ để khỏi lộ tham số khi tải lại
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
      }
      return { firebaseUrl: check.url, familyCode: normFam, authToken: tok };
    } catch (e) {
      return null;
    }
  }
};
