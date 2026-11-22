import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["400", "500", "700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://formenterahub.vercel.app"),
  title: { default: "FormenteraHub · Todo lo útil de Formentera", template: "%s · FormenteraHub" },
  description:
    "Trabajo, vivienda, eventos, planes y más en Formentera. Todo el año. Apúntate ya.",
};

export const viewport: Viewport = { themeColor: "#0a3442" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-sand text-ink">{children}</body>
    </html>
  );
}
