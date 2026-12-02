// Regra pura da sessão deslizante (sem server-only, para teste). A sessão vale 7 dias a partir do ÚLTIMO uso: cada
// requisição autenticada renova a validade, mas no máximo uma vez por dia para não gravar no banco a cada chamada.
export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
const RENEW_AFTER_MS = 24 * 60 * 60 * 1000;

/** Nova validade quando a sessão já passou de 1 dia desde a última renovação; senão null (não renova). */
export function renewedSessionExpiry(expiresAt: Date, now: Date = new Date()): Date | null {
  return expiresAt.getTime() - now.getTime() < SESSION_DURATION_MS - RENEW_AFTER_MS ? new Date(now.getTime() + SESSION_DURATION_MS) : null;
}
