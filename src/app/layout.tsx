import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { DEFAULT_THEME, THEME_STORAGE_KEY } from "@/lib/themes";
import "./globals.css";

export const metadata: Metadata = {
  title: "Attendly — Academic Attendance Tracker",
  description:
    "Academic attendance tracker, 10-day lecture matrix, and 75% threshold simulator.",
};

const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY
)});if(t==="brutalist"||t==="minimal"||t==="midnight"||t==="paper"){document.documentElement.dataset.theme=t;}else{document.documentElement.dataset.theme=${JSON.stringify(
  DEFAULT_THEME
)};}}catch(e){document.documentElement.dataset.theme=${JSON.stringify(
  DEFAULT_THEME
)};}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
