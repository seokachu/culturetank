import { ZodError } from "zod";

// API 명세 2장 에러 코드
export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "PAYLOAD_TOO_LARGE"
  | "UNSUPPORTED_MEDIA_TYPE"
  | "TOO_MANY_REQUESTS"
  | "INTERNAL_ERROR";

const statusOf: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  PAYLOAD_TOO_LARGE: 413,
  UNSUPPORTED_MEDIA_TYPE: 415,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_ERROR: 500,
};

export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public field?: string,
  ) {
    super(message);
  }
  get status() {
    return statusOf[this.code];
  }
}

export const notFound = () => new AppError("NOT_FOUND", "찾을 수 없어요");

export function toErrorBody(err: unknown): { status: number; body: { error: { code: ErrorCode; message: string; field?: string } } } {
  if (err instanceof AppError) {
    return { status: err.status, body: { error: { code: err.code, message: err.message, field: err.field } } };
  }
  if (err instanceof ZodError) {
    const issue = err.issues[0];
    return {
      status: 400,
      body: { error: { code: "VALIDATION_ERROR", message: issue?.message ?? "입력값을 확인해 주세요", field: issue?.path.join(".") || undefined } },
    };
  }
  console.error(err);
  return { status: 500, body: { error: { code: "INTERNAL_ERROR", message: "잠시 후 다시 시도해 주세요" } } };
}
