import Image, { type ImageProps } from "next/image";

// 시드 이미지(/images)는 Next 이미지 최적화, 업로드 이미지(R2·로컬 API)는 원본 그대로
export function EventImage(props: ImageProps & { src: string }) {
  const optimized = props.src.startsWith("/images/");
  return <Image {...props} unoptimized={!optimized} alt={props.alt} />;
}
