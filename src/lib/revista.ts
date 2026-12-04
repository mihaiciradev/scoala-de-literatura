/**
 * Datele revistei: număr, editorial, sumar, redacție, contact.
 * Totul se modifică aici, într-un singur loc; prima pagină, subsolul și pagina „Echipa” se actualizează singure.
 */

export const REVISTA = {
  periodicitate: "Revistă trimestrială",
  oras: "Timișoara",
  an: "Anul I",
  numar: "Nr. 1",

  editorial: {
    titlu: "Cuvânt de deschidere",
    paragrafe: [
      "Această revistă s-a născut din dragoste pentru cuvânt.",
      "Școala de Literatură este locul unde se întâlnesc studenții, elevii și scriitorii, unde poezia se întâlnește cu proza, critica literară cu semiotica, iar literatura cu teologia.",
      "Bine ați venit în Școala noastră!",
    ],
    autor: "Anișoara-Violeta Cîra",
    rol: "Director",
  },

  /** Macheta revistei (opera de pe copertă). */
  macheta: { titlu: "Clepsidra", material: "bronz", autor: "Remus Irimescu" },

  /** Sumarul numărului curent. `categorie` = adresa categoriei de pe site, dacă există. */
  sumar: [
    { nr: "I", titlu: "Editorial", autori: ["Anișoara-Violeta Cîra"], categorie: "editorial" },
    {
      nr: "II",
      titlu: "Cronică literară",
      categorie: "cronica",
      autori: [
        "Silvia-Gabriela Almăjan",
        "Monica Condan",
        "Mariana Pâșlea",
        "Anișoara-Violeta Cîra",
        "Mirela-Ioana Dorcescu",
        "Marina Anghel",
        "Casandra Andreea Berariu",
      ],
      sub: [{ titlu: "Semnalări, note de lectură", autori: ["Ana-Maria Radu Popovici"], categorie: "note-de-lectura" }],
    },
    { nr: "III", titlu: "Eseu", autori: ["Florin-Corneliu Popoviciu"], categorie: "eseu" },
    {
      nr: "IV",
      titlu: "Creație literară",
      detaliu: "poezie, proză scurtă",
      autori: ["Ticu Leontescu", "George Șerban", "Eugen Dorcescu", "Mărioara Rus", "Monica Condan"],
      categorie: "poezie",
    },
    { nr: "V", titlu: "Traduceri", autori: ["Monica Condan", "Elisabeta Bogățan"] },
    {
      nr: "VI",
      titlu: "Rubrici permanente",
      autori: [],
      rubrici: [
        { titlu: "Semiotica literară", autor: "Mirela-Ioana Dorcescu" },
        { titlu: "Glosse la poezia sacrului", autor: "Ticu Leontescu" },
        { titlu: "Proza Mirelei-Ioana Dorcescu", autor: "Casandra Andreea Berariu" },
      ],
    },
    {
      nr: "VII",
      titlu: "Varia",
      detaliu: "interviuri, evocări, evenimente cultural-artistice",
      autori: [],
      categorie: "interviu",
    },
  ] as SumarSectiune[],

  /** Colectivul de redacție. Funcțiile fără nume nu sunt afișate pe site. */
  redactie: [
    { functie: "Director", nume: ["Anișoara-Violeta Cîra"] },
    { functie: "Directori onorifici", nume: ["Eugen Dorcescu", "Mirela-Ioana Dorcescu"] },
    { functie: "Redactor-șef", nume: ["Marina Anghel"] },
    { functie: "Secretar de redacție", nume: ["Casandra Andreea Berariu"] },
    {
      functie: "Redactori",
      nume: [
        "Ana-Maria Radu Popovici",
        "Cristina Diaconița",
        "Mariana Pâșlea",
        "Mărioara Rus",
        "Monica Condan",
        "Silvia-Gabriela Almăjan",
        "Ticu Leontescu",
      ],
    },
    { functie: "Corectori", nume: ["Anișoara-Violeta Cîra", "Casandra Andreea Berariu"] },
    { functie: "Tehnoredactor", nume: [] },
    { functie: "Grafician", nume: [] },
    { functie: "Fotograf", nume: [] },
  ] as { functie: string; nume: string[] }[],

  /** Pagina „Echipa”. Fără fotografii deocamdată (se afișează inițialele). */
  echipa: [
    {
      nume: "Anișoara-Violeta Cîra",
      functie: "Director",
      descriere: "Conduce revista, semnează editorialul și face parte din echipa de corectori.",
      email: "cira_anisoara@yahoo.com",
    },
    {
      nume: "Eugen Dorcescu",
      functie: "Director onorific",
      descriere: "Director onorific al revistei; semnează creație literară în primul număr.",
    },
    {
      nume: "Mirela Borchin",
      functie: "Director onorific",
      descriere: "Director onorific al revistei.",
      email: "mirela.borchin@e-uvt.ro",
    },
    {
      nume: "Marina Anghel",
      functie: "Redactor-șef",
      descriere: "Coordonează munca redacției la fiecare număr al revistei.",
      email: "marina21anghel@gmail.com",
    },
  ] as { nume: string; functie: string; descriere: string; email?: string }[],

  contact: {
    adresa: "Gh. Lazăr nr. 34, et. 7, ap. 62",
    localitate: "Timișoara, jud. Timiș",
    codPostal: "300386",
    emailuri: ["mirela.borchin@e-uvt.ro", "cira_anisoara@yahoo.com", "marina21anghel@gmail.com"],
  },
};

export type SumarSectiune = {
  nr: string;
  titlu: string;
  detaliu?: string;
  autori: string[];
  categorie?: string;
  sub?: { titlu: string; autori: string[]; categorie?: string }[];
  rubrici?: { titlu: string; autor: string }[];
};

/** „Revistă trimestrială • Timișoara • Anul I • Nr. 1” */
export const REVISTA_LINIE = [REVISTA.periodicitate, REVISTA.oras, REVISTA.an, REVISTA.numar].join(" • ");
