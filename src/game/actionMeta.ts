// Metadata thời lượng/năng lượng/cooldown RIÊNG TỪNG NÚT — nguồn sự thật
// duy nhất cho "việc này tốn bao lâu trong đời thật". Mọi nút hành động
// đi qua update() đều khai `act`; update() tra bảng này để chen việc vào
// giờ rảnh (hours), nén thành ngày/tuần routine (days), trừ năng lượng
// theo độ nặng (energy = hệ số), chặn lặp phi thực tế (cd = số ngày game
// phải chờ, kèm lý do đời thật) và gắn loại giao dịch cho sổ cái (cat).
// Không còn mặc định 1,5 giờ / 7 ngày cho mọi nút nữa.
export interface ActionMeta {
  label: string;
  npcCooldown?: number;
  relationshipActivity?: boolean; // Advance the clock without resetting daily energy or settling payroll.
  hours?: number;   // việc trong ngày: chen vào giờ rảnh thật
  days?: number;    // việc nén nhiều ngày (gồm ngủ/làm/học routine)
  energy?: number;  // hệ số năng lượng: 0.4 nhẹ … 2.2 vắt sức
  cd?: number;      // cooldown ngày game sau khi làm xong
  why?: string;     // lý do đời thật của cooldown, hiện cho người chơi
  cat?: string;     // loại giao dịch trong sổ cái
}
const M = (label: string, m: Omit<ActionMeta, "label">): ActionMeta => ({ label, ...m });

// NPC cooldowns start on the invitation day and belong to one contact.
const relationship = (label: string, days: number, npcCooldown = 0): ActionMeta =>
  M(label, { relationshipActivity: true, days, npcCooldown, cat: "quan hệ" });

