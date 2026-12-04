import { OG_SIZE, ogCard } from "@/lib/og-card";
import { SITE_NAME } from "@/lib/site";

export const alt = SITE_NAME;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    title: "Cronici, eseuri, poezie și proză",
    kicker: "Revistă trimestrială de literatură · Timișoara",
    byline: "Editoriale, recenzii, interviuri, evocări",
  });
}
