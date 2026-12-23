import type { Career } from "./content";

const themes: Record<string, [string, string]> = {
  "Công nghệ": ["Kiến trúc hệ thống", "một dịch vụ chậm vào giờ cao điểm"],
  "Sáng tạo": ["Chỉ đạo sáng tạo", "một chiến dịch chưa chạm đúng khán giả"],
  "Thương mại": ["Phát triển thị trường", "một nhóm khách hàng ít quay lại"],
  "Tự do": ["Tư vấn độc lập", "một hợp đồng liên tục thay đổi yêu cầu"],
  "Gig work": ["Điều phối dịch vụ", "một tuyến phục vụ thường bị trễ"],
  "Kỹ thuật": ["Kiểm định kỹ thuật", "một thiết bị thường xuyên phải bảo trì"],
  "Y tế": ["Nghiên cứu lâm sàng", "thời gian chờ khám kéo dài"],
  "Tài chính": ["Quản trị rủi ro", "một khoản chi vượt dự toán"],
  "Khởi nghiệp": ["Phát triển sản phẩm", "một sản phẩm có nhiều người dùng bỏ cuộc"],
  "Giáo dục": ["Thiết kế chương trình", "một lớp có kết quả học tập chênh lệch"],
  "Chuyên nghiệp": ["Tư vấn chuyên sâu", "một hồ sơ có nhiều yêu cầu trái chiều"],
  "Nhà nước": ["Cải cách dịch vụ công", "một thủ tục cần quá nhiều lần đi lại"],
  "Thể thao": ["Phân tích thành tích", "phong độ đi xuống ở cuối mùa"],
  "Nghệ thuật": ["Sáng tác độc lập", "một tác phẩm còn thiếu điểm nhấn"],
  "Dịch vụ": ["Trải nghiệm khách hàng", "một ca làm nhận nhiều phản hồi chưa tốt"],
  "Nông nghiệp": ["Cải tiến sản xuất", "một vụ mùa có năng suất không đồng đều"],
};

export type TrackId = "expert" | "lead" | "mentor" | "clinic";
export type Track = {
  id: TrackId;
  title: string;
  contact: string;
  stages: [string, string, string][];
};

export function tracksFor(job: Career): Track[] {
  const [specialty, problem] = themes[job.field] ?? ["Chuyên môn sâu", "một dự án bị chậm tiến độ"];
  const tracks: Track[] = [
    {
      id: "expert", title: specialty, contact: "Cố vấn chuyên môn",
      stages: [
        ["Tìm nguyên nhân", `Bạn phụ trách phân tích ${problem}. Chọn cách đo và kiểm tra lại dữ liệu ban đầu.`, "Điều gì khiến bạn tin đây là nguyên nhân chính?"],
        ["Thử phương án mới", "Thử thay đổi trên quy mô nhỏ. So sánh với số liệu ban đầu và ghi lại điểm bất lợi.", "Nếu kết quả đi ngược dự đoán, bạn sẽ báo cáo thế nào?"],
        ["Bảo vệ kết quả", "Trình bày kết quả, giới hạn và đề xuất trước hội đồng chuyên môn.", "Tôi muốn nghe cả những điều nhóm chưa giải thích được."],
      ],
    },
    {
      id: "lead", title: job.id === "doctor" ? "Quản lý khoa" : "Quản lý đội nhóm", contact: "Đồng nghiệp",
      stages: [
        ["Gỡ vướng cho nhóm", `Cả nhóm đang xử lý ${problem}. Gặp từng người và thống nhất trách nhiệm.`, "Chúng ta có thể chia lại phần việc trước khi có người kiệt sức không?"],
        ["Giữ nhịp dự án", "Một người xin nghỉ đột xuất. Điều chỉnh lịch và thương lượng lại hạn bàn giao.", "Khách hàng cần biết hôm nay mình có thể hứa điều gì."],
        ["Bàn giao quyền quyết định", "Huấn luyện người kế nhiệm, để họ tự xử lý một ca khó rồi cùng rút kinh nghiệm.", "Nếu tuần tới bạn vắng mặt, ai có thể điều phối thay?"],
      ],
    },
    {
      id: "mentor", title: job.id === "doctor" ? "Giảng dạy y khoa" : "Đào tạo và cố vấn", contact: "Học viên",
      stages: [
        ["Soạn bài thực hành", `Biến kinh nghiệm xử lý ${problem} thành một bài tập dành cho người mới.`, "Em có thể tự kiểm tra mình làm đúng bằng cách nào?"],
        ["Hướng dẫn buổi đầu", "Quan sát người học làm thử. Dành thời gian cho những chỗ họ ngại hỏi.", "Em muốn tự thử lại trước khi xem lời giải."],
        ["Đánh giá khóa học", "Đưa ra tình huống mới và sửa giáo trình dựa trên kết quả thực hành.", "Phần nào của bài học em có thể áp dụng ngay ngày mai?"],
      ],
    },
  ];
  if (job.id === "doctor") tracks.push({
    id: "clinic", title: "Quản trị phòng khám", contact: "Điều phối viên",
    stages: [
      ["Khảo sát nhu cầu", "Phỏng vấn người dân về thời gian đi lại và khung giờ khám phù hợp.", "Ai đang khó tiếp cận dịch vụ nhất?"],
      ["Lập kế hoạch vận hành", "Cân đối nhân sự, chi phí và số lượt hẹn cho một phòng khám thử nghiệm.", "Nếu lịch kín cả tuần thì chúng ta tiếp nhận người mới ra sao?"],
      ["Chạy thử phòng khám", "Tổ chức một ngày chạy thử, đo thời gian chờ và rà soát cách tiếp nhận phản hồi.", "Có thể rút ngắn thời gian chờ ở khâu nào?"],
    ],
  });
  return tracks;
}
