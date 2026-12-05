import type { FC } from "react";
import type { Metadata, Viewport } from "next";
import { Roboto } from "next/font/google";
import { Toaster } from "sonner";
import { QueryProvider } from "@/components/QueryProvider";
import "./globals.css";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Free Concert Tickets",
    template: "%s · Free Concert Tickets",
  },
  description: "Reserve free concert seats — one seat per concert, per person.",
};

// Light theme only — <meta name="color-scheme" content="only light"> ignores the OS dark preference
export const viewport: Viewport = {
  colorScheme: "only light",
};

const RootLayout: FC<LayoutProps<"/">> = ({ children }) => {
  return (
    <html lang="en" className={`${roboto.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <QueryProvider>{children}</QueryProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
};

export default RootLayout;
