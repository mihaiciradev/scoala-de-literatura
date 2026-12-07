import Image from "next/image";
import statuie from "@/assets/statuie.webp";
import { REVISTA } from "@/lib/revista";
import { cn } from "./ui";

const { macheta } = REVISTA;
const descriere = `„${macheta.titlu}”, ${macheta.material}, de ${macheta.autor}`;

/**
 * Statuia „Clepsidra”, mascota revistei, pe fondul întunecat din capul primei pagini.
 * Pe telefon stă sub text, pe ecrane mari în dreapta, „sprijinită” pe marginea de jos.
 */
export function MascotaErou({ className }: { className?: string }) {
  return (
    <figure className={cn("relative flex items-end justify-center gap-6", className)}>
      <span
        className="absolute inset-x-[-30%] bottom-0 top-[10%] -z-10 bg-[radial-gradient(closest-side,rgba(255,206,150,0.30),rgba(255,206,150,0.08)_60%,transparent)]"
        aria-hidden
      />
      <Image
        src={statuie}
        alt={`Statuia ${descriere}, mascota revistei`}
        sizes="(min-width: 768px) 210px, 110px"
        preload
        className="h-48 w-auto drop-shadow-[0_24px_30px_rgba(0,0,0,0.55)] sm:h-56 md:h-80 lg:h-[27rem]"
      />
      <figcaption className="mb-6 hidden w-36 shrink-0 text-sm leading-snug text-paper/60 italic xl:block">
        {descriere}
        <span className="mt-1 block not-italic font-semibold uppercase tracking-[0.14em] text-paper/45">Mascota revistei</span>
      </figcaption>
    </figure>
  );
}

/** Semnul de la sfârșitul fiecărui text: statuia mică, între două linii. */
export function MascotaFinal() {
  return (
    <figure className="my-14 flex flex-col items-center">
      <div className="flex items-center gap-5" aria-hidden>
        <span className="h-px w-16 bg-line sm:w-24" />
        <Image src={statuie} alt="" sizes="56px" className="h-28 w-auto drop-shadow-[0_10px_12px_rgba(60,30,10,0.25)]" />
        <span className="h-px w-16 bg-line sm:w-24" />
      </div>
      <figcaption className="mt-3 text-sm text-muted">
        <span className="italic">„{macheta.titlu}”</span>, mascota revistei
      </figcaption>
    </figure>
  );
}