export const ACTIONS: Record<string, ActionMeta> = {
  // ── Tiền / ngân hàng / đầu tư ──
  "stock-trade": M("Giao dịch chứng khoán", { hours: 0.5, energy: 0.6, cat: "đầu tư" }),
  "bank-open": M("Mở tài khoản ngân hàng", { hours: 2, energy: 0.7, cat: "ngân hàng" }),
  "bank-loan": M("Thẩm định vay", { hours: 3, energy: 0.9, cd: 30, why: "ngân hàng không thẩm định lại hồ sơ vay trong vòng một tháng", cat: "ngân hàng" }),
  "bank-action": M("Giao dịch ngân hàng", { hours: 1, energy: 0.5, cat: "ngân hàng" }),
  "insurance-buy": M("Ký bảo hiểm", { hours: 2.5, energy: 0.7, cat: "bảo hiểm" }),
  "insurance-claim": M("Yêu cầu bồi thường", { hours: 3, energy: 0.9, cd: 45, why: "hồ sơ bồi thường cần giám định, không nộp chồng lên nhau được", cat: "bảo hiểm" }),
  lottery: M("Mua vé xổ số", { hours: 0.5, energy: 0.3, cd: 1, why: "kỳ xổ số hôm nay đã mua rồi — mai có kỳ mới", cat: "may rủi" }),
  casino: M("Một buổi casino", { hours: 4, energy: 1.3, cat: "may rủi" }),
  "gambling-lock": M("Tự khóa cá cược", { hours: 0.5, energy: 0.3 }),
  // ── Bất động sản / nhà ở ──
  "estate-buy": M("Mua bất động sản", { days: 21, energy: 1.2, cat: "bất động sản" }),
  "estate-rent-out": M("Đăng tin cho thuê", { days: 10, energy: 0.8, cd: 14, why: "tin cho thuê cần thời gian để khách xem nhà", cat: "bất động sản" }),
  "estate-renovate": M("Sửa nâng cấp nhà cho thuê", { days: 30, energy: 1.1, cat: "bất động sản" }),
  "estate-sell": M("Bán bất động sản", { days: 45, energy: 1.1, cat: "bất động sản" }),
  "rent-collect": M("Thu tiền thuê", { hours: 1.5, energy: 0.5, cat: "bất động sản" }),
  "home-move": M("Chuyển nhà", { days: 14, energy: 1.8, cat: "nhà ở" }),
  "home-repair": M("Sửa chữa nhà", { days: 10, energy: 1.2, cd: 60, why: "nhà vừa sửa xong, chưa có gì hỏng thêm để sửa", cat: "nhà ở" }),
  "home-decor": M("Nâng cấp nội thất", { days: 21, energy: 1.0, cd: 90, why: "nội thất mới thay, đổi nữa chỉ là đốt tiền", cat: "nhà ở" }),
  "home-sell": M("Bán nhà đang ở", { days: 45, energy: 1.4, cat: "nhà ở" }),
  "home-rent-part": M("Cho thuê một phần nhà nửa năm", { days: 7, energy: 0.8, cd: 180, why: "hợp đồng thuê nửa năm đang chạy — hết kỳ mới ký lại được", cat: "nhà ở" }),
  "apartment-layout": M("Bố cục căn hộ", { hours: 0, energy: 0, cat: "nhà ở" }),
  "home-activity": M("Sinh hoạt ở nhà", { hours: 2, energy: 0.7 }),
  // ── Mua sắm / tài sản ──
  "shop-buy": M("Mua sắm", { hours: 2, energy: 0.7, cat: "mua sắm" }),
  "shop-cart": M("Thanh toán giỏ hàng", { hours: 1, energy: 0.4, cat: "mua sắm" }),
  "item-buy": M("Mua xe/thiết bị, nhận bàn giao", { hours: 4, energy: 0.9, cat: "tài sản" }),
  "item-use": M("Dùng đồ của mình", { hours: 2, energy: 0.8 }),
  "item-maintain": M("Bảo dưỡng", { hours: 4, energy: 0.7, cd: 60, why: "vừa bảo dưỡng xong — gara hẹn kỳ sau sau vài nghìn km", cat: "tài sản" }),
  "item-upgrade": M("Nâng cấp xe/thiết bị", { days: 5, energy: 0.8, cat: "tài sản" }),
  "item-sell": M("Bán lại đồ", { days: 4, energy: 0.7, cat: "tài sản" }),
  "item-gift": M("Tặng quà", { hours: 2, energy: 0.6 }),
  "item-pawn": M("Cầm cố", { hours: 2, energy: 0.8, cat: "tài sản" }),
  "item-rent": M("Cho thuê/cho mượn đồ", { hours: 2, energy: 0.6, cd: 30, why: "đồ đang ở chỗ người thuê, một tháng nữa mới về", cat: "tài sản" }),
  outfit: M("Chuẩn bị trang phục theo bối cảnh", { hours: 1.5, energy: 0.6, cat: "mua sắm" }),
  // ── Nghề nghiệp ──
  "job-apply": M("Ứng tuyển + phỏng vấn", { days: 12, energy: 1.3, cat: "nghề" }),
  "job-hire": M("Nhận việc, onboarding", { days: 14, energy: 1.2, cat: "nghề" }),
  "job-task": M("Nhiệm vụ nghề", { days: 18, energy: 1.3, cat: "nghề" }),
  "job-training": M("Khóa training", { days: 28, energy: 1.2, cat: "nghề" }),
  "job-raise": M("Đàm phán lương/thưởng", { hours: 2, energy: 1.0, cat: "nghề" }),
  "job-quit": M("Nghỉ việc, bàn giao", { days: 21, energy: 1.0, cat: "nghề" }),
  "job-gig": M("Ca kiếm tiền nhanh", { hours: 5, energy: 1.6, cat: "thu nhập" }),
  "job-cert": M("Học & thi chứng chỉ", { days: 60, energy: 1.3, cat: "nghề" }),
  "job-talk": M("Trao đổi với đồng nghiệp/sếp", { hours: 1.5, energy: 0.7 }),
  "job-review": M("Đánh giá KPI quý", { hours: 3, energy: 1.1, cd: 80, why: "KPI xét theo quý — quý sau mới có đợt đánh giá mới", cat: "nghề" }),
  "job-project": M("Dự án lớn của đội", { days: 45, energy: 1.6, cat: "nghề" }),
  "job-colleague": M("Việc cùng đồng nghiệp", { days: 7, energy: 1.0 }),
  "work-scene": M("Một ngày làm việc có chuyện", { hours: 3, energy: 1.1 }),
  "office-desk": M("Xử lý việc khó ở văn phòng", { days: 10, energy: 1.3, cat: "nghề" }),
  "remote-gig": M("Dự án remote nước ngoài", { days: 30, energy: 1.4, cd: 60, why: "khách remote tốt không rơi xuống mỗi tuần", cat: "thu nhập" }),
  // ── Học / kỹ năng / thể thao ──
  "skill-course": M("Khóa kỹ năng", { days: 35, energy: 1.2, cat: "học" }),
  "skill-practice": M("Tự luyện kỹ năng", { days: 14, energy: 1.0, cat: "học" }),
  "skill-teach": M("Dạy kèm / nhận việc bằng kỹ năng", { days: 10, energy: 1.1, cd: 21, why: "học viên/khách theo đợt — ba tuần nữa mới có lớp hoặc dự án mới", cat: "thu nhập" }),
  "school-enroll": M("Một kỳ học", { days: 75, energy: 1.2, cat: "học" }),
  "school-people": M("Gặp người ở trường", { hours: 2.5, energy: 0.8 }),
  "sport-train": M("Đợt tập luyện thể thao", { days: 21, energy: 1.8 }),
  "sport-compete": M("Thi đấu", { days: 3, energy: 2.0, cd: 21, why: "giải đấu có lịch riêng, không phải muốn thi là thi", cat: "thể thao" }),
  "gym-session": M("Buổi tập gym", { hours: 2, energy: 1.9 }),
  quiz: M("Quiz kiến thức", { hours: 1, energy: 0.6, cd: 7, why: "chương trình quiz phát sóng mỗi tuần một kỳ" }),
  fishing: M("Buổi câu cá", { hours: 5, energy: 0.7 }),
  penalty: M("Đá bóng với bạn bè", { hours: 2.5, energy: 1.7 }),
  "football-trial": M("Tuyển chọn học viện bóng đá", { days: 7, energy: 2.0, cd: 180, why: "học viện tuyển mỗi năm một hai đợt" }),
  "football-train": M("Đợt tập bóng đá", { days: 21, energy: 2.0 }),
  "football-match": M("Trận đấu", { days: 4, energy: 2.2, cd: 6, why: "lịch thi đấu cách nhau ít nhất một tuần" }),
  "football-career": M("Bước ngoặt bóng đá", { days: 14, energy: 1.5, cat: "thể thao" }),
  // ── Sức khỏe ──
  "medical-check": M("Khám tổng quát", { hours: 4, energy: 0.8, cd: 150, why: "khám tổng quát nửa năm một lần là đủ, bác sĩ nói vậy", cat: "y tế" }),
  "medical-treat": M("Đợt điều trị", { days: 21, energy: 1.2, cat: "y tế" }),
  therapy: M("Buổi trị liệu tâm lý", { hours: 2, energy: 0.9, cd: 6, why: "trị liệu đi theo lịch hẹn hàng tuần", cat: "y tế" }),
  "pregnancy-check": M("Khám thai", { hours: 3, energy: 0.8, cd: 21, why: "lịch khám thai cách nhau vài tuần theo chỉ định", cat: "y tế" }),
  birth: M("Sinh con ở viện", { days: 6, energy: 2.2, cat: "y tế" }),
  // ── Quan hệ / gia đình ──
  meet: M("Gặp gỡ người mới", { hours: 2.5, energy: 0.9 }),
  chat: M("Nhắn tin qua lại", { hours: 0.5, energy: 0.3 }),
  "rel-promise": M("Đặt lời hứa", { hours: 1.5, energy: 1 }),
  "rel-promise-keep": M("Giữ lời hứa", { hours: 1.5, energy: 1 }),
  "rel-chat": relationship("Nhắn tin", 2),
  "rel-coffee": relationship("Hẹn cà phê", 2, 1),
  "rel-date": relationship("Hẹn hò", 2, 2),
  "rel-gift": relationship("Tặng quà", 2, 7),
  "rel-trip": relationship("Du lịch hai người", 6, 14),
  "rel-sex": relationship("Thân mật", 1, 1),
  "rel-official": relationship("Tỏ tình", 2, 14),
  "rel-live": relationship("Đề nghị sống chung", 2, 14),
  "rel-propose": relationship("Cầu hôn", 2, 30),
  "rel-baby": relationship("Nhận con nuôi", 2),
  "rel-giftItem": relationship("Tặng vật phẩm", 2, 7),
  "rel-money": relationship("Hỗ trợ tài chính", 2, 14),
  "rel-intro": relationship("Giới thiệu gia đình", 2, 30),
  "rel-reconcile": relationship("Làm hòa", 2, 3),
  "rel-safeSex": relationship("Thân mật an toàn", 2, 1),
  "rel-pillSex": relationship("Thân mật có tránh thai", 2),
  "rel-riskSex": relationship("Thân mật không bảo vệ", 2, 7),
  "rel-babyPlan": relationship("Kế hoạch sinh con", 28, 30),
  "rel-open": relationship("Quan hệ mở", 2, 30),
  "rel-breakup": relationship("Kết thúc quan hệ", 2),
  "rel-define": M("Thống nhất mối quan hệ", { hours: 2, energy: 0.8 }),
  block: M("Đặt ranh giới", { hours: 0.5, energy: 0.4 }),
  intimacy: M("Thời gian thân mật", { hours: 3, energy: 1.2 }),
  "wedding-step": M("Một bước chuẩn bị hôn lễ", { days: 10, energy: 1.2, cat: "gia đình" }),
  "wedding-day": M("Ngày cưới", { days: 3, energy: 2.0, cat: "gia đình" }),
  "wedding-night": M("Đêm động phòng", { hours: 4, energy: 1.2 }),
  "child-care": M("Lo cho con", { hours: 4, energy: 1.1, cat: "gia đình" }),
  "family-interact": M("Thời gian với người nhà", { hours: 3, energy: 0.7 }),
  ceremony: M("Tổ chức lễ", { days: 12, energy: 1.6, cat: "gia đình" }),
  // ── Giấy tờ / thủ tục ──
  "doc-birth": M("Đăng ký khai sinh", { hours: 3, energy: 0.7, cat: "giấy tờ" }),
  "doc-id": M("Làm CCCD/ID", { hours: 4, energy: 0.8, cat: "giấy tờ" }),
  "doc-passport": M("Nộp hồ sơ passport", { hours: 4, energy: 0.9, cat: "giấy tờ" }),
  "doc-passport-pickup": M("Nhận passport", { hours: 1.5, energy: 0.5, cat: "giấy tờ" }),
  "doc-license": M("Học và thi bằng lái", { days: 45, energy: 1.2, cat: "giấy tờ" }),
  "doc-visa": M("Hồ sơ + phỏng vấn visa", { days: 18, energy: 1.3, cd: 14, why: "lãnh sự không nhận hồ sơ mới ngay sau lần nộp trước", cat: "giấy tờ" }),
  "doc-insurance": M("Mua bảo hiểm y tế/du lịch", { hours: 1.5, energy: 0.5, cat: "bảo hiểm" }),
  // ── Du lịch ──
  "ticket-buy": M("Đặt vé", { hours: 1, energy: 0.4, cat: "du lịch" }),
  "ticket-checkin": M("Check-in online", { hours: 0.5, energy: 0.3 }),
  "ticket-cancel": M("Hủy vé", { hours: 0.5, energy: 0.4, cat: "du lịch" }),
  trip: M("Chuyến du lịch", { days: 8, energy: 1.3, cat: "du lịch" }),
  relocate: M("Chuyển đến sống / du học", { days: 30, energy: 1.8, cat: "du lịch" }),
  cruise: M("Chuyến tàu biển", { days: 5, energy: 1.1, cat: "du lịch" }),
  // ── Mặt tối / tù ──
  "crime-job": M("Việc phi pháp", { days: 9, energy: 1.5, cat: "mặt tối" }),
  "crime-court": M("Ra tòa", { days: 25, energy: 1.8, cat: "mặt tối" }),
  "crime-quit": M("Rời nhóm, làm lại", { days: 20, energy: 1.3 }),
  "prison-activity": M("Sinh hoạt cải tạo", { days: 30, energy: 1.2 }),
  "prison-review": M("Xét giảm án", { days: 10, energy: 1.2, cd: 150, why: "hội đồng xét giảm án họp theo đợt, không theo yêu cầu" }),
  "prison-visit": M("Ngày thăm gặp", { hours: 4, energy: 0.8, cd: 25, why: "quy định thăm gặp mỗi tháng một lần" }),
  // ── Mạng xã hội / điện thoại / nơi chốn ──
  post: M("Đăng bài", { hours: 1.5, energy: 0.6, cd: 1, why: "đăng dồn dập trong một ngày chỉ làm thuật toán bóp tương tác", cat: "mạng xã hội" }),
  swipe: M("Quẹt app hẹn hò", { hours: 0.5, energy: 0.3 }),
  "place-action": M("Hoạt động ở địa điểm", { hours: 3, energy: 1.0 }),
  "scene-action": M("Hoạt động trong cảnh", { days: 7, energy: 1.0 }),
  "goal-claim": M("Nhận mốc đời", { hours: 0.5, energy: 0.3 }),
  "week-quest-accept": M("Nhận nhiệm vụ tuần", { hours: 0.25, energy: 0.2 }),
  "week-quest-claim": M("Nhận thưởng nhiệm vụ tuần", { hours: 0.25, energy: 0.2 }),
  "quest-claim": M("Hoàn thành mục tiêu năm", { hours: 0.5, energy: 0.3 }),
  "opening-choice": M("Ngày đầu tiên", { hours: 3, energy: 0.8 }),
  "pastime": M("Theo đuổi sở thích", { days: 1, energy: 0.8, cat: "sở thích" }),
  "restore-payroll": M("Đối chiếu phiếu lương", { hours: 0, energy: 0 }),
  "share-photo": M("Giữ kỷ niệm", { hours: 0, energy: 0 }),
  "challenge": M("Chọn thử thách", { hours: 0, energy: 0 }),
  "venture-invest": M("Góp vốn cùng bạn", { days: 2, energy: 1, cat: "đầu tư" }),
  "venture-redeem": M("Quyết toán vốn", { days: 1, energy: 0.5, cat: "đầu tư" }),
  "business-open": M("Mở cơ sở", { days: 7, energy: 1, cat: "kinh doanh" }),
  "business-price": M("Đổi giá bán", { days: 1, energy: 1, cat: "kinh doanh" }),
  "business-marketing": M("Tiếp thị", { days: 1, energy: 1, cat: "kinh doanh" }),
  "business-manager": M("Thay đổi quản lý", { days: 3, energy: 1, cat: "kinh doanh" }),
  "business-hire": M("Tuyển nhân viên", { days: 3, energy: 1, cat: "kinh doanh" }),
  "business-dismiss": M("Cho nhân viên nghỉ", { days: 1, energy: 1, cat: "kinh doanh" }),
  "business-fund": M("Gọi vốn", { days: 7, energy: 1, cat: "kinh doanh" }),
  "business-expand": M("Mở chi nhánh", { days: 14, energy: 1, cat: "kinh doanh" }),
  "business-deposit": M("Bổ sung vốn", { days: 1, energy: 1, cat: "kinh doanh" }),
  "business-withdraw": M("Rút lợi nhuận", { days: 1, energy: 1, cat: "kinh doanh" }),
  "business-sell": M("Bán doanh nghiệp", { days: 7, energy: 1, cat: "kinh doanh" }),
  "weekly-plan": M("Lịch sinh hoạt", { hours: 0, energy: 0 }),
  preference: M("Cập nhật lựa chọn cá nhân", { hours: 0.5, energy: 0.2 }),
  "day-plan-task": M("Một việc trong kế hoạch hôm nay", { hours: 1, energy: 0.6 }),
  "rel-repair": M("Nói chuyện hòa giải", { hours: 1.5, energy: 0.8 }),
  "itinerary-save": M("Lưu lịch trình nhiều chặng", { hours: 0.5, energy: 0.3 }),
};

/** Nhãn thời lượng hiện cho người chơi: "≈2,5 giờ" / "≈3 tuần routine". */
export function durationLabel(m: ActionMeta, daysOverride?: number): string {
  const d = daysOverride ?? m.days;
  if (d) return d >= 14 ? `≈${Math.round(d / 7)} tuần` : `≈${d} ngày`;
  const h = m.hours ?? 1.5;
  return `≈${String(h).replace(".", ",")} giờ`;
}
/** Còn phải chờ bao lâu (ngày game) trước khi làm lại; 0 = làm được. */
export const cooldownLeft = (cd: Record<string, number> | undefined, act: string, today: number) =>
  Math.max(0, (cd?.[act] ?? 0) - today);

/** Hành động lớn ở màn chính: số ngày routine nén — một nguồn cho cả
    đồng hồ lẫn nhãn "⏱ ≈8 tuần" trên nút, không bao giờ lệch nhau. */
export const MAIN_ACTION_DAYS: Record<string, number> = {
  study: 60, gym: 28, ai: 35, hustle: 21, travel: 10, content: 21, invest: 30,
  beauty: 7, doctor: 3, rest: 7, bar: 2, club: 14, dating: 3, event: 3, family: 7,
};
