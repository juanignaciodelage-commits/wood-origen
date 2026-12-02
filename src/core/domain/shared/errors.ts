export type ErrorCode =
  | "validation_error"
  | "not_found"
  | "conflict"
  | "revision_conflict"
  | "unauthorized"
  | "forbidden"
  | "rate_limited"
  | "unsupported_media"
  | "payload_too_large"
  | "gone"
  | "internal_error";

const STATUS: Record<ErrorCode, number> = {
  validation_error: 422,
  not_found: 404,
  conflict: 409,
  revision_conflict: 409,
  unauthorized: 401,
  forbidden: 403,
  rate_limited: 429,
  unsupported_media: 415,
  payload_too_large: 413,
  gone: 410,
  internal_error: 500,
};

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }

  get status(): number {
    return STATUS[this.code];
  }
}

export const notFound = (what: string) => new AppError("not_found", `${what} no encontrado`);

/** Duck typing: el contenedor se comparte vía globalThis y el bundler puede duplicar este módulo. */
export function isAppError(e: unknown): e is AppError {
  return typeof e === "object" && e !== null && (e as { name?: string }).name === "AppError" && typeof (e as { code?: unknown }).code === "string";
}
export const validation = (message: string, details?: unknown) =>
  new AppError("validation_error", message, details);
