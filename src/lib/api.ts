export type ApiErrorBody = {
  ok: false;
  requestId: string;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export function apiSuccess<T>(data: T, status = 200) {
  const requestId = crypto.randomUUID();
  return Response.json(
    { ok: true, requestId, data },
    { status, headers: { "x-request-id": requestId } },
  );
}

export function apiError(status: number, code: string, message: string, details?: unknown) {
  const requestId = crypto.randomUUID();
  const body: ApiErrorBody = {
    ok: false,
    requestId,
    error: details === undefined ? { code, message } : { code, message, details },
  };
  return Response.json(body, { status, headers: { "x-request-id": requestId } });
}

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) {
    throw new OriginError();
  }
  let originHost = "";
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new OriginError();
  }
  if (originHost !== host) {
    throw new OriginError();
  }
}

export class OriginError extends Error {
  constructor() {
    super("The request origin is not allowed.");
    this.name = "OriginError";
  }
}

export function clientAddress(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}
