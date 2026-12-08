import Image, { type StaticImageData } from "next/image";
import { cn } from "./ui";
import almajan from "@/assets/echipa/almajan.jpeg";
import anaRadu from "@/assets/echipa/ana_radu.jpeg";
import anisoara from "@/assets/echipa/anisoara.jpeg";
import casandraBerariu from "@/assets/echipa/casandra_berariu.jpeg";
import cristinaDiaconita from "@/assets/echipa/cristina_diaconita.jpeg";
import eugen from "@/assets/echipa/eugen.jpeg";
import mariana from "@/assets/echipa/marina.jpeg";
import marianaPaslea from "@/assets/echipa/mariana_paslea.jpeg";
import marioaraRus from "@/assets/echipa/marioara_rus.png";
import mihaiCira from "@/assets/echipa/mihai_cira.png";
import mirelaDorcescu from "@/assets/echipa/mirela_dorcescu.jpeg";
import monicaCondan from "@/assets/echipa/monica_condan.jpeg";
import ticuLeontescu from "@/assets/echipa/ticu_leontescu.jpeg";

/**
 * Fotografiile echipei (toate pătrate). Pentru o fotografie nouă: puneți fișierul în src/assets/echipa,
 * îl importați mai sus și îl adăugați aici, cu numele scris exact ca în src/lib/revista.ts.
 * `apropiere` mărește puțin fotografiile în care chipul e mic sau departe de centru.
 */
const FOTOGRAFII: Record<string, { src: StaticImageData; apropiere?: string }> = {
  "Anișoara-Violeta Cîra": { src: anisoara },
  "Silvia-Gabriela Almăjan": { src: almajan },
  "Ana-Maria Radu": { src: anaRadu },
  "Casandra Andreea Berariu": { src: casandraBerariu, apropiere: "object-[center_18%]" },
  "Cristina Diaconița": { src: cristinaDiaconita },
  "Eugen Dorcescu": { src: eugen, apropiere: "scale-[1.35] origin-[45%_12%]" },
  "Mariana Anghel": { src: mariana },
  "Mariana Pâșlea": { src: marianaPaslea, apropiere: "object-[center_30%]" },
  "Marioara Rus": { src: marioaraRus },
  "Mihai Cîra": { src: mihaiCira },
  "Mirela-Ioana Dorcescu": { src: mirelaDorcescu },
  "Monica M. Condan": { src: monicaCondan, apropiere: "scale-[1.4] origin-[35%_18%]" },
  "Ticu Leontescu": { src: ticuLeontescu },
};

export const areFotografie = (nume: string) => nume in FOTOGRAFII;

const initiale = (nume: string) =>
  nume
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

/**
 * Fotografia unei persoane din echipă, decupată pătrat (sau rotund, cu `rounded-full`).
 * Dacă persoana nu are încă fotografie, arată inițialele, pe același fond.
 * Mărimea și colțurile vin din `className`; `initialeClass` dă mărimea literelor.
 */
export function Portret({
  nume,
  className,
  initialeClass = "text-lg",
  sizes = "96px",
  alt = "",
  preload = false,
}: {
  nume: string;
  className?: string;
  initialeClass?: string;
  sizes?: string;
  alt?: string;
  preload?: boolean;
}) {
  const foto = FOTOGRAFII[nume];
  return (
    <span
      className={cn(
        "relative isolate inline-flex shrink-0 items-center justify-center overflow-hidden bg-accent-soft",
        className,
      )}
      aria-hidden={foto && alt ? undefined : true}
    >
      {foto ? (
        <Image
          src={foto.src}
          alt={alt}
          fill
          sizes={sizes}
          placeholder="blur"
          preload={preload}
          className={cn("object-cover", foto.apropiere)}
        />
      ) : (
        <span className={cn("font-serif font-bold tracking-wide text-accent-dark/80", initialeClass)}>
          {initiale(nume) || "?"}
        </span>
      )}
    </span>
  );
}
