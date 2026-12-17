import Image from "next/image";

// 우리 사이트 이미지(/images)는 Next 이미지 최적화, 업로드 이미지(R2·로컬 API)와 서울시 서버의 포스터는 원본 그대로
export function EventImage(props: React.ComponentProps<typeof Image> & { src: string }) {
  const optimized = props.src.startsWith("/images/");
  return <Image {...props} unoptimized={!optimized} alt={props.alt} />;
}
