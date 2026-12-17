import { describe, expect, it } from "vitest";
import { htmlToText, parkContent, parseParkDetail, sharesWord, toParkPost } from "@/lib/park-news";

const row = { B_IDX: 3895, B_TITLE: "[문화비축기지] 2026 세계 명상의 날(12.19.)", B_DATE: "2026-12-15", C_CODE: "행사", C_PARK_CODE: "문화비축기지", C_START_DATE: "2026-12-19", C_END_DATE: "2026-12-19" };
const today = "2026-12-18";

describe("공원 새소식 글 고르기", () => {
  it("행사와 이용 공지를 나눈다", () => {
    expect(toParkPost(row, today)).toMatchObject({ id: "3895", title: "2026 세계 명상의 날", kind: "event" });
    expect(toParkPost({ ...row, B_TITLE: "행사로 인한 문화비축기지 이용 안내(9.26~10.6)" }, today)).toMatchObject({ title: "행사로 인한 문화비축기지 이용 안내(9.26~10.6)", kind: "notice" });
    expect(toParkPost({ ...row, B_TITLE: "문화비축기지 주차장 미운영(9.11~9.22)" }, today)?.kind).toBe("notice");
    expect(toParkPost({ ...row, C_CODE: "기타", B_TITLE: "카페 안내" }, today)?.kind).toBe("notice");
  });
  it("다른 공원, 오래된 글, 끝난 행사, 값이 이상한 글은 건너뛴다", () => {
    expect(toParkPost({ ...row, C_PARK_CODE: "서울숲" }, today)).toBeNull();
    expect(toParkPost({ ...row, B_DATE: "2026-01-01" }, today)).toBeNull();
    expect(toParkPost({ ...row, C_START_DATE: "2026-12-16", C_END_DATE: "2026-12-17" }, today)).toBeNull();
    expect(toParkPost({ ...row, B_IDX: "x" }, today)).toBeNull();
    expect(toParkPost({}, today)).toBeNull();
  });
});

describe("공원 새소식 본문", () => {
  const page = (type: number | null, body: string) =>
    `<div class="cont">${body}<!-- 공공누리 유형 추가 -->${type ? `<a href='https://www.kogl.or.kr/info/licenseType${type}.do'>` : ""}</div>`;
  const notice = toParkPost({ ...row, B_TITLE: "주차장 미운영" }, today)!;

  it("HTML을 읽기 좋은 글자로 바꾸고 개인 휴대전화는 뺀다", () => {
    expect(htmlToText('<style>p{}</style><p><b>1. 주차장&nbsp; 통제</b></p><p>담당자: 010-1234-5678</p><table><tr><th>기간</th><td>12.1.<br>~2.28.</td></tr></table><a href="http://a.kr/1">신청</a> &lt;script&gt;')).toBe(
      "1. 주차장 통제\n기간: 12.1.\n~2.28.\n\n신청 http://a.kr/1 <script>",
    );
  });
  it("변경금지 유형과 표시 없는 글은 본문을 옮기지 않는다", () => {
    const text = "주차장을 운영하지 않습니다.";
    for (const type of [1, 2]) expect(parkContent(notice, parseParkDetail(page(type, text))!)).toBe(`${text}\n\n출처: 서울의 공원 새소식 (공공누리 제${type}유형)\nhttps://parks.seoul.go.kr/story/news/detailView.do?bIdx=3895`);
    for (const type of [3, 4, null]) {
      const c = parkContent(notice, parseParkDetail(page(type, text))!);
      expect(c).not.toContain(text);
      expect(c).toContain("기간: 2026.12.19");
      expect(c).toContain("bIdx=3895");
    }
  });
  it("화면 모양이 바뀌면 null", () => expect(parseParkDetail("<html></html>")).toBeNull());
  it("이름이 조금 다른 같은 행사를 알아본다", () => {
    expect(sharesWord("넷플릭스 10주년 기념 넷플잔치", "넷플릭스 코리아 10주년 넷플잔치")).toBe(true);
    expect(sharesWord("문화비축기지 겨울 페스티벌", "문화비축기지 여름 페스티벌")).toBe(false);
  });
});
