import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BrainMatch",
  description: "Sites profissionais gerados por IA + dashboard e CRM, mobile-first.",
  applicationName: "BrainMatch",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "BrainMatch" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#15272E",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}",
          }}
        />
      </body>
    </html>
  );
}
