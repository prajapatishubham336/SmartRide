
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartRide | Ride Sharing Platform",
  description: "SmartRide - Your trusted ride sharing platform in India.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
