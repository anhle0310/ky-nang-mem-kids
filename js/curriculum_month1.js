// Bộ giáo trình Tháng 1 (Ngày 6 – Ngày 30) dành cho bé 8–10 tuổi (sinh 03/10/2018)
// Ghép cùng 5 ngày nền tảng đầu tiên trong lessons.js tạo thành Lộ trình chuẩn 30 ngày không trùng lặp.
window.Month1ExtraLessons = [
  {
    id: "day6",
    week: 1,
    order: 6,
    topicKey: "nghe-thuat-lang-nghe-chu-dong",
    minAge: 6,
    maxAge: 13,
    tags: ["empathy", "social"],
    dayLabel: "Ngày 6",
    pillar: "Giao tiếp xã hội",
    pillarColor: "rose",
    title: "Nghệ thuật Lắng nghe: Tai nghe lời, Mắt nghe cảm xúc",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson2_empathy_emotions.jpg",
    imageCaption: "Khi con nhìn vào bạn, gật đầu và đợi bạn nói hết câu, bạn sẽ cảm thấy mình được tôn trọng.",
    hook: "Tại sao con người lại có 2 cái tai nhưng chỉ có 1 cái miệng? Nếu bạn đang kể chuyện rất vui mà con vừa nhìn chỗ khác vừa ngắt lời, bạn sẽ nghĩ gì?",
    theory: [
      "Nghe khác với Lắng nghe: Nghe chỉ là âm thanh lọt vào tai; Lắng nghe là đặt cả sự chú ý vào người đang nói.",
      "Quy tắc 3 Không khi lắng nghe: Không cắt lời, Không nhìn màn hình/chỗ khác, Không vội phán xét.",
      "Dấu hiệu người lắng nghe giỏi: Gật đầu và hỏi lại 1 câu nhỏ (VD: 'Rồi sau đó thế nào nữa?')."
    ],
    visualStory: "Giờ ra chơi, Minh hào hứng kể về chú chó mới nuôi. Tuấn cứ chen ngang: 'Chó nhà tớ to hơn nhiều!' khiến Minh cụt hứng im luôn. Còn An nhìn thẳng vào mắt Minh hỏi: 'Nó tên gì thế? Có hay vẫy đuôi không?' — Minh kể say sưa cả 5 phút và quý An cực kỳ.",
    quiz: [
      {
        category: "empathy",
        points: 15,
        q: "Bạn đang kể một chuyện buồn vì bị điểm kém. Cách lắng nghe nào giúp bạn cảm thấy dễ chịu nhất?",
        options: [
          { text: "Nói ngay: 'Trời ơi bài đó dễ ợt mà cậu cũng làm sai!'", best: false, feedback: "Chê bai khi bạn đang buồn sẽ làm bạn xấu hổ và không muốn tâm sự nữa." },
          { text: "Ngồi nghe hết câu rồi nói: 'Chắc cậu đang buồn lắm nhỉ, bài nào làm cậu thấy khó nhất?'", best: true, feedback: "Tuyệt vời! (+15 điểm Thấu hiểu) Con vừa công nhận cảm xúc của bạn vừa mở hướng giúp bạn." },
          { text: "Đổi sang kể ngay chuyện con vừa được 10 điểm.", best: false, feedback: "Khoe thành tích ngay lúc bạn đang buồn khiến bạn thấy mình không được lắng nghe." }
        ]
      },
      {
        category: "curiosity",
        points: 15,
        q: "Khi con muốn góp ý nhưng bạn vẫn đang nói dở câu chuyện, con nên làm gì?",
        options: [
          { text: "Ghi nhớ ý mình trong đầu, đợi bạn dừng lại rồi mới nói.", best: true, feedback: "Một ý rất hay! (+15 điểm Phản biện & Tự chủ) Biết chờ đến lượt là dấu hiệu của người giao tiếp trưởng thành." },
          { text: "Nói to đè lên giọng bạn để khỏi quên ý.", best: false, feedback: "Nói đè khiến cuộc trò chuyện biến thành cuộc cãi vã mất vui." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ 2 phút: Tối nay hãy hỏi Bố hoặc Mẹ 'Hôm nay ở chỗ làm có chuyện gì vui không?' và lắng nghe trọn vẹn không ngắt lời!"
  },

  {
    id: "day7",
    week: 1,
    order: 7,
    topicKey: "chiec-kinh-da-goc-nhin-so-6-va-so-9",
    minAge: 7,
    maxAge: 14,
    tags: ["perspective", "fact_opinion", "curiosity"],
    dayLabel: "Ngày 7 (Cuối tuần)",
    pillar: "Tư duy Đa góc nhìn",
    pillarColor: "blue",
    title: "Chiếc kính Đa góc nhìn: Số 6 hay Số 9?",
    durationWeekday: 20,
    durationWeekend: 30,
    hasOpenQuestion: true,
    image: "assets/images/lesson1_fact_opinion.jpg",
    imageCaption: "Hai người đứng đối diện nhau nhìn một con số vẽ dưới đất: người thấy số 6, người thấy số 9 — cả hai đều không nói dối!",
    hook: "Có một con số vẽ giữa sân. Nam đứng đầu này khẳng định: 'Chắc chắn là số 6!'. Bình đứng đầu kia cãi lại: 'Cậu nhìn nhầm rồi, rõ ràng là số 9!'. Theo con, ai nói dối?",
    theory: [
      "Vị trí đứng khác nhau tạo ra góc nhìn khác nhau — người nghĩ khác con chưa chắc là người xấu hay nói dối.",
      "Đổi chỗ đứng (Đặt mình vào giày người khác): Bước sang vị trí của bạn để xem vì sao bạn lại nghĩ như vậy.",
      "Người thông minh xã hội luôn hỏi: 'Còn góc nhìn nào mình chưa thấy không?'"
    ],
    visualStory: "Trong trận đá bóng, Hùng bảo bóng đã ra ngoài biên, còn Nam bảo bóng vẫn nằm trên vạch. Thay vì cãi nhau ỏm tỏi, trọng tài nhí đề nghị: 'Cậu đứng góc xa, tớ đứng gần vạch — mình hỏi thêm bạn đứng ngay đường biên xem nhé!'. Cả đội phục lăn.",
    quiz: [
      {
        category: "curiosity",
        points: 15,
        q: "Vì sao hai người cùng nhìn một sự việc nhưng lại kể hai phiên bản khác nhau?",
        options: [
          { text: "Vì mỗi người đứng ở góc quan sát khác nhau và chú ý tới chi tiết khác nhau.", best: true, feedback: "Xuất sắc! (+15 điểm Thám tử) Hiểu điều này giúp con không vội kết tội ai nói dối." },
          { text: "Vì chắc chắn có 1 người cố tình bịa chuyện.", best: false, feedback: "Không hẳn đâu, nhiều khi cả hai đều chỉ kể đúng phần mắt mình nhìn thấy thôi!" }
        ]
      },
      {
        category: "empathy",
        points: 15,
        q: "Khi con và em (hoặc bạn) bất đồng ý kiến về luật chơi, câu nói nào thể hiện tư duy Đa góc nhìn?",
        options: [
          { text: "'Để tớ nghe thử cách cậu nghĩ trước, rồi tớ kể cách tớ nhìn nhé!'", best: true, feedback: "Quá đỉnh! (+15 điểm Thấu hiểu) Mở lòng nghe góc nhìn kia là chìa khóa hóa giải mọi tranh cãi." },
          { text: "'Tớ lớn hơn nên cách của tớ mới đúng!'", best: false, feedback: "Tuổi lớn hơn không tự động làm góc nhìn của mình đầy đủ hơn đâu." }
        ]
      }
    ],
    openQuestion: "Hãy kể lại 1 lần con và một người khác (em, bạn, hoặc bố mẹ) từng nghĩ ngược nhau về cùng một chuyện. Nếu bây giờ con đứng sang 'vị trí số 9' của người kia, con thấy họ có lý do gì?",
    parentRubric: "Đánh giá 1–5 điểm: Chấm 4–5 điểm nếu bé giải thích được ít nhất 1 lý do hợp lý từ góc độ của người đối diện.",
    realLifeMission: "Nhiệm vụ cuối tuần: Vẽ số 6/9 ra tờ giấy đặt giữa bàn ăn và đố cả nhà cùng chơi trò đổi chỗ nhìn!"
  },

  {
    id: "day8",
    week: 2,
    order: 8,
    topicKey: "quan-ly-con-gian-ky-thuat-dung-3-nhip",
    minAge: 6,
    maxAge: 14,
    tags: ["empathy", "boundaries"],
    dayLabel: "Ngày 8",
    pillar: "Tâm lý học Cảm xúc",
    pillarColor: "rose",
    title: "Cơn giận là 'Đèn đỏ': Kỹ thuật Dừng 3 nhịp",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson4_peer_pressure.jpg",
    imageCaption: "Khi cơn giận bốc lên giống như đèn đỏ giao thông, dừng lại 3 nhịp giúp 'bộ não thông minh' kịp quay lại điều khiển.",
    hook: "Tại sao lúc đang giận dữ, con người rất dễ nói ra những câu làm đau lòng người thân mà chỉ 10 phút sau lại thấy hối hận?",
    theory: [
      "Tức giận không phải điều xấu — đó là tín hiệu báo con thấy bất công hoặc bị chạm ranh giới.",
      "Khi giận quá, 'não cảm xúc' lấn át 'não suy nghĩ' làm ta dễ quát mắng hoặc ném đồ.",
      "Kỹ thuật Dừng 3 nhịp: (1) Hít sâu đếm 1-2-3, (2) Gọi tên cơn giận trong đầu, (3) Nói điều mình muốn bằng giọng bình tĩnh."
    ],
    visualStory: "Em nhỏ vô tình làm đổ mô hình Lego con xếp cả tiếng. Mặt con nóng bừng muốn quát thật to! Nhưng con nhớ tới Đèn đỏ: hít sâu 3 giây rồi nói dứt khoát: 'Anh đang rất tiếc vì mô hình bị đổ. Em lùi ra một bước để anh nhặt lại, lần sau em hỏi trước khi chạm vào nhé!'",
    quiz: [
      {
        category: "empathy",
        points: 15,
        q: "Khi đang cực kỳ bực bội vì bị bạn đụng rơi hộp bút, bước ĐẦU TIÊN theo kỹ thuật Đèn đỏ là gì?",
        options: [
          { text: "Đẩy lại bạn ngay lập tức cho đỡ tức.", best: false, feedback: "Hành động lúc đèn đỏ dễ biến sự cố vô tình thành đánh nhau và cả hai đều bị phạt." },
          { text: "Dừng lại hít sâu 3 nhịp để kiểm tra xem bạn vô tình hay cố ý.", best: true, feedback: "Rất bản lĩnh! (+15 điểm Thấu hiểu) Làm chủ 3 giây đầu giúp con làm chủ cả tình huống." },
          { text: "Khóc toáng lên rồi bỏ chạy khỏi lớp.", best: false, feedback: "Con có thể bình tĩnh lại rồi nói rõ cảm giác của mình với bạn." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Thử tập hít vào 3 giây – thở ra 3 giây cùng Bố/Mẹ ngay lúc vui để khi giận bộ não nhớ cách dùng!"
  },

  {
    id: "day9",
    week: 2,
    order: 9,
    topicKey: "loi-xin-loi-chan-thanh-3-phan",
    minAge: 6,
    maxAge: 14,
    tags: ["ethics", "social", "empathy"],
    dayLabel: "Ngày 9",
    pillar: "Nhân cách & Giao tiếp",
    pillarColor: "green",
    title: "Lời xin lỗi của Người bản lĩnh (Công thức 3 phần)",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson6_kindness_boundaries.jpg",
    imageCaption: "Dám nhận sai không làm con nhỏ bé đi — ngược lại, đó là dấu hiệu của người mạnh mẽ và đáng tin cậy.",
    hook: "Nếu ai đó lỡ làm rách vở của con rồi chỉ nói cộc lốc 'Xin lỗi được chưa?!' và bỏ đi, con có thấy dễ chịu hơn không? Vì sao?",
    theory: [
      "Xin lỗi qua loa cho xong chuyện không giúp hàn gắn tình bạn.",
      "Công thức Xin lỗi 3 phần: (1) Nhận rõ lỗi cụ thể, (2) Hiểu cảm giác của người kia, (3) Đề xuất cách sửa chữa.",
      "Không thêm chữ 'NHƯNG tại cậu...' vào sau lời xin lỗi!"
    ],
    visualStory: "Khoa lỡ đá bóng trúng làm rơi hộp sữa của Minh. Thay vì đổ lỗi 'Tại cậu đứng gần sân!', Khoa chạy lại nói: 'Tớ xin lỗi vì đá mạnh làm rơi sữa của cậu. Chắc cậu tiếc lắm. Để tớ nhặt rác giúp và chia nửa hộp sữa của tớ cho cậu nhé!'",
    quiz: [
      {
        category: "kindness",
        points: 15,
        q: "Lời xin lỗi nào sau đây đủ cả 3 phần chân thành nhất?",
        options: [
          { text: "'Tớ xin lỗi nhưng tại cậu để bút ở mép bàn nên mới rơi!'", best: false, feedback: "Có chữ 'nhưng tại cậu' là đang đổ lỗi chứ chưa thực sự nhận trách nhiệm." },
          { text: "'Tớ xin lỗi vì lúc nãy lỡ quát cậu làm cậu buồn. Lần sau tớ sẽ nói nhỏ nhẹ hơn.'", best: true, feedback: "Xuất sắc! (+15 điểm Nhân ái) Rõ ràng, chân thành và thể hiện cam kết sửa đổi." },
          { text: "'Thôi xin lỗi nhé, đừng nhắc nữa!'", best: false, feedback: "Giọng điệu vội vàng khiến người nghe cảm giác bạn chỉ muốn cho qua chuyện." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Tự nhớ xem tuần này mình có lỡ nói nặng lời với ai trong nhà không — nếu có, thử tặng họ 1 lời xin lỗi 3 phần nhé!"
  },

  {
    id: "day10",
    week: 2,
    order: 10,
    topicKey: "ung-xu-khi-bi-treu-choc-o-truong",
    minAge: 7,
    maxAge: 14,
    tags: ["boundaries", "peer_pressure", "empathy"],
    dayLabel: "Ngày 10",
    pillar: "Tâm lý học Xã hội",
    pillarColor: "violet",
    title: "Khi con bị trêu chọc: Giữ bình tĩnh hay Nổi nóng?",
    durationWeekday: 15,
    durationWeekend: 30,
    hasOpenQuestion: true,
    image: "assets/images/lesson4_peer_pressure.jpg",
    imageCaption: "Người thích trêu chọc thường tìm kiếm phản ứng hoảng loạn hoặc nổi điên. Khi con giữ vẻ bình tĩnh, 'trò đùa' của họ tự nhiên mất tác dụng.",
    hook: "Vì sao một bạn hay thích trêu chọc người khác lại rất khoái chí khi thấy nạn nhân tức đỏ mặt, nhưng lại cụt hứng bỏ đi nếu nạn nhân chỉ bình tĩnh nhún vai?",
    theory: [
      "Tâm lý người trêu chọc: Họ muốn cảm thấy mình 'có quyền lực' điều khiển cảm xúc người khác.",
      "Cách phản hồi bình tĩnh (Kỹ thuật Tảng đá điềm tĩnh): Nhìn thẳng, nói ngắn gọn 'Tớ không thích cách gọi đó' rồi đi sang chỗ bạn khác.",
      "Phân biệt trêu đùa nhẹ nhàng và bắt nạt lặp lại: Nếu bị bắt nạt liên tục hoặc đụng chạm cơ thể, báo ngay cho thầy cô và bố mẹ — đó là hành động thông minh, KHÔNG phải mách lẻo!"
    ],
    visualStory: "Một bạn ở lớp hay trêu kiểu tóc mới của An. Ngày đầu An tức giận cãi lại, bạn ấy càng trêu hăng hơn. Hôm sau An mỉm cười bình tĩnh: 'Tớ thấy mát và gọn là được rồi!' rồi quay sang nói chuyện với bạn bên cạnh. Thế là bạn kia chán hẳn không trêu nữa.",
    quiz: [
      {
        category: "empathy",
        points: 15,
        q: "Khi bị một bạn trêu bằng biệt danh không hay lần đầu tiên, phản ứng nào thông minh và bản lĩnh nhất?",
        options: [
          { text: "Đặt biệt danh xấu hơn để trêu lại bạn ấy thật đau.", best: false, feedback: "Trả đũa chỉ kéo cả hai vào vòng xoáy cãi nhau và làm con giống người đi trêu." },
          { text: "Giữ giọng bình tĩnh, rõ ràng: 'Tên tớ là An, tớ không thích bị gọi như thế' rồi bước đi.", best: true, feedback: "Rất bản lĩnh! (+15 điểm Thấu hiểu & Ranh giới) Con giữ vững phẩm giá mà không bị cuốn theo cơn giận." },
          { text: "Sợ hãi im lặng chịu đựng suốt cả học kỳ không nói với ai.", best: false, feedback: "Im lặng chịu đựng kéo dài sẽ làm con tổn thương; hãy lên tiếng hoặc nhờ thầy cô, bố mẹ hỗ trợ." }
        ]
      }
    ],
    openQuestion: "Con đã bao giờ bị bạn trêu chọc điều gì khiến con thấy khó chịu chưa? Nếu tình huống đó lặp lại ngày mai, con muốn thử câu trả lời bình tĩnh nào?",
    parentRubric: "Đánh giá 1–5 điểm: Bố mẹ có thể đóng vai tập nói thử 1 câu ngắn cùng con để con quen tông giọng tự tin, không la hét và không rụt rè.",
    realLifeMission: "Nhiệm vụ: Tập nói câu 'Tớ không thích cách đùa này đâu' trước gương với ánh mắt bình tĩnh, tự tin."
  },

  {
    id: "day11",
    week: 2,
    order: 11,
    topicKey: "tu-duy-phat-trien-thua-cuoc-khong-do-loi",
    minAge: 7,
    maxAge: 15,
    tags: ["curiosity", "ethics"],
    dayLabel: "Ngày 11",
    pillar: "Tư duy Phát triển",
    pillarColor: "amber",
    title: "Thua cuộc vẫn ngẩng cao đầu: Học từ sai lầm thay vì Đổ lỗi",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson3_curiosity_questions.jpg",
    imageCaption: "Mỗi lần sai là một tấm bản đồ chỉ ra chỗ mình cần luyện thêm — không phải bằng chứng rằng mình kém cỏi.",
    hook: "Một nhà khoa học đã thử làm bóng đèn hỏng hơn 1.000 lần nhưng không bỏ cuộc. Ông nói: 'Tôi không thất bại, tôi chỉ tìm ra 1.000 cách chưa hoạt động!'. Con nghĩ gì về cách nhìn này?",
    theory: [
      "Đổ lỗi ('Tại cái bút hư', 'Tại bạn chơi gian') giúp mình đỡ ngại 5 giây, nhưng khiến mình không bao giờ tiến bộ.",
      "Sức mạnh của từ 'CHƯA': Thay vì nói 'Con không làm được đâu', hãy đổi thành 'Con CHƯA làm được lúc này thôi!'.",
      "Sau mỗi lần thua cuộc: Hỏi 1 câu 'Lần sau mình đổi chiến thuật nào sẽ tốt hơn?'"
    ],
    visualStory: "Trong giải cờ vua ở lớp, Nam thua ván đầu tiên. Ban đầu Nam định bảo tại bàn cờ trơn. Nhưng Nam dừng lại xem lại nước đi bị mất quân Xe và hỏi bạn thắng: 'Nước đó cậu tính hay quá, chỉ tớ cách đỡ với!'. Tuần sau Nam tiến bộ vượt bậc.",
    quiz: [
      {
        category: "curiosity",
        points: 15,
        q: "Khi bị thua một trò chơi hoặc làm sai bài kiểm tra, câu tự nhủ nào giúp bộ não con mạnh mẽ hơn?",
        options: [
          { text: "'Mình dở tệ, lần sau không chơi nữa đâu!'", best: false, feedback: "Bỏ cuộc ngay khiến bộ não mất cơ hội rèn luyện kỹ năng mới." },
          { text: "'Mình CHƯA quen bước này — để xem chỗ nào bị hở để lần sau gỡ lại!'", best: true, feedback: "Tuyệt vời! (+15 điểm Thám tử) Đây chính là Tư duy Phát triển (Growth Mindset) của những người thành công." },
          { text: "'Tại luật chơi bất công nên mình mới thua!'", best: false, feedback: "Đổ lỗi cho bên ngoài khiến ta bỏ qua điều bản thân có thể tự cải thiện." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Kể cho Bố/Mẹ nghe 1 việc trước đây con từng làm chưa được nhưng sau khi tập luyện con đã làm ngon ơ!"
  },

  {
    id: "day12",
    week: 2,
    order: 12,
    topicKey: "loi-khen-that-long-vs-loi-ninh-hot",
    minAge: 7,
    maxAge: 15,
    tags: ["social", "fact_opinion", "empathy"],
    dayLabel: "Ngày 12",
    pillar: "Tâm lý Giao tiếp",
    pillarColor: "rose",
    title: "Bí mật của Lời khen thật lòng vs Lời nịnh hót",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson6_kindness_boundaries.jpg",
    imageCaption: "Lời khen thật lòng đi vào chi tiết cụ thể bạn đã nỗ lực; lời nịnh hót thường nói quá sự thật để đổi lấy lợi ích.",
    hook: "Có bạn đến khen con: 'Cậu đẹp trai và thông minh nhất vũ trụ, cho tớ mượn đồ chơi mới nhé!'. Con thấy lời khen đó thật lòng hay có chút 'mùi' nịnh hót?",
    theory: [
      "Lời khen thật lòng: Khen đúng điều bạn thực sự làm tốt hoặc cố gắng (VD: 'Cậu tô màu bầu trời chuyển sắc đẹp thật đấy!').",
      "Lời nịnh hót: Nói phóng đại quá mức, thường đi kèm mục đích xin xỏ hoặc muốn con làm theo ý họ.",
      "Tỉnh táo khi được khen: Vui vẻ cảm ơn lời khen thật, nhưng không để lời nịnh ngọt làm mình mất sáng suốt."
    ],
    visualStory: "Bức tranh của Lan mới vẽ xong phần khung. Bạn A khen: 'Đẹp nhất thế giới luôn, lát cậu cho tớ ăn chung bánh nhé!'. Bạn B lại nói: 'Tớ thích cách cậu vẽ cái cây có tổ chim nhỏ xinh lắm!'. Lan mỉm cười vì nhận ra lời khen của B mới thật sự quan sát tranh mình.",
    quiz: [
      {
        category: "empathy",
        points: 15,
        q: "Lời khen nào dưới đây là lời khen THẬT LÒNG và ý nghĩa nhất?",
        options: [
          { text: "'Cậu là siêu nhân giỏi nhất Trái Đất, lát cậu chép bài hộ tớ nha!'", best: false, feedback: "Đây là lời nịnh hót có điều kiện đi kèm." },
          { text: "'Hôm nay cậu đọc bài to, rõ và ngắt nghỉ rất hay, tớ nghe hiểu ngay!'", best: true, feedback: "Một cách khen rất tinh tế! (+15 điểm Thấu hiểu) Khen cụ thể sự nỗ lực giúp người nghe cực kỳ hạnh phúc và tự tin." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Hôm nay hãy tặng 1 lời khen cụ thể và thật lòng cho một người trong gia đình (về món ăn, bức vẽ hoặc việc họ làm giúp con)!"
  },

  {
    id: "day13",
    week: 2,
    order: 13,
    topicKey: "tin-don-va-trach-nhiem-loi-noi",
    minAge: 7,
    maxAge: 15,
    tags: ["fact_opinion", "ethics", "social"],
    dayLabel: "Ngày 13",
    pillar: "Đạo đức Truyền thông nhỏ",
    pillarColor: "blue",
    title: "Tin đồn giống như Lông vũ bay trong gió",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson1_fact_opinion.jpg",
    imageCaption: "Một khi lời đồn đã tung ra khắp lớp, việc thu hồi lại gần như không thể — giống như nhặt lại hàng trăm chiếc lông vũ ngoài trời gió.",
    hook: "Nếu con lỡ cắt rách một chiếc gối đầy lông vũ trên sân thượng lúc trời gió to, con có nhặt lại đủ từng chiếc lông không? Lời đồn thổi về người khác giống chiếc gối đó ở điểm nào?",
    theory: [
      "Hiệu ứng 'Tam sao thất bản': Qua mỗi người kể lại, câu chuyện thường bị thêm mắm dặm muối sai lệch đi rất nhiều.",
      "Bộ lọc 3 câu hỏi của Socrates trước khi kể chuyện về ai đó: (1) Có chắc chắn ĐÚNG SỰ THẬT không? (2) Có TỬ TẾ không? (3) Có CẦN THIẾT/CÓ ÍCH không?",
      "Nếu không vượt qua bộ lọc 3 câu hỏi → Chọn giữ im lặng là người khôn ngoan."
    ],
    visualStory: "Đầu giờ, một bạn thấy Dũng nhặt cục tẩy dưới đất và đồn 'Dũng lấy đồ của lớp'. Qua 4 bạn kể lại, câu chuyện thành 'Dũng lấy mất hộp bút đắt tiền'. May mà An chặn lại: 'Khoan đã, tớ tận mắt thấy Dũng nhặt lên rồi đặt lên bàn cô giáo mà!' — lời đồn tắt ngấm.",
    quiz: [
      {
        category: "kindness",
        points: 15,
        q: "Trước khi kể lại một chuyện không hay về bạn vắng mặt, 'Bộ lọc 3 câu hỏi' nhắc ta kiểm tra điều gì?",
        options: [
          { text: "Chuyện này có Đúng sự thật, có Tử tế và có Cần thiết để kể không?", best: true, feedback: "Một ý rất sâu sắc! (+15 điểm Nhân ái & Phản biện) Bộ lọc này bảo vệ danh dự người khác và uy tín của chính con." },
          { text: "Chuyện này kể ra có gây sốc và được nhiều bạn vây quanh nghe không?", best: false, feedback: "Kể chuyện gây sốc về người khác rất dễ trở thành nói xấu và gây oan ức." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Chơi trò 'Truyền tin thì thầm' một câu dài 10 chữ qua 3 người trong nhà để xem câu cuối có bị biến dạng không nhé!"
  },

  {
    id: "day14",
    week: 2,
    order: 14,
    topicKey: "hop-tac-doi-nhom-giai-quyet-bat-dong",
    minAge: 7,
    maxAge: 15,
    tags: ["social", "perspective", "debate"],
    dayLabel: "Ngày 14 (Cuối tuần • Mốc 2 tuần)",
    pillar: "Kỹ năng Làm việc Nhóm",
    pillarColor: "green",
    title: "Hợp tác Đội nhóm: Khi 2 ý tưởng hay đụng nhau",
    durationWeekday: 20,
    durationWeekend: 35,
    hasOpenQuestion: true,
    image: "assets/images/lesson6_kindness_boundaries.jpg",
    imageCaption: "Làm việc nhóm không phải là tranh xem ai làm 'ông chủ', mà là ghép điểm mạnh của từng người thành kết quả tốt nhất.",
    hook: "Nhóm 4 bạn phải làm một tấm áp phích bảo vệ môi trường. Bạn A muốn vẽ đại dương, bạn B muốn vẽ rừng cây. Cả hai đều hay — làm sao chọn mà không ai bị tủi thân?",
    theory: [
      "Mục tiêu chung lớn hơn cái tôi riêng: Điều quan trọng là sản phẩm của nhóm đẹp, không phải 'ý của tớ phải thắng'.",
      "Tư duy 'Và' thay vì 'Hoặc': Thay vì chọn A HOẶC B, thử ghép 'Nửa trên vẽ rừng xanh VÀ nửa dưới vẽ đại dương sạch!'",
      "Chia việc theo thế mạnh: Bạn vẽ đẹp lo hình, bạn chữ đẹp lo tiêu đề, bạn nói lưu loát lo thuyết trình."
    ],
    visualStory: "Nhóm của An ban đầu cãi nhau 10 phút chưa vẽ được nét nào. An đề xuất: 'Mình ghép cả rừng cây chảy ra biển xanh nhé! Minh vẽ cây, Lan vẽ cá, tớ viết khẩu hiệu!'. Cả nhóm hào hứng làm xong sớm nhất lớp và đạt giải Nhất.",
    quiz: [
      {
        category: "curiosity",
        points: 15,
        q: "Khi hai bạn trong nhóm có 2 ý tưởng khác nhau nhưng đều tốt, giải pháp sáng tạo nhất là gì?",
        options: [
          { text: "Tìm cách kết hợp điểm hay của cả hai ý tưởng (Tư duy 'Và'), hoặc biểu quyết công bằng.", best: true, feedback: "Tuyệt đỉnh lãnh đạo! (+15 điểm Phản biện & Hợp tác) Đây là kỹ năng cốt lõi của người làm quản trị và xã hội." },
          { text: "Tách ra làm riêng 2 bài cho đỡ phải bàn bạc.", best: false, feedback: "Tách nhóm sẽ phá vỡ tinh thần đồng đội." }
        ]
      }
    ],
    openQuestion: "Sau 2 tuần đầu tiên học trên ứng dụng, con thấy mình nhớ nhất bài học nào và đã áp dụng được điều gì ngoài đời thực? (Bố/Mẹ cũng nhớ xem báo cáo 14 ngày trong Góc Phụ Huynh nhé!)",
    parentRubric: "Đánh giá 1–5 điểm: Ghi nhận sự tự nhận thức của bé sau 2 tuần và hỏi xem bé muốn tuần 3–4 có thêm dạng tình huống nào.",
    realLifeMission: "Nhiệm vụ cuối tuần: Cả nhà cùng hợp tác làm 1 việc chung (dọn phòng khách hoặc làm bữa ăn) và phân công đúng thế mạnh từng người!"
  },

  {
    id: "day15",
    week: 3,
    order: 15,
    topicKey: "cai-bay-ai-cung-lam-the-tu-duy-doc-lap",
    minAge: 7,
    maxAge: 15,
    tags: ["fact_opinion", "peer_pressure", "curiosity"],
    dayLabel: "Ngày 15",
    pillar: "Tư duy Phản biện",
    pillarColor: "violet",
    title: "Cái bẫy 'Ai cũng làm thế': Đừng tắt não theo số đông",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson4_peer_pressure.jpg",
    imageCaption: "Câu nói 'Ai cũng làm thế mà!' là một trong những lý lẽ yếu nhất nhưng dễ đánh lừa con người nhất.",
    hook: "Nếu 5 bạn đi trước con đều vứt vỏ kẹo xuống sân công viên và bảo 'Ai cũng vứt ở đây hết á!', việc vứt rác bừa bãi có tự nhiên biến thành việc đúng không?",
    theory: [
      "Ngụy biện 'Đám đông luôn đúng': Lấy số lượng người làm để biện minh cho một hành động chưa hợp lý.",
      "Lịch sử chứng minh: Có thời kỳ gần như cả thế giới tin Trái Đất phẳng — nhưng số đông vẫn có thể sai!",
      "Câu hỏi phản biện của Thám tử: 'Bỏ số đông sang một bên, bản thân việc này có đúng và có lợi không?'"
    ],
    visualStory: "Tan học, mấy bạn rủ nhau chạy băng qua đường chỗ không có vạch kẻ cho nhanh vì 'nhiều người cũng băng qua đó kìa'. Nam dừng lại chỉ về phía đèn xanh cách 20 mét: 'Đông người đi sai vẫn nguy hiểm xe cộ, tớ đi đúng vạch kẻ cho an toàn!'",
    quiz: [
      {
        category: "curiosity",
        points: 15,
        q: "Câu nói nào sau đây đang rơi vào cái bẫy ngụy biện 'Ai cũng làm thế'?",
        options: [
          { text: "'Cả lớp ai cũng thức khuya xem điện thoại nên tớ thức theo cũng chẳng sao!'", best: true, feedback: "Một phát hiện rất tỉnh táo! (+15 điểm Thám tử) Thức khuya vẫn hại mắt và mệt não dù có bao nhiêu người làm theo đi nữa." },
          { text: "'Mình nên đội mũ bảo hiểm vì nó bảo vệ đầu nếu lỡ va chạm.'", best: false, feedback: "Câu này dựa trên lý do an toàn thực tế, không phải ngụy biện đám đông." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Quan sát xung quanh hôm nay xem có thói quen nào 'nhiều người làm nhưng chưa đúng' (như chen hàng, xả rác) và tự nhắc mình làm ngược lại cho văn minh!"
  },

  {
    id: "day16",
    week: 3,
    order: 16,
    topicKey: "tim-bang-chung-kiem-tra-truoc-khi-tin",
    minAge: 7,
    maxAge: 15,
    tags: ["fact_opinion", "curiosity"],
    dayLabel: "Ngày 16",
    pillar: "Tư duy Phản biện",
    pillarColor: "blue",
    title: "Bằng chứng ở đâu? Kiểm tra trước khi tin",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson1_fact_opinion.jpg",
    imageCaption: "Một tin càng giật gân, càng khó tin thì càng cần phải kiểm tra nguồn gốc và bằng chứng rõ ràng.",
    hook: "Nếu một video trên mạng nói 'Uống nước chanh pha muối sẽ giúp bay được như siêu nhân!', con sẽ tin ngay hay hỏi bằng chứng ở đâu?",
    theory: [
      "Không phải thứ gì in trên sách báo hay chiếu trên điện thoại cũng đều 100% đúng sự thật.",
      "3 câu hỏi kiểm chứng: (1) Ai là người nói điều này? (2) Họ có bằng chứng thực tế không? (3) Có nguồn uy tín nào khác (bố mẹ, thầy cô, sách khoa học) xác nhận không?",
      "Hoài nghi lành mạnh giúp con không bị lừa gạt khi lớn lên."
    ],
    visualStory: "Trên lớp có bạn khoe đọc được tin 'Ngày mai trường cho nghỉ học vì có tuyết rơi ở Hà Nội giữa mùa hè!'. Cả nhóm suýt tin sái cổ, nhưng An bảo: 'Chưa thấy thông báo của cô giáo chủ nhiệm và dự báo thời tiết báo 35 độ — chắc là tin đùa thôi!'",
    quiz: [
      {
        category: "curiosity",
        points: 15,
        q: "Khi xem một thông tin lạ rất giật gân trên điện thoại, cách kiểm chứng đáng tin nhất cho bé 8 tuổi là gì?",
        options: [
          { text: "Tin luôn vì video có nhiều lượt xem và nhạc nền rất kịch tính.", best: false, feedback: "Nhiều lượt xem chỉ chứng tỏ nó gây tò mò, không chứng minh nó là sự thật!" },
          { text: "Đem hỏi lại Bố/Mẹ, Thầy/Cô hoặc tra cùng sách khoa học uy tín.", best: true, feedback: "Một cách làm rất hay! (+15 điểm Thám tử) Kiểm tra chéo từ nguồn đáng tin là kỹ năng vàng thời đại thông tin." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Hôm nay hãy hỏi Bố/Mẹ kiểm chứng 1 điều thú vị con từng nghe bạn kể hoặc xem trên video!"
  },

  {
    id: "day17",
    week: 3,
    order: 17,
    topicKey: "vi-sao-can-luat-le-va-y-thuc-cong-dong",
    minAge: 7,
    maxAge: 15,
    tags: ["ethics", "debate", "perspective"],
    dayLabel: "Ngày 17",
    pillar: "Tư duy Xã hội & Luật lệ",
    pillarColor: "amber",
    title: "Vì sao có Luật lệ? Thử tưởng tượng 1 ngày không đèn giao thông!",
    durationWeekday: 15,
    durationWeekend: 30,
    hasOpenQuestion: true,
    image: "assets/images/lesson3_curiosity_questions.jpg",
    imageCaption: "Luật lệ không sinh ra để 'cấm đoán cho khó chịu', mà để bảo vệ quyền tự do và sự an toàn của tất cả mọi người.",
    hook: "Nếu ngày mai tất cả đèn giao thông tắt hết và ai muốn đi làn nào, tốc độ nào cũng được, con nghĩ chuyện gì sẽ xảy ra ở ngã tư sau 5 phút?",
    theory: [
      "Mục đích của luật lệ: Bảo vệ sự an toàn (nhất là người yếu thế như trẻ em, người già) và tạo sân chơi công bằng.",
      "Tự do của mình kết thúc ở nơi bắt đầu sự ảnh hưởng xấu tới người khác.",
      "Tuân thủ quy tắc vì HIỂU ý nghĩa của nó, không phải chỉ vì sợ bị phạt."
    ],
    visualStory: "Trong trò chơi đá bóng không có luật chạm tay hay việt vị, mấy bạn lớn cứ ôm bóng chạy thẳng vào gôn khiến các bạn nhỏ không chạm được bóng. Sau 5 phút ai cũng chán bỏ về. Khi thống nhất lại luật chơi công bằng, cả sân chơi vui suốt cả tiếng!",
    quiz: [
      {
        category: "curiosity",
        points: 15,
        q: "Ý nghĩa sâu xa nhất của quy định 'Giữ trật tự trong thư viện' là gì?",
        options: [
          { text: "Để tôn trọng quyền được tập trung đọc sách của tất cả mọi người xung quanh.", best: true, feedback: "Xuất sắc! (+15 điểm Tư duy Xã hội) Con đã hiểu tinh thần cốt lõi của pháp luật và văn minh công cộng." },
          { text: "Vì bác thủ thư không thích nghe tiếng cười.", best: false, feedback: "Không phải đâu, quy định đó giúp chính con và mọi người đọc sách hiệu quả hơn." }
        ]
      }
    ],
    openQuestion: "Nếu con được làm 'Thị trưởng nhí' 1 ngày và được ban hành 1 quy định mới cho trường học hoặc gia đình để mọi người vui và công bằng hơn, con sẽ đặt quy định gì và vì sao?",
    parentRubric: "Đánh giá 1–5 điểm: Khuyến khích con giải thích lợi ích chung của quy định đó cho cả người khác chứ không chỉ cho riêng con.",
    realLifeMission: "Nhiệm vụ: Khi ra đường hôm nay, hãy chỉ cho Bố/Mẹ 2 biển báo hoặc quy tắc công cộng và giải thích nó đang bảo vệ ai!"
  },

  {
    id: "day18",
    week: 3,
    order: 18,
    topicKey: "quang-cao-va-tam-ly-tieu-dung-thong-minh",
    minAge: 7,
    maxAge: 15,
    tags: ["money", "fact_opinion", "curiosity"],
    dayLabel: "Ngày 18",
    pillar: "Tâm lý Truyền thông",
    pillarColor: "violet",
    title: "Quảng cáo thông minh: Cách mắt con bị 'đánh lừa' khi xem đồ chơi",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson5_money_needs_wants.jpg",
    imageCaption: "Quảng cáo luôn chọn góc quay lung linh nhất, âm nhạc sôi động nhất để làm ta thấy món đồ 'có vẻ' kỳ diệu hơn thực tế.",
    hook: "Tại sao chiếc xe đồ chơi trên quảng cáo tivi phóng vèo vèo bốc khói cực ngầu, nhưng khi mua về nhà lại chỉ chạy chậm rì bằng pin nhỏ xíu?",
    theory: [
      "Mục tiêu của quảng cáo: Thuyết phục người xem muốn mua hàng càng nhanh càng tốt.",
      "Chiêu thức hay dùng: Hiệu ứng kỹ xảo lấp lánh, người nổi tiếng khen ngợi, dòng chữ 'Sắp hết hàng! Mua ngay!'.",
      "Cách trở thành người tiêu dùng tỉnh táo: Tách hiệu ứng âm thanh/hình ảnh ra, chỉ hỏi 'Ở ngoài đời thật nó làm được đúng chức năng gì?'"
    ],
    visualStory: "An xem clip quảng cáo bộ siêu nhân có tia sét bay ra từ tay. Trước khi đòi mua, An đọc kỹ dòng chữ nhỏ ở góc màn hình: 'Hiệu ứng minh họa, sản phẩm không tự phát tia sét'. An bật cười: 'À ha, suýt nữa bị đánh lừa!'",
    quiz: [
      {
        category: "curiosity",
        points: 15,
        q: "Khi thấy dòng chữ 'CHỈ CÒN 3 CÁI CUỐI CÙNG - MUA NGAY KẺO HẾT!', nhà quảng cáo đang tác động vào tâm lý nào của chúng ta?",
        options: [
          { text: "Tạo cảm giác vội vàng, sợ bỏ lỡ để ta mua ngay mà quên suy nghĩ kỹ xem có cần không.", best: true, feedback: "Đỉnh cao tâm lý học! (+15 điểm Phản biện) Nhận diện được chiêu thức này giúp con làm chủ quyết định cả đời." },
          { text: "Họ sợ nhà máy không sản xuất được thêm nữa.", best: false, feedback: "Đa số trường hợp đây là chiến thuật tâm lý thúc giục mua hàng nhanh." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Lần tới xem 1 đoạn quảng cáo bất kỳ trên TV hoặc siêu thị, con hãy thử chỉ ra 1 chiêu thức khiến người xem muốn mua ngay!"
  },

  {
    id: "day19",
    week: 3,
    order: 19,
    topicKey: "cong-bang-la-chia-deu-hay-chia-dung-nhu-cau",
    minAge: 7,
    maxAge: 16,
    tags: ["ethics", "perspective", "empathy"],
    dayLabel: "Ngày 19",
    pillar: "Đạo đức & Công bằng Xã hội",
    pillarColor: "green",
    title: "Công bằng là Chia đều hay Chia đúng nhu cầu?",
    durationWeekday: 15,
    durationWeekend: 30,
    hasOpenQuestion: false,
    image: "assets/images/lesson6_kindness_boundaries.jpg",
    imageCaption: "Ba người cao khác nhau đứng xem trận bóng sau hàng rào: mỗi người cần chiếc ghế cao thấp khác nhau để cùng nhìn rõ trận đấu.",
    hook: "Anh Hai 8 tuổi, Em Gái 6 tuổi và Bé Út 9 tháng cùng đi xem ca nhạc sau một bức tường thấp. Nếu phát cho cả 3 anh em 3 chiếc ghế cao y hệt nhau, liệu Bé Út có nhìn thấy gì không?",
    theory: [
      "Chia đều (Equality): Ai cũng nhận phần giống hệt nhau — tốt khi mọi người có xuất phát điểm giống nhau.",
      "Công bằng theo nhu cầu (Equity): Hỗ trợ nhiều hơn một chút cho người nhỏ bé hơn hoặc gặp khó khăn hơn để ai cũng có cơ hội như nhau.",
      "Trong gia đình và xã hội: Biết nhìn hoàn cảnh của từng người mới là công bằng nhân văn."
    ],
    visualStory: "Bố mua 1 cái bánh pizza. Anh Hai ăn 3 miếng mới no, Em Gái ăn 2 miếng là no, còn Bé Út chưa ăn được pizza nên có cháo riêng. Anh Hai hiểu rằng 'công bằng' là ai cũng được ăn đủ no và đúng món hợp tuổi, chứ không phải chia 3 miếng y hệt nhau!",
    quiz: [
      {
        category: "kindness",
        points: 15,
        q: "Trên xe buýt có một chiếc ghế trống gần cửa dành riêng cho người già, phụ nữ mang thai và người khuyết tật. Quy định này thể hiện điều gì?",
        options: [
          { text: "Công bằng nhân đạo: ưu tiên hỗ trợ người có sức khỏe yếu hơn để họ được an toàn.", best: true, feedback: "Rất sâu sắc! (+15 điểm Nhân ái) Đây là nền tảng của một xã hội văn minh và giàu lòng trắc ẩn." },
          { text: "Không công bằng vì ai cũng mua vé xe buýt như nhau.", best: false, feedback: "Người khỏe mạnh đứng 10 phút vẫn ổn, còn người già hoặc người đau chân rất dễ bị ngã nguy hiểm." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Hôm nay hãy thử để ý 1 việc nhỏ con có thể hỗ trợ em nhỏ hoặc người lớn tuổi hơn vì con đang khỏe mạnh và lớn hơn!"
  },

  {
    id: "day20",
    week: 3,
    order: 20,
    topicKey: "ton-trong-su-khac-biet-da-dang",
    minAge: 6,
    maxAge: 15,
    tags: ["empathy", "ethics", "perspective"],
    dayLabel: "Ngày 20",
    pillar: "Nhân đạo & Tôn trọng",
    pillarColor: "rose",
    title: "Tôn trọng sự Khác biệt: Khu rừng đẹp nhờ nhiều loài cây",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson2_empathy_emotions.jpg",
    imageCaption: "Mỗi bạn có giọng nói vùng miền, ngoại hình, sở thích và tài năng riêng — sự khác biệt làm thế giới phong phú chứ không đáng bị cười chê.",
    hook: "Hãy tưởng tượng cả thế giới chỉ có duy nhất 1 món ăn, 1 bài hát và mọi người đều có khuôn mặt, tính cách giống hệt nhau. Thế giới đó sẽ thú vị hay chán ngắt?",
    theory: [
      "Khác biệt không có nghĩa là 'lạ lùng' hay 'kém cỏi': Có bạn giỏi Toán, có bạn giỏi Kể chuyện, có bạn nói giọng miền Trung/Nam/Bắc.",
      "Tuyệt đối không chế giễu ngoại hình, giọng nói, gia cảnh hay điểm yếu của người khác.",
      "Thái độ văn minh: Tò mò học hỏi sự khác biệt với sự tôn trọng."
    ],
    visualStory: "Lớp có bạn mới từ miền Nam chuyển ra, phát âm vài từ nghe hơi khác. Một vài bạn cười khúc khích. Nhưng Minh lại hỏi rất thân thiện: 'Ở trong đó cậu gọi quả dứa là trái thơm đúng không? Hay quá, dạy tớ thêm mấy từ nữa đi!'. Bạn mới cười rạng rỡ cả buổi.",
    quiz: [
      {
        category: "kindness",
        points: 15,
        q: "Nếu con gặp một bạn viết bằng tay trái hoặc nói giọng vùng miền khác với mình, thái độ nào đẹp nhất?",
        options: [
          { text: "Coi đó là nét thú vị riêng của bạn và đối xử thân thiện bình thường.", best: true, feedback: "Tuyệt vời! (+15 điểm Nhân ái) Sự tôn trọng khác biệt là phẩm chất của công dân toàn cầu." },
          { text: "Nhại lại giọng bạn ấy để cả nhóm cùng cười cho vui.", best: false, feedback: "Nhại giọng làm bạn ấy bị tổn thương và tự ti về quê hương của mình." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Kể cho Bố/Mẹ nghe 1 điểm khác biệt rất hay giữa con và người bạn thân nhất của con!"
  },

  {
    id: "day21",
    week: 3,
    order: 21,
    topicKey: "tranh-luan-van-minh-phan-doi-y-kien-khong-tan-cong-nguoi",
    minAge: 7,
    maxAge: 16,
    tags: ["debate", "perspective", "social"],
    dayLabel: "Ngày 21 (Cuối tuần)",
    pillar: "Tranh biện Văn minh",
    pillarColor: "blue",
    title: "Tranh luận văn minh: Phản đối Ý kiến, không tấn công Bạn",
    durationWeekday: 20,
    durationWeekend: 35,
    hasOpenQuestion: true,
    image: "assets/images/lesson1_fact_opinion.jpg",
    imageCaption: "Tranh luận là cùng nhau tìm ra giải pháp hay hơn — không phải cãi nhau xem ai chê đối thủ đau hơn.",
    hook: "So sánh 2 câu sau: Câu A 'Cậu ngốc quá nên mới nghĩ ra cách đó!'. Câu B 'Tớ thấy cách đó hơi tốn thời gian, mình thử rút ngắn bước 2 xem sao?'. Khác nhau ở chỗ nào?",
    theory: [
      "Tấn công cá nhân (chửi bạn ngốc, lười, xấu) sẽ lập tức phá hỏng cuộc trò chuyện.",
      "Phản biện ý tưởng: Giữ thái độ nhẹ nhàng với con người, nhưng sắc bén với lý lẽ.",
      "Mẫu câu tranh luận xịn: 'Tớ hiểu ý của cậu ở điểm X, nhưng tớ băn khoăn điểm Y vì lý do Z...'"
    ],
    visualStory: "Trong giờ thảo luận nhóm nên đi tham quan Vườn thú hay Bảo tàng lịch sử, Nam và Khoa chọn ngược nhau. Nam nói: 'Tớ biết đi Vườn thú rất vui, nhưng hôm nay trời nắng gắt, vào Bảo tàng vừa mát vừa có khu trưng bày khủng long nữa!'. Khoa gật gù đồng ý luôn.",
    quiz: [
      {
        category: "curiosity",
        points: 20,
        q: "Câu nào dưới đây là mẫu câu Tranh luận văn minh chuẩn xác?",
        options: [
          { text: "'Ý tưởng đọc sách trước khi ngủ rất hay, nhưng tớ thấy đọc 15 phút thôi kẻo ngủ muộn mệt mắt.'", best: true, feedback: "Xuất sắc! (+20 điểm Phản biện) Con đã biết ghi nhận điểm đúng trước rồi mới đưa lý lẽ góp ý." },
          { text: "'Cậu lúc nào cũng đưa ra mấy ý kiến chẳng ra gì cả!'", best: false, feedback: "Đây là tấn công cá nhân — khiến bạn đóng cửa không muốn nghe con nói nữa." }
        ]
      }
    ],
    openQuestion: "Thử tranh luận vui cùng Bố/Mẹ: Theo con, cuối tuần nên dành nhiều thời gian hơn cho 'Chơi ngoài trời' hay 'Đọc sách/Chơi trong nhà'? Con hãy đưa ra 2 lý lẽ thuyết phục nhất của mình nhé!",
    parentRubric: "Đánh giá 1–5 điểm: Bố mẹ thử đóng vai đưa 1 ý kiến ngược lại để xem con có giữ bình tĩnh và phản hồi vào lý lẽ thay vì giận dỗi hay không.",
    realLifeMission: "Nhiệm vụ cuối tuần: Dùng mẫu câu 'Con hiểu ý Bố/Mẹ là…, nhưng con nghĩ thêm là…' trong 1 cuộc trao đổi ở nhà!"
  },

  {
    id: "day22",
    week: 4,
    order: 22,
    topicKey: "tai-chinh-nho-ly-do-co-dong-tien-can-vs-muon",
    minAge: 7,
    maxAge: 16,
    tags: ["money", "fact_opinion"],
    dayLabel: "Ngày 22",
    pillar: "Đồng tiền & Tư duy Giá trị",
    pillarColor: "amber",
    title: "Lý do có Đồng tiền: Phân biệt Cần thiết và Mong muốn",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson5_money_needs_wants.jpg",
    imageCaption: "Tiền ra đời để trao đổi công bằng. Người thông minh luôn đặt giỏ Cần thiết lên trước giỏ Mong muốn.",
    hook: "Ngày xưa khi chưa có tiền, nếu bác nông dân có 1 con bò nhưng chỉ muốn mua 1 đôi dép, chẳng lẽ bác phải cắt con bò ra để đổi sao?!",
    theory: [
      "Lý do dùng tiền: Tiền là 'phiếu trao đổi chung' giúp con người mua bán thức ăn, sách vở, dịch vụ thuận tiện và công bằng.",
      "Đồ CẦN THIẾT (Needs): Ăn uống đủ chất, nước sạch, quần áo đủ ấm, sách vở học tập.",
      "Đồ MONG MUỐN (Wants): Món đồ chơi siêu nhân thứ 5, kẹo ngọt, đồ ăn vặt bắt mắt — có thì vui, chưa có vẫn sống tốt."
    ],
    visualStory: "An được lì xì 50.000đ. Đi siêu thị, An thích mê chiếc móc khóa phát sáng nhưng nhớ ra bình nước đi học của mình đã nứt. Đặt hai món lên bàn cân 'Cần vs Muốn', An chọn mua bình nước trước và thấy mình cực kỳ trưởng thành.",
    quiz: [
      {
        category: "curiosity",
        points: 15,
        q: "Trong các món sau, món nào thuộc nhóm CẦN THIẾT (Needs)?",
        options: [
          { text: "Đôi giày thể thao vừa chân để chạy giờ Thể dục không bị đau chân.", best: true, feedback: "Một lựa chọn rất hợp lý! (+15 điểm Thám tử) Bảo vệ sức khỏe và học tập luôn nằm trong nhóm Cần thiết." },
          { text: "Bộ thẻ bài phiên bản giới hạn vì các bạn trong lớp đang đua nhau mua.", best: false, feedback: "Đây là Mong muốn — lại còn chịu ảnh hưởng của tâm lý đám đông nữa đấy!" }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Nhìn quanh góc học tập của con và chỉ ra 3 món 'Cần thiết' cùng 2 món 'Mong muốn'!"
  },

  {
    id: "day23",
    week: 4,
    order: 23,
    topicKey: "suc-lao-dong-dang-sau-dong-tien",
    minAge: 7,
    maxAge: 16,
    tags: ["money", "ethics", "empathy"],
    dayLabel: "Ngày 23",
    pillar: "Giá trị Lao động",
    pillarColor: "green",
    title: "Sức lao động đằng sau món đồ con đang dùng",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson5_money_needs_wants.jpg",
    imageCaption: "Tiền không tự mọc ra trong thẻ ngân hàng hay điện thoại — nó là kết quả của thời gian, trí tuệ và mồ hôi lao động.",
    hook: "Bố mẹ chỉ cần quẹt điện thoại 'tít' một cái là mua được đồ ăn. Có phải chiếc điện thoại tự in ra tiền miễn phí không?",
    theory: [
      "Tiền đến từ giá trị lao động: Bố mẹ dành thời gian, kiến thức và công sức làm việc giúp ích cho xã hội để nhận lại tiền lương.",
      "Đằng sau mỗi cuốn vở hay bát cơm là công sức của bác nông dân, cô công nhân, chú giao hàng và bố mẹ.",
      "Tiết kiệm và giữ gìn đồ dùng chính là cách trân trọng mồ hôi của bố mẹ và mọi người."
    ],
    visualStory: "Trước đây Minh hay làm mất bút chì rồi xin tiền mua hộp mới. Một hôm Minh hỏi Bố phải làm việc bao nhiêu giờ để mua được bộ đồ dùng học tập và bữa cơm tối. Từ hôm đó Minh luôn cất gọn bút vào hộp sau mỗi giờ học.",
    quiz: [
      {
        category: "kindness",
        points: 15,
        q: "Vì sao việc không bỏ thừa đồ ăn và giữ gìn sách vở sạch sẽ lại thể hiện lòng biết ơn?",
        options: [
          { text: "Vì mỗi món đồ và hạt cơm đều chứa đựng công sức lao động của bố mẹ và nhiều người khác.", best: true, feedback: "Tuyệt vời! (+15 điểm Nhân ái) Hiểu giá trị lao động giúp con sống có trách nhiệm và biết ơn hơn." },
          { text: "Chỉ để không bị bố mẹ mắng thôi.", best: false, feedback: "Sâu xa hơn nhiều — đó là sự trân trọng công sức của những người đã tạo ra chúng." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Hỏi Bố hoặc Mẹ xem công việc hàng ngày của Bố/Mẹ giúp ích điều gì cho mọi người xung quanh!"
  },

  {
    id: "day24",
    week: 4,
    order: 24,
    topicKey: "quan-ly-tien-bi-mat-3-chiec-hu",
    minAge: 7,
    maxAge: 16,
    tags: ["money", "boundaries"],
    dayLabel: "Ngày 24",
    pillar: "Quản lý Tài chính Nhỏ",
    pillarColor: "amber",
    title: "Bí mật 3 Chiếc Hũ: Chi tiêu – Tiết kiệm – Chia sẻ",
    durationWeekday: 15,
    durationWeekend: 30,
    hasOpenQuestion: true,
    image: "assets/images/lesson5_money_needs_wants.jpg",
    imageCaption: "Chia tiền vào 3 chiếc hũ nhỏ giúp con vừa tận hưởng hiện tại, vừa đạt mục tiêu lớn, vừa nuôi dưỡng tấm lòng nhân ái.",
    hook: "Nếu con được thưởng 100.000đ, tiêu hết sạch trong 1 ngày với chia làm 3 phần (tiêu nhỏ, để dành mua sách quý, chia sẻ giúp người khó khăn) — cách nào mang lại niềm vui lâu hơn?",
    theory: [
      "Hũ 1 – Chi tiêu: Mua những món nhỏ phục vụ nhu cầu gần.",
      "Hũ 2 – Tiết kiệm: Tích lũy từng chút để tự mua món đồ mơ ước lớn hơn (bộ cờ, cuốn sách hay).",
      "Hũ 3 – Chia sẻ: Dành một phần nhỏ tặng quà người thân hoặc ủng hộ các bạn khó khăn.",
      "Quy tắc Chờ 48 giờ: Thấy đồ chơi thích mê? Đợi 2 ngày — hết cơn hứng nhất thời sẽ biết mình có thực sự cần không!"
    ],
    visualStory: "An muốn mua bộ sách trinh thám 120.000đ. Thay vì đòi bố mẹ, An bỏ tiền tiết kiệm vào Hũ 2 suốt 6 tuần và trích 10% vào Hũ 3 để góp sách cho thư viện lớp. Ngày tự tay trả tiền mua bộ sách, An tự hào khôn xiết.",
    quiz: [
      {
        category: "empathy",
        points: 20,
        q: "Quy tắc 'Chờ đợi 48 giờ' trước khi mua đồ chơi giúp con rèn luyện kỹ năng tâm lý gì?",
        options: [
          { text: "Kiểm soát sự bốc đồng cảm xúc để lý trí quyết định đúng đắn hơn.", best: true, feedback: "Một góc nhìn rất sâu sắc! (+20 điểm Tâm lý học) Người thắng được cơn bốc đồng nhất thời sẽ rất vững vàng khi trưởng thành." },
          { text: "Đợi xem món đồ đó có đắt lên không.", best: false, feedback: "Mục đích chính là cho cảm xúc dịu xuống để kiểm tra xem mình có thực sự cần món đó không." }
        ]
      }
    ],
    openQuestion: "Nếu hôm nay con bắt đầu có 3 Chiếc Hũ (Chi tiêu – Tiết kiệm – Chia sẻ), con sẽ đặt mục tiêu tiết kiệm cho món đồ ý nghĩa nào trong Hũ 2, và muốn giúp ai bằng Hũ 3?",
    parentRubric: "Đánh giá 1–5 điểm: Khuyến khích con đặt mục tiêu cụ thể, thực tế và có nhắc đến phần Chia sẻ cho người khác.",
    realLifeMission: "Nhiệm vụ: Cùng Bố/Mẹ dán nhãn 3 lọ/hộp giấy tái chế thành 3 Chiếc Hũ của riêng con!"
  },

  {
    id: "day25",
    week: 4,
    order: 25,
    topicKey: "long-biet-on-nhung-nguoi-tham-lang",
    minAge: 6,
    maxAge: 16,
    tags: ["ethics", "empathy"],
    dayLabel: "Ngày 25",
    pillar: "Nhân cách & Lòng Biết ơn",
    pillarColor: "rose",
    title: "Lòng biết ơn thầm lặng: Những người giúp cuộc sống vận hành",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson2_empathy_emotions.jpg",
    imageCaption: "Từ cô lao công quét sân trường lúc sáng sớm đến chú bảo vệ gác cổng — mọi nghề chân chính đều xứng đáng được kính trọng.",
    hook: "Điều gì sẽ xảy ra với khu phố và trường học của con nếu các cô chú công nhân vệ sinh nghỉ làm suốt 1 tuần liền?",
    theory: [
      "Không có nghề nghiệp chân chính nào là 'thấp kém' — nghề nào giúp ích cho xã hội đều cao quý.",
      "Lòng biết ơn không chỉ giữ trong lòng, mà thể hiện qua lời chào, nụ cười và câu 'Cháu cảm ơn bác ạ!'.",
      "Sự tử tế với những người phục vụ xung quanh là thước đo thật nhất về nhân cách một con người."
    ],
    visualStory: "Sáng nào đến cổng trường, nhiều bạn chạy vội vào lớp không chào bác bảo vệ. Riêng Minh luôn dừng lại một giây cười tươi: 'Cháu chào bác ạ!'. Bác bảo vệ vui cả buổi sáng và luôn để ý giữ an toàn cho Minh lúc tan học.",
    quiz: [
      {
        category: "kindness",
        points: 15,
        q: "Hành động nào thể hiện nhân cách đẹp và lòng biết ơn với cô lao công ở trường?",
        options: [
          { text: "Bỏ rác đúng thùng, chào cô lễ phép và nói cảm ơn khi cô mở cửa lớp.", best: true, feedback: "Tuyệt vời! (+15 điểm Nhân ái) Sự tôn trọng bắt đầu từ những hành động nhỏ nhưng chân thành nhất." },
          { text: "Vứt rác ra sân vì nghĩ 'đã có cô lao công quét rồi'.", best: false, feedback: "Nghĩ như vậy là thiếu tôn trọng sức lao động của người khác." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Hôm nay hãy chủ động mỉm cười chào và nói 'Cảm ơn' thật rõ ràng với 1 cô/chú bảo vệ, lao công, bán hàng hoặc người phục vụ!"
  },

  {
    id: "day26",
    week: 4,
    order: 26,
    topicKey: "trung-thuc-khi-khong-ai-nhin-thay",
    minAge: 7,
    maxAge: 16,
    tags: ["ethics", "boundaries"],
    dayLabel: "Ngày 26",
    pillar: "Đạo đức & Trung thực",
    pillarColor: "blue",
    title: "Trung thực thật sự: Làm điều đúng ngay cả khi không ai nhìn thấy",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson4_peer_pressure.jpg",
    imageCaption: "Người có nhân cách vững vàng không cần camera giám sát — họ có 'camera lương tâm' ngay trong lòng mình.",
    hook: "Nếu con lỡ làm vỡ chậu hoa nhỏ trong sân nhà khi không có ai ở đó nhìn thấy, chọn nhận lỗi hay đổ tại con mèo hàng xóm dễ hơn? Và chọn cách nào giúp tối đó con ngủ ngon hơn?",
    theory: [
      "Trung thực thật sự (Integrity) là giữ đúng điều ngay thẳng ngay cả khi chẳng ai kiểm tra con.",
      "Một lời nói dối nhỏ thường kéo theo 3 lời nói dối lớn hơn để che đậy, làm lòng luôn thấp thỏm lo sợ.",
      "Dũng cảm nhận lỗi có thể bị nhắc nhở lúc đầu, nhưng giữ trọn được sự tin tưởng quý giá của Bố Mẹ và bạn bè."
    ],
    visualStory: "Cô bán hàng trả thừa cho An 10.000đ mà không biết. Bạn đi cùng bảo: 'Cầm luôn đi, cô có biết đâu!'. An quay lại gửi trả cô ngay: 'Cô ơi cô tính nhầm thừa 10 nghìn ạ!'. Cô cảm động khen An trung thực, còn An thấy lòng nhẹ tênh và vui lạ thường.",
    quiz: [
      {
        category: "kindness",
        points: 20,
        q: "Khi con lỡ làm hỏng đồ của người khác mà không ai biết, vì sao tự giác nhận lỗi lại là lựa chọn thông minh nhất?",
        options: [
          { text: "Vì con giữ được lòng tự trọng, không làm người khác bị nghi oan, và xây dựng sự tin cậy lâu dài.", best: true, feedback: "Bản lĩnh tuyệt vời! (+20 điểm Nhân ái & Đạo đức) Sự tin cậy là tài sản quý nhất của người làm ngành Xã hội." },
          { text: "Nên im lặng luôn để đỡ bị mắng.", best: false, feedback: "Im lặng dễ khiến người vô tội bị nghi oan và làm con luôn bất an trong lòng." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Hôm nay hãy tự giác hoàn thành đúng giờ 1 việc nhà hoặc bài tập mà không cần Bố/Mẹ phải đứng nhắc!"
  },

  {
    id: "day27",
    week: 4,
    order: 27,
    topicKey: "bao-ve-nguoi-yeu-the-hieu-ung-bang-quan",
    minAge: 7,
    maxAge: 16,
    tags: ["ethics", "peer_pressure", "empathy"],
    dayLabel: "Ngày 27",
    pillar: "Lòng Nhân đạo & Dũng cảm",
    pillarColor: "rose",
    title: "Bảo vệ người yếu thế: Làm 'Người đứng lên' thay vì 'Người đứng nhìn'",
    durationWeekday: 15,
    durationWeekend: 30,
    hasOpenQuestion: false,
    image: "assets/images/lesson2_empathy_emotions.jpg",
    imageCaption: "Khi có đông người chứng kiến một bạn bị bắt nạt, ai cũng nghĩ 'chắc người khác sẽ giúp' — chỉ cần 1 người lên tiếng, mọi thứ sẽ thay đổi.",
    hook: "Ở sân trường có 20 bạn đứng nhìn một em lớp 1 bị làm rơi hết sách vở và bị trêu, nhưng chẳng ai bước vào giúp. Theo tâm lý học, vì sao càng đông người lại càng dễ đứng im nhìn?",
    theory: [
      "Hiệu ứng Bàng quan (Bystander Effect): Khi có đông người, mỗi người thường chờ người khác hành động trước.",
      "Đứng lên bảo vệ an toàn (Upstander): Con không cần đánh nhau! Có 3 cách thông minh: (1) Tiến lại nhặt đồ và kéo bạn yếu thế đi chỗ khác, (2) Gọi thêm bạn tốt cùng lên tiếng, (3) Báo ngay cho thầy cô/người lớn.",
      "Một hành động nhỏ đúng lúc có thể cứu cả tinh thần của một người đang cô đơn."
    ],
    visualStory: "Thấy một em nhỏ bị hai anh lớn giật mũ trêu, An biết mình không đánh lại hai anh lớn. An nhanh trí bước tới bên cạnh em nhỏ bảo: 'Em ơi cô giáo đang gọi ở cửa lớp kìa, đi với anh nhanh lên!' rồi dắt em vào gần phòng thầy cô an toàn.",
    quiz: [
      {
        category: "kindness",
        points: 20,
        q: "Khi thấy một bạn nhỏ hơn bị nhóm bạn lớn hơn bắt nạt, cách bảo vệ vừa NHÂN ĐẠO vừa AN TOÀN nhất cho con là gì?",
        options: [
          { text: "Xông vào đánh nhau một mình với cả nhóm bạn lớn.", best: false, feedback: "Rất dễ khiến con bị thương — dũng cảm cần đi đôi với sự thông minh và an toàn." },
          { text: "Gọi thêm bạn hoặc báo ngay cho thầy cô/bác bảo vệ gần nhất, đồng thời ở bên an ủi bạn nhỏ.", best: true, feedback: "Quá thông minh và nhân hậu! (+20 điểm Nhân ái) Con biết bảo vệ người yếu thế một cách an toàn và hiệu quả." },
          { text: "Quay mặt đi chỗ khác giả vờ không thấy gì.", best: false, feedback: "Sự thờ ơ khiến người bị bắt nạt cảm thấy hoàn toàn cô độc." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Kể cho Bố/Mẹ nghe về một nhân vật (trong sách, lịch sử hoặc ngoài đời) dám đứng lên bảo vệ người yếu thế mà con ngưỡng mộ!"
  },

  {
    id: "day28",
    week: 4,
    order: 28,
    topicKey: "loi-ich-va-nguy-co-cua-dong-tien-tinh-ban",
    minAge: 7,
    maxAge: 16,
    tags: ["money", "ethics", "peer_pressure"],
    dayLabel: "Ngày 28 (Cuối tuần)",
    pillar: "Đạo đức Tiền bạc",
    pillarColor: "amber",
    title: "Lợi ích & Nguy cơ của Tiền: Tình bạn không mua bằng quà cáp",
    durationWeekday: 20,
    durationWeekend: 35,
    hasOpenQuestion: true,
    image: "assets/images/lesson6_kindness_boundaries.jpg",
    imageCaption: "Tiền là người đầy tớ tốt nhưng là ông chủ rất xấu — đừng bao giờ để đồng tiền điều khiển tình bạn hay lòng tự trọng.",
    hook: "Một bạn có nhiều tiền tiêu vặt nói: 'Ai làm theo ý tớ thì tớ mua trà sữa cho, ai không nghe thì nghỉ chơi!'. Theo con, đó là tình bạn thật hay đang có nguy cơ gì?",
    theory: [
      "Lợi ích của tiền: Giúp học tập tốt hơn, tự lập, chăm sóc gia đình và thực hiện các việc thiện nguyện ý nghĩa.",
      "3 Nguy cơ cần tránh ở tuổi học trò: (1) Khoe khoang gây chia rẽ, (2) Dùng tiền 'mua' bạn bè hoặc nịnh người giàu, (3) Tiêu xài lén lút hoặc lấy tiền không xin phép.",
      "La bàn nhân cách: Quý mến một người vì trái tim và cách ứng xử, KHÔNG phải vì đồ đạc đắt tiền."
    ],
    visualStory: "Hùng hay mua bánh kẹo cho cả nhóm nhưng hay ra lệnh cho các bạn phải nghe mình. Một hôm Hùng hết tiền tiêu vặt, đám bạn kia bỏ đi hết. Chỉ có An — người trước giờ không cần quà của Hùng — vẫn ở lại chia sẻ cơm trưa và nói chuyện thật lòng với Hùng.",
    quiz: [
      {
        category: "kindness",
        points: 20,
        q: "Nếu một bạn hứa cho con 20.000đ để con làm hộ bài hoặc trêu một bạn khác, con chọn cách nào?",
        options: [
          { text: "Từ chối dứt khoát: 'Tớ không nhận tiền để làm việc sai đâu!'", best: true, feedback: "Bản lĩnh tuyệt đối! (+20 điểm Nhân ái & Đạo đức) Phẩm giá con người không thể mua bán bằng tiền." },
          { text: "Nhận tiền rồi làm sơ sài thôi.", best: false, feedback: "Nhận tiền làm điều sai sẽ khiến con mất tự trọng và dễ bị bạn kia khống chế về sau." }
        ]
      }
    ],
    openQuestion: "Theo con, làm thế nào để sử dụng tiền sao cho tiền trở thành 'công cụ giúp mình và mọi người tốt đẹp hơn', chứ không làm mình bị cuốn vào thói khoe khoang hay so sánh?",
    parentRubric: "Đánh giá 1–5 điểm: Quan sát xem con có nhìn thấy cả mặt tích cực (học tập, tiết kiệm, giúp đỡ) và mặt nguy cơ (so sánh, mua chuộc, mất tự chủ) của đồng tiền.",
    realLifeMission: "Nhiệm vụ cuối tuần: Cùng Bố/Mẹ thống nhất quy tắc sử dụng tiền lì xì hoặc tiền tiêu vặt của riêng con."
  },

  {
    id: "day29",
    week: 4,
    order: 29,
    topicKey: "giu-loi-hua-va-chu-tin-tu-viec-nho",
    minAge: 7,
    maxAge: 16,
    tags: ["ethics", "social"],
    dayLabel: "Ngày 29",
    pillar: "Nhân cách & Chữ Tín",
    pillarColor: "green",
    title: "Lời hứa có trọng lượng: Giữ chữ tín từ việc nhỏ nhất",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: false,
    image: "assets/images/lesson6_kindness_boundaries.jpg",
    imageCaption: "Chữ Tín giống như một chiếc bình pha lê: xây mất nhiều tháng nhưng chỉ cần vài lần thất hứa là dễ rạn nứt.",
    hook: "Nếu một bạn 3 lần hẹn con 4 giờ chiều sang chơi nhưng lần nào cũng quên bẵng không báo trước, đến lần thứ 4 bạn ấy hẹn nữa, con có còn tin không?",
    theory: [
      "Chỉ hứa điều mình làm được: Trước khi hứa, kiểm tra xem mình có đủ thời gian và khả năng không.",
      "Đã hứa là cố gắng giữ trọn: Từ việc trả sách đúng hẹn đến tắt máy đúng giờ đã thỏa thuận với Bố Mẹ.",
      "Nếu gặp sự cố bất khả kháng không giữ được hẹn: Chủ động báo sớm và xin lỗi chân thành."
    ],
    visualStory: "Nam mượn cuốn truyện Conan của Bình và hứa thứ Sáu trả. Tối thứ Năm Nam đọc mới được nửa cuốn, nhưng Nam vẫn cất vào cặp mang trả đúng hẹn rồi hỏi: 'Cậu cho tớ mượn thêm cuối tuần sau đọc nốt được không?'. Bình tin tưởng cho Nam mượn luôn cả bộ 5 cuốn!",
    quiz: [
      {
        category: "kindness",
        points: 15,
        q: "Khi con lỡ nhận lời giúp bạn nhưng đột xuất gia đình có việc bận không tới được, người giữ chữ tín sẽ làm gì?",
        options: [
          { text: "Báo sớm cho bạn biết lý do, xin lỗi và hẹn lại thời điểm khác rõ ràng.", best: true, feedback: "Rất chuyên nghiệp và tử tế! (+15 điểm Nhân ái) Chủ động thông báo giúp giữ trọn sự tôn trọng và tin tưởng." },
          { text: "Im lặng không nói gì để bạn tự hiểu.", best: false, feedback: "Để người khác chờ đợi trong hụt hẫng sẽ làm mất niềm tin rất nhanh." }
        ]
      }
    ],
    openQuestion: null,
    parentRubric: null,
    realLifeMission: "Nhiệm vụ: Hôm nay hãy tự đặt ra 1 lời hứa nhỏ với chính mình (ví dụ: cất giày gọn, đọc 5 trang sách) và hoàn thành trọn vẹn 100%!"
  },

  {
    id: "day30",
    week: 4,
    order: 30,
    topicKey: "tong-ket-thang-1-ban-tuyen-ngon-nhan-cach",
    minAge: 7,
    maxAge: 16,
    tags: ["ethics", "curiosity", "empathy"],
    dayLabel: "Ngày 30 (Tổng kết Tháng 1)",
    pillar: "Tổng kết & Định hình Nhân cách",
    pillarColor: "violet",
    title: "Bản Tuyên ngôn Nhân cách của riêng con (Chinh phục 30 ngày!)",
    durationWeekday: 20,
    durationWeekend: 35,
    hasOpenQuestion: true,
    image: "assets/images/lesson3_curiosity_questions.jpg",
    imageCaption: "Chúc mừng con đã đi trọn 30 ngày đầu tiên! Con đang xây dựng cho mình đôi mắt tinh tường, cái đầu tỉnh táo và trái tim ấm áp.",
    hook: "Sau 30 ngày rèn luyện giống một Nhà thám tử Xã hội nhí, nếu con được viết 3 quy tắc vàng làm 'La bàn sống' của riêng mình, con sẽ chọn 3 điều nào?",
    theory: [
      "Trí tuệ Thám tử: Luôn phân biệt Sự thật & Ý kiến, biết đặt câu hỏi 'Tại sao?' và kiểm chứng trước khi tin.",
      "Trái tim Thấu hiểu: Biết lắng nghe, đọc vị cảm xúc, nhìn đa góc nhìn và giữ bình tĩnh 3 nhịp khi nóng giận.",
      "Bản lĩnh Nhân đạo: Giữ chữ tín, trung thực khi không ai nhìn, tốt bụng có ranh giới và dám đứng lên bảo vệ lẽ phải."
    ],
    visualStory: "Một tòa nhà cao tầng vững chãi luôn bắt đầu từ những viên gạch nền móng đặt ngay ngắn mỗi ngày. 30 ngày qua, mỗi lần con dừng lại suy nghĩ trước khi nói, lắng nghe bạn hay biết chọn điều công bằng — con đã tự tay xây nên nhân cách vững vàng của chính mình!",
    quiz: [
      {
        category: "curiosity",
        points: 20,
        q: "Điều gì tạo nên sức mạnh lớn nhất của một người theo định hướng ngành Xã hội (như Luật, Tâm lý, Ngoại giao, Quản trị)?",
        options: [
          { text: "Kết hợp cả 3: Tư duy phản biện sắc bén + Hiểu tâm lý con người + La bàn đạo đức nhân đạo.", best: true, feedback: "Một tầm nhìn tuyệt vời! (+20 điểm Thám tử) Chúc mừng con đã hoàn thành xuất sắc Tháng 1!" },
          { text: "Chỉ cần nói thật to để thắng mọi cuộc tranh cãi.", best: false, feedback: "Nói to không thuyết phục được trái tim và lý trí người khác bằng sự sâu sắc và chân thành đâu!" }
        ]
      }
    ],
    openQuestion: "Chúc mừng con hoàn thành 30 ngày! Con hãy viết 3 điều làm 'La bàn sống của riêng con' và 1 chủ đề con đang cực kỳ tò mò muốn học tiếp ở Tháng 2 nhé!",
    parentRubric: "Đánh giá 1–5 điểm: Bố/Mẹ hãy cùng con trao thưởng 1 trải nghiệm gia đình đặc biệt cho cột mốc 30 ngày và ghi lại mong muốn của con cho Tháng 2!",
    realLifeMission: "Nhiệm vụ đặc biệt Ngày 30: Tổ chức một buổi 'Hội đồng Gia đình' nhỏ 15 phút để con chia sẻ 3 quy tắc vàng của mình với Bố Mẹ và các em!"
  },

  // ==================== CHUYÊN ĐỀ TUẦN 5: TƯ DUY BIỆN CHỨNG KHI NGƯỜI LỚN CÁU GIẬN ====================
  {
    id: "adult_anger_1",
    week: 5,
    order: 31,
    topicKey: "tu-duy-bien-chung-khi-nguoi-lon-cau-gian-vo-co",
    minAge: 6,
    maxAge: 16,
    tags: ["perspective", "empathy", "fact_opinion", "curiosity"],
    dayLabel: "Tuần 5 • Chuyên đề Biện chứng 1",
    pillar: "Tư duy Biện chứng & Tâm lý",
    pillarColor: "violet",
    title: "Khi Người lớn Cáu giận không rõ lý do: Tảng băng trôi & Tư duy Biện chứng",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: true,
    image: "assets/images/lesson2_empathy_emotions.jpg",
    imageCaption: "Cơn cáu giận của người lớn giống phần nổi của tảng băng trôi: đằng sau nó có thể là một lỗi nhỏ con chưa thấy, hoặc một chiếc ly căng thẳng đã đầy tràn từ trước.",
    hook: "Con vừa mang cốc nước tới bàn thì Bố/Mẹ bỗng gắt lên rất to dù con chẳng làm đổ giọt nào! Lúc đó, bộ não hay nhảy ngay sang 1 trong 2 cực đoan: 'Chắc tại mình hư lắm' hoặc 'Bố/Mẹ thật vô lý, ghét mình rồi!'. Theo con, có tồn tại một góc nhìn thứ ba công bằng và sâu sắc hơn không?",
    theory: [
      "Tư duy biện chứng là nhìn cả hai mặt cùng tồn tại trong bối cảnh thực tế thay vì phán xét trắng–đen: (1) Cảm xúc bất ngờ, tủi thân của con là có thật và đáng tôn trọng; đồng thời (2) Người lớn cũng có giới hạn chịu đựng và đôi khi mất kiểm soát cảm xúc.",
      "Hai khả năng đằng sau cơn giận không rõ nguyên nhân: (a) Có một nguyên nhân con vô tình chưa nhận ra (gây nguy hiểm, lặp lại việc đã nhắc, làm gián đoạn việc gấp); HOẶC (b) Cơn giận 'lạc địa chỉ' (trông như vô cớ) vì chiếc 'ly nước căng thẳng' của người lớn đã đầy 99% từ công việc, tắc đường, đau đầu hay lo toan — chỉ 1 tiếng động nhỏ cũng làm tràn ly.",
      "Nguyên tắc công bằng: Hiểu được người lớn đang quá tải KHÔNG có nghĩa là con phải tự nhận hết lỗi về mình — một người lớn mệt mỏi và nóng nảy vẫn có thể đang rất thương con, chỉ là cách họ xả cảm xúc lúc đó chưa khéo."
    ],
    girl6Note: "Bố/Mẹ dùng 1 cốc nước đầy gần miệng làm ví dụ trực quan: chỉ thêm 1 giọt nước nhỏ là tràn, để bé hiểu vì sao đôi khi người lớn cáu bất ngờ không phải vì bé hư.",
    visualStory: "Chiều nay Mẹ đi làm về sau 2 tiếng kẹt xe và bị sếp phê bình. Về tới cửa, thấy đôi dép của Nam để hơi lệch, Mẹ bỗng quát rất lớn. Ban đầu Nam giật mình tủi thân định nghĩ 'Mẹ ghét mình rồi!'. Nhưng Nam nhớ tới Tư duy Biện chứng: 'Dép để lệch là việc nhỏ xíu — chắc hôm nay Mẹ đang mang một tảng đá áp lực rất nặng trong lòng nên ly nước cảm xúc bị tràn!'. Nhờ tách bạch được sự việc, Nam không còn thấy mình là đứa trẻ xấu nữa.",
    quiz: [
      {
        category: "curiosity",
        points: 15,
        q: "Khi một người lớn bỗng nổi nóng mà con hoàn toàn không hiểu lý do, suy nghĩ nào thể hiện Tư duy Biện chứng (đa chiều, đặt trong bối cảnh)?",
        options: [
          {
            text: "'Chắc chắn mình là đứa trẻ hư hỏng, chẳng làm được việc gì nên hồn.'",
            best: false,
            feedback: "Xu hướng tự đổ hết lỗi lên bản thân khi chưa rõ sự thật dễ làm con tổn thương lòng tự trọng. Một cơn cáu giận của người khác không phải là bản án về giá trị của con."
          },
          {
            text: "'Cơn giận này làm mình hơi sợ và chưa rõ nguyên nhân — có thể mình vô tình sơ suất gì đó, hoặc người lớn đang quá tải chuyện khác nên giận lây. Mình cần bình tĩnh quan sát đã.'",
            best: true,
            feedback: "Một ý rất hay và sắc sảo! (+15 điểm Thám tử) Con vừa công nhận cảm xúc thật của mình, vừa mở rộng góc nhìn đặt cơn giận vào đúng bối cảnh nhân – quả."
          },
          {
            text: "'Người lớn lúc nào cũng vô lý và hết thương mình rồi!'",
            best: false,
            feedback: "Góc nhìn này dễ xuất hiện khi ta đang ấm ức, nhưng kết luận tuyệt đối 'lúc nào cũng / hết thương' thường bỏ qua hoàn cảnh nhất thời và khiến hai người xa cách hơn."
          }
        ]
      },
      {
        category: "empathy",
        points: 15,
        q: "Hiểu rằng người lớn đôi khi cáu giận 'lạc địa chỉ' (vô cớ với con) vì quá mệt mỏi có nghĩa là gì?",
        options: [
          {
            text: "Nghĩa là lỗi đó KHÔNG phải của con, nhưng con hiểu được nguyên nhân để không hoảng loạn và chọn cách ứng xử khôn ngoan hơn.",
            best: true,
            feedback: "Ý tưởng rất tinh tế! (+15 điểm Thấu hiểu) Thấu hiểu bối cảnh giúp con giữ cái đầu tỉnh táo mà vẫn bảo vệ trọn vẹn lòng tự trọng của mình."
          },
          {
            text: "Nghĩa là con phải tự nhận hết lỗi về mình dù con không làm sai gì cả.",
            best: false,
            feedback: "Nhận lỗi oan để làm hài lòng người khác có thể khiến con chịu ấm ức kéo dài. Hiểu cho sự mệt mỏi của người lớn khác với việc tự nhận lỗi không thuộc về mình."
          }
        ]
      }
    ],
    openQuestion: "Con có từng gặp một lần người lớn (bố mẹ, ông bà, thầy cô) cáu giận mà lúc đó con không hiểu vì sao không? Nếu dùng 'Chiếc kính Biện chứng' nhìn lại chuyện đó bây giờ, con đoán có những nguyên nhân ẩn nào đằng sau?",
    parentRubric: "Đánh giá 1–5 sao: Khuyến khích con nói thật cảm giác lúc bị mắng mà không sợ bị phạt; Bố/Mẹ cũng có thể dũng cảm chia sẻ 1 lần chính mình từng mệt nên cáu oan để làm gương cho con.",
    realLifeMission: "Nhiệm vụ 2 phút: Hỏi Bố hoặc Mẹ 'Có bao giờ hồi nhỏ Bố/Mẹ cũng từng bị người lớn mắng oan lúc họ đang mệt không? Lúc đó Bố/Mẹ thấy thế nào?'"
  },

  {
    id: "adult_anger_2",
    week: 5,
    order: 32,
    topicKey: "giai-quyet-tam-ly-ngay-lap-tuc-va-lau-dai-khi-bi-cau-gian",
    minAge: 6,
    maxAge: 16,
    tags: ["empathy", "boundaries", "ethics"],
    dayLabel: "Tuần 5 • Chuyên đề Biện chứng 2",
    pillar: "Sức khỏe Tâm lý & Tự chủ",
    pillarColor: "rose",
    title: "Tâm lý Vững vàng trước Cơn bão: Sơ cứu Ngay lập tức & Bảo vệ Lâu dài",
    durationWeekday: 15,
    durationWeekend: 25,
    hasOpenQuestion: true,
    image: "assets/images/lesson4_peer_pressure.jpg",
    imageCaption: "Khi cơn bão cảm xúc bất ngờ ập tới, con cần 'lá chắn sơ cứu' cho 10 giây đầu và 'bộ lọc lành mạnh' để trái tim không mang vết xước lâu dài.",
    hook: "Vì sao có những bạn bị người lớn quát oan một lần thì buồn mất cả tuần và sợ hãi không dám nói chuyện nữa, còn có bạn tuy vẫn buồn nhưng rất nhanh lấy lại bình tĩnh và không tự ghét bản thân? Bí mật nằm ở cách chăm sóc tâm lý bên trong!",
    theory: [
      "Sơ cứu tâm lý NGAY LẬP TỨC (3 bước trong 10 giây): (1) Dựng lá chắn thầm trong đầu: 'Đây là cơn bão của người lớn, chưa phải lỗi của mình'; (2) Hạ nhiệt cơ thể bằng cách hít vào 4 giây – thở ra 4 giây, thả lỏng hai vai và bàn tay; (3) Giữ khoảng lùi an toàn, chờ cơn sóng cao nhất đi qua.",
      "Bảo vệ tâm lý LÂU DÀI (không để tổn thương tích tụ): Tách bạch 'Hành vi cụ thể' (có thể rút kinh nghiệm nếu đúng là mình sơ suất) với 'Giá trị con người' (con vẫn luôn đáng quý, không bao giờ là đồ bỏ đi hay vô dụng).",
      "Xả cảm xúc đúng cách & giữ ranh giới an toàn: Không nuốt giận hay tự trách âm ỉ nhiều ngày — hãy viết ra giấy, vẽ cảm xúc hoặc tâm sự với người lớn đáng tin cậy (Bố/Mẹ còn lại, ông bà, thầy cô) nếu cơn giận vô cớ lặp lại làm con sợ hãi kéo dài."
    ],
    girl6Note: "Cùng bé tập 'Tư thế siêu anh hùng bình tĩnh': đặt tay lên bụng, thổi nhẹ như thổi bong bóng xà phòng 3 lần mỗi khi thấy tim đập nhanh vì ai đó nói to.",
    visualStory: "Tối qua, vì quá sốt ruột chuyện công việc mà chú của Minh lỡ gắt ầm lên khi Minh chỉ hỏi mượn cái kéo. Tim Minh đập thình thịch, mắt cay xè. Thay vì chạy vào góc khóc nức nở rồi nghĩ 'Chẳng ai thích mình', Minh thả lỏng vai, hít thở 3 nhịp chậm và tự nhủ: 'Mình chỉ hỏi mượn kéo bình thường, không làm gì sai — chú đang căng thẳng thôi'. Tối đó Minh viết cảm giác buồn vào sổ tay và kể nhẹ với Mẹ, sáng hôm sau lòng Minh lại nhẹ tênh.",
    quiz: [
      {
        category: "empathy",
        points: 15,
        q: "Ngay trong giây phút người lớn đang lớn tiếng bất ngờ khiến tim con đập nhanh và hơi hoảng, bước sơ cứu tâm lý ĐẦU TIÊN giúp con vững vàng là gì?",
        options: [
          {
            text: "Hít thở chậm, thả lỏng vai và tự nhủ: 'Bình tĩnh đã, cơn nóng này chưa chắc là lỗi của mình — mình giữ an toàn cảm xúc trước.'",
            best: true,
            feedback: "Một ý rất hay! (+15 điểm Thấu hiểu) Khi cơ thể dịu nhịp thở, bộ não lý trí sẽ giữ được sự tỉnh táo thay vì rơi vào hoảng loạn hay bật lại theo bản năng."
          },
          {
            text: "Tự mắng mình trong đầu thật nhiều để nhanh hết bị chú ý.",
            best: false,
            feedback: "Tự tấn công bản thân khi đang căng thẳng sẽ khiến con chịu tổn thương kép — vừa từ bên ngoài, vừa từ chính suy nghĩ của mình."
          },
          {
            text: "Gào to hơn để át tiếng người lớn ngay lúc đó.",
            best: false,
            feedback: "Phản xạ này dễ đẩy nhịp tim và sự căng thẳng của cả hai lên đỉnh điểm, khiến con càng mệt mỏi hơn về sau."
          }
        ]
      },
      {
        category: "kindness",
        points: 15,
        q: "Về LÂU DÀI, thói quen nào giúp tâm lý con khỏe mạnh sau những lần gặp cơn giận bất ngờ từ người lớn?",
        options: [
          {
            text: "Khép kín hoàn toàn, không bao giờ kể cảm xúc thật với ai nữa để đỡ bị mắng.",
            best: false,
            feedback: "Đóng chặt cảm xúc có thể tạo cảm giác an toàn tạm thời, nhưng lâu dài sẽ làm con thấy cô đơn và khó kết nối với những người thương con."
          },
          {
            text: "Gọi tên rõ nỗi buồn của mình (viết/vẽ/tâm sự), không dán nhãn xấu lên bản thân và chia sẻ với người tin cậy nếu việc đó lặp lại nhiều lần.",
            best: true,
            feedback: "Một góc nhìn rất lành mạnh! (+15 điểm Nhân ái với chính mình) Biết chăm sóc cảm xúc và tìm sự nâng đỡ đúng lúc là nền tảng của sức khỏe tinh thần bền vững."
          }
        ]
      }
    ],
    openQuestion: "Khi lỡ bị ai đó lớn tiếng làm con buồn hoặc giật mình, điều gì thường giúp trái tim con nguôi lại nhanh nhất (thở chậm, ôm gấu bông, viết ra giấy, uống ngụm nước hay tâm sự với một người tin cậy)?",
    parentRubric: "Đánh giá 1–5 sao: Ghi nhận mọi 'công cụ hạ nhiệt' mà con tự chọn cho bản thân và giúp con chuẩn bị sẵn 1 góc bình yên nhỏ trong nhà khi con cần nghỉ 5 phút.",
    realLifeMission: "Nhiệm vụ 2 phút: Tự thiết kế 'Bộ sơ cứu 3 món' cho trái tim con (1 động tác thở + 1 câu tự nhủ + 1 người để tâm sự) và kể lại cho Bố/Mẹ nghe!"
  },

  {
    id: "adult_anger_3",
    week: 5,
    order: 33,
    topicKey: "thai-do-va-cach-doi-dap-hop-ly-khi-nguoi-lon-nong-gian",
    minAge: 7,
    maxAge: 16,
    tags: ["social", "boundaries", "debate", "empathy"],
    dayLabel: "Tuần 5 • Chuyên đề Biện chứng 3",
    pillar: "Giao tiếp & Bản lĩnh Ứng xử",
    pillarColor: "blue",
    title: "Thái độ & Cách Đối đáp Hợp lý: Điềm tĩnh, Lễ phép mà vẫn Giữ Tự trọng",
    durationWeekday: 15,
    durationWeekend: 30,
    hasOpenQuestion: true,
    image: "assets/images/lesson6_kindness_boundaries.jpg",
    imageCaption: "Bản lĩnh không nằm ở việc cãi to hơn, cũng không phải sợ sệt nhận lỗi oan — mà ở giọng nói điềm tĩnh, lễ phép và rõ ràng.",
    hook: "Khi bị người lớn gắt lên vô cớ, nếu con cãi tay đôi và đóng sầm cửa thì lửa bùng to hơn; còn nếu con cứ cúi gằm nhận lỗi oan thì trong lòng ấm ức mãi. Vậy đâu là thái độ và câu nói 'vừa hạ nhiệt, vừa giữ được tự trọng'?",
    theory: [
      "Thái độ vàng — Tránh 2 thái cực: Không 'đổ dầu vào lửa' (trừng mắt, liếc xéo, nói móc 'Lúc nào cũng mắng vô cớ!', đập đồ) và cũng không 'đánh mất mình' (run sợ nhận lỗi không phải của mình hoặc dỗi ngầm cả tuần).",
      "Ngôn ngữ cơ thể & giọng nói hạ nhiệt: Hạ tông giọng nhỏ và chậm hơn người đang nóng 1 nhịp, giữ tư thế ngay ngắn, ánh mắt bình tĩnh lễ phép — sự điềm tĩnh của con thường tự nhiên làm cơn nóng của người lớn chững lại.",
      "3 mẫu câu đối đáp hợp lý theo từng tình huống: (1) Chưa rõ lý do: 'Con thấy Bố/Mẹ đang rất mệt, con chưa rõ mình làm sai ở đâu, Bố/Mẹ nói chậm lại cho con nghe được không ạ?'; (2) Người lớn quá nóng chưa nghe được: 'Con biết Bố/Mẹ đang căng thẳng, con xin phép ra góc bàn ngồi 5 phút rồi mình nói tiếp ạ'; (3) Bị hiểu lầm: 'Thật sự việc đó con không làm ạ, lát nữa bình tĩnh hơn con xin kể rõ đầu đuôi cho Bố/Mẹ nghe nhé.'"
    ],
    visualStory: "Cốc sữa trên bàn bị đổ ướt tập hồ sơ, Bố vừa bước vào tưởng Khoa làm đổ nên mắng gay gắt. Khoa rất muốn hét lên 'Bố vô lý quá, con có làm đâu!'. Nhưng Khoa hít 1 hơi, nhìn thẳng bình tĩnh và nói giọng nhỏ rõ ràng: 'Bố ơi, con thấy hồ sơ ướt nên Bố rất lo. Nhưng thật sự lúc nãy chú mèo nhảy lên bàn làm đổ, không phải con ạ. Để con lấy khăn lau cùng Bố trước, xong con kể lại cho Bố nghe nhé.' Nghe giọng điềm tĩnh của con, Bố khựng lại ngay, dịu giọng và nói: 'Ồ, Bố xin lỗi vì nóng vội chưa hỏi kỹ con!'",
    quiz: [
      {
        category: "empathy",
        points: 15,
        q: "Người lớn đang rất căng thẳng và gắt lên với con về một việc con không hiểu lý do. Cách đối đáp nào vừa giữ được lễ phép vừa giúp hạ nhiệt tình huống?",
        options: [
          {
            text: "Nói giọng nhỏ, chậm và rõ: 'Con thấy Bố/Mẹ đang rất mệt/giận, con chưa rõ con đã làm sai chỗ nào ạ. Bố/Mẹ chỉ giúp con hoặc chờ 5 phút nữa mình nói chuyện nhé ạ.'",
            best: true,
            feedback: "Một ý rất hay! (+15 điểm Thấu hiểu & Giao tiếp) Câu nói vừa thể hiện sự tôn trọng, vừa giữ vững ranh giới tự trọng và kéo cuộc trò chuyện trở lại vùng bình tĩnh."
          },
          {
            text: "Khoanh tay lườm lại rồi nói to: 'Bố/Mẹ toàn trút giận vô cớ lên đầu con!'",
            best: false,
            feedback: "Cảm giác bức xúc rất dễ khiến ta muốn nói câu này, nhưng khi người lớn đang ở đỉnh nóng giận, cách đáp gắt thường làm cuộc cãi vã bùng to hơn và họ không còn nghe ra nỗi oan của con."
          },
          {
            text: "Vội vàng nói 'Vâng, tất cả là lỗi của con!' dù con không hiểu chuyện gì, rồi vào phòng khóc một mình.",
            best: false,
            feedback: "Nhận lỗi cho xong chuyện có thể dập tắt tiếng mắng lúc đó, nhưng lại khiến con chịu oan ức và người lớn cũng không nhận ra họ đang hiểu nhầm con."
          }
        ]
      },
      {
        category: "curiosity",
        points: 15,
        q: "Khi con muốn giải thích rằng mình bị hiểu lầm (như chuyện chú mèo làm đổ cốc nước), cách nói nào dễ được người lớn lắng nghe nhất?",
        options: [
          {
            text: "Chỉ tập trung kể rõ sự thật ngắn gọn bằng giọng bình tĩnh, đồng thời đề nghị cùng xử lý việc trước mắt trước khi giải thích dài dòng.",
            best: true,
            feedback: "Rất bản lĩnh và thông minh! (+15 điểm Phản biện) Khi nỗi lo trước mắt (như hồ sơ bị ướt) được chia sẻ, não lý trí của người lớn sẽ mở ra để lắng nghe sự thật."
          },
          {
            text: "Đứng tranh cãi thật lâu xem ai đúng ai sai trong khi nước vẫn đang chảy ướt hết giấy tờ.",
            best: false,
            feedback: "Khi sự cố trước mắt chưa được xử lý, cảm giác sốt ruột sẽ khiến người lớn càng khó tập trung nghe lời giải thích của con."
          }
        ]
      }
    ],
    openQuestion: "Trong 3 mẫu câu đối đáp ở bài học (hỏi rõ nguyên nhân / xin nghỉ 5 phút / nói rõ sự thật khi bị hiểu lầm), con thấy câu nào hợp với tính cách của con nhất? Con có muốn tự chế lại thành câu nói theo phong cách tự nhiên của riêng con không?",
    parentRubric: "Đánh giá 1–5 sao: Khuyến khích con thử đọc thành tiếng câu đối đáp con chọn bằng giọng điềm tĩnh; Bố/Mẹ đóng vai ngược lại để hai người cùng tập dượt vui vẻ.",
    realLifeMission: "Nhiệm vụ 2 phút: Diễn thử 1 tình huống vui cùng Bố/Mẹ — Bố/Mẹ giả vờ đang cáu vì chiếc cốc đổ, còn con thực hành nói 1 câu đối đáp vừa lễ phép vừa bình tĩnh!"
  },

  {
    id: "adult_anger_4",
    week: 5,
    order: 34,
    topicKey: "tuong-tac-voi-nguoi-lon-giai-quyet-van-de-giua-hai-nguoi",
    minAge: 8,
    maxAge: 18,
    tags: ["debate", "perspective", "empathy", "ethics", "boundaries"],
    dayLabel: "Tuần 5 • Chuyên đề Biện chứng 4",
    pillar: "Đối thoại & Giải quyết Xung đột",
    pillarColor: "green",
    title: "Cầu nối Hai Chiều: Cách Tương tác với Người lớn để Giải quyết Tận gốc",
    durationWeekday: 20,
    durationWeekend: 35,
    hasOpenQuestion: true,
    image: "assets/images/lesson1_fact_opinion.jpg",
    imageCaption: "Không bao giờ 'họp giải quyết vấn đề' giữa lúc cơn bão đang nổi — hãy mở chiếc cầu đối thoại vào Thời điểm Vàng khi cả hai đều đã bình tĩnh.",
    hook: "Sau khi cơn cáu giận đã đi qua, nhiều gia đình chọn cách 'lờ đi coi như chưa có chuyện gì'. Nhưng nếu lần sau chuyện đó lại lặp lại thì sao? Làm thế nào để một bạn nhỏ vẫn có thể trò chuyện bình đẳng, tôn trọng và cùng người lớn tháo gỡ tận gốc vấn đề giữa hai người?",
    theory: [
      "Chọn 'Thời điểm Vàng': Tuyệt đối không tranh luận đúng–sai lúc đang căng thẳng. Hãy đợi 20–30 phút hoặc tối hôm đó khi cả hai đã ăn cơm, thư giãn và 'não suy nghĩ' đã bật lại hoàn toàn.",
      "Công thức Đối thoại 4 Bước ('Cầu nối Hai Chiều'): (1) Xin phép mở lời nhẹ nhàng ('Bố/Mẹ ơi, con muốn nói chuyện 2 phút về chuyện lúc chiều để hai người hiểu nhau hơn ạ'); (2) Nói bằng 'Con cảm thấy...' (I-statement) thay vì buộc tội ('Lúc đó con bất ngờ và hơi buồn vì chưa rõ lý do'); (3) Hỏi thăm để lắng nghe góc nhìn của người lớn ('Do con có sơ suất gì hay hôm nay Bố/Mẹ có chuyện mệt ạ?'); (4) Cùng lập 'Quy ước lần sau'.",
      "Xây 'Mật mã phối hợp' & Ranh giới an toàn: Hai người có thể thống nhất 1 tín hiệu (VD: khi người lớn quá mệt sắp cáu thì nói 'Đèn Vàng' để con chủ động giữ yên lặng, tránh trút giận oan lên con). Và nhớ: nếu một người lớn thường xuyên trút giận làm tổn thương con mà không thay đổi, con luôn có quyền tìm đến một người lớn đáng tin cậy khác (Bố/Mẹ còn lại, ông bà, thầy cô) để được lắng nghe và bảo vệ."
    ],
    visualStory: "Tối hôm sau khi cả nhà đang ăn hoa quả vui vẻ, An nhẹ nhàng bảo Mẹ: 'Mẹ ơi, con hỏi chuyện chiều qua một chút được không? Lúc Mẹ gắt khi con chưa kịp cất sách, con hơi giật mình và buồn vì con đang làm dở bài. Có phải hôm qua Mẹ rất mệt không ạ?'. Mẹ bất ngờ rồi ôm An: 'Đúng rồi, hôm qua Mẹ đau đầu quá nên lỡ to tiếng với con, Mẹ xin lỗi nhé!'. Hai mẹ con liền nghĩ ra 'Mật mã Pin Đỏ': hôm nào Mẹ mệt còn dưới 10% pin, Mẹ sẽ báo trước để An giúp giữ yên tĩnh và hai mẹ con không hiểu lầm nhau nữa.",
    quiz: [
      {
        category: "empathy",
        points: 20,
        q: "Khi cả hai đã bình tĩnh lại sau một lần hiểu lầm căng thẳng, câu mở lời nào dễ giúp người lớn mở lòng lắng nghe con nhất?",
        options: [
          {
            text: "'Bố/Mẹ ơi, chuyện lúc chiều làm con hơi buồn vì chưa rõ lý do. Bây giờ mình nói chuyện 2 phút để con hiểu thêm ý Bố/Mẹ, và lần sau hai người phối hợp tốt hơn được không ạ?'",
            best: true,
            feedback: "Một cách mở lời cực kỳ trưởng thành! (+20 điểm Thấu hiểu & Đối thoại) Dùng ngôn ngữ 'Con cảm thấy...' và hướng tới giải pháp chung giúp người lớn không rơi vào thế phòng thủ."
          },
          {
            text: "'Bố/Mẹ nợ con một lời xin lỗi vì chiều nay mắng con vô cớ đấy!'",
            best: false,
            feedback: "Mong muốn được công nhận nỗi oan là hoàn toàn dễ hiểu, nhưng mở đầu bằng giọng đòi hỏi hay buộc tội thường khiến cái tôi của người lớn dựng hàng rào phòng thủ."
          },
          {
            text: "Không nói gì hết, cứ giữ ấm ức trong lòng rồi lần sau tránh mặt người lớn luôn.",
            best: false,
            feedback: "Tránh né giúp khỏi phải đối thoại ngay lúc đó, nhưng khoảng cách giữa hai người sẽ ngày càng xa và hiểu lầm cũ vẫn có thể lặp lại."
          }
        ]
      },
      {
        category: "kindness",
        points: 20,
        q: "Tại sao bước 4 ('Cùng đặt quy ước / mật mã cho lần sau') lại cực kỳ quan trọng trong việc giải quyết vấn đề giữa hai người?",
        options: [
          {
            text: "Vì nó chuyển cuộc trò chuyện từ 'ai có lỗi' sang 'lần sau cả hai cùng làm gì để tốt hơn' — cả con và người lớn đều có trách nhiệm với nhau.",
            best: true,
            feedback: "Xuất sắc! (+20 điểm Nhân ái & Tư duy hệ thống) Đây chính là nghệ thuật giải quyết xung đột Win–Win mà ngay cả các nhà ngoại giao và chuyên gia tâm lý cũng dùng."
          },
          {
            text: "Vì nó giúp chứng minh con luôn luôn đúng còn người lớn luôn luôn sai.",
            best: false,
            feedback: "Mục tiêu của đối thoại hai chiều không phải để phân thắng – thua, mà để hai người hiểu nhau hơn và đối xử công bằng, tử tế hơn trong tương lai."
          }
        ]
      }
    ],
    openQuestion: "Nếu con và Bố/Mẹ cùng tạo ra một 'Mật mã gia đình' để báo hiệu khi một trong hai người đang quá mệt hoặc sắp nổi nóng (giống 'Mật mã Pin Đỏ' hay 'Đèn Vàng'), con muốn đặt tên mật mã là gì và khi nghe mật mã đó thì hai người sẽ làm gì?",
    parentRubric: "Đánh giá 1–5 sao: Bố/Mẹ hãy thực sự cùng con thống nhất 1 'Mật mã gia đình' dùng chung cho CẢ Bố/Mẹ lẫn con — đây là cam kết tôn trọng hai chiều cực kỳ quý giá cho sự trưởng thành tâm lý của bé.",
    realLifeMission: "Nhiệm vụ đặc biệt cùng Bố/Mẹ: Thống nhất 1 'Mật mã hạ nhiệt' của riêng nhà mình và dán hoặc nhắc nhau thử áp dụng trong tuần này nhé!"
  }
];
