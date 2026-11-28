
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MediBook | Appointment Booking",
  description: "Book appointments with trusted healthcare professionals.",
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
