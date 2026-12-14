/**
 * Biblioteca `pg` tratează azi sslmode=prefer/require/verify-ca ca pe „verify-full”
 * (conexiune criptată + certificat verificat) și scrie un avertisment la fiecare pornire.
 * Scriem explicit „verify-full”: comportamentul rămâne exact același, iar avertismentul dispare.
 * (În pg v9 acele moduri vor deveni mai slabe; așa păstrăm verificarea completă.)
 */
export function withExplicitSsl(url: string): string {
  return url.replace(/([?&])sslmode=(?:prefer|require|verify-ca)(?=&|#|$)/i, "$1sslmode=verify-full");
}
