import type { Metadata } from "next";
import { Prezentare } from "./prezentare";

/**
 * Prezentarea platformei pentru redacție (de arătat pe ecran, ca un PowerPoint).
 * Nu apare în meniuri și nici pe Google.
 */
export const metadata: Metadata = {
  title: "Prezentarea platformei",
  robots: { index: false, follow: false },
};

export default function PresentationPage() {
  return <Prezentare />;
}
