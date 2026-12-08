"use client";

import { useEffect } from "react";
import { Home, RotateCw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui";

/**
 * Ce vede cineva când o pagină nu se poate încărca (de obicei, pentru că site-ul tocmai a fost
 * actualizat cât timp pagina era deschisă). Reîncărcarea completă rezolvă aproape mereu problema.
 */
export function ErrorScreen({ error, homeHref, homeLabel }: { error: unknown; homeHref: string; homeLabel: string }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <RotateCw className="size-14 text-accent/80" aria-hidden />
      <h1 className="mt-5 font-serif text-3xl font-bold sm:text-4xl">Pagina nu s-a putut încărca</h1>
      <p className="mt-4 text-xl leading-relaxed text-ink-soft">
        Nu vă faceți griji: ce ați salvat nu s-a pierdut. De cele mai multe ori, site-ul tocmai a fost actualizat și
        pagina trebuie doar reîncărcată.
      </p>
      <p className="mt-3 text-lg leading-relaxed text-ink-soft">
        După reîncărcare, verificați sus, pe pagina documentului, în ce pas se află (de exemplu „La corectură” sau „La
        tehnoredactare”). Dacă nu s-a mutat unde ați vrut, apăsați din nou butonul.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button size="lg" onClick={() => window.location.reload()}>
          <RotateCw className="size-5" aria-hidden />
          Reîncarcă pagina
        </Button>
        <ButtonLink href={homeHref} variant="secondary" size="lg">
          <Home className="size-5" aria-hidden />
          {homeLabel}
        </ButtonLink>
      </div>
    </div>
  );
}
