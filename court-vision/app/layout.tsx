import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "./components/Header";
import OpeningIntro from "./components/OpeningIntro";
import MechanicalButtonFeedback from "./components/MechanicalButtonFeedback";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Court Vision",
  description:
    "Compare basketball careers, build rankings with your own criteria, and pick your all-time starting five.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Header />
        <OpeningIntro />
        <MechanicalButtonFeedback />
        <main className="site-main">{children}</main>
      </body>
    </html>
  );
}
