// 포트폴리오 방문자용 "관리자 체험" (FN-099). 체험 계정은 관리자 화면을 볼 수만 있고 저장은 막는다.

/** 체험 계정 이메일. 실제로 메일이 가지 않는 주소 */
export const DEMO_EMAIL = "demo@culturetank.local";
export const DEMO_MESSAGE = "체험 모드라 실제로는 저장되지 않아요";

export function isDemoEmail(email: string | null | undefined) {
  return email === DEMO_EMAIL;
}

/** 이름을 첫 글자만 남기고 가린다: 박서영 → 박**, seo → s** */
export function maskName(name: string) {
  const [first = "회"] = Array.from(name.trim());
  return `${first}**`;
}

/** 글 속의 이메일·전화번호를 가린다 */
export function maskText(text: string) {
  return text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "***@***")
    .replace(/(\+?\d{2,3})[-.\s]?\d{3,4}[-.\s]?\d{4}/g, (m, head: string) => `${head}-****-****`);
}
