import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://formenterahub.vercel.app"),
  title: "FormenteraHub · Todo lo útil de Formentera",
  description:
    "Trabajo, vivienda, eventos, planes y más en Formentera. Todo el año. Apúntate ya.",
};

export const viewport: Viewport = { themeColor: "#0b4f63" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-sand text-ink">{children}</body>
    </html>
  );
}
