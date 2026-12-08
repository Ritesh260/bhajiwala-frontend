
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
      { url: "/icons/customer-icon.svg", type: "image/svg+xml" },
      { url: "/icons/customer-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/customer-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/customer-192.png",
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
