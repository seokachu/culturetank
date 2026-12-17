// 글 안의 http(s) 주소만 링크로 바꾼다. 나머지는 글자 그대로 보여준다
export function LinkedText({ text }: { text: string }) {
  return text.split(/(https?:\/\/[^\s]+)/).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="font-semibold break-all underline underline-offset-4 hover:text-brand">
        {part}
      </a>
    ) : (
      part
    ),
  );
}
