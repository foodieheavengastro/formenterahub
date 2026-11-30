import type { Metadata, Viewport } from "next";
import { DM_Sans, Syne } from "next/font/google";
import "./globals.css";

// Tipografía A «Arquitectura»: Syne (titulares) + DM Sans (texto).
const display = Syne({ variable: "--font-syne", subsets: ["latin"], weight: ["600", "700", "800"] });
const text = DM_Sans({ variable: "--font-dm", subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://formenterahub.vercel.app"),
  title: { default: "FormenteraHub · Guía útil de Formentera", template: "%s · FormenteraHub" },
  description:
    "La playa de hoy según el viento, dónde comer, farmacias y taxis, y trabajo para la temporada en Formentera. Todo el año.",
};

export const viewport: Viewport = { themeColor: "#faf8f5" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${text.variable} ${display.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
