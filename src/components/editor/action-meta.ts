import type { WorkflowAction } from "@/lib/permissions";

export type ActionMeta = {
  label: string;
  description: string;
  variant: "primary" | "secondary" | "danger" | "success";
  confirm?: { title: string; text: string; yes: string };
  /** Un anunț important, într-un chenar separat în fereastra de confirmare. */
  notice?: { title: string; text: string };
  note?: { required: boolean; label: string; placeholder: string };
};

export const ACTION_META: Record<WorkflowAction, ActionMeta> = {
  submit: {
    label: "Trimite la corectură",
    description:
      "Când ați terminat de scris. Documentul pleacă la un corector și nu îl veți mai putea modifica până nu vă este returnat.",
    variant: "primary",
    confirm: {
      title: "Trimiteți documentul la corectură?",
      text: "După trimitere, documentul va fi citit de un corector. Nu îl veți mai putea modifica decât dacă vi-l trimite înapoi.",
      yes: "Da, trimite la corectură",
    },
    notice: {
      title: "Fiecare autor răspunde pentru ce publică.",
      text: "Textul trebuie să respecte regulile revistei. Redacția își rezervă dreptul de a respinge lucrările care nu respectă regulamentul sau etica revistei.",
    },
    note: { required: false, label: "Mesaj pentru corector (opțional)", placeholder: "De exemplu: vă rog să verificați mai ales punctuația." },
  },
  withdraw: {
    label: "Retrage de la corectură",
    description:
      "Aduceți documentul înapoi la dumneavoastră, ca să-l mai modificați. Se poate doar cât timp niciun corector nu l-a preluat.",
    variant: "secondary",
    confirm: {
      title: "Retrageți documentul?",
      text: "Documentul va redeveni ciornă. Va trebui să-l trimiteți din nou la corectură când sunteți gata.",
      yes: "Da, retrage documentul",
    },
  },
  claim_review: {
    label: "Preiau documentul pentru corectură",
    description:
      "Documentul devine al dumneavoastră pentru corectură. Ceilalți corectori vor vedea că vă ocupați de el.",
    variant: "primary",
  },
  release_review: {
    label: "Renunț la acest document",
    description:
      "Documentul revine în lista comună și îl poate prelua alt corector. Corecturile salvate deja rămân.",
    variant: "secondary",
    confirm: {
      title: "Renunțați la corectarea documentului?",
      text: "Documentul va reveni în lista „Așteaptă un corector”. Modificările salvate nu se pierd.",
      yes: "Da, renunț",
    },
  },
  send_to_layout: {
    label: "Trimite la tehnoredactare",
    description: "Textul este corectat și bun de publicat. Pleacă la tehnoredactor, care îl va pregăti și publica.",
    variant: "success",
    confirm: {
      title: "Trimiteți documentul la tehnoredactare?",
      text: "Confirmați că ați terminat corectura. După trimitere nu veți mai putea modifica textul.",
      yes: "Da, trimite la tehnoredactare",
    },
    note: { required: false, label: "Mesaj pentru tehnoredactor (opțional)", placeholder: "De exemplu: imaginea a doua trebuie pusă prima." },
  },
  return_to_author: {
    label: "Trimite înapoi autorului",
    description: "Dacă autorul trebuie să mai lucreze la text. Scrieți-i ce anume trebuie să modifice.",
    variant: "secondary",
    confirm: {
      title: "Trimiteți documentul înapoi autorului?",
      text: "Autorul va vedea mesajul dumneavoastră și va putea modifica textul. Apoi îl va retrimite la corectură.",
      yes: "Da, trimite înapoi autorului",
    },
    note: {
      required: true,
      label: "Mesajul pentru autor (obligatoriu)",
      placeholder: "Scrieți aici ce trebuie să modifice autorul…",
    },
  },
  claim_layout: {
    label: "Preiau documentul pentru tehnoredactare",
    description: "Documentul devine al dumneavoastră. Ceilalți tehnoredactori vor vedea că vă ocupați de el.",
    variant: "primary",
  },
  release_layout: {
    label: "Renunț la acest document",
    description: "Documentul revine în lista comună și îl poate prelua alt tehnoredactor.",
    variant: "secondary",
    confirm: {
      title: "Renunțați la tehnoredactarea documentului?",
      text: "Documentul va reveni în lista „Așteaptă un tehnoredactor”. Modificările salvate nu se pierd.",
      yes: "Da, renunț",
    },
  },
  publish: {
    label: "Publică pe site",
    description: "Documentul apare pe site și îl poate citi oricine.",
    variant: "success",
    confirm: {
      title: "Publicați documentul pe site?",
      text: "Documentul va fi vizibil imediat pentru toți vizitatorii. Dacă este nevoie, îl puteți retrage mai târziu.",
      yes: "Da, publică acum",
    },
  },
  return_to_review: {
    label: "Trimite înapoi la corectură",
    description: "Dacă textul mai are greșeli. Scrieți corectorului ce trebuie verificat.",
    variant: "secondary",
    confirm: {
      title: "Trimiteți documentul înapoi la corectură?",
      text: "Documentul se întoarce la corector, împreună cu mesajul dumneavoastră.",
      yes: "Da, trimite înapoi la corectură",
    },
    note: {
      required: true,
      label: "Mesajul pentru corector (obligatoriu)",
      placeholder: "Scrieți aici ce trebuie verificat sau corectat…",
    },
  },
  unpublish: {
    label: "Retrage de pe site",
    description:
      "Documentul dispare de pe site și revine la tehnoredactare, unde poate fi modificat și publicat din nou.",
    variant: "danger",
    confirm: {
      title: "Retrageți documentul de pe site?",
      text: "Cititorii nu îl vor mai putea vedea până când nu este publicat din nou.",
      yes: "Da, retrage de pe site",
    },
  },
  delete: {
    label: "Șterge documentul",
    description: "Documentul și imaginile lui sunt șterse definitiv.",
    variant: "danger",
    confirm: {
      title: "Ștergeți definitiv documentul?",
      text: "Documentul, imaginile și istoricul lui vor fi șterse pentru totdeauna. Această acțiune NU poate fi anulată.",
      yes: "Da, șterge definitiv",
    },
  },
};
