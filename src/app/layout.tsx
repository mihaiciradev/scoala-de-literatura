import type { Metadata, Viewport } from "next";
import { SITE_DESCRIPTION, SITE_LOCALE, SITE_NAME, siteUrl } from "@/lib/site";
import { Lora, Source_Sans_3 } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const literary = Lora({
  variable: "--font-literary",
  subsets: ["latin", "latin-ext"],
});

const ui = Source_Sans_3({
  variable: "--font-ui",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#8b1e2d",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ro" className={`${literary.variable} ${ui.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-paper text-ink">
        {children}
        <Toaster
          position="top-center"
          richColors
          closeButton
          duration={8000}
          toastOptions={{ style: { fontSize: "1.1rem", padding: "18px 20px" } }}
        />
      </body>
    </html>
  );
}
