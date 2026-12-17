// 화면(클라이언트)에서 /api 를 부를 때 쓰는 함수. 에러는 { code, message, field } 로 던진다.

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public field?: string,
  ) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown; headers?: Record<string, string> } = {}): Promise<T> {
  const res = await fetch(path, {
    method: init.method ?? "GET",
    headers: { ...(init.body !== undefined && { "Content-Type": "application/json" }), ...init.headers },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    credentials: "same-origin",
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const e = data?.error;
    throw new ApiError(res.status, e?.code ?? "INTERNAL_ERROR", e?.message ?? "잠시 후 다시 시도해 주세요", e?.field);
  }
  return data as T;
}

/** 로그인 화면으로 보내면서 지금 주소를 next 로 넘긴다 (IA 5장) */
export function goLogin() {
  location.href = `/login?next=${encodeURIComponent(location.pathname + location.search)}`;
}

/** 파일 업로드: 주소 발급(API-041) → 저장소에 PUT → 완료 확인(API-046) */
export async function uploadFile(file: File, purpose: "INQUIRY" | "NOTICE" | "EVENT_IMAGE") {
  const start = await api<{ attachmentId: string; uploadUrl: string }>("/api/uploads", {
    method: "POST",
    body: { fileName: file.name, mimeType: file.type, size: file.size, purpose },
  });
  const put = await fetch(start.uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
  if (!put.ok) throw new ApiError(put.status, "UPLOAD_FAILED", "파일을 올리지 못했어요");
  return api<{ attachmentId: string; fileName: string; size: number; url?: string }>(`/api/uploads/${start.attachmentId}/complete`, { method: "POST" });
}
