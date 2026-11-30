import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import StoreProvider from "./StoreProvider";
import { Toaster } from "@/components/ui/sonner";
import { auth } from "@/auth";
import AppLayout from "@/components/apy-layout";
import { SessionProvider } from "next-auth/react";
import { findCurrentUser } from "@/lib/admin";
import Login from "@/components/login";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "RK444 Admin",
  description: "RK444 Operator Backoffice",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const admin = await findCurrentUser().catch(() => null);
  const session = await auth().catch(() => null);
  return (
    <html lang="en" className={`${jakartaSans.variable} ${jetbrainsMono.variable}`}>
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </head>
      <body className="font-sans antialiased dark bg-background text-foreground tracking-[-0.01em]">
        <SessionProvider session={session}>
          <StoreProvider>
            {admin && <AppLayout>{children}</AppLayout>}
            {!admin && <Login />}
          </StoreProvider>
        </SessionProvider>

        <Toaster />
      </body>
    </html>
  );
}
