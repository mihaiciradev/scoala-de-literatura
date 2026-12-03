"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteImage, makeCoverImage, updateImageCaption } from "@/app/actions/documents";
import { Button, Tip, cn } from "../ui";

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
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onImagesChange?.(images);
  }, [images, onImagesChange]);

  async function upload(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Fișierul ales nu este o imagine. Alegeți o fotografie (JPG sau PNG).");
      return;
    }
    setBusy(true);
    try {
      const { blob, width, height } = await shrinkImage(file);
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
    const res = await deleteImage(id);
    if (!res.ok) return toast.error(res.error);
    setImages((prev) => prev.filter((i) => i.id !== id));
    toast.success(res.message);
  }

  async function cover(id: string) {
    const res = await makeCoverImage(id);
    if (!res.ok) return toast.error(res.error);
    setImages((prev) => {
      const img = prev.find((i) => i.id === id)!;
      return [img, ...prev.filter((i) => i.id !== id)];
    });
    toast.success(res.message);
  }

  async function saveCaption(id: string, caption: string) {
    const res = await updateImageCaption(id, caption);
    if (!res.ok) return toast.error(res.error);
    setImages((prev) => prev.map((i) => (i.id === id ? { ...i, caption } : i)));
    toast.success(res.message);
  }

  return (
    <section className="rounded-xl border border-line bg-white p-5">
      <h2 className="font-serif text-2xl font-bold">
        Imagini <span className="font-sans text-lg font-normal text-muted">({images.length} din {MAX})</span>
      </h2>
      <p className="mb-4 mt-1 text-ink-soft">
        Un document poate avea cel mult {MAX} imagini. <strong>Prima imagine</strong> este imaginea principală: apare
        în lista de pe site și în partea de sus a textului. Scrieți o scurtă descriere pentru fiecare imagine: apare
        sub imagine și ajută textul să fie găsit pe Google.
      </p>

      {images.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {images.map((img, i) => (
            <li key={img.id} className={cn("rounded-lg border-2 p-3", i === 0 ? "border-accent" : "border-line")}>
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
        <div className="mt-4 space-y-3">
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
          <Button type="button" variant="secondary" disabled={busy} onClick={() => inputRef.current?.click()}>
            <ImagePlus className="size-5" aria-hidden />
            {busy ? "Se încarcă imaginea…" : "Adaugă o imagine din calculator"}
          </Button>
          <Tip>Fotografiile mari sunt micșorate automat. Nu trebuie să le pregătiți dinainte.</Tip>
        </div>
      ) : null}
    </section>
  );
}

function CaptionField({ initial, onSave }: { initial: string; onSave: (c: string) => void }) {
  const [value, setValue] = useState(initial);
  const changed = value !== initial;
  return (
    <div className="flex gap-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Ce se vede în imagine? (ex. Coperta volumului)"
        className="min-w-0 flex-1 rounded-md border-2 border-ink/20 px-2 py-1.5 text-base"
        aria-label="Descrierea imaginii"
      />
      {changed ? (
        <Button type="button" className="min-h-10 px-3 text-sm" onClick={() => onSave(value)}>
          Salvează
        </Button>
      ) : null}
    </div>
  );
}
