/**
 * Datele revistei: număr, editorial, sumar, redacție, contact.
 * Totul se modifică aici, într-un singur loc; prima pagină, subsolul și pagina „Echipa” se actualizează singure.
 */

const colator = new Intl.Collator("ro");
const numeDeFamilie = (nume: string) => nume.trim().split(/\s+/).at(-1) ?? nume;

/** Compară două nume după numele de familie (ultimul cuvânt), apoi după prenume. */
const comparaNume = (a: string, b: string) =>
  colator.compare(numeDeFamilie(a), numeDeFamilie(b)) || colator.compare(a, b);

/** Ordonează alfabetic o listă de nume, după numele de familie. */
export function alfabetic(nume: string[]): string[] {
  return [...nume].sort(comparaNume);
}

export const REVISTA = {
  periodicitate: "Revistă trimestrială",
  oras: "Timișoara",
  an: "Anul I",
  numar: "Nr. 1",

  /**
   * Cuvântul de deschidere. Pe prima pagină apare primul paragraf; textul întreg se deschide într-o fereastră.
   * Titlurile de cărți se scriu între steluțe (*titlu*) și apar cu litere înclinate.
   */
  editorial: {
    titlu: "Cuvânt de deschidere",
    paragrafe: [
      "Această revistă, intitulată chiar „Școala de literatură”, reprezintă actualul proiect comun al membrilor Școlii de literatură „Eugen Dorcescu-80” din Timișoara. Așadar, revista este oglinda unui mod de a te dedica literaturii, oferind modele și suport pentru afirmarea și consacrarea celor cu aspirația de a evolua în relație cu cei mai experimentați în acest vast domeniu.",
      "Toți cei implicați în realizarea primului număr al revistei sunt membri ai Școlii de literatură „Eugen Dorcescu-80”. Ca orice școală umanistă, de literatură sau de lingvistică, aceasta s-a construit în jurul unei personalități cu expertiză în studiile filologice: dr. Eugen Dorcescu, scriitor important pe plan național și foarte apreciat în mediile spaniole și hispanice. Este impresionant modul cum Eugen Dorcescu, poet, prozator, eseist, traducător și editor, s-a implicat, cu o debordantă energie, în instruirea, călăuzirea și supravegherea creațiilor unui grup de aderenți la poetica sa. La baza formării acestuia au stat respectul pentru competențele Maestrului de îndrumare și editare a operelor scrise sub stricta sa supraveghere, precum și de promovare a discipolilor săi în spațiul literaturii autentice. Evenimentul întemeierii Școlii a avut loc în 15 iunie 2021, într-o zi în care îl sărbătoream online pe Mihai Eminescu, în plină pandemie. Atunci, la inițiativa Doamnei Conf. univ. dr. Mirela-Ioana Dorcescu, un număr de foști studenți și apropiați colaboratori ai săi au decis să-și unească forțele pentru a realiza un volum omagial dedicat Poetului Eugen Dorcescu la a 80-a aniversare. A urmat o activitate intensă de concepție, repartizare de teme, elaborare, preluare, publicare de materiale în paginile de cultură ale ziarului „Timișoara”, unde au fost găzduite producțiile membrilor Școlii de către generosul scriitor și jurnalist Petru Vasile Tomoiagă. Primul proiect a fost finalizat cu succes, astfel încât, în 31 decembrie 2021, a văzut lumina tiparului volumul omagial intitulat *Eugen Dorcescu în „Timișoara”*, la Editura Mirton.",
      "Au urmat numeroase alte proiecte culturale, de anvergură națională sau internațională, în care modul cum s-au achitat de sarcinile încredințate fiecăruia în parte membrii Școlii de literatură „Eugen Dorcescu-80” a contribuit la întărirea coeziunii acestei comunități, tot mai proeminente prin acumularea de experiență și de realizări. Un elocvent bilanț al trudei și al împlinirilor literare, după trei ani și jumătate de ucenicie în această instituție creată ad-hoc, într-un context aniversar, dar care și-a croit un destin în literatura română actuală, a fost publicat în cartea coordonată de Monica M. Condan, intitulată *Școala de literatură „Eugen Dorcescu-80”* și apărută la Editura Waldpress din Timișoara, în 2024. Au fost descrise acolo modul cum funcționează această Școală, principiile guvernante (determinarea de a duce orice proiect la bun sfârșit, spiritul de instituție culturală, formativă și educativă, exigența etc.), modelul adoptat (cel al cavalerilor Mesei Rotunde, în care toți sunt egali, nu există concurență cu ceilalți, ci doar cu sine, și singura autoritate acceptată este cea profesională) și un scurt istoric al activităților desfășurate. În diverse locații, la UVT, la cafeneaua („literară”) VIVIANI și, în cele din urmă, în camera de zi din locuința soților Eugen și Mirela-Ioana Dorcescu, s-au organizat, lunar sau la intervale mai mari, întâlniri (cu un program riguros) ale celor din Școală. La masa rotundă, moderator era întotdeauna Mirela-Ioana Dorcescu, foarte atentă să nu neglijeze pe nimeni în caruselul intervențiilor, dar și să-și expună propriile idei. Eugen Dorcescu ținea prelegeri de poetică, estetică, istorie literară, sociologie literară etc., prezenta instrumente de critică pe care le concepea și le punea în aplicare însăși Domnia sa. Aveau loc lansări de cărți, recitaluri de poezie, sesiuni omagiale sau comemorative etc. Ședințele se încheiau cu stabilirea și distribuția temelor de cercetare și a termenelor finale până la care acestea trebuiau elaborate și predate, a proiectelor pe termen scurt și lung etc.",
      "După ce am pus la punct ceea ce a rezultat din munca noastră vigilent vegheată de mentori (întotdeauna ultimul cuvânt l-a avut Eugen Dorcescu!), articolele noastre au fost publicate în reviste, print sau online („Portal Măiastra”, „Coloana infinitului”, „Vatra veche”, „Actualitatea literară”, „Cronica veche”, „Scriptor”, „Armonii culturale”, „Meridianul Timișoara”, „Bumerang literar”, „Luceafărul”, „Melidonium” etc.), iar cărțile, ce nu au întârziat să-și facă apariția, la edituri partenere din Timișoara (Mirton, Eurostampa și Waldpress). Mai cu seamă cărțile noastre au beneficiat de o receptare critică de cel mai înalt nivel (a se vedea cronicile semnate de Zenovie Cârlugea, Al. Florin Țene, Iulian Chivu, Constantin Stancu, Elisabeta Bogățan, Florin-Corneliu Popovici ș.a.).",
      "Date fiind cele expuse, am considerat și am decis că este momentul să avem propria revistă a Școlii de literatură „Eugen Dorcescu-80”. Acum, când se împlinesc cinci ani și jumătate de activitate neîntreruptă, cu notabile realizări comune în 2026 (a se vedea amplele volume colective: *Despre opera lui Eugen Dorcescu II*, coord. Mirela-Ioana Dorcescu, Timișoara: Waldpress, și *Sub vraja Bonanzei*, coord. Anișoara-Violeta Cîra, Timișoara: Waldpress), competențele dobândite și dovedite de membrii Școlii de literatură îi îndreptățesc să-și asume un asemenea proiect. Ei își pot onora statutul într-o redacție, pot scrie articole, studii, eseuri de calitate, pot susține rubrici permanente. De asemenea, asigură ei înșiși tehnoredactarea și corectura revistei și se ocupă de difuzarea sa online.",
      "Așa cum am precizat, primul număr este realizat integral de membrii Școlii de literatură „Eugen Dorcescu-80” și îi este dedicat mentorului nostru la împlinirea vârstei de 85 de ani. Începând cu numărul următor, vom solicita colaborări în țară și în străinătate. Suntem conștienți de miza acestei întreprinderi editoriale și pregătiți să înaintăm pe drumul ales, oricât de dificil ar fi urcușul în continuare.",
    ],
    /** Încheierea editorialului; apare și sub primul paragraf, pe prima pagină. */
    moto: "Per aspera ad astra!",
    /** Link afișat imediat sub moto; se deschide într-un tab nou. */
    despreNoi: {
      text: "Despre noi (Zenovie Cârlugea - UZPR)",
      url: "https://uzprcarasseverin.org/2022/11/12/scoala-de-literatura-de-la-timisoara-confrerie-de-spirite-alese/",
    },
    autor: "Anișoara-Violeta Cîra",
    rol: "Director",
  },

  /** Macheta revistei (opera de pe copertă). Fotografia ei, src/assets/statuie.webp, este mascota site-ului. */
  macheta: {
    titlu: "Clepsidra",
    autor: "Remus Irimescu",
    credit: "Clepsidra, sculptura lui Remus Irimescu",
  },

  /** Cine a făcut site-ul (apare în subsolul fiecărei pagini). */
  platforma: {
    nume: "Mihai Cîra",
    url: "https://www.mihaic.me",
    firma: "WebbingHUB",
    firmaUrl: "https://www.webbinghub.io",
  },

  /** Sumarul numărului curent. `categorie` = adresa categoriei de pe site, dacă există. Numele se ordonează singure alfabetic. */
  sumar: ([
    { nr: "I", titlu: "Editorial", autori: ["Anișoara-Violeta Cîra"], categorie: "editorial" },
    {
      nr: "II",
      titlu: "Cronică literară",
      categorie: "cronica",
      autori: [
        "Silvia-Gabriela Almăjan",
        "Monica M. Condan",
        "Mariana Pâșlea",
        "Anișoara-Violeta Cîra",
        "Mirela-Ioana Dorcescu",
        "Mariana Anghel",
        "Casandra Andreea Berariu",
      ],
      sub: [{ titlu: "Semnalări, note de lectură", autori: ["Ana-Maria Radu"], categorie: "note-de-lectura" }],
    },
    { nr: "III", titlu: "Eseu", autori: ["Mariana Anghel"], categorie: "eseu" },
    {
      nr: "IV",
      titlu: "Creație literară",
      detaliu: "poezie, proză scurtă",
      autori: ["Ticu Leontescu", "Mariana Pâșlea", "Eugen Dorcescu", "Marioara Rus", "Monica M. Condan"],
      categorie: "poezie",
    },
    { nr: "V", titlu: "Traduceri", autori: ["Monica M. Condan", "Elisabeta Bogățan"] },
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
  ] as SumarSectiune[]).map((s) => ({
    ...s,
    autori: alfabetic(s.autori),
    sub: s.sub?.map((x) => ({ ...x, autori: alfabetic(x.autori) })),
    rubrici: s.rubrici && [...s.rubrici].sort((a, b) => comparaNume(a.autor, b.autor)),
  })),

  /**
   * Colectivul de redacție, în ordinea în care apare pe site (prima pagină și pagina „Echipa” folosesc aceeași listă).
   * `conducere: true` = funcțiile de conducere, afișate mai mare. `cuDescriere: true` = pe pagina „Echipa” apare cu fișa întreagă.
   * Funcțiile fără nume nu apar pe site.
   * În interiorul fiecărei funcții, numele se ordonează singure alfabetic.
   */
  redactie: ([
    { functie: "Director", conducere: true, nume: ["Anișoara-Violeta Cîra"] },
    { functie: "Directori onorifici", conducere: true, nume: ["Eugen Dorcescu", "Mirela-Ioana Dorcescu"] },
    { functie: "Redactor-șef", conducere: true, nume: ["Mariana Anghel"] },
    { functie: "Secretar general de redacție", conducere: true, nume: ["Casandra Andreea Berariu"] },
    {
      functie: "Redactori",
      nume: [
        "Ana-Maria Radu",
        "Cristina Diaconița",
        "Mariana Pâșlea",
        "Marioara Rus",
        "Monica M. Condan",
        "Silvia-Gabriela Almăjan",
        "Ticu Leontescu",
      ],
    },
    { functie: "Corectori", nume: ["Anișoara-Violeta Cîra", "Casandra Andreea Berariu"] },
    { functie: "Tehnoredactor", nume: [] },
    { functie: "Grafician", nume: [] },
    { functie: "Fotograf", nume: [] },
    { functie: "Platformă & tehnologie", cuDescriere: true, nume: ["Mihai Cîra"] },
  ] as { functie: string; conducere?: boolean; cuDescriere?: boolean; nume: string[] }[])
    .filter((r) => r.nume.length)
    .map((r) => ({ ...r, nume: alfabetic(r.nume) })),

  /**
   * Ce face fiecare și unde i se poate scrie (apare pe pagina „Echipa”).
   * Fotografiile sunt în src/assets/echipa și se leagă de nume în src/components/portret.tsx.
   */
  persoane: {
    "Anișoara-Violeta Cîra": {
      descriere: "Conduce revista, semnează editorialul și face parte din echipa de corectori.",
      email: "cira_anisoara@yahoo.com",
    },
    "Eugen Dorcescu": {
      descriere:
        "Mentorul Școlii de literatură „Eugen Dorcescu-80”. Primul număr al revistei îi este dedicat, la împlinirea vârstei de 85 de ani.",
      link: { text: "Pagina Wikipedia", url: "https://ro.wikipedia.org/wiki/Eugen_Dorcescu" },
    },
    "Mirela-Ioana Dorcescu": {
      descriere: "Semnează rubrica permanentă „Semiotica literară” și cronică literară.",
      email: "mirela.borchin@e-uvt.ro",
    },
    "Mariana Anghel": {
      descriere: "Coordonează munca redacției la fiecare număr al revistei.",
      email: "marina21anghel@gmail.com",
    },
    "Casandra Andreea Berariu": {
      descriere:
        "Ține legătura dintre autori și redacție, face parte din echipa de corectori și semnează rubrica permanentă „Proza Mirelei-Ioana Dorcescu”.",
    },
    "Mihai Cîra": {
      descriere: "A construit platforma online a revistei și se ocupă de partea tehnică a site-ului.",
      link: { text: "www.mihaic.me", url: "https://www.mihaic.me" },
    },
  } as Record<string, { descriere?: string; email?: string; link?: { text: string; url: string } }>,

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
