window.AppData = {
  // Bảng khuyến nghị thời lượng & giai đoạn khoa học theo độ tuổi (0 - 18 tuổi)
  ageBands: [
    {
      id: "band_0_2",
      minAge: 0,
      maxAge: 2.99,
      label: "0 – 2 tuổi",
      stage: "Giai đoạn 0–2t: Tương tác không màn hình",
      screenAllowed: false,
      weekdayMin: 3,
      weekdayMax: 5,
      weekendMin: 5,
      weekendMax: 10,
      weekdayTime: "3–5p (Bố/Mẹ chơi trực tiếp)",
      weekendTime: "5–10p (Bố/Mẹ chơi trực tiếp)",
      scienceReason: "Theo WHO/AAP, trẻ dưới 2 tuổi không dùng màn hình. Giai đoạn này chỉ cần 3–10 phút tương tác mắt – giọng nói – đồ vật thật mỗi ngày cùng bố mẹ."
    },
    {
      id: "band_3_5",
      minAge: 3,
      maxAge: 5.99,
      label: "3 – 5 tuổi",
      stage: "Giai đoạn Mầm non (3–5t): Cảm xúc & Kể chuyện",
      screenAllowed: true,
      weekdayMin: 5,
      weekdayMax: 10,
      weekendMin: 10,
      weekendMax: 15,
      weekdayTime: "5–10 phút (Học cùng Bố/Mẹ)",
      weekendTime: "10–15 phút (Học cùng Bố/Mẹ)",
      scienceReason: "Khả năng tập trung chủ động của trẻ 3–5 tuổi chỉ khoảng 5–10 phút. Nên học siêu ngắn qua tranh màu sắc và bố mẹ đọc thành tiếng."
    },
    {
      id: "band_6_7",
      minAge: 6,
      maxAge: 7.99,
      label: "6 – 7 tuổi",
      stage: "Tiền Giai đoạn 1 (6–7t): Truyện kể & Cảm xúc",
      screenAllowed: true,
      weekdayMin: 10,
      weekdayMax: 15,
      weekendMin: 15,
      weekendMax: 20,
      weekdayTime: "10–15 phút",
      weekendTime: "15–20 phút",
      scienceReason: "Trẻ mới vào lớp 1–2 đang làm quen đọc chữ; thời lượng 10–15 phút giữ sự hào hứng, tránh mỏi mắt và không lấn át giờ chơi vận động."
    },
    {
      id: "band_8_10",
      minAge: 8,
      maxAge: 10.99,
      label: "8 – 10 tuổi",
      stage: "Giai đoạn 1 (8–10t): Khơi mở nhận thức & Tư duy Thám tử",
      screenAllowed: true,
      weekdayMin: 15,
      weekdayMax: 20,
      weekendMin: 25,
      weekendMax: 35,
      weekdayTime: "15–20 phút",
      weekendTime: "25–35 phút",
      scienceReason: "Nhịp tập trung vàng 15–20 phút ngày thường (bảo vệ giấc ngủ và bài trường). Cuối tuần mở rộng 25–35 phút cho câu hỏi mở và trò chuyện cùng gia đình."
    },
    {
      id: "band_11_13",
      minAge: 11,
      maxAge: 13.99,
      label: "11 – 13 tuổi",
      stage: "Giai đoạn 2 (11–13t): Tư duy Đa chiều & Tâm lý Nhóm",
      screenAllowed: true,
      weekdayMin: 20,
      weekdayMax: 30,
      weekendMin: 35,
      weekendMax: 45,
      weekdayTime: "20–30 phút",
      weekendTime: "35–45 phút",
      scienceReason: "Tư duy trừu tượng và ý thức xã hội phát triển mạnh; đủ sức phân tích áp lực đám đông, ngụy biện logic và viết suy nghĩ cá nhân."
    },
    {
      id: "band_14_16",
      minAge: 14,
      maxAge: 16.99,
      label: "14 – 16 tuổi",
      stage: "Giai đoạn 3 (14–16t): Bản lĩnh Phản biện & Tâm lý Xã hội",
      screenAllowed: true,
      weekdayMin: 25,
      weekdayMax: 35,
      weekendMin: 45,
      weekendMax: 55,
      weekdayTime: "25–35 phút",
      weekendTime: "45–55 phút",
      scienceReason: "Cần thời lượng đủ sâu cho thiên kiến nhận thức, truyền thông và các tình huống tiến thoái lưỡng nan về đạo đức mà không gây quá tải học tập THPT."
    },
    {
      id: "band_17_18",
      minAge: 17,
      maxAge: 25,
      label: "17 – 18 tuổi",
      stage: "Giai đoạn 4 (17–18t): Nhân cách Công dân & Định hướng Xã hội",
      screenAllowed: true,
      weekdayMin: 30,
      weekdayMax: 40,
      weekendMin: 45,
      weekendMax: 60,
      weekdayTime: "30–40 phút",
      weekendTime: "45–60 phút",
      scienceReason: "Rèn sức bền tư duy hệ thống, đạo đức nghề nghiệp ngành Xã hội và lập luận phản biện; giới hạn tối đa 60 phút trên điện thoại để tránh bão hòa."
    }
  ],

  avatarOptions: ["👦", "👧", "👶", "🧒", "🦁", "🦊", "🚀", "🎨", "🦉", "🌟"],

  genderOptions: [
    { id: "boy", label: "👦 Bé trai" },
    { id: "girl", label: "👧 Bé gái" },
    { id: "other", label: "🧒 Khác / Không nêu" }
  ],

  interestCatalog: [
    { id: "detective", label: "🕵️ Trinh thám & Bí ẩn" },
    { id: "story_history", label: "📚 Truyện kể & Lịch sử" },
    { id: "sports", label: "⚽ Thể thao & Vận động" },
    { id: "art", label: "🎨 Vẽ, Thủ công & Nghệ thuật" },
    { id: "nature", label: "🐾 Động vật & Thiên nhiên" },
    { id: "hero", label: "🦸 Siêu anh hùng & Phiêu lưu" },
    { id: "puzzle", label: "🧩 Xếp hình & Trò chơi tư duy" },
    { id: "music", label: "🎵 Âm nhạc & Biểu diễn" },
    { id: "social", label: "💬 Kể chuyện & Kết bạn" },
    { id: "world", label: "🌍 Khám phá Nghề nghiệp & Thế giới" }
  ],

  temperamentOptions: [
    { id: "balanced", label: "Cân bằng / Linh hoạt", advice: "Kết hợp đều giữa thảo luận, tình huống thực tế và phản biện." },
    { id: "extrovert", label: "Hướng ngoại / Năng động", advice: "Bé dễ bắt chuyện nhưng đôi khi nói nhanh hơn nghĩ → tăng bài Lắng nghe sâu và Kiểm soát bốc đồng." },
    { id: "introvert", label: "Hướng nội / Quan sát sâu", advice: "Bé suy nghĩ kỹ và tinh tế nhưng dễ ngại phát biểu → ưu tiên bài Tự tin diễn đạt và Đặt ranh giới nhẹ nhàng." }
  ],

  learningStyleOptions: [
    { id: "visual", label: "🎨 Mạnh Hình ảnh & Truyện kể", advice: "Giảm mật độ chữ, ưu tiên minh họa tình huống và ẩn dụ sinh động." },
    { id: "questioning", label: "❓ Thích Hỏi 'Tại sao?' & Tranh luận", advice: "Tăng câu hỏi phản biện đa chiều và khuyến khích bé tự đặt giả thuyết." },
    { id: "roleplay", label: "🎭 Thích Nhập vai & Thực hành đời thực", advice: "Nhấn mạnh nhiệm vụ thực địa 2 phút cùng gia đình và đóng vai nhân vật." }
  ],

  traitFocusCatalog: [
    { id: "sensitive", label: "💗 Nhạy cảm / Dễ tổn thương", boostTags: ["empathy", "fact_opinion"] },
    { id: "people_pleaser", label: "🤝 Cả nể / Khó từ chối bạn", boostTags: ["boundaries", "peer_pressure"] },
    { id: "strong_ego", label: "🔥 Cái tôi mạnh / Hay tranh cãi", boostTags: ["fact_opinion", "perspective", "empathy"] },
    { id: "fear_mistake", label: "🌱 Dễ nản / Ngại sai", boostTags: ["curiosity", "empathy"] },
    { id: "distracted", label: "⚡ Dễ mất tập trung", boostTags: ["curiosity", "visual_short"] },
    { id: "curious_leader", label: "🧭 Ham học hỏi / Có tố chất dẫn dắt", boostTags: ["ethics", "debate", "money"] }
  ],

  conflictStyleOptions: [
    { id: "negotiate", label: "🗣️ Tự giải thích / Thương lượng", advice: "Phát huy khả năng lập luận đa chiều và lắng nghe 2 phía." },
    { id: "explode", label: "🌋 Dễ nóng nảy / Bùng nổ cảm xúc", advice: "Ưu tiên bài dừng lại 3 nhịp, gọi tên cảm xúc và tách sự thật khỏi cơn giận." },
    { id: "withdraw", label: "🐚 Thu mình / Im lặng chịu đựng", advice: "Ưu tiên bài tự tin bày tỏ nhu cầu và đặt ranh giới an toàn." },
    { id: "seek_adult", label: "🙋 Tìm người lớn hỗ trợ ngay", advice: "Tập dần kỹ năng tự thử 1 bước giải quyết nhỏ trước khi nhờ người lớn." }
  ],

  motivationOptions: [
    { id: "detective_challenge", label: "🕵️ Thích thử thách, phá án & tò mò", advice: "Mở đầu bằng nghịch lý, câu đố thám tử và các thử thách mở khóa." },
    { id: "recognition", label: "🌟 Thích khen ngợi & công nhận nỗ lực", advice: "Nhấn mạnh phản hồi ghi nhận quá trình suy nghĩ hơn là đúng/sai." },
    { id: "story_emotion", label: "💛 Thích câu chuyện giàu cảm xúc & nhân vật", advice: "Dùng nhân vật đồng trang lứa có cảm xúc sống động." },
    { id: "autonomy", label: "🧭 Thích tự quyết định & được tôn trọng như người lớn", advice: "Tránh giọng điệu rao giảng; đặt câu hỏi Socrates để bé tự kết luận." }
  ],

  familyRoleOptions: [
    { id: "oldest", label: "👑 Con cả (hay làm gương / nhường em)" },
    { id: "middle", label: "⚖️ Con giữa (cầu nối anh chị & em)" },
    { id: "youngest", label: "🌱 Con út (dễ được chiều chuộng)" },
    { id: "only", label: "🌟 Con một" }
  ],

  defaultProfiles: [
    {
      id: "boy8",
      name: "Anh Hai",
      gender: "boy",
      pin: "1111",
      avatar: "👦",
      dob: "2018-10-03",
      interests: ["detective", "story_history", "hero"],
      customInterest: "",
      temperament: "balanced",
      learningStyle: "questioning",
      conflictStyle: "negotiate",
      motivation: "detective_challenge",
      familyRole: "oldest",
      recentChallenge: "",
      aiPersonalitySummary: "",
      traits: ["curious_leader", "sensitive"],
      note: "Định hướng ngành Xã hội: ưu tiên truyện tình huống, đặt câu hỏi và tâm lý con người."
    },
    {
      id: "girl6",
      name: "Em Gái",
      gender: "girl",
      pin: "2222",
      avatar: "👧",
      dob: "2020-08-20",
      interests: ["art", "nature", "social"],
      customInterest: "",
      temperament: "extrovert",
      learningStyle: "visual",
      conflictStyle: "seek_adult",
      motivation: "story_emotion",
      familyRole: "middle",
      recentChallenge: "",
      aiPersonalitySummary: "",
      traits: ["sensitive"],
      note: "Giảm chữ, tăng đọc cùng bố mẹ và quan sát hình ảnh."
    },
    {
      id: "baby9m",
      name: "Bé Út",
      gender: "boy",
      pin: "",
      avatar: "👶",
      dob: "2026-03-10",
      interests: ["music", "nature"],
      customInterest: "",
      temperament: "balanced",
      learningStyle: "roleplay",
      conflictStyle: "seek_adult",
      motivation: "story_emotion",
      familyRole: "youngest",
      recentChallenge: "",
      aiPersonalitySummary: "",
      traits: [],
      note: "Theo khuyến cáo WHO/AAP, trẻ dưới 2 tuổi không học qua màn hình. App chỉ gợi ý trò chơi gắn kết cho Bố Mẹ."
    }
  ],

  rewards: [
    { id: "rw1", title: "Chọn món ăn yêu thích cho bữa tối cuối tuần", cost: 60, icon: "🍲" },
    { id: "rw2", title: "Đi nhà sách chọn 1 cuốn truyện/sách khám phá", cost: 120, icon: "📚" },
    { id: "rw3", title: "Đề xuất 1 quy tắc mới trong Hội đồng Gia đình", cost: 180, icon: "🏛️" },
    { id: "rw4", title: "Chuyến dã ngoại / bảo tàng do con làm 'hướng dẫn viên'", cost: 250, icon: "🏕️" }
  ],

  coreLessons: [
    {
      id: "kids_emotions_0",
      topicKey: "nhan-dien-cam-xuc-co-ban",
      minAge: 3,
      maxAge: 7,
      tags: ["empathy", "visual_short"],
      dayLabel: "Bài Khởi đầu",
      pillar: "Nhận diện Cảm xúc",
      pillarColor: "rose",
      title: "Khu vườn Cảm xúc: Vui, Buồn, Giận hay Hồi hộp?",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: true,
      image: "assets/images/lesson2_empathy_emotions.jpg",
      imageCaption: "Mỗi khuôn mặt giống như một tấm biển báo nhỏ cho biết trong lòng bạn đang có thời tiết thế nào.",
      hook: "Khi con muốn chơi cầu trượt nhưng trời đổ mưa, trong bụng con thấy 'nắng ấm' hay 'mây xám'? Làm sao để nói cho Bố Mẹ biết mà không cần khóc òa?",
      theory: [
        "Cảm xúc nào cũng bình thường: Vui, buồn, giận hay sợ đều giúp ta hiểu mình đang cần gì.",
        "Gọi tên cảm xúc: Thay vì la hét hay ném đồ, ta tập nói: 'Con đang buồn vì…' hoặc 'Con đang tức giận vì…'."
      ],
      girl6Note: "Bố mẹ cùng bé chơi trò đoán cảm xúc qua nét mặt trong 2 phút!",
      visualStory: "Bạn nhỏ đến trường mới hơi run nên ôm chặt ba lô. Khi có bạn lại gần mỉm cười chào hỏi, đám mây hồi hộp biến thành nắng ấm ngay!",
      quiz: [
        {
          category: "empathy",
          points: 15,
          q: "Khi con đang rất tức giận vì em làm đổ tháp xếp hình, cách nào giúp con bình tĩnh nhất?",
          options: [
            { text: "Hít thở sâu 3 cái và nói: 'Con đang giận vì tháp bị đổ!'", best: true, feedback: "Một ý rất hay! (+15 điểm Thấu hiểu) Nói ra cảm xúc giúp cơn giận dịu xuống rất nhanh." },
            { text: "Đẩy em ngã hoặc ném đồ chơi đi.", best: false, feedback: "Ném đồ dễ làm đau em và đồ chơi cũng bị hỏng thêm đấy." }
          ]
        }
      ],
      openQuestion: "Hôm nay có lúc nào con cảm thấy 'nắng ấm' (rất vui) hoặc 'mây xám' (hơi buồn/giận) không? Kể cho Bố/Mẹ nghe nhé!",
      parentRubric: "Đánh giá 1–5 sao: Khích lệ khi bé biết dùng từ gọi tên cảm xúc (vui, buồn, ngại, giận) thay vì chỉ nói 'không thích'.",
      realLifeMission: "Nhiệm vụ: Trước khi ngủ tối nay, hai bố con/mẹ con cùng kể 1 điều làm mình vui nhất trong ngày!"
    },

    {
      id: "day1",
      week: 1,
      order: 1,
      topicKey: "phan-biet-su-that-va-y-kien",
      minAge: 6,
      maxAge: 13,
      tags: ["fact_opinion", "perspective", "curiosity"],
      dayLabel: "Bài 1",
      pillar: "Tư duy phản biện",
      pillarColor: "blue",
      title: "Đôi mắt Thám tử: Sự thật hay Ý kiến?",
      durationWeekday: 15,
      durationWeekend: 25,
      hasOpenQuestion: true,
      image: "assets/images/lesson1_fact_opinion.jpg",
      imageCaption: "Nam cầm kính lúp cân quả cam nặng 200g (Sự thật). Minh nhìn quả cam và nghĩ nó ngon nhất thế giới (Ý kiến riêng).",
      hook: "Trên bàn có một quả cam. Nam nói: 'Quả cam này nặng 200 gram'. Minh nói: 'Quả cam này ngon nhất thế giới!'. Theo con, câu nói nào có thể dùng cân để kiểm chứng, còn câu nào thì mỗi người có thể nghĩ một kiểu?",
      theory: [
        "Sự thật (Fact): Là điều có thật, ai kiểm tra, đếm hoặc đo cũng ra kết quả giống nhau.",
        "Ý kiến (Opinion): Là cảm nhận hoặc suy nghĩ riêng của một người — người khác có quyền nghĩ khác.",
        "Bí kíp Thám tử: Trước khi cãi nhau hoặc tin ngay lời đồn, hãy hỏi: 'Đây là Sự thật hay chỉ là Ý kiến?'"
      ],
      girl6Note: "Bố mẹ đọc to từng câu và đố bé giơ tay: 'Đếm được là Sự thật, thích hay không thích là Ý kiến nhé!'",
      visualStory: "Ở lớp, An chạy tới nói: 'Đừng chơi với bạn mới, bạn ấy kiêu lắm!'. Nhưng sự thật là bạn mới chỉ đứng im ở góc lớp ôm cặp vì đang hồi hộp ngày đầu đi học. 'Chưa nói chuyện' là SỰ THẬT, còn 'kiêu lắm' chỉ là ĐOÁN MÒ (Ý kiến)!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Câu nào sau đây là SỰ THẬT?",
          options: [
            { text: "Món phở ngon hơn hẳn bún chả.", best: false, feedback: "Đây là cảm nhận khẩu vị của từng người (Ý kiến). Có bạn lại thích bún chả hơn đấy!" },
            { text: "Hôm nay lớp 3A có 32 bạn đi học.", best: true, feedback: "Một nhận xét rất sắc bén! (+15 điểm Thám tử) Vì ta có thể đếm từng bạn để kiểm chứng rõ ràng." },
            { text: "Môn Toán khó hơn môn Tiếng Việt.", best: false, feedback: "Mỗi bạn thấy một môn dễ hoặc khó khác nhau — nên đây là Ý kiến nhé." }
          ]
        },
        {
          category: "empathy",
          points: 15,
          q: "Bạn Khoa nói: 'Bộ phim siêu nhân này chán òm!', nhưng con lại thấy rất hay. Cách nói nào thể hiện con vừa tự tin vừa tôn trọng bạn?",
          options: [
            { text: "Cãi thật to bắt Khoa phải công nhận phim hay.", best: false, feedback: "Nếu ép bạn nghĩ giống mình, cả hai sẽ mất vui vì cảm nhận phim hay/chán là Ý kiến riêng." },
            { text: "Mỉm cười hỏi: 'Ồ, tớ lại thích đoạn cuối lắm! Vì sao cậu thấy đoạn đầu chưa hay vậy?'", best: true, feedback: "Tuyệt vời! (+15 điểm Thấu hiểu) Con vừa tôn trọng ý kiến khác biệt, vừa mở ra cuộc trò chuyện thú vị." },
            { text: "Giận Khoa và không chơi chung nữa.", best: false, feedback: "Không cần giận đâu, bạn thân vẫn có thể thích những bộ phim khác nhau mà!" }
          ]
        },
        {
          category: "kindness",
          points: 15,
          q: "Nếu nghe ai đó nói: 'Bạn lớp bên cạnh xấu tính lắm', Thám tử nhí làm gì đầu tiên?",
          options: [
            { text: "Kể lại ngay cho cả nhóm cùng nghe.", best: false, feedback: "Truyền tin chưa kiểm chứng rất dễ làm oan một người bạn vô tội." },
            { text: "Hỏi lại nhẹ nhàng: 'Cụ thể bạn ấy đã làm việc gì thế?'", best: true, feedback: "Rất bản lĩnh! (+15 điểm Nhân ái) Tìm Sự thật trước khi đánh giá người khác là dấu hiệu của người công bằng." },
            { text: "Tin luôn vì người kể là bạn thân của mình.", best: false, feedback: "Ngay cả bạn thân đôi khi cũng nhầm lẫn giữa điều nhìn thấy và cảm xúc lúc giận." }
          ]
        }
      ],
      openQuestion: "Hôm nay ở trường hoặc ở nhà có chuyện gì khiến con vui hoặc hơi bực mình? Trong chuyện đó, chi tiết nào là SỰ THẬT (ai cũng thấy) và chi tiết nào là Ý KIẾN/SUY ĐOÁN của con?",
      parentRubric: "Đánh giá 1–5 điểm: Mức 1–2 nếu bé còn gộp cảm xúc vào sự việc ('Bạn ghét con'). Mức 3–4 nếu bé tách được hành động cụ thể khi bố mẹ gợi ý. Mức 5 nếu bé tự phân biệt rõ sự việc và phỏng đoán lý do của bạn.",
      realLifeMission: "Nhiệm vụ 2 phút ngoài đời: Trong bữa cơm tối nay, hãy nghe xem ai nói 1 câu là 'Sự thật' và 1 câu là 'Ý kiến' rồi chỉ ra cho cả nhà cùng cười nhé!"
    },

    {
      id: "day2",
      week: 1,
      order: 2,
      topicKey: "doc-vi-cam-xuc-ban-moi",
      minAge: 6,
      maxAge: 13,
      tags: ["empathy", "social"],
      dayLabel: "Bài 2",
      pillar: "Tâm lý học xã hội",
      pillarColor: "rose",
      title: "Đọc vị Cảm xúc: Vì sao bạn mới hay im lặng?",
      durationWeekday: 15,
      durationWeekend: 30,
      hasOpenQuestion: false,
      image: "assets/images/lesson2_empathy_emotions.jpg",
      imageCaption: "Bạn mới chuyển trường đang ôm chặt cặp sách vì hồi hộp. Một cái vẫy tay ấm áp có thể thay đổi cả ngày của bạn ấy.",
      hook: "Tại sao đôi khi một bạn trông có vẻ mặt 'lạnh lùng, khó gần', nhưng thực ra bên trong tim bạn ấy lại đang đập thình thịch vì sợ hãi?",
      theory: [
        "Cảm xúc giống như tảng băng: bên ngoài chỉ thấy vẻ im lặng, bên trong có thể là lo lắng, xấu hổ hoặc nhớ nhà.",
        "Ngôn ngữ cơ thể (ánh mắt nhìn xuống, ôm chặt cặp, khoanh tay) thường nói thật cảm xúc hơn cả lời nói.",
        "Sự chủ động chào hỏi của con là 'chiếc cầu' an toàn nhất giúp người khác bớt cô đơn."
      ],
      girl6Note: "Bố mẹ cùng bé tập diễn tả 3 khuôn mặt: Vui vẻ - Hồi hộp - Buồn bã trước gương.",
      visualStory: "Sáng thứ Hai, bạn Minh mới chuyển đến lớp. Minh ngồi im lặng nhìn xuống bàn. Nếu cả lớp nghĩ Minh 'chảnh' và tránh xa, Minh sẽ càng thu mình lại. Nhưng khi An bước tới mỉm cười chào hỏi, đôi vai Minh thả lỏng ngay lập tức.",
      quiz: [
        {
          category: "empathy",
          points: 15,
          q: "Khi thấy một bạn đứng một mình ở góc sân trường, tay ôm chặt áo khoác và nhìn xuống đất, bạn ấy có thể đang cảm thấy gì nhất?",
          options: [
            { text: "Đang thấy rất tự hào và muốn ra lệnh cho mọi người.", best: false, feedback: "Người tự tin thường ngẩng cao đầu và ánh mắt cởi mở hơn." },
            { text: "Đang hơi hồi hộp, ngại ngùng hoặc chưa quen ai.", best: true, feedback: "Một góc nhìn rất tinh tế! (+15 điểm Thấu hiểu) Con đã đọc được ngôn ngữ cơ thể rất nhạy bén." },
            { text: "Đang giận dữ muốn đánh nhau.", best: false, feedback: "Tư thế thu mình, nhìn xuống thường là dấu hiệu của sự rụt rè hoặc buồn bã." }
          ]
        },
        {
          category: "kindness",
          points: 15,
          q: "Cách nào giúp bạn mới cảm thấy dễ chịu nhất mà không bị ngượng?",
          options: [
            { text: "Kéo cả nhóm 10 người chạy lại vây quanh hỏi dồn dập.", best: false, feedback: "Đông người quá đột ngột có thể khiến bạn đang ngại bị choáng ngợp hơn." },
            { text: "Một mình hoặc cùng 1 bạn lại gần mỉm cười: 'Chào cậu, tớ là An, chỗ này còn trống nè!'", best: true, feedback: "Tuyệt vời! (+15 điểm Nhân ái) Nhẹ nhàng, vừa đủ và chân thành." },
            { text: "Đứng từ xa nhìn rồi thì thầm đoán tên bạn ấy.", best: false, feedback: "Nhìn và thì thầm dễ làm bạn mới tưởng mình đang bị chê cười." }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ ngoài đời: Hôm nay hãy thử quan sát nét mặt của Bố hoặc Mẹ lúc đi làm về xem đang vui, mệt hay suy tư, rồi hỏi một câu quan tâm nhé!"
    },

    {
      id: "day3",
      week: 1,
      order: 3,
      topicKey: "dat-cau-hoi-tai-sao-va-neu-thi-sao",
      minAge: 6,
      maxAge: 14,
      tags: ["curiosity", "debate", "perspective"],
      dayLabel: "Bài 3",
      pillar: "Kích thích tò mò",
      pillarColor: "amber",
      title: "Chiếc chìa khóa vạn năng: 'Tại sao?' & 'Nếu… thì sao?'",
      durationWeekday: 20,
      durationWeekend: 35,
      hasOpenQuestion: true,
      image: "assets/images/lesson3_curiosity_questions.jpg",
      imageCaption: "Người giỏi ngành Xã hội không phải người thuộc nhiều đáp án nhất, mà là người biết đặt những câu hỏi hay nhất!",
      hook: "Tại sao nắp cống ngoài đường thường có hình tròn chứ không phải hình vuông? Và tại sao đèn giao thông lại chọn màu Đỏ - Vàng - Xanh mà không phải Tím - Hồng?",
      theory: [
        "Câu hỏi 'Tại sao?' giúp ta hiểu nguyên nhân gốc rễ đằng sau quy tắc của con người.",
        "Câu hỏi 'Nếu… thì sao?' giúp ta tưởng tượng trước hậu quả trước khi hành động.",
        "Không có câu hỏi ngốc nghếch — chỉ có câu hỏi chưa được nghĩ kỹ để hỏi rõ hơn."
      ],
      girl6Note: "Chơi trò 'Vì sao thế nhỉ?' — Bé được quyền hỏi bố mẹ 3 câu hỏi tò mò bất kỳ về thế giới xung quanh.",
      visualStory: "Ở công viên, thấy bảng 'Không giẫm lên cỏ'. Nhiều bạn chỉ nhìn rồi đi qua. Nhưng Thám tử Nhí tự hỏi: 'Tại sao người ta lại trồng cỏ ở đây mà không cho giẫm? Nếu tất cả 100 người cùng giẫm lên mỗi ngày thì tháng sau công viên sẽ ra sao?' — Thế là con tự hiểu ý thức cộng đồng mà không cần ai quát mắng!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Theo con, vì sao trường học thường quy định các bạn xếp hàng khi lấy cơm trưa hoặc lên xe buýt?",
          options: [
            { text: "Chỉ để thầy cô khỏi phải nói nhiều.", best: false, feedback: "Thử nghĩ sâu hơn xem: nếu không xếp hàng thì chuyện gì xảy ra cho các bạn nhỏ hơn?" },
            { text: "Để mọi người đến trước được phục vụ trước công bằng, và không ai bị xô đẩy ngã đau.", best: true, feedback: "Xuất sắc! (+15 điểm Thám tử) Con đã nhìn thấy mục đích Công bằng và An toàn đằng sau một quy tắc." },
            { text: "Vì nhìn hàng thẳng cho đẹp mắt thôi.", best: false, feedback: "Đẹp mắt chỉ là phụ, lý do chính liên quan đến an toàn và công bằng cho mọi người." }
          ]
        },
        {
          category: "empathy",
          points: 15,
          q: "Câu hỏi 'Nếu… thì sao?' nào giúp con tránh làm bạn buồn?",
          options: [
            { text: "'Nếu mình lấy giấu cục tẩy của bạn để trêu, lát nữa bạn khóc thì sao?'", best: true, feedback: "Một ý rất hay! (+15 điểm Thấu hiểu) Nghĩ trước hậu quả cảm xúc giúp ta trở thành người tử tế và sâu sắc." },
            { text: "'Nếu mình ăn hết cái bánh này thì có no không?'", best: false, feedback: "Câu này cũng thú vị, nhưng chưa liên quan đến cảm xúc của bạn bè." }
          ]
        }
      ],
      openQuestion: "Con hãy đặt 1 câu hỏi 'Tại sao' về một điều con thấy lạ ở trường, ngoài đường hoặc trong gia đình — và thử tự đoán xem câu trả lời là gì nhé!",
      parentRubric: "Đánh giá 1–5 điểm: Chấm cao (4–5đ) nếu con biết tự đưa ra ít nhất 1 giả thuyết hợp lý cho câu hỏi của chính mình thay vì chỉ hỏi trống không.",
      realLifeMission: "Nhiệm vụ cuối tuần: Hỏi Ông/Bà hoặc Bố/Mẹ một câu chuyện ngày xưa khi bằng tuổi con!"
    },

    {
      id: "day4",
      week: 1,
      order: 4,
      topicKey: "ap-luc-dam-dong-la-ban-ben-trong",
      minAge: 7,
      maxAge: 16,
      tags: ["peer_pressure", "boundaries", "ethics"],
      dayLabel: "Bài 4",
      pillar: "Bản lĩnh & Tâm lý nhóm",
      pillarColor: "violet",
      title: "La bàn bên trong: Khi cả nhóm rủ làm điều chưa đúng",
      durationWeekday: 15,
      durationWeekend: 30,
      hasOpenQuestion: false,
      image: "assets/images/lesson4_peer_pressure.jpg",
      imageCaption: "Khi bạn bè rủ rê trêu chọc người khác, người bản lĩnh dừng lại một nhịp để nghe La bàn bên trong mình.",
      hook: "Thử nghiệm có thật: Nếu 9 người trong phòng cùng chỉ vào một cây màu xanh và nói 'Nó màu tím!', rất nhiều người thứ 10 dù nhìn rõ màu xanh vẫn nói theo là màu tím! Vì sao lại thế?",
      theory: [
        "Áp lực đám đông (Peer Pressure): Con người rất sợ bị lẻ loi nên hay làm theo số đông dù biết chưa đúng.",
        "Số đông không phải lúc nào cũng đúng: Một việc sai dù có 10 người làm vẫn là sai.",
        "Cách từ chối ngầu nhất: Dùng giọng bình tĩnh, không cần mắng bạn, chỉ nói rõ lựa chọn của mình."
      ],
      girl6Note: "Bố mẹ đóng vai bạn rủ bé làm 1 trò nghịch (ví dụ: vẽ lên tường) để bé tập nói 'Không, tớ không làm thế đâu' với giọng vui vẻ nhưng dứt khoát.",
      visualStory: "Giờ ra chơi, hai bạn rủ Nam giấu cặp sách của một bạn nhỏ hơn để trêu. Nam sợ nếu không làm theo sẽ bị chê là 'nhát'. Nhưng Nam nhớ tới La bàn bên trong: 'Làm bạn nhỏ khóc là không công bằng'. Nam nói gọn: 'Tớ không chơi trò đó đâu, ra đá cầu đi!' — Thế là một bạn khác cũng nghe theo Nam!",
      quiz: [
        {
          category: "curiosity",
          points: 20,
          q: "Khi bạn bè rủ con làm một việc có thể làm hại người khác và nói 'Không dám làm là đồ nhát gan!', phản ứng nào chứng tỏ con THỰC SỰ dũng cảm?",
          options: [
            { text: "Làm theo ngay để chứng minh mình không nhát.", best: false, feedback: "Làm điều sai vì sợ bị chê thực ra là đang bị người khác điều khiển đấy." },
            { text: "Bình tĩnh nói: 'Tớ không thấy trò này vui, tớ sang kia chơi xích đu đây.'", best: true, feedback: "Quá bản lĩnh! (+20 điểm Phản biện & Nhân ái) Dũng cảm là dám giữ đúng giá trị của mình dù đứng một mình." },
            { text: "Đứng im nhìn và cười hùa theo cho đỡ bị để ý.", best: false, feedback: "Im lặng cười hùa vẫn tiếp tay làm bạn kia tổn thương." }
          ]
        },
        {
          category: "empathy",
          points: 15,
          q: "Vì sao Nam chỉ cần nói 'Tớ không chơi trò đó đâu' mà bạn khác cũng đổi ý theo?",
          options: [
            { text: "Vì trong nhóm thường có bạn cũng thấy sai nhưng đang ngại làm người đầu tiên lên tiếng!", best: true, feedback: "Một góc nhìn rất sâu sắc! (+15 điểm Tâm lý xã hội) Chỉ cần 1 người giữ vững la bàn, những người khác sẽ có thêm can đảm." },
            { text: "Vì Nam to khỏe nhất lớp.", best: false, feedback: "Sức mạnh của sự điềm tĩnh và lẽ phải mạnh hơn cơ bắp nhiều lần." }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ: Kể cho Bố/Mẹ nghe 1 lần con từng tự quyết định khác với số đông và thấy tự hào."
    },

    {
      id: "day5",
      week: 1,
      order: 5,
      topicKey: "long-tot-co-ranh-gioi-chia-se-thong-minh",
      minAge: 5,
      maxAge: 14,
      tags: ["boundaries", "ethics", "empathy"],
      dayLabel: "Bài 5",
      pillar: "Đạo đức & Nhân đạo",
      pillarColor: "green",
      title: "Lòng tốt có ranh giới: Chia sẻ thông minh",
      durationWeekday: 15,
      durationWeekend: 30,
      hasOpenQuestion: true,
      image: "assets/images/lesson6_kindness_boundaries.jpg",
      imageCaption: "Chia sẻ khiến cả hai cùng vui, nhưng giúp đỡ vẫn cần tôn trọng sự đồng ý và công bằng.",
      hook: "Nếu một bạn luôn quên mang bút và ngày nào cũng đòi mượn bút mới của con rồi làm mất, con có phải cho mượn mãi mới là 'người tốt' không?",
      theory: [
        "Lòng nhân ái là muốn người khác tốt lên, không phải để người khác lợi dụng hoặc làm mình thiệt thòi mãi.",
        "Chia sẻ tự nguyện khác với bị ép buộc: Đồ của con, con có quyền đồng ý hoặc hẹn thời gian trả lại.",
        "Giúp đỡ thông minh: Thay vì làm hộ mãi, có thể nhắc bạn cách tự chuẩn bị vào tối hôm trước!"
      ],
      girl6Note: "Thực hành câu nói lịch sự: 'Tớ cho cậu mượn màu đỏ 5 phút nhé, xong cậu trả lại vào hộp giúp tớ nha!'",
      visualStory: "Anh Hai và Em Gái cùng vẽ tranh. Em Gái thích tất cả bút màu của anh nhưng hay làm rơi gãy. Thay vì quát em hoặc đưa hết rồi ấm ức, Anh Hai chia ra: 'Anh để hộp màu ở giữa, hai anh em dùng chung từng cây, dùng xong mình cắm lại hộp nhé!'",
      quiz: [
        {
          category: "kindness",
          points: 20,
          q: "Bạn Hùng hay quên làm bài tập và sáng nào cũng đòi chép bài của con. Nếu con muốn thực sự tốt với Hùng, con nên làm gì?",
          options: [
            { text: "Đưa vở cho chép luôn cho nhanh đỡ mất lòng.", best: false, feedback: "Cho chép bài làm Hùng không hiểu bài và ngày càng ỷ lại — đó chưa phải giúp bạn tốt lên." },
            { text: "Từ chối chép bài, nhưng bảo: 'Ra chơi tớ chỉ cho cậu cách làm bài này trong 5 phút nhé!'", best: true, feedback: "Tuyệt đỉnh nhân ái & trí tuệ! (+20 điểm Nhân ái) Giữ ranh giới đúng đắn mà vẫn hết lòng giúp bạn tiến bộ." },
            { text: "Mắng Hùng lười biếng trước mặt cả lớp.", best: false, feedback: "Làm bạn xấu hổ trước đám đông không giúp bạn sửa sai mà chỉ tạo thù ghét." }
          ]
        }
      ],
      openQuestion: "Theo con, sự khác nhau giữa 'Tốt bụng thông minh' và 'Cả nể chịu thiệt' là gì? Con đã bao giờ gặp tình huống khó nói lời từ chối chưa?",
      parentRubric: "Đánh giá 1–5 điểm: Quan sát xem con có hiểu được rằng nói 'Không' một cách lịch sự không làm con trở thành người xấu.",
      realLifeMission: "Nhiệm vụ: Hôm nay hãy cùng em (hoặc bố mẹ) chia sẻ một việc nhà nhỏ và nói lời cảm ơn nhau thật rõ ràng!"
    },

    {
      id: "teen_bias_1",
      topicKey: "thien-kien-xac-nhan-va-tin-gia",
      minAge: 11,
      maxAge: 18,
      tags: ["fact_opinion", "debate", "perspective"],
      dayLabel: "Nâng cao (11–18t)",
      pillar: "Tâm lý học Nhận thức",
      pillarColor: "violet",
      title: "Cái bẫy 'Thiên kiến Xác nhận' & Tin giả trên mạng",
      durationWeekday: 25,
      durationWeekend: 45,
      hasOpenQuestion: true,
      image: "assets/images/lesson3_curiosity_questions.jpg",
      imageCaption: "Bộ não có xu hướng chỉ tìm và tin những thông tin khớp với định kiến có sẵn của chính mình.",
      hook: "Vì sao hai người cùng đọc một bài báo về cùng một sự kiện xã hội, nhưng mỗi người lại rút ra hai kết luận hoàn toàn trái ngược nhau và đều tin chắc mình đúng?",
      theory: [
        "Thiên kiến xác nhận (Confirmation Bias): Não người thích cảm giác mình đúng nên tự động lọc bỏ bằng chứng trái chiều.",
        "Thuật toán mạng xã hội khuếch đại thiên kiến này bằng cách liên tục đề xuất nội dung bạn thích xem.",
        "Kỹ thuật 'Luật sư của phe đối lập': Trước khi kết luận một vấn đề xã hội, hãy thử tự viết ra 2 lý lẽ mạnh nhất của phe ngược lại."
      ],
      visualStory: "Một bài đăng giật tít gay gắt về một sự việc ở trường học được chia sẻ 5.000 lượt chỉ sau 1 giờ. Người có tư duy phản biện dừng lại kiểm tra nguồn gốc, bối cảnh đầy đủ và nghe tiếng nói từ cả hai phía trước khi bấm nút chia sẻ.",
      quiz: [
        {
          category: "curiosity",
          points: 20,
          q: "Dấu hiệu nào cho thấy một người đang bị 'Thiên kiến xác nhận' chi phối?",
          options: [
            { text: "Chỉ đọc các bình luận đồng tình với mình và chặn mọi góc nhìn khác mà không kiểm chứng nguồn tin.", best: true, feedback: "Một phát hiện rất sắc sảo! (+20 điểm Phản biện) Đây là vòng lặp dễ khiến ta mất đi cái nhìn khách quan nhất." },
            { text: "Đặt câu hỏi về nguồn dữ liệu của cả hai phía trước khi phát biểu.", best: false, feedback: "Đó lại là biểu hiện rất tốt của tư duy phản biện tỉnh táo." }
          ]
        }
      ],
      openQuestion: "Hãy kể một lần bạn từng tin chắc một điều gì đó (về một người bạn hoặc một tin tức trên mạng), nhưng sau khi tìm hiểu kỹ lại nhận ra sự thật khác đi.",
      parentRubric: "Đánh giá 1–5 sao: Đánh giá cao sự trung thực trí tuệ (dám thừa nhận mình từng đoán sai và rút ra bài học kiểm chứng).",
      realLifeMission: "Nhiệm vụ: Chọn 1 tin tức nóng trong tuần và cùng bố/mẹ kiểm tra ít nhất 2 nguồn báo chính thống khác nhau."
    },

    {
      id: "teen_ethics_2",
      topicKey: "tien-thoai-luong-nan-dao-duc-hau-qua-bac-hai",
      minAge: 14,
      maxAge: 18,
      tags: ["ethics", "debate", "perspective"],
      dayLabel: "Nâng cao (14–18t)",
      pillar: "Đạo đức & Tư duy Hệ thống",
      pillarColor: "blue",
      title: "Tiến thoái lưỡng nan Đạo đức & Hậu quả bậc hai",
      durationWeekday: 30,
      durationWeekend: 50,
      hasOpenQuestion: true,
      image: "assets/images/lesson4_peer_pressure.jpg",
      imageCaption: "Trong ngành Xã hội, nhiều quyết định không phải chọn giữa 'Trắng và Đen', mà là cân bằng giữa các giá trị xung đột.",
      hook: "Một quyết định tưởng chừng giúp đỡ người yếu thế ngay lập tức (hậu quả bậc 1), nhưng 1 năm sau lại vô tình khiến họ mất động lực tự lập (hậu quả bậc 2). Làm sao đánh giá một chính sách nhân đạo thực sự?",
      theory: [
        "Hậu quả bậc 1 là kết quả thấy ngay trước mắt; Hậu quả bậc 2 là chuỗi tác động dài hạn phía sau.",
        "Lòng nhân đạo trưởng thành kết hợp giữa Trái tim ấm (đồng cảm) và Cái đầu lạnh (tư duy hệ thống).",
        "Mọi giải pháp xã hội bền vững đều hướng tới việc trao quyền và tôn trọng phẩm giá con người."
      ],
      visualStory: "Nhóm thiện nguyện học sinh muốn giúp các em nhỏ vùng cao. Thay vì chỉ tặng bánh kẹo ăn trong 1 ngày, nhóm khảo sát nhu cầu thật để xây tủ sách và hướng dẫn kỹ năng tự học lâu dài.",
      quiz: [
        {
          category: "kindness",
          points: 20,
          q: "Câu hỏi nào thể hiện tư duy 'Hậu quả bậc hai' khi làm dự án cộng đồng?",
          options: [
            { text: "Hành động hỗ trợ hôm nay sẽ giúp người nhận tự chủ tốt hơn sau 6 tháng nữa, hay khiến họ lệ thuộc thêm?", best: true, feedback: "Xuất sắc! (+20 điểm Nhân ái & Hệ thống) Đây là nền tảng của công tác xã hội và chính sách công hiện đại." },
            { text: "Chụp ảnh phát quà góc nào cho đẹp để đăng lên mạng?", best: false, feedback: "Đặt hình ảnh bản thân lên trên phẩm giá người nhận sẽ làm mất ý nghĩa nhân đạo." }
          ]
        }
      ],
      openQuestion: "Nếu bạn được thiết kế một dự án nhỏ giúp ích cho trường học hoặc khu phố với ngân sách 2 triệu đồng, bạn sẽ chọn làm gì để tạo tác động lâu dài nhất?",
      parentRubric: "Đánh giá 1–5 sao: Khuyến khích khả năng phân tích nhu cầu thật, tính khả thi và tác động lâu dài của ý tưởng.",
      realLifeMission: "Nhiệm vụ cuối tuần: Thảo luận cùng gia đình về một vấn đề xã hội gần gũi (rác thải, giao thông, văn hóa ứng xử) theo cả Hậu quả bậc 1 và bậc 2."
    }
  ],

  moneySeriesLessons: [
    {
      id: "money1",
      topicKey: "dong-tien-can-thiet-vs-mong-muon",
      minAge: 6,
      maxAge: 18,
      tags: ["money", "fact_opinion"],
      dayLabel: "Chuyên đề Tiền • Bài 1",
      pillar: "Đồng tiền & Tư duy giá trị",
      pillarColor: "amber",
      title: "Tại sao có Đồng tiền? (Cần thiết vs Mong muốn)",
      durationWeekday: 15,
      durationWeekend: 25,
      hasOpenQuestion: false,
      isCustomAdded: true,
      image: "assets/images/lesson5_money_needs_wants.jpg",
      imageCaption: "Giỏ bên trái là những thứ CẦN THIẾT để sống và học tập. Giỏ bên phải là những thứ MONG MUỐN thêm cho vui.",
      hook: "Ngày xưa khi chưa có tiền, nếu bác nông dân có 1 con bò nhưng chỉ muốn mua 1 đôi dép, chẳng lẽ bác phải cắt nửa con bò để đổi dép sao?!",
      theory: [
        "Lý do dùng tiền: Tiền ra đời như một 'phiếu trao đổi chung' giúp con người đổi hàng hóa, thức ăn và dịch vụ dễ dàng, công bằng.",
        "Đồ CẦN THIẾT (Needs): Cơm ăn, nước uống, quần áo đủ ấm, sách vở đi học — thiếu sẽ ảnh hưởng sức khỏe và học tập.",
        "Đồ MONG MUỐN (Wants): Đồ chơi siêu nhân thứ 5, kẹo ngọt, sticker lấp lánh — có thì vui, chưa có cũng không sao."
      ],
      girl6Note: "Bố mẹ chỉ vào 3 món đồ trong phòng và đố bé món nào là 'Cần để khỏe/học', món nào là 'Thích thêm'.",
      visualStory: "An được lì xì 50.000đ. Đi siêu thị, An thấy món đồ chơi phát sáng rất bắt mắt nhưng cũng nhớ bình nước đi học của mình vừa bị nứt. Khi đặt hai thứ lên bàn cân 'Cần vs Muốn', An biết mình nên ưu tiên gì trước.",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Theo con, mục đích chính của đồng tiền là gì?",
          options: [
            { text: "Để tích thật nhiều khoe với bạn bè xem ai giàu hơn.", best: false, feedback: "Tiền dùng để khoe khoang sẽ biến con người thành nô lệ của sự so sánh." },
            { text: "Là công cụ trao đổi giá trị giúp mọi người mua được thứ mình cần và trả công cho người lao động.", best: true, feedback: "Một góc nhìn rất vững vàng! (+15 điểm Thám tử) Tiền là công cụ phục vụ cuộc sống, không phải thước đo giá trị con người." }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Món nào thuộc nhóm CẦN THIẾT (Needs)?",
          options: [
            { text: "Đôi giày thể thao mới vừa chân để chạy giờ Thể dục.", best: true, feedback: "Một lựa chọn rất hợp lý! (+15 điểm Phản biện) Giày vừa chân bảo vệ sức khỏe khi vận động." },
            { text: "Chiếc móc khóa hình rồng phiên bản giới hạn vì bạn lớp bên cũng có.", best: false, feedback: "Đây là Mong muốn (lại còn bị ảnh hưởng bởi sự so sánh với bạn nữa đấy!)." }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ: Lần tới đi siêu thị cùng Bố/Mẹ, con hãy chọn ra 2 món 'Cần thiết' và tự kiềm chế không mua 1 món 'Mong muốn' nhé!"
    },

    {
      id: "money2",
      topicKey: "nguon-goc-dong-tien-quy-tac-3-hu",
      minAge: 7,
      maxAge: 18,
      tags: ["money", "boundaries"],
      dayLabel: "Chuyên đề Tiền • Bài 2",
      pillar: "Quản lý tiền thông minh",
      pillarColor: "green",
      title: "Tiền từ đâu ra? & Bí mật 3 Chiếc Hũ",
      durationWeekday: 15,
      durationWeekend: 25,
      hasOpenQuestion: false,
      isCustomAdded: true,
      image: "assets/images/lesson5_money_needs_wants.jpg",
      imageCaption: "Biết chia tiền vào 3 mục đích (Chi tiêu – Tiết kiệm – Chia sẻ) giúp con làm chủ đồng tiền từ nhỏ.",
      hook: "Bố mẹ chỉ cần bấm điện thoại hoặc quẹt thẻ là mua được đồ, vậy có phải tiền tự mọc ra trong chiếc thẻ nhựa không?",
      theory: [
        "Nguồn gốc của tiền: Tiền đến từ sức lao động, thời gian, trí tuệ và việc tạo ra giá trị giúp ích cho xã hội của Bố Mẹ.",
        "Quy tắc 3 Hũ: (1) Hũ Tiêu dùng nhỏ, (2) Hũ Tiết kiệm cho mục tiêu lớn, (3) Hũ Chia sẻ giúp người cần.",
        "Chờ đợi 48 giờ: Thấy món đồ chơi thích mê? Hãy đợi 2 ngày — nếu 2 ngày sau vẫn còn thích mới cân nhắc dùng hũ Tiết kiệm!"
      ],
      girl6Note: "Cùng bé trang trí 3 lọ/hộp nhỏ bằng giấy màu để tập thói quen bỏ tiền lẻ hoặc sao thưởng.",
      visualStory: "Minh muốn mua bộ cờ vua gỗ giá 150.000đ. Thay vì đòi bố mẹ mua ngay, mỗi tuần Minh bỏ 20.000đ tiền thưởng/lì xì vào hũ Tiết kiệm và 5.000đ vào hũ Chia sẻ. Sau 7 tuần tự mua được bộ cờ, Minh nâng niu nó hơn bất kỳ món đồ nào từng được tặng.",
      quiz: [
        {
          category: "empathy",
          points: 20,
          q: "Quy tắc 'Chờ đợi 48 giờ' giúp con tránh nguy cơ nào khi dùng tiền?",
          options: [
            { text: "Tránh mua đồ theo cơn bốc đồng nhất thời rồi về nhà vứt xó.", best: true, feedback: "Một góc nhìn rất sâu sắc! (+20 điểm Tâm lý học) Quảng cáo và cảm xúc nhất thời hay đánh lừa chúng ta — chờ đợi giúp lý trí quay lại." },
            { text: "Giúp cửa hàng tăng giá lên.", best: false, feedback: "Không đâu, chờ 2 ngày giúp con kiểm tra xem mình có thực sự cần món đó không!" }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ: Hỏi Bố/Mẹ xem công việc hàng ngày của Bố/Mẹ giúp ích gì cho mọi người để nhận lại tiền lương."
    },

    {
      id: "money3",
      topicKey: "loi-ich-nguy-co-dong-tien-tinh-ban",
      minAge: 7,
      maxAge: 18,
      tags: ["money", "ethics", "peer_pressure"],
      dayLabel: "Chuyên đề Tiền • Bài 3",
      pillar: "Lợi ích, Nguy cơ & Đạo đức tiền bạc",
      pillarColor: "rose",
      title: "Lợi ích & Nguy cơ: Đừng để Tiền điều khiển Tình bạn",
      durationWeekday: 20,
      durationWeekend: 35,
      hasOpenQuestion: true,
      isCustomAdded: true,
      image: "assets/images/lesson6_kindness_boundaries.jpg",
      imageCaption: "Tiền giúp làm được nhiều việc tốt, nhưng tình bạn thật sự không thể mua bằng đồ ăn vặt hay quà cáp.",
      hook: "Một bạn mang rất nhiều tiền tiêu vặt đến lớp và nói: 'Ai làm theo lời tớ thì tớ mua trà sữa cho!'. Theo con, đó là tình bạn thật hay đang có nguy cơ gì?",
      theory: [
        "Lợi ích của tiền: Giúp tự lập, thực hiện ước mơ học tập, chăm sóc gia đình và giúp đỡ người khó khăn.",
        "Nguy cơ của tiền ở tuổi học trò: (1) Khoe khoang gây chia rẽ, (2) Dùng tiền 'mua' bạn bè hoặc nịnh bạn giàu, (3) Tiêu xài không kiểm soát hoặc lấy tiền không xin phép.",
        "Nguyên tắc vàng: Con người quý nhau vì tính cách tốt, KHÔNG phải vì ví tiền dày hay mỏng."
      ],
      girl6Note: "Nhấn mạnh bài học nhân cách: Không bao giờ đánh giá bạn qua quần áo đắt hay rẻ.",
      visualStory: "Hùng có nhiều tiền tiêu vặt hay mua kẹo cho nhóm bạn, nhưng cứ ai không nghe lời là Hùng đòi lại hoặc mắng. Dần dần không ai chơi thật lòng với Hùng. Trong khi đó, An không cần mua quà cho ai nhưng luôn biết lắng nghe và công bằng — cả lớp đều quý An.",
      quiz: [
        {
          category: "kindness",
          points: 20,
          q: "Nếu một bạn rủ con làm việc sai (như trêu bạn khác) và hứa 'Tớ cho cậu 20 nghìn mua đồ ăn', con chọn sao?",
          options: [
            { text: "Từ chối thẳng thắn: 'Tớ không làm việc làm tổn thương người khác vì tiền đâu!'", best: true, feedback: "Bản lĩnh tuyệt vời! (+20 điểm Nhân ái & Đạo đức) Giá trị bản thân không bao giờ đem ra bán." },
            { text: "Nhận tiền rồi giả vờ làm nhẹ thôi.", best: false, feedback: "Nhận tiền để làm điều sai sẽ khiến con tự hạ thấp lòng tự trọng của mình." }
          ]
        }
      ],
      openQuestion: "Nếu con có một khoản tiền riêng (ví dụ 100.000đ tiền mừng tuổi), con dự định dùng nó vào những việc gì để vừa có ích cho mình, vừa có ý nghĩa với người khác? Nguy cơ nào con cần tự nhắc mình tránh?",
      parentRubric: "Đánh giá 1–5 điểm: Khích lệ khi con biết nhắc đến cả nhu cầu bản thân lẫn sự tiết kiệm/chia sẻ, và nhận ra không nên khoe khoang hay mua chuộc bạn bè.",
      realLifeMission: "Nhiệm vụ cùng Bố Mẹ: Lập kế hoạch sử dụng tiền lì xì hoặc quỹ 3 hũ cho tháng này."
    }
  ],

  baby9mActivities: [
    {
      title: "Trò chơi 'Gọi tên cảm xúc qua gương'",
      duration: "3 phút",
      desc: "Bế bé trước gương hoặc đối diện mặt bé, biểu cảm rõ 'Vui quá!', 'Ồ ngạc nhiên chưa!', và gọi tên cảm xúc khi bé cười hoặc nhăn mặt. Giúp hình thành nền tảng Thấu hiểu cảm xúc (EQ) từ não bộ sơ khởi."
    },
    {
      title: "Đọc sách vải / tranh tương phản & chỉ tay",
      duration: "5 phút",
      desc: "Cho bé sờ chất liệu và nghe giọng trầm ấm lên xuống của bố/mẹ thay vì xem video. Phát triển vùng ngôn ngữ và sự gắn bó an toàn."
    },
    {
      title: "Trò chơi Ú òa & Khám phá đồ vật an toàn",
      duration: "4 phút",
      desc: "Giấu chiếc lục lạc dưới khăn để bé tự tìm (xây dựng khái niệm 'vật vẫn tồn tại dù khuất mắt' — nền móng đầu tiên của tư duy khám phá)."
    }
  ]
};
