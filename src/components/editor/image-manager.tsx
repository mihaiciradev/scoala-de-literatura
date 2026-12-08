"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteImage, makeCoverImage, updateImageCaption } from "@/app/actions/documents";
import { safely } from "@/lib/safely";
import { Button, cn } from "../ui";

export type EditorImage = { id: string; url: string; caption: string | null };

const MAX = 3;

/** Micșorează fotografia în browser (max 2000px, JPEG), ca să se încarce repede. Întoarce și dimensiunile. */
async function shrinkImage(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  if (file.type === "image/png" && file.size < 1.5 * 1024 * 1024) {
    return { blob: file, width: bitmap.width, height: bitmap.height };
  }
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return { blob: file, width: bitmap.width, height: bitmap.height };
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.85),
  );
  return { blob, width: canvas.width, height: canvas.height };
}

export function ImageManager({
  documentId,
  initial,
  editable,
  onImagesChange,
}: {
  documentId: string;
  initial: EditorImage[];
  editable: boolean;
  /** Anunță editorul când se schimbă imaginile (pentru verificarea SEO). */
  onImagesChange?: (images: EditorImage[]) => void;
}) {
  const [images, setImages] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onImagesChange?.(images);
  }, [images, onImagesChange]);

  async function upload(file: File) {
    // Pozele de iPhone (HEIC) nu pot fi citite de majoritatea browserelor de pe calculator.
    // Pe Windows, browserul nu le recunoaște nici tipul, așa că ne uităm și la terminația numelui.
    if (/\.(heic|heif)$/i.test(file.name) || /hei[cf]/i.test(file.type)) {
      toast.error(
        "Această fotografie este în formatul HEIC (de pe iPhone), pe care site-ul nu îl poate citi. Salvați-o ca JPG și adăugați-o din nou, sau adăugați-o direct de pe telefon.",
        { duration: 15000 },
      );
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Fișierul ales nu este o imagine. Alegeți o fotografie (JPG sau PNG).");
      return;
    }
    setBusy(true);
    try {
      let shrunk: Awaited<ReturnType<typeof shrinkImage>>;
      try {
        shrunk = await shrinkImage(file);
      } catch {
        toast.error("Această imagine nu poate fi citită. Alegeți o fotografie de tip JPG sau PNG.", { duration: 15000 });
        return;
      }
      const { blob, width, height } = shrunk;
      const form = new FormData();
      form.append("file", blob, file.name.replace(/\.\w+$/, "") + (blob.type === "image/png" ? ".png" : ".jpg"));
      form.append("width", String(width));
      form.append("height", String(height));
      const res = await fetch(`/api/documente/${documentId}/imagini`, { method: "POST", body: form });
      const data = await res.json().catch(() => ({ ok: false, error: "Eroare necunoscută." }));
      if (!data.ok) {
        toast.error(data.error);
        return;
      }
      setImages((prev) => [...prev, data.image]);
      toast.success("Imaginea a fost adăugată.");
    } catch {
      toast.error("Imaginea nu a putut fi încărcată. Verificați conexiunea la internet și încercați din nou.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Sigur doriți să ștergeți această imagine?")) return;
    const res = await safely(() => deleteImage(id));
    if (!res.ok) return toast.error(res.error);
    setImages((prev) => prev.filter((i) => i.id !== id));
    toast.success(res.message);
  }

  async function cover(id: string) {
    const res = await safely(() => makeCoverImage(id));
    if (!res.ok) return toast.error(res.error);
    setImages((prev) => {
      const img = prev.find((i) => i.id === id)!;
      return [img, ...prev.filter((i) => i.id !== id)];
    });
    toast.success(res.message);
  }

  async function saveCaption(id: string, caption: string) {
    const res = await safely(() => updateImageCaption(id, caption));
    if (!res.ok) return toast.error(res.error);
    setImages((prev) => prev.map((i) => (i.id === id ? { ...i, caption } : i)));
    toast.success(res.message);
  }

  return (
    <section className="@container rounded-2xl border border-line bg-white p-5 sm:p-6">
      <h2 className="font-serif text-2xl font-bold">
        Imagini <span className="font-sans text-lg font-normal text-muted">({images.length} din {MAX})</span>
      </h2>
      <p className="mb-4 mt-1 text-ink-soft">
        Un document poate avea cel mult {MAX} imagini. <strong>Prima imagine</strong> este imaginea principală: apare
        în lista de pe site și în partea de sus a textului. Scrieți o scurtă descriere pentru fiecare imagine: apare
        sub imagine și ajută textul să fie găsit pe Google.
      </p>

      {images.length ? (
        <ul className="grid gap-4 @md:grid-cols-2 @3xl:grid-cols-3">
          {images.map((img, i) => (
            <li key={img.id} className={cn("rounded-xl border-2 p-3", i === 0 ? "border-accent" : "border-line")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.caption ?? ""} className="aspect-[4/3] w-full rounded-md object-cover" />
              {i === 0 ? (
                <p className="mt-2 flex items-center gap-1 text-base font-bold text-accent">
                  <Star className="size-5 fill-current" aria-hidden /> Imaginea principală
                </p>
              ) : null}
              {editable ? (
                <div className="mt-2 space-y-2">
                  <CaptionField initial={img.caption ?? ""} onSave={(c) => saveCaption(img.id, c)} />
                  <div className="flex flex-wrap gap-2">
                    {i !== 0 ? (
                      <Button type="button" variant="secondary" className="min-h-10 px-3 text-sm" onClick={() => cover(img.id)}>
                        <Star className="size-4" aria-hidden /> Fă-o principală
                      </Button>
                    ) : null}
                    <Button type="button" variant="danger" className="min-h-10 px-3 text-sm" onClick={() => remove(img.id)}>
                      <Trash2 className="size-4" aria-hidden /> Șterge
                    </Button>
                  </div>
                </div>
              ) : img.caption ? (
                <p className="mt-2 text-base text-muted">{img.caption}</p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border-2 border-dashed border-line p-5 text-center text-muted">
          Documentul nu are încă nicio imagine.
        </p>
      )}

      {editable && images.length < MAX ? (
        <div
          className={cn(
            "mt-5 flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors",
            dragging ? "border-accent bg-accent-soft" : "border-ink/20 bg-paper/60",
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const f = e.dataTransfer.files?.[0];
            if (f && !busy) upload(f);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload(f);
            }}
          />
          <span className="flex size-14 items-center justify-center rounded-full bg-white text-accent shadow-sm">
            <ImagePlus className="size-7" aria-hidden />
          </span>
          <Button type="button" size="lg" disabled={busy} onClick={() => inputRef.current?.click()}>
            {busy ? "Se încarcă imaginea…" : "Alege o imagine din calculator"}
          </Button>
          <p className="text-base text-muted">
            sau trageți fotografia aici cu mouse-ul. Fotografiile mari sunt micșorate automat.
            {images.length ? ` Mai puteți adăuga ${MAX - images.length === 1 ? "o imagine" : `${MAX - images.length} imagini`}.` : null}
          </p>
        </div>
      ) : editable ? (
        <p className="mt-4 text-base text-muted">
          Ați adăugat numărul maxim de imagini. Ca să puneți alta, ștergeți mai întâi una dintre ele.
        </p>
      ) : null}
    </section>
  );
}

function CaptionField({ initial, onSave }: { initial: string; onSave: (c: string) => void }) {
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const commit = () => {
    if (value.trim() === saved.trim()) return;
    setSaved(value);
    onSave(value.trim());
  };
  return (
    <div>
      <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink-soft">Ce se vede în imagine?</span>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
        }}
        placeholder="ex. Coperta volumului"
        className="w-full rounded-lg border-2 border-ink/20 px-3 py-2 text-base focus:border-accent focus:outline-none"
      />
      </label>
      {!value.trim() ? (
        <p className="mt-1 text-sm text-amber-800">Scrieți o scurtă descriere. Ajută cititorii și Google.</p>
      ) : null}
    </div>
  );
}
