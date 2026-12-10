import { Suspense } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { DomainExpiryWarning } from "@/components/domain-expiry-warning";
import { CookieConsent } from "@/components/cookie-consent";
import { ANALYTICS_ID } from "@/lib/site";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={null}>
        <DomainExpiryWarning />
      </Suspense>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CookieConsent gaId={ANALYTICS_ID} />
    </>
  );
}
