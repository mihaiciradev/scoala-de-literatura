import type { DocumentStatus, Role } from "@/generated/prisma/enums";

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrator",
  WRITER: "Scriitor",
  CORRECTOR: "Corector",
  TYPESETTER: "Tehnoredactor",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  ADMIN:
    "Vede tot ce se întâmplă pe platformă, poate schimba rolurile utilizatorilor, poate seta parole noi și poate administra categoriile. Poate face orice acțiune asupra oricărui document.",
  WRITER: "Scrie documente (articole, poezii, recenzii etc.) și le trimite la corectură.",
  CORRECTOR:
    "Primește documentele trimise de scriitori, le corectează și apoi le trimite fie mai departe la tehnoredactor, fie înapoi la autor cu observații. Poate scrie și texte proprii.",
  TYPESETTER:
    "Primește documentele corectate, face ultimele aranjări (titlu, descriere, imagini, categorie) și le publică pe site. Poate scrie și texte proprii.",
};

export const STATUS_LABELS: Record<DocumentStatus, string> = {
  DRAFT: "Ciornă",
  IN_REVIEW: "La corectură",
  RETURNED: "Returnat autorului",
  IN_LAYOUT: "La tehnoredactare",
  PUBLISHED: "Publicat",
};

/** Explicație scurtă, pe înțelesul tuturor, pentru fiecare stare. */
export const STATUS_EXPLANATIONS: Record<DocumentStatus, string> = {
  DRAFT: "Documentul este încă în lucru la autor. Nimeni altcineva nu îl vede.",
  IN_REVIEW: "Documentul așteaptă sau este în curs de corectare la un corector.",
  RETURNED:
    "Corectorul a trimis documentul înapoi autorului, cu observații. Autorul trebuie să facă modificările și să îl retrimită.",
  IN_LAYOUT:
    "Documentul a fost corectat și este la tehnoredactor, care îl pregătește pentru publicare.",
  PUBLISHED: "Documentul este publicat pe site și îl poate citi oricine.",
};

export const STATUS_STYLES: Record<DocumentStatus, string> = {
  DRAFT: "bg-stone-100 text-stone-800 border-stone-300",
  IN_REVIEW: "bg-amber-50 text-amber-900 border-amber-300",
  RETURNED: "bg-red-50 text-red-900 border-red-300",
  IN_LAYOUT: "bg-sky-50 text-sky-900 border-sky-300",
  PUBLISHED: "bg-emerald-50 text-emerald-900 border-emerald-300",
};

export const EVENT_LABELS: Record<string, string> = {
  created: "a creat documentul",
  submit: "a trimis documentul la corectură",
  withdraw: "a retras documentul de la corectură",
  claim_review: "a preluat documentul pentru corectură",
  release_review: "a renunțat la corectarea documentului",
  return_to_author: "a trimis documentul înapoi autorului",
  send_to_layout: "a trimis documentul la tehnoredactare",
  claim_layout: "a preluat documentul pentru tehnoredactare",
  release_layout: "a renunțat la tehnoredactarea documentului",
  return_to_review: "a trimis documentul înapoi la corectură",
  publish: "a publicat documentul pe site",
  unpublish: "a retras documentul de pe site",
  restore_version: "a readus o versiune mai veche a textului",
};

const dateFmt = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Bucharest",
});
const dateTimeFmt = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Bucharest",
});

export function formatDate(d: Date | string | null | undefined) {
  if (!d) return "";
  return dateFmt.format(new Date(d));
}

export function formatDateTime(d: Date | string | null | undefined) {
  if (!d) return "";
  return dateTimeFmt.format(new Date(d));
}

/** Numărare corectă în română: „1 text”, „5 texte”, „20 de texte”. */
export function countLabel(n: number, one: string, many: string) {
  if (n === 1) return `1 ${one}`;
  const de = n !== 0 && (n % 100 === 0 || n % 100 >= 20) ? "de " : "";
  return `${n} ${de}${many}`;
}
