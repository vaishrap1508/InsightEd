import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { RouteScrollToTop } from "@/components/RouteScrollToTop";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  fallback: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
});

export const metadata: Metadata = {
  title: "InsightED — AI-Powered Student Intelligence & Success Platform",
  description:
    "Enterprise-grade student intelligence platform for academic health, skill radar, career matching, placement readiness, and adaptive productivity.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} bg-[#090A0E] text-white dark`}
      style={{ colorScheme: "dark", backgroundColor: "#090A0E" }}
    >
      <body
        className="min-h-screen bg-[#090A0E] text-white antialiased selection:bg-[#D2F800] selection:text-black font-sans"
        style={{ colorScheme: "dark", backgroundColor: "#090A0E" }}
      >
        <RouteScrollToTop />
        {children}
      </body>
    </html>
  );
}
