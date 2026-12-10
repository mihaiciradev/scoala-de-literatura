/**
 * Numele cu care apare autorul unui text: numele subprofilului, dacă textul are unul,
 * altfel numele contului care l-a scris.
 */
export function bylineOf(d: { author: { name: string }; subprofile?: { name: string } | null }) {
  return d.subprofile?.name ?? d.author.name;
}
