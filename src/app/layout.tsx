import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/lib/toast";
import { CiteraProvider } from "@/lib/store";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Citera — AI Search & GEO Visibility Monitor",
    template: "%s | Citera",
  },
  description:
    "See how AI search talks about your brand. Track visibility, citations, share of voice, and sentiment across ChatGPT, Perplexity, Gemini, Claude, and Google AI Overviews.",
  openGraph: {
    title: "Citera — AI Search & GEO Visibility Monitor",
    description:
      "Track brand visibility, citations, share of voice, and sentiment across ChatGPT, Perplexity, Gemini, Claude, and Google AI Overviews.",
    type: "website",
    siteName: "Citera",
  },
  twitter: {
    card: "summary_large_image",
    title: "Citera — AI Search & GEO Visibility Monitor",
    description:
      "See how AI search talks about your brand across every major generative engine.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f8f9fb] text-slate-900">
        <ToastProvider>
          <CiteraProvider>{children}</CiteraProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
