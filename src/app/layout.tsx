import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Attendly — Academic Attendance Wrapper",
  description:
    "Clean attendance tracker, subject threshold monitor, and 75% simulator.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F8FAFC] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
