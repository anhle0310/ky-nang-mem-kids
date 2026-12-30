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
      schemaVersion: 2,
      updatedAt: Date.now(),
      updatedByDevice: deviceId || "unknown",
      parents: JSON.parse(JSON.stringify(state.parents || [])),
      profiles: JSON.parse(JSON.stringify(state.profiles || [])),
      byProfile: safeByProfile,
      sharedLessonBank: JSON.parse(JSON.stringify(state.sharedLessonBank || [])),
      lessonOverrides: JSON.parse(JSON.stringify(state.lessonOverrides || {})),
      customCurriculums: JSON.parse(JSON.stringify(state.customCurriculums || [])),
      profileChangeNotices: JSON.parse(JSON.stringify(state.profileChangeNotices || [])),
      adminProfileSnapshots: JSON.parse(JSON.stringify(state.adminProfileSnapshots || {})),
      deletedIds: JSON.parse(
        JSON.stringify(
          state.deletedIds || { parents: [], profiles: [], lessons: [], curriculums: [], notices: [] }
        )
      )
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

    // Ghép dấu mốc reset riêng từng bài học (lessonResetAt) và dấu mốc hoạt động từng bài (lessonActivityAt)
    const mergedResetAt = {};
    const resetKeys = new Set([
      ...Object.keys((secondary && secondary.lessonResetAt) || {}),
      ...Object.keys((primary && primary.lessonResetAt) || {})
    ]);
    resetKeys.forEach((lid) => {
      const pT = Number((primary && primary.lessonResetAt && primary.lessonResetAt[lid]) || 0);
      const sT = Number((secondary && secondary.lessonResetAt && secondary.lessonResetAt[lid]) || 0);
      const maxT = Math.max(pT, sT);
      if (maxT > 0) mergedResetAt[lid] = maxT;
    });
    merged.lessonResetAt = mergedResetAt;

    const mergedActivityAt = {};
    const actKeys = new Set([
      ...Object.keys((secondary && secondary.lessonActivityAt) || {}),
      ...Object.keys((primary && primary.lessonActivityAt) || {})
    ]);
    actKeys.forEach((lid) => {
      const pT = Number((primary && primary.lessonActivityAt && primary.lessonActivityAt[lid]) || 0);
      const sT = Number((secondary && secondary.lessonActivityAt && secondary.lessonActivityAt[lid]) || 0);
      const maxT = Math.max(pT, sT);
      if (maxT > 0) mergedActivityAt[lid] = maxT;
    });
    merged.lessonActivityAt = mergedActivityAt;

    const maxResetAll = Math.max(Number((primary && primary.lastResetAt) || 0), Number((secondary && secondary.lastResetAt) || 0));
    merged.lastResetAt = maxResetAll;

    const getSourceActivityTs = (src, lid, itemTs) => {
      const explicitAct = Number((src && src.lessonActivityAt && src.lessonActivityAt[lid]) || 0);
      const ownTs = Number(itemTs || 0);
      return Math.max(explicitAct, ownTs);
    };
    const isStaleAfterLessonReset = (src, lid, itemTs) => {
      const lessonResetTs = Number((mergedResetAt && mergedResetAt[lid]) || 0);
      const effectiveResetTs = Math.max(lessonResetTs, maxResetAll);
      if (!effectiveResetTs) return false;
      const actTs = getSourceActivityTs(src, lid, itemTs);
      // Nếu bản ghi cũ không có dấu thời gian riêng của bài (actTs === 0) hoặc cũ hơn thời điểm reset -> coi là dữ liệu cũ cần xóa
      return effectiveResetTs > actTs;
    };
    const getRebLessonId = (key, rebObj) => {
      if (rebObj && rebObj.lessonId) return rebObj.lessonId;
      const m = /^(.+)_q\d+$/.exec(String(key || ""));
      return m ? m[1] : "";
    };

    // Nếu primary không phải vừa bị reset về 0 mới hơn hẳn, ghép thêm các log & danh sách độc lập
    const wasExplicitReset = Boolean(primary.lastResetAt && Number(primary.lastResetAt) > Number(secondary.updatedAt || 0));
    if (!wasExplicitReset) {
      // Ghép completedLessons (bỏ qua các bài đã bị reset mới hơn)
      const compSet = new Set();
      (secondary.completedLessons || []).forEach((lid) => {
        if (!isStaleAfterLessonReset(secondary, lid, 0)) compSet.add(lid);
      });
      (primary.completedLessons || []).forEach((lid) => {
        if (!isStaleAfterLessonReset(primary, lid, 0)) compSet.add(lid);
      });
      merged.completedLessons = Array.from(compSet);

      // Ghép lessonLogs (unique theo id/lessonId+completedAt, bỏ qua log cũ của bài đã bị reset)
      const logMap = new Map();
      (secondary.lessonLogs || []).forEach((lg) => {
        if (!lg) return;
        if (lg.lessonId && isStaleAfterLessonReset(secondary, lg.lessonId, lg.completedAtTs)) return;
        const k = lg.id || `${lg.lessonId}_${lg.completedAt}`;
        logMap.set(k, lg);
      });
      (primary.lessonLogs || []).forEach((lg) => {
        if (!lg) return;
        if (lg.lessonId && isStaleAfterLessonReset(primary, lg.lessonId, lg.completedAtTs)) return;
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

      // Ghép openAnswers & parentRatings (không hồi sinh bài đã bị reset) & customOpenQuestions
      const mergedOpen = {};
      Object.entries(secondary.openAnswers || {}).forEach(([lid, val]) => {
        if (!isStaleAfterLessonReset(secondary, lid, 0)) mergedOpen[lid] = val;
      });
      Object.entries(primary.openAnswers || {}).forEach(([lid, val]) => {
        if (!isStaleAfterLessonReset(primary, lid, 0)) mergedOpen[lid] = val;
      });
      merged.openAnswers = mergedOpen;

      const mergedRatings = {};
      Object.entries(secondary.parentRatings || {}).forEach(([lid, val]) => {
        if (!isStaleAfterLessonReset(secondary, lid, 0)) mergedRatings[lid] = val;
      });
      Object.entries(primary.parentRatings || {}).forEach(([lid, val]) => {
        if (!isStaleAfterLessonReset(primary, lid, 0)) mergedRatings[lid] = val;
      });
      merged.parentRatings = mergedRatings;

      merged.customOpenQuestions = { ...(secondary.customOpenQuestions || {}), ...(primary.customOpenQuestions || {}) };

      // Ghép quizRebuttals (không hồi sinh phản hồi của bài đã bị reset; ưu tiên bản phụ huynh duyệt mới nhất & giữ trạng thái bé đã đọc)
      const rebKeys = new Set([
        ...Object.keys(secondary.quizRebuttals || {}),
        ...Object.keys(primary.quizRebuttals || {})
      ]);
      const mergedReb = {};
      rebKeys.forEach((k) => {
        const rawP = (primary.quizRebuttals || {})[k];
        const rawS = (secondary.quizRebuttals || {})[k];
        const lidP = rawP ? getRebLessonId(k, rawP) : "";
        const lidS = rawS ? getRebLessonId(k, rawS) : "";
        const pTs = rawP ? Math.max(Number(rawP.updatedAt || 0), Number(rawP.parentRepliedAt || 0)) : 0;
        const sTs = rawS ? Math.max(Number(rawS.updatedAt || 0), Number(rawS.parentRepliedAt || 0)) : 0;
        const pR = rawP && (!lidP || !isStaleAfterLessonReset(primary, lidP, pTs)) ? rawP : null;
        const sR = rawS && (!lidS || !isStaleAfterLessonReset(secondary, lidS, sTs)) ? rawS : null;

        if (pR && !sR) mergedReb[k] = pR;
        else if (sR && !pR) mergedReb[k] = sR;
        else if (pR && sR) {
          const pResolved = pR.parentDecision === "approved" || pR.parentDecision === "rejected";
          const sResolved = sR.parentDecision === "approved" || sR.parentDecision === "rejected";
          if (sResolved && !pResolved) {
            mergedReb[k] = sR;
          } else if (pResolved && !sResolved) {
            mergedReb[k] = pR;
          } else if (pResolved && sResolved) {
            const pTime = Number(pR.parentRepliedAt || 0);
            const sTime = Number(sR.parentRepliedAt || 0);
            const chosen = sTime > pTime ? { ...sR } : { ...pR };
            if (pTime === sTime && (pR.childSeenReply || sR.childSeenReply)) {
              chosen.childSeenReply = true;
            }
            mergedReb[k] = chosen;
          } else {
            mergedReb[k] = sTs > pTs ? sR : pR;
          }
        }
      });
      merged.quizRebuttals = mergedReb;

      // Dọn quizSubmitted/quizAnswers/lessonEarned/lessonActivityAt trên primary nếu bài đó vừa bị reset mới hơn ở thiết bị kia
      const affectedIds = new Set([
        ...Object.keys(mergedResetAt),
        ...Object.keys(merged.quizSubmitted || {}),
        ...Object.keys(merged.lessonEarned || {})
      ]);
      affectedIds.forEach((lid) => {
        if (isStaleAfterLessonReset(primary, lid, 0)) {
          delete merged.quizSubmitted[lid];
          delete merged.lessonEarned[lid];
          delete merged.lessonActivityAt[lid];
          Object.keys(merged.quizAnswers || {}).forEach((k) => {
            if (k.startsWith(`${lid}_q`)) delete merged.quizAnswers[k];
          });
          if (merged.lastCompletedLessonId === lid) {
            merged.lastCompletedDate = null;
            merged.lastCompletedLessonId = null;
          }
        }
      });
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
    const deletedLessons = new Set([
      ...((localState.deletedIds && localState.deletedIds.lessons) || []),
      ...((cloudData.deletedIds && cloudData.deletedIds.lessons) || [])
    ]);
    const deletedCurriculums = new Set([
      ...((localState.deletedIds && localState.deletedIds.curriculums) || []),
      ...((cloudData.deletedIds && cloudData.deletedIds.curriculums) || [])
    ]);
    const deletedNotices = new Set([
      ...((localState.deletedIds && localState.deletedIds.notices) || []),
      ...((cloudData.deletedIds && cloudData.deletedIds.notices) || [])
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

    // 4. Merge sharedLessonBank (ưu tiên bản có updatedAt mới hơn)
    const bankMap = new Map();
    const firstBank = cloudIsNewer ? (localState.sharedLessonBank || []) : (cloudData.sharedLessonBank || []);
    const secondBank = cloudIsNewer ? (cloudData.sharedLessonBank || []) : (localState.sharedLessonBank || []);
    [...firstBank, ...secondBank].forEach((l) => {
      if (!l) return;
      if (l.id && deletedLessons.has(l.id)) return;
      const k = l.id || l.topicKey;
      if (!k) return;
      const existing = bankMap.get(k);
      if (!existing) {
        bankMap.set(k, JSON.parse(JSON.stringify(l)));
      } else {
        const eT = Number(existing.updatedAt || 0);
        const nT = Number(l.updatedAt || 0);
        bankMap.set(k, JSON.parse(JSON.stringify(nT >= eT ? l : existing)));
      }
    });

    // 5. Merge lessonOverrides (bản chỉnh sửa nội dung bài học trong Kho dữ liệu, ưu tiên bản mới hơn)
    const localOv = localState.lessonOverrides || {};
    const cloudOv = cloudData.lessonOverrides || {};
    const mergedOverrides = {};
    const ovKeys = new Set([...Object.keys(localOv), ...Object.keys(cloudOv)]);
    ovKeys.forEach((k) => {
      const lO = localOv[k];
      const cO = cloudOv[k];
      if (lO && !cO) {
        mergedOverrides[k] = JSON.parse(JSON.stringify(lO));
      } else if (cO && !lO) {
        mergedOverrides[k] = JSON.parse(JSON.stringify(cO));
      } else if (lO && cO) {
        const lT = Number(lO._editedAt || 0);
        const cT = Number(cO._editedAt || 0);
        mergedOverrides[k] = JSON.parse(JSON.stringify(cT >= lT ? cO : lO));
      }
    });

    // 6. Merge customCurriculums (ưu tiên bản có updatedAt mới hơn)
    const currMap = new Map();
    const firstCurrs = cloudIsNewer ? (localState.customCurriculums || []) : (cloudData.customCurriculums || []);
    const secondCurrs = cloudIsNewer ? (cloudData.customCurriculums || []) : (localState.customCurriculums || []);
    [...firstCurrs, ...secondCurrs].forEach((cu) => {
      if (!cu || !cu.id || deletedCurriculums.has(cu.id)) return;
      const existing = currMap.get(cu.id);
      if (!existing) {
        currMap.set(cu.id, JSON.parse(JSON.stringify(cu)));
      } else {
        const eT = Number(existing.updatedAt || existing.createdAt || 0);
        const nT = Number(cu.updatedAt || cu.createdAt || 0);
        currMap.set(cu.id, JSON.parse(JSON.stringify(nT >= eT ? cu : existing)));
      }
    });
    const mergedCurriculums = Array.from(currMap.values()).sort(
      (a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0)
    );

    // 7. Merge profileChangeNotices (ưu tiên bản cập nhật trạng thái mới hơn / đã xử lý)
    const noticeMap = new Map();
    const firstNotices = cloudIsNewer ? (localState.profileChangeNotices || []) : (cloudData.profileChangeNotices || []);
    const secondNotices = cloudIsNewer ? (cloudData.profileChangeNotices || []) : (localState.profileChangeNotices || []);
    [...firstNotices, ...secondNotices].forEach((nt) => {
      if (!nt || !nt.id || deletedNotices.has(nt.id)) return;
      const existing = noticeMap.get(nt.id);
      if (!existing) {
        noticeMap.set(nt.id, JSON.parse(JSON.stringify(nt)));
      } else {
        const eT = Number(existing.updatedAt || existing.handledAt || existing.createdAt || 0);
        const nT = Number(nt.updatedAt || nt.handledAt || nt.createdAt || 0);
        if (nT > eT) {
          noticeMap.set(nt.id, JSON.parse(JSON.stringify(nt)));
        } else if (nT === eT && nt.status === "handled" && existing.status !== "handled") {
          noticeMap.set(nt.id, JSON.parse(JSON.stringify(nt)));
        }
      }
    });
    const mergedNotices = Array.from(noticeMap.values())
      .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
      .slice(0, 120);

    // 8. Merge adminProfileSnapshots (giữ snapshot mới nhất cho mỗi bé)
    const localSnaps = localState.adminProfileSnapshots || {};
    const cloudSnaps = cloudData.adminProfileSnapshots || {};
    const mergedSnapshots = {};
    const snapKeys = new Set([...Object.keys(localSnaps), ...Object.keys(cloudSnaps)]);
    snapKeys.forEach((cid) => {
      if (deletedProfiles.has(cid)) return;
      const lS = localSnaps[cid];
      const cS = cloudSnaps[cid];
      if (lS && !cS) mergedSnapshots[cid] = JSON.parse(JSON.stringify(lS));
      else if (cS && !lS) mergedSnapshots[cid] = JSON.parse(JSON.stringify(cS));
      else if (lS && cS) {
        const lT = Number(lS.updatedAt || 0);
        const cT = Number(cS.updatedAt || 0);
        mergedSnapshots[cid] = JSON.parse(JSON.stringify(cT >= lT ? cS : lS));
      }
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
      lessonOverrides: mergedOverrides,
      customCurriculums: mergedCurriculums,
      profileChangeNotices: mergedNotices,
      adminProfileSnapshots: mergedSnapshots,
      deletedIds: {
        parents: Array.from(deletedParents),
        profiles: Array.from(deletedProfiles),
        lessons: Array.from(deletedLessons),
        curriculums: Array.from(deletedCurriculums),
        notices: Array.from(deletedNotices)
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
