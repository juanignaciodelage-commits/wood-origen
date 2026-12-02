import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import type { AdminSessionService, RateLimiter } from "../../application/ports";

const MAX_AGE_SECONDS = 60 * 60 * 8;

function safeEqual(a: string, b: string): boolean {
  const ha = scryptSync(a, "wood-origen", 32);
  const hb = scryptSync(b, "wood-origen", 32);
  return timingSafeEqual(ha, hb);
}

/** Sesión de administrador firmada con HMAC (cookie httpOnly). Credenciales por variables de entorno. */
export class HmacSessionService implements AdminSessionService {
  constructor(
    private readonly creds: { email: string; password: string },
    private readonly secret: string,
  ) {}

  private sign(payload: string) {
    return createHmac("sha256", this.secret).update(payload).digest("base64url");
  }

  async authenticate(email: string, password: string) {
    const ok = safeEqual(email.trim().toLowerCase(), this.creds.email.toLowerCase());
    const okPass = safeEqual(password, this.creds.password);
    if (!(ok && okPass)) return null;
    const payload = Buffer.from(
      JSON.stringify({ sub: this.creds.email, exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS }),
    ).toString("base64url");
    return { token: `${payload}.${this.sign(payload)}`, maxAgeSeconds: MAX_AGE_SECONDS };
  }

  verify(token: string | undefined) {
    if (!token) return null;
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;
    const expected = this.sign(payload);
    if (signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
    try {
      const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { sub: string; exp: number };
      if (data.exp < Date.now() / 1000) return null;
      return { subject: data.sub };
    } catch {
      return null;
    }
  }
}

/** Limitador en memoria (ventana deslizante). En producción: Redis o similar. */
export class InMemoryRateLimiter implements RateLimiter {
  private hits = new Map<string, number[]>();

  hit(key: string, limit: number, windowMs: number): boolean {
    const now = Date.now();
    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.set(key, recent);
    return true;
  }
}
