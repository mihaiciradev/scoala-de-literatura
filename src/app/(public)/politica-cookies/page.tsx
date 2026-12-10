import type { Metadata } from "next";
import { CookieSettingsButton } from "@/components/cookie-consent";
import { buttonClass, cn } from "@/components/ui";
import { REVISTA } from "@/lib/revista";
import { GA_MEASUREMENT_ID, SITE_NAME, socialMeta } from "@/lib/site";

const description = `Ce cookie-uri folosește site-ul revistei ${SITE_NAME}, de ce le folosim și cum vă puteți retrage acordul.`;

export const metadata: Metadata = {
  title: "Politica de cookie-uri",
  description,
  alternates: { canonical: "/politica-cookies" },
  ...socialMeta({ url: "/politica-cookies", title: `Politica de cookie-uri · ${SITE_NAME}`, description }),
};

/** Data ultimei modificări a acestei pagini. Actualizați-o când schimbați textul. */
const ACTUALIZAT = "10 decembrie 2026";

const COOKIES = [
  {
    nume: "sdl_session",
    tip: "Necesar",
    rol: "Vă păstrează autentificat după ce intrați în cont (doar pentru autori și membrii redacției).",
    durata: "30 de zile sau până ieșiți din cont",
    furnizor: SITE_NAME,
  },
  {
    nume: "sdl-acord-cookie",
    tip: "Necesar",
    rol: "Ține minte dacă ați acceptat sau ați refuzat cookie-urile de statistică. Se păstrează în browser (stocare locală).",
    durata: "12 luni",
    furnizor: SITE_NAME,
  },
  {
    nume: "_ga",
    tip: "Statistică (doar cu acordul dvs.)",
    rol: "Un număr ales la întâmplare, prin care Google Analytics deosebește vizitatorii între ei.",
    durata: "2 ani",
    furnizor: "Google",
  },
  {
    nume: `_ga_${GA_MEASUREMENT_ID.replace(/^G-/, "")}`,
    tip: "Statistică (doar cu acordul dvs.)",
    rol: "Păstrează starea vizitei curente (de exemplu, câte pagini ați deschis).",
    durata: "2 ani",
    furnizor: "Google",
  },
];

const h2 = "mt-12 font-serif text-2xl font-bold sm:text-3xl";
const p = "mt-4 text-lg leading-relaxed text-ink-soft";
const legatura = "font-semibold text-accent-dark underline decoration-accent/40 underline-offset-4 hover:decoration-accent";

