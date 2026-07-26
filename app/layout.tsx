import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://next-chapter.example"),
  title: "Next Chapter — Find Your Next Great Listen",
  description: "A personal audiobook recommendation engine shaped by your library, mood, and listening taste.",
  openGraph: {
    title: "Next Chapter",
    description: "Your next great listen is already waiting.",
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Next Chapter",
    description: "Your next great listen is already waiting.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={manrope.variable}>{children}</body>
    </html>
  );
}
