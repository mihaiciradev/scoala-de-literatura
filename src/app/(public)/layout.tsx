import { Suspense } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { DomainExpiryWarning } from "@/components/domain-expiry-warning";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={null}>
        <DomainExpiryWarning />
      </Suspense>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
