import { NextResponse } from "next/server";
import { handle } from "@/server/api";
import { getCurrentUser } from "@/server/session";
import { attachmentDownloadUrl } from "@/server/services/uploads";

// 첨부파일 내려받기: 권한 확인 후 몇 분짜리 주소로 보낸다
export const GET = handle<{ id: string }>(async (req, { id }) => {
  const url = await attachmentDownloadUrl(id, await getCurrentUser());
  return NextResponse.redirect(new URL(url, req.nextUrl.origin), 302);
});
