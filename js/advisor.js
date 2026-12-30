window.Advisor = {
  /**
   * Tính chính xác tuổi (năm & tháng) từ ngày tháng năm sinh (YYYY-MM-DD)
   */
  computeAgeInfo(dobStr) {
    if (!dobStr) {
      return { years: 8, months: 0, decimalYears: 8, displayAge: "8 tuổi" };
    }
    const dob = new Date(dobStr + "T00:00:00");
    if (isNaN(dob.getTime())) {
      return { years: 8, months: 0, decimalYears: 8, displayAge: "8 tuổi" };
    }
    const now = new Date();
    let totalMonths = (now.getFullYear() - dob.getFullYear()) * 12 + (now.getMonth() - dob.getMonth());
    if (now.getDate() < dob.getDate()) totalMonths -= 1;
    totalMonths = Math.max(0, totalMonths);
    const years = Math.floor(totalMonths / 12);
    const remMonths = totalMonths % 12;
    const decimalYears = Number((totalMonths / 12).toFixed(2));
    let displayAge = "";
    if (years < 2) {
      displayAge = totalMonths <= 0 ? "Mới sinh" : `${totalMonths} tháng`;
    } else {
      displayAge = `${years} tuổi`;
    }
    return { years, months: remMonths, totalMonths, decimalYears, displayAge };
  },

  /**
   * Lấy khung giai đoạn & khuyến nghị thời lượng khoa học theo độ tuổi
   */
  getAgeBand(decimalYears) {
    const bands = AppData.ageBands;
    for (let i = 0; i < bands.length; i++) {
      if (decimalYears >= bands[i].minAge && decimalYears <= bands[i].maxAge) {
        return bands[i];
      }
    }
    return decimalYears < 3 ? bands[0] : bands[bands.length - 1];
  },

  /**
   * Phân tích sở thích tự nhập ("Khác") để trích xuất từ khóa và gợi ý chủ đề phù hợp
   */
  analyzeCustomInterest(customText) {
    const raw = (customText || "").trim();
    if (!raw) {
      return { customItems: [], boostedTags: {}, insightNote: "" };
    }
    const customItems = raw
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const lower = raw.toLowerCase();
    const boostedTags = {};
    const matchedGroups = [];

    const rules = [
      {
        keywords: ["trinh thám", "conan", "phá án", "bí ẩn", "thám tử", "khoa học", "khủng long", "vũ trụ", "đố", "lego", "lắp ráp"],
        tags: ["curiosity", "fact_opinion"],
        note: "tư duy điều tra, đặt giả thuyết & phân biệt sự thật"
      },
      {
        keywords: ["lịch sử", "sách", "truyện", "đọc", "văn", "viết", "báo", "ngoại giao", "luật", "tranh luận"],
        tags: ["perspective", "debate", "ethics"],
        note: "đa góc nhìn, tranh biện & đạo đức xã hội"
      },
      {
        keywords: ["tiền", "kinh doanh", "bán", "mua", "tiết kiệm", "siêu thị", "tài chính"],
        tags: ["money", "boundaries"],
        note: "giá trị đồng tiền & tự chủ chi tiêu"
      },
      {
        keywords: ["bóng đá", "thể thao", "đội", "nhóm", "bạn", "game", "đá bóng", "bơi", "võ"],
        tags: ["peer_pressure", "social", "empathy"],
        note: "tâm lý đồng đội, bản lĩnh trước nhóm & lắng nghe"
      },
      {
        keywords: ["vẽ", "nhạc", "hát", "múa", "nấu ăn", "thủ công", "động vật", "thú cưng", "chó", "mèo", "cây"],
        tags: ["empathy", "visual_short", "ethics"],
        note: "sự đồng cảm, quan sát cảm xúc & lòng nhân ái"
      }
    ];

    rules.forEach((r) => {
      if (r.keywords.some((kw) => lower.includes(kw))) {
        r.tags.forEach((t) => {
          boostedTags[t] = (boostedTags[t] || 0) + 9;
        });
        matchedGroups.push(r.note);
      }
    });

    const insightNote = matchedGroups.length
      ? `Từ sở thích riêng (${customItems.join(", ")}), hệ thống ưu tiên bài rèn ${matchedGroups[0]}.`
      : `Đã ghi nhận sở thích riêng (${customItems.join(", ")}) để lồng ghép ví dụ khi trò chuyện cùng bé.`;

    return { customItems, boostedTags, insightNote };
  },

  /**
   * Chuẩn hóa chuỗi thành topicKey không dấu để chống trùng lặp trong Kho bài giảng
   */
  normalizeTopicKey(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "d")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64);
  },

  /**
   * Bổ sung thông tin tuổi, giới tính, sở thích riêng & thời lượng đề xuất cho hồ sơ bé
   */
  enrichProfile(rawProfile) {
    const ageInfo = this.computeAgeInfo(rawProfile.dob);
    const band = this.getAgeBand(ageInfo.decimalYears);

    const genderObj =
      (AppData.genderOptions || []).find((g) => g.id === rawProfile.gender) ||
      { id: "other", label: "🧒 Khác / Không nêu" };
    const tempObj = AppData.temperamentOptions.find((t) => t.id === rawProfile.temperament) || AppData.temperamentOptions[0];
    const styleObj = AppData.learningStyleOptions.find((s) => s.id === rawProfile.learningStyle) || AppData.learningStyleOptions[0];
    const conflictObj =
      (AppData.conflictStyleOptions || []).find((c) => c.id === rawProfile.conflictStyle) ||
      (AppData.conflictStyleOptions ? AppData.conflictStyleOptions[0] : null);
    const motivationObj =
      (AppData.motivationOptions || []).find((m) => m.id === rawProfile.motivation) ||
      (AppData.motivationOptions ? AppData.motivationOptions[0] : null);
    const familyRoleObj =
      (AppData.familyRoleOptions || []).find((f) => f.id === rawProfile.familyRole) ||
      (AppData.familyRoleOptions ? AppData.familyRoleOptions[0] : null);

    const presetLabels = (rawProfile.interests || [])
      .map((id) => {
        const found = AppData.interestCatalog.find((i) => i.id === id);
        return found ? found.label : "";
      })
      .filter(Boolean);
    const customInterestAnalysis = this.analyzeCustomInterest(rawProfile.customInterest);
    const customLabels = customInterestAnalysis.customItems.map((item) => `✨ ${item}`);
    const interestLabels = [...presetLabels, ...customLabels];

    const traitObjects = (rawProfile.traits || [])
      .map((id) => AppData.traitFocusCatalog.find((t) => t.id === id))
      .filter(Boolean);

    // Nếu bé có đặc tính "Dễ mất tập trung" thì giảm nhẹ thời lượng đề xuất
    const hasDistracted = (rawProfile.traits || []).includes("distracted");
    let weekdayTime = band.weekdayTime;
    let weekendTime = band.weekendTime;
    if (hasDistracted && band.screenAllowed && band.weekdayMin >= 10) {
      weekdayTime = `${Math.max(5, band.weekdayMin - 5)}–${Math.max(10, band.weekdayMax - 5)} phút (Chia ngắn)`;
      weekendTime = `${Math.max(10, band.weekendMin - 5)}–${Math.max(15, band.weekendMax - 5)} phút (Chia ngắn)`;
    }

    const coachingParts = [];
    if (tempObj) coachingParts.push(tempObj.advice);
    if (conflictObj) coachingParts.push(conflictObj.advice);
    if (motivationObj) coachingParts.push(motivationObj.advice);
    if (customInterestAnalysis.insightNote) {
      coachingParts.push(customInterestAnalysis.insightNote);
    } else if (interestLabels.length) {
      coachingParts.push(`Lồng ghép ví dụ gắn với sở thích: ${interestLabels.slice(0, 3).join(", ")}.`);
    }

    return {
      ...rawProfile,
      gender: genderObj.id,
      genderLabel: genderObj.label,
      conflictObj,
      motivationObj,
      familyRoleObj,
      ageInfo,
      age: ageInfo.years < 2 ? ageInfo.decimalYears : ageInfo.years,
      displayName: `${rawProfile.avatar || "🧒"} ${rawProfile.name} (${ageInfo.displayAge})`,
      band,
      stage: band.stage,
      screenAllowed: band.screenAllowed,
      weekdayTime,
      weekendTime,
      interestLabels,
      customInterestAnalysis,
      traitObjects,
      coachingSummary: coachingParts.join(" ")
    };
  },

  /**
   * Lọc & sắp xếp chương trình học tự động theo Độ tuổi + Đặc tính của bé
   */
  sortAndFilterLessons(enrichedProfile, rawLessons) {
    const age = enrichedProfile.age;
    if (!enrichedProfile.screenAllowed) return [];

    // 1. Lọc bài phù hợp độ tuổi (luôn giữ các bài phụ huynh tự thêm như Chuyên đề Tiền)
    let eligible = rawLessons.filter((l) => {
      if (l.isCustomAdded) return true;
      const minA = l.minAge !== undefined ? l.minAge : 6;
      const maxA = l.maxAge !== undefined ? l.maxAge : 18;
      return age >= minA && age <= maxA;
    });

    if (eligible.length === 0) {
      eligible = [...rawLessons];
    }

    // 2. Gom các tag cần ưu tiên từ đặc tính, khí chất & sở thích tự nhập của bé
    const boostedTags = {};
    (enrichedProfile.traitObjects || []).forEach((tr) => {
      (tr.boostTags || []).forEach((tag) => {
        boostedTags[tag] = (boostedTags[tag] || 0) + 10;
      });
    });

    const customBoosts = (enrichedProfile.customInterestAnalysis && enrichedProfile.customInterestAnalysis.boostedTags) || {};
    Object.keys(customBoosts).forEach((tag) => {
      boostedTags[tag] = (boostedTags[tag] || 0) + customBoosts[tag];
    });

    if (enrichedProfile.temperament === "introvert") {
      boostedTags["empathy"] = (boostedTags["empathy"] || 0) + 6;
      boostedTags["boundaries"] = (boostedTags["boundaries"] || 0) + 6;
    } else if (enrichedProfile.temperament === "extrovert") {
      boostedTags["fact_opinion"] = (boostedTags["fact_opinion"] || 0) + 6;
      boostedTags["perspective"] = (boostedTags["perspective"] || 0) + 6;
    }

    // 3. Chấm điểm ưu tiên để sắp xếp bài học phù hợp nhất lên trước
    const scored = eligible.map((lesson, idx) => {
      let score = 0;
      let matchReasons = [];

      // Ưu tiên bài đúng khung tuổi cao hơn cho bé lớn (11-18t) hoặc bài nền tảng cho bé nhỏ (3-7t)
      if (age >= 11 && (lesson.minAge || 0) >= 11) {
        score += 25;
        matchReasons.push(`Thiết kế riêng cho nhóm ${enrichedProfile.band.label}`);
      } else if (age <= 7 && (lesson.maxAge || 18) <= 7) {
        score += 25;
        matchReasons.push(`Khởi đầu nhẹ nhàng cho nhóm ${enrichedProfile.band.label}`);
      }

      // Cộng điểm khớp đặc tính
      (lesson.tags || []).forEach((tag) => {
        if (boostedTags[tag]) {
          score += boostedTags[tag];
        }
      });

      // Tìm lý do thân thiện hiển thị cho phụ huynh/bé
      const matchedTrait = (enrichedProfile.traitObjects || []).find((tr) =>
        (tr.boostTags || []).some((t) => (lesson.tags || []).includes(t))
      );
      if (matchedTrait) {
        matchReasons.push(`Ưu tiên cho đặc tính: ${matchedTrait.label}`);
      } else if (
        enrichedProfile.customInterestAnalysis &&
        enrichedProfile.customInterestAnalysis.customItems.length > 0 &&
        (lesson.tags || []).some((t) => customBoosts[t])
      ) {
        matchReasons.push(`Khớp sở thích riêng: ${enrichedProfile.customInterestAnalysis.customItems[0]}`);
      }

      // Giữ Chuyên đề Tiền ở ngay sau nhóm nền tảng đầu tiên hoặc theo thứ tự thêm
      if (lesson.isCustomAdded) {
        score -= 2;
        matchReasons.push("Chuyên đề Bố/Mẹ chọn thêm");
      }

      return {
        ...lesson,
        _priorityScore: score,
        _origIdx: idx,
        personalReason: matchReasons[0] || `Phù hợp độ tuổi ${enrichedProfile.band.label}`
      };
    });

    scored.sort((a, b) => {
      // Bài AI mới tạo riêng của tuần/ngày hôm nay ưu tiên hiện ở đầu nếu chưa hoàn thành
      if (a.isSharedBank && !b.isSharedBank) return -1;
      if (b.isSharedBank && !a.isSharedBank) return 1;

      // Giữ đúng mạch sư phạm Tuần 1 -> Tuần 2 -> Tuần 3 -> Tuần 4 -> Tuần 5 (Chuyên đề Biện chứng)
      const wA = a.week || 99;
      const wB = b.week || 99;
      if (wA !== wB) return wA - wB;

      // Giữ bài Tổng kết Tháng 1 (day30) ở cuối Tuần 4
      if (a.id === "day30" && b.id !== "day30") return 1;
      if (b.id === "day30" && a.id !== "day30") return -1;

      // Giữ đúng mạch 4 bước liên hoàn của Chuyên đề Tuần 5 (Nhận thức -> Tâm lý -> Đối đáp -> Đối thoại)
      if (wA === 5 && wB === 5) {
        return (a.order || a._origIdx) - (b.order || b._origIdx);
      }

      if (b._priorityScore !== a._priorityScore) return b._priorityScore - a._priorityScore;
      return (a.order || a._origIdx) - (b.order || b._origIdx);
    });

    // Đánh lại nhãn Ngày 1..30 rõ ràng kèm Tuần
    return scored.map((lesson, i) => ({
      ...lesson,
      dayLabel: lesson.isCustomAdded
        ? lesson.dayLabel
        : lesson.week
        ? `Tuần ${lesson.week} • Ngày ${i + 1}`
        : `Ngày ${i + 1}`
    }));
  },

  /**
   * Đánh giá chu kỳ 1-2 tuần (sau 7-14 ngày hoặc khi phụ huynh mở kiểm tra)
   */
  buildCheckinSummary(state, profile) {
    const completed = state.completedLessons.length;
    const totalQuiz = state.quizAttempts || 0;
    const bestQuiz = state.quizBestCount || 0;
    const accuracy = totalQuiz > 0 ? Math.round((bestQuiz / totalQuiz) * 100) : 0;

    const scores = state.scores;
    const pillars = [
      { key: "curiosity", name: "Thám tử & Phản biện", val: scores.curiosity },
      { key: "empathy", name: "Tâm lý & Thấu hiểu", val: scores.empathy },
      { key: "kindness", name: "Nhân ái & Đạo đức", val: scores.kindness }
    ].sort((a, b) => a.val - b.val);

    const weakest = pillars[0];
    const strongest = pillars[2];

    let paceAdvice = `Nhịp độ hiện tại (${profile.weekdayTime} ngày thường / ${profile.weekendTime} cuối tuần) phù hợp cho nhóm ${profile.band.label}.`;
    if (totalQuiz >= 3 && accuracy < 65) {
      paceAdvice = `Mức độ trùng với "ý hay gợi ý" là ${accuracy}% (<65%). Gợi ý: Trò chuyện thêm cùng con về xu hướng suy nghĩ của con qua ví dụ đời thực.`;
    } else if (totalQuiz >= 3 && accuracy >= 85) {
      paceAdvice = `Bé chọn trùng các "ý hay gợi ý" tới ${accuracy}%! Có thể mở rộng thêm chủ đề đa chiều như Đồng tiền hoặc Tranh biện nhẹ để kích thích thêm góc nhìn mới.`;
    }

    return {
      completed,
      accuracy,
      weakest,
      strongest,
      paceAdvice,
      isDue: state.daysElapsed >= 7 && !state.checkinDismissedForCycle
    };
  },

  /**
   * Phân tích xem chủ đề phụ huynh đề xuất có nên đưa vào thời điểm hiện tại hay để sau
   */
  evaluateTopic(rawInput, profile, state) {
    const text = (rawInput || "").trim().toLowerCase();
    const age = profile.age;

    if (age < 3) {
      return {
        topicTitle: rawInput || "Chủ đề mới",
        badge: "CHẾ ĐỘ KHÔNG MÀN HÌNH (0–2 TUỔI)",
        summary: `Với ${profile.name} (${profile.ageInfo.displayAge}), mọi khái niệm trừu tượng trên app đều chưa phù hợp. Bố mẹ chỉ giữ lại ý tưởng này cho năm bé 5–6 tuổi, hiện tại chỉ tương tác trực tiếp bằng giọng nói và đồ vật thật.`,
        now: [],
        caution: [],
        later: ["Toàn bộ nội dung lý thuyết trên điện thoại nên hoãn đến khi bé tròn 5–6 tuổi."],
        canInjectMoney: false
      };
    }

    if (
      text.includes("tiền") ||
      text.includes("tài chính") ||
      text.includes("mua") ||
      text.includes("tiêu") ||
      text.includes("tiết kiệm") ||
      text.includes("quản lý")
    ) {
      if (age <= 7) {
        return {
          topicTitle: `Giáo dục Đồng tiền cho bé ${profile.ageInfo.displayAge}`,
          badge: "NÊN ĐƯA VÀO MỘT PHẦN NHỎ (LÀM QUEN)",
          summary: `Ở tuổi ${profile.ageInfo.displayAge}, bé chưa cần học quản lý ngân sách phức tạp hay nguy cơ tài chính vĩ mô, nhưng rất nên bắt đầu qua trò chơi phân loại Cần vs Muốn.`,
          now: [
            "Phân biệt đồ 'Cần thiết' và đồ 'Mong muốn' khi đi siêu thị.",
            "Hiểu tiền có được từ công sức làm việc của bố mẹ, không tự nhiên sinh ra."
          ],
          caution: [
            "Nhắc nhẹ không đòi hỏi bốc đồng và giữ gìn đồ chơi vì tốn tiền mua."
          ],
          later: [
            "Để sau (8–10 tuổi): Quy tắc 3 hũ (Tiêu – Tiết kiệm – Chia sẻ), nguy cơ mua chuộc tình bạn.",
            "Để sau (12–16 tuổi): Lừa đảo tài chính, vay mượn, đầu tư và lãi suất."
          ],
          canInjectMoney: !state.moneySeriesAdded
        };
      }

      return {
        topicTitle: `Đồng tiền: Lý do dùng, Quản lý, Lợi ích & Nguy cơ (${profile.ageInfo.displayAge})`,
        badge: "ĐÚNG THỜI ĐIỂM ĐỂ KHỞI ĐỘNG (PHÂN TẦNG 3 MỨC)",
        summary:
          "Từ 8 tuổi trở lên là 'thời điểm vàng' để giáo dục tài chính gắn với nhân cách (rất hợp định hướng ngành Xã hội). Cần tách 3 tầng dưới đây để bé tiếp thu vững vàng mà không bị lo âu hay thực dụng sớm:",
        now: [
          "Lý do dùng tiền: Hiểu tiền là công cụ trao đổi công bằng thay cho đổi vật ngang giá.",
          "Phân biệt Cần thiết (Needs) vs Mong muốn (Wants) trước khi mua.",
          "Nguồn gốc đồng tiền: Gắn tiền với sức lao động & giá trị tạo ra cho xã hội.",
          "Quản lý cơ bản qua Quy tắc 3 Hũ (Chi tiêu – Tiết kiệm – Chia sẻ) & quy tắc chờ 48 giờ."
        ],
        caution: [
          "Nguy cơ tâm lý học đường: Không khoe khoang tiền tiêu vặt, không so sánh giàu-nghèo với bạn, không dùng tiền 'mua' tình bạn.",
          "Cần Bố Mẹ đồng hành thực tế: Cho con tự quản lý một khoản nhỏ trải nghiệm thật và tự chịu trách nhiệm nếu tiêu hết sớm."
        ],
        later: [
          "Tạm để sau (11–13 tuổi): Mua sắm trực tuyến, chiêu trò quảng cáo & bẫy giảm giá trên mạng.",
          "Tạm để sau (14–18 tuổi): Lãi suất kép, nợ tín dụng, lừa đảo tài chính tinh vi, áp lực kiếm tiền và bất bình đẳng kinh tế xã hội."
        ],
        canInjectMoney: !state.moneySeriesAdded
      };
    }

    if (
      text.includes("tập trung") ||
      text.includes("nháp") ||
      text.includes("gọn gàng") ||
      text.includes("ngăn nắp") ||
      text.includes("tiểu học") ||
      text.includes("kỹ năng học")
    ) {
      return {
        topicTitle: `Rèn Kỹ năng Học Tiểu học — 28 Ngày (${profile.ageInfo.displayAge})`,
        badge: "ĐÃ CÓ SẴN BỘ GIÁO TRÌNH 28 NGÀY (LỚP 1 – LỚP 5)",
        summary: `Hệ thống đã tích hợp sẵn bộ giáo trình 28 ngày "Rèn kỹ năng học tiểu học" (6–11 tuổi) trong Kho Dữ Liệu Bài Học → Bộ Giáo Trình, xây dựng song song 3 thói quen cốt lõi: Tập trung · Dùng Nháp · Gọn gàng.`,
        now: [
          "Tăng tính tập trung: Quy tắc bàn 3 món, khóa 3 Kẻ trộm chú ý, học chặng ngắn 10–15 phút, 'Bãi đỗ Suy nghĩ', quy tắc 5 giây khởi động & đọc dò dòng.",
          "Kỹ năng dùng giấy nháp khoa học: Coi nháp là 'Bộ não thứ 2', chia 4 ô đánh số, đặt tính thẳng cột, vẽ sơ đồ Toán lời văn, thử tính ngược soát lỗi, và mở rộng sang dàn ý Tiếng Việt, sơ đồ nhánh Khoa học, từ vựng Tiếng Anh.",
          "Gọn gàng ngăn nắp: Hộp bút tối giản, chữa lỗi 1 nét thanh lịch, bìa nút đựng phiếu bài tập, Nghi thức 3 phút soạn cặp buổi tối & Quy tắc 1 chạm ngoài bàn học."
        ],
        caution: [
          "Với bé Lớp 1–2 (6–7 tuổi): Chia chặng ngắn 10 phút, cho bé dùng vở nháp ô ly và khen cụ thể từng bước nhỏ thay vì đòi hoàn hảo ngay.",
          "Bạn có thể bật/tắt, chỉnh sửa từng bài hoặc chọn áp dụng riêng cho từng bé trong ⚙️ Cài Đặt → 📚 Kho bài học → 📘 Bộ giáo trình."
        ],
        later: [
          "Mở rộng (12–18 tuổi): Kỹ thuật ghi chép Cornell, lập kế hoạch ôn thi dài hạn và quản lý dự án học tập độc lập."
        ],
        canInjectMoney: false
      };
    }

    if (
      text.includes("cáu") ||
      text.includes("giận") ||
      text.includes("biện chứng") ||
      text.includes("người lớn") ||
      text.includes("mắng") ||
      text.includes("vô cớ")
    ) {
      return {
        topicTitle: `Tư duy Biện chứng & Ứng xử khi Người lớn Cáu giận (${profile.ageInfo.displayAge})`,
        badge: "ĐÃ TÍCH HỢP CHUYÊN ĐỀ 4 BÀI (TUẦN 5)",
        summary: `Đây là kỹ năng bản lề giúp ${profile.name} xây sức đề kháng tâm lý, vừa hiểu bối cảnh của người lớn mà không tự trách oan, vừa biết đối đáp lễ phép và đối thoại 2 chiều để giải quyết tận gốc.`,
        now: [
          "Tư duy biện chứng (Tảng băng trôi): Phân biệt lỗi nhỏ vô tình bé chưa thấy với cơn giận 'lạc địa chỉ' do người lớn quá tải áp lực.",
          "Sơ cứu tâm lý 10 giây (thở chậm, dựng lá chắn cảm xúc) và bảo vệ tâm lý lâu dài (tách giá trị bản thân khỏi lời nói lúc nóng).",
          "Thái độ điềm tĩnh – lễ phép – giữ tự trọng kèm 3 mẫu câu đối đáp hạ nhiệt.",
          "Đối thoại 4 bước vào 'Thời điểm Vàng' khi cả 2 đã nguôi và thống nhất 'Mật mã gia đình' cho lần sau."
        ],
        caution: [
          "Nhấn mạnh ranh giới an toàn: Hiểu cho sự mệt mỏi của người lớn KHÔNG có nghĩa là con phải nhận lỗi oan hay chịu đựng tổn thương kéo dài.",
          "Bố/Mẹ nên làm gương bằng việc dũng cảm xin lỗi khi chính mình mệt nên lỡ nóng vội."
        ],
        later: [
          "Mở rộng (12–18 tuổi): Quản trị xung đột thế hệ, ranh giới tâm lý lành mạnh trong gia đình và nơi học tập/làm việc."
        ],
        canInjectMoney: false
      };
    }

    if (
      text.includes("mạng") ||
      text.includes("tiktok") ||
      text.includes("youtube") ||
      text.includes("game") ||
      text.includes("điện thoại")
    ) {
      return {
        topicTitle: "Sử dụng Mạng xã hội, Video ngắn & Game",
        badge: "DẠY NGUYÊN TẮC CƠ BẢN – KIỂM SOÁT THEO TUỔI",
        summary: `Ở tuổi ${profile.ageInfo.displayAge}, cần dạy con nhận biết cảm xúc khi xem màn hình và thỏa thuận thời gian rõ ràng cùng bố mẹ.`,
        now: [
          "Nhận biết dấu hiệu cơ thể khi xem quá lâu (mỏi mắt, dễ cáu gắt khi bị tắt máy).",
          "Không tin mọi thứ thấy trên video đều là sự thật (nối tiếp bài Sự thật vs Ý kiến)."
        ],
        caution: [
          "Luôn có thỏa thuận giờ chơi rõ ràng do con tự bấm đồng hồ đếm ngược."
        ],
        later: [
          "Để sau (11–15 tuổi): An toàn dữ liệu cá nhân, tin giả sâu, áp lực lượt thích (likes) và thuật toán mạng xã hội."
        ],
        canInjectMoney: false
      };
    }

    if (
      text.includes("chính trị") ||
      text.includes("luật") ||
      text.includes("tranh biện") ||
      text.includes("chiến tranh") ||
      text.includes("xã hội") ||
      text.includes("tội phạm")
    ) {
      return {
        topicTitle: "Các vấn đề Xã hội, Luật lệ & Tranh biện",
        badge: "CHUYỂN HÓA THEO ĐỘ TUỔI",
        summary: `Rất hợp với định hướng ngành Xã hội ở độ tuổi ${profile.ageInfo.displayAge} khi chuyển hóa thành 'luật chơi công bằng trong lớp học và gia đình'.`,
        now: [
          "Hiểu tại sao cần luật lệ (để bảo vệ sự công bằng và an toàn cho người yếu thế).",
          "Tập lắng nghe 2 phía trước khi phán xét ai đúng ai sai."
        ],
        caution: [
          "Tránh đưa tin tức bạo lực hoặc xung đột chính trị phức tạp gây lo âu không cần thiết ở tuổi tiểu học."
        ],
        later: [
          "Để sau (14–18 tuổi): Phân tích chính sách công, quyền công dân, tranh biện đa chiều về kinh tế – pháp luật."
        ],
        canInjectMoney: false
      };
    }

    return {
      topicTitle: rawInput || "Chủ đề tùy chỉnh của Phụ huynh",
      badge: "PHÂN TÍCH SƯ PHẠM TỰ ĐỘNG",
      summary: `Với chủ đề '${rawInput}' ở độ tuổi ${profile.ageInfo.displayAge}, nguyên tắc vàng là phân tách giữa phần 'trải nghiệm gần gũi' và phần 'trừu tượng gây lo âu':`,
      now: [
        "Đưa vào ngay phần Cốt lõi: Gắn chủ đề này với 1 tình huống quen thuộc ở trường hoặc bàn ăn gia đình.",
        "Đặt 1 câu hỏi 'Tại sao?' để kích thích bé tự suy luận trước khi bố mẹ giải thích."
      ],
      caution: [
        "Giữ thời lượng gọn trong khung khuyến nghị và lồng ghép qua truyện kể hình ảnh, tránh rao giảng một chiều."
      ],
      later: [
        "Để sau (12–18 tuổi): Các khía cạnh đòi hỏi tư duy trừu tượng cao, mặt tối phức tạp của xã hội hoặc áp lực trách nhiệm người lớn."
      ],
      canInjectMoney: false
    };
  },

  /**
   * Lấy danh sách model generateContent khả dụng trên chính API Key của người dùng
   */
  async listAvailableGeminiModels(apiKey) {
    const key = (apiKey || "").trim();
    if (!key) throw new Error("Chưa nhập Gemini API Key.");
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`;
    const res = await fetch(url);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = (data && data.error && data.error.message) || `Lỗi HTTP ${res.status}`;
      throw new Error(errMsg);
    }
    const models = (data.models || [])
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
      .map((m) => (m.name || "").replace(/^models\//, ""))
      .filter((id) => id.includes("gemini"));
    return models;
  },

  /**
   * Gọi trực tiếp Google Gemini API (mặc định gemini-4-hydrogen + thinkingLevel: high, hỗ trợ đổi model nếu key chưa mở quyền)
   */
  async callGeminiHydrogen(apiKey, promptText, expectJson = true, modelId = "gemini-4-hydrogen") {
    const key = (apiKey || "").trim();
    if (!key) throw new Error("Chưa nhập Gemini API Key.");

    const activeModel = (modelId || "gemini-4-hydrogen").trim();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(activeModel)}:generateContent?key=${encodeURIComponent(key)}`;
    const generationConfig = {};

    // Chỉ gắn thinkingLevel: "high" cho dòng Gemini 3 / Gemini 4 (tránh lỗi 400 trên Gemini 2.5/2.0)
    if (/gemini-[34]/i.test(activeModel)) {
      generationConfig.thinkingConfig = {
        thinkingLevel: "high",
        includeThoughts: false
      };
    }
    if (expectJson) {
      generationConfig.responseMimeType = "application/json";
    }

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = (data && data.error && data.error.message) || `Lỗi HTTP ${res.status}`;
      throw new Error(`[${activeModel}] ${errMsg}`);
    }

    const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    const textPart = parts.filter((p) => !p.thought && p.text).map((p) => p.text).join("\n").trim();
    if (!textPart) {
      throw new Error("AI không trả về nội dung văn bản.");
    }

    if (!expectJson) return textPart;

    const cleaned = textPart.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
    return JSON.parse(cleaned);
  },

  async testGeminiConnection(apiKey, modelId = "gemini-4-hydrogen") {
    const reply = await this.callGeminiHydrogen(
      apiKey,
      `Trả lời đúng 1 câu ngắn bằng tiếng Việt xác nhận đã kết nối thành công model ${modelId}.`,
      false,
      modelId
    );
    return reply;
  },

  buildProfileContextForAI(profile, state) {
    const interests = (profile.interestLabels || []).join(", ") || "Chưa chọn";
    const traits = (profile.traitObjects || []).map((t) => t.label).join(", ") || "Chưa chọn";
    const scores = state && state.scores ? state.scores : { curiosity: 0, empathy: 0, kindness: 0 };
    return `
- Tên bé: ${profile.name}
- Tuổi: ${profile.ageInfo.displayAge} (Nhóm: ${profile.band.label})
- Giới tính: ${profile.genderLabel || "Chưa nêu"}
- Vị trí trong gia đình: ${profile.familyRoleObj ? profile.familyRoleObj.label : "Chưa nêu"}
- Khí chất & kênh học: ${profile.temperament}, ${profile.learningStyle}
- Phản ứng khi gặp xung đột/thất bại: ${profile.conflictObj ? profile.conflictObj.label : "Chưa nêu"}
- Động lực học tập chính: ${profile.motivationObj ? profile.motivationObj.label : "Chưa nêu"}
- Sở thích: ${interests}
- Sở thích tự điền thêm: ${profile.customInterest || "Không có"}
- Đặc tính tâm lý cần bồi dưỡng: ${traits}
- Thách thức thực tế gần đây nhất: ${profile.recentChallenge || "Chưa ghi nhận"}
- Ghi chú của bố/mẹ: ${profile.note || "Không có"}
- Điểm hiện tại: Thám tử/Phản biện=${scores.curiosity}, Thấu hiểu=${scores.empathy}, Nhân ái=${scores.kindness}
`.trim();
  },

  async evaluateTopicWithAI(apiKey, rawInput, profile, state, modelId = "gemini-4-hydrogen") {
    const ctx = this.buildProfileContextForAI(profile, state);
    const prompt = `Bạn là chuyên gia tâm lý học phát triển và sư phạm kỹ năng mềm, tư duy phản biện, nhân cách đạo đức (định hướng ngành Xã hội - Nhân văn).
Hồ sơ của bé:
${ctx}

Phụ huynh muốn đưa chủ đề sau vào chương trình học của bé:
"${rawInput}"

Hãy phân tích sâu theo tâm lý lứa tuổi, sở thích và đặc tính của riêng bé này xem nên đưa nội dung nào vào NGAY bây giờ, nội dung nào cần CẢNH BÁO / CÓ ĐIỀU KIỆN, và nội dung nào NÊN ĐỂ SAU (khi lớn hơn để tránh quá tải hoặc lo âu sớm).
Trả về JSON đúng cấu trúc sau (tiếng Việt tự nhiên, súc tích, thực tế):
{
  "topicTitle": "Tên chủ đề chuẩn hóa ngắn gọn",
  "badge": "NHÃN ĐÁNH GIÁ NGẮN IN HOA (VD: PHÙ HỢP DẠY NGAY - PHÂN TẦNG 3 MỨC)",
  "summary": "2-3 câu nhận định chiến lược riêng cho bé này",
  "now": ["Ý 1 nên dạy ngay...", "Ý 2..."],
  "caution": ["Lưu ý tâm lý / điều kiện khi dạy..."],
  "later": ["Nội dung nên để sau (kèm độ tuổi phù hợp)..."]
}`;

    const aiRes = await this.callGeminiHydrogen(apiKey, prompt, true, modelId);
    const textLower = (rawInput || "").toLowerCase();
    const isMoney = textLower.includes("tiền") || textLower.includes("tài chính");
    return {
      topicTitle: aiRes.topicTitle || rawInput,
      badge: `🤖 AI GEMINI 4 HYDROGEN (HIGH) • ${aiRes.badge || "PHÂN TÍCH CHUYÊN SÂU"}`,
      summary: aiRes.summary || "",
      now: Array.isArray(aiRes.now) ? aiRes.now : [],
      caution: Array.isArray(aiRes.caution) ? aiRes.caution : [],
      later: Array.isArray(aiRes.later) ? aiRes.later : [],
      canInjectMoney: isMoney && !state.moneySeriesAdded,
      isAiPowered: true
    };
  },

  async generateLessonWithAI(apiKey, rawTopic, profile, state, modelId = "gemini-4-hydrogen") {
    const ctx = this.buildProfileContextForAI(profile, state);
    const prompt = `Bạn là chuyên gia thiết kế bài học kỹ năng mềm, tư duy phản biện, tâm lý xã hội và nhân cách nhân đạo cho trẻ em Việt Nam.
Hãy tạo 1 bài học hoàn chỉnh 5 bước dành riêng cho bé có hồ sơ:
${ctx}

Chủ đề bài học: "${rawTopic}"
Lưu ý sư phạm:
- Không giáo điều rao giảng khô khan; kích thích tò mò bằng nghịch lý/câu hỏi gợi mở.
- Kết nối tinh tế với sở thích của bé nếu hợp lý.
- KHÔNG định hướng đúng/sai hay chấm điểm đúng/sai cứng nhắc. Mỗi lựa chọn trong phần tình huống thể hiện một ý kiến / xu hướng ứng xử khác nhau; lựa chọn "best": true được giới thiệu là "một ý hay" (tuyệt đối KHÔNG dùng "Chính xác!", "Đúng rồi!", "Sai rồi!").
- Phản hồi của mọi lựa chọn đều tôn trọng suy nghĩ của bé, mô tả khách quan xu hướng đó và hệ quả/góc nhìn cần cân nhắc thêm.
- Trả về JSON đúng cấu trúc:
{
  "title": "Tiêu đề bài học hấp dẫn",
  "pillar": "Tên trụ cột (VD: Tư duy phản biện / Tâm lý xã hội / Tài chính & Nhân cách)",
  "pillarColor": "blue hoặc green hoặc amber hoặc rose hoặc violet",
  "hook": "1 câu hỏi/nghịch lý kích thích tò mò (2-3 câu)",
  "theory": ["Ý lý thuyết 1 ngắn gọn", "Ý 2", "Ý 3"],
  "imageCaption": "Chú thích ngắn cho tranh minh họa tình huống",
  "visualStory": "1 tình huống truyện ngắn sinh động (3-4 câu)",
  "quiz": [
    {
      "category": "curiosity hoặc empathy hoặc kindness",
      "points": 15,
      "q": "Câu hỏi tình huống 1?",
      "options": [
        { "text": "Lựa chọn A", "best": false, "feedback": "Mô tả nhẹ nhàng xu hướng này và hệ quả có thể xảy ra để bé cân nhắc" },
        { "text": "Lựa chọn B", "best": true, "feedback": "Một ý rất hay! (+15 điểm) Giải thích ngắn vì sao hướng này hài hòa" }
      ]
    },
    {
      "category": "empathy",
      "points": 15,
      "q": "Câu hỏi tình huống 2?",
      "options": [
        { "text": "Lựa chọn A", "best": true, "feedback": "Ý tưởng rất tinh tế! (+15 điểm) Giải thích ngắn" },
        { "text": "Lựa chọn B", "best": false, "feedback": "Mô tả khách quan góc nhìn này và điều nên để ý thêm" }
      ]
    }
  ],
  "openQuestion": "1 câu hỏi mở để Bố/Mẹ trò chuyện và đánh giá chiều sâu của bé",
  "parentRubric": "Gợi ý chấm 1-5 điểm cho Bố/Mẹ",
  "realLifeMission": "Nhiệm vụ 2 phút thực hành ngoài đời cùng gia đình"
}`;

    const aiLesson = await this.callGeminiHydrogen(apiKey, prompt, true, modelId);
    const validColors = ["blue", "green", "amber", "rose", "violet"];
    const color = validColors.includes(aiLesson.pillarColor) ? aiLesson.pillarColor : "violet";
    const imageMap = {
      blue: "assets/images/lesson1_fact_opinion.jpg",
      rose: "assets/images/lesson2_empathy_emotions.jpg",
      amber: "assets/images/lesson3_curiosity_questions.jpg",
      violet: "assets/images/lesson4_peer_pressure.jpg",
      green: "assets/images/lesson6_kindness_boundaries.jpg"
    };
    const isMoney = (rawTopic || "").toLowerCase().includes("tiền");

    return {
      id: "ai_" + Date.now(),
      minAge: Math.max(3, Math.floor(profile.age) - 1),
      maxAge: Math.min(18, Math.ceil(profile.age) + 2),
      tags: ["curiosity", "empathy", "ethics"],
      dayLabel: "AI • Bài Riêng",
      pillar: aiLesson.pillar || "Bài học AI cá nhân hóa",
      pillarColor: color,
      title: aiLesson.title || rawTopic,
      durationWeekday: profile.band.weekdayMin || 15,
      durationWeekend: profile.band.weekendMin || 25,
      hasOpenQuestion: Boolean(aiLesson.openQuestion),
      isCustomAdded: true,
      isAiGenerated: true,
      image: isMoney ? "assets/images/lesson5_money_needs_wants.jpg" : imageMap[color],
      imageCaption: aiLesson.imageCaption || "Quan sát tình huống và suy nghĩ từ nhiều góc nhìn.",
      hook: aiLesson.hook || "",
      theory: Array.isArray(aiLesson.theory) ? aiLesson.theory : [],
      visualStory: aiLesson.visualStory || "",
      quiz: Array.isArray(aiLesson.quiz) ? aiLesson.quiz : [],
      openQuestion: aiLesson.openQuestion || null,
      parentRubric: aiLesson.parentRubric || "Đánh giá 1–5 điểm theo khả năng tự lập luận của con.",
      realLifeMission: aiLesson.realLifeMission || "Chia sẻ lại điều thú vị nhất con học được hôm nay với Bố/Mẹ."
    };
  },

  async analyzeCustomInterestWithAI(apiKey, profile, modelId = "gemini-4-hydrogen") {
    const prompt = `Bé tên ${profile.name}, ${profile.ageInfo.displayAge}, giới tính ${profile.genderLabel}.
Sở thích riêng bé tự điền: "${profile.customInterest}".
Đặc tính cần bồi dưỡng: ${(profile.traitObjects || []).map((t) => t.label).join(", ") || "Không"}.
Hãy viết 2 câu ngắn bằng tiếng Việt phân tích cách tận dụng sở thích riêng này để dạy kỹ năng mềm, tư duy phản biện và nhân cách đạo đức cho bé.`;
    return await this.callGeminiHydrogen(apiKey, prompt, false, modelId);
  },

  /**
   * AI phân tích toàn diện chân dung cá tính của bé từ tất cả thông số hồ sơ
   */
  async analyzeChildPersonalityWithAI(apiKey, profile, pState, modelId = "gemini-4-hydrogen") {
    const ctx = this.buildProfileContextForAI(profile, pState);
    const prompt = `Bạn là chuyên gia tâm lý học phát triển và giáo dục nhân cách (định hướng nhóm ngành Xã hội - Nhân văn).
Dựa trên toàn bộ hồ sơ dưới đây:
${ctx}

Hãy phân tích chân dung cá tính của bé và đề xuất chiến lược đồng hành cá nhân hóa. Trả về JSON đúng cấu trúc (tiếng Việt súc tích, sâu sắc):
{
  "headline": "1 câu tóm tắt chân dung cá tính nổi bật của bé",
  "strengths": ["Điểm mạnh 1", "Điểm mạnh 2"],
  "watchouts": ["Điểm nhạy cảm/cần nâng đỡ 1", "Điểm 2"],
  "teachingTone": "Giọng điệu & chiến thuật dẫn dắt hiệu quả nhất với riêng bé này",
  "nextTopics": ["Chủ đề bài học đề xuất 1", "Chủ đề 2", "Chủ đề 3", "Chủ đề 4", "Chủ đề 5"]
}`;
    return await this.callGeminiHydrogen(apiKey, prompt, true, modelId);
  },

  /**
   * Sinh 1 bài học hàng ngày HOÀN TOÀN MỚI (chống trùng lặp tuyệt đối với danh sách đã học & kho database chung)
   */
  async generateUniqueDailyLessonWithAI(apiKey, profile, pState, allExistingLessons, modelId = "gemini-4-hydrogen") {
    const ctx = this.buildProfileContextForAI(profile, pState);
    const coveredTitles = (allExistingLessons || []).map((l) => `- ${l.title} [${l.topicKey || this.normalizeTopicKey(l.title)}]`).join("\n");
    const scores = (pState && pState.scores) || { curiosity: 0, empathy: 0, kindness: 0 };
    const pillars = [
      { key: "curiosity", label: "Tư duy phản biện & Kích thích tò mò", val: scores.curiosity },
      { key: "empathy", label: "Tâm lý học xã hội & Thấu hiểu cảm xúc", val: scores.empathy },
      { key: "kindness", label: "Nhân cách đạo đức & Lòng nhân đạo", val: scores.kindness }
    ].sort((a, b) => a.val - b.val);
    const focusPillar = pillars[0].label;

    const prompt = `Bạn là chuyên gia thiết kế bài học kỹ năng mềm hàng ngày cho trẻ em Việt Nam (định hướng ngành Xã hội).
Hồ sơ bé cần học hôm nay:
${ctx}

Trụ cột cần ưu tiên bồi dưỡng hôm nay (điểm thấp nhất hiện tại): "${focusPillar}".
${profile.recentChallenge ? `Thách thức thực tế gần đây của bé (hãy khéo léo lồng ghép tình huống gần gũi mà KHÔNG nói lộ liễu): "${profile.recentChallenge}".` : ""}

DANH SÁCH CÁC BÀI ĐÃ CÓ TRONG KHO DATABASE (TUYỆT ĐỐI KHÔNG ĐƯỢC TRÙNG LẶP CHỦ ĐỀ HOẶC TÌNH HUỐNG):
${coveredTitles || "(Chưa có)"}

Yêu cầu nghiêm ngặt:
1. Chọn 1 chủ đề & tình huống HOÀN TOÀN MỚI chưa có trong danh sách trên, phù hợp chính xác độ tuổi ${profile.ageInfo.displayAge}, giới tính ${profile.genderLabel}, sở thích và đặc tính của bé.
2. Tạo 1 "topicKey" không dấu viết thường ngăn cách bằng dấu gạch ngang (VD: "lang-nghe-khong-ngat-loi", "binh-tinh-khi-thua-cuoc") hoàn toàn khác danh sách trên.
3. Gắn thẻ "tags" từ tập: ["curiosity","fact_opinion","empathy","social","boundaries","peer_pressure","ethics","debate","perspective","money","visual_short"].
4. KHÔNG định hướng đúng/sai cứng nhắc trong phần tình huống: mỗi lựa chọn là một ý kiến/xu hướng, lựa chọn "best": true là "một ý hay" đáng tham khảo (tuyệt đối KHÔNG viết "Chính xác!", "Đúng rồi!", "Sai rồi!").
5. Trả về JSON đúng cấu trúc:
{
  "topicKey": "slug-chu-de-moi-khong-trung",
  "title": "Tiêu đề hấp dẫn kích thích tò mò",
  "pillar": "Tên trụ cột ngắn gọn",
  "pillarColor": "blue hoặc green hoặc amber hoặc rose hoặc violet",
  "tags": ["empathy", "boundaries"],
  "hook": "1 câu hỏi/nghịch lý gây tò mò (2-3 câu)",
  "theory": ["Ý lý thuyết 1 ngắn gọn", "Ý 2", "Ý 3"],
  "imageCaption": "Chú thích ngắn cho tranh minh họa",
  "visualStory": "Truyện tình huống sinh động (3-4 câu) gắn gần gũi với tuổi và sở thích của bé",
  "quiz": [
    {
      "category": "curiosity hoặc empathy hoặc kindness",
      "points": 15,
      "q": "Câu hỏi tình huống 1?",
      "options": [
        { "text": "Lựa chọn A", "best": false, "feedback": "Mô tả khách quan xu hướng này và hệ quả cần cân nhắc thêm" },
        { "text": "Lựa chọn B", "best": true, "feedback": "Một ý rất hay! (+15 điểm) Giải thích ngắn vì sao hướng này hài hòa" }
      ]
    },
    {
      "category": "empathy",
      "points": 15,
      "q": "Câu hỏi tình huống 2?",
      "options": [
        { "text": "Lựa chọn A", "best": true, "feedback": "Ý tưởng rất tinh tế! (+15 điểm) Giải thích ngắn" },
        { "text": "Lựa chọn B", "best": false, "feedback": "Mô tả khách quan góc nhìn này và điều nên để ý thêm" }
      ]
    }
  ],
  "openQuestion": "1 câu hỏi mở để Bố/Mẹ đối thoại đánh giá bé",
  "parentRubric": "Gợi ý chấm 1-5 điểm cho Bố/Mẹ",
  "realLifeMission": "Nhiệm vụ 2 phút ngoài đời thực cùng gia đình"
}`;

    const aiLesson = await this.callGeminiHydrogen(apiKey, prompt, true, modelId);
    const validColors = ["blue", "green", "amber", "rose", "violet"];
    const color = validColors.includes(aiLesson.pillarColor) ? aiLesson.pillarColor : "blue";
    const imageMap = {
      blue: "assets/images/lesson1_fact_opinion.jpg",
      rose: "assets/images/lesson2_empathy_emotions.jpg",
      amber: "assets/images/lesson3_curiosity_questions.jpg",
      violet: "assets/images/lesson4_peer_pressure.jpg",
      green: "assets/images/lesson6_kindness_boundaries.jpg"
    };

    const topicKey = this.normalizeTopicKey(aiLesson.topicKey || aiLesson.title || ("bai-moi-" + Date.now()));
    const isMoney = topicKey.includes("tien") || (aiLesson.title || "").toLowerCase().includes("tiền");

    return {
      id: "bank_" + Date.now(),
      topicKey,
      ageBandId: profile.band.id,
      minAge: Math.max(3, Math.floor(profile.band.minAge)),
      maxAge: Math.min(18, Math.ceil(profile.band.maxAge)),
      tags: Array.isArray(aiLesson.tags) && aiLesson.tags.length ? aiLesson.tags : ["curiosity", "empathy"],
      dayLabel: `Kho AI (${profile.band.label})`,
      pillar: aiLesson.pillar || focusPillar,
      pillarColor: color,
      title: aiLesson.title || "Bài học cá nhân hóa hôm nay",
      durationWeekday: profile.band.weekdayMin || 15,
      durationWeekend: profile.band.weekendMin || 25,
      hasOpenQuestion: Boolean(aiLesson.openQuestion),
      isCustomAdded: false,
      isSharedBank: true,
      isAiGenerated: true,
      createdAt: new Date().toISOString().slice(0, 10),
      createdForProfile: profile.name,
      image: isMoney ? "assets/images/lesson5_money_needs_wants.jpg" : imageMap[color],
      imageCaption: aiLesson.imageCaption || "Quan sát tình huống và suy nghĩ từ nhiều góc nhìn.",
      hook: aiLesson.hook || "",
      theory: Array.isArray(aiLesson.theory) ? aiLesson.theory : [],
      visualStory: aiLesson.visualStory || "",
      quiz: Array.isArray(aiLesson.quiz) ? aiLesson.quiz : [],
      openQuestion: aiLesson.openQuestion || null,
      parentRubric: aiLesson.parentRubric || "Đánh giá 1–5 điểm theo khả năng tự lập luận của con.",
      realLifeMission: aiLesson.realLifeMission || "Chia sẻ lại điều thú vị nhất con học được hôm nay với Bố/Mẹ."
    };
  },

  /**
   * AI trao đổi về góc nhìn/xu hướng riêng của trẻ (không phán xét đúng/sai)
   */
  async analyzeQuizRebuttalWithAI(apiKey, payload, profile, modelId = "gemini-4-hydrogen") {
    const prompt = `Bạn là người bạn đồng hành chuyên về tâm lý giáo dục và tư duy đa chiều cho trẻ em Việt Nam.
Thông tin bé: ${profile.name}, ${profile.ageInfo.displayAge}, giới tính ${profile.genderLabel}.

Bài học: "${payload.lessonTitle}"
Tình huống đặt ra: "${payload.questionText}"
Xu hướng / góc nhìn bé đã chọn: "${payload.chosenText}"
Một ý hay gợi ý của bài học: "${payload.bestText}"
Góc nhìn tham khảo của bài học: "${payload.originalFeedback}"

Lý do bé chia sẻ cho lựa chọn của mình:
"${payload.rebuttalText}"

Nguyên tắc cốt lõi: Tuyệt đối KHÔNG phán xét bé "đúng" hay "sai" cứng nhắc — mọi lựa chọn đều là ý kiến và xu hướng cá nhân, còn gợi ý của bài học chỉ là "một ý hay" để tham khảo.
Hãy trả lời trực tiếp cho bé bằng tiếng Việt thật ấm áp, tôn trọng, dễ hiểu đúng độ tuổi ${profile.ageInfo.displayAge} (tối đa 4–5 câu ngắn):
1. Ghi nhận rõ điểm thú vị/có lý trong xu hướng suy nghĩ của bé.
2. Cùng bé nhìn thêm hệ quả hoặc cảm xúc của người xung quanh nếu đi theo xu hướng bé chọn, và giải thích nhẹ nhàng vì sao "${payload.bestText}" cũng là một ý hay đáng cân nhắc.
3. Khuyến khích bé: nếu vẫn nghiêng về góc nhìn của mình, bé cứ bấm "Vẫn nghiêng về ý mình" để trò chuyện thêm cùng Bố/Mẹ.`;

    return await this.callGeminiHydrogen(apiKey, prompt, false, modelId);
  },

  /**
   * AI soạn nhanh 1 bộ giáo trình nhiều bài cá nhân hóa theo hồ sơ bé (hoặc khoảng tuổi)
   */
  async generateCurriculumPackWithAI(apiKey, targetContext, options, existingTitles, modelId = "gemini-4-hydrogen") {
    const lessonCount = Math.max(1, Math.min(7, Number(options && options.lessonCount) || 7));
    const curriculumTitle = (options && options.curriculumTitle) || "Bộ giáo trình kỹ năng mềm";
    const focusNote = (options && options.focusNote) || "";
    const recentChangesText = (options && options.recentChangesText) || "";
    const stageHint = (options && options.stageHint) || "";
    const weekNumber = Number((options && options.weekNumber) || 1);
    const totalWeeks = Number((options && options.totalWeeks) || 1);
    const covered = (existingTitles || []).filter(Boolean).map((t) => `- ${t}`).join("\n");

    const weekContextLine =
      totalWeeks > 1
        ? `\nGiai đoạn hiện tại: Tuần ${weekNumber}/${totalWeeks}${stageHint ? ` — ${stageHint}` : ""}. Hãy thiết kế đúng ${lessonCount} bài phù hợp với chặng này và nối tiếp tự nhiên với các tuần trước.`
        : stageHint
        ? `\nĐịnh hướng chặng học: ${stageHint}`
        : "";

    const prompt = `Bạn là chuyên gia thiết kế giáo trình kỹ năng mềm, tư duy phản biện, tâm lý học xã hội và nhân cách đạo đức cho trẻ em Việt Nam.
Hãy thiết kế đúng ${lessonCount} bài học nối tiếp nhau theo mạch sư phạm tăng dần cho bộ giáo trình: "${curriculumTitle}".${weekContextLine}

Thông tin đối tượng học:
${targetContext}
${recentChangesText ? `\nThay đổi thông tin gần đây cần lưu ý:\n${recentChangesText}` : ""}
${focusNote ? `\nYêu cầu / mục tiêu bổ sung của người soạn giáo trình:\n${focusNote}` : ""}
${covered ? `\nCác bài đã có (TUYỆT ĐỐI KHÔNG trùng lặp chủ đề):\n${covered}` : ""}

Yêu cầu sư phạm nghiêm ngặt:
1. Tạo đúng ${lessonCount} bài học khác nhau, có mạch kết nối tự nhiên từ nền tảng đến ứng dụng.
2. Mỗi bài đều bắt đầu bằng mồi tò mò / nghịch lý (không giáo điều rao giảng), gắn ví dụ gần gũi với độ tuổi, sở thích và bối cảnh của bé.
3. Trong phần tình huống (quiz): KHÔNG phán xét "Đúng rồi!" hay "Sai rồi!" cứng nhắc. Mọi lựa chọn là một xu hướng suy nghĩ; lựa chọn "best": true được khen là "một ý rất hay".
4. Trả về JSON đúng cấu trúc sau:
{
  "description": "1-2 câu mô tả mục tiêu chung của bộ giáo trình",
  "lessons": [
    {
      "title": "Tên bài học hấp dẫn",
      "pillar": "Tên trụ cột (VD: Tư duy phản biện / Tâm lý xã hội / Giao tiếp / Nhân cách)",
      "pillarColor": "blue hoặc green hoặc amber hoặc rose hoặc violet",
      "tags": ["curiosity", "empathy"],
      "hook": "Câu hỏi/nghịch lý mở đầu (2-3 câu)",
      "theory": ["Ý cốt lõi 1", "Ý cốt lõi 2", "Ý cốt lõi 3"],
      "imageCaption": "Chú thích ngắn cho tranh tình huống",
      "visualStory": "Truyện tình huống sinh động (3-4 câu)",
      "quiz": [
        {
          "category": "curiosity hoặc empathy hoặc kindness",
          "points": 15,
          "q": "Câu hỏi tình huống 1?",
          "options": [
            { "text": "Lựa chọn A", "best": false, "feedback": "Phản hồi tôn trọng, nêu góc nhìn cần cân nhắc thêm" },
            { "text": "Lựa chọn B", "best": true, "feedback": "Một ý rất hay! (+15 điểm) Giải thích ngắn vì sao hướng này hài hòa" }
          ]
        },
        {
          "category": "empathy",
          "points": 15,
          "q": "Câu hỏi tình huống 2?",
          "options": [
            { "text": "Lựa chọn A", "best": true, "feedback": "Ý tưởng rất tinh tế! (+15 điểm) Giải thích ngắn" },
            { "text": "Lựa chọn B", "best": false, "feedback": "Phản hồi khách quan về xu hướng này" }
          ]
        }
      ],
      "openQuestion": "1 câu hỏi mở để Bố/Mẹ trò chuyện với bé (hoặc chuỗi rỗng nếu bài ngắn)",
      "parentRubric": "Gợi ý chấm 1–5 sao cho Bố/Mẹ",
      "realLifeMission": "Nhiệm vụ 2 phút thực hành ngoài đời cùng gia đình"
    }
  ]
}`;

    const aiRes = await this.callGeminiHydrogen(apiKey, prompt, true, modelId);
    const validColors = ["blue", "green", "amber", "rose", "violet"];
    const imageMap = {
      blue: "assets/images/lesson1_fact_opinion.jpg",
      rose: "assets/images/lesson2_empathy_emotions.jpg",
      amber: "assets/images/lesson3_curiosity_questions.jpg",
      violet: "assets/images/lesson4_peer_pressure.jpg",
      green: "assets/images/lesson6_kindness_boundaries.jpg"
    };
    const minAge = Number((options && options.minAge) || 6);
    const maxAge = Number((options && options.maxAge) || 12);
    const rawLessons = Array.isArray(aiRes && aiRes.lessons) ? aiRes.lessons : [];
    const now = Date.now();
    const lessons = rawLessons.map((item, idx) => {
      const color = validColors.includes(item.pillarColor) ? item.pillarColor : "blue";
      const title = String(item.title || `Bài học ${idx + 1}`).trim();
      const isMoney = title.toLowerCase().includes("tiền") || title.toLowerCase().includes("tiết kiệm");
      const openQ = String(item.openQuestion || "").trim();
      return {
        id: `cl_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        topicKey: this.normalizeTopicKey(title) || `curr-bai-${now}-${idx}`,
        minAge,
        maxAge,
        tags: Array.isArray(item.tags) && item.tags.length ? item.tags : ["curiosity", "empathy"],
        dayLabel: `Bài ${idx + 1}`,
        pillar: String(item.pillar || "Kỹ năng mềm").trim(),
        pillarColor: color,
        title,
        durationWeekday: 15,
        durationWeekend: 25,
        hasOpenQuestion: Boolean(openQ),
        isCurriculumLesson: true,
        isAiGenerated: true,
        image: isMoney ? "assets/images/lesson5_money_needs_wants.jpg" : imageMap[color],
        imageCaption: String(item.imageCaption || "Quan sát tình huống và suy nghĩ từ nhiều góc nhìn.").trim(),
        hook: String(item.hook || "").trim(),
        theory: Array.isArray(item.theory) ? item.theory.map((t) => String(t || "").trim()).filter(Boolean) : [],
        visualStory: String(item.visualStory || "").trim(),
        quiz: Array.isArray(item.quiz) ? item.quiz : [],
        openQuestion: openQ || null,
        parentRubric: String(item.parentRubric || "Đánh giá 1–5 sao theo chiều sâu suy nghĩ của con.").trim(),
        realLifeMission: String(item.realLifeMission || "Chia sẻ lại điều thú vị nhất con học được hôm nay với Bố/Mẹ.").trim()
      };
    });

    return {
      description: String((aiRes && aiRes.description) || "").trim(),
      lessons
    };
  },

  /**
   * Trao đổi dự phòng khi chưa có mạng hoặc chưa gắn Gemini API Key
   */
  analyzeQuizRebuttalOffline(payload, profile) {
    return `Cảm ơn ${profile.name} đã chia sẻ góc nhìn rất rõ ràng ("${payload.rebuttalText}")! Không có đúng hay sai cứng nhắc đâu — lựa chọn của con thể hiện xu hướng suy nghĩ riêng rất đáng trân trọng. Bên cạnh góc nhìn của con (${payload.originalFeedback}), phương án "${payload.bestText}" cũng là một ý hay đáng tham khảo vì giúp cân bằng cảm xúc và kết quả lâu dài cho cả hai phía. Nếu con vẫn nghiêng về xu hướng của mình, con cứ bấm "Vẫn nghiêng về ý mình" để trao đổi thêm cùng Bố/Mẹ nhé!`;
  }
};
