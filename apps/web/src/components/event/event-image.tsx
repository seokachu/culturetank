import Image, { type ImageProps } from "next/image";
import { SEOUL_POSTER } from "@/lib/seoul-events";

// 시드 이미지(/images)와 서울시 포스터는 Next 이미지 최적화, 업로드 이미지(R2·로컬 API)는 원본 그대로
export function EventImage(props: ImageProps & { src: string }) {
  const optimized = props.src.startsWith("/images/") || props.src.startsWith(SEOUL_POSTER);
  return <Image {...props} unoptimized={!optimized} alt={props.alt} />;
}
