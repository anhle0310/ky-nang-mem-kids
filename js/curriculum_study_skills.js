// Bộ giáo trình 28 ngày: "Rèn kỹ năng học tiểu học" (Lớp 1 – Lớp 5 | 6 – 11 tuổi)
// 3 trụ cột trọng tâm:
//   1. Tăng tính tập trung khi học
//   2. Biết sử dụng giấy nháp khoa học khi làm Toán & các môn liên quan (Tiếng Việt, Khoa học, Tiếng Anh)
//   3. Gọn gàng, ngăn nắp (bàn học, sách vở, hộp bút, cặp sách & góc sinh hoạt)
window.PrimaryStudySkillsCurriculum = {
  id: "curr_primary_study_28",
  title: "Rèn kỹ năng học tiểu học",
  description:
    "Bộ giáo trình 28 ngày (4 tuần) dành cho học sinh Lớp 1 – Lớp 5 (6–11 tuổi): tăng tính tập trung khi học, biết dùng giấy nháp khoa học khi làm Toán & các môn liên quan, và rèn thói quen gọn gàng ngăn nắp mỗi ngày.",
  applyScope: "age_group",
  minAge: 6,
  maxAge: 11,
  targetChildIds: [],
  deliveryMode: "prepend",
  isActive: true,
  isBuiltInCurriculum: true,
  createdAt: 1735300000000,
  updatedAt: 1735300000000,
  createdDateLabel: "2026-12-28",
  lessons: [
    // ==================== TUẦN 1: DỌN "SÂN BAY" & KHỞI ĐỘNG NÃO TẬP TRUNG ====================
    {
      id: "ps_day1",
      week: 1,
      order: 1,
      topicKey: "ren-hoc-tieu-hoc-ban-hoc-3-mon-buong-lai-phi-cong",
      minAge: 6,
      maxAge: 11,
      tags: ["visual_short", "curiosity", "boundaries"],
      dayLabel: "Tuần 1 • Ngày 1",
      pillar: "Gọn gàng & Ngăn nắp",
      pillarColor: "green",
      title: "Chiếc bàn học như Buồng lái Phi công (Quy tắc 3 Món)",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson6_kindness_boundaries.jpg",
      imageCaption: "Bàn học thoáng gọn chỉ để đúng 3 món cần dùng giúp đôi mắt bình tĩnh và bộ não vào guồng học ngay lập tức.",
      hook: "Con thử tưởng tượng một phi công lái máy bay mà trên bảng điều khiển để lẫn siêu nhân, vỏ bánh kẹo, 20 cây bút và truyện tranh thì chuyện gì sẽ xảy ra? Mặt bàn học của con lúc bắt đầu làm bài có giống 'buồng lái gọn gàng' chưa?",
      theory: [
        "Mỗi món đồ thừa trên bàn giống một 'người gọi tên con' — mắt nhìn thấy là não tự động phân tâm ngay cả khi con không cầm lên chơi.",
        "Quy tắc 3 Món khi ngồi vào bàn: Trên mặt bàn chỉ để đúng (1) Sách/vở của môn đang làm, (2) Bút + thước/tẩy cần dùng, (3) Tờ/quyển giấy nháp.",
        "Tất cả đồ chơi, truyện tranh, sách môn khác tạm 'về đúng vị trí nghỉ' trên kệ hoặc trong cặp trước khi mở vở."
      ],
      girl6Note: "Cho bé Lớp 1–2 tự đếm to '1 – 2 – 3 món' trên bàn trước khi học, giống trò chơi phi công kiểm tra buồng lái trước khi cất cánh.",
      visualStory: "Trước kia trên bàn Minh lúc nào cũng bày đầy xe mô hình, 3 hộp bút màu và truyện Doraemon. Mỗi tối Minh làm 5 bài Toán mất gần 1 tiếng vì cứ viết 2 dòng lại cầm xe đẩy một vòng. Hôm nay Minh cất hết đồ chơi vào hộp, chỉ giữ vở Toán, bút chì và vở nháp trên bàn — kết quả Minh làm xong vèo trong 15 phút và còn thừa giờ chơi Lego thoải mái!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Trước khi làm bài tập Toán, trên mặt bàn học nên bày những món nào để não dễ tập trung nhất?",
          options: [
            {
              text: "Bày sẵn sách Toán, sách Tiếng Việt, hộp bút màu 36 cây và 1 món đồ chơi nhỏ để lúc nào mỏi thì chơi.",
              best: false,
              feedback: "Để quá nhiều đồ trên bàn dễ khiến mắt con bị kéo sang món khác và mất thời gian gấp đôi cho cùng một bài tập."
            },
            {
              text: "Chỉ giữ đúng 3 món: Sách/vở Toán, bút + thước/tẩy đang dùng và giấy nháp — mọi thứ khác cất gọn khỏi mặt bàn.",
              best: true,
              feedback: "Một ý rất hay! (+15 điểm Tập trung) Bàn gọn giúp mắt dịu, đầu óc nhẹ và làm bài nhanh hơn hẳn."
            }
          ]
        },
        {
          category: "kindness",
          points: 15,
          q: "Học xong môn Toán và chuẩn bị chuyển sang môn Tiếng Việt, thói quen nào giúp bàn học luôn ngăn nắp?",
          options: [
            {
              text: "Gấp vở Toán xếp gọn sang một góc hoặc cho vào cặp trước, rồi mới mở sách vở Tiếng Việt ra.",
              best: true,
              feedback: "Rất chuyên nghiệp! (+15 điểm Ngăn nắp) Đổi môn gọn gàng giúp sách vở không bị chồng chéo hay rơi mất bài."
            },
            {
              text: "Mở chồng vở Tiếng Việt đè luôn lên trên vở Toán cho nhanh.",
              best: false,
              feedback: "Chồng vở lên nhau dễ làm quăn mép giấy, nhòe mực và lúc tìm lại bài cũ sẽ rất rối mắt."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút ngay bây giờ: Dọn mặt bàn học của con theo đúng Quy tắc 3 Món rồi khoe 'Buồng lái Phi công' với Bố/Mẹ!"
    },

    {
      id: "ps_day2",
      week: 1,
      order: 2,
      topicKey: "ren-hoc-tieu-hoc-chiec-den-pin-tap-trung-3-ke-trom",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "visual_short"],
      dayLabel: "Tuần 1 • Ngày 2",
      pillar: "Tăng tính Tập trung",
      pillarColor: "blue",
      title: "Chiếc Đèn pin Tập trung & Truy tìm '3 Kẻ trộm Chú ý'",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson1_fact_opinion.jpg",
      imageCaption: "Sự tập trung giống ánh sáng của chiếc đèn pin: chiếu thẳng vào 1 điểm sẽ sáng rực, quay lung tung sẽ mờ nhòe.",
      hook: "Vì sao khi con xem bộ phim hoạt hình con mê tít thì ai gọi 3 lần con cũng không nghe, nhưng lúc ngồi học bài chỉ cần một con muỗi bay qua là con đã quay đầu nhìn theo ngay?",
      theory: [
        "Bộ não của chúng ta giống một chiếc Đèn pin: mỗi lúc chỉ chiếu sáng rõ nhất vào ĐÚNG 1 việc. Khi chiếu thẳng vào trang vở, con hiểu bài rất nhanh và nhớ lâu.",
        "3 'Kẻ trộm Tập trung' hay gặp nhất ở học sinh tiểu học: (1) Đồ chơi & tivi/điện thoại gần chỗ học, (2) Đứng dậy lặt vặt liên tục (uống nước, đi tìm tẩy, ngó cửa), (3) Nói chuyện lan man giữa chừng.",
        "Mẹo 'Khóa cửa chống trộm' trước giờ học: Uống sẵn 1 ngụm nước, đi vệ sinh xong, đặt đồng hồ và tắt/để xa màn hình trước khi mở vở."
      ],
      girl6Note: "Dùng bàn tay làm 'ống nhòm đèn pin' chiếu thẳng vào từng câu bài tập để bé nhỏ hào hứng cảm nhận thế nào là nhìn tập trung 1 chỗ.",
      visualStory: "Lan ngồi làm bài chính tả nhưng tivi ngoài phòng khách đang bật phim hoạt hình. Cứ viết được 3 chữ Lan lại ngẩng lên liếc màn hình một cái, kết quả viết sai 4 lỗi và mất 40 phút mới xong. Hôm sau Lan nhờ Bố tắt tivi 15 phút và uống nước trước khi ngồi xuống — Lan viết một mạch đẹp như in không sai chữ nào!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Đâu là cách chuẩn bị thông minh nhất để '3 Kẻ trộm Tập trung' không phá đám giờ học của con?",
          options: [
            {
              text: "Vừa học vừa để điện thoại bên cạnh, thỉnh thoảng mở xem 1 phút cho đỡ chán.",
              best: false,
              feedback: "Mỗi lần liếc điện thoại, chiếc 'đèn pin' trong não bị kéo lệch hướng và phải mất rất nhiều phút mới quay lại tập trung như cũ."
            },
            {
              text: "Đi vệ sinh, uống nước, cất đồ chơi & để xa màn hình TRƯỚC khi ngồi vào bàn học.",
              best: true,
              feedback: "Một ý rất hay! (+15 điểm Tập trung) Chuẩn bị kỹ 1 phút đầu giúp cả buổi học trôi êm ru không bị ngắt quãng."
            }
          ]
        },
        {
          category: "empathy",
          points: 15,
          q: "Nếu đang học mà em nhỏ hoặc tiếng ồn bên ngoài làm con rất khó tập trung, cách xử lý nào hợp lý nhất?",
          options: [
            {
              text: "Nhẹ nhàng nhờ Bố/Mẹ hỗ trợ giảm tiếng ồn hoặc xin phép đóng khép cửa phòng 15 phút để con học xong nhanh.",
              best: true,
              feedback: "Rất văn minh và chủ động! (+15 điểm Tự chủ) Biết bảo vệ không gian tập trung của mình là thói quen của người học giỏi."
            },
            {
              text: "Quát ầm lên rồi bỏ luôn bài tập ra ngồi xem cùng mọi người.",
              best: false,
              feedback: "Bỏ bài giữa chừng khiến bài tập bị dồn sang tối muộn, lúc đó con sẽ càng mệt và mất ngủ hơn."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Con tự 'điểm mặt' 1 Kẻ trộm Tập trung hay xuất hiện nhất ở nhà mình và nói cho Bố/Mẹ cách con sẽ 'khóa cửa' nó tối nay!"
    },

    {
      id: "ps_day3",
      week: 1,
      order: 3,
      topicKey: "ren-hoc-tieu-hoc-giay-nhap-sieu-nang-luc-nha-toan-hoc",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "fact_opinion"],
      dayLabel: "Tuần 1 • Ngày 3",
      pillar: "Kỹ năng Dùng Nháp",
      pillarColor: "amber",
      title: "Giấy nháp là 'Bộ não thứ 2', KHÔNG phải vì mình học kém!",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson3_curiosity_questions.jpg",
      imageCaption: "Ngay cả các giáo sư Toán học và kiến trúc sư giỏi nhất thế giới cũng luôn cầm giấy nháp để nghĩ cho thật chắc!",
      hook: "Có bạn nghĩ rằng: 'Giỏi là phải tính nhẩm hết trong đầu, ai dùng giấy nháp là chậm!'. Theo con, giữa một bạn tính nhẩm siêu nhanh nhưng hay quên số nhớ bị sai mất 2 bài, và một bạn viết ra nháp cẩn thận đúng hết 10/10, ai mới thực sự thông minh?",
      theory: [
        "Bộ nhớ tạm trong đầu chúng ta giống một cái khay nhỏ: chỉ cầm được khoảng 3–4 con số cùng lúc. Nếu nhồi thêm số nhớ, bước trung gian và đơn vị vào đầu, rất dễ bị 'rơi số' và sai oan!",
        "Giấy nháp chính là 'Bộ não thứ 2': giúp con đặt các con số ra giấy để nhìn bằng mắt, giải phóng bộ não để suy nghĩ cách giải thông minh hơn.",
        "Khi nào NHẤT ĐỊNH nên dùng nháp? Khi phép tính có nhớ/mượn, phép tính nhiều bước, bài toán có lời văn, hoặc bài có đổi đơn vị (cm/dm/m, phút/giờ)."
      ],
      girl6Note: "Với bé Lớp 1–2, cho bé tập chấm bi, vẽ que tính hoặc viết phép tính cộng trừ có nhớ ra nháp — khen bé mỗi khi bé chủ động lấy nháp thay vì đoán mò.",
      visualStory: "Trong giờ kiểm tra Toán, Hùng muốn tỏ ra mình giỏi nên bài nào cũng tính nhẩm thật nhanh trong đầu, bỏ trắng tờ giấy nháp. Khi trả bài, Hùng tiếc hùi hụi vì bài `47 + 38` Hùng quên cộng 1 số nhớ nên ghi thành `75`! Còn bạn Chi đặt phép tính ngay ngắn ra nháp kiểm tra rõ từng hàng — Chi đạt điểm 10 tròn trĩnh mà vẫn xong sớm.",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Vì sao các nhà khoa học và học sinh học giỏi Toán luôn thích dùng giấy nháp?",
          options: [
            {
              text: "Vì giấy nháp giúp giữ các con số và bước tính rõ ràng trước mắt, tránh quên số nhớ và để đầu óc rảnh suy luận.",
              best: true,
              feedback: "Một góc nhìn cực kỳ chuẩn xác! (+15 điểm Thám tử Toán học) Dùng nháp là dấu hiệu của người làm việc cẩn thận và khoa học."
            },
            {
              text: "Vì họ không thuộc bảng cộng trừ nên mới phải dùng nháp.",
              best: false,
              feedback: "Ngược lại đấy! Càng làm những bài toán hay và nhiều bước, người giỏi càng cần nháp để thử ý tưởng và kiểm tra chắc chắn."
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Gặp phép tính có 2 bước như `85 - 27 + 16`, lựa chọn nào giúp con ít sai sót nhất?",
          options: [
            {
              text: "Nhẩm thật nhanh cả 2 bước trong đầu rồi ghi ngay kết quả vào vở.",
              best: false,
              feedback: "Tính nhẩm liền 2 phép tính có nhớ/mượn rất dễ nhầm hàng đơn vị hoặc quên trừ số mượn."
            },
            {
              text: "Đặt tính từng bước ra giấy nháp: tính `85 - 27` trước, lấy kết quả cộng tiếp `16`, nhìn rõ rồi mới chép vào vở.",
              best: true,
              feedback: "Ý tưởng rất vững vàng! (+15 điểm Dùng Nháp) Chậm hơn 10 giây trên nháp nhưng chắc chắn đúng 100%!"
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Chuẩn bị riêng 1 quyển vở nháp (hoặc tập giấy nháp đóng gọn) ghi tên con ngoài bìa 'BỘ NÃO THỨ 2 CỦA ...' và đặt sẵn trên bàn học!"
    },

    {
      id: "ps_day4",
      week: 1,
      order: 4,
      topicKey: "ren-hoc-tieu-hoc-quy-tac-15-phut-dong-ho-cat",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "visual_short"],
      dayLabel: "Tuần 1 • Ngày 4",
      pillar: "Tăng tính Tập trung",
      pillarColor: "blue",
      title: "Quy tắc 'Chặng Ngắn Siêu Tốc': Đua cùng Đồng hồ 10–15 Phút",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson4_peer_pressure.jpg",
      imageCaption: "Học tập trung 15 phút rồi nghỉ 3 phút hiệu quả gấp đôi việc ngồi uể oải nhìn đồng hồ suốt 1 tiếng!",
      hook: "Nếu Bố/Mẹ bảo 'Ngồi học suốt 1 tiếng mới được đứng dậy!', con thấy thế nào — chắc mỏi lưng và chỉ muốn mơ màng đúng không? Nhưng nếu thử thách chỉ là 'Chạy đua siêu tập trung trong đúng 15 phút rồi được nghỉ 3 phút', con có thấy nhẹ nhàng hơn hẳn không?",
      theory: [
        "Bộ não học sinh tiểu học làm việc tốt nhất theo từng CHẶNG NGẮN: Lớp 1–2 khoảng 10–12 phút/chặng; Lớp 3–5 khoảng 15–20 phút/chặng.",
        "Trong suốt 1 chặng đồng hồ chạy: chỉ làm bài, không đứng dậy, không nói chuyện riêng, không quay bút.",
        "Hết tiếng chuông 'Tíng toong': thưởng ngay 3–5 phút nghỉ giải lao THẬT (uống nước, vươn vai, nhìn xa thư giãn mắt) — KHÔNG mở điện thoại/game trong giờ nghỉ ngắn vì sẽ bị cuốn mất không quay lại bàn được!"
      ],
      girl6Note: "Dùng đồng hồ bấm giờ trên bàn (hoặc đồng hồ cát 10 phút) để bé Lớp 1–2 nhìn thấy thời gian trôi trực quan và thích thú khi về đích.",
      visualStory: "Mỗi tối cứ nhắc tới làm bài là Quân hay thở dài 'Dài quá con không làm nổi!'. Mẹ bày cho Quân trò chơi 'Phi hành gia 15 phút': bấm đồng hồ 15 phút để chinh phục trọn bài Toán, hết giờ được đứng dậy nhảy 10 cái và uống nước mát. Quân hào hứng làm liền 2 chặng là xong sạch bài tập tối sớm hơn mọi ngày tận nửa tiếng!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Sau khi học tập trung hết 1 chặng 15 phút, hoạt động nào trong 3 phút nghỉ giải lao giúp não tỉnh táo nhất cho chặng tiếp theo?",
          options: [
            {
              text: "Mở YouTube hoặc chơi 1 ván game trên điện thoại.",
              best: false,
              feedback: "Video ngắn và game có sức hút rất mạnh, khiến 3 phút dễ kéo thành 30 phút và làm mắt càng mỏi hơn."
            },
            {
              text: "Đứng dậy vươn vai, uống ngụm nước, nhìn ra cửa sổ xa cho mắt thư giãn rồi quay lại bàn.",
              best: true,
              feedback: "Một ý rất hay! (+15 điểm Tập trung) Nghỉ vận động nhẹ giúp máu lưu thông lên não và đôi mắt hết căng thẳng ngay."
            }
          ]
        },
        {
          category: "empathy",
          points: 15,
          q: "Khi đồng hồ chặng 15 phút vẫn còn 4 phút nữa mới hết nhưng con bỗng hơi chán muốn ngả đầu lên bàn, lựa chọn nào giúp rèn sức bền tốt nhất?",
          options: [
            {
              text: "Tự nhủ: 'Chỉ còn 4 phút nữa thôi, mình làm nốt câu này cho xong chặng rồi được đứng dậy nghỉ đàng hoàng!'",
              best: true,
              feedback: "Bản lĩnh tuyệt vời! (+15 điểm Tự chủ) Hoàn thành trọn vẹn từng chặng nhỏ giúp sức bền tập trung của con tăng lên mỗi ngày."
            },
            {
              text: "Tắt đồng hồ nghỉ luôn cho khỏe, lát nữa tính sau.",
              best: false,
              feedback: "Dừng giữa chừng dễ tạo thói quen bỏ dở mỗi khi hơi mỏi — cố thêm 4 phút ngắn ngủi sẽ mang lại cảm giác chiến thắng rất đã!"
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ tối nay: Thử bấm đồng hồ 1 chặng ngắn (10 phút cho Lớp 1–2 hoặc 15 phút cho Lớp 3–5) và chinh phục sạch mục tiêu trước khi chuông reo!"
    },

    {
      id: "ps_day5",
      week: 1,
      order: 5,
      topicKey: "ren-hoc-tieu-hoc-ngoi-nha-rieng-hop-but-cap-sach",
      minAge: 6,
      maxAge: 11,
      tags: ["visual_short", "ethics", "boundaries"],
      dayLabel: "Tuần 1 • Ngày 5",
      pillar: "Gọn gàng & Ngăn nắp",
      pillarColor: "green",
      title: "Mỗi Món đồ có 1 'Ngôi nhà riêng': Hộp bút & Cặp sách 5 Sao",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson6_kindness_boundaries.jpg",
      imageCaption: "Khi tẩy, thước và bút đều có đúng một 'ngôi nhà cố định', con chẳng bao giờ mất 10 phút lục tung cặp để tìm nữa!",
      hook: "Con đã bao giờ rơi vào cảnh: cô giáo đọc chính tả tới nơi rồi mà con vẫn lục tung cả cặp sách không thấy cây bút mực đâu, còn cục tẩy thì 'mất tích' bí ẩn chưa?",
      theory: [
        "Quy tắc 'Ngôi nhà riêng': Mỗi đồ dùng chỉ có ĐÚNG 1 chỗ ở (tẩy ở hộp bút, vở nháp ở ngăn giữa, phiếu bài tập ở bìa nút). Dùng xong đưa về đúng nhà trong 3 giây!",
        "Hộp bút tối giản: Chỉ để những món thực sự dùng học (2 bút viết/bút chì, 1 tẩy, 1 thước thẳng, 1 bút dạ quang/bút đỏ). Tránh nhồi đồ chơi nhỏ, giấy vụn hay 15 cây bút hết mực vào hộp bút.",
        "Phân khu Cặp sách 3 ngăn: Ngăn sát lưng để sách giáo khoa nặng; ngăn giữa để vở viết & vở nháp; ngăn nhỏ phía trước để hộp bút và khăn giấy."
      ],
      girl6Note: "Cùng bé đổ hết hộp bút ra bàn, phân loại thành 2 nhóm: 'Cần để đi học' (cất lại hộp) và 'Đồ chơi / bút hỏng' (cất ra ngoài).",
      visualStory: "Hộp bút của Bo nặng trịch vì chứa cả bút hết mực, nắp bút gãy, mấy viên bi và mẩu giấy vụn. Mỗi lần cần thước kẻ Bo phải móc ra cả đống đồ rơi lả tả xuống sàn lớp. Chủ nhật vừa rồi Bo làm cuộc 'tổng kiểm tra hộp bút', bỏ hết đồ thừa và chỉ giữ 5 món tinh gọn — sáng thứ Hai đi học, Bo mở hộp bút lấy gì có nấy trong 1 giây!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Tại sao hộp bút quá to và chứa quá nhiều thứ lặt vặt lại làm hại việc học của con?",
          options: [
            {
              text: "Vì tốn thời gian lục tìm bút khi cô đang giảng, dễ làm rơi ồn lớp và dễ biến thành đồ chơi gây mất tập trung.",
              best: true,
              feedback: "Một nhận xét rất tinh tường! (+15 điểm Ngăn nắp) Hộp bút gọn nhẹ giúp tay lấy nhanh và đầu óc không bị xao nhãng."
            },
            {
              text: "Càng nhiều bút và đồ trang trí lạ mắt trong hộp bút càng giúp học giỏi hơn.",
              best: false,
              feedback: "Đồ dùng đẹp vừa phải rất vui, nhưng quá nhiều món lấp lánh không dùng tới lại hay kéo mắt con rời khỏi trang vở."
            }
          ]
        },
        {
          category: "kindness",
          points: 15,
          q: "Dùng xong thước kẻ ở bàn học, khi nào là thời điểm tốt nhất để cất lại vào hộp bút?",
          options: [
            {
              text: "Cất ngay sau khi kẻ xong (mất đúng 3 giây) hoặc ngay lúc kết thúc môn đó.",
              best: true,
              feedback: "Thói quen 5 sao! (+15 điểm Ngăn nắp) Làm ngay trong 3 giây giúp đồ dùng không bao giờ bị thất lạc."
            },
            {
              text: "Cứ để vương trên bàn hay rơi xuống gầm ghế, cuối tuần dọn một thể.",
              best: false,
              feedback: "Để dồn tới cuối tuần thường khiến thước bị gãy hoặc mất tích ngay vào sáng hôm sau lúc con đang cần gấp."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Mở hộp bút của con ra 'khám sức khỏe' ngay — bỏ rác/bút hết mực, giữ lại đúng những món cần thiết nhất!"
    },

    {
      id: "ps_day6",
      week: 1,
      order: 6,
      topicKey: "ren-hoc-tieu-hoc-chia-o-giay-nhap-khong-thanh-bai-chien-truong",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "visual_short"],
      dayLabel: "Tuần 1 • Ngày 6",
      pillar: "Kỹ năng Dùng Nháp",
      pillarColor: "amber",
      title: "Chia Ô Giấy Nháp: Đừng biến Tờ nháp thành 'Bãi chiến trường'!",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson3_curiosity_questions.jpg",
      imageCaption: "Gấp tờ nháp làm 4 ô và đánh số Bài 1, Bài 2 giúp con tính rõ ràng, dễ dò lại và tiết kiệm giấy cực kỳ!",
      hook: "Con có từng viết nháp lung tung khắp tờ giấy — chỗ ngang, chỗ dọc, chỗ viết chồng lên số cũ — rồi lúc nhìn lại thì chính con cũng không biết đáp số `42` kia là của Bài 1 hay Bài 3 không?",
      theory: [
        "Nháp bừa bãi rất nguy hiểm: dễ chép nhầm đáp số của bài này sang bài kia, khó kiểm tra lại khi nghi ngờ mình tính sai, và rất tốn giấy.",
        "Kỹ thuật 'Nháp 4 Ô Siêu Gọn': Gấp đôi rồi gấp đôi nữa tờ giấy nháp (hoặc kẻ 1 đường dọc chia trang vở nháp làm 2 cột) để tạo các ô vuông rõ ràng.",
        "Mỗi ô chỉ giải ĐÚNG 1 bài/câu, ghi nhỏ số câu ở góc ô (VD: `B1:`, `B2:`) và khoanh tròn đáp số cuối cùng của ô đó trước khi chép sang vở sạch!"
      ],
      girl6Note: "Bố/Mẹ gấp sẵn 1 tờ A4 thành 4 ô cho bé Lớp 1–2 thử viết mỗi bài Toán vào 1 ô riêng, bé sẽ thấy cực kỳ thích mắt và dễ nhìn!",
      visualStory: "Trong một bài kiểm tra Toán, Hà làm nháp tràn lan khắp tờ giấy không có thứ tự. Lúc làm xong Bài 4 ra kết quả `28`, Hà vội nhìn lên tờ nháp lại chép nhầm số `82` của Bài 2 vào vở! Từ ngày tập chia trang vở nháp thành 4 ô đánh số `B1, B2, B3, B4`, Hà không bao giờ chép nhầm nữa và lúc soát bài chỉ liếc 5 giây là kiểm tra xong!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Lợi ích lớn nhất của việc chia giấy nháp thành từng ô và ghi số bài (`B1`, `B2`...) ở góc mỗi ô là gì?",
          options: [
            {
              text: "Không bị lẫn kết quả giữa các bài, dễ kiểm tra lại từng bước nếu thấy sai, và nhìn thoáng mắt đỡ mỏi.",
              best: true,
              feedback: "Quá chuẩn luôn! (+15 điểm Dùng Nháp) Nháp gọn chính là bí quyết để kiểm tra lại bài siêu nhanh trong phòng thi."
            },
            {
              text: "Chỉ để trang trí cho tờ giấy nháp đẹp hơn thôi, không liên quan đến kết quả bài toán.",
              best: false,
              feedback: "Nháp gọn thực ra ảnh hưởng trực tiếp tới độ chính xác đấy — rất nhiều lỗi mất điểm oan đến từ việc đọc nhầm chữ trên tờ nháp quá rối!"
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Khi tính xong 1 câu trên ô nháp, thao tác nhỏ nào giúp con không chép nhầm số trung gian vào vở sạch?",
          options: [
            {
              text: "Khoanh tròn (hoặc gạch dưới) rõ kết quả cuối cùng trong ô nháp trước khi chép vào vở.",
              best: true,
              feedback: "Một mẹo nhỏ nhưng cực kỳ lợi hại! (+15 điểm Thám tử) Mắt con sẽ bắt đúng đáp số cuối ngay lập tức."
            },
            {
              text: "Xóa sạch cả ô nháp đi để khỏi nhầm.",
              best: false,
              feedback: "Đừng vội xóa nháp nhé! Giữ lại ô nháp gọn gàng sẽ giúp con dò lại phép tính cực dễ ở cuối buổi học."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Lấy quyển vở nháp (hoặc 1 tờ giấy nháp) chia sẵn thành 4 ô gọn gàng cho buổi học Toán gần nhất và khoe với Bố/Mẹ!"
    },

    {
      id: "ps_day7",
      week: 1,
      order: 7,
      topicKey: "ren-hoc-tieu-hoc-tong-ket-tuan-1-goc-hoc-tap-5-sao",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "empathy", "ethics"],
      dayLabel: "Tuần 1 • Ngày 7 (Cuối tuần)",
      pillar: "Tổng hợp Tuần 1",
      pillarColor: "violet",
      title: "Thám tử Góc Học tập: Tự Chấm điểm 5 Sao Tuần 1",
      durationWeekday: 15,
      durationWeekend: 25,
      hasOpenQuestion: true,
      image: "assets/images/lesson1_fact_opinion.jpg",
      imageCaption: "Chúc mừng con hoàn thành Tuần 1! Bàn học gọn, đầu óc tập trung và tờ nháp chia ô đã sẵn sàng cho chặng tiếp theo.",
      hook: "Nếu Bố/Mẹ phong cho con làm 'Thanh tra Học tập 5 Sao' để tự chấm điểm 3 thói quen Tuần 1 của chính mình (Bàn 3 món · Chặng 15 phút · Nháp chia ô), con sẽ cho mình mấy sao và muốn nâng cấp điều gì nhất?",
      theory: [
        "Tổng kết 3 Vũ khí Tuần 1: (1) Gọn gàng — Bàn 3 món & Hộp bút tinh gọn; (2) Tập trung — Khóa 3 Kẻ trộm & Chặng ngắn 10–15 phút; (3) Dùng Nháp — Bộ não thứ 2 chia 4 ô đánh số.",
        "Thói quen tốt không cần hoàn hảo ngay ngày đầu tiên — chỉ cần mỗi ngày làm tốt hơn hôm qua một chút là não bộ đã tự tạo 'đường mòn tự giác'!",
        "Tự nhìn lại cuối tuần giúp con làm chủ việc học của chính mình mà không cần chờ người lớn nhắc nhở."
      ],
      girl6Note: "Bố/Mẹ cùng bé vẽ 3 ngôi sao ra giấy rồi cho bé tự tô màu xem tuần vừa rồi ngôi sao nào sáng nhất!",
      visualStory: "Cuối tuần, hai anh em cùng đứng trước bàn học làm bài kiểm tra 'Thanh tra 5 Sao'. Em Gái khoe hộp bút không còn mẩu giấy vụn nào, còn Anh Hai giơ quyển vở nháp chia ô thẳng tắp với 4 bài Toán đúng hết không gạch xóa. Cả hai đều tự hào vì tự mình làm chủ được giờ học!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Nếu tuần vừa rồi có 1 hôm con lỡ quên dọn bàn học hoặc bị mất tập trung, thái độ nào của 'Thanh tra 5 Sao' giúp con tiến bộ nhất?",
          options: [
            {
              text: "Tự chê mình 'Chẳng bao giờ làm được đâu' rồi bỏ luôn các quy tắc đã học.",
              best: false,
              feedback: "Ai cũng có ngày lỡ quên khi đang tập thói quen mới! Bỏ cuộc chỉ vì 1 ngày chưa hoàn hảo thì rất uổng."
            },
            {
              text: "Ghi nhận những ngày con đã làm tốt, xem vì sao hôm đó bị quên rồi điều chỉnh lại ngay cho tuần sau.",
              best: true,
              feedback: "Tư duy trưởng thành xuất sắc! (+15 điểm Phản biện) Kiên trì sửa từng chút nhỏ chính là bí quyết tạo nên thói quen bền vững."
            }
          ]
        }
      ],
      openQuestion: "Trong 3 thói quen Tuần 1 (Bàn học 3 món, Chặng tập trung 10–15 phút, và Chia ô giấy nháp), thói quen nào con làm dễ nhất và thói quen nào con thấy còn hơi khó cần Bố/Mẹ hỗ trợ thêm?",
      parentRubric: "Đánh giá 1–5 sao: Khen cụ thể 1 tiến bộ thật mà Bố/Mẹ quan sát thấy ở con tuần này, và cùng con chọn 1 điểm nhỏ ưu tiên rèn ở Tuần 2.",
      realLifeMission: "Nhiệm vụ cuối tuần: Dành 10 phút tổng vệ sinh góc học tập cùng Bố/Mẹ (lau mặt bàn, xếp lại giá sách, kiểm tra vở nháp) để đón Tuần 2!"
    },

    // ==================== TUẦN 2: BẬC THẦY GIẤY NHÁP TOÁN HỌC & CHỐNG MẤT TẬP TRUNG ====================
    {
      id: "ps_day8",
      week: 2,
      order: 8,
      topicKey: "ren-hoc-tieu-hoc-doc-de-gach-chan-tu-khoa-ra-nhap",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "fact_opinion"],
      dayLabel: "Tuần 2 • Ngày 8",
      pillar: "Tập trung & Dùng Nháp",
      pillarColor: "amber",
      title: "Đọc Đề bằng 'Bút Gạch chân': Tìm Từ khóa trước khi Tính",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson1_fact_opinion.jpg",
      imageCaption: "Nhiều bạn tính rất giỏi nhưng vẫn mất điểm chỉ vì đọc lướt bỏ sót 1 từ khóa như 'ít hơn', 'còn lại' hoặc 'chọn câu SAI'!",
      hook: "Đề bài hỏi: 'An có 12 viên bi, Bình có ÍT HƠN An 4 viên bi. Hỏi CẢ HAI bạn có bao nhiêu viên bi?'. Tại sao rất nhiều bạn vội vàng lấy `12 - 4 = 8` rồi nộp bài luôn — các bạn ấy đã bỏ quên chi tiết nào?",
      theory: [
        "Lỗi 'nhanh ẩu đoảng' (đọc lướt) là nguyên nhân mất điểm nhiều nhất ở tiểu học — không phải vì con không biết làm, mà vì mắt chạy nhanh hơn não!",
        "Quy tắc Đọc Đề 2 Lần: Lần 1 đọc chậm để hiểu câu chuyện của bài; Lần 2 dùng bút chì gạch nhẹ (hoặc chép nhanh ra nháp) 3 thứ: (1) Con số & đơn vị, (2) Từ khóa quan trọng ('nhiều hơn', 'gấp 3 lần', 'cả hai', 'còn lại'), (3) Câu hỏi cuối cùng hỏi cái gì!",
        "Đặc biệt chú ý các 'bẫy từ khóa': chữ 'KHÔNG', chữ 'SAI', hoặc đơn vị khác nhau (VD: một số tính bằng `dm`, số kia tính bằng `cm`)."
      ],
      girl6Note: "Với bé Lớp 1–2, tập cho bé dùng ngón tay trỏ chỉ dưới từng chữ khi đọc đề toán và đọc to câu hỏi cuối cùng 2 lần.",
      visualStory: "Trong bài kiểm tra, câu hỏi ghi: 'Chọn phép tính có kết quả LỚN NHẤT'. Vì đọc lướt quá nhanh, Tuấn lại khoanh ngay câu đầu tiên có kết quả đúng mà không so sánh với các đáp án khác. Từ khi tập thói quen khoanh tròn từ khóa 'LỚN NHẤT' và tóm tắt nhanh ra nháp, Tuấn thoát sạch mọi cú lừa của đề bài!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Đề bài cho: 'Hộp 1 có 15 cái kẹo. Hộp 2 có NHIỀU HƠN Hộp 1 là 5 cái. Hỏi CẢ HAI hộp có bao nhiêu cái kẹo?'. Cách tóm tắt ra nháp nào giúp con không làm thiếu bước?",
          options: [
            {
              text: "Thấy số 15 và 5 là viết luôn `15 + 5 = 20` vào vở.",
              best: false,
              feedback: "`20` mới chỉ là số kẹo của Hộp 2 thôi! Vì không gạch chân câu hỏi 'CẢ HAI hộp' nên rất dễ dừng lại sớm mất 1 bước."
            },
            {
              text: "Ghi nhanh ra nháp: `H1: 15`, `H2: nhiều hơn 5`, `Hỏi: Cả 2 = ?` → nhìn thấy ngay cần 2 bước (tìm H2 rồi cộng H1 + H2).",
              best: true,
              feedback: "Đôi mắt thám tử quá đỉnh! (+15 điểm Dùng Nháp) Tóm tắt 3 dòng ngắn trên nháp giúp con thấy rõ toàn bộ bài toán."
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Khi gặp bài yêu cầu đổi đơn vị như 'Tính chu vi hình chữ nhật dài `2 dm`, rộng `15 cm`', thói quen đọc đề kỹ sẽ giúp con phát hiện ngay điều gì?",
          options: [
            {
              text: "Hai số đang khác đơn vị (`dm` và `cm`) — cần đổi `2 dm = 20 cm` trên nháp trước khi tính!",
              best: true,
              feedback: "Rất tinh mắt! (+15 điểm Tập trung) Nhìn kỹ đơn vị ngay từ lúc đọc đề giúp con tránh bẫy kinh điển của Toán tiểu học."
            },
            {
              text: "Lấy luôn `(2 + 15) × 2` cho nhanh.",
              best: false,
              feedback: "Cộng trực tiếp `dm` với `cm` giống như cộng 2 tờ tiền mệnh giá khác nhau vậy — luôn kiểm tra đơn vị trước khi tính nhé!"
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Chọn 1 bài toán bất kỳ trong sách giáo khoa, con đọc 2 lần rồi khoe Bố/Mẹ 3 từ khóa quan trọng nhất con tìm thấy!"
    },

    {
      id: "ps_day9",
      week: 2,
      order: 9,
      topicKey: "ren-hoc-tieu-hoc-dat-tinh-thang-hang-viet-so-ro-tren-nhap",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "visual_short"],
      dayLabel: "Tuần 2 • Ngày 9",
      pillar: "Kỹ năng Dùng Nháp",
      pillarColor: "amber",
      title: "Đặt tính Thẳng cột trên Nháp: Hàng nào đứng đúng Hàng đó!",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson3_curiosity_questions.jpg",
      imageCaption: "Viết số thẳng cột, rõ nét và chấm nhỏ số 'nhớ' trên nháp giúp phép cộng, trừ, nhân, chia chính xác như máy tính!",
      hook: "Thử đoán xem tại sao nhiều bạn biết thừa `5 + 3 = 8`, nhưng khi đặt tính `245 + 34` trên giấy nháp lại ra tận `585`? Chuyện kỳ lạ gì đã xảy ra với số `34` vậy nhỉ?",
      theory: [
        "Quy tắc 'Xếp hàng Chào cờ': Khi đặt tính cộng/trừ/nhân trên nháp, hàng đơn vị PHẢI đứng thẳng cột với hàng đơn vị, hàng chục thẳng hàng chục — lệch 1 cột là kết quả sai hẳn hàng trăm!",
        "Viết số trên nháp vẫn phải RÕ NÉT: Nhiều bạn viết nháp quá ẩu làm chính mình đọc nhầm số `0` thành `6`, số `1` thành `7`, số `3` thành `5`.",
        "Mẹo ghi 'số nhớ' thông minh: Khi cộng/nhân có nhớ (hoặc trừ có mượn), viết một số nhỏ xíu (hoặc chấm nhẹ) lên đầu cột bên trái trên nháp để không bao giờ quên!"
      ],
      girl6Note: "Cho bé Lớp 1–2 dùng vở nháp ô ly và đặt mỗi chữ số nằm gọn trong ĐÚNG 1 ô vuông — cực kỳ trực quan để bé không bao giờ đặt lệch cột.",
      visualStory: "Khi tính `138 + 45` trên nháp, Khôi viết nhanh tay nên số `4` của `45` nhảy sang đứng dưới số `1`, số `5` đứng dưới số `3`! May mà Khôi nhìn lại theo quy tắc 'Xếp hàng Chào cờ', sửa số `5` về đúng dưới số `8`, ghi nhỏ số nhớ `1` lên đầu cột chục và ra đúng `183`.",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Khi đặt tính `342 + 56` ra giấy nháp, vị trí đúng của chữ số `6` nằm ở đâu?",
          options: [
            {
              text: "Nằm thẳng cột phía dưới chữ số `2` (cùng là hàng đơn vị), còn chữ số `5` nằm dưới chữ số `4` (hàng chục).",
              best: true,
              feedback: "Chuẩn xác tuyệt đối! (+15 điểm Dùng Nháp) Cứ căn thẳng từ hàng đơn vị bên phải sang trái là không bao giờ đặt lệch."
            },
            {
              text: "Căn lề bên trái sao cho chữ số `5` nằm dưới chữ số `3` cho giống cách viết chữ Tiếng Việt.",
              best: false,
              feedback: "Viết chữ căn từ bên trái, còn đặt tính cộng/trừ số tự nhiên phải căn thẳng từ hàng đơn vị bên phải nhé!"
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Khi thực hiện phép tính dài có nhiều lần 'nhớ' (như nhân với số có 2 chữ số hoặc cộng 3 số) trên nháp, mẹo nào giúp con không quên cộng số nhớ?",
          options: [
            {
              text: "Ghi thật nhỏ số nhớ ở phía trên đầu cột tiếp theo trên tờ nháp (chỉ viết ở nháp, không viết lem vào vở sạch).",
              best: true,
              feedback: "Một mẹo cực kỳ lợi hại! (+15 điểm Thám tử) Nhìn thấy số nhớ ngay trước mắt sẽ loại bỏ lỗi 'quên nhớ' kinh điển."
            },
            {
              text: "Cố giữ tất cả các số nhớ trong đầu cùng lúc để khỏi viết thêm.",
              best: false,
              feedback: "Khi tính nhiều cột liên tiếp, giữ số nhớ trong đầu rất dễ bị nhầm lẫn giữa các bước."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Thử đặt tính 2 phép tính (1 cộng có nhớ, 1 trừ có mượn) vào vở nháp ô ly thật thẳng hàng, số rõ nét rồi nhờ Bố/Mẹ kiểm tra độ thẳng cột!"
    },

    {
      id: "ps_day10",
      week: 2,
      order: 10,
      topicKey: "ren-hoc-tieu-hoc-bai-do-suy-nghi-chong-mo-mang",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "empathy"],
      dayLabel: "Tuần 2 • Ngày 10",
      pillar: "Tăng tính Tập trung",
      pillarColor: "blue",
      title: "'Bãi đỗ Suy nghĩ': Xử lý khi Đầu nảy ra Chuyện hay lúc Đang học",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson2_empathy_emotions.jpg",
      imageCaption: "Bộ não trẻ em rất sáng tạo nên hay nảy ra ý tưởng vui giữa giờ học — chỉ cần 'đỗ' nó vào góc nháp rồi hẹn giờ nghỉ xử lý!",
      hook: "Đang ngồi làm bài tập thì bỗng dưng đầu con nảy ra một ý tưởng siêu hay: 'A! Tí nữa mình lắp con robot bằng Lego màu xanh!' hoặc 'Chiều nay ra sân đá bóng thế nào nhỉ?'. Nếu con không muốn quên ý tưởng đó nhưng cũng không muốn bị phân tâm mất 20 phút, con nên làm gì?",
      theory: [
        "Trong lúc học, não nảy ra suy nghĩ khác là chuyện RẤT BÌNH THƯỜNG — đừng tự trách mình, chỉ cần biết cách 'điều phối' nó!",
        "Kỹ thuật 'Bãi đỗ Suy nghĩ' (Parking Lot): Chừa 1 ô nhỏ ở góc tờ nháp tên là `ĐỖ Ý TƯỞNG`. Hễ đầu nảy ra chuyện hay ho (muốn hỏi Mẹ, muốn vẽ, nhớ trò chơi), viết nhanh 2–3 chữ vào đó (VD: `Lắp robot xanh`) rồi quay lại bài tập NGAY LẬP TỨC.",
        "Vì đã viết ra giấy nên não yên tâm 'không sợ quên nữa' và chịu quay lại tập trung học tiếp. Hết giờ học, con mở Bãi đỗ ra thực hiện thoải mái!"
      ],
      girl6Note: "Với bé Lớp 1–2 chưa viết nhanh, bé có thể vẽ 1 hình ký hiệu nhỏ xíu (hình ngôi sao/cái bánh) vào góc nháp làm 'vé gửi ý tưởng' để kể với Bố/Mẹ lúc nghỉ giải lao.",
      visualStory: "Đang làm bài Tiếng Việt, Vy bỗng nhớ ra cần hỏi Mẹ mua thêm giấy màu cho giờ Mỹ thuật thứ Năm. Bình thường Vy sẽ chạy ngay xuống bếp hỏi Mẹ, rồi tiện tay ăn bánh, xem chó cún chơi mất 25 phút! Hôm nay Vy viết nhanh 3 chữ `Mua giấy màu` vào ô 'Bãi đỗ Suy nghĩ' trên góc nháp, làm xong bài vèo trong 10 phút rồi mới xuống nhắc Mẹ.",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Đang ở phút thứ 6 của chặng tập trung thì con bỗng nhớ ra 1 chuyện rất muốn kể cho Bố nghe. Cách dùng 'Bãi đỗ Suy nghĩ' là gì?",
          options: [
            {
              text: "Viết nhanh 2–3 từ gợi nhớ vào góc tờ nháp để không quên, học nốt chặng đồng hồ rồi ra kể cho Bố nghe thoải mái.",
              best: true,
              feedback: "Một ý rất thông minh! (+15 điểm Tập trung) Con vừa giữ trọn mạch học, vừa chẳng bỏ sót ý tưởng hay nào."
            },
            {
              text: "Đứng dậy chạy ngay sang phòng khác kể luôn kẻo quên mất.",
              best: false,
              feedback: "Đứng dậy giữa chặng học khiến mạch tập trung bị đứt gãy hoàn toàn và rất khó ngồi lại vào guồng."
            }
          ]
        },
        {
          category: "empathy",
          points: 15,
          q: "Khi con phát hiện mình vừa ngồi thẫn thờ nhìn trần nhà mơ màng mất 2 phút, phản ứng nào tốt nhất?",
          options: [
            {
              text: "Mỉm cười nhắc nhẹ mình: 'A, đèn pin vừa bị lệch rồi! Chiếu lại vào câu đang làm nào!' và bắt đầu ngay.",
              best: true,
              feedback: "Rất điềm tĩnh và tích cực! (+15 điểm Tự chủ) Nhận ra mình đang lạc suy nghĩ và kéo về ngay chính là bài tập thể dục tốt nhất cho não tập trung."
            },
            {
              text: "Chán nản nghĩ 'Mình chẳng tập trung nổi đâu' rồi ngồi nghịch bút luôn.",
              best: false,
              feedback: "Mất tập trung vài giây là bình thường với cả người lớn — điều quan trọng là kéo sự chú ý quay lại nhẹ nhàng ngay khi nhận ra."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ tối nay: Vẽ 1 ô nhỏ góc trên tờ nháp ghi chữ 'BÃI ĐỖ Ý TƯỞNG' và thử 'gửi xe' ít nhất 1 suy nghĩ xen ngang trong giờ học nhé!"
    },

    {
      id: "ps_day11",
      week: 2,
      order: 11,
      topicKey: "ren-hoc-tieu-hoc-ve-so-do-hinh-minh-hoa-ra-nhap-toan-loi-van",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "visual_short"],
      dayLabel: "Tuần 2 • Ngày 11",
      pillar: "Kỹ năng Dùng Nháp",
      pillarColor: "amber",
      title: "Biến Chữ thành Hình: Vẽ Sơ đồ ra Nháp cho Toán có Lời văn",
      durationWeekday: 15,
      durationWeekend: 20,
      hasOpenQuestion: false,
      image: "assets/images/lesson3_curiosity_questions.jpg",
      imageCaption: "Khi vẽ đoạn thẳng hoặc hình minh họa đơn giản ra nháp, lời văn dài ngoằng bỗng trở nên rõ mồn một trước mắt!",
      hook: "Đọc một bài toán có lời văn dài 4 dòng với chữ 'nhiều hơn', 'gấp đôi', 'bớt đi', con có hay bị hoa mắt không biết nên làm phép cộng, trừ, nhân hay chia không? Con có biết cách 'vẽ tranh 10 giây' trên nháp để đáp án tự hiện ra không?",
      theory: [
        "Bộ não hiểu HÌNH ẢNH nhanh hơn chữ viết rất nhiều! Thay vì đọc đi đọc lại đoạn văn dài trong đầu, hãy vẽ nhanh ra nháp.",
        "3 kiểu vẽ nháp siêu dễ cho tiểu học: (1) Lớp 1–2: Vẽ hình tròn, que hoặc hộp nhỏ để đếm thêm/bớt; (2) Lớp 3–5: Vẽ sơ đồ đoạn thẳng (số bé vẽ đoạn ngắn, số lớn vẽ đoạn dài hơn hoặc chia phần bằng nhau); (3) Bài hình học: Vẽ phác hình vuông/hình chữ nhật và ghi số đo ngay lên cạnh.",
        "Không cần vẽ đẹp như họa sĩ — chỉ cần vẽ nhanh, rõ các phần để mắt nhìn phát biết ngay phải cộng, trừ, nhân hay chia!"
      ],
      girl6Note: "Với bé Lớp 1–2, cho bé vẽ hình tròn đơn giản tượng trưng cho quả táo/viên bi rồi gạch bớt khi làm phép trừ hoặc vẽ thêm khi làm phép cộng.",
      visualStory: "Bài toán đố: 'Tuổi anh gấp 3 lần tuổi em, anh hơn em 8 tuổi. Tính tuổi mỗi người'. Mới đọc chữ, Nam hơi rối não! Nhưng khi Nam kẻ nhanh ra nháp: Em = 1 đoạn thẳng, Anh = 3 đoạn thẳng bằng nhau — nhìn vào phần dài hơn gồm đúng 2 đoạn bằng 8 tuổi, Nam reo lên: 'A! 1 đoạn là `8 : 2 = 4` tuổi! Em 4 tuổi, Anh 12 tuổi!'",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Gặp bài toán: 'Lan có 18 nhãn vở, nhiều hơn Hoa 5 nhãn vở. Hỏi Hoa có bao nhiêu nhãn vở?'. Nếu vẽ sơ đồ 2 đoạn thẳng ra nháp (đoạn của Lan dài hơn đoạn của Hoa một khúc ghi số 5), mắt con sẽ thấy ngay phép tính nào?",
          options: [
            {
              text: "Thấy ngay đoạn của Hoa ngắn hơn nên phải làm phép trừ `18 - 5 = 13` (không bị chữ 'nhiều hơn' đánh lừa thành phép cộng!).",
              best: true,
              feedback: "Quá xuất sắc! (+15 điểm Dùng Nháp) Rất nhiều bạn thấy chữ 'nhiều hơn' là vội cộng — vẽ sơ đồ trên nháp giúp con thoát bẫy 100%!"
            },
            {
              text: "Thấy có chữ 'nhiều hơn' nên cứ lấy `18 + 5 = 23`.",
              best: false,
              feedback: "Chú ý nhé: LAN nhiều hơn HOA, nghĩa là HOA ít hơn Lan! Vẽ 2 đoạn thẳng ra nháp sẽ thấy ngay đoạn nào dài, đoạn nào ngắn."
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Khi vẽ hình minh họa hoặc sơ đồ trên tờ nháp, con có cần dùng bút màu tô thật đẹp không?",
          options: [
            {
              text: "Không cần vẽ cầu kỳ — chỉ cần phác nhanh bằng bút chì/bút bi sao cho rõ phần nào dài hơn, phần nào bằng nhau và ghi đủ số liệu.",
              best: true,
              feedback: "Một ý rất hợp lý! (+15 điểm Hiệu quả) Nháp phục vụ tư duy nhanh và chính xác, không phải giờ thi vẽ tranh."
            },
            {
              text: "Phải vẽ thật cầu kỳ, tô màu và xóa đi vẽ lại nhiều lần cho thật đẹp.",
              best: false,
              feedback: "Vẽ quá cầu kỳ trên nháp sẽ tốn hết thời gian làm bài và làm con mất tập trung khỏi câu hỏi chính."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Lấy 1 bài toán có lời văn (hoặc Bố/Mẹ đọc 1 câu đố ngắn) và thử vẽ sơ đồ/hình minh họa siêu nhanh ra giấy nháp trước khi tính!"
    },

    {
      id: "ps_day12",
      week: 2,
      order: 12,
      topicKey: "ren-hoc-tieu-hoc-trinh-bay-vo-sach-dep-chua-loi-gon",
      minAge: 6,
      maxAge: 11,
      tags: ["visual_short", "ethics"],
      dayLabel: "Tuần 2 • Ngày 12",
      pillar: "Gọn gàng & Ngăn nắp",
      pillarColor: "green",
      title: "Trang Vở Thoáng mắt: Viết ngay ngắn & Chữa lỗi không Lem nhem",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson6_kindness_boundaries.jpg",
      imageCaption: "Một trang vở trình bày gọn gàng, lùi đầu dòng rõ ràng và gạch lỗi nhẹ nhàng giúp cả con lẫn thầy cô nhìn vào là thấy thích ngay!",
      hook: "Con có bao giờ viết nhầm 1 chữ trong vở rồi lấy bút tô đi tô lại thật mạnh thành một 'vết mực đen sì' làm rách cả giấy không? Có cách nào sửa lỗi sai mà trang vở vẫn sạch đẹp tinh tươm không?",
      theory: [
        "Trang vở là 'gương mặt' của bài học: không cần chữ phải đẹp như nghệ nhân, chỉ cần ĐỀU, THẲNG HÀNG và THOÁNG MẮT (chừa lề, lùi đầu dòng, cách dòng giữa các bài, kẻ ngang hết bài).",
        "Quy tắc '1 Nét Gạch Thanh lịch' khi viết sai: Tuyệt đối KHÔNG tô đen kịt, KHÔNG tẩy mạnh làm rách giấy, KHÔNG dùng bút xóa bôi dày. Chỉ cần đặt thước kẻ ĐÚNG 1 nét gạch ngang nhẹ qua chữ sai rồi viết lại chữ đúng bên cạnh (hoặc xuống dòng).",
        "Mẹo để vở sạch ngay từ đầu: Thử nháp ý và phép tính ở 'Bộ não thứ 2' trước, chắc chắn rồi mới chép gọn gàng vào vở!"
      ],
      girl6Note: "Cho bé Lớp 1–2 cầm tẩy nhẹ tay theo 1 chiều thay vì chà mạnh qua lại làm nhàu rách trang vở, và tập kẻ hết bài bằng thước thẳng.",
      visualStory: "Trước đây vở Toán của Đức hay bị chấm điểm trình bày chưa tốt vì mỗi lần viết nhầm một con số, Đức lấy bút bi gạch rối tung thành đám mây đen. Khi Đức tập thử tính ra nháp trước và nếu lỡ viết nhầm chỉ dùng thước gạch 1 nét mảnh duy nhất, cô giáo khen ngay trước lớp: 'Vở của Đức tuần này tiến bộ vượt bậc, nhìn cực kỳ sáng sủa!'",
      quiz: [
        {
          category: "kindness",
          points: 15,
          q: "Nếu con đang viết bằng bút mực/bút bi vào vở mà lỡ viết nhầm 1 chữ hoặc 1 con số, cách xử lý nào giữ trang vở gọn gàng nhất?",
          options: [
            {
              text: "Dùng thước kẻ nhẹ đúng 1 nét ngang mảnh qua chỗ sai rồi viết chữ đúng bên cạnh.",
              best: true,
              feedback: "Rất thanh lịch và gọn gàng! (+15 điểm Ngăn nắp) Ai cũng có lúc viết nhầm — cách sửa gọn gàng thể hiện sự bình tĩnh và cẩn thận."
            },
            {
              text: "Tô đè thật đậm cho che kín chỗ sai hoặc xé luôn trang vở đó đi.",
              best: false,
              feedback: "Tô đen làm vở bẩn và dễ thủng giấy, còn xé vở sẽ làm bung gáy các trang bên kia khiến quyển vở nhanh hỏng."
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Làm thế nào để hạn chế tối đa việc phải gạch xóa trong vở bài tập?",
          options: [
            {
              text: "Suy nghĩ và tính thử bước khó trên giấy nháp trước, khi thấy chắc chắn mới viết vào vở chính.",
              best: true,
              feedback: "Chuẩn luôn! (+15 điểm Kết hợp Nháp & Ngăn nắp) Tờ nháp chịu mọi phép thử để trang vở chính luôn sạch tinh tươm."
            },
            {
              text: "Nghĩ tới đâu viết ngay vào vở tới đó, sai thì gạch đi viết lại.",
              best: false,
              feedback: "Viết thẳng khi chưa nghĩ kỹ dễ khiến trang vở dày đặc vết sửa và làm con rối mắt khi ôn bài."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Mở 1 trang vở gần nhất của con, tự nhận xét xem trang đó đã thoáng mắt chưa và thực hành '1 Nét Gạch Thanh lịch' nếu có lỗi sai ở bài tập hôm nay!"
    },

    {
      id: "ps_day13",
      week: 2,
      order: 13,
      topicKey: "ren-hoc-tieu-hoc-vuot-qua-buc-tuong-kho-quy-tac-3-phut-nhap",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "empathy", "boundaries"],
      dayLabel: "Tuần 2 • Ngày 13",
      pillar: "Tăng tính Tập trung",
      pillarColor: "blue",
      title: "Vượt qua 'Bức tường Khó': Quy tắc Thử 3 Phút trên Nháp",
      durationWeekday: 15,
      durationWeekend: 20,
      hasOpenQuestion: false,
      image: "assets/images/lesson4_peer_pressure.jpg",
      imageCaption: "Khi gặp bài khó, não hay đòi bỏ cuộc hoặc chạy đi chơi — nhưng chỉ cần thử viết vài dòng ra nháp, cánh cửa sẽ hé mở!",
      hook: "Con có nhận ra mỗi khi gặp một bài toán hơi khó là đột nhiên con thấy... khát nước, buồn ngủ, ngứa tay muốn xoay bút hoặc muốn gọi ngay 'Mẹ ơi bài này khó quá con không làm được!' không? Tại sao bộ não lại tìm cách 'trốn' đúng lúc đó?",
      theory: [
        "Gặp bài khó, não thấy tốn sức nên lập tức gửi tín hiệu 'chán quá, đi chơi thôi!' — đó là phản xạ tự nhiên, không phải vì con dốt.",
        "Quy tắc 'Thử 3 Phút trên Nháp' trước khi cầu cứu: (1) Đọc lại đề 1 lần nữa, (2) Viết ra nháp những gì đề bài ĐÃ CHO và điều đề HỎI, (3) Thử ít nhất 1 cách làm (hoặc vẽ hình/thử 1 số nhỏ) trong 3 phút.",
        "Nếu sau 3 phút thử thật sự mà vẫn bí: đánh dấu `?` gọn gàng, chuyển sang làm câu dễ hơn trước, rồi cuối buổi mang tờ nháp mình đã thử ra hỏi Bố/Mẹ hoặc thầy cô!"
      ],
      girl6Note: "Bố/Mẹ khen mạnh mẽ nỗ lực 'con đã tự thử trên nháp trước khi hỏi' thay vì chỉ khen khi con ra đúng đáp số ngay.",
      visualStory: "Gặp bài toán đố sao nâng cao, vừa nhìn 5 giây, Tùng đã kêu lên 'Khó quá chịu thua!'. Nhớ Quy tắc 3 Phút, Tùng lấy nháp viết ra 2 dữ kiện đề cho và vẽ thử 3 ô vuông. Mới vẽ xong, Tùng bỗng ồ lên: 'Ơ hóa ra ghép 2 ô này lại là ra luôn rồi!'. Ngay cả những bài sau 3 phút vẫn chưa ra, cô giáo xem tờ nháp Tùng đã thử cũng khen Tùng tư duy cực kỳ tốt.",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Khi gặp một bài tập khó đọc 1 lần chưa hiểu ngay, cách làm nào giúp não con thông minh lên nhanh nhất?",
          options: [
            {
              text: "Vừa thấy khó là gọi Bố/Mẹ giải hộ ngay lập tức cho nhanh xong.",
              best: false,
              feedback: "Nhờ giải hộ ngay giây đầu khiến cơ bắp tư duy của não chưa kịp tập thể dục — lần sau gặp bài tương tự con vẫn sẽ thấy khó."
            },
            {
              text: "Dành 3 phút tự viết dữ kiện ra nháp, vẽ hình hoặc thử 1 cách giải; nếu vẫn bí thì đánh dấu `?`, làm câu dễ trước rồi mới mang nháp ra hỏi.",
              best: true,
              feedback: "Phong thái học sinh xuất sắc! (+15 điểm Tập trung & Bản lĩnh) Tự suy nghĩ trước giúp khi nghe giảng con hiểu sâu và nhớ mãi."
            }
          ]
        },
        {
          category: "empathy",
          points: 15,
          q: "Khi làm 1 tờ bài tập 5 câu mà bị kẹt ở Câu 2 quá lâu, nên làm gì để không bị mất bình tĩnh?",
          options: [
            {
              text: "Đánh dấu `?` ở Câu 2, làm xong Câu 3, 4, 5 lấy đà tự tin rồi quay lại giải quyết Câu 2 sau.",
              best: true,
              feedback: "Chiến thuật rất khôn ngoan! (+15 điểm Tự chủ) Làm xong các câu dễ giúp đầu óc nhẹ nhõm, nhiều khi quay lại Câu 2 bỗng thấy dễ bất ngờ!"
            },
            {
              text: "Cứ ngồi cắn bút nhìn chằm chằm Câu 2 suốt 30 phút không làm các câu sau.",
              best: false,
              feedback: "Bị kẹt quá lâu ở 1 câu dễ làm con căng thẳng, hết giờ và bỏ lỡ cả những câu dễ phía sau."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ: Lần tới gặp 1 câu hơi khó trong bài tập, con hãy áp dụng 'Thử 3 Phút trên Nháp' rồi cho Bố/Mẹ xem tờ nháp con đã tự mày mò nhé!"
    },

    {
      id: "ps_day14",
      week: 2,
      order: 14,
      topicKey: "ren-hoc-tieu-hoc-thu-lai-bang-nhap-tu-bat-loi-sai",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "fact_opinion", "ethics"],
      dayLabel: "Tuần 2 • Ngày 14 (Cuối tuần)",
      pillar: "Kỹ năng Dùng Nháp & Tổng hợp",
      pillarColor: "violet",
      title: "Tuyệt chiêu 'Thử lại bằng Nháp': Tự Bắt Lỗi Sai trước khi Nộp!",
      durationWeekday: 15,
      durationWeekend: 25,
      hasOpenQuestion: true,
      image: "assets/images/lesson1_fact_opinion.jpg",
      imageCaption: "Chỉ cần 1 phút kiểm tra ngược trên giấy nháp, con sẽ tự tóm gọn những lỗi sai 'trời ơi đất hỡi' trước khi cô giáo chấm!",
      hook: "Con vừa làm xong bài Toán và chỉ muốn gấp vở chạy đi chơi ngay! Nhưng khoan: nếu một 'Thám tử Siêu hạng' chỉ dành thêm 60 giây thử tính ngược lại trên nháp, con nghĩ thám tử đó có thể cứu được bao nhiêu điểm oan?",
      theory: [
        "Công thức 'Thử lại Ngược' trên nháp: Làm phép TRỪ (`72 - 28 = 44`) → thử cộng ngược `44 + 28` xem có về đúng `72` không! Làm phép CHIA → thử nhân ngược lại!",
        "Kiểm tra 'Tính Hợp lý' (Cảm giác con số): Nếu đề hỏi 'Lan có 15 quả táo, cho bạn 4 quả, hỏi còn mấy quả' mà con tính ra `19` (lớn hơn lúc đầu!) hoặc `110` → chuông báo động kêu ngay là bị nhầm phép tính!",
        "Soát 3 điểm vàng trong 30 giây cuối: (1) Đã làm đủ tất cả các câu chưa? (2) Đã chép đúng đáp số từ nháp sang vở chưa? (3) Đã ghi đúng đơn vị & đáp số chưa?"
      ],
      girl6Note: "Chơi trò 'Săn lỗi sai' với bé Lớp 1–2: Bố/Mẹ cố tình làm sai 1 phép tính nhỏ trên nháp (VD: `8 + 5 = 12`) để bé làm cô giáo/thầy giáo kiểm tra lại và bắt lỗi!",
      visualStory: "Làm xong bài kiểm tra sớm 5 phút, thay vì ngồi chơi, Chi dùng tờ nháp thử lại phép trừ `83 - 37`: lúc nãy Chi ghi `56`, nhưng khi thử cộng ngược `56 + 37` lại ra tận `93`! Chi giật mình kiểm tra lại hàng chục (vì quên trừ 1 mượn) và sửa kịp thành `46` (`46 + 37 = 83`). 30 giây kiểm tra ngược đã cứu trọn điểm 10 cho Chi!",
      quiz: [
        {
          category: "curiosity",
          points: 20,
          q: "Con vừa tính phép trừ `64 - 29` ra kết quả là `45`. Làm thế nào để dùng giấy nháp kiểm tra ngay xem `45` đúng hay chưa?",
          options: [
            {
              text: "Thử cộng ngược trên nháp: lấy `45 + 29 = 74` (khác `64`!) → phát hiện ngay mình đã quên trừ 1 mượn ở hàng chục và sửa lại thành `35`!",
              best: true,
              feedback: "Tuyệt đỉnh Thám tử Toán học! (+20 điểm Dùng Nháp) Phép thử ngược giống như máy quét lỗi sai siêu chính xác."
            },
            {
              text: "Nhìn lướt lại số `45` một cái thấy quen quen là xong.",
              best: false,
              feedback: "Nhìn lướt lại phép tính mình vừa làm rất dễ bị mắt tự lừa theo lối cũ — tính ngược lại trên nháp mới tóm được lỗi thật!"
            }
          ]
        }
      ],
      openQuestion: "Tuần 2 con đã dùng 'Bộ não thứ 2' (giấy nháp) để đọc gạch chân từ khóa, đặt tính thẳng hàng, vẽ sơ đồ và thử lại. Kể 1 lần giấy nháp giúp con phát hiện ra lỗi sai hoặc hiểu ra một bài khó nhé!",
      parentRubric: "Đánh giá 1–5 sao: Cùng con xem lại 1–2 trang vở nháp trong tuần này — khen sự rõ ràng, thẳng hàng và tinh thần tự kiểm tra bài của con.",
      realLifeMission: "Nhiệm vụ cuối tuần: Bố/Mẹ ra 3 phép tính (cố tình làm sai 1 phép), con dùng giấy nháp làm 'Thám tử Thử ngược' bắt đúng lỗi sai trong 1 phút!"
    },

    // ==================== TUẦN 3: MỞ RỘNG NHÁP SANG MÔN KHÁC & NẾP GỌN GÀNG TỰ GIÁC ====================
    {
      id: "ps_day15",
      week: 3,
      order: 15,
      topicKey: "ren-hoc-tieu-hoc-dung-nhap-cho-tieng-viet-dan-y-chinh-ta",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "visual_short"],
      dayLabel: "Tuần 3 • Ngày 15",
      pillar: "Kỹ năng Dùng Nháp (Môn liên quan)",
      pillarColor: "amber",
      title: "Không chỉ Toán: Dùng Nháp cho Tiếng Việt (Lập Dàn ý & Thử Chính tả)",
      durationWeekday: 15,
      durationWeekend: 20,
      hasOpenQuestion: false,
      image: "assets/images/lesson3_curiosity_questions.jpg",
      imageCaption: "Dùng nháp ghi nhanh 3 ý chính và viết thử từ khó trước khi chép vào vở Tiếng Việt giúp bài văn mạch lạc và sạch bóng lỗi chính tả!",
      hook: "Nhiều bạn tưởng giấy nháp chỉ dành cho môn Toán! Nhưng nếu cô giáo yêu cầu viết một đoạn văn kể về chú thú cưng hoặc chuyến đi chơi, mà con cứ nghĩ tới đâu viết thẳng vào vở tới đó thì điều gì dễ xảy ra?",
      theory: [
        "Nếu không lập dàn ý ra nháp, bài văn dễ bị lặp ý ('sau đó... rồi thì... sau đó...'), quên mất ý hay, hoặc viết sai chính tả phải gạch xóa đầy trang.",
        "Dùng nháp lập 'Khung 3 Gạch đầu dòng' (chỉ mất 1 phút): (1) Mở đầu: Giới thiệu ai/cái gì?, (2) Thân: 2–3 đặc điểm hoặc việc thú vị nhất, (3) Kết: Cảm xúc của con.",
        "Dùng nháp làm 'Sân thử Chính tả': Khi phân vân không biết viết `ch` hay `tr`, `s` hay `x`, dấu hỏi hay dấu ngã, hãy viết thử cả 2 cách ra nháp nhìn bằng mắt (VD: `chia sẻ` vs `chia sẽ`) — mắt con thường nhận ra ngay chữ nào đúng!"
      ],
      girl6Note: "Với bé Lớp 1–2 đang tập viết câu/chính tả, cho bé viết nháp thử 1–2 chữ khó (như `nghiêng`, `chăm chỉ`) trước khi viết vào vở luyện chữ đẹp.",
      visualStory: "Trước kia mỗi lần viết đoạn văn ngắn, Minh toàn ngồi cắn bút mãi không biết viết câu tiếp theo gì, viết xong lại thấy quên mất chi tiết chú mèo thích nằm phơi nắng nên phải chèn chữ li ti lên trên dòng. Hôm nay Minh gạch nhanh 4 cụm từ ra nháp (`lông vàng – mắt xanh – thích phơi nắng – hay dụi đầu`) rồi dựa vào đó viết một mạch 6 câu cực kỳ sinh động!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Trước khi viết một đoạn văn kể về người bạn thân vào vở sạch, cách dùng nháp nào thông minh và tiết kiệm thời gian nhất?",
          options: [
            {
              text: "Viết nháp toàn bộ cả bài văn dài từng chữ một, rồi chép lại y hệt lần hai cho mỏi tay.",
              best: false,
              feedback: "Viết cả bài hai lần sẽ làm tay rất mỏi và tốn gấp đôi thời gian — trên nháp chỉ cần ghi các TỪ KHÓA (dàn ý ngắn) là đủ!"
            },
            {
              text: "Ghi nhanh 3–4 gạch đầu dòng từ khóa ý chính ra nháp (Tên bạn, tính cách, kỷ niệm vui, tình cảm của mình), rồi nhìn khung đó viết mượt vào vở.",
              best: true,
              feedback: "Một ý rất hay! (+15 điểm Dùng Nháp Tiếng Việt) Lập dàn ý từ khóa giúp bài văn đủ ý, mạch lạc mà vẫn tiết kiệm sức."
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Khi đang viết vở Tiếng Việt mà chợt phân vân một từ khó không nhớ chắc viết thế nào cho đúng chính tả, con có thể dùng tờ nháp làm gì?",
          options: [
            {
              text: "Viết thử 2 cách ra góc nháp để nhìn đối chiếu bằng mắt (hoặc nhớ lại từ ghép quen thuộc) trước khi đặt bút viết vào vở chính.",
              best: true,
              feedback: "Mẹo cực hay của người viết giỏi! (+15 điểm Thám tử Ngôn ngữ) Nhìn chữ viết ra giấy giúp bộ nhớ hình ảnh bật lên ngay."
            },
            {
              text: "Cứ viết đại vào vở rồi nếu thấy sai thì tô đậm sửa đè lên chữ cũ.",
              best: false,
              feedback: "Sửa đè lên chữ cũ làm trang vở bẩn và rất khó đọc."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Thử gạch nhanh 3 từ khóa ra giấy nháp để kể về món ăn con thích nhất, rồi nói thành 3 câu thật hay cho Bố/Mẹ nghe!"
    },

    {
      id: "ps_day16",
      week: 3,
      order: 16,
      topicKey: "ren-hoc-tieu-hoc-tap-trung-trong-lop-hoc-mat-tai-tay",
      minAge: 6,
      maxAge: 11,
      tags: ["empathy", "social", "curiosity"],
      dayLabel: "Tuần 3 • Ngày 16",
      pillar: "Tăng tính Tập trung",
      pillarColor: "blue",
      title: "Tập trung trong Lớp học: Bí kíp 'Mắt nhìn – Tai nghe – Tay dò'",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson2_empathy_emotions.jpg",
      imageCaption: "Hiểu bài ngay trên lớp giúp buổi tối ở nhà làm bài tập nhẹ tênh chỉ trong 15 phút!",
      hook: "Ở trên lớp có tới 30–40 bạn, thỉnh thoảng bạn bên cạnh lại thì thầm rủ nói chuyện hoặc ngoài sân có tiếng chim hót. Làm sao để giữ được 'Đèn pin Tập trung' chiếu thẳng vào bài giảng của thầy cô?",
      theory: [
        "Bí kíp 'Nghe giảng Chủ động' (3 bộ phận phối hợp): (1) MẮT nhìn theo tay thầy cô chỉ trên bảng hoặc dòng chữ trong sách; (2) TAI nghe và thầm đoán câu trả lời trong đầu; (3) TAY đặt sẵn lên sách/bút để dò dòng và ghi nhanh từ khóa.",
        "Quy tắc 'Lịch sự từ chối chuyện riêng trong giờ': Nếu bạn bên cạnh quay sang nói chuyện lúc cô đang giảng, mỉm cười ra hiệu 'suỵt' và thì thầm: 'Ra chơi kể tiếp nhé!'",
        "Đừng ngại giơ tay hỏi: Nếu nghe có đoạn chưa hiểu, ghi nhanh dấu `?` nhỏ bằng bút chì bên lề nháp để hỏi cô ngay khi cô hỏi 'Các con có thắc mắc gì không?'."
      ],
      girl6Note: "Cùng bé đóng vai vui ở nhà: Bố/Mẹ làm cô giáo đọc 1 đoạn ngắn, bé luyện đặt tay dò theo dòng và nhìn lên khi cô hỏi.",
      visualStory: "Trước kia ngồi cạnh bạn thân hay pha trò, Nam cứ mải cười khúc khích trong giờ Toán nên về nhà mở vở ra chẳng hiểu cách làm, phải ngồi học tới 9 rưỡi tối. Tuần này Nam thỏa thuận với bạn: 'Trong giờ mình thi xem ai giơ tay phát biểu nhiều hơn, ra chơi mới kể chuyện vui nhé!'. Cả hai bạn đều hiểu bài ngay tại lớp và được cô tặng phiếu khen!",
      quiz: [
        {
          category: "empathy",
          points: 15,
          q: "Đang trong giờ học quan trọng, bạn ngồi cạnh cứ huých tay rủ con xem bộ thẻ bài mới dưới ngăn bàn. Cách ứng xử nào vừa giữ tình bạn vừa bảo vệ sự tập trung của con?",
          options: [
            {
              text: "Ghé tai nói nhỏ nhẹ: 'Tớ cũng muốn xem lắm, nhưng để ra chơi xem cho thoải mái nhé, giờ mình nghe cô kẻo tối phải làm bài lâu!'",
              best: true,
              feedback: "Rất tinh tế và bản lĩnh! (+15 điểm Tập trung & Giao tiếp) Con vừa không làm bạn giận, vừa giữ trọn sự chú ý cho bài giảng."
            },
            {
              text: "Cúi xuống ngăn bàn xem luôn cùng bạn vài phút chắc không sao.",
              best: false,
              feedback: "Chỉ cần bỏ lỡ 3 phút cô giảng phần quan trọng nhất là cả buổi tối về nhà con sẽ thấy bài tập khó gấp đôi."
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Khi thầy cô đang giảng một phép tính mới trên bảng nhưng con chưa hiểu lắm ở bước thứ 2, hành động nào giúp con tiến bộ nhất?",
          options: [
            {
              text: "Im lặng giấu đi vì sợ các bạn cười mình chậm hiểu.",
              best: false,
              feedback: "Thực ra khi con dám giơ tay hỏi, thường có 5–10 bạn khác trong lớp cũng đang thắc mắc y hệt con và thầm cảm ơn con đấy!"
            },
            {
              text: "Giơ tay hỏi lịch sự (hoặc đánh dấu `?` rồi hỏi cô ngay cuối tiết) để hiểu rõ gốc rễ ngay tại lớp.",
              best: true,
              feedback: "Một góc nhìn cực kỳ bản lĩnh! (+15 điểm Thám tử) Dám hỏi điều mình chưa rõ là dấu hiệu của học sinh thông minh."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ ngày mai đi học: Thử đặt mục tiêu giơ tay phát biểu hoặc đặt ít nhất 1 câu hỏi hay trong lớp, tối về kể lại cho Bố/Mẹ nghe!"
    },

    {
      id: "ps_day17",
      week: 3,
      order: 17,
      topicKey: "ren-hoc-tieu-hoc-nghi-thuc-3-phut-soan-cap-buoi-toi",
      minAge: 6,
      maxAge: 11,
      tags: ["visual_short", "ethics"],
      dayLabel: "Tuần 3 • Ngày 17",
      pillar: "Gọn gàng & Ngăn nắp",
      pillarColor: "green",
      title: "Nghi thức '3 Phút Soạn cặp Buổi tối': Sáng dậy Ung dung!",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson6_kindness_boundaries.jpg",
      imageCaption: "Dành đúng 3 phút soạn sách vở theo Thời khóa biểu buổi tối giúp buổi sáng đi học thong thả, vui vẻ và không bao giờ quên đồ!",
      hook: "Con thích buổi sáng nào hơn: Buổi sáng vội vàng cuống cuồng lục tìm vở Tiếng Việt, quên hộp bút, bị Bố/Mẹ giục rối rít — hay buổi sáng ung dung ăn sáng ngon lành vì cặp sách đã sẵn sàng từ tối qua?",
      theory: [
        "Nghi thức 3 Phút Chốt buổi tối (làm ngay khi học xong bài, TRƯỚC khi đi ngủ):",
        "Bước 1: Nhìn đúng cột Thời khóa biểu ngày mai → lấy sách vở từng môn xếp gọn vào cặp, bỏ bớt sách của môn ngày mai KHÔNG học ra giá để cặp nhẹ lưng!",
        "Bước 2: Kiểm tra nhanh 3 thứ hay quên nhất: Hộp bút (bút chì đã gọt chưa, bút mực còn mực không?), Vở nháp, và đồ dùng riêng (thước ê-ke, bút màu, bộ đồ dùng học tập, mũ/khăn quàng).",
        "Bước 3: Đặt cặp sách, giày dép và đồng phục ở đúng 'Vị trí Sẵn sàng' cố định!"
      ],
      girl6Note: "Dán Thời khóa biểu có màu sắc rõ ràng ngay trước bàn học để bé Lớp 1–2 tự chỉ tay đọc từng môn và tự cho sách vào cặp dưới sự cổ vũ của Bố/Mẹ.",
      visualStory: "Trước kia sáng nào nhà An cũng như 'chạy giặc' vì đến 7 giờ kém 10 An mới nhớ ra hôm nay có tiết Mỹ thuật mà chưa tìm thấy hộp sáp màu! Từ khi An dán Thời khóa biểu ngang tầm mắt và tập Nghi thức 3 Phút Soạn cặp mỗi tối lúc 8 giờ rưỡi, sáng nào An cũng mỉm cười đeo cặp nhẹ tênh đi học sớm nhất lớp.",
      quiz: [
        {
          category: "kindness",
          points: 15,
          q: "Tại sao nên bỏ sách vở của những môn ngày mai KHÔNG học ra khỏi cặp sách mỗi tối?",
          options: [
            {
              text: "Giúp chiếc cặp nhẹ nhàng bảo vệ cột sống, bên trong gọn gàng và lên lớp lấy sách ra cực nhanh.",
              best: true,
              feedback: "Rất khoa học và biết chăm sóc bản thân! (+15 điểm Ngăn nắp) Cặp nhẹ giúp con đi học mỗi ngày tràn đầy năng lượng."
            },
            {
              text: "Nên nhét tất cả sách vở của cả tuần vào cặp một lượt cho khỏi cần xem Thời khóa biểu.",
              best: false,
              feedback: "Mang cả kho sách mỗi ngày vừa đau vai lưng, vừa làm cặp phồng chật dễ quăn rách mép sách."
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Thời điểm nào là lý tưởng nhất để soạn cặp sách cho ngày hôm sau?",
          options: [
            {
              text: "Ngay sau khi học xong bài buổi tối (chỉ mất 3 phút), trước khi cất gọn bàn học.",
              best: true,
              feedback: "Chuẩn thói quen 5 sao! (+15 điểm Tự giác) Buổi tối đầu óc thư thả kiểm tra rất kỹ, sáng hôm sau chỉ việc xách cặp đi."
            },
            {
              text: "Để sáng mai ngủ dậy trước khi ra cửa 5 phút mới soạn.",
              best: false,
              feedback: "Buổi sáng vội vàng rất dễ quên bút, quên vở bài tập hoặc để sót đồ dùng đặc biệt."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ tối nay: Tự nhìn Thời khóa biểu ngày mai và thực hiện trọn vẹn 'Nghi thức 3 Phút Soạn cặp' không cần Bố/Mẹ nhắc nhé!"
    },

    {
      id: "ps_day18",
      week: 3,
      order: 18,
      topicKey: "ren-hoc-tieu-hoc-dung-nhap-khoa-hoc-tu-nhien-tieng-anh",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "visual_short"],
      dayLabel: "Tuần 3 • Ngày 18",
      pillar: "Kỹ năng Dùng Nháp (Môn liên quan)",
      pillarColor: "amber",
      title: "Nháp Đa năng: Dùng Nháp cho Tự nhiên–Xã hội, Khoa học & Tiếng Anh",
      durationWeekday: 15,
      durationWeekend: 20,
      hasOpenQuestion: false,
      image: "assets/images/lesson3_curiosity_questions.jpg",
      imageCaption: "Vẽ sơ đồ nhánh 3 ý trên nháp cho môn Khoa học hay viết thử từ vựng Tiếng Anh 3 lần giúp nhớ sâu gấp nhiều lần đọc thầm!",
      hook: "Khi phải nhớ tên các bộ phận của cây, các hành tinh hay 5 từ vựng Tiếng Anh mới, nếu con chỉ ngồi nhìn sách đọc thầm lẩm nhẩm bằng mắt thì 10 phút sau rất dễ quên. Con có muốn biết cách dùng 1 trang giấy nháp để nhớ siêu nhanh mà lại vui như vẽ bản đồ kho báu không?",
      theory: [
        "Đọc bằng mắt + viết/vẽ bằng tay trên nháp giúp bộ não ghi nhớ bằng CẢ 2 KÊNH (thị giác và vận động) nên thuộc nhanh và lâu quên hơn hẳn.",
        "Nháp cho môn Tự nhiên – Xã hội / Khoa học / Lịch sử: Vẽ 1 vòng tròn chủ đề ở giữa (VD: `Cây xanh`) rồi vẽ 3–4 nhánh từ khóa tỏa ra (`Rễ – Thân – Lá – Hoa`), nhìn vào là thuộc cả bài!",
        "Nháp cho môn Tiếng Anh: Gấp đôi tờ nháp, viết thử từ mới ra nháp 2–3 lần vừa viết vừa đọc to, sau đó che bản mẫu lại và tự viết thử 1 lần từ trí nhớ để kiểm tra xem đã thuộc thật chưa!"
      ],
      girl6Note: "Với bé Lớp 1–2, cho bé vẽ hình nhỏ kèm từ Tiếng Anh trên nháp (VD: vẽ quả táo cạnh chữ `apple`, vẽ con mèo cạnh chữ `cat`) để bé nhớ qua tranh.",
      visualStory: "Chiều nay Khanh học 6 từ Tiếng Anh mới. Thay vì ngồi nhìn sách đọc đi đọc lại 20 lần vẫn viết sai chữ `beautiful`, Khanh lấy vở nháp chia 2 cột: viết nháp từng từ kèm 1 hình vẽ nhỏ xíu, rồi lấy tay che đi tự kiểm tra lại trên nháp. Chỉ sau 7 phút, Khanh viết đúng cả 6 từ không sai một chữ cái nào!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Khi học từ vựng Tiếng Anh mới (hoặc từ khó môn Khoa học), cách dùng giấy nháp nào giúp con nhớ lâu nhất?",
          options: [
            {
              text: "Vừa đọc to vừa viết thử ra nháp 2–3 lần, sau đó gấp sách lại tự viết thử từ trí nhớ trên nháp để tự kiểm tra.",
              best: true,
              feedback: "Tuyệt chiêu học thông minh! (+15 điểm Dùng Nháp) Tự kiểm tra lại khi đã gấp sách chính là cách giúp trí nhớ bám chặt nhất."
            },
            {
              text: "Chỉ nhìn chằm chằm vào từ đó trong sách thật lâu mà không cần viết hay đọc.",
              best: false,
              feedback: "Chỉ nhìn bằng mắt dễ tạo cảm giác 'mình biết rồi', nhưng tới lúc đặt bút viết bài kiểm tra lại hay bị quên mặt chữ."
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Gặp một bài Khoa học / Tự nhiên – Xã hội khá dài cần nhớ 4 ý chính, vẽ gì ra nháp sẽ giúp con nhìn phát nhớ ngay?",
          options: [
            {
              text: "Vẽ một 'Sơ đồ nhánh' đơn giản: tên bài ở giữa, tỏa ra 4 nhánh ghi đúng từ khóa chính (có thể kèm 1 hình vẽ nhỏ).",
              best: true,
              feedback: "Quá sáng tạo và khoa học! (+15 điểm Tư duy) Sơ đồ nhánh biến cả trang chữ dài thành 1 bức bản đồ siêu dễ nhớ."
            },
            {
              text: "Chép lại nguyên xi từng dấu chấm dấu phẩy cả bài học ra giấy nháp.",
              best: false,
              feedback: "Chép nguyên xi rất mỏi tay mà đầu óc lại ít phải chắt lọc ý chính — chỉ cần ghi từ khóa theo nhánh là đủ mạnh!"
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Chọn 1 chủ đề con thích (VD: 4 mùa trong năm hoặc 4 loài vật con yêu thích) và vẽ nhanh 1 Sơ đồ nhánh mini ra giấy nháp!"
    },

    {
      id: "ps_day19",
      week: 3,
      order: 19,
      topicKey: "ren-hoc-tieu-hoc-doc-hieu-khong-bi-mat-doc-nao-di-choi",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "fact_opinion"],
      dayLabel: "Tuần 3 • Ngày 19",
      pillar: "Tăng tính Tập trung",
      pillarColor: "blue",
      title: "Đọc bài không bị 'Mắt đọc, Não đi chơi': Mẹo Dừng & Kể lại",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson1_fact_opinion.jpg",
      imageCaption: "Dùng ngón tay/thước dẫn mắt theo dòng và dừng lại tự kể 1 câu tóm tắt giúp con đọc 1 lần hiểu sâu ngay!",
      hook: "Con có từng đọc vèo hết cả một đoạn văn dài trong sách, đến câu cuối cùng tự nhiên giật mình: 'Ủa... mình vừa đọc cái gì thế nhỉ, chẳng nhớ chữ nào hết!' chưa? Đó là hiện tượng 'Mắt đọc nhưng Não đi chơi' đấy!",
      theory: [
        "Khi đọc quá vội hoặc đọc lúc đầu đang nghĩ chuyện khác, mắt chỉ trượt qua chữ mà não không hề 'chụp ảnh' nội dung lại.",
        "Mẹo 1 — 'Đường ray cho Mắt': Đặt đầu bút chì (không tì mực) hoặc chiếc thước nhỏ trượt nhẹ dưới dòng chữ đang đọc để mắt không nhảy dòng và tập trung 100%.",
        "Mẹo 2 — 'Dừng & Kể lại 1 câu': Đọc hết mỗi đoạn ngắn (3–4 dòng), dừng 3 giây tự hỏi trong đầu: 'Đoạn này vừa nói chuyện gì nhỉ?' — nếu kể được thành 1 câu ngắn nghĩa là não đã hiểu thật sự!"
      ],
      girl6Note: "Với bé Lớp 1–2, cho bé đọc thành tiếng vừa đủ nghe và dừng sau mỗi 2 câu để bé diễn tả lại nhân vật đang làm gì.",
      visualStory: "Làm bài đọc hiểu Tiếng Việt, bình thường My hay đọc lướt từ đầu tới cuối thật nhanh rồi lúc trả lời câu hỏi lại phải tìm ngược lại từ đầu rất mất thời gian. Hôm nay My dùng thước kê dưới từng dòng, đọc xong mỗi đoạn tự tóm lại 1 câu trong đầu — tới phần câu hỏi bên dưới, My trả lời chuẩn xác vanh vách cả 5 câu!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Làm thế nào để biết chắc chắn mình đang ĐỌC HIỂU thật sự chứ không phải 'Mắt đọc, Não đi chơi'?",
          options: [
            {
              text: "Sau mỗi đoạn ngắn, thử dừng 3 giây và tự tóm tắt nội dung đoạn đó bằng 1 câu ngắn theo lời của mình.",
              best: true,
              feedback: "Một phương pháp siêu chuẩn! (+15 điểm Tập trung) Tự kể lại bằng lời của mình chứng tỏ bộ não đã thực sự nắm bắt ý chính."
            },
            {
              text: "Đọc càng nhanh càng tốt để xem ai đọc hết trang trước.",
              best: false,
              feedback: "Đọc vội mà không hiểu ý sẽ khiến con phải đọc lại 2–3 lần, tính ra lại chậm hơn đọc vừa tốc độ và hiểu ngay từ lần đầu."
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Đặt thước thẳng hoặc ngón tay dò nhẹ dưới dòng chữ khi đọc sách/đề bài có tác dụng gì?",
          options: [
            {
              text: "Giúp mắt đi đúng từng dòng, không đọc sót chữ hay nhảy dòng và giữ ánh nhìn gắn chặt vào trang giấy.",
              best: true,
              feedback: "Rất chính xác! (+15 điểm Kỹ năng đọc) Ngay cả nhiều chuyên gia đọc nhanh cũng dùng tay dẫn mắt để tăng độ tập trung đấy."
            },
            {
              text: "Chỉ dành cho các em mẫu giáo, lên tiểu học không nên dùng nữa.",
              best: false,
              feedback: "Ở bất kỳ lớp nào, dùng thước/bút dò dòng lúc đọc đề bài quan trọng đều giúp giảm lỗi đọc sót cực kỳ hiệu quả."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Lấy 1 trang truyện hoặc sách Tiếng Việt, dùng thước/ngón tay dò đọc 1 đoạn ngắn rồi kể lại thành 1 câu tóm tắt cho Bố/Mẹ nghe!"
    },

    {
      id: "ps_day20",
      week: 3,
      order: 20,
      topicKey: "ren-hoc-tieu-hoc-quan-ly-phieu-bai-tap-va-vo-nhap",
      minAge: 6,
      maxAge: 11,
      tags: ["visual_short", "ethics"],
      dayLabel: "Tuần 3 • Ngày 20",
      pillar: "Gọn gàng & Ngăn nắp",
      pillarColor: "green",
      title: "Nói Không với 'Giấy Vo viên Đáy cặp': Quản lý Phiếu bài & Vở nháp",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson6_kindness_boundaries.jpg",
      imageCaption: "Một chiếc bìa nút đựng phiếu bài tập và 1 quyển vở nháp đóng gáy giúp đáy cặp sạch bong, không bao giờ mất bài cô phát!",
      hook: "Thử mở ngăn đáy cặp sách ra xem có phát hiện 'kho báu bí mật' nào như tờ phiếu bài tập bị vò nát, bài kiểm tra cũ nhăn nhúm, hay 5–6 tờ giấy nháp xé rời nằm rải rác không nào?",
      theory: [
        "Giấy tờ rời rạc là 'kẻ thù số 1' của sự ngăn nắp: dễ thất lạc phiếu bài tập về nhà, nhăn nát bài kiểm tra cần đưa Bố/Mẹ ký và làm mặt bàn lúc nào cũng như bãi giấy vụn.",
        "Vũ khí 1 — Bìa nút 'Phiếu bài & Thông báo': Cô giáo phát bất kỳ tờ phiếu bài tập hay giấy thông báo nào, cho THẲNG vào bìa nút ngay trên lớp — không nhét vội vào đáy cặp!",
        "Vũ khí 2 — Dùng Vở nháp nguyên quyển (hoặc kẹp giấy nháp 1 mặt gọn gàng): Viết lần lượt từng trang từ đầu đến cuối quyển vở nháp, không xé lẻ từng tờ vứt vương vãi."
      ],
      girl6Note: "Dán nhãn to đẹp lên 1 chiếc bìa nút màu con thích ghi 'PHIẾU BÀI TẬP CỦA CON' để bé Lớp 1–2 hào hứng cất phiếu mỗi khi cô phát.",
      visualStory: "Hôm thứ Tư cô phát phiếu ôn tập cuối tuần, Khoa vội nhét đại vào đáy cặp. Tới tối thứ Sáu tìm khắp nhà không thấy tờ phiếu đâu, hóa ra nó bị vo thành cục nằm dưới hộp sữa trong cặp! Từ ngày có chiếc bìa nút màu xanh chuyên đựng phiếu và 1 quyển vở nháp riêng không xé giấy, cặp sách của Khoa phẳng phiu như mới mỗi ngày.",
      quiz: [
        {
          category: "kindness",
          points: 15,
          q: "Khi cô giáo vừa phát một tờ phiếu bài tập hoặc bài kiểm tra ở lớp, hành động gọn gàng nhất trong 5 giây là gì?",
          options: [
            {
              text: "Cho ngay tờ phiếu phẳng phiu vào chiếc bìa nút (hoặc kẹp gọn vào đúng quyển sách/vở môn đó) trước khi cất vào cặp.",
              best: true,
              feedback: "Quá gọn gàng và chuyên nghiệp! (+15 điểm Ngăn nắp) Về nhà mở bìa nút ra là thấy ngay việc cần làm, không bao giờ quên hay làm nhàu giấy."
            },
            {
              text: "Gấp làm tư nhét vội xuống đáy cặp hoặc kẹp tạm ngoài túi áo.",
              best: false,
              feedback: "Nhét vội vào đáy cặp hay túi áo rất dễ làm mất phiếu hoặc bỏ quên trong máy giặt luôn đấy!"
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Vì sao dùng 1 quyển vở nháp viết lần lượt từng trang lại hay hơn việc xé từng tờ giấy rời?",
          options: [
            {
              text: "Không bị rác giấy bay lộn xộn trên bàn, tiết kiệm giấy và khi cần xem lại phép tính hôm trước vẫn tìm thấy dễ dàng.",
              best: true,
              feedback: "Một góc nhìn cực kỳ hợp lý! (+15 điểm Dùng Nháp & Ngăn nắp) Quyển vở nháp gọn gàng còn là bằng chứng cho thấy con đã chăm chỉ suy nghĩ thế nào!"
            },
            {
              text: "Xé giấy rời ra vứt đi luôn cho đỡ phải giữ.",
              best: false,
              feedback: "Xé giấy rời dễ làm rơi vãi khắp bàn, vừa tốn giấy vừa mất dấu vết các bước tính nếu cần kiểm tra lại."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Kiểm tra đáy cặp sách ngay bây giờ! Lôi hết giấy vụn bỏ thùng rác và cho toàn bộ phiếu bài tập phẳng phiu vào 1 chiếc bìa nút!"
    },

    {
      id: "ps_day21",
      week: 3,
      order: 21,
      topicKey: "ren-hoc-tieu-hoc-tong-ket-tuan-3-ba-chien-thang-nho",
      minAge: 6,
      maxAge: 11,
      tags: ["empathy", "curiosity", "ethics"],
      dayLabel: "Tuần 3 • Ngày 21 (Cuối tuần)",
      pillar: "Tổng hợp Tuần 3",
      pillarColor: "violet",
      title: "Nhật ký '3 Chiến thắng Nhỏ' & Nâng cấp 1 Thói quen còn Yếu",
      durationWeekday: 15,
      durationWeekend: 25,
      hasOpenQuestion: true,
      image: "assets/images/lesson2_empathy_emotions.jpg",
      imageCaption: "Đã đi được 3/4 chặng đường 28 ngày! Nhìn lại 3 chiến thắng nhỏ giúp con thấy rõ mình đang trưởng thành từng ngày.",
      hook: "Con đã rèn luyện liền 3 tuần với đủ bộ kỹ năng: Tập trung ở nhà và trên lớp, Dùng nháp cho Toán – Tiếng Việt – Khoa học – Tiếng Anh, và Gọn gàng từ hộp bút đến phiếu bài tập! Con có nhận ra mình đã khác 3 tuần trước ở điểm nào không?",
      theory: [
        "Bộ não rất thích được ghi nhận tiến bộ: hãy tìm ra ĐÚNG 3 'Chiến thắng nhỏ' của con trong tuần (VD: Tự soạn cặp không cần nhắc, dùng nháp làm đúng bài Toán khó, bàn học không còn đồ chơi).",
        "Chọn 1 'Điểm cần nâng cấp' duy nhất cho Tuần 4 — đừng ôm sửa 10 thứ cùng lúc, chỉ cần chọn đúng 1 chỗ mình còn hay quên để tập trung sửa dứt điểm!",
        "Chuẩn bị bước vào Tuần 4 (Tuần Về đích): ghép tất cả các mảnh ghép thành 1 quy trình tự học độc lập siêu mượt!"
      ],
      girl6Note: "Bố/Mẹ cùng bé kể tên 3 việc bé đã làm rất giỏi tuần này và cho bé chọn 1 'nhiệm vụ bí mật' để chinh phục ở Tuần 4.",
      visualStory: "Tối Chủ nhật, gia đình tổ chức 5 phút 'Khoe chiến thắng Tuần 3'. Anh Hai khoe từ đầu tuần tới giờ chưa quên món đồ nào khi đi học và bài văn ngắn viết rất trôi chảy nhờ lập dàn ý ra nháp; còn điểm muốn nâng cấp ở Tuần 4 là không trì hoãn 5 phút đầu khi ngồi vào bàn học.",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Khi muốn cải thiện thói quen học tập trong Tuần 4 cuối cùng, chiến lược nào hiệu quả nhất?",
          options: [
            {
              text: "Giữ vững những thói quen đã làm tốt, và chọn đúng 1 điểm hay quên nhất để tập trung sửa cho thật chắc.",
              best: true,
              feedback: "Rất thông minh và thực tế! (+15 điểm Tư duy) Sửa chắc từng điểm một giúp thói quen bám rễ lâu dài."
            },
            {
              text: "Đặt ra 15 quy định thật khắt khe cùng lúc để ép mình làm trong 1 ngày.",
              best: false,
              feedback: "Đặt quá nhiều quy định một lúc dễ làm con thấy ngợp và nhanh nản — đi chắc từng bước nhỏ mới là bí quyết đi xa."
            }
          ]
        }
      ],
      openQuestion: "Hãy kể 3 'Chiến thắng nhỏ' mà con tự hào nhất sau 3 tuần rèn Tập trung – Dùng Nháp – Gọn gàng, và 1 thói quen con muốn chinh phục trọn vẹn ở Tuần 4 nhé!",
      parentRubric: "Đánh giá 1–5 sao: Công nhận nỗ lực cụ thể của con (kể cả những tiến bộ nhỏ) và cùng con thống nhất cách nhắc nhẹ nhàng không la mắng cho điểm con muốn nâng cấp ở Tuần 4.",
      realLifeMission: "Nhiệm vụ cuối tuần: Viết 1 câu mục tiêu Tuần 4 lên mẩu giấy nhỏ dán góc bàn học (VD: 'Tuần 4: Tự giác soạn cặp & luôn kiểm tra ngược trên nháp!')."
    },

    // ==================== TUẦN 4: LÀM CHỦ GIỜ TỰ HỌC — ĐỘC LẬP, BÌNH TĨNH & NGĂN NẮP ====================
    {
      id: "ps_day22",
      week: 4,
      order: 22,
      topicKey: "ren-hoc-tieu-hoc-danh-sach-3-nhiem-vu-truoc-khi-hoc",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "visual_short"],
      dayLabel: "Tuần 4 • Ngày 22",
      pillar: "Tập trung & Gọn gàng Tư duy",
      pillarColor: "blue",
      title: "Lập 'Danh sách 3 Nhiệm vụ': Biết làm gì Trước, làm gì Sau",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson1_fact_opinion.jpg",
      imageCaption: "Ghi nhanh 3 việc cần làm ra góc nháp và đánh dấu tích ✓ từng việc mang lại cảm giác chinh phục cực kỳ hào hứng!",
      hook: "Nếu tối nay con có 3 việc: làm 1 trang Toán, luyện viết Tiếng Việt và soạn cặp sách — nhưng con cứ mở vở này một chút rồi lại đóng lại mở vở kia thì sao? Có cách nào giúp đầu óc nhìn rõ đường đi ngay trong 30 giây không?",
      theory: [
        "Gọn gàng không chỉ là gọn đồ vật trên bàn, mà còn là 'Gọn gàng trong suy nghĩ' — biết rõ mình cần làm mấy việc và thứ tự thế nào!",
        "Mẹo 'Danh sách 3 Nhiệm vụ' (30 giây đầu buổi học): Vẽ 3 ô vuông nhỏ `☐` trên góc trang nháp, ghi ngắn gọn tên từng việc (VD: `☐ 1. Làm 3 bài Toán`, `☐ 2. Đọc bài Tiếng Việt`, `☐ 3. Soạn cặp`).",
        "Mẹo sắp thứ tự thông minh: Nên làm việc cần nhiều suy nghĩ nhất (thường là Toán) TRƯỚC khi đầu óc còn khỏe, làm việc nhẹ nhàng (đọc bài, soạn cặp) SAU — xong việc nào gạch tích `☑` thật đã tay!"
      ],
      girl6Note: "Cho bé Lớp 1–2 vẽ 3 ô vuông to và tự tô màu xanh (hoặc vẽ mặt cười) vào từng ô ngay khi hoàn thành mỗi việc!",
      visualStory: "Trước kia cứ ngồi vào bàn là Bi hỏi 'Mẹ ơi giờ con làm môn gì trước?', làm được nửa trang lại chán hỏi 'Còn nhiều bài không Mẹ?'. Từ khi Bi tự vẽ 3 ô vuông lên góc vở nháp, tự làm bài Toán trước rồi gạch tích `☑` cực kỳ dứt khoát, Bi thấy buổi học rõ ràng như 3 màn chơi game — vượt xong 3 màn là chiến thắng!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Trong 3 việc buổi tối (1. Làm bài Toán cần suy nghĩ nhiều, 2. Tô màu hình vẽ nhẹ nhàng, 3. Soạn cặp sách), nên xếp việc nào làm ĐẦU TIÊN khi đầu óc còn tỉnh táo nhất?",
          options: [
            {
              text: "Làm bài Toán trước lúc não còn sung sức, sau đó làm bài nhẹ nhàng và cuối cùng là soạn cặp sách.",
              best: true,
              feedback: "Chiến lược quản lý năng lượng cực đỉnh! (+15 điểm Tập trung) Giải quyết 'con ếch lớn' đầu tiên giúp phần còn lại của buổi tối siêu nhẹ nhàng."
            },
            {
              text: "Để bài Toán khó nhất đến 9 rưỡi tối lúc buồn ngủ rũ mắt mới mở ra làm.",
              best: false,
              feedback: "Lúc buồn ngủ não hoạt động chậm hơn rất nhiều, làm bài khó sẽ mất thời gian gấp đôi và dễ nản."
            }
          ]
        },
        {
          category: "empathy",
          points: 15,
          q: "Đánh dấu tích `☑` vào từng ô nhiệm vụ đã xong trên góc nháp mang lại lợi ích gì?",
          options: [
            {
              text: "Giúp con nhìn thấy rõ mình đã đi được bao xa, không bỏ sót môn nào và tạo niềm vui khi hoàn thành từng mục tiêu.",
              best: true,
              feedback: "Chuẩn luôn! (+15 điểm Động lực) Mỗi dấu tích xanh là một tín hiệu khen thưởng nho nhỏ cho bộ não đấy."
            },
            {
              text: "Không cần thiết vì nhớ trong đầu là đủ rồi.",
              best: false,
              feedback: "Khi có từ 2–3 việc trở lên, viết nhanh 3 dòng giúp con không bỏ sót bài tập nhỏ hay quên soạn đồ dùng."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ tối nay: Trước khi mở sách học, tự vẽ 3 ô vuông nhiệm vụ ra góc vở nháp và đánh dấu `☑` sau mỗi việc hoàn thành nhé!"
    },

    {
      id: "ps_day23",
      week: 4,
      order: 23,
      topicKey: "ren-hoc-tieu-hoc-binh-tinh-gio-kiem-tra-dung-nhap-thong-minh",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "empathy", "boundaries"],
      dayLabel: "Tuần 4 • Ngày 23",
      pillar: "Tập trung & Dùng Nháp",
      pillarColor: "amber",
      title: "Bình tĩnh trong Giờ Kiểm tra: Chia Thời gian & Dùng Nháp Thông minh",
      durationWeekday: 15,
      durationWeekend: 20,
      hasOpenQuestion: false,
      image: "assets/images/lesson4_peer_pressure.jpg",
      imageCaption: "Trong giờ kiểm tra, ai làm nhanh nhất KHÔNG phải người giỏi nhất — người giữ bình tĩnh, dùng nháp kỹ và soát bài mới là nhà vô địch!",
      hook: "Đang làm bài kiểm tra được 20 phút, bỗng thấy bạn bàn trên đã đứng dậy nộp bài rồi! Lúc đó tim con đập nhanh, tay run muốn khoanh bừa cho xong sớm để nộp theo. Theo con, nộp sớm có được cộng thêm điểm nào không?",
      theory: [
        "Sự thật quan trọng: Bài kiểm tra chấm theo ĐỘ CHÍNH XÁC, KHÔNG chấm ai nộp bài nhanh nhất! Đừng bao giờ chạy đua tốc độ với bạn khác.",
        "4 Bước làm bài kiểm tra của Cao thủ: (1) Đọc lướt 1 lượt toàn đề & gạch từ khóa; (2) Chia tờ nháp làm 4 ô đánh số câu `C1, C2...`; (3) Câu dễ làm chắc trước, câu khó đánh dấu `?` quay lại nghĩ sau; (4) Dành 3–5 phút cuối dùng nháp thử ngược lại các phép tính!",
        "Nếu bỗng thấy hồi hộp: đặt bút xuống 5 giây, hít sâu 2 nhịp rồi quay lại đọc chậm câu đang làm."
      ],
      girl6Note: "Nhắc bé Lớp 1–2 rằng khi làm xong bài sớm trên lớp, con hãy tự hào dùng thời gian còn lại để 'chơi trò Thám tử soát từng câu' thay vì vội nộp ngay.",
      visualStory: "Trong kỳ thi học kỳ, bạn ngồi cạnh nộp bài sớm tận 10 phút. An thấy hơi sốt ruột nhưng nhớ lời dặn 'Thi độ chính xác, không thi tốc độ!'. An bình tĩnh lấy tờ nháp chia ô kiểm tra ngược lại 4 phép tính cuối — nhờ vậy An phát hiện ra mình quên ghi tên đơn vị `cm` ở bài giải toán và kịp bổ sung trọn vẹn!",
      quiz: [
        {
          category: "empathy",
          points: 15,
          q: "Trong giờ kiểm tra, thấy 2–3 bạn nộp bài sớm trong khi con vẫn còn 2 câu chưa làm xong, phản ứng nào thể hiện bản lĩnh tốt nhất?",
          options: [
            {
              text: "Giữ bình tĩnh hít 1 nhịp sâu, tập trung vào tờ bài của mình: làm kỹ 2 câu còn lại trên nháp rồi soát bài trước khi nộp.",
              best: true,
              feedback: "Bản lĩnh tuyệt vời! (+15 điểm Tập trung & Tự chủ) Làm chủ nhịp độ của riêng mình mới là bí quyết đạt kết quả cao."
            },
            {
              text: "Cuống lên bỏ qua bước tính nháp, ghi đại kết quả rồi chạy lên nộp ngay cho đỡ xấu hổ.",
              best: false,
              feedback: "Nộp vội mà mất điểm oan sẽ khiến con rất tiếc sau khi nhận bài — tận dụng thời gian cô cho là quyền lợi chính đáng của con!"
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Nếu con làm xong toàn bộ bài kiểm tra khi vẫn còn thừa 5 phút, con nên làm gì trong 5 phút vàng đó?",
          options: [
            {
              text: "Kiểm tra họ tên, soát xem có bỏ sót câu nào không, và dùng nháp thử lại các phép tính quan trọng.",
              best: true,
              feedback: "Một thói quen vàng! (+15 điểm Dùng Nháp) 5 phút cuối thường giúp cứu từ 1 đến 2 điểm lỗi bất cẩn đấy."
            },
            {
              text: "Nộp luôn ngay lập tức rồi quay xuống nói chuyện với bạn.",
              best: false,
              feedback: "Nộp vội không soát lại dễ để lọt lỗi nhỏ như viết thiếu dấu, thiếu đơn vị hoặc bỏ quên câu mặt sau tờ đề."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Kể cho Bố/Mẹ nghe 1 lần con từng làm vội hoặc cuống trong giờ làm bài và nói cách con sẽ giữ bình tĩnh ở lần kiểm tra tới!"
    },

    {
      id: "ps_day24",
      week: 4,
      order: 24,
      topicKey: "ren-hoc-tieu-hoc-quy-tac-5-giay-khoi-dong-vuot-luoi",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "empathy"],
      dayLabel: "Tuần 4 • Ngày 24",
      pillar: "Tăng tính Tập trung",
      pillarColor: "blue",
      title: "Quy tắc '5 Giây Khởi động': Chiến thắng Cơn Lười lúc Bắt đầu",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson4_peer_pressure.jpg",
      imageCaption: "Giống tên lửa phóng lên vũ trụ, 2 phút đầu ngồi vào bàn là tốn sức nhất — qua được 2 phút đó là con bay vèo vèo!",
      hook: "Con có nhận ra điều kỳ lạ này không: Lúc chưa ngồi vào bàn học thì thấy cực kỳ ngại ('Cho con chơi thêm 5 phút nữa thôi!'), nhưng một khi đã mở vở viết xong câu đầu tiên thì lại thấy... cũng đâu có khó lắm?!",
      theory: [
        "Bí mật của 'Tên lửa Phóng đi': Tên lửa tốn nhiều nhiên liệu nhất là ở 10 giây rời mặt đất; việc học cũng vậy — bước khó nhất là rời ghế sofa để ngồi vào bàn!",
        "Quy tắc 'Đếm ngược 5-4-3-2-1 Phóng!': Khi đến giờ học đã hẹn, đừng tranh luận với cơn lười trong đầu. Hãy đếm to `5 - 4 - 3 - 2 - 1 — PHÓNG!`, đứng dậy bước thẳng tới bàn học ngay khi đếm tới 1.",
        "Mẹo 'Khởi động 2 Phút siêu nhỏ': Chỉ cần tự nhủ 'Mình chỉ cần mở đúng trang sách và làm ĐÚNG 1 câu đầu tiên thôi!' — làm xong câu 1, bánh xe tập trung tự quay tiếp rất dễ dàng."
      ],
      girl6Note: "Cả nhà cùng đếm to vui vẻ '5 - 4 - 3 - 2 - 1 — PHÓNG!' rồi bé chạy nhanh kiểu phi hành gia ngồi vào 'buồng lái bàn học'!",
      visualStory: "Trước kia cứ tới 7 giờ rưỡi tối là cu Bo hay xin 'Thêm 5 phút nữa thôi Mẹ ơi!', hết 5 phút này lại tới 5 phút khác khiến cả hai mẹ con đều bực. Hôm nay Bo thử chơi trò 'Đếm ngược 5 giây Tên lửa': đúng 7 giờ 30, Bo tự hô `5-4-3-2-1 PHÓNG!`, ngồi phắt vào bàn mở vở làm ngay Câu 1. Mới 8 giờ kém 10 Bo đã học xong và được chơi thêm hẳn 30 phút!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Đúng giờ học đã hẹn nhưng con đang ngồi chơi rất thích và trong đầu vang lên tiếng nói 'Thôi xin thêm 5 phút nữa đi!'. Cách nào giúp con thắng cơn lười dễ nhất?",
          options: [
            {
              text: "Cất đồ chơi gọn, tự đếm ngược `5 - 4 - 3 - 2 - 1 — Phóng!`, ngồi vào bàn và làm ngay 1 câu đầu tiên để lấy đà.",
              best: true,
              feedback: "Quá đỉnh luôn! (+15 điểm Tự chủ & Tập trung) Hành động ngay trong 5 giây không để cơn lười có thời gian níu kéo."
            },
            {
              text: "Ngồi thương lượng xin thêm 5 phút liên tục cho tới khi Bố/Mẹ phải nhắc to tiếng.",
              best: false,
              feedback: "Xin thêm 5 phút thường làm mất vui cả buổi tối và khi ngồi vào bàn lúc muộn tâm trạng cũng không còn hào hứng."
            }
          ]
        },
        {
          category: "empathy",
          points: 15,
          q: "Nếu hôm nay có rất nhiều bài tập nhìn hơi ngán, mẹo 'Khởi động 2 Phút' khuyên con nghĩ thế nào?",
          options: [
            {
              text: "Nghĩ 'Mình chỉ cần mở đúng trang vở và làm thật tốt Câu 1 trước thôi!' — vượt qua 2 phút đầu mọi thứ sẽ nhẹ hơn hẳn.",
              best: true,
              feedback: "Một mẹo tâm lý cực kỳ hiệu quả! (+15 điểm Tập trung) Chia nhỏ bước khởi đầu giúp não hết cảm giác sợ hãi."
            },
            {
              text: "Ngồi nhìn cả chồng sách rồi thở dài xem bao giờ mới làm hết được.",
              best: false,
              feedback: "Chỉ nhìn tổng lượng bài mà chưa bắt đầu sẽ khiến bài tập trông lớn gấp 3 lần thực tế đấy!"
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ tối nay: Đúng giờ học đã thỏa thuận, con tự hô `5 - 4 - 3 - 2 - 1 — PHÓNG!` và ngồi vào bàn học trước khi Bố/Mẹ kịp nhắc nhé!"
    },

    {
      id: "ps_day25",
      week: 4,
      order: 25,
      topicKey: "ren-hoc-tieu-hoc-gon-gang-ngoai-ban-hoc-quy-tac-1-cham",
      minAge: 6,
      maxAge: 11,
      tags: ["ethics", "visual_short", "kindness"],
      dayLabel: "Tuần 4 • Ngày 25",
      pillar: "Gọn gàng & Ngăn nắp",
      pillarColor: "green",
      title: "Gọn gàng ngoài Bàn học: 'Quy tắc 1 Chạm' cho Phòng & Đồ chơi",
      durationWeekday: 10,
      durationWeekend: 15,
      hasOpenQuestion: false,
      image: "assets/images/lesson6_kindness_boundaries.jpg",
      imageCaption: "Không gian sống gọn gàng giúp tâm trí thanh thản, sáng suốt và thể hiện sự tôn trọng với mọi người trong gia đình!",
      hook: "Con có biết vì sao một người giữ giày dép ngay ngắn, chơi xong tự cất đồ chơi và gấp chăn buổi sáng lại thường học tập tập trung và ngăn nắp hơn không?",
      theory: [
        "Thói quen gọn gàng có tính 'lan tỏa': Khi con rèn tính ngăn nắp từ những việc nhỏ nhất ngoài bàn học, bộ não tự động trở nên kỷ luật và mạch lạc cả khi giải Toán hay viết văn!",
        "Quy tắc '1 Chạm' siêu dễ: Cởi giày → đặt thẳng lên kệ ngay 1 lần (không đá lung tung); Thay quần áo bẩn → cho thẳng vào giỏ giặt; Đọc xong truyện → cắm thẳng lại giá sách.",
        "Quy tắc 'Xong trò cũ mới mở trò mới': Chơi Lego xong cất gọn vào hộp rồi mới lấy cờ vua hoặc bút màu ra — căn phòng không bao giờ biến thành bãi chiến trường."
      ],
      girl6Note: "Tổ chức trò chơi 'Siêu nhân 60 giây': bật 1 bài nhạc vui và thi xem trước khi hết 1 phút con cất gọn được hết đồ chơi vào thùng chưa!",
      visualStory: "Mỗi lần đi học về, Nam hay vứt mũ một nơi, đá đôi giày hai chiếc hai hướng rồi quăng ba lô lên ghế sofa. Đến lúc tìm mũ đi chơi là cả nhà lại phải đi tìm hộ. Tuần này Nam tập 'Quy tắc 1 Chạm': vừa bước vào cửa là xếp giày thẳng hàng, treo mũ đúng móc và đặt cặp cạnh bàn học — chỉ mất đúng 15 giây mà Mẹ cười tít mắt khen Nam lớn hẳn lên!",
      quiz: [
        {
          category: "kindness",
          points: 15,
          q: "Khi con vừa đi học về đến cửa nhà, 'Quy tắc 1 Chạm' giúp con làm gì trong 15 giây?",
          options: [
            {
              text: "Xếp đôi giày ngay ngắn lên kệ, treo mũ/áo khoác đúng móc và đặt cặp sách về góc học tập ngay một lượt.",
              best: true,
              feedback: "Tuyệt vời luôn! (+15 điểm Ngăn nắp & Trách nhiệm) Làm gọn ngay trong 1 chạm vừa nhẹ việc cho Bố/Mẹ vừa giúp con không bao giờ tìm đồ vất vả."
            },
            {
              text: "Thả giày và cặp ngay giữa lối đi rồi chạy vào phòng, lát nữa ai đi qua dọn giúp.",
              best: false,
              feedback: "Để đồ giữa lối đi dễ làm người trong nhà vấp ngã và khiến căn nhà bừa bộn rất nhanh."
            }
          ]
        },
        {
          category: "curiosity",
          points: 15,
          q: "Con đang chơi xếp hình Lego nhưng bỗng muốn chuyển sang vẽ tranh. Cách làm nào giữ phòng luôn ngăn nắp?",
          options: [
            {
              text: "Thu gọn các mảnh Lego vào hộp trước (mất 1 phút) rồi mới lấy giấy và hộp bút màu ra vẽ.",
              best: true,
              feedback: "Thói quen quá chuẩn! (+15 điểm Tự giác) Dọn 1 hộp đồ chơi mất 1 phút, nhưng để trộn 3 trò chơi vào nhau sẽ mất cả nửa tiếng dọn đấy!"
            },
            {
              text: "Cứ để nguyên đống Lego giữa sàn rồi trải giấy vẽ ngay bên cạnh.",
              best: false,
              feedback: "Đồ chơi trộn lẫn nhau dễ làm mất mảnh ghép nhỏ và đau chân nếu ai đó vô tình dẫm phải."
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Thực hành 'Quy tắc 1 Chạm' cho 3 món đồ cá nhân của con hôm nay (giày dép, quần áo bẩn, đồ chơi/truyện)!"
    },

    {
      id: "ps_day26",
      week: 4,
      order: 26,
      topicKey: "ren-hoc-tieu-hoc-nhap-sua-loi-thong-minh-khong-sai-lan-2",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "empathy", "fact_opinion"],
      dayLabel: "Tuần 4 • Ngày 26",
      pillar: "Kỹ năng Dùng Nháp",
      pillarColor: "amber",
      title: "Nháp 'Bác sĩ Bắt bệnh': Sửa Câu Sai để Không Bao giờ Sai Lần 2",
      durationWeekday: 15,
      durationWeekend: 20,
      hasOpenQuestion: false,
      image: "assets/images/lesson3_curiosity_questions.jpg",
      imageCaption: "Mỗi câu làm sai giống một 'bản đồ kho báu' chỉ ra chính xác chỗ não cần nâng cấp — chỉ cần chữa lại 1 lần trên nháp là con giỏi lên ngay!",
      hook: "Khi nhận lại bài kiểm tra có 1 câu bị gạch sai, nhiều bạn vội gấp lại cất đi vì buồn hoặc xấu hổ. Nhưng nếu con dùng tờ nháp làm 'Bác sĩ Khám bệnh' cho câu sai đó trong 2 phút, điều kỳ diệu gì sẽ xảy ra?",
      theory: [
        "Sai 1 câu KHÔNG đáng sợ — điều đáng tiếc duy nhất là không biết VÌ SAO mình sai để rồi lần sau lại vấp đúng hòn đá cũ!",
        "3 'Căn bệnh' phổ biến khi làm sai bài (hãy tự khám trên nháp): (1) Bệnh ĐỌC LƯỚT (đọc sót từ khóa/đơn vị); (2) Bệnh NHÁP ẨU (quên số nhớ, đặt lệch cột, chép nhầm số); (3) Bệnh CHƯA HIỂU CÁCH LÀM.",
        "Đơn thuốc 'Chữa tận gốc' trên nháp: Tự tay giải lại câu bị sai từ đầu đến cuối trên giấy nháp mà KHÔNG nhìn đáp án — làm đúng trọn vẹn 1 lần là não nhớ suốt đời!"
      ],
      girl6Note: "Bố/Mẹ giúp bé Lớp 1–2 thấy rằng câu sai là 'bước đệm để giỏi hơn', cùng bé đóng vai bác sĩ tìm xem câu sai kia bị 'bệnh đọc nhanh' hay 'bệnh quên nhớ'.",
      visualStory: "Bài Toán tuần trước, Chi bị sai 1 câu tìm `x`. Thay vì buồn bã cất bài đi, Chi lấy vở nháp ra 'khám bệnh' và phát hiện mình bị 'bệnh nhầm dấu chuyển vế'. Chi tự che lời giải của cô, làm lại câu đó ra nháp rồi thử thay số ngược vào kiểm tra thấy đúng 100%. Từ hôm đó dạng bài tìm `x` trở thành sở trường của Chi luôn!",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Sau khi nghe thầy cô hoặc Bố/Mẹ giải thích lại một câu con vừa làm sai, cách dùng giấy nháp nào giúp con chắc chắn không sai lại lần nữa?",
          options: [
            {
              text: "Gấp lời giải lại rồi tự tay giải lại câu đó 1 lần trọn vẹn trên giấy nháp bằng sức của chính mình.",
              best: true,
              feedback: "Bí quyết của các học sinh giỏi nhất! (+15 điểm Dùng Nháp & Phản biện) Nghe hiểu mới là 50%, tự làm lại đúng trên nháp mới thật sự là kiến thức của con."
            },
            {
              text: "Chỉ nhìn qua đáp án đúng và gật đầu 'À hiểu rồi!' là đủ.",
              best: false,
              feedback: "Nhìn đáp án thấy dễ hiểu lắm, nhưng nếu không tự đặt bút làm lại 1 lần trên nháp thì vài ngày sau gặp lại vẫn dễ vấp y hệt cũ."
            }
          ]
        },
        {
          category: "empathy",
          points: 15,
          q: "Phân loại xem lỗi sai của mình thuộc nhóm 'Đọc lướt', 'Tính nhầm trên nháp' hay 'Chưa hiểu bài' có ích gì?",
          options: [
            {
              text: "Giúp con biết đúng cách sửa: nếu hay đọc lướt thì gạch chân từ khóa kỹ hơn; nếu hay tính nhầm thì đặt tính thẳng cột & thử ngược lại.",
              best: true,
              feedback: "Chuẩn Bác sĩ Bắt bệnh! (+15 điểm Tư duy) Biết đúng nguyên nhân sẽ sửa nhanh gấp nhiều lần."
            },
            {
              text: "Chỉ để tự trách mình cho nhớ lâu hơn thôi.",
              best: false,
              feedback: "Tìm nguyên nhân là để nâng cấp kỹ năng cho lần sau, không phải để tự trách bản thân đâu nhé!"
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ 2 phút: Mở vở tìm lại 1 câu con từng bị chấm sai gần đây nhất, tự làm lại thật đẹp trên nháp để 'chữa dứt bệnh' ngay hôm nay!"
    },

    {
      id: "ps_day27",
      week: 4,
      order: 27,
      topicKey: "ren-hoc-tieu-hoc-quy-trinh-tu-hoc-5-buoc-khong-can-nhac",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "ethics", "visual_short"],
      dayLabel: "Tuần 4 • Ngày 27",
      pillar: "Tích hợp 3 Kỹ năng Vàng",
      pillarColor: "green",
      title: "Buổi Tự học Siêu Mượt 5 Bước (Không cần Bố/Mẹ nhắc từng câu!)",
      durationWeekday: 15,
      durationWeekend: 20,
      hasOpenQuestion: false,
      image: "assets/images/lesson1_fact_opinion.jpg",
      imageCaption: "Ghép 3 kỹ năng Gọn gàng + Tập trung + Dùng Nháp thành chuỗi 5 bước tự động mỗi tối — con hoàn toàn làm chủ giờ học của mình!",
      hook: "Con có tưởng tượng được cảm giác oai phong thế nào khi một buổi tối Bố/Mẹ còn chưa kịp nhắc, mà con đã tự vào bàn, tự làm xong sạch bài tập, tự soát nháp rồi soạn cặp gọn gàng bước ra khoe không?",
      theory: [
        "Chuỗi 5 Bước Tự học Độc lập mỗi tối:",
        "Bước 1 — Khởi động & Dọn bàn (1 phút): Đếm `5-4-3-2-1 Phóng!`, dọn bàn đúng 3 món, viết Danh sách 3 Nhiệm vụ ra góc nháp.",
        "Bước 2 — Chặng Tập trung (10–20 phút/chặng): Đọc đề gạch chân từ khóa, làm việc cần suy nghĩ trước, dùng 'Bãi đỗ Suy nghĩ' nếu có chuyện xen ngang.",
        "Bước 3 — Dùng Nháp & Tự Soát bài: Chia ô nháp, đặt tính thẳng cột / vẽ sơ đồ / lập dàn ý Tiếng Việt, rồi thử tính ngược soát lỗi.",
        "Bước 4 — Nghỉ ngắn lành mạnh (3–5 phút): Vươn vai, uống nước (không chạm màn hình giữa giờ học).",
        "Bước 5 — Chốt sổ Ngăn nắp (3 phút): Cất bút vào hộp, bỏ phiếu vào bìa nút, soạn cặp theo Thời khóa biểu ngày mai!"
      ],
      girl6Note: "Bố/Mẹ có thể vẽ 5 bước này thành 5 biểu tượng nhỏ để bé Lớp 1–2 nhìn theo từng hình và tự tích hoàn thành như chơi trò vượt ải.",
      visualStory: "Tối thứ Năm, đúng 7 giờ 30, Minh tự hô đếm ngược ngồi vào bàn học. Bố đang rửa bát xong bước vào định nhắc con học thì ngỡ ngàng thấy bàn học chỉ có đúng 3 món, vở nháp chia ô thẳng hàng, và Minh đã tự tích xong 2/3 nhiệm vụ. Bố giơ ngón cái: 'Bố phục khả năng tự lập của con thật sự!'",
      quiz: [
        {
          category: "curiosity",
          points: 15,
          q: "Theo Chuỗi 5 Bước Tự học Độc lập, bước CUỐI CÙNG trước khi con rời khỏi bàn học đi chơi/đi ngủ là gì?",
          options: [
            {
              text: "Cất gọn bút thước, cho phiếu vào bìa nút, soạn cặp sách theo Thời khóa biểu ngày mai để mặt bàn sạch tinh tươm.",
              best: true,
              feedback: "Chốt sổ quá hoàn hảo! (+15 điểm Tự lập) Kết thúc gọn gàng giúp tối ngủ ngon và sáng mai đi học cực kỳ thảnh thơi."
            },
            {
              text: "Đóng vở lại để nguyên đống sách bút trên bàn rồi chạy ngay đi chơi.",
              best: false,
              feedback: "Để nguyên bừa bộn khiến sáng mai cuống cuồng soạn cặp và tối mai lại ngại ngồi vào chiếc bàn lộn xộn."
            }
          ]
        },
        {
          category: "kindness",
          points: 15,
          q: "Khi con tự làm chủ được cả 5 bước học tập mà không cần Bố/Mẹ ngồi cạnh nhắc từng câu, điều tuyệt vời nhất nhận được là gì?",
          options: [
            {
              text: "Con học xong nhanh hơn, có nhiều thời gian chơi hơn, ít bị nhắc nhở và cảm thấy cực kỳ tự tin, tự hào về bản thân!",
              best: true,
              feedback: "Một cảm nhận quá tuyệt vời! (+15 điểm Trưởng thành) Tự chủ là món quà lớn nhất con tự tặng cho chính mình."
            },
            {
              text: "Bố/Mẹ sẽ không bao giờ chơi hay trò chuyện với con nữa.",
              best: false,
              feedback: "Ngược lại cơ! Khi không phải mất thời gian giục con học, Bố/Mẹ và con sẽ có thêm thật nhiều thời gian vui vẻ bên nhau!"
            }
          ]
        }
      ],
      openQuestion: null,
      parentRubric: null,
      realLifeMission: "Nhiệm vụ lớn tối nay: Tự mình thực hiện trọn vẹn 'Buổi Tự học 5 Bước' từ đầu đến cuối không cần Bố/Mẹ nhắc, sau đó mời Bố/Mẹ tới nghiệm thu!"
    },

    {
      id: "ps_day28",
      week: 4,
      order: 28,
      topicKey: "ren-hoc-tieu-hoc-tot-nghiep-28-ngay-chien-binh-tieu-hoc",
      minAge: 6,
      maxAge: 11,
      tags: ["curiosity", "empathy", "ethics"],
      dayLabel: "Tuần 4 • Ngày 28 (Tổng kết 28 ngày)",
      pillar: "Tốt nghiệp Rèn Kỹ năng Học Tiểu học",
      pillarColor: "violet",
      title: "Tốt nghiệp 28 Ngày: Bộ Quy tắc 'Chiến binh Tiểu học Thông minh'!",
      durationWeekday: 15,
      durationWeekend: 25,
      hasOpenQuestion: true,
      image: "assets/images/lesson3_curiosity_questions.jpg",
      imageCaption: "Chúc mừng con đã hoàn thành xuất sắc 28 ngày 'Rèn kỹ năng học tiểu học'! Con đã sở hữu 3 siêu năng lực đi theo con suốt các năm học!",
      hook: "Chúc mừng con đã chạm vạch đích Ngày 28! Sau 4 tuần rèn luyện, nếu con được tự viết 3 'Bí kíp Vàng' để truyền lại cho một em nhỏ sắp vào lớp 1 về cách Tập trung, Dùng giấy nháp và Giữ gọn gàng, con sẽ chọn 3 bí kíp nào?",
      theory: [
        "Siêu năng lực 1 — TẬP TRUNG: Khóa 3 Kẻ trộm, Đếm ngược 5 giây khởi động, Học chặng ngắn 10–20 phút, Đọc dò dòng và dùng Bãi đỗ Suy nghĩ.",
        "Siêu năng lực 2 — DÙNG NHÁP KHOA HỌC: Coi nháp là 'Bộ não thứ 2', chia 4 ô đánh số, đặt tính thẳng hàng, vẽ sơ đồ Toán lời văn, lập dàn ý Tiếng Việt, sơ đồ nhánh Khoa học và luôn thử tính ngược soát lỗi!",
        "Siêu năng lực 3 — GỌN GÀNG NGĂN NẮP: Bàn học 3 món, hộp bút tinh gọn, chữa lỗi 1 nét thanh lịch, bìa nút đựng phiếu, soạn cặp 3 phút buổi tối và Quy tắc 1 Chạm ngoài bàn học."
      ],
      girl6Note: "Bố/Mẹ làm 1 buổi 'Lễ Tốt nghiệp 28 Ngày' mini tại nhà — ký tên cùng bé vào tờ giấy 3 Bí kíp Vàng và thưởng 1 đặc quyền gia đình bé thích!",
      visualStory: "Những kỹ năng học tập ở tiểu học giống như chiếc ba lô thần kỳ: không chỉ giúp con học nhẹ nhàng ở lớp 1 đến lớp 5, mà còn theo con suốt lên cấp 2, cấp 3 và cả khi trưởng thành. Hoàn thành 28 ngày hôm nay mới chỉ là lúc chiếc ba lô thần kỳ chính thức thuộc về con!",
      quiz: [
        {
          category: "curiosity",
          points: 20,
          q: "Theo con, bí quyết lớn nhất để 3 siêu năng lực (Tập trung · Dùng Nháp · Gọn gàng) trở thành thói quen theo con suốt nhiều năm học tới là gì?",
          options: [
            {
              text: "Duy trì lặp lại mỗi ngày một chút (dọn bàn 3 món, dùng nháp chia ô, soạn cặp buổi tối) — kể cả hôm nào lỡ quên thì hôm sau lại làm tiếp ngay!",
              best: true,
              feedback: "Tư duy nhà vô địch! (+20 điểm Tổng kết) Chúc mừng con đã tốt nghiệp xuất sắc khóa 28 ngày 'Rèn kỹ năng học tiểu học'!"
            },
            {
              text: "Học xong 28 ngày là đủ rồi, từ ngày mai không cần dùng nháp hay dọn bàn nữa.",
              best: false,
              feedback: "Thói quen tốt giống như cái cây — chăm tưới mỗi ngày chỉ 2–3 phút là nó sẽ lớn thành cây cổ thụ che mát cho con mãi mãi!"
            }
          ]
        }
      ],
      openQuestion: "Chúc mừng con hoàn thành trọn vẹn 28 ngày 'Rèn kỹ năng học tiểu học'! Hãy viết ra 3 Bí kíp con tâm đắc nhất (1 về Tập trung, 1 về Dùng nháp, 1 về Gọn gàng) và chia sẻ cảm nhận của con sau khóa học này nhé!",
      parentRubric: "Đánh giá 1–5 sao: Bố/Mẹ cùng con tổ chức buổi tổng kết nhỏ, ghi nhận những tiến bộ rõ rệt nhất của con và trao 1 phần thưởng tinh thần/trải nghiệm gia đình xứng đáng!",
      realLifeMission: "Nhiệm vụ Tốt nghiệp: Viết '3 Bí kíp Vàng của con' lên một tờ giấy đẹp, cả con và Bố/Mẹ cùng ký tên rồi dán ngay góc bàn học!"
    }
  ]
};
