import type { Metadata } from "next";
import { Archivo_Black, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-archivo-black",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bolen Mini-Bites — Sekali Gigit, Bebas Remahan",
  description:
    "Bolen mini ±3x3 cm bebas remahan dengan boks lock-system. Pre-Order H-1 khusus area kampus Bandung.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${archivoBlack.variable} ${jakarta.variable}`}>
      <body className="font-sans antialiased bg-[#F9F7F1] text-[#141414] overflow-x-clip">
        {children}
      </body>
    </html>
  );
}