export default function CookiePolicyPage() {
  const { contact } = REVISTA;
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <header>
        <h1 className="font-serif text-4xl font-bold sm:text-5xl">Politica de cookie-uri</h1>
        <p className="mt-3 text-base text-muted">Ultima actualizare: {ACTUALIZAT}</p>
        <p className="mt-6 text-xl leading-relaxed text-ink-soft">
          Pe scurt: site-ul folosește doar cookie-urile <strong className="text-ink">necesare</strong> ca să funcționeze
          și, <strong className="text-ink">numai dacă sunteți de acord</strong>, cookie-urile Google Analytics, ca să
          aflăm câți cititori avem și ce texte se citesc. Nu folosim cookie-uri pentru reclame.
        </p>
        <div className="mt-6 rounded-2xl border-2 border-line bg-white p-5">
          <p className="text-lg">Vreți să schimbați alegerea făcută?</p>
          <CookieSettingsButton className={cn(buttonClass("primary"), "mt-3 cursor-pointer")} />
        </div>
      </header>

      <h2 className={h2}>Ce sunt cookie-urile</h2>
      <p className={p}>
        Cookie-urile sunt fișiere mici de text pe care un site le salvează în browserul dumneavoastră (pe calculator,
        telefon sau tabletă). Ele permit site-ului să țină minte anumite informații de la o pagină la alta, de exemplu
        că ați intrat în cont.
      </p>

      <h2 className={h2}>Ce cookie-uri folosim</h2>
      <p className={p}>
        <strong className="text-ink">Cookie-urile necesare</strong> fac site-ul să funcționeze (de exemplu, intrarea în
        cont). Ele nu au nevoie de acordul dumneavoastră și nu sunt folosite pentru statistici.
      </p>
      <p className={p}>
        <strong className="text-ink">Cookie-urile de statistică</strong> (Google Analytics) se pun{" "}
        <strong className="text-ink">doar după ce apăsați „Da, accept”</strong>. Dacă le refuzați, site-ul nu încarcă
        deloc Google Analytics și nu trimite nicio informație către Google.
      </p>

      <div className="mt-6 space-y-4">
        {COOKIES.map((c) => (
          <div key={c.nume} className="rounded-2xl border border-line bg-white p-5 text-lg">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-mono text-base font-bold">{c.nume}</h3>
              <span className="rounded-full bg-paper px-3 py-0.5 text-base font-semibold">{c.tip}</span>
            </div>
            <p className="mt-2 leading-snug text-ink-soft">{c.rol}</p>
            <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-base text-muted">
              <span>
                Durata: <strong className="text-ink-soft">{c.durata}</strong>
              </span>
              <span>
                Pus de: <strong className="text-ink-soft">{c.furnizor}</strong>
              </span>
            </p>
          </div>
        ))}
      </div>

      <h2 className={h2}>Ce aflăm prin Google Analytics</h2>
      <p className={p}>
        Doar date generale despre vizite: ce pagini și texte au fost citite, cât timp, de pe ce tip de dispozitiv și
        browser, din ce țară sau oraș (aproximativ) și de unde ați ajuns pe site (de exemplu, din Google sau de pe
        Facebook). Nu aflăm numele, adresa de email sau alte date prin care să vă identificăm. Am oprit funcțiile Google
        pentru reclame și personalizarea reclamelor.
      </p>
      <p className={p}>
        Google Analytics este oferit de Google Ireland Limited. Datele pot fi transferate și în Statele Unite ale
        Americii, în baza Cadrului UE–SUA privind protecția datelor (EU–US Data Privacy Framework), la care Google este
        parte. Detalii:{" "}
        <a
          href="https://policies.google.com/privacy?hl=ro"
          target="_blank"
          rel="noopener noreferrer"
          className={legatura}
        >
          Politica de confidențialitate Google
        </a>
        .
      </p>

      <h2 className={h2}>Temeiul legal</h2>
      <p className={p}>
        Cookie-urile necesare se folosesc fără acord, așa cum permite art. 4 alin. (5) din Legea nr. 506/2004. Pentru
        cookie-urile de statistică vă cerem acordul, conform aceleiași legi și art. 6 alin. (1) lit. a) din
        Regulamentul (UE) 2016/679 (GDPR).
      </p>

      <h2 className={h2}>Cum vă retrageți acordul</h2>
      <p className={p}>
        Oricând, apăsând <strong className="text-ink">„Setări cookie-uri”</strong> în josul oricărei pagini și apoi{" "}
        <strong className="text-ink">„Nu, refuz”</strong>. Site-ul șterge atunci cookie-urile Google Analytics și nu le
        mai pune. Puteți șterge cookie-urile și din setările browserului. După 12 luni vă întrebăm din nou.
      </p>

      <h2 className={h2}>Drepturile dumneavoastră</h2>
      <p className={p}>
        Aveți dreptul să cereți acces la datele care vă privesc, corectarea sau ștergerea lor, restricționarea
        prelucrării și să vă opuneți prelucrării. Dacă considerați că drepturile vă sunt încălcate, vă puteți adresa
        Autorității Naționale de Supraveghere a Prelucrării Datelor cu Caracter Personal (
        <a href="https://www.dataprotection.ro" target="_blank" rel="noopener noreferrer" className={legatura}>
          www.dataprotection.ro
        </a>
        ).
      </p>

      <h2 className={h2}>Contact</h2>
      <p className={p}>
        Pentru orice întrebare despre această politică, scrieți redacției revistei {SITE_NAME}, {contact.adresa},{" "}
        {contact.localitate}, {contact.codPostal}, la adresa{" "}
        <a href={`mailto:${contact.emailuri[0]}`} className={legatura}>
          {contact.emailuri[0]}
        </a>
        .
      </p>
    </div>
  );
}
