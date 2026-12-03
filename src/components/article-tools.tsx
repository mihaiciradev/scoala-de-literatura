"use client";

import { useEffect, useState } from "react";
import { Check, Link2, Mail, MessageCircle, Printer } from "lucide-react";
import { toast } from "sonner";
import { cn } from "./ui";

/** Linie subțire în partea de sus, care arată cât s-a citit din text. */
export function ReadingProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const article = document.getElementById("text-articol");
    if (!article) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = article.getBoundingClientRect();
        const total = rect.height - window.innerHeight * 0.6;
        const done = Math.min(1, Math.max(0, -rect.top / Math.max(1, total)));
        setProgress(done);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 print:hidden" aria-hidden>
      <div className="h-full origin-left bg-accent" style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9Z" />
    </svg>
  );
}

const shareBtn =
  "inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-line bg-white px-4 text-base font-semibold transition-colors hover:border-ink/30 hover:bg-paper-dark";

/** Butoane mari și clare pentru a trimite textul altcuiva. */
export function ShareBar({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Linkul a fost copiat. Îl puteți lipi într-un mesaj sau email.");
      setTimeout(() => setCopied(false), 3000);
    } catch {
      toast.error("Linkul nu a putut fi copiat. Îl puteți copia din bara de adrese a browserului.");
    }
  }

  return (
    <div className="print:hidden">
      <p className="mb-3 text-base font-bold uppercase tracking-[0.14em] text-muted">Trimiteți textul cuiva</p>
      <div className="flex flex-wrap gap-2">
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(shareBtn, "hover:border-[#1877f2]/40 hover:text-[#1877f2]")}
        >
          <FacebookIcon className="size-5" />
          Facebook
        </a>
        <a
          href={`https://wa.me/?text=${enc(`${title} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(shareBtn, "hover:border-[#25d366]/50 hover:text-[#128c4a]")}
        >
          <MessageCircle className="size-5" aria-hidden />
          WhatsApp
        </a>
        <a href={`mailto:?subject=${enc(title)}&body=${enc(`${title}\n\n${url}`)}`} className={shareBtn}>
          <Mail className="size-5" aria-hidden />
          Email
        </a>
        <button type="button" onClick={copy} className={shareBtn}>
          {copied ? <Check className="size-5 text-emerald-700" aria-hidden /> : <Link2 className="size-5" aria-hidden />}
          {copied ? "Copiat" : "Copiază linkul"}
        </button>
        <button type="button" onClick={() => window.print()} className={shareBtn}>
          <Printer className="size-5" aria-hidden />
          Tipărește
        </button>
      </div>
    </div>
  );
}
