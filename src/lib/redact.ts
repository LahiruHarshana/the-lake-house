const SENSITIVE_KEY = /password|secret|token|authorization|cookie|card|cvv|pan|session/i;

export function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => redact(item));
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([key, entry]) => [
      key,
      SENSITIVE_KEY.test(key) ? "[redacted]" : redact(entry),
    ]),
  );
}

export function sanitizeDatabaseMessage(message: string) {
  return message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, "mongodb://[redacted]");
}
