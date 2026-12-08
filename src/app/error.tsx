"use client";

import { ErrorScreen } from "@/components/error-screen";

export default function SiteError({ error }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} homeHref="/" homeLabel="Mergi la prima pagină" />;
}
