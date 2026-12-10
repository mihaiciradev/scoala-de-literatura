/**
 * Acordul vizitatorului pentru cookie-urile de analiză (Google Analytics).
 * Se păstrează în browser (localStorage), nu pe server. După 12 luni întrebăm din nou.
 */

export type ConsentChoice = "granted" | "denied";
/** „unknown” = nu a ales încă; „server” = pagina nu s-a încărcat încă în browser. */
export type ConsentState = ConsentChoice | "unknown" | "server";

export const CONSENT_KEY = "sdl-acord-cookie";
const CHANGE_EVENT = "sdl-acord-cookie";
/** Cererea de a deschide din nou fereastra cu alegerea (butonul „Setări cookie-uri” din subsol). */
export const OPEN_EVENT = "sdl-acord-cookie-deschide";
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

export function readConsent(): ConsentState {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return "unknown";
    const saved = JSON.parse(raw) as { analytics?: unknown; at?: unknown };
    const at = typeof saved.at === "string" ? Date.parse(saved.at) : NaN;
    if (Number.isNaN(at) || Date.now() - at > MAX_AGE_MS) return "unknown";
    return saved.analytics === true ? "granted" : "denied";
  } catch {
    return "unknown";
  }
}

export function saveConsent(choice: ConsentChoice) {
  try {
    window.localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({ analytics: choice === "granted", at: new Date().toISOString() }),
    );
  } catch {
    // Browser fără stocare locală (de ex. navigare privată strictă): alegerea ține până la închiderea paginii.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeConsent(onChange: () => void) {
  const onStorage = (e: StorageEvent) => e.key === CONSENT_KEY && onChange();
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Șterge cookie-urile Google Analytics (_ga, _ga_…) de pe toate variantele domeniului. */
export function clearAnalyticsCookies() {
  const names = document.cookie
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter((n) => n === "_ga" || n.startsWith("_ga_") || n === "_gid");
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains = ["", host];
  for (let i = 1; i < parts.length - 1; i++) domains.push("." + parts.slice(i).join("."));
  domains.push("." + host);
  for (const name of names) {
    for (const d of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
    }
  }
}
