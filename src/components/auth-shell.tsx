import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { getShellUser } from "@/lib/auth";
import { buttonClass } from "./ui";

/**
 * Pagină de intrare / înregistrare: formularul în stânga, o fotografie cu un mesaj scurt în dreapta.
 * Pe telefon, fotografia dispare și rămâne doar formularul.
 */
export function AuthShell({
  title,
  subtitle,
  image,
  quote,
  children,
  below,
}: {
  title: string;
  subtitle?: ReactNode;
  image: StaticImageData;
  quote: { text: string; note: string };
  children: ReactNode;
  below?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <Suspense fallback={null}>
        <AlreadySignedIn />
      </Suspense>
      <div className="grid overflow-hidden rounded-3xl border border-line bg-white shadow-sm lg:grid-cols-[1fr_1fr]">
        <div className="px-6 py-10 sm:px-12 sm:py-14">
          <h1 className="font-serif text-3xl font-bold sm:text-4xl">{title}</h1>
          {subtitle ? <p className="mt-2 text-lg text-ink-soft">{subtitle}</p> : null}
          <div className="mt-8">{children}</div>
        </div>
        <div className="relative hidden min-h-[36rem] lg:block">
          <Image src={image} alt="" fill placeholder="blur" sizes="580px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-10 text-paper">
            <p className="font-serif text-2xl font-bold leading-snug text-balance">{quote.text}</p>
            <p className="mt-3 text-lg text-paper/80">{quote.note}</p>
          </div>
        </div>
      </div>
      {below ? <div className="mt-8">{below}</div> : null}
    </div>
  );
}

/** Dacă cineva este deja în cont, îi spunem asta și îi arătăm drumul spre panou. */
async function AlreadySignedIn() {
  const user = await getShellUser();
  if (!user) return null;
  return (
    <div className="mb-6 flex flex-col gap-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5 text-lg text-emerald-950 sm:flex-row sm:items-center sm:justify-between">
      <p>
        Sunteți deja în cont ca <strong>{user.name}</strong>. Nu trebuie să mai intrați încă o dată.
      </p>
      <Link href="/panou" className={buttonClass("success")}>
        Mergi la panoul meu
      </Link>
    </div>
  );
}
