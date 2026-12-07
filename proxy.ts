import { NextRequest, NextResponse } from "next/server";

/**
 * Middleware de headers de segurança e auditoria.
 *
 * Como a autenticação atual utiliza JWT Bearer armazenado no cliente
 * (sem cookies httpOnly), a guarda das rotas protegidas `/sistema/*` é feita
 * no cliente pelo hook `useProtectedRoute` (`hooks/useAuthGuard.ts`).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next();

  const connectSrc = ["'self'", "https:"];

  if (process.env.NODE_ENV === "development") {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8002";

    connectSrc.push(
      "http://localhost:8000",
      "http://127.0.0.1:8000",
      "http://localhost:8002",
      "http://127.0.0.1:8002",
    );

    try {
      const { origin } = new URL(apiUrl);

      if (origin.startsWith("http://") && !connectSrc.includes(origin)) {
        connectSrc.push(origin);
      }
    } catch {
      // URL inválida: mantém origens locais de dev e https:
    }
  }

  const cspHeader = `
    default-src 'self';
    script-src 'self' 'unsafe-eval' 'unsafe-inline';
    style-src 'self' 'unsafe-inline';
    img-src 'self' data: https:;
    connect-src ${connectSrc.join(" ")};
    font-src 'self' data:;
  `
    .replace(/\s{2,}/g, " ")
    .trim();

  response.headers.set("Content-Security-Policy", cspHeader);
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );

  response.headers.set(
    "Cache-Control",
    "private, no-cache, no-store, must-revalidate",
  );
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");

  if (process.env.NEXT_PUBLIC_DEBUG_MODE === "true") {
    const userAgent = request.headers.get("user-agent") || "";
    const ip = request.headers.get("x-forwarded-for") || "unknown";

    console.log(
      `[${new Date().toISOString()}] Access: ${ip} - ${pathname} - ${userAgent}`,
    );
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icons|images|manifest.json).*)",
  ],
};
