import type { Metadata } from "next";
import Script from "next/script";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "TaskDeck - Personal Agent Operations & Monitoring Platform",
  description: "TaskDeck empowers users to build, orchestrate, and monitor autonomous AI agents. Bring your own model keys (Claude, ChatGPT, Cursor, Ollama), automate cloud browser tasks, and convert repetitive workflows into smart, customizable dashboard widgets.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favion.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto+Condensed:ital,wght@0,300..700;1,300..700&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="alternate icon" href="/favion.svg" type="image/svg+xml" />
      </head>
      <body
        className="min-h-screen bg-background font-sans text-foreground antialiased selection:bg-blue-500/20 selection:text-blue-600"
        style={{
          margin: 0,
          padding: 0,
          fontFamily: "'Roboto Condensed', system-ui, -apple-system, sans-serif",
        }}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <Script
          src="https://js.puter.com/v2/"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}