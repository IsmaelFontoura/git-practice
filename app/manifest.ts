import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BrainMatch",
    short_name: "BrainMatch",
    description: "Sites profissionais gerados por IA + dashboard e CRM, mobile-first.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#15272E",
    theme_color: "#15272E",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
