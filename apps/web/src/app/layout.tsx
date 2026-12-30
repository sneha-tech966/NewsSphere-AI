import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "NewsSphere AI — Read. Understand. Remember.",
  description:
    "An AI-powered news learning platform for students, professionals, exam aspirants, and older readers. Understand the news clearly and build a daily reading habit.",
  openGraph: {
    title: "NewsSphere AI — Read. Understand. Remember.",
    description:
      "Turn daily headlines into 1-minute briefs, deep context, and interactive quizzes.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hasClerk = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  const content = (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${sourceSerif.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#E8F5FD] text-[#0B1F4D] font-sans selection:bg-[#0A5CFF]/15 selection:text-[#0B1F4D]">
        {children}
      </body>
    </html>
  );

  return hasClerk ? <ClerkProvider>{content}</ClerkProvider> : content;
}
