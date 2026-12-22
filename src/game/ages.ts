// Giai đoạn tuổi — tách khỏi baby.ts (3D) để Three.js không lọt vào bundle chính khi 3D tắt cứng.
export const AGE_STAGES: [number, string, string][] = [
  [0, "Sơ sinh", "Quấn khăn trong nôi, ngủ là chính"],
  [1, "Nhũ nhi", "Ngồi vững, bò, bập bẹ tiếng đầu tiên"],
  [2, "Chập chững", "Tập đi, tập nói, khám phá mọi thứ"],
  [4, "Mẫu giáo", "Chạy nhảy, bạn đầu đời, nghìn câu hỏi"],
  [6, "Tiểu học", "Cặp sách, chữ cái và sân trường"],
  [12, "Thiếu niên", "Dậy thì, bạn bè, bản sắc riêng"],
  [18, "Trưởng thành", "Học, nghề, tình yêu và tự lập"],
  [40, "Trung niên", "Sự nghiệp chín, gia đình, sức khỏe bắt đầu lên tiếng"],
  [60, "Cao tuổi", "Tóc bạc thưa, kính lão, cardigan, cháu chắt"],
  [80, "Tuổi thọ cao", "Dáng cong, bước chậm, một đời dài trong một gương mặt"],
];
export const ageStage = (age: number) => [...AGE_STAGES].reverse().find(s => age >= s[0]) ?? AGE_STAGES[0]!;
