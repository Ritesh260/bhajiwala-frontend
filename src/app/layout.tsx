
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "leaflet/dist/leaflet.css";
import "./globals.css";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SplashWrapper from "@/components/SplashWrapper";
import InstallPrompt from "@/components/InstallPrompt";

import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";

export const metadata: Metadata = {
  title: "BhajiWala",
  description: "Fresh Vegetables Delivered to Your Doorstep",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "BhajiWala",
  },
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/bhajiwala-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/bhajiwala-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover" as const,
  themeColor: "#16833b",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#F8FAF5] text-gray-900">

        <AuthProvider>
          <ToastProvider>
            <InstallPrompt />
            <SplashWrapper />
            <Header />
            <main>{children}</main>
            <Footer />
          </ToastProvider>
        </AuthProvider>

      </body>
    </html>
  );
}
