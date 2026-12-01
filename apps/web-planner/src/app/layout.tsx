import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Sidebar } from "@/components/sidebar";
import { StartupSplash } from "@/components/startup-splash";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});
// Serif for accent words only (page titles, hero lockup).
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["italic"],
});

export const metadata: Metadata = {
  title: { default: "RPI Content Hub", template: "%s · RPI Content Hub" },
  description: "Perencana konten dakwah dan kampanye Rumah Pelopor Indonesia.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${inter.variable} ${jakarta.variable} ${cormorant.variable} antialiased`}>
      <body className="min-h-dvh">
        <TooltipProvider>
          <StartupSplash />
          <Sidebar />
          <main className="md:pl-64">
            <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 md:py-14 md:pl-12">{children}</div>
          </main>
        </TooltipProvider>
      </body>
    </html>
  );
}
