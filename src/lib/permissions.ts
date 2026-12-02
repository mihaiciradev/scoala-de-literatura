import type { DocumentStatus, Role } from "@/generated/prisma/enums";

export type PermUser = { id: string; role: Role };
export type PermDoc = {
  status: DocumentStatus;
  authorId: string;
  correctorId: string | null;
  typesetterId: string | null;
};

export function isAdmin(u: PermUser) {
  return u.role === "ADMIN";
}

/** Cine poate vedea documentul în panou. */
export function canView(u: PermUser, d: PermDoc) {
  if (isAdmin(u) || d.authorId === u.id) return true;
  if (u.role === "CORRECTOR") return d.status === "IN_REVIEW" || d.correctorId === u.id;
  if (u.role === "TYPESETTER")
    return d.status === "IN_LAYOUT" || d.status === "PUBLISHED" || d.typesetterId === u.id;
  return false;
}

/** Cine poate modifica textul documentului în acest moment. */
export function canEdit(u: PermUser, d: PermDoc) {
  if (isAdmin(u)) return d.status !== "PUBLISHED";
  if (d.authorId === u.id && (d.status === "DRAFT" || d.status === "RETURNED")) return true;
  if (u.role === "CORRECTOR" && d.status === "IN_REVIEW" && d.correctorId === u.id) return true;
  if (u.role === "TYPESETTER" && d.status === "IN_LAYOUT" && d.typesetterId === u.id) return true;
  return false;
}

export type WorkflowAction =
  | "submit"
  | "withdraw"
  | "claim_review"
  | "release_review"
  | "return_to_author"
  | "send_to_layout"
  | "claim_layout"
  | "release_layout"
  | "return_to_review"
  | "publish"
  | "unpublish"
  | "delete";

/** Acțiunile permise utilizatorului pentru document, în starea curentă. */
export function allowedActions(u: PermUser, d: PermDoc): WorkflowAction[] {
  const admin = isAdmin(u);
  const author = d.authorId === u.id;
  const out: WorkflowAction[] = [];

  switch (d.status) {
    case "DRAFT":
    case "RETURNED":
      if (author || admin) out.push("submit", "delete");
      break;
    case "IN_REVIEW": {
      const mine = u.role === "CORRECTOR" && d.correctorId === u.id;
      if (author && !d.correctorId) out.push("withdraw");
      if ((u.role === "CORRECTOR" || admin) && !d.correctorId) out.push("claim_review");
      if (mine || admin) out.push("send_to_layout", "return_to_author");
      if (mine || (admin && d.correctorId)) out.push("release_review");
      break;
    }
    case "IN_LAYOUT": {
      const mine = u.role === "TYPESETTER" && d.typesetterId === u.id;
      if ((u.role === "TYPESETTER" || admin) && !d.typesetterId) out.push("claim_layout");
      if (mine || admin) out.push("publish", "return_to_review");
      if (mine || (admin && d.typesetterId)) out.push("release_layout");
      break;
    }
    case "PUBLISHED":
      if (u.role === "TYPESETTER" || admin) out.push("unpublish");
      break;
  }
  if (admin && !out.includes("delete")) out.push("delete");
  return out;
}
