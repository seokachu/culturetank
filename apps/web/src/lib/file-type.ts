/** 파일 앞부분으로 실제 형식 판별 (확장자만 믿지 않음, FN-060 완료 조건) */
export function sniffMime(head: Uint8Array): string | null {
  const h = Array.from(head.subarray(0, 12));
  const starts = (...b: number[]) => b.every((v, i) => h[i] === v);
  if (starts(0xff, 0xd8, 0xff)) return "image/jpeg";
  if (starts(0x89, 0x50, 0x4e, 0x47)) return "image/png";
  if (starts(0x25, 0x50, 0x44, 0x46)) return "application/pdf";
  if (starts(0x52, 0x49, 0x46, 0x46) && h[8] === 0x57 && h[9] === 0x45 && h[10] === 0x42 && h[11] === 0x50) return "image/webp";
  if (starts(0x50, 0x4b, 0x03, 0x04)) return "application/zip"; // docx
  if (starts(0xd0, 0xcf, 0x11, 0xe0)) return "application/x-ole"; // hwp(5.0)
  return null;
}

export function mimeMatches(declared: string, sniffed: string | null) {
  if (!sniffed) return false;
  if (sniffed === "application/zip") return declared.includes("openxmlformats");
  if (sniffed === "application/x-ole") return declared.includes("hwp");
  return declared === sniffed;
}
