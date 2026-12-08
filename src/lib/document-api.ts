import type { ActionResult, SavePayload, SaveResult } from "@/lib/document-ops";
import type { WorkflowAction } from "@/lib/permissions";

/*
 * Apelurile din browser pentru salvare și pentru trimiterea documentului mai departe.
 * Folosesc rute cu adresă fixă, deci merg și după ce publicăm o versiune nouă a site-ului
 * cât timp pagina era deschisă. Nu aruncă niciodată erori: întorc mereu un mesaj clar.
 */

const NETWORK_ERROR = "Nu s-a putut lua legătura cu site-ul. Verificați conexiunea la internet și încercați din nou.";

async function post<T extends { ok: boolean }>(url: string, body: unknown): Promise<T | { ok: false; error: string }> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as T | { ok: false; error: string } | null;
    if (data && typeof data.ok === "boolean") return data;
    return { ok: false, error: "Site-ul nu a răspuns cum trebuie. Încercați din nou peste câteva secunde." };
  } catch {
    return { ok: false, error: NETWORK_ERROR };
  }
}

export function saveDocumentRequest(
  id: string,
  payload: SavePayload,
  baseUpdatedAt: string,
  windowId: string,
): Promise<SaveResult> {
  return post<SaveResult>(`/api/documente/${encodeURIComponent(id)}/salvare`, { payload, baseUpdatedAt, windowId });
}

export function workflowActionRequest(id: string, action: WorkflowAction, note: string): Promise<ActionResult> {
  return post<ActionResult>(`/api/documente/${encodeURIComponent(id)}/actiune`, { action, note });
}
