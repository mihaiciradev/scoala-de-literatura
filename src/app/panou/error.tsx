"use client";

import { ErrorScreen } from "@/components/error-screen";

export default function PanelError({ error }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} homeHref="/panou" homeLabel="Înapoi la panoul meu" />;
}
