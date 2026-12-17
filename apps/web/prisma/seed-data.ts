// 시험용 문의 (테스트 회원이 남긴 것으로 넣는다). 행사·공지·FAQ는 real-data.ts
type InquiryStatus = "received" | "answered";

export const inquiries = [
  { id: 3, category: "대관", title: "T1 파빌리온 평일 대관 가능 여부", content: "3월 중 평일 오후에 T1에서 소규모 워크숍(20명)을 열고 싶습니다. 가능한 날짜와 신청 방법을 알고 싶어요.", date: "2026-12-13", status: "received" as InquiryStatus, author: "박서영", files: [{ name: "워크숍_기획안.pdf", size: "420KB" }] },
  { id: 2, category: "시설 이용", title: "유모차 대여 시간 문의", content: "주말에도 유모차를 빌릴 수 있나요? 몇 시까지 반납해야 하나요?", date: "2026-12-02", status: "answered" as InquiryStatus, author: "박서영", answer: "주말에도 안내동에서 10:00~17:00에 빌릴 수 있고, 17:30까지 반납해 주시면 됩니다.", answerDate: "2026-12-03" },
  { id: 1, category: "행사", title: "영화제 우천 시 진행 여부", content: "비가 오면 영화제가 취소되나요?", date: "2026-11-20", status: "answered" as InquiryStatus, author: "김민지", answer: "눈·비가 오면 T2 실내공연장으로 장소를 옮겨 진행합니다.", answerDate: "2026-11-21" },
];
