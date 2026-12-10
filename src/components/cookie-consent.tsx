"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Script from "next/script";
import { Cookie } from "lucide-react";
import {
  OPEN_EVENT,
  clearAnalyticsCookies,
  readConsent,
  saveConsent,
  subscribeConsent,
  type ConsentChoice,
  type ConsentState,
} from "@/lib/consent";
import { Button } from "./ui";

/**
 * Bannerul de cookie-uri și Google Analytics.
 * Google Analytics se încarcă DOAR după ce vizitatorul apasă „Accept”. Până atunci (și dacă refuză)
 * nu se trimite nimic către Google și nu se pune niciun cookie de analiză.
 */
export function CookieConsent({ gaId }: { gaId: string | null }) {
  const consent = useSyncExternalStore<ConsentState>(subscribeConsent, readConsent, () => "server");
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  const choose = (choice: ConsentChoice) => {
    const wasGranted = consent === "granted";
    saveConsent(choice);
    setReopened(false);
    if (choice === "denied" && wasGranted) {
      // Oprim Google Analytics și ștergem cookie-urile lui; reîncărcăm ca scriptul să nu mai ruleze deloc.
      if (gaId) (window as unknown as Record<string, boolean>)[`ga-disable-${gaId}`] = true;
      clearAnalyticsCookies();
      window.location.reload();
    }
  };

  const showBanner = consent === "unknown" || (reopened && consent !== "server");

  return (
    <>
      {gaId && consent === "granted" ? <GoogleAnalytics id={gaId} /> : null}
      {showBanner ? (
        <section
          role="region"
          aria-labelledby="cookie-titlu"
          className="fixed inset-x-0 bottom-0 z-40 border-t-4 border-accent bg-white shadow-[0_-8px_30px_rgba(0,0,0,0.15)] print:hidden"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 md:flex-row md:items-center md:justify-between md:gap-8">
            <div className="flex gap-4">
              <Cookie className="mt-1 hidden size-8 shrink-0 text-accent sm:block" aria-hidden />
              <div>
                <h2 id="cookie-titlu" className="font-serif text-xl font-bold">
                  Sunteți de acord cu cookie-urile de statistică?
                </h2>
                <p className="mt-1 max-w-3xl text-lg leading-snug text-ink-soft">
                  Cu acordul dumneavoastră, folosim Google Analytics ca să aflăm câți cititori are revista și ce texte
                  se citesc. Nu folosim cookie-uri pentru reclame. Puteți schimba alegerea oricând, din josul paginii.{" "}
                  <Link href="/politica-cookies" className="font-semibold text-accent underline">
                    Citiți politica de cookie-uri
                  </Link>
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Button variant="secondary" className="min-h-12 px-6 text-lg" onClick={() => choose("denied")}>
                Nu, refuz
              </Button>
              <Button className="min-h-12 px-6 text-lg" onClick={() => choose("granted")}>
                Da, accept
              </Button>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

function GoogleAnalytics({ id }: { id: string }) {
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
window['ga-disable-${id}']=false;
gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
gtag('js',new Date());
gtag('config','${id}',{allow_google_signals:false,allow_ad_personalization_signals:false});`}
      </Script>
    </>
  );
}

/** Butonul din subsol care redeschide alegerea despre cookie-uri. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      Setări cookie-uri
    </button>
  );
}
