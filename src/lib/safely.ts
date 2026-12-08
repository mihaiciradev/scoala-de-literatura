/**
 * Rulează o acțiune de server fără ca o eroare neprevăzută să ducă la o pagină de eroare.
 * Cel mai des, eroarea apare când site-ul a fost actualizat cât timp pagina era deschisă:
 * atunci o reîncărcare a paginii rezolvă problema.
 */
export async function safely<T extends { ok: boolean }>(call: () => Promise<T>): Promise<T | { ok: false; error: string }> {
  try {
    return await call();
  } catch (err) {
    console.error(err);
    return {
      ok: false,
      error:
        "Nu s-a putut face această modificare. Reîncărcați pagina (site-ul a fost probabil actualizat între timp) și încercați din nou.",
    };
  }
}
