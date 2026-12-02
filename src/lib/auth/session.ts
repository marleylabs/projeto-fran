import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { SESSION_DURATION_MS, renewedSessionExpiry } from "./session-renewal";

// Sessão baseada em banco: o cookie httpOnly "session" guarda só o id da linha `Session`; usuário,
// perfis e permissões são relidos do banco a cada requisição. Por isso desativar um usuário ou apagar
// suas sessões (ver src/lib/db/users.ts) derruba o acesso imediatamente. Usado pelas rotas
// /api/auth/* (login/logout/me), por requirePermission (./permissions) e por src/proxy.ts.
const COOKIE_NAME = "session";

/**
 * O cookie "Secure" só é enviado pelo navegador em HTTPS. Por padrão isso é
 * exigido em produção — mas um deploy acessado só por IP:porta HTTP (sem proxy
 * reverso/TLS na frente) precisa desligar isso explicitamente com
 * SECURE_COOKIES=false, senão o login nunca vai persistir a sessão.
 */
function resolveSecureCookieFlag(): boolean {
  if (process.env.SECURE_COOKIES === "false") return false;
  if (process.env.SECURE_COOKIES === "true") return true;
  return process.env.NODE_ENV === "production";
}

/** Cria a linha `Session` (validade de 7 dias, renovada pelo uso em getSessionUser) e grava o cookie. Chamado pelo login após validar a senha. */
export async function createSession(userId: string): Promise<void> {
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  const session = await prisma.session.create({ data: { userId, expiresAt } });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, session.id, cookieOptions(expiresAt));
}

const cookieOptions = (expiresAt: Date) => ({ httpOnly: true, secure: resolveSecureCookieFlag(), sameSite: "lax" as const, expires: expiresAt, path: "/" });

/** Usuário da sessão atual (verificada no banco), ou null se não houver sessão válida. */
export async function getSessionUser() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(COOKIE_NAME)?.value;
  if (!sessionId) return null;

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: {
      user: {
        include: {
          roles: {
            include: {
              role: {
                include: {
                  permissions: { include: { permission: true } },
                },
              },
            },
          },
        },
      },
    },
  });
  // Sessão expirada ou usuário desativado = sem login (a linha expirada não é apagada aqui).
  if (!session || session.expiresAt < new Date() || !session.user.active) return null;

  // Sessão deslizante: o uso renova os 7 dias (banco e cookie juntos; o cookie também expira no navegador).
  const renewed = renewedSessionExpiry(session.expiresAt);
  if (renewed) {
    await prisma.session.update({ where: { id: session.id }, data: { expiresAt: renewed } });
    try { cookieStore.set(COOKIE_NAME, session.id, cookieOptions(renewed)); } catch { /* fora de route handler o cookie não pode ser gravado; o banco já foi renovado */ }
  }
  return session.user;
}

/** Logout: apaga a sessão no banco (ignora se já não existir) e remove o cookie. */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(COOKIE_NAME)?.value;

  if (sessionId) {
    await prisma.session.delete({ where: { id: sessionId } }).catch(() => {});
  }
  cookieStore.delete(COOKIE_NAME);
}

type RequireUserResult =
  | { user: Awaited<ReturnType<typeof getSessionUser>> & object; response: null }
  | { user: null; response: NextResponse };

// Só exige sessão válida; para checar permissão específica use `requirePermission` (./permissions). 401 se não houver sessão.
/** Usado no início de toda rota de API que precisa de login. */
export async function requireUser(): Promise<RequireUserResult> {
  const user = await getSessionUser();
  if (!user) {
    return { user: null, response: NextResponse.json({ error: "Não autenticado." }, { status: 401 }) };
  }
  return { user, response: null };
}
