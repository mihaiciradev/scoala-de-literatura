import type { Metadata } from "next";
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
  title: {
    default: "Școala de Literatură",
    template: "%s · Școala de Literatură",
  },
  description:
    "Revistă de presă literară: editoriale, cronici, recenzii, eseuri, poezie, proză scurtă, interviuri și evocări.",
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
