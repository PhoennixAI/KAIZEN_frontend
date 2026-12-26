import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const agdasima = localFont({
  src: [
    {
      path: "../../public/font/Agdasima-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/font/Agdasima-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-display",
});

const sourceSerif4 = localFont({
  src: [
    {
      path: "../../public/font/SourceSerif4-VariableFont_opsz,wght.ttf",
      style: "normal",
    },
    {
      path: "../../public/font/SourceSerif4-Italic-VariableFont_opsz,wght.ttf",
      style: "italic",
    },
  ],
  variable: "--font-body",
});

const firaCode = localFont({
  src: "../../public/font/FiraCode-VariableFont_wght.ttf",
  variable: "--font-mono",
});

import { APPEARANCE_BOOT_SCRIPT } from '@/lib/appearance';
import { ACCESSIBILITY_BOOT_SCRIPT } from '@/lib/accessibility';

export const metadata: Metadata = {
  title: "KAIZEN OS",
  description: "Internal Operations & Client Portal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${agdasima.variable} ${sourceSerif4.variable} ${firaCode.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: APPEARANCE_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: ACCESSIBILITY_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col font-body selection:bg-olive selection:text-white" suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem themes={['light', 'dark', 'grey']} storageKey="kaizen-theme">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
