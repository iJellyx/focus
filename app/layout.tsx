import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FOCUS Framework — Social Enviro",
  description:
    "Craft a new-customer-acquisition strategy using Funnel · Offer · Creative · Unit Economics · Scale.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-sage text-ink antialiased font-sans">{children}</body>
    </html>
  );
}
