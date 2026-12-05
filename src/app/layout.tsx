
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "leaflet/dist/leaflet.css";
import "./globals.css";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SplashWrapper from "@/components/SplashWrapper";

import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";

export const metadata: Metadata = {
  title: "BhajiWala",
  description: "Fresh Vegetables Delivered to Your Doorstep",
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
