import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Toaster from "@/components/Toaster";

const body = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "سطر | محرر أكواد وتشغيل وتحليل بالذكاء الاصطناعي",
  description: "بيئة تطوير مصغّرة تشتغل على الموبايل واللابتوب: اكتب وشغّل C++ وPython وJava وJavaScript وغيرها، محاكي Arduino، وتحليل وإصلاح الأكواد بالذكاء الاصطناعي.",
  appleWebApp: { capable: true, title: "سطر", statusBarStyle: "black-translucent" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};
export const viewport: Viewport = { themeColor: "#F6F7F9", width: "device-width", initialScale: 1, viewportFit: "cover", interactiveWidget: "resizes-content" };

const THEME_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("satr-v1")||"{}").state;var t=s&&s.settings&&s.settings.theme;if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body className={`${body.variable} ${mono.variable}`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
