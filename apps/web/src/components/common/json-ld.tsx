/** 검색엔진용 구조화 데이터. "<"를 바꿔 내용이 스크립트를 닫지 못하게 한다. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
