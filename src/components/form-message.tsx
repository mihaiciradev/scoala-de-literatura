import { CheckCircle2, AlertTriangle } from "lucide-react";

export function FormMessage({ state }: { state?: { error?: string; success?: string } }) {
  if (!state) return null;
  if (state.error) {
    return (
      <p
        role="alert"
        className="flex gap-2 rounded-lg border-2 border-red-300 bg-red-50 p-4 text-lg text-red-900"
      >
        <AlertTriangle className="mt-1 size-5 shrink-0" aria-hidden />
        <span>{state.error}</span>
      </p>
    );
  }
  if (state.success) {
    return (
      <p
        role="status"
        className="flex gap-2 rounded-lg border-2 border-emerald-300 bg-emerald-50 p-4 text-lg text-emerald-900"
      >
        <CheckCircle2 className="mt-1 size-5 shrink-0" aria-hidden />
        <span>{state.success}</span>
      </p>
    );
  }
  return null;
}
