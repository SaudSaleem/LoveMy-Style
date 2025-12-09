import type { Metadata } from "next";
// 1. Import Montserrat here
import { Montserrat, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FooterBottom } from "@/components/FooterBottom";

// 2. Configure Montserrat
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  // You can specify weights if needed, or leave empty for variable weight
  // weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

// (Optional) Keep Mono if you use it for code blocks, otherwise remove
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LoveMy Fashion - Hire Industry Experts On Demand",
  description: "LoveMy Fashion is a network uniting the top 25% of fashion professionals.",
  icons: {
    icon: [
      { url: '/favicon_io/favicon.ico' },
      { url: '/favicon_io/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon_io/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/favicon_io/apple-touch-icon.png' },
    ],
  },
  manifest: '/favicon_io/site.webmanifest',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      {/* 3. Removed manual <link> tags for fonts - Next.js handles this now */}
      <body
        // 4. Add the Montserrat variable here
        className={`${montserrat.variable} ${geistMono.variable} antialiased`}
      >
        <Header />
        {children}
        <Footer />
        <FooterBottom />
      </body>
    </html>
  );
}